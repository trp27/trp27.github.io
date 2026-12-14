// Practice modes built on the shared runner: Today's 10 minutes, set work, the mistake
// notebook, exam mode and the placement check.
import { SKILLS, STRANDS, skillById, makeProblem, levelFacts } from './skills.js';
import { R, shuffle, pick } from './util.js';
import { profile, peek, rec, state, save, setLevel, reviewDue, dayStreak, bucket, dayKey, logAnswer, mistakes, fixMistake, addMistake, assignments } from './store.js';
import { FactPicker, dueKeys, parseFact, SKILL_OF, factRec, stage, recordFact, factLabel, weakest } from './facts.js';
import { runQueue, reviewList } from './runner.js';
import { esc, exampleHtml } from './qcard.js';
import { answerHtml } from './check.js';
import { handleAnswer, needsReview, inGrade, gradeChoices, gradeName, levelForGrade, gradeNum, openAssignments, assignmentCards } from './practice.js';
import { FCPS } from './curriculum.js';
import { checkBadges, badgeBanner } from './badges.js';

const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const defaultGrade = () => { const g = state.settings.grade; return g && g !== 0 ? g : 3; };
const gradeChips = (sel, name = 'grade') => `<div class="chips" role="group" aria-label="Grade">${gradeChoices().map((n) => `<button type="button" class="chip ${String(sel) === String(n) ? 'on' : ''}" data-${name}="${n}">${n === 'K' ? 'K' : `${R().grade} ${n}`}</button>`).join('')}</div>`;
const bindChips = (root, name, fn) => root.querySelectorAll(`[data-${name}]`).forEach((b) => b.addEventListener('click', () => { root.querySelectorAll(`[data-${name}]`).forEach((x) => x.classList.toggle('on', x === b)); fn(b.dataset[name]); }));
const resultHead = (right, total, extra = '') => `<div class="sum-head"><div class="sum-score"><b>${right}</b><span>of ${total} right</span></div><div>${extra}</div></div>`;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

// ---------------------------------------------------------------- Today's 10 minutes
function buildToday() {
  const items = [], parts = [], used = new Set();
  // 1. Facts due for spaced review, weakest first.
  const due = weakest(dueKeys(), 8).concat(dueKeys()).filter((k, i, a) => a.indexOf(k) === i).slice(0, 6);
  for (const k of due) items.push({ skill: skillById(SKILL_OF[parseFact(k).kind]), fact: k });
  if (due.length) parts.push(`${plural(due.length, 'fact')} due for review`);
  // 2. A few facts from the fact skill in progress.
  const factSkill = ['times-tables', 'division-facts', 'number-bonds'].map(skillById).find((s) => peek(s.id)?.att && !peek(s.id).mastered);
  if (factSkill && items.length < 8) {
    const picker = new FactPicker(), focus = levelFacts(factSkill, rec(factSkill.id).level), n = Math.min(4, 8 - items.length);
    if (focus.length) { for (let i = 0; i < n; i++) items.push({ skill: factSkill, fact: picker.pick(focus) }); parts.push(`${n} ${factSkill.name.toLowerCase()} to build up`); used.add(factSkill.id); }
  }
  // 3. One review check on a mastered skill.
  const check = SKILLS.find((s) => reviewDue(peek(s.id)));
  if (check) { for (let i = 0; i < 3; i++) items.push({ skill: check, review: true }); parts.push(`a review check to keep your ${check.name} star`); used.add(check.id); }
  // 4. One skill that needs another look, 5. the skill in progress, 6. something new.
  const weak = SKILLS.find((s) => !used.has(s.id) && !s.facts && needsReview(s));
  if (weak) { for (let i = 0; i < 3; i++) items.push({ skill: weak }); parts.push(`3 on ${weak.name}, which needs another look`); used.add(weak.id); }
  const going = SKILLS.filter((s) => !used.has(s.id) && !s.facts && peek(s.id)?.att && !peek(s.id).mastered).sort((a, b) => peek(b.id).last - peek(a.id).last)[0];
  if (going) { for (let i = 0; i < 3; i++) items.push({ skill: going }); parts.push(`3 on ${going.name} to keep going`); used.add(going.id); }
  if (items.length < 9) {
    const g = state.settings.grade || 0;
    // New skills come from the start of the grade band first, so a new child begins with the basics.
    const fresh = shuffle(SKILLS.filter((s) => !used.has(s.id) && !peek(s.id)?.att && inGrade(s, g)))
      .sort((a, b) => a.grades[0] - b.grades[0]).slice(0, items.length ? 1 : 3);
    for (const s of fresh) { for (let i = 0; i < 3; i++) items.push({ skill: s }); parts.push(`3 on ${s.name}, new for you`); }
  }
  // Mix the skills together: mixed practice helps memory more than one topic at a time.
  const reviews = items.filter((x) => x.review), rest = shuffle(items.filter((x) => !x.review));
  reviews.forEach((x, i) => rest.splice(Math.min(rest.length, 2 + i * 3), 0, x));
  return { items: rest, parts };
}

export function renderToday(root) {
  const plan = buildToday(), p = profile(), streak = dayStreak(), doneToday = bucket('log')[dayKey()]?.today;
  const minutes = Math.max(3, Math.round(plan.items.length * 0.6));
  root.innerHTML = `<div class="page today">
    <header class="page-head"><h1>☀️ Today's ${minutes} minutes</h1>
      <p>${esc(p.name)}, here is a mixed review made for you. Facts you found hard come back first, and old skills get a quick check so nothing is forgotten.</p></header>
    <div class="tiles">
      <div class="tile"><b>${streak ? `🔥 ${streak}` : '–'}</b><span>${streak === 1 ? 'day' : 'days'} in a row</span></div>
      <div class="tile"><b>${dueKeys().length}</b><span>facts due for review</span></div>
      <div class="tile"><b>${plan.items.length}</b><span>questions today</span></div>
    </div>
    ${openAssignments().length ? `<section class="strand"><h2>📋 Set for you</h2><div class="skill-grid">${assignmentCards()}</div></section>` : ''}
    <section class="card plan"><h2>${doneToday ? 'Done today. Another round?' : 'Today\'s plan'}</h2><ul>${plan.parts.map((x) => `<li>${x}</li>`).join('')}</ul>
      ${SKILLS.some((s) => peek(s.id)?.att) ? '' : '<p class="muted">New here? A <a href="#/placement">placement check</a> finds the right starting level for every skill in a grade.</p>'}
      <button type="button" class="btn primary big" id="btn-start">${doneToday ? 'Do another round' : 'Start'} →</button></section></div>`;
  root.querySelector('#btn-start').addEventListener('click', () => {
    const items = plan.items, requeued = new Set();
    runQueue(root, {
      title: "Today's review", icon: '☀️', back: '#/today',
      get total() { return items.length; },
      next: (i) => { const it = items[i]; if (!it) return null; const p = makeProblem(it.skill, rec(it.skill.id).level, [], it.fact || null); return { ...it, p }; },
      example: (it) => makeProblem(it.skill, rec(it.skill.id).level),
      onAnswer: (it, a) => {
        const out = handleAnswer(it.skill, a);
        // A missed fact comes back three questions later.
        if (!a.ok && it.fact && !requeued.has(it.fact)) { requeued.add(it.fact); items.splice(Math.min(items.length, items.indexOf(it) + 4), 0, { skill: it.skill, fact: it.fact }); }
        return out;
      },
      onFinish: (h, { mins }) => {
        const right = h.filter((x) => x.ok).length;
        (bucket('log')[dayKey()] ||= { q: 0, ok: 0, ms: 0, fl: 0 }).today = true; save();
        const facts = [...new Set(h.filter((x) => x.fact).map((x) => x.fact))];
        const work = facts.filter((k) => ['weak', 'slow'].includes(stage(factRec(k))));
        return resultHead(right, h.length, `<p>🔥 ${plural(dayStreak(), 'day')} in a row · about ${plural(mins, 'minute')}</p>`) +
          (work.length ? `<p><b>Facts to keep working on:</b> ${work.map(factLabel).join(', ')}. They will come back tomorrow.</p>` : facts.length ? '<p>Every fact today was right and quick. They will come back in a few days to check they stick.</p>' : '') +
          badgeBanner(checkBadges()) + reviewList(h) +
          `<div class="fb-actions"><a class="btn" href="#/practice">Back to skills</a><a class="btn primary" href="#/sprint/times-tables">⚡ Try a sprint</a></div>`;
      },
    });
  });
}

// ---------------------------------------------------------------- set work
export function renderAssigned(root, id) {
  const a = assignments().find((x) => x.id === id), skill = a && skillById(a.skill);
  if (!a || !skill) { location.hash = '#/practice'; return; }
  const picker = skill.facts ? new FactPicker() : null, seen = [];
  const lvNow = () => (a.level == null ? rec(skill.id).level : a.level);
  runQueue(root, {
    title: `${skill.name}: set work`, icon: '📋', back: '#/practice', total: a.count - a.done,
    next: () => { const lv = lvNow(), focus = picker ? levelFacts(skill, lv) : []; const p = makeProblem(skill, lv, seen, focus.length ? picker.pick(focus) : null); seen.push(p.q); return { skill, p }; },
    example: () => makeProblem(skill, lvNow()),
    onAnswer: (it, ans) => { const out = handleAnswer(skill, ans, picker); a.done++; if (ans.ok) a.right++; if (a.done >= a.count) a.finished = Date.now(); save(); return out; },
    onFinish: (h) => { const right = h.filter((x) => x.ok).length; return resultHead(right, h.length, a.done >= a.count ? '<p>✅ All the set work is done. Well done!</p>' : `<p>${a.count - a.done} questions still to do.</p>`) + reviewList(h) + '<div class="fb-actions"><a class="btn primary" href="#/practice">Back to skills</a></div>'; },
  });
}

// ---------------------------------------------------------------- mistake notebook
export function renderMistakes(root) {
  const list = mistakes();
  const bySkill = {};
  for (const m of list) (bySkill[m.skill] ||= []).push(m);
  root.innerHTML = `<div class="page">
    <header class="page-head"><h1>📝 Mistake notebook</h1><p>Every question answered wrongly in practice, exams and set work is saved here. Try them again a day or two later: a question leaves the notebook when you get it right without help.</p></header>
    ${list.length ? `<p><button type="button" class="btn primary big" id="btn-redo">Try all ${list.length} again →</button></p>` : '<p class="empty">Nothing here yet. Missed questions will appear here so you can fix them later. Times-table and number-bond facts are tracked on the fact grid instead.</p>'}
    ${Object.entries(bySkill).map(([sid, ms]) => { const s = skillById(sid); return `<section class="strand"><h2>${s ? `${s.icon} ${s.name}` : sid} <small>${ms.length}</small></h2><div class="mistakes">${ms.map((m) => `<article class="card mistake"><div class="rq">${m.q}</div><p class="muted">Answer: <b>${answerHtml(m)}</b> · ${new Date(m.at).toLocaleDateString()}${m.tries ? ` · tried ${plural(m.tries, 'time')}` : ''}</p><button type="button" class="btn tiny" data-del="${m.id}">Remove</button></article>`).join('')}</div></section>`; }).join('')}
  </div>`;
  root.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => { const i = list.findIndex((m) => m.id === b.dataset.del); if (i >= 0) list.splice(i, 1); save(); renderMistakes(root); }));
  root.querySelector('#btn-redo')?.addEventListener('click', () => {
    const items = shuffle([...list]);
    let fixed = 0;
    runQueue(root, {
      title: 'Mistake notebook', icon: '📝', back: '#/mistakes', total: items.length,
      next: (i) => { const m = items[i]; if (!m) return null; return { m, skill: skillById(m.skill), p: { ...m } }; },
      example: (it) => (it.skill ? makeProblem(it.skill, it.m.level) : null),
      onAnswer: (it, a) => {
        logAnswer(a.ok, a.ms);
        if (a.ok && !a.assisted) { fixMistake(it.m.id); fixed++; return { html: '<div class="banner up">🔧 Fixed! This one leaves the notebook.</div>' + badgeBanner(checkBadges()) }; }
        it.m.tries++; save(); return {};
      },
      onFinish: (h) => resultHead(h.filter((x) => x.ok).length, h.length, `<p>${plural(fixed, 'question')} fixed and removed from the notebook.</p>`) + '<div class="fb-actions"><a class="btn" href="#/mistakes">Back to the notebook</a><a class="btn primary" href="#/practice">Practise more</a></div>',
    });
  });
}

// ---------------------------------------------------------------- exam mode
export function renderExam(root) {
  let grade = defaultGrade(), count = 20, mins = 20, scope = 'grade';
  root.innerHTML = `<div class="page">
    <header class="page-head"><h1>🎯 Exam mode</h1><p>A timed, mixed test like the real thing: no hints and no feedback until the end. Then see the score, the time and a review of every miss. Misses go to the mistake notebook.</p></header>
    <section class="card setup">
      <h2>Grade</h2>${gradeChips(grade)}
      <h2>Questions</h2><div class="chips">${[10, 20, 30, 40].map((n) => `<button type="button" class="chip ${n === count ? 'on' : ''}" data-count="${n}">${n}</button>`).join('')}</div>
      <h2>Time limit</h2><div class="chips">${[0, 10, 20, 30, 45].map((n) => `<button type="button" class="chip ${n === mins ? 'on' : ''}" data-mins="${n}">${n ? `${n} min` : 'No limit'}</button>`).join('')}</div>
      <h2>Skills</h2><div class="chips"><button type="button" class="chip on" data-scope="grade">Everything for the grade</button><button type="button" class="chip" data-scope="started">Only skills I have practised</button></div>
      <p><button type="button" class="btn primary big" id="btn-go">Start the exam →</button></p>
    </section></div>`;
  bindChips(root, 'grade', (v) => { grade = v === 'K' ? 'K' : +v; });
  bindChips(root, 'count', (v) => { count = +v; });
  bindChips(root, 'mins', (v) => { mins = +v; });
  bindChips(root, 'scope', (v) => { scope = v; });
  root.querySelector('#btn-go').addEventListener('click', () => {
    let pool = SKILLS.filter((s) => inGrade(s, grade));
    if (scope === 'started') pool = pool.filter((s) => peek(s.id)?.att);
    if (!pool.length) pool = SKILLS.filter((s) => inGrade(s, grade));
    const order = []; while (order.length < count) order.push(...shuffle(pool));
    const seen = [];
    runQueue(root, {
      title: `Exam: ${gradeName(grade)}`, icon: '🎯', back: '#/exam', mode: 'exam', allowSkip: true, total: count, timeLimitMs: mins * 60000,
      next: (i) => { const s = order[i], r = peek(s.id); const lv = r?.att ? r.level : levelForGrade(s, grade); const p = makeProblem(s, lv, seen); seen.push(p.q); return { skill: s, p }; },
      onAnswer: (it, a) => { logAnswer(a.ok, a.ms); if (a.p.fact) recordFact(a.p.fact, a.ok, a.ms); else if (!a.ok) addMistake(a.p); return {}; },
      onFinish: (h, { timedOut, mins: took }) => {
        const right = h.filter((x) => x.ok).length, by = {};
        for (const x of h) { const b = (by[x.skill.id] ||= { s: x.skill, n: 0, ok: 0 }); b.n++; if (x.ok) b.ok++; }
        const rows = Object.values(by).sort((a, b) => a.ok / a.n - b.ok / b.n);
        return resultHead(right, count, `<p><b>${pct(right, count)}%</b> · ${plural(took, 'minute')}${timedOut ? ' · time ran out' : ''}${h.length < count ? ` · ${count - h.length} not reached` : ''}</p>`) +
          `<h3>By skill</h3><table class="report-table compact"><thead><tr><th>Skill</th><th>Score</th></tr></thead><tbody>${rows.map((b) => `<tr><td>${b.s.icon} <a href="#/practice/${b.s.id}">${b.s.name}</a></td><td>${b.ok} of ${b.n}</td></tr>`).join('')}</tbody></table>
          <h3>Every question</h3>${reviewList(h, 'all')}<div class="fb-actions"><a class="btn" href="#/mistakes">Open the mistake notebook</a><a class="btn primary" href="#/exam">New exam</a></div>`;
      },
    });
  });
}

// ---------------------------------------------------------------- placement check
export function renderPlacement(root) {
  let grade = defaultGrade();
  root.innerHTML = `<div class="page">
    <header class="page-head"><h1>🧭 Placement check</h1><p>About two questions per skill for a grade, without feedback. Each right answer tries a harder level and each miss tries an easier one, so every skill starts at the right level instead of level 1. It does not award any stars.</p></header>
    <section class="card setup"><h2>Grade</h2>${gradeChips(grade)}<p><button type="button" class="btn primary big" id="btn-go">Start →</button></p></section></div>`;
  bindChips(root, 'grade', (v) => { grade = v === 'K' ? 'K' : +v; });
  root.querySelector('#btn-go').addEventListener('click', () => {
    const n = gradeNum(grade);
    let ids = R().key === 'us' && n !== null && FCPS[n] ? [...new Set(FCPS[n].flatMap((u) => u.skills.map(([id]) => id)))] : SKILLS.filter((s) => inGrade(s, grade)).map((s) => s.id);
    // One from each strand first, so a short check covers the whole grade.
    const skills = ids.map(skillById).filter(Boolean);
    const spread = STRANDS.flatMap((st) => skills.filter((s) => s.strand === st).slice(0, 1)).concat(skills).filter((s, i, a) => a.indexOf(s) === i).slice(0, 12);
    const st = spread.map((s) => ({ s, L: levelForGrade(s, grade), res: [] }));
    let k = 0;
    const nextAsk = () => {
      while (k < st.length) {
        const x = st[k], top = x.s.levels.length - 1;
        if (!x.res.length) return { x, lv: x.L };
        if (x.res.length === 1) { const lv = x.res[0].ok ? x.L + 1 : x.L - 1; if (lv >= 0 && lv <= top) return { x, lv }; }
        k++;
      }
      return null;
    };
    runQueue(root, {
      title: `Placement: ${gradeName(grade)}`, icon: '🧭', back: '#/placement', mode: 'exam', allowSkip: true, total: st.length * 2,
      next: () => { const a = nextAsk(); if (!a) return null; return { skill: a.x.s, x: a.x, lv: a.lv, p: makeProblem(a.x.s, a.lv), status: `<span class="lv">${a.x.s.icon} ${a.x.s.name}</span>` }; },
      onAnswer: (it, a) => { it.x.res.push({ lv: it.lv, ok: a.ok }); logAnswer(a.ok, a.ms); return {}; },
      onFinish: () => {
        const start = (x) => { const top = x.s.levels.length - 1, [a, b] = x.res; if (!a) return null; if (a.ok) return !b ? x.L : b.ok ? Math.min(top, x.L + 2) : x.L + 1; return !b ? 0 : b.ok ? x.L : Math.max(0, x.L - 1); };
        const rows = st.map((x) => ({ x, lv: start(x) })).filter((r) => r.lv !== null);
        setTimeout(() => root.querySelector('#btn-apply')?.addEventListener('click', () => {
          for (const r of rows) if (root.querySelector(`[data-apply="${r.x.s.id}"]`)?.checked) setLevel(r.x.s, r.lv);
          location.hash = '#/practice';
        }));
        return `<h2>Suggested starting levels</h2><p>Untick any you want to leave as they are.</p><table class="report-table compact"><thead><tr><th></th><th>Skill</th><th>Answers</th><th>Start at</th></tr></thead><tbody>${rows.map((r) => `<tr><td><input type="checkbox" data-apply="${r.x.s.id}" checked aria-label="Use this level"></td><td>${r.x.s.icon} ${r.x.s.name}</td><td>${r.x.res.map((q) => `L${q.lv + 1} ${q.ok ? '✅' : '❌'}`).join(' · ')}</td><td>Level ${r.lv + 1}: ${r.x.s.levels[r.lv].name}</td></tr>`).join('')}</tbody></table>
          <div class="fb-actions"><a class="btn" href="#/practice">Skip</a><button type="button" class="btn primary" id="btn-apply">Use these levels</button></div>`;
      },
    });
  });
}

export { exampleHtml, pick, rec, profile };
