// Addition, subtraction, multiplication, division, factors, order of operations.
import { ri, rand, pick, shuffle, gcd, lcm, fmt, PLACES, P, num, mc, BLANK, R, cap } from './util.js';
import { dots, areaModel } from './visuals.js';
import { mulKey, divKey } from './facts.js';

const digit = (n, i) => Math.floor(n / 10 ** i) % 10;
const len = (n) => String(n).length;
const stack = (a, b, op) => ({ top: fmt(a), bottom: fmt(b), op });

export const addSteps = (a, b) => {
  const steps = []; let carry = 0, x = a, y = b, i = 0;
  while (x > 0 || y > 0) {
    const da = x % 10, db = y % 10, s = da + db + carry;
    x = Math.floor(x / 10); y = Math.floor(y / 10);
    const last = x === 0 && y === 0;
    let line = `${cap(PLACES[i])}: ${da} + ${db}${carry ? ' + 1 (carried)' : ''} = <b>${s}</b>.`;
    if (s >= 10 && !last) { line += ` Write ${s % 10} and carry 1 to the ${PLACES[i + 1]}.`; carry = 1; } else { line += ` Write ${s}.`; carry = 0; }
    steps.push(line); i++;
  }
  steps.push(`Answer: <b>${fmt(a + b)}</b>`);
  return steps;
};
const noCarrySum = (a, b) => { let r = 0; for (let i = 0; i < 7; i++) r += ((digit(a, i) + digit(b, i)) % 10) * 10 ** i; return r; };

export const subSteps = (a, b) => {
  const steps = []; let borrow = 0;
  for (let i = 0; i < len(a); i++) {
    const raw = digit(a, i), da = raw - borrow, db = digit(b, i);
    const note = borrow ? ` (the ${raw} became ${da} after regrouping)` : '';
    if (da < db) { steps.push(`${cap(PLACES[i])}: ${da} is smaller than ${db}${note}. Regroup 1 from the ${PLACES[i + 1]}: ${da + 10} − ${db} = <b>${da + 10 - db}</b>.`); borrow = 1; } else { steps.push(`${cap(PLACES[i])}: ${da} − ${db} = <b>${da - db}</b>${note}.`); borrow = 0; }
  }
  steps.push(`Answer: <b>${fmt(a - b)}</b>. Check by adding: ${fmt(a - b)} + ${fmt(b)} = ${fmt(a)}.`);
  return steps;
};
const flipSub = (a, b) => { let r = 0; for (let i = 0; i < 7; i++) r += Math.abs(digit(a, i) - digit(b, i)) * 10 ** i; return r; };

const noRegroupPair = (digits) => {
  let a = 0, b = 0;
  for (let i = 0; i < digits; i++) { const da = ri(i === digits - 1 ? 1 : 0, 8), db = ri(i === digits - 1 ? 1 : 0, 9 - da); a += da * 10 ** i; b += db * 10 ** i; }
  return [a, b];
};

const addition = (kind) => () => {
  let a, b, st = true;
  if (kind === 10) { a = ri(1, 9); b = ri(1, 10 - a); st = false; }
  else if (kind === 20) { a = ri(2, 9); b = ri(11 - a, 9); if (rand() < 0.4) { a = ri(10, 15); b = ri(1, 19 - a); } st = false; }
  else if (kind === 'nr') [a, b] = noRegroupPair(2);
  else if (kind === 'r2') { do { a = ri(12, 89); b = ri(12, 89); } while ((a % 10) + (b % 10) < 10); }
  else if (kind === 3) { a = ri(101, 899); b = ri(101, 899); }
  else { a = ri(1001, 89999); b = ri(1001, 89999); }
  let steps;
  if (kind === 10) steps = [`Start at the bigger number, ${Math.max(a, b)}, and count on ${Math.min(a, b)} more.`, `${a} + ${b} = <b>${a + b}</b>`];
  else if (kind === 20) { const big = Math.max(a, b), sm = Math.min(a, b), toTen = 10 - big; steps = big < 10 && toTen < sm ? [`Make 10 first: ${big} + ${toTen} = 10.`, `${sm} is ${toTen} and ${sm - toTen}, so add the ${sm - toTen} that is left: 10 + ${sm - toTen} = <b>${a + b}</b>.`] : [`Start at ${big} and count on ${sm}.`, `${a} + ${b} = <b>${a + b}</b>`]; }
  else steps = ['Line the numbers up by place value and add from the ones.', ...addSteps(a, b)];
  return P(`<b>${fmt(a)} + ${fmt(b)}</b> = ?`, num(a + b), steps,
    kind === 10 || kind === 20 ? 'Start from the bigger number and count on, or make a 10 first.' : 'Add the ones first. If a column makes 10 or more, write the ones digit and carry the 1 to the next column.',
    { stack: st ? stack(a, b, '+') : null, diagnose: (u) => (u.v === noCarrySum(a, b) && u.v !== a + b ? 'It looks like a carried 1 was forgotten. When a column adds up to 10 or more, carry 1 to the next column.' : u.v === Math.abs(a - b) ? 'You subtracted. This one is an addition, so look closely at the sign.' : null) });
};

const subtraction = (kind) => () => {
  let a, b, st = true;
  if (kind === 10) { a = ri(2, 10); b = ri(1, a - 1); st = false; }
  else if (kind === 20) { a = ri(11, 20); b = ri(2, 9); st = false; }
  else if (kind === 'nr') { const [x, y] = noRegroupPair(2); a = x + y; b = y; }
  else if (kind === 'r2') { do { a = ri(21, 99); b = ri(12, a - 2); } while (a % 10 >= b % 10); }
  else if (kind === 3) { a = ri(201, 999); b = ri(101, a - 11); if (rand() < 0.25) a = ri(2, 9) * 100; if (b >= a) b = a - ri(11, 99); }
  else { a = ri(2001, 99999); b = ri(1001, a - 111); if (rand() < 0.25) { a = ri(2, 9) * 10 ** pick([3, 4]); b = ri(101, a - 11); } }
  let steps;
  if (kind === 10) steps = [`Start at ${a} and count back ${b}.`, `${a} − ${b} = <b>${a - b}</b>`];
  else if (kind === 20) { const toTen = a - 10; steps = toTen < b ? [`Go back to 10 first: ${a} − ${toTen} = 10.`, `You still need to take away ${b - toTen}: 10 − ${b - toTen} = <b>${a - b}</b>.`] : [`Start at ${a} and count back ${b}.`, `${a} − ${b} = <b>${a - b}</b>`]; }
  else steps = ['Line the numbers up by place value and subtract from the ones.', ...subSteps(a, b)];
  return P(`<b>${fmt(a)} − ${fmt(b)}</b> = ?`, num(a - b), steps,
    kind === 10 || kind === 20 ? 'Count back, or think "what do I add to the small number to reach the big one?"' : 'Always take the bottom digit from the top digit. If the top digit is smaller, regroup 1 from the next column first.',
    { stack: st ? stack(a, b, '−') : null, diagnose: (u) => (u.v === flipSub(a, b) && u.v !== a - b ? 'In a column where the top digit was smaller, you took the top from the bottom. Regroup from the next column instead.' : u.v === a + b ? 'You added. This one is a subtraction, so look closely at the sign.' : null) });
};

const missing = (hi, ops) => () => {
  const op = pick(ops); let q, ans, steps;
  if (op === '+') { const a = ri(2, hi - 2), b = ri(1, hi - a), s = a + b; q = rand() < 0.5 ? `${BLANK} + ${fmt(a)} = ${fmt(s)}` : `${fmt(a)} + ${BLANK} = ${fmt(s)}`; ans = b; steps = [`The total is ${fmt(s)} and one part is ${fmt(a)}.`, `Subtract to find the other part: ${fmt(s)} − ${fmt(a)} = <b>${fmt(b)}</b>.`]; }
  else if (op === '-a') { const b = ri(1, hi - 2), r = ri(1, hi - b); q = `${BLANK} − ${fmt(b)} = ${fmt(r)}`; ans = b + r; steps = [`Something minus ${fmt(b)} leaves ${fmt(r)}.`, `Undo the subtraction by adding: ${fmt(r)} + ${fmt(b)} = <b>${fmt(ans)}</b>.`]; }
  else if (op === '-b') { const a = ri(3, hi), b = ri(1, a - 1); q = `${fmt(a)} − ${BLANK} = ${fmt(a - b)}`; ans = b; steps = [`${fmt(a)} take away something leaves ${fmt(a - b)}.`, `The missing part is the difference: ${fmt(a)} − ${fmt(a - b)} = <b>${fmt(b)}</b>.`]; }
  else if (op === '×') { const a = ri(2, 12), b = ri(2, 12); q = rand() < 0.5 ? `${BLANK} × ${a} = ${a * b}` : `${a} × ${BLANK} = ${a * b}`; ans = b; steps = [`Ask: ${a} times what makes ${a * b}?`, `Divide to find it: ${a * b} ÷ ${a} = <b>${b}</b>.`]; }
  else { const a = ri(2, 12), b = ri(2, 12); if (rand() < 0.5) { q = `${BLANK} ÷ ${a} = ${b}`; ans = a * b; steps = [`Something divided by ${a} gives ${b}.`, `Undo the division by multiplying: ${b} × ${a} = <b>${a * b}</b>.`]; } else { q = `${a * b} ÷ ${BLANK} = ${b}`; ans = a; steps = [`${a * b} split into equal groups gives ${b} in each.`, `${a * b} ÷ ${b} = <b>${a}</b>.`]; } }
  steps.push('Put your answer back into the box and check that the sentence is true.');
  return P(`<b>${q}</b>`, num(ans), steps, 'Use the opposite operation to find a missing number: addition undoes subtraction, and multiplication undoes division.');
};

export const TABLE_TIPS = { 2: 'Multiplying by 2 is doubling.', 3: 'For ×3, double the number and add one more group.', 4: 'For ×4, double and double again.', 5: 'Multiples of 5 end in 0 or 5. ×5 is half of ×10.', 6: 'For ×6, do ×5 and add one more group.', 7: 'For ×7, do ×5 and ×2 and add them.', 8: 'For ×8, double three times.', 9: 'For ×9, do ×10 and take away one group.', 10: 'For ×10, each digit moves one place to the left.', 11: 'For ×11, do ×10 and add one more group.', 12: 'For ×12, do ×10 and ×2 and add them.' };
// One times-table fact. `t` is the table used for skip counting in the explanation.
const timesFact = (a, b, t) => {
  const n = a === t ? b : a;
  const steps = [`${a} × ${b} means ${a} groups of ${b}.`];
  if (a * b <= 60) steps.push(dots(Math.min(a, b), Math.max(a, b)));
  steps.push(`Skip count by ${t}: ${Array.from({ length: n }, (_, i) => t * (i + 1)).join(', ')}.`, `${a} × ${b} = <b>${a * b}</b>`);
  return P(`<b>${a} × ${b}</b> = ?`, num(a * b), steps, TABLE_TIPS[t] || `Split ${t} into parts you know, multiply each part, then add.`,
    { diagnose: (u) => (u.v === a + b ? 'You added the numbers. × means equal groups: add the same number again and again.' : u.v === a * (b + 1) || u.v === a * (b - 1) || u.v === (a + 1) * b || u.v === (a - 1) * b ? 'Very close. You are one group out, so count the groups again.' : null) });
};
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
// Times-table levels: the tables, and the numbers they are multiplied by. Easy partners
// (×2 and ×10) are left out of the harder levels so practice goes to the facts that matter.
export const TT_LEVELS = [
  { tables: [2, 5, 10], by: range(2, 10) }, { tables: [3, 4], by: range(3, 9) }, { tables: [6, 7], by: range(3, 9) },
  { tables: [8, 9], by: range(3, 9) }, { tables: [3, 4, 6, 7, 8, 9, 11, 12], by: range(3, 12) },
];
const times = ({ tables, by }) => () => {
  const t = pick(tables), n = pick(by), flip = rand() < 0.5;
  return timesFact(flip ? n : t, flip ? t : n, t);
};
const ttFacts = (lv) => [...new Set(TT_LEVELS[lv].tables.flatMap((t) => TT_LEVELS[lv].by.map((m) => mulKey(t, m))))];
const ttMake = (k) => { const [, x, y] = k.split(':').map(Number); const t = Math.max(x, y) <= 12 ? Math.max(x, y) : Math.min(x, y), n = x * y / t; return rand() < 0.5 ? timesFact(n, t, t) : timesFact(t, n, t); };

const multiply = (kind) => () => {
  let a, b, steps;
  if (kind === 'tens') {
    const x = ri(2, 9), y = ri(2, 9), za = pick([1, 2]), zb = pick([0, 1, 2]); a = x * 10 ** za; b = y * 10 ** zb;
    steps = [`First multiply the front digits: ${x} × ${y} = ${x * y}.`, `Count the zeros in the question: ${za + zb}. Put them after ${x * y}.`, `${fmt(a)} × ${fmt(b)} = <b>${fmt(a * b)}</b>`];
    return P(`<b>${fmt(a)} × ${fmt(b)}</b> = ?`, num(a * b), steps, 'Multiply the non-zero digits first, then attach all the zeros from both numbers.',
      { diagnose: (u) => (u.v !== a * b && String(u.v).replace(/0+$/, '') === String(a * b).replace(/0+$/, '') ? 'The digits are right but the number of zeros is not. Count the zeros in both numbers.' : null) });
  }
  if (kind === '2x1') { a = ri(12, 99); b = ri(2, 9); } else if (kind === '3x1') { a = ri(101, 999); b = ri(2, 9); } else if (kind === '2x2') { a = ri(12, 99); b = ri(12, 99); } else { a = ri(101, 999); b = ri(12, 99); }
  const parts = [];
  if (b < 10) {
    for (let i = len(a) - 1; i >= 0; i--) if (digit(a, i)) parts.push([digit(a, i) * 10 ** i, b]);
    steps = [`Split ${fmt(a)} by place value: ${parts.map((p) => fmt(p[0])).join(' + ')}.`];
  } else {
    for (let i = len(b) - 1; i >= 0; i--) if (digit(b, i)) parts.push([a, digit(b, i) * 10 ** i]);
    steps = [`Split ${b} by place value: ${parts.map((p) => p[1]).join(' + ')}.`];
  }
  if (a < 1000 && b < 100) steps.push(areaModel(a, b));
  parts.forEach(([x, y]) => steps.push(`${fmt(x)} × ${fmt(y)} = ${fmt(x * y)}`));
  steps.push(`Add the parts: ${parts.map(([x, y]) => fmt(x * y)).join(' + ')} = <b>${fmt(a * b)}</b>.`);
  return P(`<b>${fmt(a)} × ${fmt(b)}</b> = ?`, num(a * b), steps,
    'Break the number into its place value parts, multiply each part, then add. Estimate first so you can tell if your answer is sensible.',
    { stack: stack(a, b, '×'), diagnose: (u) => (b >= 10 && u.v === a * digit(b, 0) + a * digit(b, 1) ? `When you multiply by the tens digit of ${b}, it stands for ${digit(b, 1) * 10}, so that row needs a zero at the end.` : null) });
};

const divFact = (n, d) => {
  const q = n / d;
  return P(`<b>${n} ÷ ${d}</b> = ?`, num(q), [
    `Ask: how many ${d}s make ${n}?`,
    `Think of the multiplication fact: ${d} × ${BLANK} = ${n}.`,
    `${d} × ${q} = ${n}, so ${n} ÷ ${d} = <b>${q}</b>.`,
  ], 'Division is the opposite of multiplication. Turn every division into "what times this number gives that number?"',
  { diagnose: (u) => (u.v === n - d ? 'You subtracted. ÷ means sharing into equal groups.' : u.v === q + 1 || u.v === q - 1 ? `Very close. Check with multiplication: ${d} × ${u.v} = ${d * u.v}, not ${n}.` : null) });
};
const divFacts = ({ tables, by }) => () => { const d = pick(tables), q = pick(by); return divFact(d * q, d); };
const dfFacts = (lv) => TT_LEVELS[lv].tables.flatMap((d) => TT_LEVELS[lv].by.map((q) => divKey(d * q, d)));
const dfMake = (k) => { const [, n, d] = k.split(':').map(Number); return divFact(n, d); };

export const divSteps = (n, d) => {
  const steps = []; let cur = 0, started = false;
  for (const ch of String(n)) {
    cur = cur * 10 + +ch;
    const qd = Math.floor(cur / d);
    if (!started && qd === 0) continue;
    steps.push(`${started ? 'Bring down the next digit to make' : 'Start with'} <b>${cur}</b>. ${d} goes into ${cur} <b>${qd}</b> ${qd === 1 ? 'time' : 'times'} (${qd} × ${d} = ${qd * d}). Subtract: ${cur} − ${qd * d} = ${cur - qd * d}.`);
    started = true; cur -= qd * d;
  }
  return steps;
};

const divRem = (kind) => () => {
  let n, d;
  if (kind === 'facts') { d = ri(2, 9); n = d * ri(1, 9) + ri(1, d - 1); }
  else if (kind === '2d') { d = ri(2, 9); n = ri(Math.max(21, d * 11), 99); }
  else if (kind === '3d') { d = ri(3, 9); n = ri(101, 999); }
  else if (kind === '4d') { d = ri(3, 9); n = ri(1001, 9999); }
  else { d = ri(11, 49); n = ri(201, 4999); }
  const q = Math.floor(n / d), r = n % d;
  const steps = kind === 'facts'
    ? [`Find the biggest multiple of ${d} that fits into ${n}: ${d} × ${q} = ${d * q}.`, `Subtract to find what is left: ${n} − ${d * q} = ${r}.`]
    : divSteps(n, d);
  steps.push(`So ${fmt(n)} ÷ ${d} = <b>${fmt(q)}${r ? ' remainder ' + r : ''}</b>.`, `Check: ${fmt(q)} × ${d}${r ? ' + ' + r : ''} = ${fmt(n)}. ✔`);
  return P(`<b>${fmt(n)} ÷ ${d}</b> = ?<br><small>Give the quotient and the remainder. If nothing is left over, the remainder is 0.</small>`,
    { type: 'rem', q, r }, steps,
    'Work from the biggest place: divide, multiply, subtract, bring down. The remainder must always be smaller than the number you divide by.',
    { diagnose: (u) => (u.r >= d ? `A remainder of ${u.r} is too big. It must be less than ${d}, so another group of ${d} still fits.` : u.q === q && u.r !== r ? 'Your quotient is right. Subtract again carefully to find what is left over.' : null) });
};

const isPrime = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const factorsOf = (n) => { const f = []; for (let i = 1; i <= n; i++) if (n % i === 0) f.push(i); return f; };
const factors = (kind) => () => {
  const h = R().hcf, hl = R().hcfLong;
  if (kind === 'multiple') {
    const m = ri(3, 9), good = m * ri(3, 12), bad = new Set();
    while (bad.size < 3) { const x = ri(10, 110); if (x % m) bad.add(x); }
    return P(`Which number is a <b>multiple of ${m}</b>?`, mc(good, [...bad]), [`Multiples of ${m} are the answers in the ${m} times table: ${[1, 2, 3, 4, 5].map((i) => i * m).join(', ')}, …`, `${good} = ${m} × ${good / m}, so <b>${good}</b> is a multiple of ${m}.`], `A multiple of ${m} can be divided by ${m} with nothing left over.`);
  }
  if (kind === 'factor') {
    const n = pick([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 54, 56, 60, 64, 72]), f = factorsOf(n), good = pick(f.slice(1, -1)), bad = new Set();
    while (bad.size < 3) { const x = ri(2, Math.min(n - 1, 20)); if (n % x) bad.add(x); }
    return P(`Which number is a <b>factor of ${n}</b>?`, mc(good, [...bad]), [`A factor divides ${n} exactly.`, `${n} ÷ ${good} = ${n / good} with no remainder, so <b>${good}</b> is a factor.`, `All the factors of ${n}: ${f.join(', ')}.`], 'Find factors in pairs: 1 and the number, then try 2, 3, 4, … until the pairs meet.');
  }
  if (kind === 'prime') {
    const good = pick([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71]), bad = new Set();
    const tricky = [9, 15, 21, 27, 33, 39, 49, 51, 57, 63, 77, 87, 91, 1];
    while (bad.size < 3) bad.add(rand() < 0.6 ? pick(tricky) : ri(2, 45) * 2);
    return P('Which number is <b>prime</b>?', mc(good, [...bad]), [`A prime number has exactly two factors: 1 and itself.`, `<b>${good}</b> cannot be divided exactly by anything except 1 and ${good}.`, ...[...bad].map((x) => (x === 1 ? '1 is not prime because it has only one factor.' : `${x} is not prime: ${x} = ${factorsOf(x)[1]} × ${x / factorsOf(x)[1]}.`))], 'To test for a prime, try dividing by 2, 3, 5 and 7. Remember that 1 is not prime and 2 is the only even prime.');
  }
  if (kind === 'hcf') {
    const g = ri(2, 12); let x, y; do { x = ri(1, 8); y = ri(2, 9); } while (x === y || gcd(x, y) !== 1);
    const a = g * x, b = g * y;
    return P(`Find the <b>${hl} (${h})</b> of <b>${a}</b> and <b>${b}</b>.`, num(g), [`Factors of ${a}: ${factorsOf(a).join(', ')}.`, `Factors of ${b}: ${factorsOf(b).join(', ')}.`, `The biggest number in both lists is <b>${g}</b>.`], `List the factors of both numbers and pick the largest one they share. The ${h} can never be bigger than the smaller number.`,
      { diagnose: (u) => (u.v > 1 && a % u.v === 0 && b % u.v === 0 ? `${u.v} is a common factor, but there is a bigger one.` : u.v === lcm(a, b) ? `That is the lowest common multiple. The ${h} is the biggest number that divides both.` : null) });
  }
  let a, b; do { a = ri(2, 12); b = ri(3, 15); } while (a === b || b % a === 0 && rand() < 0.7);
  const l = lcm(a, b), list = (n) => Array.from({ length: l / n }, (_, i) => n * (i + 1)).slice(-6).join(', ');
  return P(`Find the <b>lowest common multiple (LCM)</b> of <b>${a}</b> and <b>${b}</b>.`, num(l), [`Multiples of ${a}: ${l / a > 6 ? '… ' : ''}${list(a)}`, `Multiples of ${b}: ${l / b > 6 ? '… ' : ''}${list(b)}`, `The first number in both lists is <b>${l}</b>.`], 'Count up in the bigger number and stop at the first multiple the smaller number also divides.',
    { diagnose: (u) => (u.v > l && u.v % a === 0 && u.v % b === 0 ? `${u.v} is a common multiple, but there is a smaller one.` : u.v === gcd(a, b) ? `That is the ${R().hcf}. The LCM is the smallest number both can divide into.` : null) });
};

const ooo = (kind) => () => {
  const mn = R().bod;
  const tip = `Order of operations (${mn}): brackets first, then × and ÷ from left to right, then + and − from left to right.`;
  let q, ans, steps, ltr = null;
  if (kind === 1) {
    const a = ri(2, 20), b = ri(2, 9), c = ri(2, 9);
    if (rand() < 0.5) { q = `${a} + ${b} × ${c}`; ans = a + b * c; ltr = (a + b) * c; steps = [`Multiply first: ${b} × ${c} = ${b * c}.`, `Then add: ${a} + ${b * c} = <b>${ans}</b>.`]; }
    else { const big = b * c + ri(1, 20); q = `${big} − ${b} × ${c}`; ans = big - b * c; ltr = (big - b) * c; steps = [`Multiply first: ${b} × ${c} = ${b * c}.`, `Then subtract: ${big} − ${b * c} = <b>${ans}</b>.`]; }
  } else if (kind === 2) {
    const a = ri(2, 9), b = ri(2, 9), d = ri(2, 9), e = ri(2, 9), n = d * e;
    if (rand() < 0.5) { q = `${a} × ${b} + ${n} ÷ ${d}`; ans = a * b + e; steps = [`Do × and ÷ first: ${a} × ${b} = ${a * b} and ${n} ÷ ${d} = ${e}.`, `Then add: ${a * b} + ${e} = <b>${ans}</b>.`]; }
    else { const x = a * b + n; q = `${x} − ${n} ÷ ${d} + ${a}`; ans = x - e + a; ltr = (x - n) / d + a; steps = [`Divide first: ${n} ÷ ${d} = ${e}.`, `Now work left to right: ${x} − ${e} = ${x - e}.`, `${x - e} + ${a} = <b>${ans}</b>.`]; }
  } else if (kind === 3) {
    const a = ri(2, 12), b = ri(2, 12), c = ri(2, 9);
    if (rand() < 0.5) { q = `(${a} + ${b}) × ${c}`; ans = (a + b) * c; ltr = a + b * c; steps = [`Brackets first: ${a} + ${b} = ${a + b}.`, `Then multiply: ${a + b} × ${c} = <b>${ans}</b>.`]; }
    else { const s = c * ri(2, 9), x = ri(1, s - 1); q = `${s * a} ÷ (${x} + ${s - x})`; ans = a; steps = [`Brackets first: ${x} + ${s - x} = ${s}.`, `Then divide: ${s * a} ÷ ${s} = <b>${a}</b>.`]; }
  } else if (kind === 4) {
    const a = ri(2, 9), b = ri(3, 12), c = ri(1, b - 1), d = ri(2, 9), e = ri(2, 6);
    q = `${a} × (${b} − ${c}) + ${d * e} ÷ ${d}`; ans = a * (b - c) + e;
    steps = [`Brackets first: ${b} − ${c} = ${b - c}.`, `Then × and ÷: ${a} × ${b - c} = ${a * (b - c)} and ${d * e} ÷ ${d} = ${e}.`, `Then add: ${a * (b - c)} + ${e} = <b>${ans}</b>.`];
  } else {
    const a = ri(2, 6), b = ri(2, 9), c = ri(2, 9), d = ri(2, 5), e = ri(2, 9), f = ri(1, 5);
    const inner = b + c * d; q = `${a} × [${b} + ${c} × ${d}] − (${e * f} ÷ ${e} + ${f})`; ans = a * inner - 2 * f;
    steps = [`Inside the square brackets, multiply first: ${c} × ${d} = ${c * d}, then ${b} + ${c * d} = ${inner}.`, `Inside the round brackets, divide first: ${e * f} ÷ ${e} = ${f}, then ${f} + ${f} = ${2 * f}.`, `Now: ${a} × ${inner} − ${2 * f} = ${a * inner} − ${2 * f} = <b>${ans}</b>.`];
  }
  return P(`<b>${q}</b> = ?`, num(ans), steps, tip, { diagnose: (u) => (ltr !== null && u.v === ltr ? 'You worked straight from left to right. Multiplication, division and brackets must be done before adding or subtracting.' : null) });
};

export default [
  { id: 'addition', name: 'Addition', icon: '➕', strand: 'Addition & Subtraction', grades: [1, 4],
    levels: [{ name: 'Within 10', gen: addition(10) }, { name: 'Within 20', gen: addition(20) }, { name: '2-digit, no regrouping', gen: addition('nr') }, { name: '2-digit with regrouping', gen: addition('r2') }, { name: '3-digit', gen: addition(3) }, { name: '4 and 5-digit', gen: addition(5) }] },
  { id: 'subtraction', name: 'Subtraction', icon: '➖', strand: 'Addition & Subtraction', grades: [1, 4],
    levels: [{ name: 'Within 10', gen: subtraction(10) }, { name: 'Within 20', gen: subtraction(20) }, { name: '2-digit, no regrouping', gen: subtraction('nr') }, { name: '2-digit with regrouping', gen: subtraction('r2') }, { name: '3-digit', gen: subtraction(3) }, { name: '4 and 5-digit', gen: subtraction(5) }] },
  { id: 'missing-number', name: 'Missing numbers', icon: '❓', strand: 'Addition & Subtraction', grades: [1, 4],
    levels: [{ name: 'Add and subtract within 20', gen: missing(20, ['+', '-a', '-b']) }, { name: 'Within 100', gen: missing(100, ['+', '-a', '-b']) }, { name: 'Multiply and divide', gen: missing(0, ['×', '÷']) }, { name: 'Mixed, up to 1,000', gen: () => (rand() < 0.5 ? missing(1000, ['+', '-a', '-b'])() : missing(0, ['×', '÷'])()) }] },
  { id: 'times-tables', name: 'Times tables', icon: '✖️', strand: 'Multiplication & Division', grades: [2, 4],
    keywords: 'multiplication table facts times table recall',
    facts: ttFacts, make: ttMake,
    levels: [{ name: '×2, ×5, ×10', gen: times(TT_LEVELS[0]) }, { name: '×3, ×4', gen: times(TT_LEVELS[1]) }, { name: '×6, ×7', gen: times(TT_LEVELS[2]) }, { name: '×8, ×9', gen: times(TT_LEVELS[3]) }, { name: 'Mixed up to ×12', gen: times(TT_LEVELS[4]) }] },
  { id: 'multiplication', name: 'Multi-digit multiplication', icon: '🧮', strand: 'Multiplication & Division', grades: [3, 5],
    levels: [{ name: '2-digit × 1-digit', gen: multiply('2x1') }, { name: 'Multiples of 10 and 100', gen: multiply('tens') }, { name: '3-digit × 1-digit', gen: multiply('3x1') }, { name: '2-digit × 2-digit', gen: multiply('2x2') }, { name: '3-digit × 2-digit', gen: multiply('3x2') }] },
  { id: 'division-facts', name: 'Division facts', icon: '➗', strand: 'Multiplication & Division', grades: [2, 4],
    keywords: 'division table facts divide recall',
    facts: dfFacts, make: dfMake,
    levels: [{ name: '÷2, ÷5, ÷10', gen: divFacts(TT_LEVELS[0]) }, { name: '÷3, ÷4', gen: divFacts(TT_LEVELS[1]) }, { name: '÷6, ÷7', gen: divFacts(TT_LEVELS[2]) }, { name: '÷8, ÷9', gen: divFacts(TT_LEVELS[3]) }, { name: 'Mixed up to ÷12', gen: divFacts(TT_LEVELS[4]) }] },
  { id: 'long-division', name: 'Division with remainders', icon: '📐', strand: 'Multiplication & Division', grades: [3, 6],
    levels: [{ name: 'Remainders with facts', gen: divRem('facts') }, { name: '2-digit ÷ 1-digit', gen: divRem('2d') }, { name: '3-digit ÷ 1-digit', gen: divRem('3d') }, { name: '4-digit ÷ 1-digit', gen: divRem('4d') }, { name: 'Dividing by 2-digit numbers', gen: divRem('by2') }] },
  { id: 'factors-multiples', name: 'Factors, multiples and primes', icon: '🌳', strand: 'Multiplication & Division', grades: [4, 6],
    levels: [{ name: 'Multiples', gen: factors('multiple') }, { name: 'Factors', gen: factors('factor') }, { name: 'Prime numbers', gen: factors('prime') }, { name: 'Common factors', gen: factors('hcf') }, { name: 'Common multiples', gen: factors('lcm') }] },
  { id: 'order-of-operations', name: 'Order of operations', icon: '🚦', strand: 'Multiplication & Division', grades: [3, 6],
    levels: [{ name: 'Multiply before adding', gen: ooo(1) }, { name: 'All four operations', gen: ooo(2) }, { name: 'Brackets', gen: ooo(3) }, { name: 'Brackets and four operations', gen: ooo(4) }, { name: 'Nested brackets', gen: ooo(5) }] },
];
