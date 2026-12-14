// Numbers & place value skills.
import { ri, rand, pick, shuffle, fmt, words, PLACES, P, num, cmpAns, mc, BLANK, R, D, cap } from './util.js';
import { bondKey } from './facts.js';
import { numberLine, baseTen } from './visuals.js';

const digitAt = (n, i) => Math.floor(n / 10 ** i) % 10;
const distinctDigits = (len) => {
  // number with `len` digits, all non-zero and different, so "the digit 7" is unambiguous
  const ds = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, len);
  return +ds.join('');
};

const bondFact = (target, a) => {
  const b = target - a;
  const first = rand() < 0.5;
  const q = first ? `${BLANK} + ${a} = ${target}` : `${a} + ${BLANK} = ${target}`;
  return P(q, num(b), [
    `We need the number that joins with <b>${a}</b> to make <b>${target}</b>.`,
    `Count on from ${a} up to ${target}, or subtract: ${target} − ${a} = <b>${b}</b>.`,
    `Check: ${a} + ${b} = ${target}. ✔`,
  ], `Number bonds are pairs that make ${target}. Ask yourself: "How many more to reach ${target}?"`,
  { diagnose: (u) => (u.v === target + a ? `You added ${target} and ${a}. Here we need the missing part, so we subtract.` : null) });
};
const bonds = (target, tensOnly) => () => bondFact(target, tensOnly ? ri(1, target / 10 - 1) * 10 : ri(1, target - 1));
// Bonds to 10, to 20 and tens to 100 are facts to remember; making 100 is a strategy.
const BOND_LEVELS = [[10, 1], [20, 1], [100, 10]];
const bondFacts = (lv) => { const L = BOND_LEVELS[lv]; if (!L) return []; const [T, s] = L; const out = []; for (let a = s; a <= T / 2; a += s) out.push(bondKey(T, a)); return out; };
const bondMake = (k) => { const [, T, a] = k.split(':').map(Number); return bondFact(T, rand() < 0.5 ? a : T - a); };

const valueOfDigit = (len) => () => {
  const n = distinctDigits(len), i = ri(0, len - 1), d = digitAt(n, i), v = d * 10 ** i;
  return P(`What is the <b>value</b> of the digit <b>${d}</b> in <b>${fmt(n)}</b>?`, num(v), [
    `Find where the ${d} sits. It is in the <b>${PLACES[i]}</b> place.`,
    ...(len === 2 ? [`${fmt(n)} is ${digitAt(n, 1)} tens and ${digitAt(n, 0)} ones:`, baseTen(n)] : []),
    `A digit in the ${PLACES[i]} place is worth ${d} × ${fmt(10 ** i)} = <b>${fmt(v)}</b>.`,
  ], 'The value of a digit depends on its place. Name the place first, then multiply the digit by that place.',
  { diagnose: (u) => (u.v === d && i > 0 ? `${d} is the digit, but its value is bigger because it sits in the ${PLACES[i]} place.` : null) });
};

const expanded = (len) => () => {
  const n = distinctDigits(len);
  const parts = [];
  for (let i = len - 1; i >= 0; i--) parts.push(fmt(digitAt(n, i) * 10 ** i));
  if (rand() < 0.5) {
    return P(`Write as one number:<br><b>${parts.join(' + ')}</b>`, num(n), [
      'Each part fills one place: ' + parts.map((p, k) => `${p} (${PLACES[len - 1 - k]})`).join(', ') + '.',
      `Put the digits together in order: <b>${fmt(n)}</b>.`,
    ], 'In expanded form every digit shows its full value. Line the parts up by place and read off the digits.');
  }
  const i = ri(1, len - 1), miss = digitAt(n, i) * 10 ** i;
  const shown = parts.map((p, k) => (len - 1 - k === i ? BLANK : p));
  return P(`Fill in the missing part:<br><b>${fmt(n)} = ${shown.join(' + ')}</b>`, num(miss), [
    `The missing part is for the ${PLACES[i]} place.`,
    `The digit there is ${digitAt(n, i)}, so its value is <b>${fmt(miss)}</b>.`,
  ], 'Expanded form splits a number into the value of each digit.',
  { diagnose: (u) => (u.v === digitAt(n, i) ? `You wrote the digit. In expanded form we write its full value, ${fmt(miss)}.` : null) });
};

const wordsToFigures = (lo, hi) => () => {
  let n = ri(lo, hi);
  if (rand() < 0.5) n -= n % 1000 - ri(1, 99); // force a zero in the hundreds place sometimes
  const w = words(n);
  const big = R().key === 'in' ? '1 lakh = 1,00,000 and 1 crore = 1,00,00,000' : '1 thousand = 1,000 and 1 million = 1,000,000';
  return P(`Write in figures:<br><b>${cap(w)}</b>`, num(n), [
    `Break the words into groups (${big}).`,
    'Write each group in its place. If a place is not mentioned, put a <b>0</b> there to hold it.',
    `The number is <b>${fmt(n)}</b>.`,
  ], 'Write the number one group at a time and use zeros as place holders for anything not mentioned.');
};

const compareNums = (lo, hi, close) => () => {
  let a = ri(lo, hi), b;
  const r = rand();
  if (r < 0.12) b = a;
  else if (close && r < 0.7) {
    const s = String(a).split('');
    const i = ri(Math.max(0, s.length - 3), s.length - 1), j = ri(0, s.length - 1);
    [s[i], s[j]] = [s[j], s[i]];
    b = +s.join('');
    if (String(b).length !== String(a).length) b = a + pick([-10, 10, -1, 1]);
  } else b = ri(lo, hi);
  const sa = String(a), sb = String(b);
  let steps;
  if (a === b) steps = ['Every digit is the same, so the numbers are <b>equal</b>.'];
  else if (sa.length !== sb.length) steps = [`${fmt(a)} has ${sa.length} digits and ${fmt(b)} has ${sb.length} digits.`, 'With whole numbers, more digits means a bigger number.'];
  else {
    let k = 0; while (sa[k] === sb[k]) k++;
    const place = PLACES[sa.length - 1 - k];
    steps = ['Both numbers have the same number of digits, so compare from the left.', `The first different digits are in the <b>${place}</b> place: ${sa[k]} and ${sb[k]}.`, `${sa[k]} is ${+sa[k] > +sb[k] ? 'greater' : 'less'} than ${sb[k]}.`];
  }
  steps.push(`So <b>${fmt(a)} ${a < b ? '&lt;' : a > b ? '&gt;' : '='} ${fmt(b)}</b>.`);
  return P(`Compare: <b>${fmt(a)}</b> ${BLANK} <b>${fmt(b)}</b>`, cmpAns(a, b), steps,
    'Compare from the biggest place first. The symbol always opens toward the bigger number, like a hungry mouth.');
};

const order = (lo, hi) => () => {
  const base = ri(lo, hi), set = new Set([base]);
  const s = String(base).split('');
  while (set.size < 4) {
    const t = shuffle(s).join('');
    const v = t[0] !== '0' && rand() < 0.6 ? +t : base + ri(-99, 99);
    if (v > 0) set.add(v);
  }
  const arr = shuffle([...set]), great = rand() < 0.5;
  const target = great ? Math.max(...arr) : Math.min(...arr);
  const sorted = [...arr].sort((x, y) => x - y);
  return P(`Which number is the <b>${great ? 'greatest' : 'smallest'}</b>?`,
    { type: 'choice', options: arr.map(fmt), correct: arr.indexOf(target) }, [
      'Compare the numbers place by place, starting from the left.',
      `In order from smallest to greatest: ${sorted.map(fmt).join(', ')}.`,
      `The ${great ? 'greatest' : 'smallest'} is <b>${fmt(target)}</b>.`,
    ], 'Line the numbers up by place value and compare the leftmost digits first.');
};

const roundWhole = (lo, hi, places) => () => {
  const p = pick(places), unit = 10 ** p;
  let n = ri(lo, hi);
  if (n % unit === 0) n += ri(1, unit - 1);
  const look = Math.floor(n / (unit / 10)) % 10, down = Math.floor(n / unit) * unit, up = down + unit;
  const ans = look >= 5 ? up : down;
  return P(`Round <b>${fmt(n)}</b> to the nearest <b>${fmt(unit)}</b>.`, num(ans), [
    `${fmt(n)} lies between ${fmt(down)} and ${fmt(up)}.`,
    `Look at the digit to the right of the ${PLACES[p]} place: it is <b>${look}</b>.`,
    look >= 5 ? `${look} is 5 or more, so round <b>up</b> to <b>${fmt(up)}</b>.` : `${look} is less than 5, so round <b>down</b> to <b>${fmt(down)}</b>.`,
    numberLine(down, up, [{ v: down, label: fmt(down) }, { v: down + unit / 2, label: `${fmt(down + unit / 2)} (halfway)` }, { v: up, label: fmt(up) }, { v: n, label: fmt(n), hi: true }].filter((m, i, arr) => i === 3 || m.v !== n), [], { step: unit / 10 }),
  ], 'Find the place you are rounding to, then look one digit to the right. 5 or more rounds up, 4 or less rounds down.',
  { diagnose: (u) => (u.v === (look >= 5 ? down : up) ? `You rounded the wrong way. The deciding digit is ${look}.` : u.v % unit !== 0 ? `The answer should be a multiple of ${fmt(unit)}, with zeros after the ${PLACES[p]} place.` : null) });
};

const roundDec = (dpIn, dpOut) => () => {
  const scale = 10 ** dpIn; let n = ri(scale, 99 * scale);
  const unit = 10 ** (dpIn - dpOut);
  if (n % unit === 0) n += ri(1, unit - 1);
  const look = Math.floor(n / (unit / 10)) % 10, down = Math.floor(n / unit) * unit, up = down + unit;
  const ans = look >= 5 ? up : down;
  const to = ['whole number', '1 decimal place (tenths)', '2 decimal places (hundredths)'][dpOut];
  const show = (v) => (v / scale).toFixed(dpOut);
  return P(`Round <b>${D(n, dpIn)}</b> to the nearest <b>${to}</b>.`, num(ans / scale), [
    `${D(n, dpIn)} lies between ${show(down)} and ${show(up)}.`,
    `Look at the next digit to the right: it is <b>${look}</b>.`,
    look >= 5 ? `${look} is 5 or more, so round <b>up</b> to <b>${show(up)}</b>.` : `${look} is less than 5, so round <b>down</b> to <b>${show(down)}</b>.`,
  ], 'Underline the place you are rounding to. The digit just after it decides: 5 or more goes up.',
  { answerText: show(ans), diagnose: (u) => (Math.abs(u.v - (look >= 5 ? down : up) / scale) < 1e-9 ? `You rounded the wrong way. The deciding digit is ${look}.` : null) });
};

const seq = (kind) => () => {
  let terms, rule, tip = 'Find what changes from one number to the next, check it works every time, then apply it once more.';
  const missEnd = kind !== 'middle';
  if (kind === 'skip') { const s = pick([2, 5, 10]), a = s * ri(0, 6); terms = [0, 1, 2, 3, 4].map((i) => a + s * i); rule = `add ${s} each time`; }
  else if (kind === 'any' || kind === 'middle') {
    const s = pick([3, 4, 6, 7, 8, 9, 11, 25, 50]), back = rand() < 0.4, a = ri(1, 40);
    terms = [0, 1, 2, 3, 4].map((i) => (back ? a + s * (6 - i) : a + s * i));
    rule = `${back ? 'subtract' : 'add'} ${s} each time`;
  } else if (kind === 'mult') { const m = pick([2, 3, 4, 5, 10]), a = ri(1, 5); terms = [0, 1, 2, 3, 4].map((i) => a * m ** i); rule = `multiply by ${m} each time`; }
  else { const a = ri(1, 12), d0 = ri(1, 4); terms = [a]; for (let i = 0; i < 4; i++) terms.push(terms[i] + d0 + i); rule = `the amount added grows by 1 each time (+${d0}, +${d0 + 1}, +${d0 + 2}, …)`; tip = 'If the jumps are not equal, write the jumps down. The jumps often make their own pattern.'; }
  const idx = missEnd ? 4 : ri(1, 3), ans = terms[idx];
  const shown = terms.map((t, i) => (i === idx ? BLANK : fmt(t)));
  const diffs = terms.slice(1).map((t, i) => t - terms[i]);
  return P(`What number is missing?<br><b>${shown.join(', ')}</b>`, num(ans), [
    `Look at how the numbers change: ${kind === 'mult' ? 'each number is a multiple of the one before' : 'the jumps are ' + diffs.filter((_, i) => i !== idx && i + 1 !== idx).map((d) => (d > 0 ? '+' + d : '−' + -d)).join(', ')}.`,
    `The rule is: <b>${rule}</b>.`,
    `Using the rule, the missing number is <b>${fmt(ans)}</b>.`,
  ], tip);
};

const ROMAN = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
const toRoman = (n) => { let s = ''; for (const [v, r] of ROMAN) while (n >= v) { s += r; n -= v; } return s; };
const romanParts = (n) => { const out = []; for (const [v, r] of ROMAN) while (n >= v) { out.push(`${r} = ${v}`); n -= v; } return out.join(', '); };
const roman = (lo, hi) => () => {
  const n = ri(lo, hi), r = toRoman(n);
  const tip = 'I=1, V=5, X=10, L=50, C=100. A smaller letter before a bigger one means subtract (IV = 4, IX = 9, XL = 40).';
  if (rand() < 0.5) {
    return P(`Write the Roman numeral <b>${r}</b> as a number.`, num(n), [`Split it into parts: ${romanParts(n)}.`, `Add the parts: <b>${n}</b>.`], tip);
  }
  const wrong = new Set();
  [n + 1, n - 1, n + 2, n + 10, n - 10, n + 5].filter((x) => x > 0).forEach((x) => wrong.add(toRoman(x)));
  if (n % 10 === 4) wrong.add(toRoman(n - 4) + 'IIII');
  if (n % 10 === 9) wrong.add(toRoman(n - 9) + 'VIIII');
  return P(`Which is <b>${n}</b> in Roman numerals?`, mc(r, shuffle([...wrong]).slice(0, 3)), [`Build ${n} from the biggest parts first: ${romanParts(n)}.`, `Write the parts in order: <b>${r}</b>.`], tip);
};

const sgn = (n) => (n < 0 ? `(−${-n})` : `${n}`);
const neg = (n) => (n < 0 ? `−${-n}` : `${n}`);
const integers = (kind) => () => {
  const tipLine = 'Picture a number line. Adding moves right, subtracting moves left, and subtracting a negative is the same as adding.';
  if (kind === 'cmp') {
    const a = ri(-12, 12); let b = ri(-12, 12); if (rand() < 0.1) b = a;
    return P(`Compare: <b>${neg(a)}</b> ${BLANK} <b>${neg(b)}</b>`, cmpAns(a, b), [
      'On a number line, numbers get bigger as you move right.',
      a === b ? 'They are the same number.' : `${neg(Math.min(a, b))} is to the left of ${neg(Math.max(a, b))}, so it is smaller.`,
      `<b>${neg(a)} ${a < b ? '&lt;' : a > b ? '&gt;' : '='} ${neg(b)}</b>`,
    ], 'With negative numbers, the one further from zero is smaller: −8 is less than −3.');
  }
  const a = ri(-12, 12), b = ri(-12, 12) || 3;
  if (kind === 'add') {
    return P(`<b>${neg(a)} + ${sgn(b)}</b> = ?`, num(a + b, { neg: true }), [
      `Start at ${neg(a)} on the number line.`,
      b >= 0 ? `Adding ${b} moves ${b} steps to the <b>right</b>.` : `Adding a negative moves to the <b>left</b>: ${-b} steps.`,
      `You land on <b>${neg(a + b)}</b>.`,
      numberLine(Math.min(a, a + b, 0) - 1, Math.max(a, a + b, 0) + 1, [{ v: 0, label: '0' }, { v: a, label: neg(a) }, { v: a + b, label: neg(a + b), hi: true }].filter((m, i, arr) => arr.findIndex((x) => x.v === m.v) === i || m.hi), [{ from: a, to: a + b, label: sgn(b) }]),
    ], tipLine, { diagnose: (u) => (u.v === -(a + b) && a + b !== 0 ? 'The size is right but check the sign. Which side of zero do you land on?' : null) });
  }
  return P(`<b>${neg(a)} − ${sgn(b)}</b> = ?`, num(a - b, { neg: true }), [
    b < 0 ? `Subtracting a negative is the same as adding: ${neg(a)} − (−${-b}) = ${neg(a)} + ${-b}.` : `Start at ${neg(a)} and move ${b} steps to the <b>left</b>.`,
    `You land on <b>${neg(a - b)}</b>.`,
  ], tipLine, { diagnose: (u) => (b < 0 && u.v === a + b ? 'Two minus signs together make a plus: subtracting a negative means adding.' : null) });
};

export default [
  { id: 'number-bonds', name: 'Number bonds', icon: '🔗', strand: 'Numbers & Place Value', grades: [1, 2],
    keywords: 'number bonds pairs make ten facts', facts: bondFacts, make: bondMake,
    levels: [{ name: 'Make 10', gen: bonds(10) }, { name: 'Make 20', gen: bonds(20) }, { name: 'Tens that make 100', gen: bonds(100, true) }, { name: 'Make 100', gen: bonds(100) }] },
  { id: 'place-value', name: 'Place value', icon: '🏠', strand: 'Numbers & Place Value', grades: [1, 5],
    levels: [{ name: 'Tens and ones', gen: valueOfDigit(2) }, { name: 'Hundreds', gen: valueOfDigit(3) }, { name: 'Expanded form to thousands', gen: expanded(4) },
      { name: 'Up to hundred thousands', gen: () => (rand() < 0.5 ? valueOfDigit(ri(5, 6))() : expanded(5)()) }, { name: 'Words to figures, up to millions', gen: () => (rand() < 0.6 ? wordsToFigures(10000, 9999999)() : valueOfDigit(7)()) }] },
  { id: 'compare-numbers', name: 'Compare and order numbers', icon: '⚖️', strand: 'Numbers & Place Value', grades: [1, 4],
    levels: [{ name: 'Up to 100', gen: compareNums(10, 99) }, { name: 'Up to 1,000', gen: compareNums(100, 999, true) }, { name: 'Up to 100,000', gen: compareNums(1000, 99999, true) }, { name: 'Greatest and smallest', gen: order(1000, 999999) }] },
  { id: 'rounding', name: 'Rounding', icon: '🎯', strand: 'Numbers & Place Value', grades: [2, 5],
    levels: [{ name: 'Nearest 10', gen: roundWhole(11, 99, [1]) }, { name: 'Nearest 10 or 100', gen: roundWhole(101, 999, [1, 2]) }, { name: 'Nearest 1,000', gen: roundWhole(1001, 99999, [2, 3]) },
      { name: 'Decimals to a whole number', gen: () => roundDec(pick([1, 2]), 0)() }, { name: 'Decimals to 1 or 2 places', gen: () => (rand() < 0.5 ? roundDec(2, 1)() : roundDec(3, 2)()) }] },
  { id: 'patterns', name: 'Number patterns', icon: '🧩', strand: 'Numbers & Place Value', grades: [1, 5],
    levels: [{ name: 'Skip counting', gen: seq('skip') }, { name: 'Counting on and back', gen: seq('any') }, { name: 'Missing middle number', gen: seq('middle') }, { name: 'Multiplying patterns', gen: seq('mult') }, { name: 'Growing jumps', gen: seq('grow') }] },
  { id: 'roman-numerals', name: 'Roman numerals', icon: '🏛️', strand: 'Numbers & Place Value', grades: [3, 5],
    levels: [{ name: '1 to 20', gen: roman(1, 20) }, { name: 'Up to 50', gen: roman(11, 50) }, { name: 'Up to 100', gen: roman(40, 100) }, { name: 'Up to 1,000', gen: roman(100, 1000) }] },
  { id: 'integers', name: 'Negative numbers', icon: '🌡️', strand: 'Numbers & Place Value', grades: [5, 6],
    levels: [{ name: 'Compare', gen: integers('cmp') }, { name: 'Add', gen: integers('add') }, { name: 'Subtract', gen: integers('sub') }] },
];
