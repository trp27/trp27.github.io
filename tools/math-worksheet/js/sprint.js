// 60-second sprints: as many facts as possible in a minute, against your own best.
import { skillById, levelFacts, makeProblem } from './skills.js';
import { rec, addBest, bests, logAnswer, save } from './store.js';
import { FactPicker, recordFact, factLabel, factAnswer, FAST_MS } from './facts.js';
import { confetti, secs } from './qcard.js';
import { checkBadges, badgeBanner } from './badges.js';

const SPRINT_SKILLS = ['times-tables', 'division-facts', 'number-bonds'];
const LENGTHS = [30, 60, 90, 120];

export function renderSprint(root, skillId = 'times-tables', lvArg) {
  const skill = skillById(SPRINT_SKILLS.includes(skillId) ? skillId : 'times-tables');
  const withFacts = skill.levels.map((_, i) => i).filter((i) => levelFacts(skill, i).length);
  let lv = lvArg != null && lvArg !== '' ? Math.min(+lvArg, withFacts.length) : Math.min(rec(skill.id).level, withFacts[withFacts.length - 1]);
  let secsLen = 60;
  // Level "upto" = every level so far mixed together; stored as lv = withFacts.length.
  const keyOf = () => `${skill.id}:${lv}:${secsLen}`;
  const factsFor = () => (lv >= withFacts.length ? [...new Set(withFacts.flatMap((i) => levelFacts(skill, i)))] : levelFacts(skill, lv));
  const levelName = () => (lv >= withFacts.length ? 'All levels mixed' : `${skill.levels[lv].name}`);

  const setup = () => {
    const hist = bests(keyOf()).slice(-5), best = Math.max(0, ...bests(keyOf()).map((x) => x.s));
    root.innerHTML = `<div class="page sprint">
      <header class="page-head"><h1>⚡ ${secsLen}-second sprint</h1><p>Answer as many as you can. The answer checks itself as soon as you type enough digits. Each fact you answer in about 3 seconds counts towards fluency.</p></header>
      <section class="card setup">
        <h2>Facts</h2><div class="chips">${SPRINT_SKILLS.map((id) => { const s = skillById(id); return `<a class="chip ${id === skill.id ? 'on' : ''}" href="#/sprint/${id}">${s.icon} ${s.name}</a>`; }).join('')}</div>
        <h2>Level</h2><div class="chips">${withFacts.map((i) => `<button type="button" class="chip ${i === lv ? 'on' : ''}" data-lv="${i}">${skill.levels[i].name}</button>`).join('')}<button type="button" class="chip ${lv >= withFacts.length ? 'on' : ''}" data-lv="${withFacts.length}">All mixed</button></div>
        <h2>Length</h2><div class="chips">${LENGTHS.map((n) => `<button type="button" class="chip ${n === secsLen ? 'on' : ''}" data-len="${n}">${n} s</button>`).join('')}</div>
        <div class="pb"><b>Best: ${best || '–'}</b>${hist.length ? `<span>Last tries: ${hist.map((x) => `<i>${x.s}</i>`).join('')}</span>` : ''}</div>
        <p><button type="button" class="btn primary big" id="btn-go">Go! →</button></p>
      </section></div>`;
    root.querySelectorAll('[data-lv]').forEach((b) => b.addEventListener('click', () => { lv = +b.dataset.lv; setup(); }));
    root.querySelectorAll('[data-len]').forEach((b) => b.addEventListener('click', () => { secsLen = +b.dataset.len; setup(); }));
    root.querySelector('#btn-go').addEventListener('click', run);
    root.querySelector('#btn-go').focus({ preventScroll: true });
  };

  const run = () => {
    const picker = new FactPicker(), focus = factsFor(), missed = [];
    let score = 0, wrong = 0, p = null, t0 = 0, locked = false, totalMs = 0;
    const end = performance.now() + secsLen * 1000;
    root.innerHTML = `<div class="page sprint running">
      <div class="sprint-top"><span class="sp-score" id="sp-score">0</span><div class="run-bar"><span id="sp-bar"></span></div><span class="sp-time" id="sp-time">${secsLen}</span></div>
      <section class="card sprint-card"><div class="sp-q" id="sp-q"></div><input class="ans-in sp-in" id="sp-in" inputmode="none" autocomplete="off" aria-label="Your answer"><div class="sp-flash" id="sp-flash" aria-live="polite"></div></section>
      <div class="keypad sp-pad" id="sp-pad">${['7', '8', '9', '4', '5', '6', '1', '2', '3', '⌫', '0', '✓'].map((k) => `<button type="button" data-key="${k}" ${k === '⌫' ? 'aria-label="Delete"' : k === '✓' ? 'aria-label="Check"' : ''}>${k}</button>`).join('')}</div>
      <p class="center"><button type="button" class="btn ghost" id="sp-stop">Stop</button></p></div>`;
    const $ = (s) => root.querySelector(s), input = $('#sp-in');
    const ask = () => {
      const k = picker.pick(focus); p = makeProblem(skill, 0, [], k);
      $('#sp-q').innerHTML = p.q.replace(/<b>|<\/b>/g, ''); input.value = ''; input.className = 'ans-in sp-in'; locked = false; t0 = performance.now();
      input.focus({ preventScroll: true });
    };
    const answer = () => {
      if (locked || !input.value) return;
      locked = true;
      const ms = performance.now() - t0, ok = +input.value === p.ans.value; totalMs += ms;
      recordFact(p.fact, ok, ms); logAnswer(ok, ms);
      if (ok) { score++; $('#sp-score').textContent = score; input.classList.add('good'); setTimeout(ask, 120); }
      else { wrong++; missed.push(p.fact); picker.missed(p.fact); input.classList.add('bad'); $('#sp-flash').textContent = `${factLabel(p.fact)} = ${factAnswer(p.fact)}`; setTimeout(() => { $('#sp-flash').textContent = ''; ask(); }, 1300); }
    };
    input.addEventListener('input', () => {
      input.value = input.value.replace(/[^0-9]/g, '').slice(0, 4);
      if (input.value.length >= String(p.ans.value).length) answer();
    });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); answer(); } });
    $('#sp-pad').addEventListener('pointerdown', (e) => { if (e.target.closest('button')) e.preventDefault(); });
    $('#sp-pad').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || locked) return; const k = b.dataset.key;
      if (k === '⌫') input.value = input.value.slice(0, -1); else if (k === '✓') { answer(); return; } else input.value += k;
      input.dispatchEvent(new Event('input'));
    });
    let stopped = false;
    const finish = () => {
      if (stopped) return; stopped = true; clearInterval(timer);
      const res = addBest(keyOf(), score), attempts = score + wrong;
      const uniq = [...new Set(missed)];
      root.innerHTML = `<div class="page sprint"><section class="card summary">
        <div class="sum-head"><div class="sum-score"><b>${score}</b><span>right in ${secsLen} s</span></div><div>
          ${res.isBest ? '<p class="pb-new">🎉 New personal best!</p>' : `<p>Best so far: <b>${res.best}</b></p>`}
          <p>${wrong} wrong · ${attempts ? `${secs(totalMs / attempts)} s each on average` : ''}${attempts && totalMs / attempts <= FAST_MS ? ' · fluent speed ⚡' : ''}</p></div></div>
        ${uniq.length ? `<p><b>Practise these:</b> ${uniq.map((k) => `${factLabel(k)} = ${factAnswer(k)}`).join(' · ')}</p>` : ''}
        ${badgeBanner(checkBadges())}
        <div class="pb"><span>Last tries: ${bests(keyOf()).slice(-5).map((x) => `<i>${x.s}</i>`).join('')}</span></div>
        <div class="fb-actions"><a class="btn" href="#/practice/${skill.id}">Practise slowly</a><button type="button" class="btn primary big" id="sp-again">Again →</button></div></section></div>`;
      if (res.isBest) confetti(root);
      root.querySelector('#sp-again').addEventListener('click', run); root.querySelector('#sp-again').focus({ preventScroll: true });
      save();
    };
    const timer = setInterval(() => {
      if (!root.contains(input)) { clearInterval(timer); return; }
      const left = Math.max(0, end - performance.now());
      $('#sp-time').textContent = Math.ceil(left / 1000); $('#sp-bar').style.width = `${(left / (secsLen * 1000)) * 100}%`;
      if (!left) finish();
    }, 200);
    $('#sp-stop').addEventListener('click', finish);
    ask();
  };
  setup();
}
