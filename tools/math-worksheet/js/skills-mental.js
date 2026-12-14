// Mental maths strategies and non-routine problem solving (competition style).
import { ri, rand, pick, shuffle, fmt, P, num, R, name, twoNames } from './util.js';
import { barModel, numberLine } from './visuals.js';

const yesNo = (yes) => ({ type: 'choice', options: ['Yes', 'No'], correct: yes ? 0 : 1, inline: false });
const digits = (n) => String(n).split('').map(Number);

// ---------------------------------------------------------------- mental strategies
const nearDoubles = () => {
  const a = ri(3, 12), same = rand() < 0.25, b = same ? a : a + 1, [x, y] = rand() < 0.5 ? [a, b] : [b, a];
  if (same) return P(`<b>${x} + ${y}</b> = ?`, num(x + y), [`Both numbers are ${a}, so this is a double.`, `Double ${a} is <b>${2 * a}</b>.`], 'Learn your doubles by heart: they are the base for near doubles.');
  return P(`<b>${x} + ${y}</b> = ?`, num(x + y), [
    `${a} and ${a + 1} are next-door numbers, so this is a <b>near double</b>.`,
    `Double the smaller one: ${a} + ${a} = ${2 * a}.`,
    `Add 1 more: ${2 * a} + 1 = <b>${2 * a + 1}</b>.`,
  ], 'Near doubles: double the smaller number, then add 1. 6 + 7 is double 6 plus 1.',
  { diagnose: (u) => (u.v === 2 * a ? 'That is the double. A near double needs 1 more.' : u.v === 2 * a + 2 ? 'You doubled the bigger number. Then you need to take 1 away, not add.' : null) });
};

const bridge10 = () => {
  const a = ri(6, 9), b = ri(11 - a, 9), need = 10 - a, rest = b - need;
  return P(`<b>${a} + ${b}</b> = ?`, num(a + b), [
    `${a} needs ${need} more to make 10. Split ${b} into ${need} and ${rest}.`,
    `${a} + ${need} = 10.`,
    `10 + ${rest} = <b>${a + b}</b>.`,
    numberLine(a - 1, a + b + 1, [{ v: a, label: `${a}` }, { v: 10, label: '10' }, { v: a + b, label: `${a + b}`, hi: true }], [{ from: a, to: 10, label: `+${need}` }, { from: 10, to: a + b, label: `+${rest}` }]),
  ], 'Make 10 first: split the second number so the first one reaches 10, then add what is left.');
};

const compensate = () => {
  const k = pick([9, 9, 19, 29, 99, 99, 199]), plus = rand() < 0.55, big = k >= 99;
  const a = plus ? ri(big ? 120 : 20, big ? 800 : 90) : ri(big ? k + 40 : k + 12, big ? 999 : 99), r = k + 1;
  const ans = plus ? a + k : a - k;
  const steps = plus
    ? [`${k} is ${r} − 1, and ${r} is easy to add.`, `${fmt(a)} + ${r} = ${fmt(a + r)}.`, `You added 1 too many, so take 1 away: ${fmt(a + r)} − 1 = <b>${fmt(ans)}</b>.`]
    : [`${k} is ${r} − 1, and ${r} is easy to take away.`, `${fmt(a)} − ${r} = ${fmt(a - r)}.`, `You took away 1 too many, so give 1 back: ${fmt(a - r)} + 1 = <b>${fmt(ans)}</b>.`];
  return P(`<b>${fmt(a)} ${plus ? '+' : '−'} ${k}</b> = ?`, num(ans), steps,
    'Adding 9 or 99? Add 10 or 100, then take 1 away. Subtracting 9 or 99? Subtract 10 or 100, then give 1 back.',
    { diagnose: (u) => (u.v === ans + 2 || u.v === ans - 2 ? 'You adjusted the wrong way. Added 1 too many: take 1 away. Took away 1 too many: add 1 back.' : u.v === (plus ? a + r : a - r) ? `You used ${r} but forgot to adjust by 1 at the end.` : null) });
};

const times11 = () => {
  const n = ri(12, 99), [d1, d2] = digits(n), s = d1 + d2, ans = n * 11;
  const steps = [`Split the digits of ${n}: ${d1} _ ${d2}.`];
  if (s < 10) steps.push(`Add them and put the sum in the middle: ${d1} + ${d2} = ${s}.`, `${n} × 11 = <b>${ans}</b>.`);
  else steps.push(`Add them: ${d1} + ${d2} = ${s}. That is 10 or more, so write ${s % 10} in the middle and carry 1 to the front digit: ${d1} + 1 = ${d1 + 1}.`, `${n} × 11 = <b>${fmt(ans)}</b>.`);
  steps.push(`Check: ${n} × 10 + ${n} = ${n * 10} + ${n} = ${fmt(ans)}.`);
  return P(`<b>${n} × 11</b> = ?`, num(ans), steps, 'For a 2-digit number × 11, split the digits and put their sum in the middle. Carry 1 if the sum is 10 or more.',
    { diagnose: (u) => (s >= 10 && u.v === d1 * 1000 + s * 10 + d2 ? 'The middle sum was 10 or more, so carry the 1 to the front digit instead of writing both digits.' : s >= 10 && u.v === d1 * 100 + (s % 10) * 10 + d2 ? 'Right middle digit, but the 1 still needs carrying to the front digit.' : null) });
};

const times5and25 = () => {
  const k = pick([5, 5, 25, 25, 50]);
  if (k === 5) { const n = ri(13, 98), ans = n * 5; return P(`<b>${n} × 5</b> = ?`, num(ans), [`× 5 is the same as × 10, then halve.`, `${n} × 10 = ${n * 10}.`, `Half of ${n * 10} is <b>${ans}</b>.`], 'To multiply by 5, multiply by 10 and halve the answer.', { diagnose: (u) => (u.v === n * 10 ? 'That is × 10. Now halve it to get × 5.' : null) }); }
  const div = k === 25 ? 4 : 2, n = ri(3, 30) * div, ans = n * k;
  return P(`<b>${n} × ${k}</b> = ?`, num(ans), [`× ${k} is the same as × 100, then ÷ ${div}.`, `${n} × 100 = ${fmt(n * 100)}.`, `${fmt(n * 100)} ÷ ${div} = <b>${fmt(ans)}</b>.`],
    `To multiply by ${k}, multiply by 100 and divide by ${div}. Four 25s make 100, and two 50s make 100.`, { diagnose: (u) => (u.v === n * 100 ? `That is × 100. Now divide by ${div}.` : null) });
};

const squares5 = () => {
  const d = ri(1, 9), n = d * 10 + 5, ans = n * n;
  return P(`<b>${n} × ${n}</b> = ?`, num(ans), [
    `${n} ends in 5. Take the tens digit, ${d}, and multiply it by the next number up: ${d} × ${d + 1} = ${d * (d + 1)}.`,
    `Write 25 after it: <b>${fmt(ans)}</b>.`,
    `Check: ${n} × ${n} = ${n} × ${n - 5} + ${n} × 5 = ${fmt(n * (n - 5))} + ${n * 5} = ${fmt(ans)}.`,
  ], 'To square a number ending in 5: tens digit × the next number, then write 25 after it. 35 × 35 → 3 × 4 = 12 → 1,225.',
  { diagnose: (u) => (u.v === d * d * 100 + 25 ? `Multiply ${d} by the next number, ${d + 1}, not by itself.` : null) });
};

const RULES = {
  2: ['the last digit is even (0, 2, 4, 6 or 8)', (n) => [`The last digit is ${n % 10}.`]],
  3: ['the digits add up to a multiple of 3', (n) => [`Add the digits: ${digits(n).join(' + ')} = ${digits(n).reduce((a, b) => a + b, 0)}.`]],
  4: ['the last two digits make a multiple of 4', (n) => [`The last two digits make ${n % 100}.`]],
  5: ['the last digit is 0 or 5', (n) => [`The last digit is ${n % 10}.`]],
  6: ['it divides by both 2 and 3', (n) => [`Last digit ${n % 10}: ${n % 2 ? 'odd, so not divisible by 2' : 'even, so divisible by 2'}.`, `Digit sum ${digits(n).reduce((a, b) => a + b, 0)}: ${n % 3 ? 'not a multiple of 3' : 'a multiple of 3'}.`]],
  9: ['the digits add up to a multiple of 9', (n) => [`Add the digits: ${digits(n).join(' + ')} = ${digits(n).reduce((a, b) => a + b, 0)}.`]],
  10: ['the last digit is 0', (n) => [`The last digit is ${n % 10}.`]],
};
const divisibility = () => {
  const k = pick([2, 3, 4, 5, 6, 9, 10, 3, 9, 4]), yes = rand() < 0.5;
  let n; do { n = k * ri(Math.ceil(120 / k), Math.floor(9999 / k)) + (yes ? 0 : ri(1, k - 1)); } while (n > 9999 || (!yes && n % k === 0));
  const [rule, how] = RULES[k];
  return P(`Is <b>${fmt(n)}</b> divisible by <b>${k}</b>?`, yesNo(yes), [`A number is divisible by ${k} when ${rule}.`, ...how(n), yes ? `So yes: ${fmt(n)} ÷ ${k} = ${fmt(n / k)} exactly.` : `So no: ${fmt(n)} ÷ ${k} leaves a remainder of ${n % k}.`],
    'Divisibility rules: 2 → even last digit; 3 and 9 → add the digits; 4 → last two digits; 5 → ends in 0 or 5; 6 → passes 2 and 3; 10 → ends in 0.');
};

// ---------------------------------------------------------------- problem solving
const workBackwards = () => {
  const x = ri(3, 20), a = ri(2, 6), b = ri(2, 15), three = rand() < 0.4;
  const plus = rand() < 0.6 || x * a - b < 2;
  let v = x * a, words = `multiply it by <b>${a}</b>`;
  v = plus ? v + b : v - b; words += ` and then ${plus ? 'add' : 'take away'} <b>${b}</b>`;
  let c = 1;
  if (three) { c = pick([2, 3, 4]); v *= c; words += `, then multiply by <b>${c}</b>`; }
  const end = v;
  const steps = ['Work backwards: start at the answer and undo each step in reverse order.'];
  let cur = end;
  if (three) { steps.push(`Undo × ${c}: ${end} ÷ ${c} = ${end / c}.`); cur = end / c; }
  steps.push(`Undo ${plus ? '+' : '−'} ${b}: ${cur} ${plus ? '−' : '+'} ${b} = ${plus ? cur - b : cur + b}.`); cur = plus ? cur - b : cur + b;
  steps.push(`Undo × ${a}: ${cur} ÷ ${a} = <b>${x}</b>.`, `Check: start with ${x} and follow the steps forward to get ${end}. ✔`);
  return P(`${name()} thinks of a number, ${words}. The answer is <b>${end}</b>. What was the number?`, num(x), steps,
    'Work backwards: begin with the answer, undo the last step first, and use the opposite operation each time.',
    { diagnose: (u) => (u.v === (plus ? end / c + b : end / c - b) / a ? 'You undid a step with the same operation. Undo + with −, and × with ÷.' : null) });
};

const headsLegs = () => {
  const [A, B, la, lb, thing] = pick([['chickens', 'rabbits', 2, 4, 'legs'], ['bicycles', 'tricycles', 2, 3, 'wheels'], ['motorbikes', 'cars', 2, 4, 'wheels'], ['spiders', 'beetles', 8, 6, 'legs']]);
  const lo = Math.min(la, lb), hi = Math.max(la, lb), loName = la < lb ? A : B, hiName = la < lb ? B : A;
  const x = ri(3, 15), y = ri(3, 15), heads = x + y, legs = x * lo + y * hi, askHi = rand() < 0.6;
  const short = legs - heads * lo;
  const word = thing === 'legs' ? (A === 'chickens' || A === 'spiders' ? 'animals' : 'vehicles') : 'vehicles';
  return P(`There are some ${A} and ${B}: <b>${heads}</b> ${word} with <b>${legs}</b> ${thing} altogether. How many <b>${askHi ? hiName : loName}</b> are there?`, num(askHi ? y : x), [
    `Pretend all ${heads} are ${loName}: ${heads} × ${lo} = ${heads * lo} ${thing}.`,
    `That is ${legs} − ${heads * lo} = ${short} ${thing} too few.`,
    `Each of the ${hiName} has ${hi - lo} more ${thing} than one of the ${loName}, so there are ${short} ÷ ${hi - lo} = ${y} ${hiName}.`,
    `${askHi ? `So <b>${y}</b> ${hiName}` : `So ${heads} − ${y} = <b>${x}</b> ${loName}`}. Check: ${x} × ${lo} + ${y} × ${hi} = ${legs}. ✔`,
  ], 'Heads and legs: suppose every one is the kind with fewer legs, see how many legs are missing, then share them out by the difference.',
  { diagnose: (u) => (u.v === (askHi ? x : y) ? `That is the number of ${askHi ? loName : hiName}. The question asks for ${askHi ? hiName : loName}.` : null) });
};

const ages = () => {
  const [p1, p2] = twoNames();
  if (rand() < 0.5) {
    const k = ri(2, 5), b = ri(3, 12), a = k * b, n = ri(2, 9);
    return P(`${p1} is <b>${k} times</b> as old as ${p2}. Their ages add up to <b>${a + b}</b>. How old will ${p1} be in <b>${n}</b> years?`, num(a + n), [
      barModel([{ label: p2, units: 1 }, { label: p1, units: k }], `${a + b}`),
      `${p2} is 1 unit and ${p1} is ${k} units: ${k + 1} units = ${a + b}, so 1 unit = ${b}.`,
      `${p1} is ${k} × ${b} = ${a} now.`, `In ${n} years: ${a} + ${n} = <b>${a + n}</b>.`,
    ], 'Draw a bar model for the ages now, find one unit, then move forward in time.', { diagnose: (u) => (u.v === a ? `That is ${p1}'s age now. Add the ${n} years.` : null) });
  }
  const b = ri(4, 15), d = ri(2, 30), a = b + d, n = ri(2, 10), S = a + b + 2 * n;
  return P(`${p1} is <b>${d} years older</b> than ${p2}. In <b>${n}</b> years, their ages will add up to <b>${S}</b>. How old is ${p2} now?`, num(b), [
    `In ${n} years both are ${n} years older, so their ages now add up to ${S} − ${2 * n} = ${S - 2 * n}.`,
    `Take away the ${d}-year difference: ${S - 2 * n} − ${d} = ${S - 2 * n - d}. That is two equal ages.`,
    `${p2} is ${S - 2 * n - d} ÷ 2 = <b>${b}</b>.`,
  ], 'Both people age by the same amount, so the difference between their ages never changes.',
  { diagnose: (u) => (u.v === b + n ? 'That is the age in the future. The question asks for the age now.' : u.v === (S - d) / 2 ? `Remember that both people grow ${n} years older, so take away ${2 * n} first.` : null) });
};

const listing = () => {
  const t = ri(0, 2);
  if (t === 0) { const n = ri(4, 12), ans = (n * (n - 1)) / 2; return P(`<b>${n}</b> friends meet and each one shakes hands with every other friend once. How many handshakes are there?`, num(ans), [`Each of the ${n} friends shakes ${n - 1} hands: ${n} × ${n - 1} = ${n * (n - 1)}.`, `That counts every handshake twice (once for each person), so halve it: <b>${ans}</b>.`], 'Handshakes: n × (n − 1) ÷ 2. Or list them: the first person shakes n − 1 hands, the next n − 2 new ones, and so on.', { diagnose: (u) => (u.v === n * (n - 1) ? 'Each handshake was counted twice. Halve your answer.' : null) }); }
  if (t === 1) { const a = ri(2, 6), b = ri(2, 5), c = rand() < 0.5 ? ri(2, 4) : 0, ans = a * b * (c || 1); return P(`${name()} has <b>${a}</b> T-shirts and <b>${b}</b> pairs of shorts${c ? ` and <b>${c}</b> caps` : ''}. How many different outfits can be made with one of each?`, num(ans), [`Each T-shirt can go with each pair of shorts: ${a} × ${b} = ${a * b}.`, ...(c ? [`Each of those can go with each cap: ${a * b} × ${c} = <b>${ans}</b>.`] : [`So there are <b>${ans}</b> outfits.`])], 'When you choose one from each group, multiply the number of choices in the groups.', { diagnose: (u) => (u.v === a + b + c ? 'Adding counts the items. To count combinations, multiply.' : null) }); }
  const ds = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, ri(3, 5)).sort(), k = ds.length, ans = k * (k - 1);
  return P(`Using the digits <b>${ds.join(', ')}</b>, how many different 2-digit numbers can you make if a digit cannot be used twice?`, num(ans), [`There are ${k} choices for the tens digit.`, `Then ${k - 1} digits are left for the ones digit.`, `${k} × ${k - 1} = <b>${ans}</b> numbers.`], 'Count the choices for each place, then multiply.', { diagnose: (u) => (u.v === k * k ? 'That allows a digit to be used twice, like 33. Here each digit can only be used once.' : null) });
};

const patterns = () => {
  if (rand() < 0.5) {
    const [shape, first, add] = pick([['squares', 4, 3], ['triangles', 3, 2], ['hexagons', 6, 5]]), N = ri(8, 40), ans = first + add * (N - 1);
    return P(`Matchsticks make a row of ${shape}. 1 needs <b>${first}</b> sticks, 2 need <b>${first + add}</b>, 3 need <b>${first + 2 * add}</b>. How many sticks are needed for <b>${N}</b> ${shape}?`, num(ans), [
      `Each new shape adds ${add} sticks.`, `The first one needs ${first}. The other ${N - 1} add ${add} each: ${N - 1} × ${add} = ${add * (N - 1)}.`, `${first} + ${add * (N - 1)} = <b>${ans}</b>.`,
    ], 'Find what is added each time. Then: first amount + (number − 1) × the amount added.', { diagnose: (u) => (u.v === first * N ? `Neighbouring ${shape} share a stick, so it is not ${first} new sticks each time.` : u.v === add * N ? `Each new one adds ${add}, but the first one needs ${first}.` : null) });
  }
  const a = ri(2, 15), d = ri(2, 9), N = ri(10, 50), ans = a + (N - 1) * d, seq = [0, 1, 2, 3].map((i) => a + i * d);
  return P(`The pattern goes <b>${seq.join(', ')}, …</b> What is the <b>${N}th</b> number?`, num(ans), [
    `It goes up by ${d} each time.`, `From the 1st to the ${N}th number there are ${N - 1} jumps of ${d}: ${N - 1} × ${d} = ${(N - 1) * d}.`, `${a} + ${(N - 1) * d} = <b>${ans}</b>.`,
  ], 'nth number = first number + (n − 1) × the jump. Count the jumps, not the numbers.', { diagnose: (u) => (u.v === a + N * d ? `There are only ${N - 1} jumps between the 1st and the ${N}th number.` : null) });
};

const consecutive = () => {
  const t = ri(0, 2);
  if (t === 0) { const m = ri(8, 60), S = 3 * m, ask = pick(['largest', 'smallest']); return P(`Three consecutive numbers add up to <b>${S}</b>. What is the <b>${ask}</b> number?`, num(ask === 'largest' ? m + 1 : m - 1), [`The middle number is the average: ${S} ÷ 3 = ${m}.`, `So the numbers are ${m - 1}, ${m} and ${m + 1}.`, `The ${ask} is <b>${ask === 'largest' ? m + 1 : m - 1}</b>.`], 'For consecutive numbers, the middle one is the sum divided by how many numbers there are.', { diagnose: (u) => (u.v === m ? 'That is the middle number.' : null) }); }
  if (t === 1) { const s = ri(5, 40) * 2, S = 2 * s + 2; return P(`Two consecutive <b>even</b> numbers add up to <b>${S}</b>. What is the smaller one?`, num(s), [`Consecutive even numbers are 2 apart.`, `Take away the 2: ${S} − 2 = ${S - 2}, which is two equal numbers.`, `${S - 2} ÷ 2 = <b>${s}</b>. Check: ${s} + ${s + 2} = ${S}.`], 'Take away the difference first, then halve.', { diagnose: (u) => (u.v === S / 2 ? 'That is halfway between them. The two numbers are 2 apart.' : null) }); }
  const N = pick([10, 20, 30, 40, 50, 60, 80, 100]), ans = (N * (N + 1)) / 2;
  return P(`What is <b>1 + 2 + 3 + … + ${N}</b>?`, num(ans), [`Pair the first and last numbers: 1 + ${N} = ${N + 1}, 2 + ${N - 1} = ${N + 1}, and so on.`, `There are ${N / 2} pairs, each making ${N + 1}.`, `${N / 2} × ${N + 1} = <b>${fmt(ans)}</b>.`], 'Pair numbers from both ends so every pair has the same total, then multiply.', { diagnose: (u) => (u.v === N * (N + 1) ? 'Each number was counted twice. Halve it, or count pairs.' : null) });
};

const motion = () => {
  const u = R().key === 'us' ? 'mi' : 'km', sp = `${u}/h`;
  if (rand() < 0.5) {
    const a = ri(3, 9) * 10, b = ri(3, 9) * 10, t = ri(1, 5), D = (a + b) * t;
    return P(`Two towns are <b>${D} ${u}</b> apart. A car leaves each town at the same time and they drive towards each other at <b>${a} ${sp}</b> and <b>${b} ${sp}</b>. After how many hours do they meet?`, num(t, { unit: 'h' }), [
      `Every hour the gap closes by ${a} + ${b} = ${a + b} ${u}.`, `${D} ÷ ${a + b} = <b>${t}</b> hours.`,
    ], 'Moving towards each other: add the speeds to find how fast the gap closes.', { diagnose: (u2) => (u2.v === D / Math.abs(a - b) ? 'They move towards each other, so add the speeds.' : null) });
  }
  const v1 = ri(2, 6) * 5, h = ri(1, 3), t = ri(1, 4), gap = v1 * h, v2 = v1 + gap / t;
  if (!Number.isInteger(v2)) return motion();
  return P(`A cyclist sets off at <b>${v1} ${sp}</b>. <b>${h}</b> hour${h > 1 ? 's' : ''} later a car follows the same road at <b>${v2} ${sp}</b>. How many hours after it starts does the car catch up?`, num(t, { unit: 'h' }), [
    `Head start: ${v1} × ${h} = ${gap} ${u}.`, `The car gains ${v2} − ${v1} = ${v2 - v1} ${u} every hour.`, `${gap} ÷ ${v2 - v1} = <b>${t}</b> hours.`,
  ], 'Catching up: find the head start, then divide by the difference in speeds.', { diagnose: (u2) => (u2.v === t + h ? 'That counts from when the cyclist left. The question counts from when the car starts.' : null) });
};

export default [
  { id: 'mental-math', name: 'Mental maths strategies', icon: '🧠', strand: 'Mental Maths & Problem Solving', grades: [1, 6],
    keywords: 'mental math tricks techniques shortcuts vedic speed near doubles compensation divisibility',
    levels: [{ name: 'Doubles and near doubles', gen: nearDoubles }, { name: 'Make 10 to add', gen: bridge10 }, { name: 'Add and subtract 9, 19, 99', gen: compensate },
      { name: 'Multiply by 11', gen: times11 }, { name: 'Multiply by 5, 25 and 50', gen: times5and25 }, { name: 'Squares ending in 5', gen: squares5 }, { name: 'Divisibility rules', gen: divisibility }] },
  { id: 'problem-solving', name: 'Problem solving challenges', icon: '🏆', strand: 'Mental Maths & Problem Solving', grades: [3, 6],
    keywords: 'olympiad competition challenge puzzles heuristics non-routine word problems',
    levels: [{ name: 'Work backwards', gen: workBackwards }, { name: 'Heads and legs', gen: headsLegs }, { name: 'Age problems', gen: ages },
      { name: 'Handshakes and listing', gen: listing }, { name: 'Patterns and the nth term', gen: patterns }, { name: 'Consecutive numbers', gen: consecutive }, { name: 'Meeting and catching up', gen: motion }] },
];
