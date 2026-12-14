// Parent view: printable times table sheets built for fast recall.
// Every option is kept in state.tsheet, and a sheet code (seed) reprints the same sheet.
import { R, shuffle, withSeed, newSeed, seedCode, codeSeed, pick, rand } from './util.js';
import { state, save, profile } from './store.js';
import { TABLE_TIPS } from './skills-ops.js';
import { skillById, skillFacts } from './skills.js';
import { weakest, parseFact } from './facts.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nums = (text, lo = 0, hi = 1000) => [...new Set(String(text || '').split(/[^0-9-]+/).flatMap((t) => {
  const m = t.match(/^(\d+)-(\d+)$/); if (m) { const a = +m[1], b = +m[2]; return Array.from({ length: Math.min(200, Math.abs(b - a) + 1) }, (_, i) => (a <= b ? a + i : a - i)); }
  return t === '' ? [] : [+t];
}).filter((n) => Number.isFinite(n) && n >= lo && n <= hi))];

export const defaults = () => ({
  tables: [3], extra: '', from: 1, to: 10, mults: '', skip: '', source: 'tables', weakN: 24,
  copies: 2, group: 'apart', reviewTables: '', reviewN: 8, hard: false,
  format: 'rows', show: 'answer', left: 'show', right: 'show', blanks: 'answer', rowsBlank: 'all',
  style: 'line', blankSize: 'm', factor: 'tFirst', op: 'times', times: '×', div: '÷', words: 'symbols', numbered: false,
  order: 'shuffle', customOrder: '', reshuffle: true,
  paper: R().paper, orient: 'portrait', margin: 'normal', cols: 'auto', size: 'm', font: 'plain', bold: false, spacing: 'normal',
  titles: true, borders: true, lines: false, stripes: false, colour: true, tips: false,
  title: '', student: '', hName: true, hDate: true, hScore: true, hTime: true, instr: '', copyLine: true,
  fit: true, key: 'none', cut: false, speed: false, target: 0, best: false, review: true, markNote: true,
  seed: newSeed(),
});

// What each row shows. Presets set the left side, right side and which numbers are blank.
export const SHOW = {
  study: { label: 'Whole fact, to read and say (2 × 4 = 8)', left: 'show', right: 'show', blanks: 'none' },
  answer: { label: 'Answer blank (2 × 4 = __)', left: 'show', right: 'show', blanks: 'answer' },
  second: { label: 'Missing number (2 × __ = 8)', left: 'show', right: 'show', blanks: 'second' },
  first: { label: 'Missing first number (__ × 4 = 8)', left: 'show', right: 'show', blanks: 'first' },
  factors: { label: 'Both factors blank (__ × __ = 8)', left: 'show', right: 'show', blanks: 'factors' },
  one: { label: 'One number blank, chosen at random', left: 'show', right: 'show', blanks: 'one' },
  oneTwo: { label: 'One or two numbers blank, at random', left: 'show', right: 'show', blanks: 'oneTwo' },
  leftOnly: { label: 'Left side only, to say aloud (2 × 4 =)', left: 'show', right: 'hide', blanks: 'none' },
  rightOnly: { label: 'Right side only, the answers (8)', left: 'hide', right: 'show', blanks: 'none' },
  custom: { label: 'Custom (choose below)' },
};
const INSTR = { none: 'Read each fact aloud, then cover it and say it again.', answer: 'Write the answers.', second: 'Write the missing numbers.', first: 'Write the missing numbers.', factors: 'Write two numbers that multiply to make the answer.', one: 'Fill in the missing numbers.', oneTwo: 'Fill in the missing numbers.' };

// The recall ladder: seven sheets that move from reading facts to fast recall.
export const LADDER = [
  { name: 'Learn', note: 'Read and say each fact in order', cfg: { show: 'study', order: 'asc', copies: 2, tips: true, rowsBlank: 'all', op: 'times', factor: 'tFirst', speed: false, best: false, key: 'none' } },
  { name: 'In order', note: 'Write the answers, counting up', cfg: { tips: false, show: 'answer', order: 'asc', copies: 2, rowsBlank: 'fade', op: 'times', factor: 'tFirst', speed: false, best: false, key: 'none' } },
  { name: 'Backwards', note: 'Write the answers, counting down', cfg: { tips: false, show: 'answer', order: 'desc', copies: 2, rowsBlank: 'all', op: 'times', factor: 'tFirst', speed: false, best: false, key: 'none' } },
  { name: 'Shuffled', note: 'Facts out of order, so counting up no longer helps', cfg: { tips: false, show: 'answer', order: 'shuffle', reshuffle: true, copies: 3, rowsBlank: 'all', op: 'times', factor: 'tFirst', speed: false, key: 'fold' } },
  { name: 'Missing numbers', note: 'Work backwards from the answer', cfg: { tips: false, show: 'one', order: 'shuffle', reshuffle: true, copies: 3, rowsBlank: 'all', op: 'times', factor: 'random', key: 'fold' } },
  { name: 'Turnarounds and division', note: '3 × 7, 7 × 3 and 21 ÷ 7 are one fact', cfg: { tips: false, show: 'answer', order: 'shuffle', reshuffle: true, copies: 3, rowsBlank: 'all', op: 'mixed', factor: 'random', key: 'fold' } },
  { name: 'Speed sheet', note: 'Beat your time. Aim for under 3 seconds a fact', cfg: { tips: false, show: 'answer', order: 'shuffle', reshuffle: true, copies: 4, rowsBlank: 'all', op: 'times', factor: 'random', speed: true, best: true, key: 'fold' } },
];
const WEEK = [['Monday', 1], ['Tuesday', 2], ['Wednesday', 3], ['Thursday', 5], ['Friday', 6]];
const HARD = [[6, 7], [6, 8], [7, 8], [7, 9], [8, 9], [6, 9], [7, 7], [8, 8], [12, 7], [12, 8], [12, 9], [11, 12]];
const EASY_FIRST = [1, 2, 10, 5, 11, 3, 4, 9, 6, 7, 8, 12];
// Shrink to fit stops here so numbers stay readable for a child.
const MIN_K = 0.6;
const PAPER = { a4: [210, 297], letter: [215.9, 279.4] };
const MARGIN = { narrow: 8, normal: 12, wide: 18 };
const COLOURS = ['#5b3df5', '#0f8a6c', '#c2410c', '#be185d', '#0369a1', '#7c3aed', '#a16207', '#047857', '#b91c1c', '#1d4ed8'];

// ---------- building the sheet ----------
const tablesOf = (cfg) => [...new Set([...cfg.tables, ...nums(cfg.extra, 0, 999)])].sort((a, b) => a - b);
function multipliers(cfg) {
  const skip = nums(cfg.skip, 0, 999);
  const list = nums(cfg.mults, 0, 999);
  const lo = Math.max(0, Math.min(+cfg.from, +cfg.to)), hi = Math.min(100, Math.max(+cfg.from, +cfg.to));
  return (list.length ? list : Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).filter((m) => !skip.includes(m));
}
function ordered(pairs, cfg) {
  const m = (p) => p.m;
  if (cfg.order === 'keep') return [...pairs];
  if (cfg.order === 'asc') return [...pairs].sort((a, b) => m(a) - m(b) || a.t - b.t);
  if (cfg.order === 'desc') return [...pairs].sort((a, b) => m(b) - m(a) || a.t - b.t);
  if (cfg.order === 'easy') { const r = (n) => { const i = EASY_FIRST.indexOf(n); return i < 0 ? 50 + n : i; }; return [...pairs].sort((a, b) => r(m(a)) - r(m(b)) || a.t - b.t); }
  if (cfg.order === 'oddEven') return [...pairs].sort((a, b) => (m(a) % 2 === 0) - (m(b) % 2 === 0) || m(a) - m(b) || a.t - b.t);
  if (cfg.order === 'custom') { const c = nums(cfg.customOrder, 0, 999); const r = (n) => { const i = c.indexOf(n); return i < 0 ? 1000 + n : i; }; return [...pairs].sort((a, b) => r(m(a)) - r(m(b)) || a.t - b.t); }
  return shuffle(pairs);
}
// One fact becomes one or more rows: times (t × m = p) or division (p ÷ t = m).
function rowsFor(pair, cfg, i) {
  const { t, m } = pair, p = t * m;
  const flip = cfg.factor === 'tSecond' || (cfg.factor === 'alt' && i % 2 === 1) || (cfg.factor === 'random' && rand() < 0.5);
  const [a, b] = flip ? [m, t] : [t, m];
  const x = { op: 'x', a, b, c: p, t };
  const d = { op: 'd', a: p, b: t, c: m, t };
  const canDiv = t !== 0;
  if (cfg.op === 'div') return canDiv ? [d] : [x];
  if (cfg.op === 'mixed') return canDiv && rand() < 0.4 ? [d] : [x];
  if (cfg.op === 'family') return [x, { op: 'x', a: b, b: a, c: p, t }, ...(canDiv ? [d] : []), ...(m !== 0 && m !== t ? [{ op: 'd', a: p, b: m, c: t, t }] : [])];
  if (cfg.factor === 'pairs') return a === b ? [x] : [x, { op: 'x', a: b, b: a, c: p, t }];
  return [x];
}
function weakPairs(cfg) {
  const s = skillById('times-tables');
  return (s ? weakest(skillFacts(s), +cfg.weakN || 24) : []).map(parseFact).map((f) => ({ t: f.x, m: f.y }));
}
// Which numbers in a row are blank: 0 = first, 1 = second, 2 = answer.
function blanksFor(cfg, row, i, copy, copies) {
  const sh = SHOW[cfg.show] || SHOW.answer, mode = cfg.show === 'custom' ? cfg.blanks : sh.blanks;
  if (mode === 'none') return [];
  let share = 1;
  if (cfg.rowsBlank === 'alt' && i % 2 === 1) return [];
  if (cfg.rowsBlank === 'half') share = 0.5;
  if (cfg.rowsBlank === 'fade') share = copies > 1 ? copy / (copies - 1) : 1;
  if (share < 1 && rand() >= share) return [];
  if (mode === 'answer') return [2];
  if (mode === 'second') return [1];
  if (mode === 'first') return [0];
  if (mode === 'factors') return [0, 1];
  if (mode === 'one') return [pick([0, 1, 2, 2])];
  if (mode === 'oneTwo') return rand() < 0.35 ? pick([[0, 1], [0, 2], [1, 2]]) : [pick([0, 1, 2])];
  return [2];
}
function sides(cfg) { const sh = SHOW[cfg.show] || SHOW.answer; return cfg.show === 'custom' ? { left: cfg.left, right: cfg.right } : { left: sh.left, right: sh.right }; }

function makeBlock(title, pairs, cfg, copy, copies, t) {
  let rows = ordered(pairs, cfg).flatMap((p, i) => rowsFor(p, cfg, i));
  if (cfg.hard) {
    const hard = pairs.filter((p) => HARD.some(([x, y]) => (p.t === x && p.m === y) || (p.t === y && p.m === x)) || weakKeys(cfg).has(`${Math.min(p.t, p.m)}:${Math.max(p.t, p.m)}`)).slice(0, 4);
    rows = rows.concat(shuffle(hard).flatMap((p, i) => rowsFor(p, cfg, i + 1).slice(0, 1)).map((r) => ({ ...r, again: true })));
  }
  rows.forEach((r, i) => { r.blank = blanksFor(cfg, r, i, copy, copies); });
  return { title, rows, copy, copies, t };
}
let weakCache = null;
const weakKeys = (cfg) => (weakCache ||= new Set(weakPairs(cfg).map((p) => `${Math.min(p.t, p.m)}:${Math.max(p.t, p.m)}`)));

// A page: heading options plus the blocks on it.
function buildPage(cfg, extra = {}) {
  weakCache = null;
  const ms = multipliers(cfg), tables = tablesOf(cfg), copies = Math.max(1, Math.min(12, +cfg.copies || 1));
  const blocks = [];
  // Without "shuffle each copy", every copy keeps the first copy's order.
  const copiesOf = (title, pairs, t) => {
    const fixed = cfg.reshuffle ? null : ordered(pairs, cfg);
    for (let c = 0; c < copies; c++) blocks.push(makeBlock(title, fixed || pairs, fixed ? { ...cfg, order: 'keep' } : cfg, c, copies, t));
  };
  if (cfg.source === 'weak') copiesOf('My tricky facts', weakPairs(cfg), null);
  else if (cfg.group === 'mixed' || cfg.format === 'grid') {
    copiesOf(tables.length > 1 ? `Mixed: ${tables.join(', ')}` : `${tables[0]} times table`, tables.flatMap((t) => ms.map((m) => ({ t, m }))), tables.length === 1 ? tables[0] : null);
  } else {
    for (const t of tables) copiesOf(`${t} times table`, ms.map((m) => ({ t, m })), t);
  }
  const review = nums(cfg.reviewTables, 0, 999).filter((t) => !tables.includes(t));
  if (review.length && cfg.source !== 'weak' && cfg.format === 'rows') {
    const pool = shuffle(review.flatMap((t) => ms.map((m) => ({ t, m })))).slice(0, Math.max(1, +cfg.reviewN || 8));
    blocks.push(makeBlock(`Review: ${review.join(', ')}`, pool, { ...cfg, order: 'keep' }, 0, 1, null));
  }
  return { cfg, blocks, ...extra };
}

// ---------- drawing ----------
const blankHtml = (cfg, v) => {
  const s = cfg.style;
  if (s === 'box') return '<span class="tb box"></span>';
  if (s === 'space') return '<span class="tb space"></span>';
  if (s === 'q') return '<span class="tb q">?</span>';
  if (s === 'trace') return `<span class="tb trace">${v}</span>`;
  return '<span class="tb line"></span>';
};
function rowHtml(cfg, r, n) {
  const { left, right } = sides(cfg);
  const v = [r.a, r.b, r.c], cell = (i) => (r.blank.includes(i) ? blankHtml(cfg, v[i]) : `<span class="tn">${v[i]}</span>`);
  const sym = r.op === 'x' ? cfg.times : cfg.div;
  let body;
  if (cfg.words === 'words') {
    const w = r.op === 'x' ? 'times' : 'divided by';
    body = `${left === 'show' ? `${cell(0)} ${w} ${cell(1)} is` : ''} ${right === 'show' ? cell(2) : ''}`;
  } else {
    body = `${left === 'show' ? `${cell(0)}<span class="to">${sym}</span>${cell(1)}<span class="to">=</span>` : ''}${right === 'show' ? cell(2) : ''}`;
  }
  const fold = cfg.key === 'fold' ? `<span class="tfold">${r.blank.length ? r.blank.map((i) => v[i]).join(', ') : ''}</span>` : '';
  return `<li class="${r.again ? 'again' : ''}">${cfg.numbered ? `<span class="tnum">${n}.</span>` : ''}<span class="tf">${body}</span>${fold}</li>`;
}
const blockHead = (cfg, b) => {
  if (!cfg.titles) return '';
  const copy = cfg.copyLine && b.copies > 1 ? ` <small>copy ${b.copy + 1}</small>` : '';
  const tip = cfg.tips && b.t != null && TABLE_TIPS[b.t] ? `<p class="ttip">${TABLE_TIPS[b.t]}</p>` : '';
  return `<h3>${esc(b.title)}${copy}</h3>${tip}`;
};
function rowsBlockHtml(cfg, b, start) {
  if (!b.rows.length) return '<p class="tempty">No tricky facts yet. Once your child practises times tables in the app, the facts they find hard show up here.</p>';
  const tall = b.rows.length > 14 && cfg._cols === 1;
  return `<div class="tblock" style="--c:${b.t != null ? COLOURS[b.t % COLOURS.length] : '#444'}">${blockHead(cfg, b)}
    <ol class="trows${tall ? ' two' : ''}" start="${start}">${b.rows.map((r, i) => rowHtml(cfg, r, start + i)).join('')}</ol></div>`;
}
function gridBlockHtml(cfg, b) {
  const ts = [...new Set(b.rows.map((r) => r.t))], ms = multipliers(cfg);
  const rowsT = cfg.order === 'shuffle' ? shuffle(ts) : cfg.order === 'desc' ? [...ts].reverse() : ts;
  const colsM = cfg.order === 'shuffle' ? shuffle(ms) : cfg.order === 'desc' ? [...ms].reverse() : ms;
  const fill = (i) => cfg.rowsBlank === 'all' ? false : cfg.rowsBlank === 'alt' ? i % 2 === 1 : cfg.rowsBlank === 'half' ? rand() < 0.5 : rand() < 1 - (b.copies > 1 ? b.copy / (b.copies - 1) : 1);
  let k = 0;
  return `<div class="tblock grid">${blockHead(cfg, { ...b, title: 'Fill in the grid' })}<table class="tgrid"><thead><tr><th>${cfg.times}</th>${colsM.map((m) => `<th>${m}</th>`).join('')}</tr></thead>
    <tbody>${rowsT.map((t) => `<tr><th>${t}</th>${colsM.map((m) => `<td>${fill(k++) ? t * m : cfg.style === 'trace' ? `<span class="tb trace">${t * m}</span>` : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function skipBlockHtml(cfg, b) {
  const t = b.t ?? b.rows[0]?.t, ms = multipliers(cfg).filter((m) => m > 0);
  const seq = cfg.order === 'desc' ? [...ms].sort((x, y) => y - x) : [...ms].sort((x, y) => x - y);
  return `<div class="tblock tskipb" style="--c:${COLOURS[t % COLOURS.length]}">${blockHead(cfg, { ...b, title: `Count in ${t}s` })}
    <p class="tskip">${seq.map((m, i) => { const hide = i > 0 && blanksFor({ ...cfg, show: 'answer' }, null, i, b.copy, b.copies).length; return hide ? blankHtml(cfg, t * m) : `<span class="tn">${t * m}</span>`; }).join('<span class="tc">,</span> ')}</p></div>`;
}
function cardsHtml(page) {
  const cfg = page.cfg, rows = page.blocks.flatMap((b) => b.rows.filter((r) => !r.again));
  const per = cfg.orient === 'landscape' ? 4 : 3, perPage = per * (cfg.orient === 'landscape' ? 4 : 6);
  const out = [];
  for (let i = 0; i < rows.length; i += perPage) {
    const chunk = rows.slice(i, i + perPage);
    const face = (r) => `<div class="tcard"><span>${r.a} ${r.op === 'x' ? cfg.times : cfg.div} ${r.b}</span></div>`;
    const back = (r) => `<div class="tcard tback"><span>${r.c}</span></div>`;
    const mirrored = [];
    for (let j = 0; j < chunk.length; j += per) mirrored.push(...chunk.slice(j, j + per).concat(Array(per - Math.min(per, chunk.length - j)).fill(null)).reverse());
    out.push(`<section class="ts-page cards${cfg.cut ? ' cut' : ''}"><div class="ts-inner"><p class="tcard-note">Fronts. Print the next page on the back (flip on the long edge), then cut out the cards.</p><div class="tcards" style="--per:${per}">${chunk.map(face).join('')}</div></div></section>`);
    out.push(`<section class="ts-page cards${cfg.cut ? ' cut' : ''}"><div class="ts-inner"><p class="tcard-note">Backs (answers)</p><div class="tcards" style="--per:${per}">${mirrored.map((r) => (r ? back(r) : '<div class="tcard empty"></div>')).join('')}</div></div></section>`);
  }
  return out.join('');
}

function headHtml(page) {
  const cfg = page.cfg, tables = cfg.source === 'weak' ? [] : tablesOf(cfg);
  const n = page.blocks.reduce((s, b) => s + (cfg.format === 'grid' ? multipliers(cfg).length * tablesOf(cfg).length : cfg.format === 'skip' ? Math.max(0, multipliers(cfg).length - 1) : b.rows.filter((r) => r.blank.length).length || b.rows.length), 0);
  const title = cfg.title.trim() || (cfg.source === 'weak' ? 'My tricky times table facts' : `${tables.length === 1 ? `${tables[0]} times table` : `Times tables: ${tables.join(', ')}`}`);
  const sh = SHOW[cfg.show] || SHOW.answer, mode = cfg.show === 'custom' ? cfg.blanks : sh.blanks;
  const instr = cfg.instr.trim() || (cfg.format === 'grid' ? 'Fill in every empty square.' : cfg.format === 'skip' ? 'Fill in the missing numbers as you count.' : INSTR[mode] || '');
  const meta = [cfg.hName && `<span>Name: <i>${esc(cfg.student)}</i></span>`, cfg.hDate && '<span>Date: <i></i></span>', cfg.hScore && `<span>Score: <i class="short"></i> / ${n}</span>`, cfg.hTime && '<span>Time: <i class="short"></i></span>'].filter(Boolean).join('');
  // Speed target: 3 seconds a fact unless the parent sets the minutes.
  const mins = +cfg.target || Math.max(0.5, Math.ceil((n * 3) / 30) / 2);
  const speed = cfg.speed ? `<div class="tspeed"><b>Target</b> all ${n} in ${mins} min<br>about ${Math.max(1, Math.round((mins * 60) / Math.max(1, n)))} s a fact</div>` : '';
  return `<header class="ts-head"><div><h2>${page.day ? `<span class="tday">${page.day}</span> ` : ''}${esc(title)}</h2>${page.step ? `<p class="tstep">${page.step}</p>` : ''}${instr ? `<p class="tinstr">${esc(instr)}</p>` : ''}</div>
    <div class="ts-meta">${meta}</div>${speed}</header>`;
}
function footHtml(page) {
  const cfg = page.cfg, bits = [];
  if (cfg.best) bits.push(`<div class="tbest"><b>My times</b>${['1st', '2nd', '3rd', '4th', '5th'].map((d) => `<span>${d} try <i></i></span>`).join('')}</div>`);
  if (cfg.review) bits.push(`<div class="treview"><b>Do it again</b>${['tomorrow', 'in 2 days', 'in 4 days', 'in 1 week', 'in 2 weeks', 'in a month'].map((d) => `<span><i></i> ${d}</span>`).join('')}</div>`);
  if (cfg.markNote) bits.push('<p class="tnote">Circle any fact that was slow or wrong. Mark it in the app (Progress, then Fact fluency) so practice brings it back.</p>');
  if (cfg.key === 'upside') {
    const ans = page.blocks.map((b) => b.rows.filter((r) => r.blank.length).map((r) => r.blank.map((i) => [r.a, r.b, r.c][i]).join(', ')).join(' · ')).filter(Boolean);
    bits.push(`<div class="tupside" aria-label="Answers, upside down">${ans.map((a, i) => `<b>${i + 1}:</b> ${a}`).join('<br>')}</div>`);
  }
  bits.push(`<p class="ts-foot">Math Practice Lab · Sheet code <b>${seedCode(cfg.seed)}</b></p>`);
  return `<footer class="ts-bottom">${bits.join('')}</footer>`;
}
function autoCols(cfg, blocks) {
  if (cfg.cols !== 'auto') return +cfg.cols;
  if (cfg.format === 'grid' || cfg.format === 'skip') return 1;
  const wide = cfg.orient === 'landscape', words = cfg.words === 'words';
  const most = words ? (wide ? 3 : 2) : wide ? 5 : cfg.size === 'xl' ? 2 : cfg.size === 'l' ? 3 : 4;
  return Math.max(1, Math.min(blocks.length, most));
}
function pageHtml(page) {
  const cfg = page.cfg;
  if (cfg.format === 'cards') return cardsHtml(page);
  cfg._cols = autoCols(cfg, page.blocks);
  let n = 1;
  const body = page.blocks.map((b) => {
    if (cfg.format === 'grid') return gridBlockHtml(cfg, b);
    if (cfg.format === 'skip') return skipBlockHtml(cfg, b);
    const h = rowsBlockHtml(cfg, b, n); n += b.rows.length; return h;
  }).join('');
  return `<section class="ts-page"><div class="ts-inner">${headHtml(page)}<div class="tblocks" style="--cols:${cfg._cols}">${body}</div>${footHtml(page)}</div></section>`;
}
function keyHtml(pages) {
  const list = pages.filter((p) => p.cfg.format === 'rows').map((p) => {
    let n = 1;
    return p.blocks.map((b) => { const s = n; n += b.rows.length; return `<div class="kblock"><h4>${p.day ? `${p.day}: ` : ''}${esc(b.title)}${b.copies > 1 ? ` (copy ${b.copy + 1})` : ''}</h4><ol start="${s}">${b.rows.map((r) => `<li>${r.a} ${r.op === 'x' ? p.cfg.times : p.cfg.div} ${r.b} = ${r.c}</li>`).join('')}</ol></div>`; }).join('');
  }).join('');
  return list ? `<section class="ts-page key"><div class="ts-inner"><header class="ts-head"><div><h2>Answer key</h2><p>Sheet code ${seedCode(pages[0].cfg.seed)}</p></div></header><div class="kgrid">${list}</div></div></section>` : '';
}

// Everything to print: one sheet, the whole ladder, or a week pack.
function buildAll(cfg, what) {
  return withSeed(cfg.seed, () => {
    if (what === 'ladder') return LADDER.map((s, i) => buildPage({ ...cfg, ...s.cfg, format: 'rows' }, { step: `Step ${i + 1} of 7: ${s.name}. ${s.note}.` }));
    if (what === 'week') return WEEK.map(([day, i]) => buildPage({ ...cfg, ...LADDER[i].cfg, format: 'rows', review: false }, { day, step: `${LADDER[i].name}: ${LADDER[i].note}.` }));
    return [buildPage(cfg)];
  });
}

// ---------- the page ----------
const opt = (v, label, cur) => `<option value="${v}" ${String(cur) === String(v) ? 'selected' : ''}>${label}</option>`;
const sel = (k, label, opts, cfg, hint = '') => `<label class="field">${label}${hint ? ` <small>${hint}</small>` : ''}<select data-k="${k}">${opts.map(([v, l]) => opt(v, l, cfg[k])).join('')}</select></label>`;
const chk = (k, label, cfg) => `<label class="check"><input type="checkbox" data-k="${k}" ${cfg[k] ? 'checked' : ''}> ${label}</label>`;
const txt = (k, label, cfg, ph = '', type = 'text', extra = '') => `<label class="field">${label}<input type="${type}" data-k="${k}" value="${k === 'target' && !cfg[k] ? '' : esc(cfg[k])}" placeholder="${esc(ph)}" ${extra}></label>`;

export function renderTableSheets(root) {
  const cfg = { ...defaults(), ...(state.tsheet || {}) };
  if (!Number.isFinite(cfg.seed)) cfg.seed = newSeed();
  let what = state.tsheetWhat || 'one';
  const presets = () => (state.tpresets ||= []);

  const controls = () => `
    <h1>Times table sheets</h1>
    <nav class="tabs" aria-label="Printables"><a href="#/worksheets">Mixed worksheet</a><a class="on" aria-current="page" href="#/tables">Times table sheets</a></nav>
    <p class="muted">Build sheets that move a child from reading facts to answering them from memory in under 3 seconds each.</p>
    <div class="ws-buttons"><button type="button" class="btn primary" id="ts-print">🖨️ Print / Save PDF</button><button type="button" class="btn" id="ts-new">🎲 New order</button></div>
    <p class="fitmsg" id="ts-fit" role="status"></p>
    <h2>Recall ladder</h2>
    <p class="muted">Use one step a day, or print the lot. Move up when a sheet is all right and quick.</p>
    <ol class="ladder">${LADDER.map((s, i) => `<li><button type="button" class="btn tiny" data-step="${i}" title="${esc(s.note)}">${i + 1}. ${s.name}</button></li>`).join('')}</ol>
    <label class="field">Print <select id="ts-what">${opt('one', 'This sheet', what)}${opt('ladder', 'The whole ladder (7 sheets)', what)}${opt('week', 'A week pack (Monday to Friday)', what)}</select></label>

    <details open><summary>1. Which facts</summary>
      ${sel('source', 'Facts from', [['tables', 'Tables I choose'], ['weak', `${esc(profile()?.name || 'My child')}'s tricky facts from the app`]], cfg)}
      <fieldset class="chips" ${cfg.source === 'weak' ? 'hidden' : ''}><legend>Tables</legend>${Array.from({ length: 20 }, (_, i) => i + 1).map((t) => `<label class="chip"><input type="checkbox" data-table="${t}" ${cfg.tables.includes(t) ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>
      <div class="row2" ${cfg.source === 'weak' ? 'hidden' : ''}>${txt('extra', 'Other tables', cfg, 'e.g. 25, 15')}${txt('reviewTables', 'Mix in known tables', cfg, 'e.g. 2, 5, 10')}</div>
      ${cfg.source === 'weak' ? txt('weakN', 'How many tricky facts', cfg, '24', 'number', 'min="4" max="80"') : ''}
      <div class="row2">${txt('from', 'Multiply from', cfg, '1', 'number', 'min="0" max="100"')}${txt('to', 'up to', cfg, '10', 'number', 'min="0" max="100"')}</div>
      ${txt('mults', 'Or only these multipliers', cfg, 'e.g. 6-9, 12')}
      ${txt('skip', 'Leave out', cfg, 'e.g. 0, 1, 10')}
      <div class="row2">${txt('copies', 'Copies of each table', cfg, '2', 'number', 'min="1" max="12"')}${sel('group', 'Tables', [['apart', 'Each table on its own'], ['mixed', 'Mixed together']], cfg)}</div>
      ${chk('hard', 'Repeat the tricky facts (6 × 7, 7 × 8, 8 × 9 …) at the end of each block', cfg)}
    </details>

    <details open><summary>2. What each row shows</summary>
      ${sel('format', 'Sheet type', [['rows', 'Rows of facts'], ['grid', 'Multiplication grid'], ['skip', 'Skip counting'], ['cards', 'Flash cards (double-sided)']], cfg)}
      ${sel('show', 'Each row', Object.entries(SHOW).map(([k, v]) => [k, v.label]), cfg)}
      <div class="row2" ${cfg.show === 'custom' ? '' : 'hidden'}>${sel('left', 'Left side (2 × 4 =)', [['show', 'Show'], ['hide', 'Leave off']], cfg)}${sel('right', 'Right side (8)', [['show', 'Show'], ['hide', 'Leave off']], cfg)}</div>
      ${cfg.show === 'custom' ? sel('blanks', 'Blank numbers', [['none', 'None'], ['answer', 'The answer'], ['second', 'The second number'], ['first', 'The first number'], ['factors', 'Both factors'], ['one', 'One at random'], ['oneTwo', 'One or two at random']], cfg) : ''}
      ${sel('rowsBlank', 'Rows with blanks', [['all', 'Every row'], ['alt', 'Every other row (the rest are clues)'], ['half', 'About half, at random'], ['fade', 'Fade out: copy 1 shows facts, later copies hide more']], cfg)}
      <div class="row2">${sel('style', 'Blank looks like', [['line', 'A line ____'], ['box', 'A box ☐'], ['space', 'Empty space'], ['q', 'A question mark'], ['trace', 'Light number to trace']], cfg)}${sel('blankSize', 'Blank size', [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']], cfg)}</div>
    </details>

    <details><summary>3. How each fact is written</summary>
      ${sel('factor', 'Order of the two numbers', [['tFirst', 'Table first (3 × 7)'], ['tSecond', 'Table second (7 × 3)'], ['alt', 'Alternate'], ['random', 'Mixed at random'], ['pairs', 'Turnaround pairs (3 × 7, then 7 × 3)']], cfg)}
      ${sel('op', 'Operation', [['times', 'Multiplication'], ['div', 'Division (21 ÷ 3 = 7)'], ['mixed', 'Mix of × and ÷'], ['family', 'Fact families (4 facts each)']], cfg)}
      <div class="row2">${sel('times', 'Times sign', [['×', '×'], ['x', 'x'], ['·', '·'], ['*', '*']], cfg)}${sel('div', 'Divide sign', [['÷', '÷'], ['/', '/'], [':', ':']], cfg)}</div>
      ${sel('words', 'Write facts as', [['symbols', 'Symbols (3 × 7 = 21)'], ['words', 'Words (3 times 7 is 21)']], cfg)}
      ${chk('numbered', 'Number the rows', cfg)}
    </details>

    <details><summary>4. Order</summary>
      ${sel('order', 'Order of facts', [['asc', 'Counting up (×1, ×2, ×3 …)'], ['desc', 'Counting down (×10, ×9 …)'], ['shuffle', 'Shuffled'], ['easy', 'Easy ones first (×1, ×2, ×10, ×5 …)'], ['oddEven', 'Odd multipliers, then even'], ['custom', 'My own order']], cfg)}
      ${cfg.order === 'custom' ? txt('customOrder', 'Multipliers in this order', cfg, 'e.g. 5, 2, 9, 3') : ''}
      ${chk('reshuffle', 'Shuffle each copy differently', cfg)}
      <div class="add-row"><input type="text" id="ts-code" maxlength="8" placeholder="Sheet code" aria-label="Sheet code"><button type="button" class="btn" id="ts-load">Reprint</button></div>
      <p class="muted">This sheet's code is <b id="ts-codeval">${seedCode(cfg.seed)}</b>. The same code and settings print the same sheet.</p>
    </details>

    <details><summary>5. Recall tools</summary>
      ${sel('key', 'Answers', [['none', 'No answers'], ['fold', 'Fold-under strip (cover, answer, then check)'], ['upside', 'Upside-down at the bottom'], ['page', 'Answer key on a separate page']], cfg)}
      <div class="row2">${chk('speed', 'Speed target box', cfg)}${txt('target', 'Minutes (blank: 3 s a fact)', cfg, 'auto', 'number', 'min="0" max="60" step="0.5"')}</div>
      ${chk('best', 'Personal best strip (time each try)', cfg)}
      ${chk('review', 'Spaced review ticks (tomorrow, 2 days, 4 days …)', cfg)}
      ${chk('markNote', 'Note to circle slow facts and mark them in the app', cfg)}
      ${chk('tips', 'Tip for each table (e.g. ×9: ×10 then take one away)', cfg)}
      <p><a href="#/progress">Mark facts missed on paper</a> so the app's practice brings them back.</p>
    </details>

    <details><summary>6. Page</summary>
      <div class="row2">${sel('paper', 'Paper', [['letter', 'US Letter'], ['a4', 'A4']], cfg)}${sel('orient', 'Turn', [['portrait', 'Portrait'], ['landscape', 'Landscape']], cfg)}</div>
      <div class="row2">${sel('margin', 'Margins', [['narrow', 'Narrow'], ['normal', 'Normal'], ['wide', 'Wide']], cfg)}${sel('cols', 'Columns', [['auto', 'Auto'], ...[1, 2, 3, 4, 5, 6].map((n) => [n, n])], cfg)}</div>
      <div class="row2">${sel('size', 'Text size', [['s', 'Small'], ['m', 'Medium'], ['l', 'Large'], ['xl', 'Extra large']], cfg)}${sel('spacing', 'Row spacing', [['tight', 'Tight'], ['normal', 'Normal'], ['roomy', 'Roomy']], cfg)}</div>
      ${sel('font', 'Font', [['plain', 'Clean print'], ['hand', 'School handwriting style'], ['mono', 'Lined-up digits']], cfg)}
      ${chk('fit', 'Shrink to fit when a sheet runs over', cfg)}
      ${chk('bold', 'Bold numbers', cfg)}${chk('titles', 'Block titles', cfg)}${chk('copyLine', 'Copy number in titles', cfg)}${chk('borders', 'Boxes round blocks', cfg)}${chk('lines', 'Line under each row', cfg)}${chk('stripes', 'Shade every other row', cfg)}${chk('colour', 'Colour', cfg)}${chk('cut', 'Cut lines (flash cards)', cfg)}
    </details>

    <details><summary>7. Heading</summary>
      ${txt('title', 'Title', cfg, 'Made from the tables')}
      ${txt('student', 'Student name', cfg, 'Leave blank to write it in')}
      ${txt('instr', 'Instruction line', cfg, 'Made from the row type')}
      ${chk('hName', 'Name', cfg)}${chk('hDate', 'Date', cfg)}${chk('hScore', 'Score', cfg)}${chk('hTime', 'Time taken', cfg)}
    </details>

    <details><summary>8. Saved settings</summary>
      <div class="add-row"><input type="text" id="ts-pname" maxlength="30" placeholder="Name, e.g. Ava's 7s" aria-label="Preset name"><button type="button" class="btn" id="ts-psave">Save</button></div>
      <ul class="presets">${presets().map((p, i) => `<li><button type="button" class="btn tiny" data-pload="${i}">${esc(p.name)}</button> <button type="button" class="btn tiny" data-pdel="${i}" aria-label="Delete ${esc(p.name)}">✕</button></li>`).join('') || '<li class="muted">None yet.</li>'}</ul>
      <button type="button" class="btn tiny" id="ts-reset">Back to default settings</button>
    </details>`;

  root.innerHTML = `<div class="page ws-page ts-page-wrap"><aside class="ws-controls card no-print" id="ts-controls"></aside><div class="ws-preview"><div class="tsheets" id="tsheets"></div></div></div>`;
  const $ = (s) => root.querySelector(s);
  const ctl = $('#ts-controls'), out = $('#tsheets');
  const keepOpen = () => [...ctl.querySelectorAll('details')].map((d) => d.open);

  const style = () => {
    let el = document.getElementById('page-size');
    if (!el) { el = document.createElement('style'); el.id = 'page-size'; document.head.appendChild(el); }
    const [w, h] = PAPER[cfg.paper] || PAPER.letter, land = cfg.orient === 'landscape', m = MARGIN[cfg.margin] || 12;
    const pw = land ? h : w, ph = land ? w : h;
    el.textContent = `@page { size: ${cfg.paper === 'a4' ? 'A4' : 'letter'} ${cfg.orient}; margin: ${m}mm; }`;
    out.style.setProperty('--pw', `${pw}mm`); out.style.setProperty('--ph', `${ph}mm`); out.style.setProperty('--pm', `${m}mm`);
    out.className = `tsheets fs-${cfg.size} sp-${cfg.spacing} font-${cfg.font} bs-${cfg.blankSize}${cfg.bold ? ' bold' : ''}${cfg.borders ? ' borders' : ''}${cfg.lines ? ' lines' : ''}${cfg.stripes ? ' stripes' : ''}${cfg.colour ? ' colour' : ''}${cfg.key === 'fold' ? ' fold' : ''}`;
  };
  // Measure each page against the paper and shrink text to fit when asked.
  const fit = () => {
    const pages = [...out.querySelectorAll('.ts-page')];
    let over = 0;
    for (const pg of pages) {
      const inner = pg.querySelector('.ts-inner');
      inner.style.removeProperty('--k');
      const avail = pg.clientHeight - 2 * parseFloat(getComputedStyle(pg).paddingTop || 0);
      let need = inner.scrollHeight;
      if (cfg.fit && need > avail) {
        let k = 1;
        for (let i = 0; i < 4 && need > avail; i++) { k = Math.max(MIN_K, k * (avail / need) * 0.98); inner.style.setProperty('--k', k.toFixed(3)); need = inner.scrollHeight; }
      }
      if (need > avail + 2) { over++; pg.classList.add('over'); } else pg.classList.remove('over');
    }
    const msg = $('#ts-fit');
    msg.className = `fitmsg${over ? ' warn' : ''}`;
    msg.textContent = over ? `${over === 1 ? 'One page runs' : `${over} pages run`} onto a second sheet of paper. ${cfg.fit ? 'It is too full to shrink and stay easy to read, so' : 'Turn on Shrink to fit, or'} use fewer tables, copies or rows, or a smaller text size.` : `${pages.length} page${pages.length === 1 ? '' : 's'} ready to print.`;
  };
  const paint = () => {
    style();
    const pages = buildAll(cfg, what);
    out.innerHTML = withSeed(cfg.seed + 1, () => pages.map(pageHtml).join('')) + (cfg.key === 'page' ? keyHtml(pages) : '');
    requestAnimationFrame(fit);
    state.tsheet = cfg; state.tsheetWhat = what; save();
    const cv = $('#ts-codeval'); if (cv) cv.textContent = seedCode(cfg.seed);
  };
  const drawControls = () => {
    const open = keepOpen();
    ctl.innerHTML = controls();
    ctl.querySelectorAll('details').forEach((d, i) => { if (open[i] !== undefined) d.open = open[i]; });
    bindControls();
  };
  const NUMS = ['from', 'to', 'copies', 'weakN', 'reviewN', 'target'];
  const REDRAW = ['source', 'show', 'order', 'format'];
  function bindControls() {
    ctl.querySelector('#ts-print').addEventListener('click', () => window.print());
    ctl.querySelector('#ts-new').addEventListener('click', () => { cfg.seed = newSeed(); paint(); });
    ctl.querySelector('#ts-load').addEventListener('click', () => { const n = codeSeed(ctl.querySelector('#ts-code').value); if (n === null) { ctl.querySelector('#ts-code').setCustomValidity('Not a sheet code'); ctl.querySelector('#ts-code').reportValidity(); return; } cfg.seed = n; paint(); });
    ctl.querySelector('#ts-what').addEventListener('change', (e) => { what = e.target.value; paint(); });
    ctl.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => { Object.assign(cfg, LADDER[+b.dataset.step].cfg, { format: 'rows' }); what = 'one'; cfg.seed = newSeed(); drawControls(); paint(); }));
    ctl.querySelector('#ts-psave').addEventListener('click', () => { const name = ctl.querySelector('#ts-pname').value.trim(); if (!name) { ctl.querySelector('#ts-pname').focus(); return; } const { seed, ...rest } = cfg; presets().push({ name, cfg: rest }); save(); drawControls(); });
    ctl.querySelectorAll('[data-pload]').forEach((b) => b.addEventListener('click', () => { Object.assign(cfg, presets()[+b.dataset.pload].cfg); drawControls(); paint(); }));
    ctl.querySelectorAll('[data-pdel]').forEach((b) => b.addEventListener('click', () => { presets().splice(+b.dataset.pdel, 1); save(); drawControls(); }));
    ctl.querySelector('#ts-reset').addEventListener('click', () => { Object.assign(cfg, defaults()); drawControls(); paint(); });
  }
  function onChange(e) {
    const t = e.target;
    if (t.dataset.table) {
      const n = +t.dataset.table;
      cfg.tables = t.checked ? [...new Set([...cfg.tables, n])].sort((a, b) => a - b) : cfg.tables.filter((x) => x !== n);
      if (!cfg.tables.length && !nums(cfg.extra).length) { cfg.tables = [n]; t.checked = true; }
      paint(); return;
    }
    const k = t.dataset.k; if (!k) return;
    if (t.type === 'text' && e.type === 'change') return;
    cfg[k] = t.type === 'checkbox' ? t.checked : NUMS.includes(k) ? Math.max(0, +t.value || 0) : t.value;
    if (k === 'copies') cfg.copies = Math.max(1, Math.min(12, cfg.copies || 1));
    if (REDRAW.includes(k)) drawControls();
    paint();
  }
  ctl.addEventListener('change', onChange);
  ctl.addEventListener('input', (e) => { if (e.target.dataset.k && e.target.type === 'text') { cfg[e.target.dataset.k] = e.target.value; paint(); } });
  ctl.innerHTML = controls();
  bindControls();
  paint();
}

export const _test = { buildAll, multipliers, ordered, nums, tablesOf };
