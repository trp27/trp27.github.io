// Fact grids: one coloured square per fact, so a child and parent can see at a glance
// which facts are fluent, slow, weak or not yet seen.
import { factRec, stage, mulKey, divKey, bondKey, STAGES, factLabel, factAnswer, recentTime, FAST_MS, summary } from './facts.js';

const N = Array.from({ length: 11 }, (_, i) => i + 2); // 2 to 12
const cellTitle = (k) => { const f = factRec(k), s = stage(f), t = recentTime(f); return `${factLabel(k)} = ${factAnswer(k)} · ${STAGES.find((x) => x[0] === s)[1]}${t < Infinity ? ` · about ${(t / 1000).toFixed(1)} s` : ''}`; };
const cell = (k, label, mark) => `<${mark ? 'button type="button"' : 'span'} class="fc s-${stage(factRec(k))}" data-k="${k}" title="${cellTitle(k)}" aria-label="${cellTitle(k)}">${label}</${mark ? 'button' : 'span'}>`;

export const KINDS = [['x', 'Times tables'], ['d', 'Division facts'], ['b', 'Number bonds']];
export function gridKeys(kind) {
  if (kind === 'x') return [...new Set(N.flatMap((a) => N.map((b) => mulKey(a, b))))];
  if (kind === 'd') return N.flatMap((d) => N.map((q) => divKey(d * q, d)));
  return [...[1, 2, 3, 4, 5].map((a) => bondKey(10, a)), ...Array.from({ length: 10 }, (_, i) => bondKey(20, i + 1)), ...[10, 20, 30, 40, 50].map((a) => bondKey(100, a))];
}

// opts.compact: small squares with no numbers (safe to show during practice).
// opts.mark: cells are buttons, for marking facts missed on paper.
export function gridHtml(kind, { compact = false, mark = false } = {}) {
  const cls = `fgrid ${compact ? 'compact' : ''} ${mark ? 'marking' : ''}`;
  if (kind === 'b') {
    const row = (T, list) => `<div class="fb-row"><b>${T}</b>${list.map((a) => cell(bondKey(T, a), compact ? '' : `${a}+${T - a}`, mark)).join('')}</div>`;
    return `<div class="${cls} bonds">${row(10, [1, 2, 3, 4, 5])}${row(20, Array.from({ length: 10 }, (_, i) => i + 1))}${row(100, [10, 20, 30, 40, 50])}</div>`;
  }
  const op = kind === 'x' ? '×' : '÷';
  let h = `<div class="${cls}" style="--n:${N.length}"><span class="fh corner">${op}</span>${N.map((c) => `<span class="fh">${c}</span>`).join('')}`;
  for (const r of N) {
    h += `<span class="fh">${kind === 'd' ? `÷${r}` : r}</span>`;
    for (const c of N) { const k = kind === 'x' ? mulKey(r, c) : divKey(r * c, r); h += cell(k, compact ? '' : kind === 'x' ? r * c : c, mark); }
  }
  return h + '</div>';
}
export const legendHtml = () => `<div class="flegend">${STAGES.map(([s, l]) => `<span><i class="fc s-${s}"></i>${l}</span>`).join('')}</div>`;
export function summaryLine(kind) {
  const s = summary(gridKeys(kind)), total = gridKeys(kind).length;
  return `<b>${s.fluent + s.retained}</b> of ${total} fluent · ${s.weak + s.slow} need work · ${s.new} not seen yet${s.due ? ` · <b>${s.due}</b> due for review` : ''}`;
}
export { FAST_MS };
