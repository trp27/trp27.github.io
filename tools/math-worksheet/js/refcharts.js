// Reference charts a child can open during practice: multiplication square, hundred
// chart, number line and fraction wall.
const TABS = [['times', 'Times table chart'], ['hundred', 'Hundred chart'], ['line', 'Number line'], ['wall', 'Fraction wall']];

function timesChart() {
  let h = '<table class="ref-times"><tr><th>×</th>' + Array.from({ length: 12 }, (_, i) => `<th>${i + 1}</th>`).join('') + '</tr>';
  for (let r = 1; r <= 12; r++) h += `<tr><th>${r}</th>${Array.from({ length: 12 }, (_, c) => `<td class="${r === c + 1 ? 'sq' : ''}">${r * (c + 1)}</td>`).join('')}</tr>`;
  return h + '</table><p class="muted">Find one number down the side and one along the top. The answer is where the row and column meet. Square numbers are shaded.</p>';
}
function hundredChart() {
  let h = '<table class="ref-hundred">';
  for (let r = 0; r < 12; r++) h += `<tr>${Array.from({ length: 10 }, (_, c) => { const n = r * 10 + c + 1; return `<td class="${n % 10 === 0 ? 'ten' : n % 5 === 0 ? 'five' : ''}">${n}</td>`; }).join('')}</tr>`;
  return h + '</table><p class="muted">Moving down one row adds 10. Moving right one box adds 1.</p>';
}
function numberLine() {
  const ticks = (lo, hi) => { let s = ''; for (let v = lo; v <= hi; v++) { const x = 20 + ((v - lo) / (hi - lo)) * 600; s += `<line x1="${x}" y1="30" x2="${x}" y2="${v % 5 === 0 ? 44 : 38}" stroke="#1f2544" stroke-width="${v === 0 ? 3 : 1.5}"/><text x="${x}" y="62" text-anchor="middle" font-size="13" font-weight="${v % 5 === 0 ? 800 : 500}" fill="${v < 0 ? '#b4245a' : '#1f2544'}">${v < 0 ? '−' + -v : v}</text>`; } return `<svg class="viz" viewBox="0 0 640 72" width="640" height="72"><line x1="10" y1="34" x2="630" y2="34" stroke="#1f2544" stroke-width="2"/>${s}</svg>`; };
  return `${ticks(0, 20)}${ticks(-10, 10)}<p class="muted">Numbers get bigger to the right. Negative numbers sit to the left of zero.</p>`;
}
function fractionWall() {
  let h = '<div class="ref-wall">';
  for (const d of [1, 2, 3, 4, 5, 6, 8, 10, 12]) h += `<div class="wall-row">${Array.from({ length: d }, () => `<span>${d === 1 ? '1' : `<span class="fr"><span>1</span><span>${d}</span></span>`}</span>`).join('')}</div>`;
  return h + '</div><p class="muted">Each row is one whole cut into equal parts. Line up the edges to see equivalent fractions, like two quarters and one half.</p>';
}
const BODY = { times: timesChart, hundred: hundredChart, line: numberLine, wall: fractionWall };

export function openCharts(skillId = '') {
  let dlg = document.getElementById('charts');
  if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'charts'; dlg.className = 'charts-dialog'; document.body.appendChild(dlg); }
  const first = /fraction/.test(skillId) ? 'wall' : /integer|counting|number|rounding/.test(skillId) ? 'line' : /addition|subtraction|pattern|missing/.test(skillId) ? 'hundred' : 'times';
  const draw = (tab) => {
    dlg.innerHTML = `<form method="dialog"><h2>📚 Charts</h2><div class="chips" role="tablist">${TABS.map(([k, l]) => `<button type="button" class="chip ${k === tab ? 'on' : ''}" data-tab="${k}" role="tab" aria-selected="${k === tab}">${l}</button>`).join('')}</div>
      <div class="chart-body">${BODY[tab]()}</div><p class="muted">Looking at a chart counts as help for this question.</p>
      <div class="dialog-actions"><button class="btn primary" value="done">Close</button></div></form>`;
    dlg.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => draw(b.dataset.tab)));
  };
  draw(first);
  if (!dlg.open) dlg.showModal();
}
