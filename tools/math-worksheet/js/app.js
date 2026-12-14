// App shell: navigation, settings and routing.
import { REGIONS, R, loc } from './util.js';
import { SKILLS, localise } from './skills.js';
import { load, state, profile, setActive, addProfile, renameProfile, removeProfile, setRegionKey, exportState, importState, dayStreak, dayKey } from './store.js';
import { renderBrowser, renderSession } from './practice.js';
import { renderWorksheets } from './worksheet.js';
import { renderProgress } from './progress.js';
import { renderToday, renderAssigned, renderMistakes, renderExam, renderPlacement } from './modes.js';
import { renderSprint } from './sprint.js';
import { renderTableSheets } from './tablesheet.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const main = document.getElementById('app');
const nav = document.getElementById('nav');

function drawNav(route) {
  const p = profile();
  const link = (href, label, key) => `<a href="${href}" class="${route === key ? 'on' : ''}" ${route === key ? 'aria-current="page"' : ''}>${label}</a>`;
  nav.innerHTML = loc(`<a class="brand" href="#/"><span aria-hidden="true">🧮</span> Math Practice Lab</a>
    <nav aria-label="Main">${link('#/today', 'Today', 'today')}${link('#/practice', 'Practise', 'practice')}${link('#/worksheets', 'Worksheets', ['worksheets', 'tables'].includes(route) ? route : 'worksheets')}${link('#/progress', 'Progress', 'progress')}</nav>
    <button type="button" class="who" id="btn-settings" aria-label="Settings and profiles"><span aria-hidden="true">${p.avatar}</span> ${esc(p.name)} <span class="gear" aria-hidden="true">⚙</span></button>`);
  document.getElementById('btn-settings').addEventListener('click', openSettings);
}

function renderHome(root) {
  root.innerHTML = loc(`<div class="page home">
    <header class="hero"><h1>Maths practice that explains itself</h1>
      <p>${SKILLS.length} skills from counting to ratios, fractions and equations, for ${Object.values(REGIONS).map((r) => r.label).join(', ').replace(/, ([^,]*)$/, ' and $1')} curricula.</p></header>
    ${todayStrip()}
    <div class="home-cards">
      <a class="home-card today" href="#/today"><span class="big-emoji" aria-hidden="true">☀️</span><h2>Today's practice</h2>
        <p>A short mixed set picked for you: facts that are due, one review check and the skill you are building now.</p><span class="btn primary">Start today's set</span></a>
      <a class="home-card kid" href="#/practice"><span class="big-emoji" aria-hidden="true">🚀</span><h2>I want to practise</h2>
        <p>Answer questions on screen. See right away what went well, how to fix mistakes, and move up levels as you get stronger.</p><span class="btn">Choose a skill</span></a>
      <a class="home-card parent" href="#/worksheets"><span class="big-emoji" aria-hidden="true">🖨️</span><h2>I want a worksheet</h2>
        <p>For parents and teachers. Print a fresh worksheet with an answer key, or build times table sheets for fast recall.</p><span class="btn">Make a worksheet</span></a>
      <a class="home-card report" href="#/progress"><span class="big-emoji" aria-hidden="true">📈</span><h2>See progress</h2>
        <p>Check which skills are mastered and which ones need a little more support.</p><span class="btn">Open report</span></a>
    </div>
    <div class="curriculum card"><label for="home-region"><b>Curriculum</b><span>Sets grade names, currency, spelling and number style.</span></label>
      <select id="home-region">${Object.values(REGIONS).map((r) => `<option value="${r.key}" ${r.key === R().key ? 'selected' : ''}>${r.label} (${r.board})</option>`).join('')}</select></div>
  </div>`);
  root.querySelector('#home-region').addEventListener('change', (e) => { setRegionKey(e.target.value); route(); });
}

function todayStrip() {
  const streak = dayStreak(), done = (state.log?.[state.active] || {})[dayKey()];
  const msg = done && done.q ? `${done.q} answered today` : 'Nothing practised yet today';
  return `<p class="streak-strip"><span aria-hidden="true">🔥</span> <b>${streak} day${streak === 1 ? '' : 's'}</b> in a row · ${msg} ·
    <a href="#/sprint/times-tables">Times table sprint</a> · <a href="#/mistakes">Mistake notebook</a> · <a href="#/exam">Practice test</a></p>`;
}

function openSettings() {
  const dlg = document.getElementById('settings');
  const draw = () => {
    dlg.innerHTML = `<form method="dialog"><h2>Settings</h2>
      <h3>${loc('Who is practising?')}</h3>
      <ul class="profiles">${state.profiles.map((p) => `<li class="${p.id === state.active ? 'on' : ''}">
        <button type="button" class="pf" data-use="${p.id}" aria-pressed="${p.id === state.active}"><span aria-hidden="true">${p.avatar}</span> ${esc(p.name)}${p.id === state.active ? ` <small>${loc('practising now')}</small>` : ''}</button>
        <button type="button" class="btn tiny" data-rename="${p.id}">Rename</button>${state.profiles.length > 1 ? `<button type="button" class="btn tiny" data-remove="${p.id}" aria-label="Remove ${esc(p.name)}">Remove</button>` : ''}</li>`).join('')}</ul>
      <div class="add-row"><input type="text" id="pf-name" maxlength="20" placeholder="Name" aria-label="Name"><button type="button" class="btn" id="pf-add">Add a child</button></div>
      <p class="muted" id="pf-msg" hidden></p>
      <h3>Curriculum</h3>
      <select id="set-region" aria-label="Curriculum">${Object.values(REGIONS).map((r) => `<option value="${r.key}" ${r.key === R().key ? 'selected' : ''}>${r.label} (${r.board})</option>`).join('')}</select>
      <h3>Backup</h3>
      <p class="muted">Progress is stored only in this browser. Nothing is sent anywhere. Save a backup file to move progress to another device or keep it safe.</p>
      <div class="add-row"><button type="button" class="btn" id="bk-save">Save backup file</button>
        <label class="btn" for="bk-load">Restore from file</label><input type="file" id="bk-load" accept=".json,application/json" hidden></div>
      <p class="muted" id="bk-msg" role="status"></p>
      <div class="dialog-actions"><button class="btn primary" value="done">Done</button></div></form>`;
    const name = dlg.querySelector('#pf-name'), msg = dlg.querySelector('#pf-msg');
    let renaming = null, removing = null;
    dlg.querySelectorAll('[data-use]').forEach((b) => b.addEventListener('click', () => { setActive(b.dataset.use); draw(); }));
    dlg.querySelectorAll('[data-rename]').forEach((b) => b.addEventListener('click', () => { renaming = b.dataset.rename; removing = null; name.value = state.profiles.find((p) => p.id === renaming).name; dlg.querySelector('#pf-add').textContent = 'Save name'; msg.hidden = true; name.focus(); }));
    dlg.querySelectorAll('[data-remove]').forEach((b) => b.addEventListener('click', () => {
      if (removing === b.dataset.remove) { removeProfile(removing); draw(); return; }
      removing = b.dataset.remove; msg.hidden = false; msg.textContent = 'This also deletes their progress. Press Remove again to confirm.'; b.classList.add('danger');
    }));
    dlg.querySelector('#pf-add').addEventListener('click', () => { if (!name.value.trim()) { name.focus(); return; } if (renaming) renameProfile(renaming, name.value); else addProfile(name.value); draw(); });
    name.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); dlg.querySelector('#pf-add').click(); } });
    dlg.querySelector('#set-region').addEventListener('change', (e) => setRegionKey(e.target.value));
    const bk = dlg.querySelector('#bk-msg');
    dlg.querySelector('#bk-save').addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([exportState()], { type: 'application/json' }));
      a.download = `math-practice-lab-backup-${dayKey()}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      bk.textContent = 'Backup saved to your downloads.';
    });
    dlg.querySelector('#bk-load').addEventListener('change', async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try { importState(await f.text()); draw(); dlg.querySelector('#bk-msg').textContent = 'Progress restored from the backup.'; }
      catch (err) { bk.textContent = `That file could not be read: ${err.message || err}`; }
    });
  };
  draw();
  dlg.addEventListener('close', route, { once: true });
  dlg.showModal();
}

function route() {
  try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const key = parts[0] || 'home';
  localise();
  drawNav(key);
  document.body.dataset.route = key;
  if (key === 'practice' && parts[1]) renderSession(main, decodeURIComponent(parts[1]), parts[2]);
  else if (key === 'practice') renderBrowser(main);
  else if (key === 'today') renderToday(main);
  else if (key === 'sprint') renderSprint(main, decodeURIComponent(parts[1] || 'times-tables'), parts[2]);
  else if (key === 'mistakes') renderMistakes(main);
  else if (key === 'exam') renderExam(main);
  else if (key === 'placement') renderPlacement(main);
  else if (key === 'assigned' && parts[1]) renderAssigned(main, parts[1]);
  else if (key === 'tables') renderTableSheets(main);
  else if (key === 'worksheets') renderWorksheets(main);
  else if (key === 'progress') renderProgress(main);
  else renderHome(main);
  window.scrollTo(0, 0);
}

load();
window.addEventListener('hashchange', route);
route();
