// Fact-by-fact memory: every times-table fact, division fact and number bond has its own
// record, moves through spaced review boxes, and is timed so "fluent" means fast recall.
import { bucket, save, logFluent, DAY } from './store.js';
import { rand } from './util.js';

// Days to wait before a fact comes back, by box. Box 0 = just missed or new.
export const BOX_DAYS = [0, 1, 3, 7, 16, 35];
export const FAST_MS = 3000;
export const SKILL_OF = { x: 'times-tables', d: 'division-facts', b: 'number-bonds' };

// Fact keys: x:a:b (a × b, a ≤ b), d:n:d (n ÷ d), b:T:a (a + ? = T, a ≤ T − a).
export const mulKey = (a, b) => `x:${Math.min(a, b)}:${Math.max(a, b)}`;
export const divKey = (n, d) => `d:${n}:${d}`;
export const bondKey = (T, a) => `b:${T}:${Math.min(a, T - a)}`;
export const parseFact = (k) => { const [kind, x, y] = k.split(':'); return { k, kind, x: +x, y: +y }; };
export const factLabel = (k) => {
  const f = parseFact(k);
  return f.kind === 'x' ? `${f.x} × ${f.y}` : f.kind === 'd' ? `${f.x} ÷ ${f.y}` : `${f.y} + ${f.x - f.y}`;
};
export const factAnswer = (k) => { const f = parseFact(k); return f.kind === 'x' ? f.x * f.y : f.kind === 'd' ? f.x / f.y : f.x; };

const all = () => bucket('facts');
export const factRec = (k) => all()[k] || null;
const median = (a) => { if (!a.length) return Infinity; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
export const recentTime = (f) => (f && f.t ? median(f.t.slice(-3)) : Infinity);

// Record one answer. A fact only moves up a box when it was due, so it cannot be
// crammed to "fluent" in one sitting. Slow but correct answers stop at box 2.
export function recordFact(k, correct, ms) {
  const f = (all()[k] ||= { b: 0, due: 0, n: 0, ok: 0, bad: 0, t: [], last: 0 });
  const now = Date.now(), wasDue = f.due <= now || f.b === 0, before = f.b;
  f.n++; f.last = now;
  if (!correct) { f.bad++; f.b = 0; f.due = now; }
  else {
    f.ok++; f.t.push(Math.round(ms)); if (f.t.length > 6) f.t.shift();
    const fast = ms <= FAST_MS;
    if (wasDue) {
      f.b = fast ? Math.min(5, f.b + 1) : Math.min(f.b + 1, 2);
      f.due = now + BOX_DAYS[f.b] * DAY;
    } else if (!fast && f.b > 2) { f.b = 2; f.due = now + BOX_DAYS[2] * DAY; }
  }
  if (before < 3 && f.b >= 3) logFluent();
  save();
  return { before, after: f.b };
}

// new · weak · slow · learning · fluent · retained
export function stage(f) {
  if (!f || !f.n) return 'new';
  if (f.b === 0) return 'weak';
  if (f.b <= 2 && recentTime(f) > FAST_MS) return 'slow';
  if (f.b <= 2) return 'learning';
  if (f.b <= 4) return 'fluent';
  return 'retained';
}
export const STAGES = [
  ['new', 'Not seen yet'], ['weak', 'Missed: needs work'], ['slow', 'Right but slow'],
  ['learning', 'Learning'], ['fluent', 'Fluent: fast recall'], ['retained', 'Remembered for weeks'],
];
export const isDue = (f) => !!(f && f.n && f.due <= Date.now());
export const secure = (f) => !!(f && f.b >= 2);

function weight(f) {
  const s = stage(f), due = isDue(f);
  return { new: 3, weak: 10, slow: 6, learning: due ? 6 : 1.5, fluent: due ? 5 : 0.4, retained: due ? 4 : 0.2 }[s];
}

// Share of a list of fact keys that are secure (box 2 or higher).
export const coverage = (keys) => (keys.length ? keys.filter((k) => secure(factRec(k))).length / keys.length : 0);
export function summary(keys) {
  const out = { new: 0, weak: 0, slow: 0, learning: 0, fluent: 0, retained: 0, due: 0 };
  for (const k of keys) { const f = factRec(k); out[stage(f)]++; if (isDue(f)) out.due++; }
  return out;
}
// Facts that need work most, for sheets and the daily review.
export function weakest(keys, n = 20) {
  const order = { weak: 0, slow: 1, learning: 2, fluent: 4, retained: 5, new: 6 };
  return keys.filter((k) => factRec(k)?.n).map((k) => ({ k, f: factRec(k) }))
    .sort((a, b) => order[stage(a.f)] - order[stage(b.f)] || (isDue(b.f) - isDue(a.f)) || recentTime(b.f) - recentTime(a.f))
    .filter((x) => !['fluent', 'retained'].includes(stage(x.f)) || isDue(x.f)).slice(0, n).map((x) => x.k);
}
export const dueKeys = () => Object.keys(all()).filter((k) => isDue(all()[k]));

// Chooses the next fact in a session: missed facts come back after a few questions,
// weak and slow facts are chosen more often, and recent facts are avoided.
export class FactPicker {
  constructor() { this.i = 0; this.queue = []; this.recent = []; }
  missed(k) { this.queue.push({ k, at: this.i + 2 }, { k, at: this.i + 6 }); }
  pick(focus, review = []) {
    this.i++;
    const qi = this.queue.findIndex((x) => x.at <= this.i && !this.recent.slice(-1).includes(x.k));
    let k;
    if (qi >= 0) k = this.queue.splice(qi, 1)[0].k;
    else {
      const pool = [...focus.map((k) => [k, weight(factRec(k))]), ...review.map((k) => [k, weight(factRec(k)) * (isDue(factRec(k)) || stage(factRec(k)) === 'weak' ? 0.8 : 0.08)])]
        .filter(([key]) => !this.recent.includes(key));
      const use = pool.length ? pool : focus.map((key) => [key, 1]);
      let t = use.reduce((s, [, w]) => s + w, 0) * rand();
      k = use[use.length - 1][0];
      for (const [key, w] of use) { t -= w; if (t <= 0) { k = key; break; } }
    }
    this.recent.push(k); if (this.recent.length > Math.min(4, Math.floor(focus.length / 2))) this.recent.shift();
    return k;
  }
  // Missed facts still waiting to come back, for the end of a session.
  pending() { return [...new Set(this.queue.map((x) => x.k))]; }
}
