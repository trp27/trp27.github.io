// Student practice: skill browser and the adaptive practice session.
import { SKILLS, STRANDS, skillById, makeProblem, levelFacts, skillFacts, matches } from './skills.js';
import { FCPS, fcpsUrl } from './curriculum.js';
import { R, loc } from './util.js';
import { profile, peek, rec, record, setLevel, state, save, earned, reviewDue, dayStreak, addMistake, mistakes, assignments, STREAK_TO_LEVEL_UP, STREAK_TO_MASTER, REVIEW_DAYS } from './store.js';
import { FactPicker, recordFact, coverage, FAST_MS, dueKeys, SKILL_OF } from './facts.js';
import { questionCard, esc, exampleHtml, secs } from './qcard.js';
import { gridHtml, legendHtml, summaryLine } from './factgrid.js';
import { checkBadges, badgeBanner } from './badges.js';

// Kindergarten is grade 0 in skill ranges and 'K' in grade pickers (where 0 means all grades).
const gk = (n) => (n === 0 ? 'K' : n);
export const gradeLabel = (s) => {
  if (s.grades[1] === 0) return 'Kindergarten';
  const many = s.grades[1] > s.grades[0], word = R().grade;
  return `${many && word === 'Grade' ? 'Grades' : word} ${gk(s.grades[0])}${many ? '–' + s.grades[1] : ''}`;
};
export const gradeName = (g) => (g === 'K' ? 'Kindergarten' : `${R().grade} ${g}`);
export const gradeChoices = () => [...(R().key === 'us' ? ['K'] : []), 1, 2, 3, 4, 5, 6];
// The picked grade as a number (0 for kindergarten), or null for all grades.
export const gradeNum = (g) => (g === 'K' ? (R().key === 'us' ? 0 : null) : +g || null);
export const inGrade = (s, g) => { const n = gradeNum(g); return n === null || (s.grades[0] <= n && n <= s.grades[1]); };
// Level that suits a grade, for exams and placement: spread a skill's levels over its grade span.
export const levelForGrade = (s, g) => { const n = gradeNum(g); if (n === null) return 0; const [a, b] = s.grades, L = s.levels.length; return Math.max(0, Math.min(L - 1, Math.floor(((n - a + 0.5) / (b - a + 1)) * L))); };

// A simpler skill to warm up on when a child keeps missing at level 1.
export const PREREQ = {
  addition: 'number-bonds', subtraction: 'number-bonds', 'missing-number': 'addition', 'times-tables': 'counting', 'division-facts': 'times-tables',
  multiplication: 'times-tables', 'long-division': 'division-facts', 'factors-multiples': 'times-tables', 'equivalent-fractions': 'times-tables',
  'compare-fractions': 'equivalent-fractions', 'fraction-add-sub': 'equivalent-fractions', 'mixed-numbers': 'long-division', 'fraction-multiply': 'times-tables',
  'fraction-divide': 'fraction-multiply', 'decimal-add-sub': 'decimal-basics', 'decimal-multiply': 'multiplication', 'decimal-divide': 'long-division',
  percent: 'fraction-multiply', ratio: 'equivalent-fractions', average: 'long-division', 'perimeter-area': 'multiplication', volume: 'multiplication',
  equations: 'missing-number', 'order-of-operations': 'times-tables', 'word-problems': 'addition', 'mental-math': 'number-bonds', 'problem-solving': 'word-problems',
  rounding: 'place-value', 'compare-numbers': 'place-value', 'unit-conversion': 'multiplication', 'compare-decimals': 'decimal-basics', 'data-stats': 'average',
};

// ---------------------------------------------------------------- browser
const statusOf = (s) => {
  const r = peek(s.id);
  if (!r || !r.att) return { key: 'new', text: 'Not started', level: 0 };
  if (r.mastered) return { key: 'mastered', text: reviewDue(r) ? 'Review due' : 'Mastered', level: s.levels.length };
  return { key: 'going', text: `Level ${r.level + 1} of ${s.levels.length}`, level: r.level };
};
export const needsReview = (s) => { const r = peek(s.id); if (!r || r.att < 3 || r.mastered) return false; const last = r.recent.slice(-5); return last.reduce((a, b) => a + b, 0) / last.length < 0.6; };

// `span` = [first, last] level for a curriculum unit, shown instead of the grade range.
export const skillCard = (s, span) => {
  const st = statusOf(s), r = peek(s.id), e = Math.min(earned(r), s.levels.length), lv = r ? r.level : 0;
  const pips = s.levels.map((_, i) => `<i class="${st.key === 'mastered' || i < e ? 'on' : i < lv ? 'skip' : ''}${span && (i < span[0] || i > span[1]) ? ' out' : ''}"></i>`).join('');
  const meta = span ? (span[0] === span[1] ? `Level ${span[0] + 1}: ${s.levels[span[0]].name}` : `Levels ${span[0] + 1}–${span[1] + 1}: ${s.levels[span[0]].name} to ${s.levels[span[1]].name.replace(/^./, (c) => c.toLowerCase())}`) : gradeLabel(s);
  return `<a class="skill-card ${st.key}${reviewDue(r) ? ' due' : ''}" href="#/practice/${s.id}${span ? '/' + (span[0] + 1) : ''}">
    <span class="skill-icon" aria-hidden="true">${s.icon}</span>
    <span class="skill-body"><strong>${s.name}</strong><span class="skill-meta">${meta}</span>
      <span class="pips" aria-hidden="true">${pips}</span></span>
    <span class="skill-status">${st.key === 'mastered' ? (reviewDue(r) ? '🔁 ' : '⭐ ') : ''}${st.text}</span></a>`;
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

// Work set by a parent that is not finished yet.
export const openAssignments = () => assignments().filter((a) => a.done < a.count);
export const assignmentCards = () => openAssignments().map((a) => { const s = skillById(a.skill); return s ? `<a class="skill-card assigned" href="#/assigned/${a.id}"><span class="skill-icon" aria-hidden="true">${s.icon}</span><span class="skill-body"><strong>${s.name}</strong><span class="skill-meta">${a.level == null ? 'At your level' : `Level ${a.level + 1}: ${s.levels[a.level].name}`}${a.note ? ` · ${esc(a.note)}` : ''}</span></span><span class="skill-status">📋 ${a.done} of ${a.count} done</span></a>` : ''; }).join('');

export function renderBrowser(root) {
  const pickNow = () => { const v = state.settings.grade ?? (state.settings.gradeFilter || 0); return v === 'K' && R().key !== 'us' ? 0 : v; };
  const g = pickNow();
  const draw = () => {
    const q = (root.querySelector('#skill-search')?.value || '').trim().toLowerCase();
    const grade = pickNow(), n = gradeNum(grade);
    let html = '';
    if (!q) {
      const assigned = assignmentCards();
      if (assigned) html += `<section class="strand"><h2>📋 Set for you</h2><div class="skill-grid">${assigned}</div></section>`;
      const due = SKILLS.filter((s) => reviewDue(peek(s.id)));
      if (due.length) html += `<section class="strand"><h2>🔁 Due for a review check</h2><p class="plan-note">Three questions at the hardest level keep the star. Checks come back after 1 week, 1 month and 3 months.</p><div class="skill-grid">${due.map((s) => skillCard(s)).join('')}</div></section>`;
      const recent = SKILLS.filter((s) => peek(s.id)?.att && !peek(s.id).mastered && inGrade(s, grade)).sort((a, b) => peek(b.id).last - peek(a.id).last).slice(0, 3);
      const review = SKILLS.filter(needsReview).filter((s) => !recent.includes(s)).slice(0, 3);
      if (n === null && recent.length) html += `<section class="strand"><h2>Keep going</h2><div class="skill-grid">${recent.map((s) => skillCard(s)).join('')}</div></section>`;
      if (review.length) html += `<section class="strand"><h2>Worth another look</h2><div class="skill-grid">${review.map((s) => skillCard(s)).join('')}</div></section>`;
      if (n !== null && R().key === 'us') { root.querySelector('#skill-list').innerHTML = html + planHtml(n); return; }
    }
    const list = SKILLS.filter((s) => (q ? true : inGrade(s, grade)) && (!q || matches(s, q)));
    for (const strand of STRANDS) {
      const items = list.filter((s) => s.strand === strand);
      if (items.length) html += `<section class="strand"><h2>${strand}</h2><div class="skill-grid">${items.map((s) => skillCard(s)).join('')}</div></section>`;
    }
    root.querySelector('#skill-list').innerHTML = html || '<p class="empty">No skills match. Try a different search or pick another grade.</p>';
  };
  const p = profile(), streak = dayStreak(), dueFacts = dueKeys().length, notes = mistakes().length;
  root.innerHTML = `<div class="page">
    <header class="page-head"><h1>Hi ${esc(p.name)}! ${p.avatar} ${loc('What shall we practise today?')}</h1>
      <p>Pick a skill. Get three right in a row to move up a level. Five in a row at the hardest level earns a star, and the star is checked again after a week and a month.</p></header>
    <nav class="mode-row" aria-label="Ways to practise">
      <a class="mode today" href="#/today"><b>☀️ Today's 10 minutes</b><span>${dueFacts ? `${dueFacts} facts due for review` : 'A mixed review made for you'}${streak ? ` · 🔥 ${streak}-day streak` : ''}</span></a>
      <a class="mode" href="#/sprint/times-tables"><b>⚡ 60-second sprint</b><span>Beat your best score</span></a>
      <a class="mode" href="#/mistakes"><b>📝 Mistake notebook</b><span>${notes ? `${notes} to fix` : 'Missed questions land here'}</span></a>
      <a class="mode" href="#/exam"><b>🎯 Exam mode</b><span>Timed test, feedback at the end</span></a>
      <a class="mode" href="#/placement"><b>🧭 Placement check</b><span>Find the right starting levels</span></a>
    </nav>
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

// ---------------------------------------------------------------- shared answer handling
const KIND_OF = { 'times-tables': 'x', 'division-facts': 'd', 'number-bonds': 'b' };
export const timeLine = (ms, ok) => (!ok ? '' : ms <= FAST_MS ? `<p class="time fast">⚡ ${secs(ms)} s: fast recall!</p>` : `<p class="time">⏱ ${secs(ms)} s. Right! Keep practising until you just know it, in about 3 seconds.</p>`);
export const canMasterSkill = (skill) => (skill.facts ? coverage(skillFacts(skill)) >= 0.9 : true);

// Records one answer for any mode that changes levels (practice, today, assignments) and
// returns the banners to show under the feedback.
export function handleAnswer(skill, { p, ok, ms, assisted }, picker = null) {
  if (p.fact) { recordFact(p.fact, ok && !assisted, ms); if (!ok) picker?.missed(p.fact); }
  else if (!ok) addMistake(p);
  const r = rec(skill.id), wasReview = reviewDue(r);
  const event = record(skill, ok, assisted, { ms, canMaster: canMasterSkill(skill) });
  let html = '';
  if (event === 'levelup') html += `<div class="banner up">⬆️ Level up! Three in a row. Next: <b>${skill.levels[r.level].name}</b>.</div>`;
  if (event === 'leveldown') html += `<div class="banner down">Let's take a step back and build up again with <b>${skill.levels[r.level].name}</b>. You will be back here soon.</div>`;
  if (event === 'mastered') {
    const more = SKILLS.find((s) => s.strand === skill.strand && s.id !== skill.id && !peek(s.id)?.mastered) || SKILLS.find((s) => !peek(s.id)?.mastered && s.id !== skill.id);
    html += `<div class="banner mastered">⭐ You mastered <b>${skill.name}</b>! Five in a row at the hardest level. A quick check in ${REVIEW_DAYS[0]} days makes sure it sticks.
      ${more ? `<a class="btn" href="#/practice/${more.id}">Next skill: ${more.icon} ${more.name}</a>` : ''}</div>`;
  }
  if (event === 'toplevel') {
    html += skill.facts
      ? `<div class="banner up">🏁 Top level reached! The star comes when nearly every fact is secure: ${Math.round(coverage(skillFacts(skill)) * 100)}% so far. Facts become secure when you get them right again on another day, so come back tomorrow.</div>`
      : `<div class="banner up">🏁 Five in a row at the top level! Answer a few more here to earn the star.</div>`;
  }
  if (event === 'reviewpass') html += `<div class="banner mastered">✅ Review check passed. Your star is safe. Next check in ${REVIEW_DAYS[r.rv.step]} days.</div>`;
  if (event === 'reviewfail') html += `<div class="banner down">This one needs a refresh, so we moved back one level. Win the star back with ${STREAK_TO_MASTER} in a row at the top.</div>`;
  if (wasReview && !event && r.rv) html += `<div class="banner up">🔁 Review check: ${r.rv.n} of 3 answered.</div>`;
  if (!ok && r.level === 0 && r.miss >= 3 && PREREQ[skill.id] && skillById(PREREQ[skill.id])) { const pre = skillById(PREREQ[skill.id]); html += `<div class="banner down">This builds on <b>${pre.icon} ${pre.name}</b>. A short warm-up there will make this easier. <a class="btn" href="#/practice/${pre.id}">Warm up</a></div>`; }
  html += badgeBanner(checkBadges());
  return { html, event, timeLine: p.fact ? timeLine(ms, ok) : '', celebrate: event === 'mastered', nextLabel: event === 'leveldown' ? 'Try an easier one →' : event === 'mastered' ? loc('Keep practising →') : null };
}

// ---------------------------------------------------------------- session
export function renderSession(root, skillId, startLevel) {
  const skill = skillById(skillId);
  if (!skill) { location.hash = '#/practice'; return; }
  const r = rec(skill.id), top = skill.levels.length - 1;
  // Opened from a curriculum unit: jump up to the unit's first level if not there yet.
  const lv = (+startLevel || 0) - 1;
  if (lv > r.level && lv < skill.levels.length && !r.mastered) setLevel(skill, lv);
  if (reviewDue(r) && r.level !== top) setLevel(skill, top);
  const seen = [], picker = skill.facts ? new FactPicker() : null, kind = KIND_OF[skill.id];
  let sessionRight = 0, sessionTotal = 0;

  root.innerHTML = `<div class="page session">
    <header class="session-head">
      <a class="back" href="#/practice" aria-label="Back to all skills">←</a>
      <div class="session-title"><span class="skill-icon" aria-hidden="true">${skill.icon}</span><div><h1>${skill.name}</h1><span id="score-line" class="skill-meta"></span></div></div>
      ${skill.facts ? `<a class="btn ghost" href="#/sprint/${skill.id}">⚡ Sprint</a>` : ''}
      <label class="level-pick">Level <select id="level-select" aria-label="Change level">${skill.levels.map((l, i) => `<option value="${i}">${i + 1}. ${l.name}</option>`).join('')}</select></label>
    </header>
    <div class="level-track" id="level-track" aria-hidden="true"></div>
    <div id="intro"></div>
    <div id="card-host"></div></div>`;
  const $ = (s) => root.querySelector(s);

  const drawHeader = () => {
    const e = Math.min(earned(r), skill.levels.length), atTop = r.level === top, need = atTop ? STREAK_TO_MASTER : STREAK_TO_LEVEL_UP;
    $('#level-select').value = r.level;
    $('#level-track').innerHTML = skill.levels.map((l, i) => `<span class="${r.mastered || i < e ? 'done' : i === r.level ? 'now' : i < r.level ? 'skip' : ''}" title="Level ${i + 1}: ${esc(l.name)}${i < r.level && i >= e && !r.mastered ? ' (skipped)' : ''}"></span>`).join('');
    card.status.innerHTML = `<span class="lv">${reviewDue(r) ? '🔁 Review check · ' : ''}Level ${r.level + 1} of ${skill.levels.length} · ${skill.levels[r.level].name}</span>` +
      `<span class="dots-row" title="Get ${need} in a row to ${atTop ? 'earn the star' : 'move up'}">${Array.from({ length: need }, (_, i) => `<i class="${i < r.streak ? 'on' : ''}"></i>`).join('')}</span>`;
    const streak = dayStreak();
    $('#score-line').textContent = (sessionTotal ? `${sessionRight} of ${sessionTotal} correct this session` : gradeLabel(skill)) + (streak > 1 ? ` · 🔥 ${streak} days` : '');
  };
  const drawSide = () => {
    if (!kind) return;
    card.side.innerHTML = `<div class="card side-grid"><h3>Your facts</h3>${gridHtml(kind, { compact: true })}<p class="muted small">${summaryLine(kind)}</p>${legendHtml()}</div>`;
  };

  const next = () => {
    const level = r.level;
    let fact = null;
    if (picker) {
      const focus = levelFacts(skill, level);
      if (focus.length) {
        const review = [...new Set(skill.levels.slice(0, level).flatMap((_, i) => levelFacts(skill, i)))].filter((k) => !focus.includes(k));
        fact = picker.pick(focus, review);
      }
    }
    const p = makeProblem(skill, level, seen, fact);
    seen.push(p.q); if (seen.length > 10) seen.shift();
    card.ask(p); drawHeader();
  };

  const card = questionCard($('#card-host'), {
    onNext: next,
    example: () => makeProblem(skill, r.level, [card.problem.q]),
    onAnswer: (a) => {
      sessionTotal++; if (a.ok) sessionRight++;
      const out = handleAnswer(skill, a, picker);
      drawHeader(); drawSide();
      return out;
    },
  });
  $('#level-select').addEventListener('change', (e) => { setLevel(skill, +e.target.value); next(); });
  drawSide();

  // First visit: a worked example before the first question.
  if (!r.att) {
    const ex = makeProblem(skill, r.level);
    $('#card-host').hidden = true;
    $('#intro').innerHTML = `<section class="card intro">${exampleHtml(ex, `Watch one first: ${skill.levels[r.level].name}`)}<div class="fb-actions"><button type="button" class="btn primary big" id="btn-ready">I'm ready, let me try →</button></div></section>`;
    $('#btn-ready').addEventListener('click', () => { $('#intro').innerHTML = ''; $('#card-host').hidden = false; next(); });
    $('#btn-ready').focus({ preventScroll: true });
    drawHeaderSafe();
  } else next();
  function drawHeaderSafe() { try { drawHeader(); } catch { /* card not ready */ } }
}

export { KIND_OF, SKILL_OF };
