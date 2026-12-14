// Runs a list of questions from different skills: Today's review, set work, the mistake
// notebook, exam mode and the placement check all use it.
import { questionCard, esc } from './qcard.js';
import { answerHtml, userHtml } from './check.js';

// cfg: { title, icon, back, mode, total, next(i, history) -> { p, skill, ... } | null,
//        onAnswer(item, answer) -> feedback extras, onFinish(history, { timedOut }) -> html,
//        timeLimitMs, allowSkip, intro }
export function runQueue(root, cfg) {
  const history = [];
  let i = 0, item = null, timer = null, done = false;
  const started = Date.now();
  root.innerHTML = `<div class="page session runner">
    <header class="session-head">
      <a class="back" href="${cfg.back || '#/practice'}" aria-label="Back">←</a>
      <div class="session-title"><span class="skill-icon" aria-hidden="true">${cfg.icon || '📋'}</span><div><h1>${esc(cfg.title)}</h1><span id="run-line" class="skill-meta"></span></div></div>
      ${cfg.timeLimitMs ? '<span class="clock" id="run-clock" aria-live="off"></span>' : ''}
      <button type="button" class="btn ghost" id="run-stop">Finish now</button>
    </header>
    <div class="run-bar"><span id="run-bar"></span></div>
    <div id="card-host"></div></div>`;
  const $ = (s) => root.querySelector(s);
  const line = () => {
    const right = history.filter((h) => h.ok).length;
    $('#run-line').textContent = `Question ${Math.min(i + 1, cfg.total)} of ${cfg.total}${cfg.mode === 'exam' ? '' : ` · ${right} right so far`}`;
    $('#run-bar').style.width = `${(history.length / cfg.total) * 100}%`;
  };
  const finish = (timedOut = false) => {
    if (done) return; done = true; clearInterval(timer); card.destroy();
    const mins = Math.max(1, Math.round((Date.now() - started) / 60000));
    root.querySelector('.page').innerHTML = `<section class="card summary">${cfg.onFinish(history, { timedOut, mins })}</section>`;
    root.querySelector('.summary .btn')?.focus({ preventScroll: true });
  };
  const next = () => {
    if (done) return;
    item = history.length < cfg.total ? cfg.next(history.length, history) : null;
    if (!item) { finish(); return; }
    i = history.length; line();
    card.ask(item.p);
    if (item.status) card.status.innerHTML = item.status;
    else card.status.innerHTML = `<span class="lv">${item.skill ? `${item.skill.icon} ${item.skill.name}` : ''}</span>`;
  };
  const card = questionCard($('#card-host'), {
    mode: cfg.mode, allowSkip: cfg.allowSkip, onNext: next,
    example: cfg.example ? () => cfg.example(item) : null,
    onAnswer: (a) => { const out = cfg.onAnswer(item, a) || {}; history.push({ ...item, ...a, answerText: answerHtml(a.p), userText: a.u ? userHtml(a.p, a.u) : '' }); line(); return out; },
  });
  $('#run-stop').addEventListener('click', () => finish());
  if (cfg.timeLimitMs) {
    const tick = () => {
      if (done) { clearInterval(timer); return; }
      const left = Math.max(0, cfg.timeLimitMs - (Date.now() - started));
      const el = $('#run-clock'); if (el) { el.textContent = `⏱ ${Math.floor(left / 60000)}:${String(Math.floor((left % 60000) / 1000)).padStart(2, '0')}`; el.classList.toggle('low', left < 60000); }
      if (!left) finish(true);
    };
    timer = setInterval(tick, 1000); tick();
  }
  window.addEventListener('hashchange', () => { done = true; clearInterval(timer); card.destroy(); }, { once: true });
  next();
}

// Review list for the end of a session: every question with the child's answer.
export const reviewList = (history, only = 'wrong') => {
  const rows = history.filter((h) => only === 'all' || !h.ok);
  if (!rows.length) return '';
  return `<ol class="review-list">${rows.map((h) => `<li class="${h.ok ? 'ok' : 'bad'}"><div class="rq">${h.p.q}</div>
    <div class="ra">${h.ok ? '✅' : '❌'} ${h.u ? `You: <b>${h.userText}</b> · ` : h.skipped ? 'Skipped · ' : ''}Answer: <b>${h.answerText}</b></div>
    ${h.ok ? '' : `<details><summary>How to solve it</summary><ol class="steps">${h.p.steps.map((s) => `<li>${s}</li>`).join('')}</ol><p class="ex-tip"><b>Tip:</b> ${h.p.tip}</p></details>`}</li>`).join('')}</ol>`;
};
