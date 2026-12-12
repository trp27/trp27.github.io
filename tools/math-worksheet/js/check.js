// Checking answers and showing the correct answer.
import { fr, mx, gcd } from './util.js';

export const parseNum = (s) => {
  s = String(s ?? '').replace(/[,\s ]/g, '').replace(/−/g, '-');
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
  return parseFloat(s);
};
const int = (s) => { const v = parseNum(s); return Number.isInteger(v) ? v : NaN; };
const blank = (s) => String(s ?? '').trim() === '';

// Turn raw input strings into values. Returns null if the answer is not complete yet.
export function readInput(p, raw) {
  const a = p.ans;
  if (a.type === 'num') { const v = parseNum(raw.v); return Number.isNaN(v) ? null : { v }; }
  if (a.type === 'choice') return raw.i == null ? null : { i: raw.i };
  if (a.type === 'rem') { const q = int(raw.q), r = blank(raw.r) ? 0 : int(raw.r); return Number.isNaN(q) || Number.isNaN(r) ? null : { q, r }; }
  if (a.type === 'pair') { const x = int(raw.a), y = int(raw.b); return Number.isNaN(x) || Number.isNaN(y) ? null : { a: x, b: y }; }
  if (a.type === 'time') { const h = int(raw.h), m = int(raw.m); return Number.isNaN(h) || Number.isNaN(m) || blank(raw.m) ? null : { h, m }; }
  if (a.type === 'frac') {
    const w = blank(raw.w) ? 0 : int(raw.w), noFrac = blank(raw.n) && blank(raw.d);
    if (Number.isNaN(w)) return null;
    if (noFrac) return blank(raw.w) ? null : { w, n: 0, d: 1 };
    const n = int(raw.n), d = int(raw.d);
    if (Number.isNaN(n) || Number.isNaN(d) || d === 0) return null;
    return { w, n, d };
  }
  return null;
}

// Returns { status: 'correct' | 'wrong' | 'retry', note }
export function check(p, u) {
  const a = p.ans;
  let ok = false;
  if (a.type === 'num') ok = Math.abs(u.v - a.value) < 1e-9;
  else if (a.type === 'choice') ok = u.i === a.correct;
  else if (a.type === 'rem') ok = u.q === a.q && u.r === a.r;
  else if (a.type === 'pair') ok = u.a === a.a && u.b === a.b;
  else if (a.type === 'time') ok = u.h === a.h && u.m === a.m;
  else if (a.type === 'frac') {
    const un = u.w * u.d + u.n, ud = u.d;
    const equal = un * a.d === a.n * ud;
    if (equal) {
      const proper = u.n < u.d || u.n === 0;
      if (a.form === 'any') ok = true;
      else if (a.form === 'improper') { if (u.w === 0 && gcd(u.n, u.d) === 1) ok = true; else return { status: 'retry', note: 'That has the right value. Now write it as a single improper fraction, with no whole number in front.' }; }
      else if (gcd(u.n, u.d) !== 1 && u.n !== 0) return { status: 'retry', note: 'That has the right value, but it is not in simplest form yet. Divide the top and bottom by the same number and try again.' };
      else if (u.w > 0 && !proper) return { status: 'retry', note: 'The fraction part of a mixed number should be smaller than 1. Tidy it up and try again.' };
      else if (a.form === 'mixed' && !proper) return { status: 'retry', note: 'That has the right value. Now write it as a mixed number: a whole number and a fraction smaller than 1.' };
      else ok = true;
    }
  }
  if (ok) return { status: 'correct' };
  let note = null;
  try { note = p.diagnose ? p.diagnose(u) : null; } catch { note = null; }
  if (!note && a.type === 'num' && Math.abs(Math.abs(u.v - a.value) - 1) < 1e-9 && Math.abs(a.value) > 5) note = 'So close! You are only 1 away. Check your counting or your last step.';
  return { status: 'wrong', note };
}

const pad2 = (m) => String(m).padStart(2, '0');

// HTML for the correct answer.
export function answerHtml(p) {
  const a = p.ans;
  if (a.type === 'num') return `${a.prefix ? a.prefix + (a.prefix.endsWith('=') ? ' ' : '') : ''}${p.answerText ?? String(a.value).replace('-', '−')}${a.unit ? (/^[°%]/.test(a.unit) ? '' : ' ') + a.unit : ''}`;
  if (a.type === 'choice') return a.options[a.correct];
  if (a.type === 'rem') return a.r ? `${a.q} R ${a.r}` : `${a.q}`;
  if (a.type === 'pair') return `${a.a} ${a.sep} ${a.b}`;
  if (a.type === 'time') return `${a.h}:${pad2(a.m)}`;
  if (a.type === 'frac') {
    if (a.d === 1) return `${a.n}`;
    if (a.form === 'improper' || a.n < a.d) return fr(a.n, a.d);
    return mx(Math.floor(a.n / a.d), a.n % a.d, a.d);
  }
  return '';
}

// HTML for what the student typed.
export function userHtml(p, u) {
  const a = p.ans;
  if (a.type === 'num') return `${u.v}`.replace('-', '−');
  if (a.type === 'choice') return a.options[u.i];
  if (a.type === 'rem') return u.r ? `${u.q} R ${u.r}` : `${u.q}`;
  if (a.type === 'pair') return `${u.a} ${a.sep} ${u.b}`;
  if (a.type === 'time') return `${u.h}:${pad2(u.m)}`;
  if (a.type === 'frac') return u.d === 1 && u.n === 0 ? `${u.w}` : mx(u.w, u.n, u.d);
  return '';
}

// The correct answer in the same raw shape as input, used by self-tests.
export function correctRaw(p) {
  const a = p.ans;
  if (a.type === 'num') return { v: String(a.value) };
  if (a.type === 'choice') return { i: a.correct };
  if (a.type === 'rem') return { q: String(a.q), r: String(a.r) };
  if (a.type === 'pair') return { a: String(a.a), b: String(a.b) };
  if (a.type === 'time') return { h: String(a.h), m: String(a.m) };
  if (a.form === 'improper' || a.n < a.d) return { w: '', n: String(a.n), d: String(a.d) };
  if (a.d === 1) return { w: String(a.n), n: '', d: '' };
  return { w: String(Math.floor(a.n / a.d)), n: String(a.n % a.d), d: String(a.d) };
}
