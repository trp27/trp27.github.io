// Parent view: weekly report, fact fluency, badges, set work and the skill table.
import { SKILLS, STRANDS, skillById } from './skills.js';
import { loc, R } from './util.js';
import { profile, peek, resetProgress, bucket, dayKey, dayStreak, DAY, earned, reviewDue, assignments, addAssignment, removeAssignment, save, mistakes } from './store.js';
import { gradeLabel, needsReview } from './practice.js';
import { gridHtml, legendHtml, summaryLine, KINDS } from './factgrid.js';
import { recordFact, factLabel } from './facts.js';
import { BADGES, earnedBadges } from './badges.js';
import { esc } from './qcard.js';

const ago = (t) => {
  if (!t) return '';
  const d = Math.floor((Date.now() - t) / 86400000);
  return d <= 0 ? 'Today' : d === 1 ? 'Yesterday' : d < 30 ? `${d} days ago` : new Date(t).toLocaleDateString();
};
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function weekHtml() {
  const log = bucket('log'), days = [];
  for (let i = 6; i >= 0; i--) { const t = Date.now() - i * DAY; days.push({ t, k: dayKey(t), d: log[dayKey(t)] || { q: 0, ok: 0, ms: 0, fl: 0 } }); }
  const q = days.reduce((n, x) => n + x.d.q, 0), ok = days.reduce((n, x) => n + x.d.ok, 0), mins = Math.round(days.reduce((n, x) => n + x.d.ms, 0) / 60000), fl = days.reduce((n, x) => n + (x.d.fl || 0), 0);
  const max = Math.max(10, ...days.map((x) => x.d.q));
  const weak = SKILLS.filter(needsReview).slice(0, 4), due = SKILLS.filter((s) => reviewDue(peek(s.id)));
  return `<section class="card week"><h2>This week</h2>
    <div class="week-grid"><div class="week-bars" role="img" aria-label="Questions answered each day this week">${days.map((x) => `<div class="wb"><span class="wb-bar" style="height:${(x.d.q / max) * 100}%"><i style="height:${x.d.q ? (x.d.ok / x.d.q) * 100 : 0}%"></i></span><b>${x.d.q || ''}</b><small>${WD[new Date(x.t).getDay()]}</small></div>`).join('')}</div>
    <ul class="week-facts"><li><b>${q}</b> questions, <b>${q ? Math.round((ok / q) * 100) : 0}%</b> right</li><li><b>${mins}</b> minutes of practice</li><li><b>${fl}</b> facts became fluent</li><li>🔥 <b>${dayStreak()}</b>-day streak</li>
      <li>${weak.length ? `Needs support: ${weak.map((s) => `<a href="#/practice/${s.id}">${s.name}</a>`).join(', ')}` : 'No skill is struggling right now'}</li>
      ${due.length ? `<li>Review check due: ${due.map((s) => s.name).join(', ')}</li>` : ''}<li>${mistakes().length} question${mistakes().length === 1 ? "" : "s"} in the mistake notebook</li></ul></div>
    <p class="muted small">Bars show questions per day; the dark part is the share answered correctly.</p></section>`;
}

function setWorkHtml() {
  const list = assignments();
  return `<section class="card setwork no-print"><h2>📋 Set work for ${esc(profile().name)}</h2>
    <p class="muted">Work you set appears at the top of the practice page and on Today's page until it is done.</p>
    ${list.length ? `<ul class="assign-list">${list.map((a) => { const s = skillById(a.skill); return s ? `<li><span>${s.icon} <b>${s.name}</b> · ${a.level == null ? 'at their level' : `level ${a.level + 1}`} · ${a.done} of ${a.count} done${a.done ? `, ${a.right} right` : ''}${a.note ? ` · ${esc(a.note)}` : ''}${a.done >= a.count ? ' ✅' : ''}</span><button type="button" class="btn tiny" data-unassign="${a.id}">Remove</button></li>` : ''; }).join('')}</ul>` : ''}
    <div class="assign-form"><select id="as-skill" aria-label="Skill">${STRANDS.map((st) => `<optgroup label="${st}">${SKILLS.filter((s) => s.strand === st).map((s) => `<option value="${s.id}">${s.name}</option>`).join('')}</optgroup>`).join('')}</select>
      <select id="as-level" aria-label="Level"></select>
      <label class="inline">Questions <input type="number" id="as-count" min="3" max="100" value="15"></label>
      <input type="text" id="as-note" maxlength="60" placeholder="Note, like 'before Friday'" aria-label="Note">
      <button type="button" class="btn primary" id="as-add">Set this work</button></div></section>`;
}

export function renderProgress(root) {
  const p = profile();
  const started = SKILLS.filter((s) => peek(s.id)?.att);
  const att = started.reduce((n, s) => n + peek(s.id).att, 0), cor = started.reduce((n, s) => n + peek(s.id).cor, 0);
  const mastered = started.filter((s) => peek(s.id).mastered).length;
  let kind = 'x', marking = false;
  const row = (s) => {
    const r = peek(s.id), acc = Math.round((r.cor / r.att) * 100), last5 = r.recent.slice(-5), recentAcc = last5.reduce((a, b) => a + b, 0) / last5.length;
    const status = r.mastered ? (reviewDue(r) ? '<span class="tag warn">🔁 Review due</span>' : '<span class="tag good">⭐ Mastered</span>') : r.att >= 3 && recentAcc < 0.6 ? '<span class="tag warn">Needs support</span>' : '<span class="tag">In progress</span>';
    const skipped = !r.mastered && r.level > earned(r) ? `<small>${r.level - earned(r)} level${r.level - earned(r) > 1 ? 's' : ''} skipped</small>` : '';
    return `<tr><td><a href="#/practice/${s.id}">${s.icon} ${s.name}</a><small>${gradeLabel(s)}</small></td>
      <td>${r.mastered ? s.levels.length : r.level + 1} of ${s.levels.length}<small>${s.levels[r.level].name}</small>${skipped}</td>
      <td>${acc}%<small>${r.cor} of ${r.att}</small></td>
      <td><span class="spark">${r.recent.slice(-10).map((x) => `<i class="${x ? 'y' : 'n'}"></i>`).join('')}</span></td>
      <td>${ago(r.last)}${r.mastered && r.rv ? `<small>Next check ${reviewDue(r) ? 'now' : new Date(r.rv.due).toLocaleDateString()}</small>` : ''}</td><td>${status}</td></tr>`;
  };
  let tables = '';
  for (const st of STRANDS) {
    const items = started.filter((s) => s.strand === st);
    if (items.length) tables += `<h2>${st}</h2><div class="table-wrap"><table class="report-table"><thead><tr><th>Skill</th><th>Level</th><th>Accuracy</th><th>Last 10 answers</th><th>Last practised</th><th>Status</th></tr></thead><tbody>${items.map(row).join('')}</tbody></table></div>`;
  }
  const got = earnedBadges();
  root.innerHTML = `<div class="page progress">
    <header class="page-head"><h1>${p.avatar} Progress for ${esc(p.name)}</h1>
      <p>Saved in this browser on this device. Back it up from Settings to move it to another device. A skill is mastered after five correct answers in a row at its hardest level, then checked again after a week, a month and three months.</p>
      <p class="no-print"><button type="button" class="btn" id="btn-print">🖨️ Print this report</button></p></header>
    <div class="tiles">
      <div class="tile"><b>${started.length}</b><span>of ${SKILLS.length} skills started</span></div>
      <div class="tile"><b>${mastered}</b><span>skills mastered</span></div>
      <div class="tile"><b>${att}</b><span>questions answered</span></div>
      <div class="tile"><b>${att ? Math.round((cor / att) * 100) + '%' : '–'}</b><span>overall accuracy</span></div>
    </div>
    ${weekHtml()}
    <section class="card facts-card"><h2>Fact fluency</h2>
      <p class="muted">Each square is one fact. A fact turns green when it is answered correctly in about 3 seconds on different days, and dark green once it has been remembered for weeks.</p>
      <div class="chips no-print" role="tablist">${KINDS.map(([k, l]) => `<button type="button" class="chip ${k === kind ? 'on' : ''}" data-kind="${k}" role="tab">${l}</button>`).join('')}
        <button type="button" class="chip" id="btn-mark" aria-pressed="false">✏️ Mark facts missed on paper</button></div>
      <div id="fact-area"></div></section>
    <section class="card badges-card"><h2>Badges</h2><div class="badges">${BADGES.map(([id, icon, name, how]) => `<div class="badge ${got[id] ? 'got' : ''}" title="${how}"><span>${icon}</span><b>${name}</b><small>${got[id] ? new Date(got[id]).toLocaleDateString() : how}</small></div>`).join('')}</div></section>
    ${setWorkHtml()}
    ${tables || `<p class="empty">No skills practised yet. <a href="#/practice">${loc('Start practising')}</a> and this table will fill in.</p>`}
    ${started.length ? '<p class="danger-zone no-print"><button type="button" class="btn" id="btn-reset">Reset this progress</button></p>' : ''}
    <dialog id="reset-dialog"><form method="dialog"><h2>Reset progress?</h2><p>This clears all levels, facts, badges and scores for ${esc(p.name)}. It cannot be undone.</p>
      <div class="dialog-actions"><button class="btn" value="cancel">Keep it</button><button class="btn danger" value="ok">Reset</button></div></form></dialog></div>`;
  const $ = (s) => root.querySelector(s);
  const marked = new Set();
  const drawFacts = () => {
    $('#fact-area').innerHTML = `<p>${summaryLine(kind)}</p>${marking ? `<p class="banner up">Tap each fact your child got wrong or was slow on in a printed sheet, then save. Those facts come back first in practice. <button type="button" class="btn primary" id="btn-save-marks">Save ${marked.size} marked</button></p>` : ''}
      <div class="fgrid-wrap">${gridHtml(kind, { mark: marking })}</div>${legendHtml()}`;
    $('#fact-area').querySelectorAll('.fc[data-k]').forEach((c) => c.classList.toggle('marked', marked.has(c.dataset.k)));
    $('#btn-save-marks')?.addEventListener('click', () => { for (const k of marked) recordFact(k, false, 0); const n = marked.size; marked.clear(); marking = false; $('#btn-mark').setAttribute('aria-pressed', 'false'); drawFacts(); $('#fact-area').insertAdjacentHTML('afterbegin', `<p class="banner up">Saved ${n} facts. They will come back first in practice and in Today's review.</p>`); });
  };
  $('#fact-area').addEventListener('click', (e) => { const c = e.target.closest('button.fc'); if (!c || !marking) return; const k = c.dataset.k; if (marked.has(k)) marked.delete(k); else marked.add(k); c.classList.toggle('marked'); const b = $('#btn-save-marks'); if (b) b.textContent = `Save ${marked.size} marked`; });
  root.querySelectorAll('[data-kind]').forEach((b) => b.addEventListener('click', () => { kind = b.dataset.kind; root.querySelectorAll('[data-kind]').forEach((x) => x.classList.toggle('on', x === b)); drawFacts(); }));
  $('#btn-mark').addEventListener('click', (e) => { marking = !marking; e.target.setAttribute('aria-pressed', marking); e.target.classList.toggle('on', marking); drawFacts(); });
  drawFacts();
  // set work
  const lvSel = () => { const s = skillById($('#as-skill').value); $('#as-level').innerHTML = `<option value="">At their level</option>${s.levels.map((l, i) => `<option value="${i}">${i + 1}. ${l.name}</option>`).join('')}`; };
  $('#as-skill').addEventListener('change', lvSel); lvSel();
  $('#as-add').addEventListener('click', () => { const v = $('#as-level').value; addAssignment({ skill: $('#as-skill').value, level: v === '' ? null : +v, count: Math.max(3, Math.min(100, +$('#as-count').value || 15)), note: $('#as-note').value.trim() }); renderProgress(root); });
  root.querySelectorAll('[data-unassign]').forEach((b) => b.addEventListener('click', () => { removeAssignment(b.dataset.unassign); renderProgress(root); }));
  $('#btn-print').addEventListener('click', () => window.print());
  const dlg = $('#reset-dialog');
  $('#btn-reset')?.addEventListener('click', () => dlg.showModal());
  dlg.addEventListener('close', () => { if (dlg.returnValue === 'ok') { resetProgress(); renderProgress(root); } });
}

export { factLabel, R, save };
