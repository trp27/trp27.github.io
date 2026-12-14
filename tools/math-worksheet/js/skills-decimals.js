// Decimals, percent, ratio, rate and average.
import { barModel } from './visuals.js';
import { ri, rand, pick, shuffle, gcd, D, fr, simp, P, num, cmpAns, fracAns, BLANK, R, name, twoNames, item } from './util.js';

const decBasics = (kind) => () => {
  if (kind === 'tenths' || kind === 'hundredths') {
    const dp = kind === 'tenths' ? 1 : 2, den = 10 ** dp, n = ri(1, den - 1), w = rand() < 0.3 ? ri(1, 9) : 0;
    const col = dp === 1 ? 'tenths' : 'hundredths';
    return P(`Write as a decimal: ${w ? `<span class="mxw">${w}</span>` : ''}${fr(n, den)}`, num((w * den + n) / den), [
      `${fr(n, den)} means ${n} ${col}.`,
      dp === 2 && n < 10 ? `Hundredths need two decimal places, so ${n} hundredths is written 0.0${n}. The 0 holds the tenths place.` : `The ${col} place is ${dp === 1 ? 'the first' : 'the second'} place after the decimal point.`,
      `Answer: <b>${D(w * den + n, dp)}</b>`,
    ], 'Tenths have 1 decimal place and hundredths have 2. Use a zero as a place holder if you need one, like 0.07.',
    { diagnose: (u) => (dp === 2 && n < 10 && Math.abs(u.v - (w + n / 10)) < 1e-9 ? `${D(w * 10 + n, 1)} would be ${n} tenths. For hundredths the digit must be in the second decimal place.` : null) });
  }
  if (kind === 'toFrac') {
    const dp = pick([1, 2, 2]), den = 10 ** dp; let n; do n = ri(1, den - 1); while (n % 10 === 0);
    const [sn, sd] = simp(n, den);
    return P(`Write <b>${D(n, dp)}</b> as a fraction in simplest form.`, fracAns(sn, sd, 'simplest'), [
      `${D(n, dp)} has ${dp} decimal ${dp === 1 ? 'place' : 'places'}, so it is ${n} ${dp === 1 ? 'tenths' : 'hundredths'}: ${fr(n, den)}.`,
      sn === n ? 'This cannot be simplified any more.' : `Simplify by dividing top and bottom by ${n / sn}: <b>${fr(sn, sd)}</b>.`,
    ], 'Read the decimal by its last place (tenths or hundredths), write that as a fraction, then simplify.');
  }
  const d = pick([2, 4, 5, 8, 20, 25, 50]), n = ri(1, d - 1), g = gcd(n, d), n2 = n / g, d2 = d / g, val = n / d;
  const mult = [10, 100, 1000].find((m) => m % d2 === 0);
  return P(`Write ${fr(n2, d2)} as a decimal.`, num(val), [
    `Change the bottom number to ${mult}: ${d2} × ${mult / d2} = ${mult}.`,
    `Do the same to the top: ${n2} × ${mult / d2} = ${n2 * mult / d2}. So ${fr(n2, d2)} = ${fr(n2 * mult / d2, mult)}.`,
    `As a decimal that is <b>${val}</b>. (You can also divide ${n2} by ${d2}.)`,
  ], 'Make the bottom number 10, 100 or 1000, then read off the decimal. Useful ones to remember: ½ = 0.5, ¼ = 0.25, ¾ = 0.75, ⅕ = 0.2.');
};

const cmpDec = (kind) => () => {
  let a, b, dpa, dpb;
  if (kind === 1) { dpa = dpb = 1; a = ri(1, 99); b = rand() < 0.15 ? a : ri(1, 99); }
  else if (kind === 2) { dpa = 1; dpb = 2; a = ri(1, 9); b = rand() < 0.15 ? a * 10 : a * 10 + pick([-9, -5, -1, 1, 5, 8, 15, -15]); if (b <= 0) b = a * 10 + 3; const w = ri(0, 5); a += w * 10; b += w * 100; if (rand() < 0.5) { [a, b] = [b, a]; [dpa, dpb] = [dpb, dpa]; } }
  else { dpa = pick([1, 2, 3]); dpb = pick([2, 3]); const w = ri(0, 9); a = w * 10 ** dpa + ri(1, 10 ** dpa - 1); b = w * 10 ** dpb + ri(1, 10 ** dpb - 1); }
  const m = Math.max(dpa, dpb), A = a * 10 ** (m - dpa), B = b * 10 ** (m - dpb);
  const sa = D(a, dpa), sb = D(b, dpb), pad = (int) => (int / 10 ** m).toFixed(m);
  return P(`Compare: <b>${sa}</b> ${BLANK} <b>${sb}</b>`, cmpAns(A, B), [
    `Give both numbers the same number of decimal places by adding zeros: ${pad(A)} and ${pad(B)}.`,
    'Now compare place by place from the left: whole numbers, then tenths, then hundredths.',
    `<b>${sa} ${A < B ? '&lt;' : A > B ? '&gt;' : '='} ${sb}</b>`,
  ], 'A longer decimal is not always bigger. Line up the decimal points, fill the gaps with zeros, then compare.');
};

const decAddSub = (kind) => () => {
  let dpa, dpb, a, b, op = pick(['+', '−']);
  if (kind === 1) { dpa = dpb = 1; a = ri(11, 99); b = ri(11, 99); op = '+'; }
  else if (kind === 2) { dpa = dpb = 2; a = ri(101, 2999); b = ri(101, 2999); }
  else if (kind === 3) { dpa = pick([1, 2]); dpb = 3 - dpa; a = ri(11, 99) * (dpa === 2 ? 10 : 1) + (dpa === 2 ? ri(1, 9) : 0); b = ri(11, 99) * (dpb === 2 ? 10 : 1) + (dpb === 2 ? ri(1, 9) : 0); }
  else { op = '−'; dpa = 0; a = ri(2, 50); dpb = pick([2, 3]); b = ri(1, a * 10 ** dpb - 1); if (b % 10 === 0) b += 3; }
  const m = Math.max(dpa, dpb); let A = a * 10 ** (m - dpa), B = b * 10 ** (m - dpb);
  if (op === '−' && A < B) { [A, B] = [B, A]; [a, b] = [b, a]; [dpa, dpb] = [dpb, dpa]; }
  if (op === '−' && A === B) op = '+';
  const res = op === '+' ? A + B : A - B, pad = (int) => (int / 10 ** m).toFixed(m);
  const naive = op === '+' ? a + b : Math.abs(a - b);
  return P(`<b>${D(a, dpa)} ${op} ${D(b, dpb)}</b> = ?`, num(res / 10 ** m), [
    'Write the numbers one under the other with the <b>decimal points lined up</b>.',
    dpa !== dpb ? `Fill the empty places with zeros: ${pad(A)} ${op} ${pad(B)}.` : `${pad(A)} ${op} ${pad(B)}`,
    `${op === '+' ? 'Add' : 'Subtract'} just like whole numbers, starting from the right, and keep the decimal point in the same column.`,
    `Answer: <b>${D(res, m)}</b>`,
  ], 'Line up the decimal points, not the last digits. Fill gaps with zeros so every column has a digit.',
  { answerText: D(res, m), diagnose: (u) => (dpa !== dpb && [1, 2, 3].some((k) => Math.abs(u.v - naive / 10 ** k) < 1e-9) ? 'It looks like the digits were lined up on the right instead of at the decimal point. Tenths must sit under tenths.' : null) });
};

const shiftNote = (u, ans) => ([10, 100, 1000, 0.1, 0.01, 0.001].some((k) => Math.abs(u.v - ans * k) < 1e-9) ? 'Your digits are right but the decimal point is in the wrong place. Estimate with whole numbers to check the size.' : null);

const decMul = (kind) => () => {
  let a, dpa, b, dpb, steps, tip;
  if (kind === 'pow') {
    dpa = pick([1, 2, 3]); a = ri(1, 9999); if (a % 10 === 0) a += 1; const z = pick([1, 2, 3]); b = 10 ** z; dpb = 0;
    steps = [`Multiplying by ${b} makes each digit ${b} times bigger, so every digit moves <b>${z}</b> ${z === 1 ? 'place' : 'places'} to the left.`, `That looks like the decimal point moving ${z} ${z === 1 ? 'place' : 'places'} to the right. Fill empty places with zeros.`];
    tip = 'When you multiply by 10, 100 or 1000, count the zeros and move the digits that many places to the left.';
  } else {
    if (kind === 'whole') { dpa = pick([1, 2]); a = ri(11, 999); b = ri(2, 9); dpb = 0; } else if (kind === '1x1') { dpa = dpb = 1; a = ri(2, 99); b = ri(2, 9); } else { dpa = 2; dpb = 1; a = ri(11, 999); b = ri(2, 99); }
    if (a % 10 === 0) a += 1; if (dpb && b % 10 === 0) b += 1;
    steps = [`Ignore the decimal points and multiply the whole numbers: ${a} × ${b} = ${a * b}.`, `Count the decimal places in the question: ${dpa} + ${dpb} = <b>${dpa + dpb}</b>.`, `Put the decimal point so the answer has ${dpa + dpb} decimal ${dpa + dpb === 1 ? 'place' : 'places'}.`];
    tip = 'Multiply as whole numbers, then count the total decimal places in the question and give the answer the same number.';
  }
  const res = a * b, dp = dpa + dpb, val = res / 10 ** dp;
  steps.push(`Answer: <b>${D(res, dp)}</b>`);
  return P(`<b>${D(a, dpa)} × ${D(b, dpb)}</b> = ?`, num(val), steps, tip, { answerText: D(res, dp), diagnose: (u) => shiftNote(u, val) });
};

const decDiv = (kind) => () => {
  let q, steps, tip, ansInt, ansDp;
  if (kind === 'pow') {
    const dp = pick([0, 1]), a = ri(11, 999), z = pick(dp ? [1, 2] : [1, 2, 3]);
    q = `${D(a, dp)} ÷ ${10 ** z}`; ansInt = a; ansDp = dp + z;
    steps = [`Dividing by ${10 ** z} makes each digit ${10 ** z} times smaller, so every digit moves <b>${z}</b> ${z === 1 ? 'place' : 'places'} to the right.`, 'That looks like the decimal point moving to the left. Put zeros in any empty places.'];
    tip = 'When you divide by 10, 100 or 1000, count the zeros and move the digits that many places to the right.';
  } else if (kind === 'whole') {
    const d = ri(2, 9), dp = pick([1, 2]), qt = ri(11, 999); q = `${D(qt * d, dp)} ÷ ${d}`; ansInt = qt; ansDp = dp;
    steps = [`Divide as if it were a whole number: ${qt * d} ÷ ${d} = ${qt}.`, 'Put the decimal point in the answer directly above the decimal point in the number being divided.'];
    tip = 'Divide as usual and keep the decimal point in the same column in your answer.';
  } else if (kind === 'toDec') {
    const d = pick([2, 4, 5, 8]), dp = d === 8 ? 3 : d === 4 ? 2 : 1; let n; do n = ri(1, 60); while (n % d === 0);
    q = `${n} ÷ ${d}`; ansInt = (n * 10 ** dp) / d; ansDp = dp;
    steps = [`${d} goes into ${n} ${Math.floor(n / d)} ${Math.floor(n / d) === 1 ? 'time' : 'times'} with ${n % d} left over.`, `Do not stop at a remainder. Write ${n} as ${n}.${'0'.repeat(dp)} and keep dividing into the tenths${dp > 1 ? ' and hundredths' : ''}.`];
    tip = 'When a division does not come out exactly, add a decimal point and zeros and keep dividing.';
  } else {
    const dv = pick([2, 3, 4, 5, 6, 7, 8, 9, 12, 15, 25]), qt = ri(2, 99), ddp = pick([1, 1, 2]), ndp = rand() < 0.5 ? ddp : ddp - 1 + ri(0, 1);
    // (qt*dv / 10^ndp) ÷ (dv / 10^ddp) = qt * 10^(ddp-ndp)
    q = `${D(qt * dv, ndp)} ÷ ${D(dv, ddp)}`; ansInt = qt; ansDp = ndp - ddp; if (ansDp < 0) { ansInt = qt * 10 ** -ansDp; ansDp = 0; }
    steps = [`Make the divisor a whole number. Multiply both numbers by ${10 ** ddp}: ${D(qt * dv, ndp)} ÷ ${D(dv, ddp)} = ${D(qt * dv * 10 ** ddp, ndp)} ÷ ${dv}.`, `Now divide: ${D(qt * dv * 10 ** ddp, ndp)} ÷ ${dv} = ${D(ansInt, ansDp)}.`];
    tip = 'To divide by a decimal, multiply both numbers by 10 (or 100) until the divisor is a whole number. The answer stays the same.';
  }
  const val = ansInt / 10 ** ansDp;
  steps.push(`Answer: <b>${D(ansInt, ansDp)}</b>`);
  return P(`<b>${q}</b> = ?`, num(val), steps, tip, { answerText: D(ansInt, ansDp), diagnose: (u) => shiftNote(u, val) });
};

const percent = (kind) => () => {
  const cur = R().cur;
  if (kind === 'convert') {
    const m = ri(0, 3), p = pick([5, 10, 20, 25, 30, 40, 45, 50, 60, 75, 80, 90, 8, 12, 35]);
    if (m === 0) return P(`Write <b>${p}%</b> as a decimal.`, num(p / 100), [`Percent means "out of 100", so ${p}% = ${fr(p, 100)}.`, `${p} ÷ 100 = <b>${D(p, 2)}</b>`], 'To change a percent to a decimal, divide by 100.', { answerText: D(p, 2), diagnose: (u) => (Math.abs(u.v - p / 10) < 1e-9 ? 'You divided by 10. Percent means out of 100.' : null) });
    if (m === 1) return P(`Write <b>${D(p, 2)}</b> as a percent.`, num(p, { unit: '%' }), [`Multiply by 100 to get the number out of 100: ${D(p, 2)} × 100 = ${p}.`, `Answer: <b>${p}%</b>`], 'To change a decimal to a percent, multiply by 100.');
    if (m === 2) { const [sn, sd] = simp(p, 100); return P(`Write <b>${p}%</b> as a fraction in simplest form.`, fracAns(sn, sd, 'simplest'), [`${p}% = ${fr(p, 100)}`, `Simplify by dividing top and bottom by ${p / sn}: <b>${fr(sn, sd)}</b>.`], 'Percent means out of 100. Write it over 100 and simplify.'); }
    const d = pick([2, 4, 5, 10, 20, 25, 50]), n = ri(1, d - 1), g = gcd(n, d);
    return P(`Write ${fr(n / g, d / g)} as a percent.`, num((n * 100) / d, { unit: '%' }), [`Make the bottom number 100: ${fr(n / g, d / g)} = ${fr((n * 100) / d, 100)}.`, `Out of 100 means percent: <b>${(n * 100) / d}%</b>.`], 'Change the fraction so the bottom number is 100. The top number is then the percent.');
  }
  if (kind === 'easy' || kind === 'any') {
    const p = kind === 'easy' ? pick([10, 20, 25, 50, 75]) : pick([5, 15, 30, 35, 40, 45, 60, 70, 80, 90, 12, 8]);
    const base = (kind === 'easy' ? ri(1, 30) * 20 : ri(1, 40) * 20), ans = (p * base) / 100;
    const steps = p === 50 ? [`50% is one half. ${base} ÷ 2 = <b>${ans}</b>.`] : p === 25 ? [`25% is one quarter. ${base} ÷ 4 = <b>${ans}</b>.`] : p === 10 ? [`10% is one tenth. ${base} ÷ 10 = <b>${ans}</b>.`]
      : [`Find 1% first: ${base} ÷ 100 = ${D(base, 2)}.`, `Multiply by ${p}: ${D(base, 2)} × ${p} = <b>${ans}</b>.`, `(Or find 10% = ${base / 10} and build up from there.)`];
    return P(`What is <b>${p}%</b> of <b>${base}</b>?`, num(ans), steps, 'Find 10% (divide by 10) or 1% (divide by 100) first, then build up to the percent you need.',
      { diagnose: (u) => (Math.abs(u.v - p * base) < 1e-9 ? 'You multiplied but did not divide by 100. Percent means out of 100.' : Math.abs(u.v - (base - ans)) < 1e-9 ? `That is what is left after taking away ${p}%. The question asks for ${p}% itself.` : null) });
  }
  if (kind === 'change') {
    const p = pick([10, 20, 25, 30, 40, 50, 15, 5]), price = ri(2, 40) * 20, off = (p * price) / 100, up = rand() < 0.4;
    return P(up ? `A club had <b>${price}</b> members. The number went up by <b>${p}%</b>. How many members are there now?` : `A jacket costs <b>${cur}${price}</b>. It is on sale at <b>${p}% off</b>. What is the sale price?`,
      num(up ? price + off : price - off, up ? {} : { prefix: cur }), [`Find ${p}% of ${price}: ${price} × ${p} ÷ 100 = ${off}.`, up ? `Add the increase: ${price} + ${off} = <b>${price + off}</b>.` : `Take the discount off the price: ${price} − ${off} = <b>${cur}${price - off}</b>.`],
      'Read what the question wants: the percent amount itself, or the new total after the change. It takes two steps to get the new total.',
      { diagnose: (u) => (Math.abs(u.v - off) < 1e-9 ? `${off} is the ${up ? 'increase' : 'discount'}. Now ${up ? 'add it to' : 'take it away from'} the starting amount.` : null) });
  }
  const whole = pick([20, 25, 40, 50, 80, 200, 10, 5]), p = pick([10, 20, 25, 30, 40, 60, 75, 80, 5, 15, 35]); let part = (p * whole) / 100; let pp = p;
  if (!Number.isInteger(part)) { part = Math.round(part); pp = (part * 100) / whole; }
  if (part === 0) { part = 1; pp = 100 / whole; }
  return P(`${name()} scored <b>${part}</b> out of <b>${whole}</b> on a quiz. What percent is that?`, num(pp, { unit: '%' }), [`Write it as a fraction: ${fr(part, whole)}.`, `Change to a percent by multiplying by 100: ${part} ÷ ${whole} × 100 = <b>${pp}%</b>.`], 'Part ÷ whole × 100 gives the percent.');
};

const ratio = (kind) => () => {
  const cur = R().cur;
  if (kind === 'simplify') {
    let a, b; do { a = ri(1, 9); b = ri(1, 9); } while (gcd(a, b) !== 1 || a === b); const k = ri(2, 9);
    return P(`Write the ratio <b>${a * k} : ${b * k}</b> in its simplest form.`, { type: 'pair', a, b, sep: ':' }, [`Find the biggest number that divides both ${a * k} and ${b * k}. It is ${k}.`, `Divide both parts by ${k}: <b>${a} : ${b}</b>.`], 'Simplify a ratio like a fraction: divide every part by the same number until you cannot any more.',
      { diagnose: (u) => (u.a * b === u.b * a && u.a !== a ? 'That ratio is equal, but it can be made simpler still.' : u.a === b && u.b === a ? 'The order matters in a ratio. Keep the parts in the same order as the question.' : null) });
  }
  if (kind === 'equiv') {
    let a, b; do { a = ri(1, 9); b = ri(2, 9); } while (a === b); const k = ri(2, 9), first = rand() < 0.5;
    return P(`Find the missing number:<br><b>${a} : ${b} = ${first ? BLANK : a * k} : ${first ? b * k : BLANK}</b>`, num(first ? a * k : b * k), [`Compare the parts you know: ${first ? b : a} × <b>${k}</b> = ${first ? b * k : a * k}.`, `Multiply the other part by ${k} as well: ${first ? a : b} × ${k} = <b>${first ? a * k : b * k}</b>.`], 'Equal ratios are made by multiplying or dividing both parts by the same number.');
  }
  if (kind === 'share') {
    let a, b; do { a = ri(1, 7); b = ri(1, 7); } while (a === b); const unit = ri(2, 12), total = (a + b) * unit, [n1, n2] = twoNames(), it = item();
    return P(`${n1} and ${n2} share <b>${total}</b> ${it} in the ratio <b>${a} : ${b}</b>. How many does ${n1} get?`, num(a * unit), [`Add the parts of the ratio: ${a} + ${b} = ${a + b} equal units.`, barModel([{ label: n1, units: a }, { label: n2, units: b }], `${total}`), `One unit is ${total} ÷ ${a + b} = ${unit}.`, `${n1} gets ${a} units: ${a} × ${unit} = <b>${a * unit}</b>. (${n2} gets ${b * unit}.)`], 'Add the ratio parts to find the number of units, find the value of one unit, then multiply.',
      { diagnose: (u) => (u.v === b * unit ? `That is ${n2}'s share. ${n1} is the first number in the ratio.` : u.v === total / a ? 'Divide the total by the sum of the ratio parts, not by one part.' : null) });
  }
  if (kind === 'unitary') {
    const n1 = ri(2, 9), each = ri(2, 15) * (cur === '₹' ? 5 : 1); let n2; do n2 = ri(2, 12); while (n2 === n1);
    const it = pick(['notebooks', 'pens', 'tickets', 'toy cars', 'mangoes', 'bottles of juice']);
    return P(`<b>${n1}</b> ${it} cost <b>${cur}${n1 * each}</b>. How much do <b>${n2}</b> ${it} cost?`, num(n2 * each, { prefix: cur }), [`Find the cost of one first: ${cur}${n1 * each} ÷ ${n1} = ${cur}${each}.`, `Then multiply by ${n2}: ${cur}${each} × ${n2} = <b>${cur}${n2 * each}</b>.`], 'Unitary method: find the value of ONE first, then multiply to get the value of many.',
      { diagnose: (u) => (u.v === each ? `That is the cost of one. Now multiply by ${n2}.` : null) });
  }
  const s = pick([30, 40, 45, 50, 60, 72, 80, 90, 12, 15]), t = pick([2, 3, 4, 5, 1.5, 2.5]), d = s * t, m = ri(0, 2);
  const tip = 'Speed = distance ÷ time. Distance = speed × time. Time = distance ÷ speed. Cover the one you want in the D-S-T triangle.';
  if (m === 0) return P(`A car travels at <b>${s} km/h</b> for <b>${t} hours</b>. How far does it go?`, num(d, { unit: 'km' }), [`Distance = speed × time.`, `${s} × ${t} = <b>${d} km</b>`], tip);
  if (m === 1) return P(`A train travels <b>${d} km</b> in <b>${t} hours</b>. What is its average speed?`, num(s, { unit: 'km/h' }), ['Speed = distance ÷ time.', `${d} ÷ ${t} = <b>${s} km/h</b>`], tip);
  return P(`A bus travels <b>${d} km</b> at <b>${s} km/h</b>. How many hours does the journey take?`, num(t, { unit: 'h' }), ['Time = distance ÷ speed.', `${d} ÷ ${s} = <b>${t} hours</b>`], tip);
};

const average = (kind) => () => {
  const n = kind === 1 ? ri(3, 4) : ri(4, 6), mean = ri(kind === 1 ? 4 : 12, kind === 1 ? 15 : 90);
  let vals; do { vals = Array.from({ length: n - 1 }, () => mean + ri(-Math.min(mean - 1, 12), 12)); vals.push(mean * n - vals.reduce((x, y) => x + y, 0)); } while (vals[n - 1] < 1);
  vals = shuffle(vals); const total = mean * n;
  const tip = 'Average (mean) = total ÷ how many. If you know the average, total = average × how many.';
  if (kind === 3) {
    const hidden = vals[n - 1], known = vals.slice(0, n - 1), ks = known.reduce((x, y) => x + y, 0);
    return P(`The average of <b>${n}</b> numbers is <b>${mean}</b>. ${n - 1} of the numbers are <b>${known.join(', ')}</b>. What is the other number?`, num(hidden), [`Total of all ${n} numbers = average × count = ${mean} × ${n} = ${total}.`, `Total of the known numbers = ${known.join(' + ')} = ${ks}.`, `Missing number = ${total} − ${ks} = <b>${hidden}</b>.`], tip);
  }
  return P(`Find the <b>average</b> of: <b>${vals.join(', ')}</b>`, num(mean), [`Add them up: ${vals.join(' + ')} = ${total}.`, `There are ${n} numbers, so divide by ${n}: ${total} ÷ ${n} = <b>${mean}</b>.`], tip,
    { diagnose: (u) => (u.v === total ? `${total} is the total. Now divide by how many numbers there are (${n}).` : null) });
};

export default [
  { id: 'decimal-basics', name: 'Decimals and fractions', icon: '🔟', strand: 'Decimals & Percent', grades: [3, 5],
    levels: [{ name: 'Tenths', gen: decBasics('tenths') }, { name: 'Hundredths', gen: decBasics('hundredths') }, { name: 'Decimal to fraction', gen: decBasics('toFrac') }, { name: 'Fraction to decimal', gen: decBasics('fromFrac') }] },
  { id: 'compare-decimals', name: 'Compare decimals', icon: '🔍', strand: 'Decimals & Percent', grades: [4, 5],
    levels: [{ name: 'One decimal place', gen: cmpDec(1) }, { name: 'Tenths and hundredths', gen: cmpDec(2) }, { name: 'Up to thousandths', gen: cmpDec(3) }] },
  { id: 'decimal-add-sub', name: 'Add and subtract decimals', icon: '🧾', strand: 'Decimals & Percent', grades: [4, 6],
    levels: [{ name: 'One decimal place', gen: decAddSub(1) }, { name: 'Two decimal places', gen: decAddSub(2) }, { name: 'Different lengths', gen: decAddSub(3) }, { name: 'Subtract from a whole number', gen: decAddSub(4) }] },
  { id: 'decimal-multiply', name: 'Multiply decimals', icon: '💠', strand: 'Decimals & Percent', grades: [5, 6],
    levels: [{ name: '× 10, 100, 1000', gen: decMul('pow') }, { name: 'Decimal × whole number', gen: decMul('whole') }, { name: 'Tenths × tenths', gen: decMul('1x1') }, { name: 'Harder decimals', gen: decMul('2x1') }] },
  { id: 'decimal-divide', name: 'Divide decimals', icon: '🪓', strand: 'Decimals & Percent', grades: [5, 6],
    levels: [{ name: '÷ 10, 100, 1000', gen: decDiv('pow') }, { name: 'Decimal ÷ whole number', gen: decDiv('whole') }, { name: 'Answers that are decimals', gen: decDiv('toDec') }, { name: 'Dividing by a decimal', gen: decDiv('byDec') }] },
  { id: 'percent', name: 'Percent', icon: '💯', strand: 'Decimals & Percent', grades: [5, 6],
    levels: [{ name: 'Percent, decimals and fractions', gen: percent('convert') }, { name: '10%, 25%, 50% of an amount', gen: percent('easy') }, { name: 'Any percent of an amount', gen: percent('any') }, { name: 'Discount and increase', gen: percent('change') }, { name: 'Find the percent', gen: percent('find') }] },
  { id: 'ratio', name: 'Ratio, rate and speed', icon: '⚗️', strand: 'Decimals & Percent', grades: [5, 6],
    levels: [{ name: 'Simplify ratios', gen: ratio('simplify') }, { name: 'Equal ratios', gen: ratio('equiv') }, { name: 'Sharing in a ratio', gen: ratio('share') }, { name: 'Unitary method', gen: ratio('unitary') }, { name: 'Speed, distance, time', gen: ratio('speed') }] },
  { id: 'average', name: 'Average', icon: '📊', strand: 'Decimals & Percent', grades: [5, 6],
    levels: [{ name: 'Average of a few numbers', gen: average(1) }, { name: 'Bigger sets', gen: average(2) }, { name: 'Find the missing number', gen: average(3) }] },
];
