// Shared helpers: random numbers, number formatting, fractions, regional settings.

// Random numbers. Normally Math.random; withSeed() swaps in a repeatable source so a
// printed sheet can be made again from its code.
let source = Math.random;
export const rand = () => source();
export const mulberry = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export function withSeed(seed, fn) {
  const prev = source; source = mulberry(seed);
  try { return fn(); } finally { source = prev; }
}
export const newSeed = () => Math.floor(Math.random() * 2 ** 31);
// Short, easy-to-type sheet codes (no 0/O or 1/I/L).
const CODE = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const seedCode = (seed) => { let s = '', n = seed >>> 0; do { s = CODE[n % 31] + s; n = Math.floor(n / 31); } while (n); return s; };
export const codeSeed = (code) => { const c = String(code || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); if (!c) return null; let n = 0; for (const ch of c) { const i = CODE.indexOf(ch); if (i < 0) return null; n = n * 31 + i; } return n > 2 ** 32 ? null : n; };

export const ri = (a, b) => Math.floor(rand() * (b - a + 1)) + a;
export const pick = (arr) => arr[ri(0, arr.length - 1)];
export const shuffle = (arr) => {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = ri(0, i);
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
};
export const gcd = (a, b) => {
  a = Math.abs(a); b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
};
export const lcm = (a, b) => (a / gcd(a, b)) * b;
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const plural = (n, word, many) => (n === 1 ? word : many || word + 's');

// Exact decimal string from a scaled integer: D(345, 2) -> "3.45", D(50, 1) -> "5"
export const D = (int, dp) => {
  const neg = int < 0;
  const s = String(Math.abs(int)).padStart(dp + 1, '0');
  let out = dp ? s.slice(0, -dp) + '.' + s.slice(-dp) : s;
  if (dp) out = out.replace(/0+$/, '').replace(/\.$/, '');
  return (neg ? '-' : '') + out;
};
export const money = (cents) => (cents / 100).toFixed(2);

// Fraction markup
export const fr = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
export const mx = (w, n, d) => (n === 0 ? `${w}` : (w ? `<span class="mxw">${w}</span>` : '') + fr(n, d));
export const simp = (n, d) => { const g = gcd(n, d) || 1; return [n / g, d / g]; };
// Nicely displayed value of n/d: simplest form, mixed number if >= 1
export const niceFrac = (n, d) => {
  const [a, b] = simp(n, d);
  if (b === 1) return `${a}`;
  return a > b ? mx(Math.floor(a / b), a % b, b) : fr(a, b);
};
export const BLANK = '<span class="blank"></span>';

// ---------------------------------------------------------------- regions
export const REGIONS = {
  us: {
    key: 'us', label: 'United States', board: 'FCPS / Virginia SOL', grade: 'Grade', cur: '$', paper: 'letter',
    hcf: 'GCF', hcfLong: 'greatest common factor', m: 'meter', l: 'liter', bod: 'PEMDAS',
    names: ['Maya', 'Liam', 'Noah', 'Emma', 'Carlos', 'Ava', 'Ethan', 'Zoe'],
    items: ['stickers', 'marbles', 'pencils', 'cookies', 'baseball cards', 'beads'],
  },
  sg: {
    key: 'sg', label: 'Singapore', board: 'MOE', grade: 'Primary', cur: '$', paper: 'a4',
    hcf: 'HCF', hcfLong: 'highest common factor', m: 'metre', l: 'litre', bod: 'BODMAS',
    names: ['Wei Ling', 'Arjun', 'Siti', 'Jun Hao', 'Mei', 'Ravi', 'Aisha', 'Ethan'],
    items: ['stickers', 'marbles', 'pencils', 'erasers', 'beads', 'cards'],
  },
  in: {
    key: 'in', label: 'India', board: 'CBSE / ICSE', grade: 'Class', cur: '₹', paper: 'a4',
    hcf: 'HCF', hcfLong: 'highest common factor', m: 'metre', l: 'litre', bod: 'BODMAS',
    names: ['Aarav', 'Priya', 'Rohan', 'Ananya', 'Kabir', 'Diya', 'Meera', 'Vivaan'],
    items: ['stickers', 'marbles', 'pencils', 'mangoes', 'beads', 'laddoos'],
  },
};
let current = REGIONS.us;
export const R = () => current;
export const setRegion = (k) => { current = REGIONS[k] || REGIONS.us; };
export const name = () => pick(current.names);
export const twoNames = () => shuffle(current.names).slice(0, 2);
export const item = () => pick(current.items);

// Whole-number formatting the way each school system writes it.
export const fmt = (n) => {
  const neg = n < 0; const s = String(Math.abs(Math.trunc(n)));
  let out = s;
  if (current.key === 'in') {
    if (s.length > 3) {
      const last3 = s.slice(-3);
      const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
      out = rest + ',' + last3;
    }
  } else if (current.key === 'sg') {
    if (s.length > 4) out = s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  } else if (s.length > 3) {
    out = s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  return (neg ? '−' : '') + out;
};

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const w99 = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''));
const w999 = (n) => {
  const h = Math.floor(n / 100), r = n % 100;
  const and = current.key === 'us' ? ' ' : ' and ';
  return (h ? ONES[h] + ' hundred' + (r ? and : '') : '') + (r || !h ? w99(r) : '');
};
// Number in words. India uses lakh and crore; elsewhere thousand and million.
export const words = (n) => {
  if (n === 0) return 'zero';
  const parts = [];
  if (current.key === 'in') {
    const cr = Math.floor(n / 1e7), lk = Math.floor(n / 1e5) % 100, th = Math.floor(n / 1e3) % 100, r = n % 1000;
    if (cr) parts.push(w999(cr) + ' crore');
    if (lk) parts.push(w99(lk) + ' lakh');
    if (th) parts.push(w99(th) + ' thousand');
    if (r) parts.push(w999(r));
  } else {
    const m = Math.floor(n / 1e6), th = Math.floor(n / 1e3) % 1000, r = n % 1000;
    if (m) parts.push(w999(m) + ' million');
    if (th) parts.push(w999(th) + ' thousand');
    if (r) parts.push(w999(r));
  }
  return parts.join(current.key === 'us' ? ' ' : ', ');
};

export const PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions'];

// Problem builders
export const P = (q, ans, steps, tip, extra = {}) => ({ q, ans, steps, tip, ...extra });
export const num = (value, extra = {}) => ({ type: 'num', value, ...extra });
export const cmpAns = (a, b) => ({ type: 'choice', options: ['&lt;', '&gt;', '='], correct: a < b ? 0 : a > b ? 1 : 2, inline: true });
export const mc = (correct, distractors) => {
  const opts = [...new Set([correct, ...distractors].map(String))].slice(0, 4);
  const sh = shuffle(opts);
  return { type: 'choice', options: sh, correct: sh.indexOf(String(correct)) };
};
export const fracAns = (n, d, form = 'any', extra = {}) => ({ type: 'frac', n, d, form, ...extra });

// British or American spelling for interface text, depending on the curriculum.
export const loc = (s) => (current.key === 'us' ? s.replace(/Maths/g, 'Math').replace(/maths/g, 'math').replace(/ractis/g, 'ractic').replace(/avourite/g, 'avorite') : s);
