// Parent view: build and print worksheets from the same skill library.
import { SKILLS, STRANDS, skillById, makeProblem, levelFacts } from './skills.js';
import { R, loc, shuffle, withSeed, newSeed, seedCode, codeSeed } from './util.js';
import { answerHtml } from './check.js';
import { state, save } from './store.js';
import { gradeLabel, gradeChoices, gradeName, inGrade } from './practice.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const defaults = () => ({ skills: { 'times-tables': 'mix', 'division-facts': 'mix' }, count: 20, layout: 'roomy', key: 'answers', paper: R().paper, title: '', student: '', group: true, grade: 0 });

function levelFor(skill, setting, i, n) {
  const L = skill.levels.length;
  if (setting !== 'mix') return Math.min(L - 1, +setting);
  return n <= 1 ? 0 : Math.min(L - 1, Math.floor((i / n) * L));
}

// Fact skills deal from a shuffled deck per level, so a sheet uses every fact before any repeats.
// Levels overlap (the mixed level holds earlier facts), so facts used anywhere on the sheet are skipped.
function dealer(skill) {
  const decks = {}, used = new Set();
  return (lv) => {
    const all = levelFacts(skill, lv);
    if (!all.length) return null;
    if (!decks[lv]?.some((k) => !used.has(k))) decks[lv] = shuffle(all.filter((k) => !used.has(k)).length ? all.filter((k) => !used.has(k)) : all);
    let k = decks[lv].pop();
    while (used.has(k) && decks[lv].length) k = decks[lv].pop();
    used.add(k);
    return k;
  };
}

// Same settings + same seed always give the same sheet, so a sheet code reprints it.
function build(cfg) {
  return withSeed(cfg.seed, () => {
    const ids = Object.keys(cfg.skills).filter(skillById);
    if (!ids.length) return [];
    const per = Math.floor(cfg.count / ids.length), extra = cfg.count % ids.length;
    const sections = [];
    ids.forEach((id, k) => {
      const skill = skillById(id), n = per + (k < extra ? 1 : 0), seen = [], items = [];
      const deal = skill.make ? dealer(skill) : null;
      for (let i = 0; i < n; i++) {
        const lv = levelFor(skill, cfg.skills[id], i, n);
        const p = makeProblem(skill, lv, seen, deal ? deal(lv) : null);
        seen.push(p.q); items.push(p);
      }
      if (n) sections.push({ skill, items, setting: cfg.skills[id] });
    });
    sections.mixed = shuffle(sections.flatMap((s) => s.items.map((p) => ({ p, s }))));
    return sections;
  });
}

const answerArea = (p, roomy) => {
  const a = p.ans;
  if (p.stack) return '';
  if (a.type === 'choice') return a.inline ? '' : `<div class="ws-options">${a.options.map((o, i) => `<span><i>${'ABCD'[i]}</i> ${o}</span>`).join('')}</div>`;
  const line = '<span class="ws-line"></span>';
  let inner;
  if (a.type === 'rem') inner = `${line} R <span class="ws-line short"></span>`;
  else if (a.type === 'pair') inner = `<span class="ws-line short"></span> ${a.sep} <span class="ws-line short"></span>`;
  else if (a.type === 'time') inner = `<span class="ws-line short"></span> : <span class="ws-line short"></span>`;
  else inner = `${a.prefix || ''} ${line} ${a.unit || ''}`;
  return `<div class="ws-answer">${roomy ? 'Answer: ' : ''}${inner}</div>`;
};
const keyAnswer = (p) => (p.ans.type === 'choice' && !p.ans.inline ? `${'ABCD'[p.ans.correct]} (${answerHtml(p)})` : answerHtml(p));

function paperHtml(cfg, sections) {
  const total = sections.reduce((n, s) => n + s.items.length, 0);
  const roomy = cfg.layout === 'roomy';
  const title = cfg.title.trim() || (sections.length === 1 ? sections[0].skill.name : loc('Maths Practice'));
  const sub = sections.map((s) => s.skill.name).join(' · ');
  const items = sections.mixed;
  const itemHtml = ({ p }) => `<li class="ws-item${p.visual ? ' has-visual' : ''}${p.stack ? ' has-stack' : ''}">
      <div class="ws-q">${p.q}</div>${p.visual ? `<div class="ws-visual">${p.visual}</div>` : ''}
      ${p.stack ? `<div class="stack"><span>${p.stack.top}</span><span><em>${p.stack.op}</em>${p.stack.bottom}</span></div><div class="ws-stack-space"></div>` : ''}
      ${roomy && !p.stack && p.ans.type !== 'choice' ? '<div class="ws-work"></div>' : ''}${answerArea(p, roomy)}</li>`;
  let body;
  if (cfg.group) {
    body = sections.map((s) => `<section class="ws-section"><h3>${s.skill.name}<span>${s.setting === 'mix' ? 'easier to harder' : s.skill.levels[Math.min(s.skill.levels.length - 1, +s.setting)].name}</span></h3>
      <ol class="ws-grid ${cfg.layout}">${s.items.map((p) => itemHtml({ p })).join('')}</ol></section>`).join('');
  } else {
    body = `<ol class="ws-grid ${cfg.layout}">${items.map(itemHtml).join('')}</ol>`;
  }
  const ordered = cfg.group ? sections.flatMap((s) => s.items) : items.map((x) => x.p);
  let key = '';
  if (cfg.key !== 'none') {
    key = `<section class="ws-key"><header class="ws-head"><div><h2>Answer key</h2><p>${esc(title)} · Sheet code ${seedCode(cfg.seed)}</p></div></header>
      <ol class="ws-key-list ${cfg.key}">${ordered.map((p) => `<li><b>${keyAnswer(p)}</b>${cfg.key === 'steps' ? `<div class="ws-key-steps">${p.steps.filter((s) => !s.includes('<svg')).join(' ')}</div>` : ''}</li>`).join('')}</ol></section>`;
  }
  return `<header class="ws-head"><div><h2>${esc(title)}</h2><p>${sub}</p></div>
      <div class="ws-meta"><span>Name: <i>${esc(cfg.student)}</i></span><span>Date: <i></i></span><span>Score: <i class="short"></i> / ${total}</span></div></header>
    ${body}<footer class="ws-foot">Made with Math Practice Lab · Sheet code <b>${seedCode(cfg.seed)}</b></footer>${key}`;
}

export function renderWorksheets(root) {
  const cfg = { ...defaults(), ...(state.sheet || {}) };
  if (!Number.isFinite(cfg.seed)) cfg.seed = newSeed();
  cfg.skills = { ...(state.sheet?.skills || defaults().skills) };
  let sections = [];

  const skillRow = (s) => {
    const on = s.id in cfg.skills;
    return `<div class="pick-row ${on ? 'on' : ''}" data-id="${s.id}">
      <label><input type="checkbox" data-skill="${s.id}" ${on ? 'checked' : ''}> <span aria-hidden="true">${s.icon}</span> ${s.name} <small>${gradeLabel(s)}</small></label>
      <select data-level="${s.id}" aria-label="Level for ${s.name}" ${on ? '' : 'hidden'}>
        <option value="mix">Mixed: easier to harder</option>${s.levels.map((l, i) => `<option value="${i}" ${String(cfg.skills[s.id]) === String(i) ? 'selected' : ''}>${i + 1}. ${l.name}</option>`).join('')}</select></div>`;
  };
  const pickerHtml = () => STRANDS.map((st) => {
    const items = SKILLS.filter((s) => s.strand === st && (inGrade(s, cfg.grade) || s.id in cfg.skills));
    if (!items.length) return '';
    const chosen = items.filter((s) => s.id in cfg.skills).length;
    return `<details class="pick-group" ${chosen ? 'open' : ''}><summary>${st}${chosen ? ` <b>${chosen}</b>` : ''}</summary>${items.map(skillRow).join('')}</details>`;
  }).join('');

  root.innerHTML = `<div class="page ws-page">
    <aside class="ws-controls card no-print">
      <h1>Worksheet maker</h1>
      <nav class="tabs" aria-label="Printables"><a class="on" aria-current="page" href="#/worksheets">Mixed worksheet</a><a href="#/tables">Times table sheets</a></nav>
      <p class="muted">Choose skills, then print or save as PDF. Each sheet has a code: type it in later to reprint the same questions.</p>
      <div class="ws-buttons">
        <button type="button" class="btn primary" id="ws-print">🖨️ Print / Save PDF</button>
        <button type="button" class="btn" id="ws-new">🎲 New questions</button>
      </div>
      <h2>1. Skills</h2>
      <label class="field">Show skills for <select id="ws-grade"><option value="0">All grades</option>${gradeChoices().map((n) => `<option value="${n}" ${cfg.grade === n ? 'selected' : ''}>${gradeName(n)}</option>`).join('')}</select></label>
      <div id="ws-picker"></div>
      <h2>2. Layout</h2>
      <label class="field">Number of questions <input type="number" id="ws-count" min="4" max="80" step="1" value="${cfg.count}"></label>
      <label class="field">Style <select id="ws-layout"><option value="roomy">Roomy, with working space</option><option value="compact">Compact, for quick drills</option></select></label>
      <label class="field">Answer key <select id="ws-key"><option value="answers">Answers only</option><option value="steps">Answers with worked steps</option><option value="none">No answer key</option></select></label>
      <label class="field">Paper <select id="ws-paper"><option value="letter">US Letter</option><option value="a4">A4</option></select></label>
      <label class="check"><input type="checkbox" id="ws-group" ${cfg.group ? 'checked' : ''}> Group questions by skill</label>
      <h2>3. Heading</h2>
      <label class="field">Title <input type="text" id="ws-title" maxlength="60" placeholder="${loc('Maths Practice')}" value="${esc(cfg.title)}"></label>
      <label class="field">Student name <input type="text" id="ws-student" maxlength="40" placeholder="Leave blank to write it in" value="${esc(cfg.student)}"></label>
      <h2>4. Reprint a sheet</h2>
      <div class="add-row"><input type="text" id="ws-code" maxlength="8" placeholder="Sheet code" aria-label="Sheet code" autocapitalize="characters"><button type="button" class="btn" id="ws-load">Load</button></div>
      <p class="muted" id="ws-code-msg" role="status">This sheet's code is <b>${seedCode(cfg.seed)}</b>. Codes reprint with the same skills and settings.</p>
    </aside>
    <div class="ws-preview"><div class="paper" id="paper"></div></div></div>`;

  const $ = (s) => root.querySelector(s);
  $('#ws-layout').value = cfg.layout; $('#ws-key').value = cfg.key; $('#ws-paper').value = cfg.paper;

  const pageStyle = () => {
    let el = document.getElementById('page-size');
    if (!el) { el = document.createElement('style'); el.id = 'page-size'; document.head.appendChild(el); }
    el.textContent = `@page { size: ${cfg.paper === 'a4' ? 'A4' : 'letter'} portrait; margin: 12mm; }`;
    $('#paper').dataset.paper = cfg.paper;
  };
  const paint = () => {
    $('#paper').innerHTML = sections.length ? paperHtml(cfg, sections) : '<p class="empty">Tick at least one skill on the left to build a worksheet.</p>';
    pageStyle();
  };
  const regen = () => {
    cfg.count = Math.max(4, Math.min(80, Math.round(+cfg.count) || 20));
    sections = build(cfg); paint(); state.sheet = cfg; save();
    $('#ws-code-msg').innerHTML = `This sheet's code is <b>${seedCode(cfg.seed)}</b>. Codes reprint with the same skills and settings.`;
  };
  const drawPicker = () => { $('#ws-picker').innerHTML = pickerHtml(); };

  $('#ws-picker').addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.skill) {
      if (t.checked) cfg.skills[t.dataset.skill] = 'mix'; else delete cfg.skills[t.dataset.skill];
      const rowEl = t.closest('.pick-row'); rowEl.classList.toggle('on', t.checked); rowEl.querySelector('select').hidden = !t.checked;
      const grp = t.closest('.pick-group'), n = grp.querySelectorAll('input:checked').length, sum = grp.querySelector('summary');
      sum.innerHTML = sum.textContent.replace(/\s*\d+$/, '') + (n ? ` <b>${n}</b>` : '');
    } else if (t.dataset.level) cfg.skills[t.dataset.level] = t.value;
    regen();
  });
  $('#ws-grade').addEventListener('change', (e) => { cfg.grade = e.target.value === 'K' ? 'K' : +e.target.value; drawPicker(); state.sheet = cfg; save(); });
  const bind = (id, key, ev = 'change', regenerate = true) => $(id).addEventListener(ev, (e) => { cfg[key] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; if (regenerate) regen(); else { paint(); state.sheet = cfg; save(); } });
  bind('#ws-count', 'count'); bind('#ws-layout', 'layout', 'change', false); bind('#ws-key', 'key', 'change', false); bind('#ws-paper', 'paper', 'change', false);
  bind('#ws-group', 'group', 'change', false); bind('#ws-title', 'title', 'input', false); bind('#ws-student', 'student', 'input', false);
  $('#ws-new').addEventListener('click', () => { cfg.seed = newSeed(); regen(); });
  $('#ws-load').addEventListener('click', () => {
    const n = codeSeed($('#ws-code').value);
    if (n === null) { $('#ws-code-msg').textContent = 'That code has a letter that is not used in sheet codes. Check it and try again.'; return; }
    cfg.seed = n; regen();
  });
  $('#ws-code').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $('#ws-load').click(); } });
  $('#ws-print').addEventListener('click', () => window.print());

  drawPicker(); regen();
}
