// Student practice: skill browser and the adaptive practice session.
import { SKILLS, STRANDS, skillById, makeProblem } from './skills.js';
import { FCPS, fcpsUrl } from './curriculum.js';
import { R, pick, loc } from './util.js';
import { readInput, check, answerHtml, userHtml } from './check.js';
import { profile, peek, rec, record, setLevel, state, save, STREAK_TO_LEVEL_UP } from './store.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Kindergarten is grade 0 in skill ranges and 'K' in grade pickers (where 0 means all grades).
const gk = (n) => (n === 0 ? 'K' : n);
export const gradeLabel = (s) => (s.grades[1] === 0 ? 'Kindergarten' : `${R().grade}${s.grades[1] > s.grades[0] ? 's' : ''} ${gk(s.grades[0])}${s.grades[1] > s.grades[0] ? '–' + s.grades[1] : ''}`);
export const gradeName = (g) => (g === 'K' ? 'Kindergarten' : `${R().grade} ${g}`);
export const gradeChoices = () => [...(R().key === 'us' ? ['K'] : []), 1, 2, 3, 4, 5, 6];
// The picked grade as a number (0 for kindergarten), or null for all grades.
export const gradeNum = (g) => (g === 'K' ? (R().key === 'us' ? 0 : null) : +g || null);
export const inGrade = (s, g) => { const n = gradeNum(g); return n === null || (s.grades[0] <= n && n <= s.grades[1]); };

// ---------------------------------------------------------------- browser
const statusOf = (s) => {
  const r = peek(s.id);
  if (!r || !r.att) return { key: 'new', text: 'Not started', level: 0 };
  if (r.mastered) return { key: 'mastered', text: 'Mastered', level: s.levels.length };
  return { key: 'going', text: `Level ${r.level + 1} of ${s.levels.length}`, level: r.level };
};
const needsReview = (s) => { const r = peek(s.id); if (!r || r.att < 3 || r.mastered) return false; const last = r.recent.slice(-5); return last.reduce((a, b) => a + b, 0) / last.length < 0.6; };

// `span` = [first, last] level for a curriculum unit, shown instead of the grade range.
const skillCard = (s, span) => {
  const st = statusOf(s);
  const pips = s.levels.map((_, i) => `<i class="${i < st.level ? 'on' : ''}${span && (i < span[0] || i > span[1]) ? ' out' : ''}"></i>`).join('');
  const meta = span ? (span[0] === span[1] ? `Level ${span[0] + 1}: ${s.levels[span[0]].name}` : `Levels ${span[0] + 1}–${span[1] + 1}: ${s.levels[span[0]].name} to ${s.levels[span[1]].name.replace(/^./, (c) => c.toLowerCase())}`) : gradeLabel(s);
  return `<a class="skill-card ${st.key}" href="#/practice/${s.id}${span ? '/' + (span[0] + 1) : ''}">
    <span class="skill-icon" aria-hidden="true">${s.icon}</span>
    <span class="skill-body"><strong>${s.name}</strong><span class="skill-meta">${meta}</span>
      <span class="pips" aria-hidden="true">${pips}</span></span>
    <span class="skill-status">${st.key === 'mastered' ? '⭐ ' : ''}${st.text}</span></a>`;
};

// FCPS year-at-a-glance for one grade: units in teaching order, each with its skills and levels.
function planHtml(n) {
  const units = FCPS[n] || [];
  const inPlan = new Set(units.flatMap((u) => u.skills.map(([id]) => id)));
  let html = `<p class="plan-note">Following the <a href="${fcpsUrl(n)}" target="_blank" rel="noopener">FCPS ${n ? `Grade ${n}` : 'Kindergarten'} math year at a glance</a> (Virginia SOL), unit by unit. Each card starts at the levels that unit teaches.</p>`;
  let q = 0;
  for (const u of units) {
    if (u.q !== q) { q = u.q; html += `<h2 class="quarter">Quarter ${q}</h2>`; }
    const cards = u.skills.map(([id, a, b]) => { const s = skillById(id); return s ? skillCard(s, [a, b]) : ''; }).join('');
    html += `<section class="strand unit"><h3>${u.title}</h3>${cards ? `<div class="skill-grid">${cards}</div>` : ''}${u.gap ? `<p class="gap">${cards ? 'Also in this unit, best done hands-on' : 'Best done hands-on, away from the screen'}: ${u.gap.replace(/^./, (c) => c.toLowerCase())}.</p>` : ''}</section>`;
  }
  const extra = SKILLS.filter((s) => !inPlan.has(s.id) && s.base && s.base.grades[0] <= n && n <= s.base.grades[1]);
  if (extra.length) html += `<section class="strand"><h2>More practice for this grade</h2><p class="plan-note">Not in the FCPS plan for this grade, but good stretch or review.</p><div class="skill-grid">${extra.map((s) => skillCard(s)).join('')}</div></section>`;
  return html;
}

export function renderBrowser(root) {
  const pickNow = () => { const v = state.settings.grade ?? (state.settings.gradeFilter || 0); return v === 'K' && R().key !== 'us' ? 0 : v; };
  const g = pickNow();
  const draw = () => {
    const q = (root.querySelector('#skill-search')?.value || '').trim().toLowerCase();
    const grade = pickNow(), n = gradeNum(grade);
    if (!q && n !== null && R().key === 'us') { root.querySelector('#skill-list').innerHTML = planHtml(n); return; }
    const list = SKILLS.filter((s) => inGrade(s, grade) && (!q || (s.name + ' ' + s.strand + ' ' + s.levels.map((l) => l.name).join(' ')).toLowerCase().includes(q)));
    const recent = SKILLS.filter((s) => peek(s.id)?.att && !peek(s.id).mastered).sort((a, b) => peek(b.id).last - peek(a.id).last).slice(0, 3);
    const review = SKILLS.filter(needsReview).filter((s) => !recent.includes(s)).slice(0, 3);
    let html = '';
    if (!q && n === null && recent.length) html += `<section class="strand"><h2>Keep going</h2><div class="skill-grid">${recent.map((s) => skillCard(s)).join('')}</div></section>`;
    if (!q && n === null && review.length) html += `<section class="strand"><h2>Worth another look</h2><div class="skill-grid">${review.map((s) => skillCard(s)).join('')}</div></section>`;
    for (const strand of STRANDS) {
      const items = list.filter((s) => s.strand === strand);
      if (items.length) html += `<section class="strand"><h2>${strand}</h2><div class="skill-grid">${items.map((s) => skillCard(s)).join('')}</div></section>`;
    }
    root.querySelector('#skill-list').innerHTML = html || '<p class="empty">No skills match. Try a different search or pick another grade.</p>';
  };
  const p = profile();
  root.innerHTML = `<div class="page">
    <header class="page-head"><h1>Hi ${esc(p.name)}! ${p.avatar} ${loc('What shall we practise today?')}</h1>
      <p>Pick a skill. Get three right in a row to move up a level, and finish every level to earn a star.</p></header>
    <div class="filters">
      <div class="chips" role="group" aria-label="Grade">
        ${[0, ...gradeChoices()].map((n) => `<button class="chip ${g === n ? 'on' : ''}" data-grade="${n}" aria-pressed="${g === n}">${n === 'K' ? 'K' : n ? `${R().grade} ${n}` : 'All'}</button>`).join('')}
      </div>
      <input id="skill-search" type="search" placeholder="Search skills, like fractions" aria-label="Search skills">
    </div>
    <div id="skill-list"></div></div>`;
  root.querySelectorAll('[data-grade]').forEach((b) => b.addEventListener('click', () => {
    state.settings.grade = b.dataset.grade === 'K' ? 'K' : +b.dataset.grade; save();
    root.querySelectorAll('[data-grade]').forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    draw();
  }));
  root.querySelector('#skill-search').addEventListener('input', draw);
  draw();
}

// ---------------------------------------------------------------- session
const PRAISE = ['Correct!', 'Nice work!', 'You got it!', 'Great thinking!', 'Spot on!', 'Well done!', 'Brilliant!'];
const speakable = (html) => html
  .replace(/<span class="fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, ' $1 over $2 ')
  .replace(/<span class="blank"><\/span>/g, ' blank ').replace(/<small>.*?<\/small>/g, '').replace(/<[^>]+>/g, ' ')
  .replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/−/g, ' minus ').replace(/&lt;/g, '').replace(/&gt;/g, '').replace(/\s+/g, ' ');

const inp = (k, w, label) => `<input class="ans-in" data-k="${k}" style="width:${w}ch" inputmode="none" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${label}">`;
function answerFields(p) {
  const a = p.ans;
  if (a.type === 'num') {
    const w = Math.max(5, String(p.answerText ?? a.value).length + 3);
    return `${a.prefix ? `<span class="unit">${a.prefix}</span>` : ''}${inp('v', w, 'Your answer')}${a.unit ? `<span class="unit">${a.unit}</span>` : ''}`;
  }
  if (a.type === 'choice') return `<div class="choices ${a.inline ? 'inline' : ''}">${a.options.map((o, i) => `<button type="button" class="choice" data-i="${i}" aria-pressed="false">${o}</button>`).join('')}</div>`;
  if (a.type === 'rem') return `${inp('q', 6, 'Quotient')}<span class="unit">remainder</span>${inp('r', 4, 'Remainder')}`;
  if (a.type === 'pair') return `${inp('a', 4, 'First number')}<span class="unit">${a.sep}</span>${inp('b', 4, 'Second number')}`;
  if (a.type === 'time') return `${inp('h', 4, 'Hours')}<span class="unit">:</span>${inp('m', 4, 'Minutes')}`;
  const whole = a.mixedOk || a.form === 'mixed';
  return `${whole ? inp('w', 4, 'Whole number') : ''}<span class="frac-in">${inp('n', 5, 'Top number')}<span class="bar"></span>${inp('d', 5, 'Bottom number')}</span>`;
}
const stackHtml = (st) => `<div class="stack"><span>${st.top}</span><span><em>${st.op}</em>${st.bottom}</span></div>`;

export function renderSession(root, skillId, startLevel) {
  const skill = skillById(skillId);
  if (!skill) { location.hash = '#/practice'; return; }
  const r = rec(skill.id);
  // Opened from a curriculum unit: jump up to the unit's first level if not there yet.
  const lv = (+startLevel || 0) - 1;
  if (lv > r.level && lv < skill.levels.length && !r.mastered) setLevel(skill, lv);
  const seen = [];
  let p = null, locked = false, assisted = false, choice = null, activeInput = null, sessionRight = 0, sessionTotal = 0;

  root.innerHTML = `<div class="page session">
    <header class="session-head">
      <a class="back" href="#/practice" aria-label="Back to all skills">←</a>
      <div class="session-title"><span class="skill-icon" aria-hidden="true">${skill.icon}</span><div><h1>${skill.name}</h1><span id="score-line" class="skill-meta"></span></div></div>
      <label class="level-pick">Level <select id="level-select" aria-label="Change level">${skill.levels.map((l, i) => `<option value="${i}">${i + 1}. ${l.name}</option>`).join('')}</select></label>
    </header>
    <div class="level-track" id="level-track" aria-hidden="true"></div>
    <div class="session-grid">
      <section class="card question" aria-live="polite">
        <div class="streak" id="streak"></div>
        <div id="q-area"></div>
        <div class="answer-row" id="answer-row"></div>
        <div class="q-actions">
          <button type="button" class="btn ghost" id="btn-hint">💡 Hint</button>
          ${'speechSynthesis' in window ? '<button type="button" class="btn ghost" id="btn-speak" aria-label="Read the question aloud">🔊 Read it</button>' : ''}
          <button type="button" class="btn primary big" id="btn-check" disabled>Check</button>
        </div>
        <div id="hint" class="hint" hidden></div>
        <div id="feedback" class="feedback" hidden tabindex="-1"></div>
      </section>
      <aside class="side">
        <div class="keypad" id="keypad" aria-label="Number pad"></div>
        <details class="scratch" id="scratch" ${window.innerWidth > 700 ? 'open' : ''}><summary>✏️ Scratch pad <button type="button" class="btn tiny" id="btn-clear">Clear</button></summary>
          <canvas id="pad" aria-label="Drawing area for working out"></canvas></details>
      </aside>
    </div></div>`;

  const $ = (s) => root.querySelector(s);
  const qArea = $('#q-area'), row = $('#answer-row'), fb = $('#feedback'), btnCheck = $('#btn-check'), hint = $('#hint');

  const drawHeader = () => {
    $('#level-select').value = r.level;
    $('#level-track').innerHTML = skill.levels.map((l, i) => `<span class="${r.mastered || i < r.level ? 'done' : i === r.level ? 'now' : ''}" title="Level ${i + 1}: ${esc(l.name)}"></span>`).join('');
    $('#streak').innerHTML = `<span class="lv">Level ${r.level + 1} of ${skill.levels.length} · ${skill.levels[r.level].name}</span>` +
      `<span class="dots-row" title="Get ${STREAK_TO_LEVEL_UP} in a row to move up">${Array.from({ length: STREAK_TO_LEVEL_UP }, (_, i) => `<i class="${i < r.streak ? 'on' : ''}"></i>`).join('')}</span>`;
    $('#score-line').textContent = sessionTotal ? `${sessionRight} of ${sessionTotal} correct this session` : gradeLabel(skill);
  };

  const raw = () => {
    if (p.ans.type === 'choice') return { i: choice };
    const o = {}; row.querySelectorAll('.ans-in').forEach((el) => { o[el.dataset.k] = el.value; }); return o;
  };
  const refresh = () => { btnCheck.disabled = locked || !readInput(p, raw()); };

  const buildKeypad = () => {
    const kp = $('#keypad');
    if (p.ans.type === 'choice') { kp.hidden = true; return; }
    kp.hidden = false;
    const many = row.querySelectorAll('.ans-in').length > 1;
    const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3', p.ans.neg ? '−' : '.', '0', '⌫'];
    kp.innerHTML = keys.map((k) => `<button type="button" data-key="${k}" ${k === '⌫' ? 'aria-label="Delete"' : ''}>${k}</button>`).join('') +
      (p.ans.neg ? '<button type="button" data-key=".">.</button>' : '') + (many ? '<button type="button" data-key="next" class="wide">Next box →</button>' : '');
  };

  const focusFirst = () => { const el = row.querySelector('.ans-in'); if (el) { activeInput = el; el.focus({ preventScroll: true }); } };

  const next = () => {
    p = makeProblem(skill, r.level, seen);
    seen.push(p.q); if (seen.length > 10) seen.shift();
    locked = false; assisted = false; choice = null;
    qArea.innerHTML = `<div class="q-text">${p.q}</div>${p.visual ? `<div class="q-visual">${p.visual}</div>` : ''}${p.stack ? stackHtml(p.stack) : ''}`;
    row.innerHTML = answerFields(p); row.className = 'answer-row' + (p.stack ? ' under-stack' : '');
    fb.hidden = true; fb.innerHTML = ''; hint.hidden = true; fb.className = 'feedback';
    $('#btn-hint').hidden = false; btnCheck.hidden = false; btnCheck.textContent = 'Check';
    buildKeypad(); drawHeader(); refresh(); clearPad(); focusFirst();
  };

  const submit = () => {
    const u = readInput(p, raw());
    if (!u || locked) return;
    const res = check(p, u);
    if (res.status === 'retry') {
      fb.hidden = false; fb.className = 'feedback retry';
      fb.innerHTML = `<div class="fb-head">🤏 Almost there</div><p>${res.note}</p>`;
      return;
    }
    locked = true; sessionTotal++;
    const ok = res.status === 'correct'; if (ok) sessionRight++;
    const event = record(skill, ok, assisted);
    row.querySelectorAll('.ans-in').forEach((el) => { el.readOnly = true; el.classList.add(ok ? 'good' : 'bad'); });
    row.querySelectorAll('.choice').forEach((b) => { b.disabled = true; if (+b.dataset.i === p.ans.correct) b.classList.add('good'); else if (+b.dataset.i === choice) b.classList.add('bad'); });
    $('#btn-hint').hidden = true; btnCheck.hidden = true; hint.hidden = true; $('#keypad').hidden = true;
    const steps = `<ol class="steps">${p.steps.map((s) => `<li>${s}</li>`).join('')}</ol>`;
    let html;
    if (ok) {
      html = `<div class="fb-head">✅ ${pick(PRAISE)}</div>
        <p>The answer is <b class="ans">${answerHtml(p)}</b>.${assisted ? ' You used a hint, so this one does not count towards your streak.' : ''}</p>
        <details><summary>See how to work it out</summary>${steps}</details>`;
    } else {
      html = `<div class="fb-head">🔎 Not quite. Let's look at it together.</div>
        <p>You answered <b class="ans mine">${userHtml(p, u)}</b>. The correct answer is <b class="ans">${answerHtml(p)}</b>.</p>
        ${res.note ? `<div class="fb-block why"><h3>What happened</h3><p>${res.note}</p></div>` : ''}
        <div class="fb-block"><h3>How to solve it</h3>${steps}</div>
        <div class="fb-block tip"><h3>Next time</h3><p>${p.tip}</p></div>`;
    }
    let nextLabel = ok ? 'Next question →' : 'Try a similar one →';
    if (event === 'levelup') html += `<div class="banner up">⬆️ Level up! Three in a row. Next: <b>${skill.levels[r.level].name}</b>.</div>`;
    if (event === 'leveldown') { html += `<div class="banner down">Let's take a step back and build up again with <b>${skill.levels[r.level].name}</b>. You will be back here soon.</div>`; nextLabel = 'Try an easier one →'; }
    if (event === 'mastered') {
      const more = SKILLS.find((s) => s.strand === skill.strand && s.id !== skill.id && !peek(s.id)?.mastered) || SKILLS.find((s) => !peek(s.id)?.mastered && s.id !== skill.id);
      html += `<div class="banner mastered">⭐ You mastered <b>${skill.name}</b>! You answered the hardest level three times in a row.
        ${more ? `<a class="btn" href="#/practice/${more.id}">Next skill: ${more.icon} ${more.name}</a>` : ''}</div>`;
      nextLabel = loc('Keep practising →'); confetti(root);
    }
    html += `<div class="fb-actions"><button type="button" class="btn primary big" id="btn-next">${nextLabel}</button></div>`;
    fb.className = 'feedback ' + (ok ? 'good' : 'bad'); fb.innerHTML = html; fb.hidden = false;
    drawHeader();
    const bn = $('#btn-next'); bn.addEventListener('click', next); bn.focus({ preventScroll: true });
    if (!ok) fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  // ---- input handling
  row.addEventListener('focusin', (e) => { if (e.target.classList.contains('ans-in')) activeInput = e.target; });
  row.addEventListener('input', (e) => {
    const el = e.target; if (!el.classList.contains('ans-in')) return;
    const allowDot = p.ans.type === 'num', allowNeg = !!p.ans.neg;
    let v = el.value.replace(/−/g, '-').replace(allowDot ? /[^0-9.\-]/g : /[^0-9\-]/g, '');
    v = (allowNeg && v.startsWith('-') ? '-' : '') + v.replace(/-/g, '');
    const dot = v.indexOf('.'); if (dot >= 0) v = v.slice(0, dot + 1) + v.slice(dot + 1).replace(/\./g, '');
    el.value = v.slice(0, 10);
    if (!fb.hidden && fb.classList.contains('retry')) fb.hidden = true;
    refresh();
  });
  row.addEventListener('click', (e) => {
    const b = e.target.closest('.choice'); if (!b || locked) return;
    choice = +b.dataset.i;
    row.querySelectorAll('.choice').forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    refresh();
  });
  const moveNext = () => { const all = [...row.querySelectorAll('.ans-in')], i = all.indexOf(activeInput); if (i >= 0 && i < all.length - 1) { all[i + 1].focus(); return true; } return false; };
  const onKey = (e) => {
    if (!root.contains(qArea)) { document.removeEventListener('keydown', onKey); return; }
    if (e.key !== 'Enter' || e.target.closest('select, summary, a, dialog')) return;
    if (locked) { if (e.target.id !== 'btn-next') { e.preventDefault(); next(); } return; }
    if (e.target.classList?.contains('choice')) return;
    e.preventDefault();
    if (!btnCheck.disabled) submit(); else moveNext();
  };
  document.addEventListener('keydown', onKey);
  $('#keypad').addEventListener('pointerdown', (e) => { if (e.target.closest('button')) e.preventDefault(); });
  $('#keypad').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || locked) return;
    const el = activeInput && row.contains(activeInput) ? activeInput : row.querySelector('.ans-in'); if (!el) return;
    const k = b.dataset.key;
    if (k === 'next') { activeInput = el; if (!moveNext()) row.querySelector('.ans-in').focus(); return; }
    if (k === '⌫') el.value = el.value.slice(0, -1);
    else if (k === '−') el.value = el.value.startsWith('-') ? el.value.slice(1) : '-' + el.value;
    else el.value += k;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    if (document.activeElement !== el) el.focus({ preventScroll: true });
  });
  btnCheck.addEventListener('click', submit);
  $('#btn-hint').addEventListener('click', () => { assisted = true; hint.hidden = false; hint.innerHTML = `<b>Hint:</b> ${p.tip}${p.steps.length > 1 ? `<br><b>First step:</b> ${p.steps[0]}` : ''}`; });
  $('#btn-speak')?.addEventListener('click', () => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(speakable(p.q)); u.rate = 0.9; speechSynthesis.speak(u); } catch { /* no speech available */ } });
  $('#level-select').addEventListener('change', (e) => { setLevel(skill, +e.target.value); next(); });

  // ---- scratch pad
  const canvas = $('#pad'), ctx = canvas.getContext('2d');
  let drawing = false;
  const sizePad = () => { const w = canvas.clientWidth, h = canvas.clientHeight, d = window.devicePixelRatio || 1; if (!w) return; canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1f2544'; };
  function clearPad() { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.restore(); }
  const pos = (e) => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  canvas.addEventListener('pointerdown', (e) => { if (!canvas.width || canvas.width !== Math.round(canvas.clientWidth * (window.devicePixelRatio || 1))) sizePad(); drawing = true; canvas.setPointerCapture(e.pointerId); const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 0.1, y + 0.1); ctx.stroke(); e.preventDefault(); });
  canvas.addEventListener('pointermove', (e) => { if (!drawing) return; const [x, y] = pos(e); ctx.lineTo(x, y); ctx.stroke(); });
  ['pointerup', 'pointercancel'].forEach((t) => canvas.addEventListener(t, () => { drawing = false; }));
  $('#btn-clear').addEventListener('click', (e) => { e.preventDefault(); clearPad(); });
  $('#scratch').addEventListener('toggle', sizePad);
  sizePad();

  next();
}

function confetti(root) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
  const colors = ['#7c5cff', '#ffb703', '#06d6a0', '#ef476f', '#118ab2'];
  for (let i = 0; i < 60; i++) { const s = document.createElement('i'); s.style.cssText = `left:${Math.random() * 100}%;background:${colors[i % 5]};animation-delay:${Math.random() * 0.6}s;animation-duration:${1.6 + Math.random() * 1.2}s`; box.appendChild(s); }
  root.appendChild(box); setTimeout(() => box.remove(), 3500);
}
