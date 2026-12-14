// Data, algebra and word problems.
import { ri, rand, pick, fr, fmt, P, num, R, name, twoNames, item, loc } from './util.js';
import { barChart, barModel } from './visuals.js';

const graph = (kind) => () => {
  const sets = [['Favourite fruit', ['Apple', 'Mango', 'Grape', 'Pear', 'Kiwi']], ['Pets owned', ['Dog', 'Cat', 'Fish', 'Bird', 'Rabbit']], ['Books read', ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']], ['Favourite sport', ['Soccer', 'Swim', 'Tennis', 'Chess', 'Run']]];
  const [title, labels] = pick(sets), step = kind === 1 ? 1 : pick(kind === 2 ? [2, 5] : [5, 10, 20]);
  let vals; do vals = labels.map(() => ri(1, kind === 1 ? 9 : 8) * step); while (new Set(vals).size < 4);
  const viz = `<div class="viz-title">${loc(title)}</div>` + barChart(labels, vals, step);
  const i = ri(0, 4); let j; do j = ri(0, 4); while (j === i || vals[j] === vals[i]);
  const tip = 'Read the top of each bar across to the scale on the left. Check what each step on the scale is worth before you read.';
  const m = kind === 1 ? ri(0, 1) : ri(0, 3);
  const scale = step > 1 ? [`Each line on the scale is worth ${step}.`] : [];
  if (m === 0) return P(`How many for <b>${labels[i]}</b>?`, num(vals[i]), [...scale, `Find the bar for ${labels[i]} and read across from its top to the scale.`, `It shows <b>${vals[i]}</b>.`], tip, { visual: viz });
  if (m === 1) { const hi = Math.max(vals[i], vals[j]), lo = Math.min(vals[i], vals[j]); return P(`How many <b>more</b> for ${vals[i] > vals[j] ? labels[i] : labels[j]} than for ${vals[i] > vals[j] ? labels[j] : labels[i]}?`, num(hi - lo), [...scale, `Read both bars: ${hi} and ${lo}.`, `"How many more" means subtract: ${hi} − ${lo} = <b>${hi - lo}</b>.`], tip, { visual: viz, diagnose: (u) => (u.v === hi + lo ? '"How many more" asks for the difference, so subtract.' : u.v === hi ? 'That is the bigger bar. Subtract the smaller bar to find how many more.' : null) }); }
  if (m === 2) return P(`How many for <b>${labels[i]}</b> and <b>${labels[j]}</b> altogether?`, num(vals[i] + vals[j]), [...scale, `Read both bars: ${vals[i]} and ${vals[j]}.`, `Altogether means add: ${vals[i]} + ${vals[j]} = <b>${vals[i] + vals[j]}</b>.`], tip, { visual: viz });
  const total = vals.reduce((a, b) => a + b, 0);
  return P('What is the <b>total</b> of all the bars?', num(total), [...scale, `Read every bar: ${vals.join(', ')}.`, `Add them: ${vals.join(' + ')} = <b>${total}</b>.`], tip, { visual: viz });
};

const equations = (kind) => () => {
  const v = pick(['x', 'n', 'y', 'a']);
  const tip = 'Keep the equation balanced: whatever you do to one side, do to the other. Undo + with −, and undo × with ÷. Always check by putting your answer back in.';
  let q, x, steps;
  if (kind === 1) { x = ri(2, 30); const a = ri(2, 30); if (rand() < 0.5) { q = `${v} + ${a} = ${x + a}`; steps = [`Undo the + ${a} by subtracting ${a} from both sides.`, `${v} = ${x + a} − ${a} = <b>${x}</b>`]; } else { x = a + ri(1, 30); q = `${v} − ${a} = ${x - a}`; steps = [`Undo the − ${a} by adding ${a} to both sides.`, `${v} = ${x - a} + ${a} = <b>${x}</b>`]; } }
  else if (kind === 2) { x = ri(2, 12); const a = ri(2, 12); if (rand() < 0.5) { q = `${a}${v} = ${a * x}`; steps = [`${a}${v} means ${a} × ${v}. Undo it by dividing both sides by ${a}.`, `${v} = ${a * x} ÷ ${a} = <b>${x}</b>`]; } else { x = a * ri(2, 12); q = `${fr(v, a)} = ${x / a}`; steps = [`${v} is divided by ${a}. Undo it by multiplying both sides by ${a}.`, `${v} = ${x / a} × ${a} = <b>${x}</b>`]; } }
  else if (kind === 3) { x = ri(2, 12); const a = ri(2, 9), b = ri(1, 20), plus = rand() < 0.5 || a * x - b < 1; q = `${a}${v} ${plus ? '+' : '−'} ${b} = ${plus ? a * x + b : a * x - b}`; steps = [`First undo the ${plus ? '+' : '−'} ${b}: ${a}${v} = ${plus ? a * x + b : a * x - b} ${plus ? '−' : '+'} ${b} = ${a * x}.`, `Then undo the × ${a}: ${v} = ${a * x} ÷ ${a} = <b>${x}</b>.`]; }
  else { const a = ri(2, 9), b = ri(1, 12); x = ri(2, 15); if (rand() < 0.5) { q = `${a}(${v} + ${b}) = ${a * (x + b)}`; steps = [`Divide both sides by ${a}: ${v} + ${b} = ${x + b}.`, `Subtract ${b}: ${v} = <b>${x}</b>.`]; } else { x = a * ri(2, 12); q = `${fr(v, a)} + ${b} = ${x / a + b}`; steps = [`Subtract ${b} from both sides: ${fr(v, a)} = ${x / a}.`, `Multiply both sides by ${a}: ${v} = <b>${x}</b>.`]; } }
  steps.push('Check by putting the value back into the equation.');
  return P(`Solve for ${v}:<br><b>${q}</b>`, num(x, { prefix: `${v} =` }), steps, tip);
};

const wp = (kind) => () => {
  const [n1, n2] = twoNames(), it = item(), c = R().cur;
  const add = 'Look for what the question is asking. "Altogether" and "in total" mean add. "Left", "fewer" and "how many more" mean subtract.';
  const multi = 'For problems with more than one step, write down what you know, decide what to find first, and label each answer.';
  if (kind === 1) {
    const hi = pick([20, 100]), a = ri(3, hi - 3), b = ri(2, hi - a), m = ri(0, 2);
    if (m === 0) return P(`${n1} has <b>${a}</b> ${it}. ${n2} gives ${n1} <b>${b}</b> more. How many ${it} does ${n1} have now?`, num(a + b), [`${n1} starts with ${a} and gets ${b} more, so add.`, `${a} + ${b} = <b>${a + b}</b>`], add, { diagnose: (u) => (u.v === Math.abs(a - b) ? '"More" were given, so the amount grows. Add.' : null) });
    if (m === 1) return P(`${n1} had <b>${a + b}</b> ${it} and gave <b>${b}</b> to ${n2}. How many ${it} does ${n1} have left?`, num(a), [`Some are given away, so subtract.`, `${a + b} − ${b} = <b>${a}</b>`], add, { diagnose: (u) => (u.v === a + b + b ? 'Giving away makes the amount smaller. Subtract.' : null) });
    return P(`${n1} has <b>${a + b}</b> ${it}. ${n2} has <b>${a}</b>. How many more ${it} does ${n1} have than ${n2}?`, num(b), ['"How many more" compares two amounts, so find the difference.', `${a + b} − ${a} = <b>${b}</b>`], add, { diagnose: (u) => (u.v === a + b + a ? '"How many more" asks for the difference between the amounts, so subtract.' : null) });
  }
  if (kind === 2) {
    const g = ri(3, 9), e = ri(3, 12), m = ri(0, 2);
    const tip = 'Equal groups: groups × number in each group = total. To find a missing group size or number of groups, divide.';
    if (m === 0) return P(`There are <b>${g}</b> boxes with <b>${e}</b> ${it} in each box. How many ${it} are there in all?`, num(g * e), [`${g} equal groups of ${e} means multiply.`, `${g} × ${e} = <b>${g * e}</b>`], tip, { diagnose: (u) => (u.v === g + e ? 'There are equal groups, so multiply instead of adding the two numbers.' : null) });
    if (m === 1) return P(`${n1} shares <b>${g * e}</b> ${it} equally among <b>${g}</b> friends. How many does each friend get?`, num(e), [`Sharing equally means divide.`, `${g * e} ÷ ${g} = <b>${e}</b>`], tip);
    return P(`${n1} packs <b>${g * e}</b> ${it} into bags of <b>${e}</b>. How many bags does ${n1} need?`, num(g), [`Making equal groups of ${e} means divide.`, `${g * e} ÷ ${e} = <b>${g}</b> bags`], tip);
  }
  if (kind === 3) {
    const m = ri(0, 2);
    if (m === 0) { const a = ri(20, 80), b = ri(10, 60), d = ri(5, a + b - 5); return P(`A shop had <b>${a}</b> ${it}. It received <b>${b}</b> more, then sold <b>${d}</b>. How many ${it} are left?`, num(a + b - d), [`First find how many after the delivery: ${a} + ${b} = ${a + b}.`, `Then take away the ones sold: ${a + b} − ${d} = <b>${a + b - d}</b>.`], multi, { diagnose: (u) => (u.v === a + b ? 'That is the number before any were sold. There is one more step.' : null) }); }
    if (m === 1) { const g = ri(3, 8), e = ri(4, 12), x = ri(3, 20); return P(`${n1} buys <b>${g}</b> packs of ${it} with <b>${e}</b> in each pack. ${n1} already had <b>${x}</b>. How many ${it} does ${n1} have now?`, num(g * e + x), [`First find how many in the packs: ${g} × ${e} = ${g * e}.`, `Then add the ones ${n1} already had: ${g * e} + ${x} = <b>${g * e + x}</b>.`], multi, { diagnose: (u) => (u.v === g * e ? 'That is how many are in the packs. Remember to add the ones already there.' : u.v === g + e + x ? 'The packs are equal groups, so multiply first, then add.' : null) }); }
    const price = ri(2, 9) * (c === '₹' ? 10 : 1), n = ri(3, 8), pay = Math.ceil((price * n + 1) / (c === '₹' ? 100 : 10)) * (c === '₹' ? 100 : 10);
    return P(`${n1} buys <b>${n}</b> tickets at <b>${c}${price}</b> each and pays with <b>${c}${pay}</b>. How much change does ${n1} get?`, num(pay - price * n, { prefix: c }), [`Total cost: ${n} × ${c}${price} = ${c}${price * n}.`, `Change: ${c}${pay} − ${c}${price * n} = <b>${c}${pay - price * n}</b>.`], multi, { diagnose: (u) => (u.v === price * n ? 'That is the total cost. Now subtract it from the money paid to find the change.' : null) });
  }
  if (kind === 4) {
    const m = ri(0, 2);
    const tip = 'Draw a bar model: one bar for each person, cut into equal units. Find the value of one unit, then answer the question.';
    if (m === 0) { const k = ri(2, 5), u = ri(4, 25); return P(`${n1} has <b>${k} times</b> as many ${it} as ${n2}. Together they have <b>${(k + 1) * u}</b>. How many ${it} does ${n1} have?`, num(k * u), [barModel([{ label: n2, units: 1 }, { label: n1, units: k }], `${(k + 1) * u}`), `${n2} is 1 unit and ${n1} is ${k} units. That is ${k + 1} units altogether.`, `1 unit = ${(k + 1) * u} ÷ ${k + 1} = ${u}.`, `${n1} has ${k} units: ${k} × ${u} = <b>${k * u}</b>.`], tip, { diagnose: (x) => (x.v === u ? `That is ${n2}'s amount (1 unit). ${n1} has ${k} units.` : x.v === ((k + 1) * u) / k ? `Together they make ${k + 1} units, not ${k}.` : null) }); }
    if (m === 1) { const d = ri(4, 30), sm = ri(5, 40); return P(`${n1} and ${n2} have <b>${2 * sm + d}</b> ${it} altogether. ${n1} has <b>${d} more</b> than ${n2}. How many does ${n2} have?`, num(sm), [barModel([{ label: n1, units: 1, extra: d }, { label: n2, units: 1 }], `${2 * sm + d}`), `Take away the extra ${d} so both have the same: ${2 * sm + d} − ${d} = ${2 * sm}.`, `That is 2 equal units, so 1 unit = ${2 * sm} ÷ 2 = <b>${sm}</b>.`, `${n2} has ${sm} and ${n1} has ${sm + d}.`], tip, { diagnose: (x) => (x.v === sm + d ? `That is how many ${n1} has. The question asks about ${n2}.` : x.v === (2 * sm + d) / 2 ? 'Take away the extra amount before you halve.' : null) }); }
    const k = ri(2, 6), u = ri(4, 20), diff = (k - 1) * u;
    return P(`${n1} has <b>${k} times</b> as many ${it} as ${n2}. ${n1} has <b>${diff} more</b> than ${n2}. How many ${it} does ${n2} have?`, num(u), [barModel([{ label: n1, units: k }, { label: n2, units: 1 }]), `${n1} has ${k} units and ${n2} has 1 unit, so the difference is ${k - 1} ${k - 1 === 1 ? 'unit' : 'units'}.`, `${k - 1} ${k - 1 === 1 ? 'unit' : 'units'} = ${diff}, so 1 unit = ${diff} ÷ ${k - 1} = <b>${u}</b>.`, `${n2} has ${u} and ${n1} has ${k * u}.`], tip, { diagnose: (x) => (x.v === k * u ? `That is ${n1}'s amount. ${n2} is 1 unit.` : x.v === diff / k ? `The difference is ${k - 1} units, not ${k}.` : null) });
  }
  const m = ri(0, 2);
  const tip = 'For "before and after" and "fraction of the remainder" problems, draw the bar model and work step by step. Label what each part stands for.';
  if (m === 0) { const d1 = pick([3, 4, 5]), d2 = pick([2, 3, 4]), k = ri(1, 6) * (c === '₹' ? 10 : 1), T = d1 * d2 * k, spent1 = T / d1, rem = T - spent1, spent2 = rem / d2; return P(`${n1} had <b>${c}${T}</b>. ${n1} spent ${fr(1, d1)} of it on a book and ${fr(1, d2)} of the <b>remainder</b> on lunch. How much money is left?`, num(rem - spent2, { prefix: c }), [`Book: ${fr(1, d1)} of ${T} = ${spent1}. Remainder: ${T} − ${spent1} = ${rem}.`, `Lunch: ${fr(1, d2)} of the remainder ${rem} = ${spent2}.`, `Left: ${rem} − ${spent2} = <b>${c}${rem - spent2}</b>.`], tip, { diagnose: (x) => (x.v === T - spent1 - T / d2 ? 'The second fraction is of the remainder, not of the starting amount.' : null) }); }
  if (m === 1) { const k = ri(2, 4), x = ri(6, 20), g = ri(2, x - 2), a0 = k * x + g, b0 = x - g; return P(`${n1} and ${n2} had ${it}. After ${n1} gave <b>${g}</b> to ${n2}, ${n1} had <b>${k * x}</b> and that was <b>${k} times</b> as many as ${n2}. How many did ${n2} have at first?`, num(b0), [`After the gift, ${n2} had ${k * x} ÷ ${k} = ${x}.`, `${n2} received ${g}, so before that ${n2} had ${x} − ${g} = <b>${b0}</b>.`, `(${n1} had ${a0} at first.)`], tip, { diagnose: (u) => (u.v === x ? `That is how many ${n2} had after getting ${g} more. Work back to the start.` : null) }); }
  const unit = ri(3, 12), a = ri(2, 5), b = a + ri(1, 3);
  return P(`The ratio of ${n1}'s ${it} to ${n2}'s ${it} is <b>${a} : ${b}</b>. ${n2} has <b>${(b - a) * unit}</b> more than ${n1}. How many do they have altogether?`, num((a + b) * unit), [barModel([{ label: n1, units: a }, { label: n2, units: b }]), `${n2} has ${b} − ${a} = ${b - a} more ${b - a === 1 ? 'unit' : 'units'} than ${n1}.`, b - a === 1 ? `That 1 unit is the difference, so 1 unit = ${unit}.` : `${b - a} units = ${(b - a) * unit}, so 1 unit = ${(b - a) * unit} ÷ ${b - a} = ${unit}.`, `Altogether there are ${a + b} units: ${a + b} × ${unit} = <b>${(a + b) * unit}</b>.`], tip);
};

export default [
  { id: 'bar-graphs', name: 'Reading bar graphs', icon: '📶', strand: 'Data & Algebra', grades: [1, 4],
    levels: [{ name: 'Count by ones', gen: graph(1) }, { name: 'Scales of 2 and 5', gen: graph(2) }, { name: 'Bigger scales', gen: graph(3) }] },
  { id: 'equations', name: 'Solving equations', icon: '🔑', strand: 'Data & Algebra', grades: [5, 6],
    levels: [{ name: 'One step: add and subtract', gen: equations(1) }, { name: 'One step: multiply and divide', gen: equations(2) }, { name: 'Two steps', gen: equations(3) }, { name: 'Brackets and fractions', gen: equations(4) }] },
  { id: 'word-problems', name: 'Word problems', icon: '📖', strand: 'Word Problems', grades: [1, 6],
    levels: [{ name: 'Add or subtract', gen: wp(1) }, { name: 'Multiply or divide', gen: wp(2) }, { name: 'Two steps', gen: wp(3) }, { name: 'Bar model problems', gen: wp(4) }, { name: 'Challenge problems', gen: wp(5) }] },
];
