// The question card shared by every practice mode: question, answer boxes, number pad,
// scratch pad, hint ladder, read-aloud, reference charts and feedback.
import { pick, loc } from './util.js';
import { readInput, check, answerHtml, userHtml } from './check.js';
import { openCharts } from './refcharts.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PRAISE = ['Correct!', 'Nice work!', 'You got it!', 'Great thinking!', 'Spot on!', 'Well done!', 'Brilliant!'];
const speakable = (html) => html
  .replace(/<span class="fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, ' $1 over $2 ')
  .replace(/<span class="blank"><\/span>/g, ' blank ').replace(/<small>.*?<\/small>/g, '').replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ')
  .replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/−/g, ' minus ').replace(/&lt;/g, '').replace(/&gt;/g, '').replace(/\s+/g, ' ');

const inp = (k, w, label) => `<input class="ans-in" data-k="${k}" style="width:${w}ch" inputmode="none" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${label}">`;
export function answerFields(p) {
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
export const stackHtml = (st) => `<div class="stack"><span>${st.top}</span><span><em>${st.op}</em>${st.bottom}</span></div>`;
export const questionHtml = (p) => `<div class="q-text">${p.q}</div>${p.visual ? `<div class="q-visual">${p.visual}</div>` : ''}${p.stack ? stackHtml(p.stack) : ''}`;
export const stepsHtml = (p) => `<ol class="steps">${p.steps.map((s) => `<li>${s}</li>`).join('')}</ol>`;
export const secs = (ms) => (ms / 1000).toFixed(ms < 10000 ? 1 : 0);

export function confetti(root) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
  const colors = ['#7c5cff', '#ffb703', '#06d6a0', '#ef476f', '#118ab2'];
  for (let i = 0; i < 60; i++) { const s = document.createElement('i'); s.style.cssText = `left:${Math.random() * 100}%;background:${colors[i % 5]};animation-delay:${Math.random() * 0.6}s;animation-duration:${1.6 + Math.random() * 1.2}s`; box.appendChild(s); }
  root.appendChild(box); setTimeout(() => box.remove(), 3500);
}

// A worked example shown before the first question of a new skill, or as the last hint.
export const exampleHtml = (p, title = 'Worked example') => `<div class="example"><div class="ex-head">📘 ${title}</div>${questionHtml(p)}
  ${stepsHtml(p)}<p class="ex-ans">Answer: <b>${answerHtml(p)}</b></p><p class="ex-tip"><b>Remember:</b> ${p.tip}</p></div>`;

// host: element to fill. opts:
//   mode: 'learn' (feedback after each answer) | 'exam' (no feedback, straight to the next)
//   onAnswer({ p, ok, u, res, ms, assisted }) -> { html, nextLabel, celebrate } (learn mode)
//   onNext() -> called when the child moves on
//   example() -> another problem like this one, for the last hint
//   allowSkip: show a Skip button (exam mode)
export function questionCard(host, opts) {
  const mode = opts.mode || 'learn', exam = mode === 'exam';
  host.innerHTML = `<div class="session-grid">
      <section class="card question" aria-live="polite">
        <div class="streak" id="q-status"></div>
        <div id="q-area"></div>
        <div class="answer-row" id="answer-row"></div>
        <div class="q-actions">
          ${exam ? '' : '<button type="button" class="btn ghost" id="btn-hint">💡 Hint</button>'}
          ${'speechSynthesis' in window ? '<button type="button" class="btn ghost" id="btn-speak" aria-label="Read the question aloud">🔊 Read it</button>' : ''}
          ${exam ? '' : '<button type="button" class="btn ghost" id="btn-charts" aria-label="Open number charts">📚 Charts</button>'}
          ${opts.allowSkip ? '<button type="button" class="btn ghost" id="btn-skip">Skip</button>' : ''}
          <button type="button" class="btn primary big" id="btn-check" disabled>${exam ? 'Next →' : 'Check'}</button>
        </div>
        <div id="hint" class="hint" hidden></div>
        <div id="feedback" class="feedback" hidden tabindex="-1"></div>
      </section>
      <aside class="side">
        <div class="keypad" id="keypad" aria-label="Number pad"></div>
        <details class="scratch" id="scratch" ${window.innerWidth > 700 ? 'open' : ''}><summary>✏️ Scratch pad <button type="button" class="btn tiny" id="btn-clear">Clear</button></summary>
          <canvas id="pad" aria-label="Drawing area for working out"></canvas></details>
        <div id="side-extra"></div>
      </aside>
    </div>`;
  const $ = (s) => host.querySelector(s);
  const qArea = $('#q-area'), row = $('#answer-row'), fb = $('#feedback'), btnCheck = $('#btn-check'), hint = $('#hint'), btnHint = $('#btn-hint');
  let p = null, locked = false, assisted = false, hints = 0, choice = null, activeInput = null, t0 = 0, alive = true;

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
  const focusInput = () => { const el = activeInput && row.contains(activeInput) ? activeInput : row.querySelector('.ans-in'); if (el) { activeInput = el; el.focus({ preventScroll: true }); } };
  const hintLabel = () => { if (!btnHint) return; btnHint.hidden = locked || hints >= 3 || (hints >= 2 && !opts.example); btnHint.textContent = hints === 0 ? '💡 Hint' : hints === 1 && p.steps.length > 1 ? '💡 Another hint' : '📘 Show an example'; };

  function ask(problem) {
    p = problem; locked = false; assisted = false; hints = 0; choice = null;
    qArea.innerHTML = questionHtml(p);
    row.innerHTML = answerFields(p); row.className = 'answer-row' + (p.stack ? ' under-stack' : '');
    fb.hidden = true; fb.innerHTML = ''; fb.className = 'feedback'; hint.hidden = true; hint.innerHTML = '';
    btnCheck.hidden = false; $('#btn-skip') && ($('#btn-skip').hidden = false);
    hintLabel(); buildKeypad(); refresh(); clearPad(); activeInput = null; focusInput();
    t0 = performance.now();
  }

  function submit(skip = false) {
    if (locked) return;
    const u = skip ? null : readInput(p, raw());
    if (!u && !skip) return;
    const res = skip ? { status: 'wrong', note: null } : check(p, u);
    if (res.status === 'retry') {
      fb.hidden = false; fb.className = 'feedback retry';
      fb.innerHTML = `<div class="fb-head">🤏 Almost there</div><p>${res.note}</p>`;
      return;
    }
    locked = true;
    const ms = Math.min(performance.now() - t0, 600000), ok = res.status === 'correct';
    const out = opts.onAnswer({ p, ok, u, res, ms, assisted, skipped: skip }) || {};
    if (exam) { opts.onNext(); return; }
    row.querySelectorAll('.ans-in').forEach((el) => { el.readOnly = true; el.classList.add(ok ? 'good' : 'bad'); });
    row.querySelectorAll('.choice').forEach((b) => { b.disabled = true; if (+b.dataset.i === p.ans.correct) b.classList.add('good'); else if (+b.dataset.i === choice) b.classList.add('bad'); });
    hintLabel(); btnCheck.hidden = true; hint.hidden = true; $('#keypad').hidden = true;
    let html;
    if (ok) {
      html = `<div class="fb-head">✅ ${pick(PRAISE)}</div>
        <p>The answer is <b class="ans">${answerHtml(p)}</b>.${assisted ? ' You had some help, so this one does not count towards your streak.' : ''}</p>
        ${out.timeLine || ''}<details><summary>See how to work it out</summary>${stepsHtml(p)}</details>`;
    } else {
      html = `<div class="fb-head">🔎 Not quite. Let's look at it together.</div>
        <p>${u ? `You answered <b class="ans mine">${userHtml(p, u)}</b>. ` : ''}The correct answer is <b class="ans">${answerHtml(p)}</b>.</p>
        ${res.note ? `<div class="fb-block why"><h3>What happened</h3><p>${res.note}</p></div>` : ''}
        <div class="fb-block"><h3>How to solve it</h3>${stepsHtml(p)}</div>
        <div class="fb-block tip"><h3>Next time</h3><p>${p.tip}</p></div>`;
    }
    html += (out.html || '') + `<div class="fb-actions"><button type="button" class="btn primary big" id="btn-next">${out.nextLabel || (ok ? 'Next question →' : 'Try a similar one →')}</button></div>`;
    fb.className = 'feedback ' + (ok ? 'good' : 'bad'); fb.innerHTML = html; fb.hidden = false;
    if (out.celebrate) confetti(host);
    const bn = $('#btn-next'); bn.addEventListener('click', () => opts.onNext()); bn.focus({ preventScroll: true });
    if (!ok) fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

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
    if (exam) btnCheck.focus({ preventScroll: true });
  });
  const moveNext = () => { const all = [...row.querySelectorAll('.ans-in')], i = all.indexOf(activeInput); if (i >= 0 && i < all.length - 1) { all[i + 1].focus(); return true; } return false; };
  const onKey = (e) => {
    if (!alive || !host.contains(qArea)) { document.removeEventListener('keydown', onKey); return; }
    if (e.key !== 'Enter' || e.target.closest('select, summary, a, dialog, textarea')) return;
    if (locked) { if (e.target.id !== 'btn-next') { e.preventDefault(); host.querySelector('#btn-next')?.click(); } return; }
    if (e.target.classList?.contains('choice')) return;
    if (e.target.closest('button') && e.target !== btnCheck) return;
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
  btnCheck.addEventListener('click', () => submit());
  $('#btn-skip')?.addEventListener('click', () => submit(true));
  // Hint ladder: the strategy, then the first step, then a worked example with other numbers.
  btnHint?.addEventListener('click', () => {
    assisted = true; hints++;
    let h = `<p><b>Think:</b> ${p.tip}</p>`;
    if (hints >= 2 && p.steps.length > 1) h += `<p><b>First step:</b> ${p.steps[0]}</p>`;
    if (hints >= 3 || (hints === 2 && p.steps.length <= 1)) { hints = 3; const ex = opts.example?.(); if (ex) h += exampleHtml(ex, 'The same kind of question with other numbers'); }
    hint.innerHTML = h; hint.hidden = false; hintLabel();
    focusInput();
  });
  $('#btn-speak')?.addEventListener('click', () => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(speakable(p.q)); u.rate = 0.9; speechSynthesis.speak(u); } catch { /* no speech available */ } });
  $('#btn-charts')?.addEventListener('click', () => { assisted = true; openCharts(p.skill); });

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

  return {
    ask, status: $('#q-status'), side: $('#side-extra'), get problem() { return p; },
    destroy() { alive = false; document.removeEventListener('keydown', onKey); },
  };
}

export { loc };
