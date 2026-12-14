// Fractions.
import { ri, rand, pick, gcd, lcm, fr, mx, simp, niceFrac, P, num, cmpAns, mc, fracAns, BLANK, name, item } from './util.js';
import { fracBar, fracPie, fracBars } from './visuals.js';

const coprimePair = (maxD, minD = 2) => { let n, d; do { d = ri(minD, maxD); n = ri(1, d - 1); } while (gcd(n, d) !== 1); return [n, d]; };
const SIMPLE_TIP = 'A fraction is in simplest form when no number except 1 divides both the top and the bottom.';
const show = (n, d) => (d === 1 ? `${n}` : fr(n, d));

const identify = (maxD) => () => {
  const d = ri(2, maxD), n = ri(1, d - 1);
  return P('What fraction of the shape is <b>shaded</b>?', fracAns(n, d), [
    `Count all the equal parts: <b>${d}</b>. That is the bottom number (denominator).`,
    `Count the shaded parts: <b>${n}</b>. That is the top number (numerator).`,
    `The fraction shaded is ${fr(n, d)}.`,
  ], 'Bottom number = how many equal parts in the whole. Top number = how many parts you are talking about.',
  { visual: rand() < 0.5 && d <= 10 ? fracPie(n, d) : fracBar(n, d), diagnose: (u) => (u.n === d - n && u.d === d ? 'You counted the parts that are not shaded. The question asks for the shaded parts.' : u.n === d && u.d === n ? 'The top and bottom are swapped. The total number of parts goes on the bottom.' : u.d === d - n && u.n === n ? 'The bottom number should be all the parts, shaded and unshaded together.' : null) });
};

const unitCompare = () => {
  if (rand() < 0.5) {
    const a = ri(2, 10); let b; do b = ri(2, 12); while (b === a);
    return P(`Compare: ${fr(1, a)} ${BLANK} ${fr(1, b)}`, cmpAns(b, a), [
      `Both fractions are one part. ${fr(1, a)} is one of ${a} equal parts and ${fr(1, b)} is one of ${b} equal parts.`,
      'The more parts the whole is cut into, the smaller each part is.',
      `So ${fr(1, a)} ${a < b ? '&gt;' : '&lt;'} ${fr(1, b)}.`,
    ], 'With the same top number, the fraction with the smaller bottom number is bigger. Think of sharing a pizza with fewer people.');
  }
  const d = ri(3, 12), a = ri(1, d - 1); let b; do b = ri(1, d - 1); while (b === a && rand() < 0.85);
  return P(`Compare: ${fr(a, d)} ${BLANK} ${fr(b, d)}`, cmpAns(a, b), [
    `Both fractions have the same bottom number, so the parts are the same size.`,
    `Just compare how many parts: ${a} and ${b}.`,
    `So ${fr(a, d)} ${a < b ? '&lt;' : a > b ? '&gt;' : '='} ${fr(b, d)}.`,
  ], 'When the bottom numbers are the same, the fraction with the bigger top number is bigger.');
};

const equivalent = (hard) => () => {
  const [n, d] = coprimePair(hard ? 9 : 5), k = ri(2, hard ? 9 : 5), N = n * k, D2 = d * k;
  const mode = hard ? ri(0, 3) : 0; let q, ans, steps;
  if (mode === 0) { q = `${fr(n, d)} = ${fr(BLANK, D2)}`; ans = N; steps = [`Look at the bottom numbers: ${d} × <b>${k}</b> = ${D2}.`, `Do the same to the top: ${n} × ${k} = <b>${N}</b>.`]; }
  else if (mode === 1) { q = `${fr(n, d)} = ${fr(N, BLANK)}`; ans = D2; steps = [`Look at the top numbers: ${n} × <b>${k}</b> = ${N}.`, `Do the same to the bottom: ${d} × ${k} = <b>${D2}</b>.`]; }
  else if (mode === 2) { q = `${fr(N, D2)} = ${fr(BLANK, d)}`; ans = n; steps = [`Look at the bottom numbers: ${D2} ÷ <b>${k}</b> = ${d}.`, `Do the same to the top: ${N} ÷ ${k} = <b>${n}</b>.`]; }
  else { q = `${fr(N, D2)} = ${fr(n, BLANK)}`; ans = d; steps = [`Look at the top numbers: ${N} ÷ <b>${k}</b> = ${n}.`, `Do the same to the bottom: ${D2} ÷ ${k} = <b>${d}</b>.`]; }
  steps.push(`${fr(n, d)} and ${fr(N, D2)} are equivalent: they name the same amount.`);
  if (D2 <= 40) steps.push(fracBars([[n, d, `${n}/${d}`], [N, D2, `${N}/${D2}`]]));
  return P(`Find the missing number:<br>${q}`, num(ans), steps, 'Whatever you multiply or divide the bottom by, do exactly the same to the top.',
    { diagnose: (u) => ((mode === 0 && u.v === n + (D2 - d)) || (mode === 1 && u.v === d + (N - n)) ? 'You added the same amount to top and bottom. Equivalent fractions come from multiplying or dividing, not adding.' : null) });
};

const simplify = (maxK) => () => {
  const [n, d] = coprimePair(9), k = ri(2, maxK), N = n * k, D2 = d * k;
  return P(`Write ${fr(N, D2)} in its <b>simplest form</b>.`, fracAns(n, d, 'simplest'), [
    `Find the biggest number that divides both ${N} and ${D2}. It is <b>${k}</b>.`,
    `Divide top and bottom by ${k}: ${N} ÷ ${k} = ${n} and ${D2} ÷ ${k} = ${d}.`,
    `${fr(N, D2)} = ${fr(n, d)}`,
  ], SIMPLE_TIP + ' Try dividing by 2, 3, 5 and 7 until nothing works.');
};

const compare = (kind) => () => {
  let a, b, c, d;
  if (kind === 'num') { a = c = ri(2, 7); do { b = ri(a + 1, 12); d = ri(a + 1, 12); } while (b === d); }
  else if (kind === 'mult') { d = pick([4, 6, 8, 9, 10, 12]); b = pick([2, 3, 4, 5, 6].filter((x) => d % x === 0 && x < d)); a = ri(1, b - 1); c = ri(1, d - 1); if (rand() < 0.5) [a, b, c, d] = [c, d, a, b]; }
  else if (kind === 'unlike') { do { b = ri(3, 9); d = ri(3, 10); } while (b === d || b % d === 0 || d % b === 0); a = ri(1, b - 1); c = ri(1, d - 1); }
  else { b = ri(2, 6); d = ri(2, 8); const w = ri(1, 3); a = w * b + ri(1, b - 1); c = (rand() < 0.6 ? w : w + pick([-1, 1])) * d + ri(1, d - 1); if (c < d) c += d; }
  const l = lcm(b, d), A = a * (l / b), C = c * (l / d), sym = A < C ? '&lt;' : A > C ? '&gt;' : '=';
  const steps = kind === 'num'
    ? [`Both fractions have ${a} parts, but the parts are different sizes.`, `${b < d ? b : d} parts in a whole are bigger pieces than ${b < d ? d : b} parts in a whole.`]
    : [`Rewrite both with the same bottom number. A common denominator of ${b} and ${d} is <b>${l}</b>.`, `${fr(a, b)} = ${fr(A, l)} and ${fr(c, d)} = ${fr(C, l)}.`, `Now compare the tops: ${A} and ${C}.`];
  if (a < b && c < d) steps.push(fracBars([[a, b, `${a}/${b}`], [c, d, `${c}/${d}`]]));
  steps.push(`So ${fr(a, b)} ${sym} ${fr(c, d)}.`);
  return P(`Compare: ${fr(a, b)} ${BLANK} ${fr(c, d)}`, cmpAns(A, C), steps,
    kind === 'num' ? 'Same top number: the smaller bottom number gives bigger pieces.' : 'Make the bottom numbers the same, then compare the top numbers. You can also check against one half.');
};

const fracOps = (kind) => () => {
  let a, b, c, d, op = pick(['+', '−']), whole1 = 0, whole2 = 0, form = 'simplest';
  if (kind === 'like1') { b = d = ri(3, 12); a = ri(1, b - 2); c = ri(1, b - 1 - a); op = '+'; form = 'any'; }
  else if (kind === 'like2') { b = d = ri(4, 12); if (op === '+') { a = ri(2, b - 1); c = ri(b - a, b - 1); } else { a = ri(2, b - 1); c = ri(1, a - 1); } form = 'any'; }
  else if (kind === 'mult') { b = pick([2, 3, 4, 5, 6]); d = b * pick([2, 3]); a = ri(1, b - 1); c = ri(1, d - 1); if (rand() < 0.5) [a, b, c, d] = [c, d, a, b]; }
  else if (kind === 'unlike') { do { b = ri(2, 9); d = ri(3, 10); } while (b === d || b % d === 0 || d % b === 0); a = ri(1, b - 1); c = ri(1, d - 1); }
  else { do { b = ri(2, 6); d = ri(2, 8); } while (b === d); do a = ri(1, b - 1); while (gcd(a, b) !== 1); do c = ri(1, d - 1); while (gcd(c, d) !== 1); whole1 = ri(1, 4); whole2 = ri(1, 3); }
  // totals as improper fractions
  let A = whole1 * b + a, C = whole2 * d + c;
  if (op === '−' && A * d < C * b) { [a, b, c, d] = [c, d, a, b]; [whole1, whole2] = [whole2, whole1]; [A, C] = [C, A]; }
  if (op === '−' && A * d === C * b) op = '+';
  const l = lcm(b, d), A2 = A * (l / b), C2 = C * (l / d), top = op === '+' ? A2 + C2 : A2 - C2;
  const [sn, sd] = simp(top, l);
  const left = whole1 ? mx(whole1, a, b) : fr(a, b), right = whole2 ? mx(whole2, c, d) : fr(c, d);
  const steps = [];
  if (whole1 || whole2) steps.push(`Change the mixed numbers to improper fractions: ${left} = ${fr(A, b)} and ${right} = ${fr(C, d)}.`);
  if (b === d) steps.push(`The bottom numbers are the same, so the parts are the same size. Just ${op === '+' ? 'add' : 'subtract'} the tops: ${A} ${op} ${C} = ${top}.`, `Keep the bottom number: ${fr(top, l)}.`);
  else {
    const conv = [b === l ? `${fr(A, b)} already has ${l} parts` : `${fr(A, b)} = ${fr(A2, l)}`, d === l ? `${fr(C, d)} already has ${l} parts` : `${fr(C, d)} = ${fr(C2, l)}`];
    steps.push(`The bottom numbers are different, so find a common denominator. The lowest common multiple of ${b} and ${d} is <b>${l}</b>.`, `${conv[0]} and ${conv[1]}.`);
    if (!whole1 && !whole2 && l <= 24 && A2 <= l && C2 <= l) steps.push(fracBars([[A, b, `${A}/${b}`], [A2, l, `${A2}/${l}`], [C, d, `${C}/${d}`], [C2, l, `${C2}/${l}`]]));
    steps.push(`Now ${op === '+' ? 'add' : 'subtract'} the tops: ${A2} ${op} ${C2} = ${top}, so the answer is ${fr(top, l)}.`);
  }
  if (sn !== top || sn > sd) steps.push(`Simplify${sn > sd && sd !== 1 ? ' and write as a mixed number' : ''}: ${fr(top, l)} = <b>${niceFrac(top, l)}</b>.`);
  return P(`${left} ${op} ${right} = ?${form === 'simplest' ? '<br><small>Give your answer in simplest form.</small>' : ''}`,
    fracAns(sn, sd, form, { mixedOk: top >= l }), steps,
    b === d ? 'When the bottom numbers match, add or subtract only the top numbers. The bottom number stays the same.' : 'You can only add or subtract fractions when the bottom numbers are the same. Find a common denominator first, then work with the tops.',
    { diagnose: (u) => (!u.w && u.n === (op === '+' ? A + C : A - C) && u.d === (op === '+' ? b + d : Math.abs(b - d) || b) && b + d !== l ? `You ${op === '+' ? 'added' : 'subtracted'} the bottom numbers as well. The bottom number tells the size of the parts, so it is never added or subtracted.` : null) });
};

const mixedImproper = (kind) => () => {
  const hard = kind === 'hard', d = ri(2, hard ? 12 : 6), w = ri(1, hard ? 9 : 4); let n; do n = ri(1, d - 1); while (gcd(n, d) !== 1);
  const imp = w * d + n;
  const toMixed = kind === 'toMixed' || (hard && rand() < 0.5);
  if (toMixed) {
    return P(`Write ${fr(imp, d)} as a <b>mixed number</b>.`, fracAns(imp, d, 'mixed', { mixedOk: true }), [
      `Divide the top by the bottom: ${imp} ÷ ${d} = ${w} remainder ${n}.`,
      `The quotient ${w} is the whole number. The remainder ${n} goes over the same bottom number ${d}.`,
      `${fr(imp, d)} = <b>${mx(w, n, d)}</b>`,
    ], 'Improper to mixed: divide. The answer is the whole number and the remainder becomes the new top number.');
  }
  return P(`Write ${mx(w, n, d)} as an <b>improper fraction</b>.`, fracAns(imp, d, 'improper'), [
    `Each whole is ${d} ${fr(1, d)}-sized parts, so ${w} wholes = ${w} × ${d} = ${w * d} parts.`,
    `Add the extra ${n} parts: ${w * d} + ${n} = ${imp}.`,
    `${mx(w, n, d)} = <b>${fr(imp, d)}</b>`,
  ], 'Mixed to improper: multiply the whole number by the bottom number, add the top number, and keep the same bottom number.',
  { diagnose: (u) => (u.n === w + n && u.d === d ? 'You added the whole number to the top. Each whole is worth more than one part, so multiply it by the bottom number first.' : u.n === w * n && u.d === d ? 'Multiply the whole number by the bottom number, not the top, then add the top.' : null) });
};

const fracMul = (kind) => () => {
  if (kind === 'unitOf' || kind === 'of') {
    const d = ri(kind === 'of' ? 3 : 2, kind === 'of' ? 10 : 8), n = kind === 'of' ? ri(2, d - 1) : 1, each = ri(2, 12), total = d * each;
    const who = name(), it = item(), ctx = rand() < 0.4;
    const g = gcd(n, d), n2 = n / g, d2 = d / g;
    return P(ctx ? `${who} has <b>${total}</b> ${it}. ${fr(n2, d2)} of them are new. How many ${it} are new?` : `What is ${fr(n2, d2)} of <b>${total}</b>?`, num(n2 * (total / d2)), [
      `Split ${total} into ${d2} equal groups: ${total} ÷ ${d2} = ${total / d2}. That is ${fr(1, d2)} of ${total}.`,
      ...(n2 > 1 ? [`Take ${n2} of those groups: ${n2} × ${total / d2} = <b>${n2 * (total / d2)}</b>.`] : [`So the answer is <b>${total / d2}</b>.`]),
    ], 'To find a fraction of an amount: divide by the bottom number, then multiply by the top number.',
    { diagnose: (u) => (n2 > 1 && u.v === total / d2 ? `That is ${fr(1, d2)} of ${total}. Now multiply by ${n2} to get ${fr(n2, d2)}.` : u.v === total * d2 ? 'You multiplied by the bottom number. Divide by the bottom number instead.' : null) });
  }
  let a, b, c, d, w = 0;
  if (kind === 'whole') { [a, b] = coprimePair(9); c = ri(2, 9); d = 1; }
  else if (kind === 'frac') { [a, b] = coprimePair(8); [c, d] = coprimePair(9); }
  else { [a, b] = coprimePair(5); w = ri(1, 3); [c, d] = coprimePair(6); }
  const A = w * b + a, top = A * c, bot = b * d, [sn, sd] = simp(top, bot);
  const left = w ? mx(w, a, b) : fr(a, b), right = show(c, d);
  const steps = [];
  if (w) steps.push(`Change the mixed number to an improper fraction: ${left} = ${fr(A, b)}.`);
  if (d === 1) steps.push(`Multiply the top number by the whole number: ${A} × ${c} = ${top}. The bottom number stays ${b}.`);
  else steps.push(`Multiply the tops: ${A} × ${c} = ${top}.`, `Multiply the bottoms: ${b} × ${d} = ${bot}.`);
  steps.push(`That gives ${fr(top, bot)}${sn !== top || sn > sd ? `, which simplifies to <b>${niceFrac(top, bot)}</b>` : ''}.`);
  return P(`${left} × ${right} = ?<br><small>Give your answer in simplest form.</small>`, fracAns(sn, sd, 'simplest', { mixedOk: top >= bot }), steps,
    'To multiply fractions: top × top and bottom × bottom. No common denominator is needed. Then simplify.',
    { diagnose: (u) => (d === 1 && !u.w && u.n === A * c && u.d === b * c ? 'You multiplied both the top and the bottom by the whole number. Only the top is multiplied.' : null) });
};

const fracDiv = (kind) => () => {
  let a, b, c, d, w = 0;
  if (kind === 'wholeByUnit') { a = ri(2, 9); b = 1; c = 1; d = ri(2, 9); }
  else if (kind === 'unitByWhole') { a = 1; b = ri(2, 9); c = ri(2, 9); d = 1; }
  else if (kind === 'frac') { [a, b] = coprimePair(9); [c, d] = coprimePair(9); }
  else { [a, b] = coprimePair(5); w = ri(1, 3); [c, d] = coprimePair(6); }
  const A = w * b + a, top = A * d, bot = b * c, [sn, sd] = simp(top, bot);
  const left = w ? mx(w, a, b) : show(a, b), right = show(c, d);
  const steps = [];
  if (kind === 'wholeByUnit') steps.push(`Ask: how many ${fr(1, d)}s fit into ${a}? Each whole has ${d} of them.`);
  if (w) steps.push(`Change the mixed number to an improper fraction: ${left} = ${fr(A, b)}.`);
  steps.push(`Dividing by a fraction is the same as multiplying by its reciprocal (flip it). The reciprocal of ${right} is ${show(d, c)}.`,
    `${show(A, b)} × ${show(d, c)} = ${fr(top, bot)}${sn !== top || sn > sd || sd === 1 ? ` = <b>${niceFrac(top, bot)}</b>` : ''}`);
  return P(`${left} ÷ ${right} = ?<br><small>Give your answer in simplest form.</small>`, fracAns(sn, sd, 'simplest', { mixedOk: top >= bot }), steps,
    'Keep the first fraction, change ÷ to ×, flip the second fraction. Then multiply and simplify.',
    { diagnose: (u) => { const un = (u.w || 0) * (u.d || 1) + (u.n || 0), ud = u.d || 1; return un * b * d === A * c * ud ? 'You multiplied without flipping the second fraction. Flip it first, then multiply.' : un * top === ud * bot && top !== bot ? 'You flipped the wrong fraction. Keep the first one and flip only the second.' : null; } });
};

export default [
  { id: 'fraction-basics', name: 'Understanding fractions', icon: '🍕', strand: 'Fractions', grades: [1, 3],
    levels: [{ name: 'Halves, thirds and quarters', gen: identify(4) }, { name: 'Up to twelfths', gen: identify(12) }, { name: 'Compare simple fractions', gen: unitCompare }] },
  { id: 'equivalent-fractions', name: 'Equivalent fractions', icon: '🟰', strand: 'Fractions', grades: [3, 5],
    levels: [{ name: 'Find the missing top number', gen: equivalent(false) }, { name: 'Missing top or bottom', gen: equivalent(true) }, { name: 'Simplest form', gen: simplify(5) }, { name: 'Simplest form, bigger numbers', gen: simplify(12) }] },
  { id: 'compare-fractions', name: 'Compare fractions', icon: '🥧', strand: 'Fractions', grades: [3, 5],
    levels: [{ name: 'Same top number', gen: compare('num') }, { name: 'Related bottom numbers', gen: compare('mult') }, { name: 'Different bottom numbers', gen: compare('unlike') }, { name: 'Improper fractions', gen: compare('improper') }] },
  { id: 'fraction-add-sub', name: 'Add and subtract fractions', icon: '🧁', strand: 'Fractions', grades: [3, 6],
    levels: [{ name: 'Same bottom number', gen: fracOps('like1') }, { name: 'Same bottom number, past 1', gen: fracOps('like2') }, { name: 'Related bottom numbers', gen: fracOps('mult') }, { name: 'Different bottom numbers', gen: fracOps('unlike') }, { name: 'Mixed numbers', gen: fracOps('mixed') }] },
  { id: 'mixed-numbers', name: 'Mixed numbers and improper fractions', icon: '🔄', strand: 'Fractions', grades: [4, 5],
    levels: [{ name: 'Improper to mixed', gen: mixedImproper('toMixed') }, { name: 'Mixed to improper', gen: mixedImproper('toImp') }, { name: 'Both ways, bigger numbers', gen: mixedImproper('hard') }] },
  { id: 'fraction-multiply', name: 'Multiply fractions', icon: '✳️', strand: 'Fractions', grades: [4, 6],
    levels: [{ name: 'Unit fraction of an amount', gen: fracMul('unitOf') }, { name: 'Fraction of an amount', gen: fracMul('of') }, { name: 'Fraction × whole number', gen: fracMul('whole') }, { name: 'Fraction × fraction', gen: fracMul('frac') }, { name: 'Mixed numbers', gen: fracMul('mixed') }] },
  { id: 'fraction-divide', name: 'Divide fractions', icon: '🔪', strand: 'Fractions', grades: [5, 6],
    levels: [{ name: 'Whole ÷ unit fraction', gen: fracDiv('wholeByUnit') }, { name: 'Unit fraction ÷ whole', gen: fracDiv('unitByWhole') }, { name: 'Fraction ÷ fraction', gen: fracDiv('frac') }, { name: 'Mixed numbers', gen: fracDiv('mixed') }] },
];
