// Parent view: progress report for the active profile.
import { SKILLS, STRANDS } from './skills.js';
import { loc } from './util.js';
import { profile, peek, resetProgress } from './store.js';
import { gradeLabel } from './practice.js';

const ago = (t) => {
  if (!t) return '';
  const d = Math.floor((Date.now() - t) / 86400000);
  return d <= 0 ? 'Today' : d === 1 ? 'Yesterday' : d < 30 ? `${d} days ago` : new Date(t).toLocaleDateString();
};

export function renderProgress(root) {
  const p = profile();
  const started = SKILLS.filter((s) => peek(s.id)?.att);
  const att = started.reduce((n, s) => n + peek(s.id).att, 0), cor = started.reduce((n, s) => n + peek(s.id).cor, 0);
  const mastered = started.filter((s) => peek(s.id).mastered).length;
  const row = (s) => {
    const r = peek(s.id), acc = Math.round((r.cor / r.att) * 100), last5 = r.recent.slice(-5), recentAcc = last5.reduce((a, b) => a + b, 0) / last5.length;
    const status = r.mastered ? '<span class="tag good">⭐ Mastered</span>' : r.att >= 3 && recentAcc < 0.6 ? '<span class="tag warn">Needs support</span>' : '<span class="tag">In progress</span>';
    return `<tr><td><a href="#/practice/${s.id}">${s.icon} ${s.name}</a><small>${gradeLabel(s)}</small></td>
      <td>${r.mastered ? s.levels.length : r.level + 1} of ${s.levels.length}<small>${s.levels[r.level].name}</small></td>
      <td>${acc}%<small>${r.cor} of ${r.att}</small></td>
      <td><span class="spark">${r.recent.slice(-10).map((x) => `<i class="${x ? 'y' : 'n'}"></i>`).join('')}</span></td>
      <td>${ago(r.last)}</td><td>${status}</td></tr>`;
  };
  let tables = '';
  for (const st of STRANDS) {
    const items = started.filter((s) => s.strand === st);
    if (items.length) tables += `<h2>${st}</h2><div class="table-wrap"><table class="report-table"><thead><tr><th>Skill</th><th>Level</th><th>Accuracy</th><th>Last 10 answers</th><th>Last practised</th><th>Status</th></tr></thead><tbody>${items.map(row).join('')}</tbody></table></div>`;
  }
  root.innerHTML = `<div class="page">
    <header class="page-head"><h1>${p.avatar} Progress for ${p.name.replace(/[<>&]/g, '')}</h1>
      <p>Progress is saved in this browser on this device. A skill is mastered after three correct answers in a row at its hardest level.</p></header>
    <div class="tiles">
      <div class="tile"><b>${started.length}</b><span>of ${SKILLS.length} skills started</span></div>
      <div class="tile"><b>${mastered}</b><span>skills mastered</span></div>
      <div class="tile"><b>${att}</b><span>questions answered</span></div>
      <div class="tile"><b>${att ? Math.round((cor / att) * 100) + '%' : '–'}</b><span>overall accuracy</span></div>
    </div>
    ${tables || `<p class="empty">Nothing here yet. <a href="#/practice">${loc('Start practising')}</a> and the report will fill in.</p>`}
    ${started.length ? '<p class="danger-zone"><button type="button" class="btn" id="btn-reset">Reset this progress</button></p>' : ''}
    <dialog id="reset-dialog"><form method="dialog"><h2>Reset progress?</h2><p>This clears all levels and scores for ${p.name.replace(/[<>&]/g, '')}. It cannot be undone.</p>
      <div class="dialog-actions"><button class="btn" value="cancel">Keep it</button><button class="btn danger" value="ok">Reset</button></div></form></dialog></div>`;
  const dlg = root.querySelector('#reset-dialog');
  root.querySelector('#btn-reset')?.addEventListener('click', () => dlg.showModal());
  dlg.addEventListener('close', () => { if (dlg.returnValue === 'ok') { resetProgress(); renderProgress(root); } });
}
