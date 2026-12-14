// Skills added to cover the FCPS (Virginia SOL) year-at-a-glance: counting, calendar, coins,
// geometry words, input/output tables, probability, data statistics, coordinates and exponents.
import { ri, pick, shuffle, fmt, fr, P, num, mc, fracAns, R, name, money } from './util.js';

const LINE = '#1f2544', FILL = '#7c5cff', SOFT = '#ede8ff';
const svg = (w, h, body) => `<svg class="viz" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-hidden="true">${body}</svg>`;
const txt = (x, y, t, size = 14, anchor = 'middle', fill = LINE) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${fill}">${t}</text>`;
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
const choice = (options, correct) => ({ type: 'choice', options, correct });
// Four options in a fixed, meaningful order: the right one plus three others.
const ordered = (all, right) => {
  const others = shuffle(all.filter((o) => o !== right)).slice(0, 3);
  const opts = all.filter((o) => o === right || others.includes(o));
  return choice(opts, opts.indexOf(right));
};

// ---------------------------------------------------------------- counting
const OBJ = ['🍎', '⭐', '🐞', '🚗', '🎈', '🐟', '🌼', '🧁'];
const objects = (n, e) => {
  const rows = [];
  for (let i = 0; i < n; i += 10) {
    const k = Math.min(10, n - i), a = Math.min(5, k), b = k - a;
    rows.push(`<span>${e.repeat(a)}</span><span>${e.repeat(b) || '&nbsp;'}</span>`);
  }
  return `<div class="objs">${rows.join('')}</div>`;
};
const counting = (kind) => () => {
  if (kind === 'objects') {
    const n = ri(3, 20), e = pick(OBJ), fives = Math.floor(n / 5), rest = n % 5;
    return P(`How many ${e} are there?`, num(n), [
      fives ? `Each full group has 5. There ${fives === 1 ? 'is 1 group' : `are ${fives} groups`} of 5: ${Array.from({ length: fives }, (_, i) => 5 * (i + 1)).join(', ')}.` : 'Touch each one as you count.',
      rest && fives ? `Count on the ${rest} more: ${Array.from({ length: rest }, (_, i) => 5 * fives + i + 1).join(', ')}.` : '',
      `There are <b>${n}</b>.`].filter(Boolean), 'Count each object once. Counting the full groups of 5 first is quicker than counting by ones.', { visual: objects(n, e) });
  }
  if (kind === 'nextprev') {
    const n = ri(2, 30), m = ri(0, 2);
    if (m === 0) return P(`What number comes just <b>after</b> ${n}?`, num(n + 1), [`Count on one from ${n}.`, `${n}, <b>${n + 1}</b>`], 'Just after means one more. Just before means one less.', { diagnose: (u) => (u.v === n - 1 ? 'That number comes before. After means one more.' : null) });
    if (m === 1) return P(`What number comes just <b>before</b> ${n}?`, num(n - 1), [`Count back one from ${n}.`, `<b>${n - 1}</b>, ${n}`], 'Just after means one more. Just before means one less.', { diagnose: (u) => (u.v === n + 1 ? 'That number comes after. Before means one less.' : null) });
    return P(`What number goes in the middle?<br><b>${n - 1}, __, ${n + 1}</b>`, num(n), [`Count on from ${n - 1}: ${n - 1}, <b>${n}</b>, ${n + 1}.`], 'Say the numbers out loud in order to hear the missing one.');
  }
  if (kind === 'teens') {
    const o = ri(1, 9), n = 10 + o, m = ri(0, 2);
    const tip = 'Every teen number is one ten and some ones. 1 ten and 4 ones is 14.';
    if (m === 0) return P(`<b>1 ten and ${o} ones</b> make what number?`, num(n), [`1 ten is 10.`, `10 and ${o} more is <b>${n}</b>.`], tip, { diagnose: (u) => (u.v === 1 + o ? 'The 1 is a whole ten, worth 10, not 1.' : null) });
    if (m === 1) return P(`<b>${n} = 10 + ?</b>`, num(o), [`${n} is 1 ten and ${o} ones.`, `So ${n} = 10 + <b>${o}</b>.`], tip);
    return P(`How many <b>ones</b> are left after making a ten from ${n} counters?`, num(o), [`Put 10 counters in a ten frame.`, `${n} − 10 = <b>${o}</b> ones are left.`], tip);
  }
  if (kind === 'tens') {
    const m = ri(0, 2);
    const tip = 'Group in tens. The tens digit tells how many tens, and the ones digit tells how many ones are left over.';
    if (m === 0) { const t = ri(2, 11), o = ri(0, 9), n = t * 10 + o; return P(`<b>${t} tens and ${o} ones</b> make what number?`, num(n), [`${t} tens = ${t * 10}.`, `${t * 10} + ${o} = <b>${n}</b>.`], tip, { diagnose: (u) => (u.v === t + o ? 'Each ten is worth 10. Count the tens by tens: 10, 20, 30...' : null) }); }
    if (m === 1) { const n = ri(30, 119); return P(`What number comes just after <b>${n}</b>?`, num(n + 1), [`Count on one: ${n}, <b>${n + 1}</b>.`, (n + 1) % 10 === 0 ? 'When the ones reach 10, they make a new ten.' : ''].filter(Boolean), 'Just after means one more.'); }
    const n = ri(20, 99), t = Math.floor(n / 10);
    return P(`How many <b>tens</b> are in ${n}?`, num(t), [`${n} is ${t} tens and ${n % 10} ones.`, `So there are <b>${t}</b> tens.`], tip, { diagnose: (u) => (u.v === n % 10 ? 'That is the ones digit. The tens digit is the one on the left.' : null) });
  }
  if (kind === 'skip') {
    const step = pick([2, 5, 10, 25, 100]), back = step === 10 && Math.random() < 0.4;
    const max = step === 2 ? 50 : step === 100 ? 1000 : 200;
    const len = 4;
    let start = step * ri(0, Math.floor(max / step) - len);
    if (back) start = step * ri(len, Math.floor(max / step));
    const seq = Array.from({ length: len }, (_, i) => start + (back ? -1 : 1) * step * i), ans = start + (back ? -1 : 1) * step * len;
    return P(`Count ${back ? 'back ' : ''}by <b>${step}s</b>:<br><b>${seq.join(', ')}, ?</b>`, num(ans), [`Each number is ${step} ${back ? 'less' : 'more'} than the one before.`, `${seq[len - 1]} ${back ? '−' : '+'} ${step} = <b>${ans}</b>`], 'Find the jump between two numbers next to each other, then make the same jump again.');
  }
  const n = ri(1, 50), d = n % 10, even = n % 2 === 0;
  return P(`Is <b>${n}</b> even or odd?`, choice(['even', 'odd'], even ? 0 : 1), [`Look at the ones digit: <b>${d}</b>.`, `Even numbers end in 0, 2, 4, 6 or 8. Odd numbers end in 1, 3, 5, 7 or 9.`, `So ${n} is <b>${even ? 'even' : 'odd'}</b>${even ? `: ${n} things make ${n / 2} pairs with none left over.` : '.'}`], 'An even number of things can be put into pairs with none left over. Only the ones digit matters.');
};

// ---------------------------------------------------------------- calendar
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const near = (list, i, right) => mc(right, shuffle([-2, -1, 1, 2, 3].map((k) => list[(i + k + list.length * 2) % list.length]).filter((x) => x !== right)).slice(0, 3));
const calendar = (kind) => () => {
  if (kind === 'days') {
    if (Math.random() < 0.15) return P('How many days are in one week?', num(7), ['Sunday, Monday, Tuesday, Wednesday, Thursday, Friday, Saturday.', 'That is <b>7</b> days.'], 'Say the days of the week in order and count them on your fingers.');
    const i = ri(0, 6), after = Math.random() < 0.5, j = (i + (after ? 1 : 6)) % 7;
    return P(`What day comes just <b>${after ? 'after' : 'before'}</b> ${DAYS[i]}?`, near(DAYS, j, DAYS[j]), [`The days go in order: ${DAYS.join(', ')}, then back to Sunday.`, `The day just ${after ? 'after' : 'before'} ${DAYS[i]} is <b>${DAYS[j]}</b>.`], 'Say the days of the week in order. After Saturday comes Sunday again.');
  }
  if (kind === 'months') {
    if (Math.random() < 0.15) return P('How many months are in one year?', num(12), ['January to December.', 'That is <b>12</b> months.'], 'A year has 12 months and about 52 weeks.');
    const i = ri(0, 11), after = Math.random() < 0.5, j = (i + (after ? 1 : 11)) % 12;
    return P(`What month comes just <b>${after ? 'after' : 'before'}</b> ${MONTHS[i]}?`, near(MONTHS, j, MONTHS[j]), [`The months go in order: ${MONTHS.join(', ')}.`, `The month just ${after ? 'after' : 'before'} ${MONTHS[i]} is <b>${MONTHS[j]}</b>.`], 'Say the months in order. After December the next year starts with January.');
  }
  if (kind === 'ordinal') {
    if (Math.random() < 0.4) {
      const k = ri(0, 6);
      return P(`If the week starts on Sunday, what is the <b>${ORD[k]}</b> day of the week?`, near(DAYS, k, DAYS[k]), [`Count the days: ${DAYS.slice(0, k + 1).map((d, i) => `${ORD[i]} ${d}`).join(', ')}.`, `The ${ORD[k]} day is <b>${DAYS[k]}</b>.`], 'First, second, third... tell the position of something in order.');
    }
    const animals = shuffle(['🐶', '🐱', '🐭', '🐰', '🦊', '🐻', '🐼', '🐸', '🐵', '🐷']).slice(0, ri(5, 10)), k = ri(0, animals.length - 1);
    const opts = shuffle([animals[k], ...shuffle(animals.filter((_, i) => i !== k)).slice(0, 3)]);
    return P(`The animals are standing in line. Counting from the <b>left</b>, which animal is <b>${ORD[k]}</b>?`, choice(opts, opts.indexOf(animals[k])), [`Point and count from the left: ${animals.slice(0, k + 1).map((a, i) => `${ORD[i]} ${a}`).join(', ')}.`, `The ${ORD[k]} animal is <b>${animals[k]}</b>.`], 'Ordinal numbers tell position: first, second, third, fourth, fifth... Always check where you start counting from.', { visual: `<div class="objs line">${animals.join(' ')}</div>` });
  }
  const m = ri(0, 2);
  if (m === 0) { const i = ri(0, 6), k = ri(2, 6), j = (i + k) % 7; return P(`Today is <b>${DAYS[i]}</b>. What day will it be in <b>${k} days</b>?`, near(DAYS, j, DAYS[j]), [`Count on ${k} days from ${DAYS[i]}: ${Array.from({ length: k }, (_, x) => DAYS[(i + x + 1) % 7]).join(', ')}.`, `It will be <b>${DAYS[j]}</b>.`], 'Count on one day at a time. Do not count today.'); }
  if (m === 1) { const w = ri(2, 5); return P(`How many days are in <b>${w} weeks</b>?`, num(w * 7), [`Each week has 7 days.`, `${w} × 7 = <b>${w * 7}</b> days.`], 'One week is 7 days. Count by 7s: 7, 14, 21, 28, 35.'); }
  const d = ri(1, 20), w = 1;
  return P(`Today is the <b>${d}th</b> of the month. What date will it be in <b>1 week</b>?`, num(d + 7 * w), [`1 week is 7 days.`, `${d} + 7 = <b>${d + 7}</b>, so it will be the ${d + 7}th.`], 'A week later is 7 days later. On a calendar it is the date just below.');
};

// ---------------------------------------------------------------- coins
const coinSet = () => {
  const k = R().key;
  if (k === 'in') return { coins: [1, 2, 5, 10], notes: [10, 20, 50, 100], lab: (v) => `₹${v}`, show: (v) => `₹${v}`, ans: (v) => num(v, { prefix: '₹' }), cents: false, caps: [30, 60, 200, 500] };
  if (k === 'sg') return { coins: [5, 10, 20, 50, 100], notes: [200, 500], lab: (v) => (v < 100 ? `${v}¢` : `$${v / 100}`), show: (v) => (v < 100 ? `${v}¢` : `$${money(v)}`), ans: (v, big) => (big ? num(v / 100, { prefix: '$', answerText: money(v) }) : num(v, { unit: '¢' })), cents: true, caps: [95, 95, 200, 500] };
  return { coins: [1, 5, 10, 25], notes: [100], lab: (v) => (v < 100 ? `${v}¢` : `$${v / 100}`), show: (v) => (v < 100 ? `${v}¢` : `$${money(v)}`), ans: (v, big) => (big ? num(v / 100, { prefix: '$', answerText: money(v) }) : num(v, { unit: '¢' })), cents: true, caps: [100, 100, 200, 500] };
};
const COIN_NAMES = { 1: 'penny', 5: 'nickel', 10: 'dime', 25: 'quarter' };
const coinPic = (vals, cs) => {
  let x = 4, b = '';
  const maxCoin = Math.max(...cs.coins);
  for (const v of vals) {
    if (v.note) { b += `<rect x="${x}" y="10" width="78" height="40" rx="4" fill="#c9f2d4" stroke="${LINE}" stroke-width="2"/>${txt(x + 39, 36, cs.lab(v.v), 15)}`; x += 86; continue; }
    const r = 15 + 9 * Math.sqrt(v.v / maxCoin);
    b += `<circle cx="${x + r}" cy="30" r="${r}" fill="${v.v === 1 && R().key === 'us' ? '#e9b38a' : '#e4e7f2'}" stroke="${LINE}" stroke-width="2"/>${txt(x + r, 35, cs.lab(v.v), r > 20 ? 13 : 11)}`;
    x += 2 * r + 6;
  }
  return svg(x, 60, b);
};
const coins = (kind) => () => {
  const cs = coinSet(), cap = cs.caps[kind];
  let picked = [];
  if (kind === 0) {
    const c = pick(cs.coins.filter((v) => v * 2 <= cap)), n = ri(2, Math.min(10, Math.floor(cap / c)));
    picked = Array.from({ length: n }, () => ({ v: c }));
  } else {
    const pool = [...cs.coins.map((v) => ({ v })), ...(kind >= 2 ? cs.notes.map((v) => ({ v, note: true })) : [])];
    let tot = 0, guard = 0;
    const want = ri(3, kind === 1 ? 6 : 8);
    while (picked.length < want && guard++ < 60) { const c = pick(pool); if (tot + c.v <= cap) { picked.push(c); tot += c.v; } }
    if (kind >= 2 && !picked.some((c) => c.note || c.v >= 100) && cap >= 100) { const big = { v: cs.notes[0], note: true }; if (tot + big.v <= cap) picked.push(big); }
  }
  picked.sort((a, b) => b.v - a.v);
  const total = picked.reduce((s, c) => s + c.v, 0);
  let run = 0; const runs = picked.map((c) => (run += c.v));
  const big = cs.cents && total >= 100;
  const named = R().key === 'us' && kind === 0 ? ` (${picked.length} ${COIN_NAMES[picked[0].v] === 'penny' ? 'pennies' : COIN_NAMES[picked[0].v] + 's'})` : '';
  return P(`How much money is shown${named}?`, cs.ans(total, big), [
    'Start with the coins or notes worth the most, then count on.',
    `Count on: ${runs.map((v) => cs.show(v)).join(', ')}.`,
    `Altogether: <b>${cs.show(total)}</b>.`,
  ], R().key === 'us' ? 'A penny is 1¢, a nickel is 5¢, a dime is 10¢ and a quarter is 25¢. 100¢ make $1. Count the biggest coins first.' : 'Sort the money from biggest to smallest, then count on from the biggest.', { visual: coinPic(picked, cs) });
};

// ---------------------------------------------------------------- geometry words
const POLY = ['', '', '', 'triangle', 'quadrilateral', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'nonagon', 'decagon'];
const regPoly = (n) => {
  const c = 60, r = 52, rot = Math.random() * Math.PI;
  const pts = Array.from({ length: n }, (_, i) => { const a = rot + (i / n) * 2 * Math.PI; return `${(c + r * Math.cos(a)).toFixed(1)},${(c + r * Math.sin(a)).toFixed(1)}`; });
  return svg(120, 120, `<polygon points="${pts.join(' ')}" fill="${SOFT}" stroke="${LINE}" stroke-width="2.5"/>`);
};
const arrow = (x, y, ang) => { const a1 = ang + 2.6, a2 = ang - 2.6; return `<polyline points="${(x + 10 * Math.cos(a1)).toFixed(1)},${(y + 10 * Math.sin(a1)).toFixed(1)} ${x},${y} ${(x + 10 * Math.cos(a2)).toFixed(1)},${(y + 10 * Math.sin(a2)).toFixed(1)}" fill="none" stroke="${LINE}" stroke-width="2.5"/>`; };
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${LINE}"/>`;
const figure = (kind) => {
  const L = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${LINE}" stroke-width="2.5"/>`;
  if (kind === 'segment') return svg(220, 50, L(30, 25, 190, 25) + dot(30, 25) + dot(190, 25) + txt(30, 46, 'A', 12) + txt(190, 46, 'B', 12));
  if (kind === 'ray') return svg(220, 50, L(30, 25, 200, 25) + dot(30, 25) + arrow(200, 25, 0) + txt(30, 46, 'A', 12) + txt(120, 46, 'B', 12) + dot(120, 25));
  if (kind === 'line') return svg(220, 50, L(15, 25, 205, 25) + arrow(205, 25, 0) + arrow(15, 25, Math.PI) + dot(70, 25) + dot(150, 25) + txt(70, 46, 'A', 12) + txt(150, 46, 'B', 12));
  if (kind === 'point') return svg(120, 50, dot(60, 25) + txt(60, 46, 'A', 12));
  if (kind === 'angle') return svg(200, 110, L(30, 90, 190, 90) + L(30, 90, 150, 15) + arrow(190, 90, 0) + arrow(150, 15, Math.atan2(-75, 120)) + dot(30, 90) + txt(22, 106, 'B', 12));
  if (kind === 'parallel') return svg(220, 90, L(15, 25, 205, 25) + L(15, 65, 205, 65) + arrow(205, 25, 0) + arrow(15, 25, Math.PI) + arrow(205, 65, 0) + arrow(15, 65, Math.PI));
  if (kind === 'perpendicular') return svg(180, 140, L(10, 70, 170, 70) + L(90, 10, 90, 130) + `<polyline points="90,58 102,58 102,70" fill="none" stroke="${LINE}" stroke-width="1.5"/>`);
  return svg(180, 140, L(10, 90, 170, 50) + L(40, 10, 140, 130));
};
const QUADS = {
  square: { pts: '30,20 110,20 110,100 30,100', d: 'four equal sides and four right angles' },
  rectangle: { pts: '15,30 150,30 150,95 15,95', d: 'two pairs of parallel sides and four right angles, but not all four sides are equal' },
  rhombus: { pts: '80,10 140,60 80,110 20,60', d: 'four equal sides, but no right angles' },
  parallelogram: { pts: '45,25 165,25 135,95 15,95', d: 'two pairs of parallel sides, with no right angles and not all sides equal' },
  trapezoid: { pts: '50,25 120,25 160,95 15,95', d: 'exactly one pair of parallel sides' },
};
const geom = (kind) => () => {
  if (kind === 'polygon') {
    const n = ri(3, 10);
    if (Math.random() < 0.3) return P(`How many sides does a <b>${POLY[n]}</b> have?`, num(n), [`A ${POLY[n]} has <b>${n}</b> sides and ${n} vertices.`], 'tri = 3, quad = 4, penta = 5, hexa = 6, hepta = 7, octa = 8, nona = 9, deca = 10.');
    const opts = POLY.slice(3);
    const near3 = shuffle(opts.filter((o) => o !== POLY[n] && Math.abs(opts.indexOf(o) + 3 - n) <= 2)).slice(0, 3);
    const list = opts.filter((o) => o === POLY[n] || near3.includes(o));
    return P('What is the name of this polygon?', choice(list, list.indexOf(POLY[n])), [`Count the sides: there are <b>${n}</b>.`, `A polygon with ${n} sides is a <b>${POLY[n]}</b>.`], 'Count the straight sides, then use the prefix: tri 3, quad 4, penta 5, hexa 6, hepta 7, octa 8, nona 9, deca 10.', { visual: regPoly(n) });
  }
  if (kind === 'lines') {
    if (Math.random() < 0.25) { const [w, n] = pick([['line segment', 2], ['ray', 1], ['line', 0]]); return P(`How many <b>endpoints</b> does a <b>${w}</b> have?`, num(n), [`A line segment has 2 endpoints. A ray has 1 endpoint and goes on forever one way. A line has no endpoints and goes on forever both ways.`, `So a ${w} has <b>${n}</b>.`], 'An arrow means "keeps going forever". A dot at the end is an endpoint.'); }
    const k = pick(['segment', 'ray', 'line', 'angle', 'point']), nm = { segment: 'line segment', ray: 'ray', line: 'line', angle: 'angle', point: 'point' }[k];
    const why = { segment: 'It has two endpoints, so it stops at both ends.', ray: 'It has one endpoint and an arrow, so it goes on forever in one direction.', line: 'It has arrows at both ends, so it goes on forever in both directions.', angle: 'Two rays meet at one endpoint called the vertex.', point: 'It is a single exact location, shown by a dot.' }[k];
    return P('What is this called?', ordered(['point', 'line', 'line segment', 'ray', 'angle'], nm), [why, `It is a <b>${nm}</b>.`], 'Look at the ends: arrows go on forever, dots are endpoints.', { visual: figure(k) });
  }
  if (kind === 'pairs') {
    const k = pick(['parallel', 'perpendicular', 'intersecting']);
    const why = { parallel: 'The lines are always the same distance apart and never meet.', perpendicular: 'The lines cross and make square corners (right angles).', intersecting: 'The lines cross, but the angles are not right angles.' }[k];
    return P('How would you describe these two lines?', choice(['parallel', 'perpendicular', 'intersecting'], ['parallel', 'perpendicular', 'intersecting'].indexOf(k)), [why, `They are <b>${k}</b>.`], 'Parallel lines never meet. Intersecting lines cross. Perpendicular lines cross at a right angle, which is a special kind of intersecting.', { visual: figure(k === 'intersecting' ? 'x' : k) });
  }
  if (kind === 'quads') {
    const names = Object.keys(QUADS), k = pick(names), m = ri(0, 2);
    if (m === 2) {
      const [q, yes, why] = pick([['Is every square also a rectangle?', true, 'A square has four right angles and two pairs of parallel sides, so it is a special rectangle.'], ['Is every rectangle also a square?', false, 'A rectangle does not need four equal sides, so most rectangles are not squares.'], ['Is every square also a rhombus?', true, 'A square has four equal sides, so it is a special rhombus.'], ['Is every trapezoid a parallelogram?', false, 'A trapezoid has only one pair of parallel sides, and a parallelogram needs two.'], ['Is every rectangle a parallelogram?', true, 'A rectangle has two pairs of parallel sides, so it is a parallelogram.']]);
      return P(q, choice(['yes', 'no'], yes ? 0 : 1), [why, `So the answer is <b>${yes ? 'yes' : 'no'}</b>.`], 'Check the rules for each shape. A shape belongs to a family if it has every property that family needs.');
    }
    const steps = [`A ${k} has ${QUADS[k].d}.`, `So it is a <b>${k}</b>.`];
    if (m === 0) return P('What is the best name for this quadrilateral?', ordered(names, k), steps, 'Check for right angles, equal sides and parallel sides.', { visual: svg(170, 120, `<polygon points="${QUADS[k].pts}" fill="${SOFT}" stroke="${LINE}" stroke-width="2.5"/>`) });
    return P(`A quadrilateral has <b>${QUADS[k].d}</b>. What is it?`, ordered(names, k), steps, 'Check for right angles, equal sides and parallel sides.');
  }
  // triangles
  if (Math.random() < 0.5) {
    const k = pick(['equilateral', 'isosceles', 'scalene']);
    let s; if (k === 'equilateral') { const a = ri(3, 12); s = [a, a, a]; } else if (k === 'isosceles') { let a, b; do { a = ri(4, 12); b = ri(2, 2 * a - 1); } while (b === a); s = shuffle([a, a, b]); } else { do s = [ri(3, 12), ri(3, 12), ri(3, 12)]; while (new Set(s).size < 3 || Math.max(...s) * 2 >= s[0] + s[1] + s[2]); }
    const u = pick(['cm', 'in']);
    return P(`A triangle has sides of <b>${s.join(` ${u}, `)} ${u}</b>. What kind of triangle is it?`, choice(['equilateral', 'isosceles', 'scalene'], ['equilateral', 'isosceles', 'scalene'].indexOf(k)), [`Count the equal sides: ${k === 'equilateral' ? 'all three are equal' : k === 'isosceles' ? 'exactly two are equal' : 'none are equal'}.`, `So it is <b>${k}</b>.`], 'By sides: equilateral has 3 equal sides, isosceles has 2, scalene has none.');
  }
  const k = pick(['right', 'acute', 'obtuse']);
  let a; if (k === 'right') { const x = ri(20, 70); a = [90, x, 90 - x]; } else if (k === 'obtuse') { const o = ri(95, 150), x = ri(5, 180 - o - 5); a = [o, x, 180 - o - x]; } else { let x, y; do { x = ri(35, 85); y = ri(35, 85); } while (180 - x - y >= 90 || 180 - x - y <= 0); a = [x, y, 180 - x - y]; }
  a = shuffle(a);
  return P(`A triangle has angles of <b>${a.join('°, ')}°</b>. What kind of triangle is it?`, choice(['acute', 'right', 'obtuse'], ['acute', 'right', 'obtuse'].indexOf(k)), [k === 'right' ? 'One angle is exactly 90°.' : k === 'obtuse' ? `One angle (${Math.max(...a)}°) is more than 90°.` : 'All three angles are less than 90°.', `So it is a <b>${k}</b> triangle.`], 'By angles: a right triangle has a 90° angle, an obtuse triangle has an angle over 90°, and an acute triangle has all angles under 90°.');
};

// ---------------------------------------------------------------- input/output tables
const ioTable = (ins, outs) => `<table class="io"><tr><th>Input</th>${ins.map((v) => `<td>${v}</td>`).join('')}</tr><tr><th>Output</th>${outs.map((v) => `<td>${v}</td>`).join('')}</tr></table>`;
const RULES = {
  add: () => { const a = ri(2, 15); return { f: (x) => x + a, inv: (y) => y - a, t: `add ${a}`, ok: () => true }; },
  sub: () => { const a = ri(2, 10); return { f: (x) => x - a, inv: (y) => y + a, t: `subtract ${a}`, ok: (x) => x > a }; },
  mul: () => { const a = ri(2, 9); return { f: (x) => x * a, inv: (y) => y / a, t: `multiply by ${a}`, ok: () => true }; },
  div: () => { const a = ri(2, 9); return { f: (x) => x / a, inv: (y) => y * a, t: `divide by ${a}`, ok: (x) => x % a === 0 }; },
};
const io = (kind) => () => {
  const tip = 'Look at how each input changes to become its output. Check that the same rule works for every column.';
  if (kind === 3) {
    const a = ri(2, 5), b = ri(1, 9), f = (x) => a * x + b, ins = shuffle([1, 2, 3, 4, 5, 6, 10]).slice(0, 4), last = ins.pop();
    return P(`The rule is <b>multiply by ${a}, then add ${b}</b>. What is the missing output?`, num(f(last)), [`Start with the input ${last}.`, `Multiply by ${a}: ${last} × ${a} = ${a * last}.`, `Add ${b}: ${a * last} + ${b} = <b>${f(last)}</b>.`], 'Two-step rules: do the steps in the order they are written.', { visual: ioTable([...ins, last], [...ins.map(f), '?']), diagnose: (u) => (u.v === a * (last + b) ? 'Do the steps in order: multiply first, then add.' : null) });
  }
  const type = kind === 0 ? pick(['add', 'sub']) : kind === 1 ? pick(['mul', 'div']) : pick(['add', 'sub', 'mul', 'div']);
  const rule = RULES[type]();
  const base = type === 'div' ? Array.from({ length: 10 }, (_, i) => (i + 1) * +rule.t.split(' ').pop()) : Array.from({ length: 20 }, (_, i) => i + 1);
  const ins = shuffle(base.filter((x) => rule.ok(x))).slice(0, 4).sort((x, y) => x - y);
  if (kind === 2) {
    const kinds = ['add', 'sub', 'mul', 'div'];
    const wrong = new Set();
    // a rule that fits the first pair only, plus rules of other kinds
    const d = rule.f(ins[0]) - ins[0];
    if (d > 0 && `add ${d}` !== rule.t) wrong.add(`add ${d}`);
    if (d < 0 && `subtract ${-d}` !== rule.t) wrong.add(`subtract ${-d}`);
    if (rule.f(ins[0]) % ins[0] === 0 && rule.f(ins[0]) / ins[0] > 1 && `multiply by ${rule.f(ins[0]) / ins[0]}` !== rule.t) wrong.add(`multiply by ${rule.f(ins[0]) / ins[0]}`);
    for (const k of shuffle(kinds)) { if (wrong.size >= 3) break; const r2 = RULES[k](); if (r2.t !== rule.t) wrong.add(r2.t); }
    return P('What is the rule for this table?', mc(rule.t, [...wrong].slice(0, 3)), [`Try the rule "${rule.t}" on every column: ${ins.map((x) => `${x} → ${rule.f(x)}`).join(', ')}.`, `It works every time, so the rule is <b>${rule.t}</b>.`], tip, { visual: ioTable(ins, ins.map(rule.f)) });
  }
  if (Math.random() < 0.3) {
    const last = ins[3];
    return P(`The rule is <b>${rule.t}</b>. What input gives the output <b>${rule.f(last)}</b>?`, num(last), [`Work backwards: undo "${rule.t}".`, `The answer is <b>${last}</b>. Check: ${last} → ${rule.f(last)}.`], 'To find a missing input, do the opposite of the rule.', { visual: ioTable([...ins.slice(0, 3), '?'], ins.map(rule.f)) });
  }
  const last = ins[3];
  return P('Find the rule, then find the missing output.', num(rule.f(last)), [`The rule is <b>${rule.t}</b>: ${ins.slice(0, 3).map((x) => `${x} → ${rule.f(x)}`).join(', ')}.`, `So ${last} → <b>${rule.f(last)}</b>.`], tip, { visual: ioTable(ins, [...ins.slice(0, 3).map(rule.f), '?']) });
};

// ---------------------------------------------------------------- probability
const COLORS = [['red', '#ef4444'], ['blue', '#3b82f6'], ['green', '#22c55e'], ['yellow', '#facc15']];
const bag = (counts) => {
  let b = '', i = 0;
  counts.forEach((n, c) => { for (let k = 0; k < n; k++, i++) b += `<circle cx="${18 + (i % 8) * 26}" cy="${18 + Math.floor(i / 8) * 26}" r="10" fill="${COLORS[c][1]}" stroke="${LINE}" stroke-width="1.5"/>`; });
  return svg(8 * 26 + 10, Math.ceil(i / 8) * 26 + 10, b);
};
const LIKELY = ['impossible', 'unlikely', 'equally likely', 'likely', 'certain'];
const prob = (kind) => () => {
  if (kind === 2) {
    const [a, an, b, bn] = pick([[ri(2, 5), 'shirts', ri(2, 5), 'pairs of shorts'], [ri(2, 4), 'kinds of bread', ri(3, 6), 'fillings'], [2, 'sides of a coin', 6, 'faces of a number cube'], [ri(3, 6), 'colors on a spinner', 2, 'sides of a coin'], [ri(2, 4), 'drinks', ri(2, 5), 'snacks']]);
    const q = an === 'shirts' ? `${name()} has <b>${a} shirts</b> and <b>${b} pairs of shorts</b>. How many different outfits of one shirt and one pair of shorts can ${name()} make?`
      : an === 'sides of a coin' ? 'A coin is tossed and a number cube (1 to 6) is rolled. How many different outcomes are there?'
        : bn === 'sides of a coin' ? `A spinner with <b>${a}</b> equal colors is spun and a coin is tossed. How many different outcomes are there?`
          : `A lunch has one of <b>${a} ${an}</b> and one of <b>${b} ${bn}</b>. How many different choices are there?`;
    return P(q, num(a * b), [`Each of the ${a} choices can go with each of the ${b} choices.`, `Multiply: ${a} × ${b} = <b>${a * b}</b>.`, 'A tree diagram or a list shows the same thing.'], 'Fundamental Counting Principle: when you make one choice and then another, multiply the number of options.', { diagnose: (u) => (u.v === a + b ? 'Each first choice pairs with every second choice, so multiply instead of adding.' : null) });
  }
  let counts; do counts = [ri(0, 6), ri(0, 6), ri(0, 4)]; while (counts.reduce((s, x) => s + x, 0) < 4 || counts.filter((x) => x > 0).length < 2);
  if (kind === 0 && Math.random() < 0.25) counts = [ri(4, 10), 0, 0];
  const total = counts.reduce((s, x) => s + x, 0), present = counts.map((n, i) => (n || kind === 0 ? i : -1)).filter((i) => i >= 0);
  const c = kind === 0 ? pick([0, 1, 2]) : pick(present), n = counts[c], col = COLORS[c][0];
  const desc = counts.map((k, i) => (k ? `${k} ${COLORS[i][0]}` : null)).filter(Boolean).join(', ');
  if (kind === 0) {
    const word = n === 0 ? 'impossible' : n === total ? 'certain' : 2 * n === total ? 'equally likely' : 2 * n > total ? 'likely' : 'unlikely';
    return P(`A bag has ${desc} marble${total > 1 ? 's' : ''}. You pick one without looking. Picking <b>${col}</b> is…`, ordered(LIKELY, word), [`There ${n === 1 ? 'is' : 'are'} ${n} ${col} out of ${total} marbles.`, n === 0 ? `There are no ${col} marbles, so it cannot happen.` : n === total ? `Every marble is ${col}, so it must happen.` : 2 * n === total ? 'Exactly half are that color.' : 2 * n > total ? 'More than half are that color.' : 'Fewer than half are that color.', `So it is <b>${word}</b>.`], 'Impossible means it cannot happen. Certain means it must happen. Compare the part to half of the total.', { visual: bag(counts) });
  }
  return P(`A bag has ${desc} marbles. You pick one without looking. What is the probability of picking <b>${col}</b>?`, fracAns(n, total, 'any'), [`Ways to pick ${col}: ${n} ${col} marble${n === 1 ? '' : 's'}.`, `Total outcomes: ${total} marbles.`, `Probability = ${n} out of ${total}, written as the fraction <b>${fr(n, total)}</b>.`], 'Probability = number of ways it can happen ÷ total number of outcomes. It is always between 0 (impossible) and 1 (certain).', { visual: bag(counts), diagnose: (u) => (u.n === n && u.d === total - n ? 'The bottom number is the total of all the marbles, not just the other colors.' : null) });
};

// ---------------------------------------------------------------- mean, median, mode, range
const stats = (kind) => () => {
  const label = pick(['Quiz scores', 'Points scored', 'Books read', 'Minutes of reading', 'Goals scored']);
  const measure = kind === 4 ? pick(['range', 'mode', 'median', 'mean']) : ['range', 'mode', 'median', 'mean'][kind];
  let vals;
  if (measure === 'mode') { const m = ri(2, 15); const others = shuffle(Array.from({ length: 20 }, (_, i) => i + 1).filter((x) => x !== m)).slice(0, ri(3, 5)); vals = shuffle([m, m, ...(Math.random() < 0.4 ? [m] : []), ...others]); }
  else if (measure === 'mean') { const n = ri(3, 6), mean = ri(4, 20); do { vals = Array.from({ length: n - 1 }, () => mean + ri(-Math.min(mean - 1, 8), 8)); vals.push(mean * n - vals.reduce((s, x) => s + x, 0)); } while (vals[n - 1] < 1); vals = shuffle(vals); }
  else { const n = measure === 'median' && kind !== 4 ? pick([5, 7]) : ri(5, 8); vals = Array.from({ length: n }, () => ri(1, 30)); }
  const sorted = [...vals].sort((a, b) => a - b), n = vals.length;
  const show = `<b>${label}:</b> ${vals.join(', ')}`;
  if (measure === 'range') return P(`${show}<br>What is the <b>range</b>?`, num(sorted[n - 1] - sorted[0]), [`Greatest: ${sorted[n - 1]}. Least: ${sorted[0]}.`, `Range = ${sorted[n - 1]} − ${sorted[0]} = <b>${sorted[n - 1] - sorted[0]}</b>.`], 'Range = greatest value − least value. It tells how spread out the data is.', { diagnose: (u) => (u.v === sorted[n - 1] ? 'That is the greatest value. Subtract the least value from it.' : null) });
  if (measure === 'mode') { const cnt = {}; vals.forEach((v) => { cnt[v] = (cnt[v] || 0) + 1; }); const m = +Object.keys(cnt).find((k) => cnt[k] > 1); return P(`${show}<br>What is the <b>mode</b>?`, num(m), [`Put the numbers in order: ${sorted.join(', ')}.`, `${m} appears ${cnt[m]} times, more than any other.`, `The mode is <b>${m}</b>.`], 'The mode is the value that appears most often. Ordering the data first makes repeats easy to spot.'); }
  if (measure === 'median') {
    const med = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
    return P(`${show}<br>What is the <b>median</b>?`, num(med), [`Put the numbers in order: ${sorted.join(', ')}.`, n % 2 ? `The middle value (number ${(n + 1) / 2} of ${n}) is <b>${med}</b>.` : `There are two middle values, ${sorted[n / 2 - 1]} and ${sorted[n / 2]}. Their mean is (${sorted[n / 2 - 1]} + ${sorted[n / 2]}) ÷ 2 = <b>${med}</b>.`], 'The median is the middle value once the data is in order. With an even number of values, find the mean of the middle two.', { diagnose: (u) => (n % 2 && u.v === vals[(n - 1) / 2] && u.v !== med ? 'Put the numbers in order first, then find the middle one.' : null) });
  }
  const sum = vals.reduce((s, x) => s + x, 0);
  return P(`${show}<br>What is the <b>mean</b>?`, num(sum / n), [`Add the values: ${vals.join(' + ')} = ${sum}.`, `Divide by how many there are: ${sum} ÷ ${n} = <b>${sum / n}</b>.`], 'Mean = total ÷ number of values. It is the fair share: what each would get if everything were shared equally.', { diagnose: (u) => (u.v === sum ? 'That is the total. Now share it equally: divide by how many values there are.' : null) });
};

// ---------------------------------------------------------------- coordinates
const grid = (pts, lo, hi) => {
  const s = 22, n = hi - lo, W = n * s + 40, ox = 24 - lo * s, oy = 14 + hi * s, X = (x) => ox + x * s, Y = (y) => oy - y * s;
  let b = '';
  for (let i = lo; i <= hi; i++) {
    b += `<line x1="${X(i)}" y1="${Y(lo)}" x2="${X(i)}" y2="${Y(hi)}" stroke="#d5d8e8"/><line x1="${X(lo)}" y1="${Y(i)}" x2="${X(hi)}" y2="${Y(i)}" stroke="#d5d8e8"/>`;
    if (i % (n > 10 ? 2 : 1) === 0 || i === lo) { b += txt(X(i), Y(lo > 0 ? lo : 0) + 14, i === 0 && lo < 0 ? '' : String(i).replace('-', '−'), 10); if (i !== 0) b += txt(X(lo < 0 ? 0 : lo) - 6, Y(i) + 4, String(i).replace('-', '−'), 10, 'end'); }
  }
  b += `<line x1="${X(lo)}" y1="${Y(0)}" x2="${X(hi)}" y2="${Y(0)}" stroke="${LINE}" stroke-width="2"/><line x1="${X(0)}" y1="${Y(lo)}" x2="${X(0)}" y2="${Y(hi)}" stroke="${LINE}" stroke-width="2"/>`;
  b += txt(X(hi) + 10, Y(0) + 4, 'x', 12) + txt(X(0), Y(hi) - 4, 'y', 12);
  for (const [x, y, l] of pts) b += `<circle cx="${X(x)}" cy="${Y(y)}" r="5" fill="${FILL}"/>` + txt(X(x) + 9, Y(y) - 6, l, 13, 'start', FILL);
  return svg(W + 10, n * s + 40, b);
};
const pair = (x, y) => `(${x}, ${y})`.replace(/-/g, '−');
const coords = (kind) => () => {
  const tip = 'Start at the origin (0, 0). The first number tells how far to go across (x), the second how far to go up (y).';
  const four = kind === 3, lo = four ? -6 : 0, hi = four ? 6 : 10;
  const rp = () => { let x, y; do { x = ri(four ? -6 : 1, hi); y = ri(four ? -6 : 1, hi); } while (x === y || (four && (x === 0 || y === 0 || Math.abs(x) === Math.abs(y) || (x > 0 && y > 0 && Math.random() < 0.8)))); return [x, y]; };
  if (kind === 0 || kind === 3) {
    const [x, y] = rp(), l = pick(['A', 'B', 'P', 'Q']);
    const how = (v, axis) => (axis === 'x' ? (v < 0 ? `${-v} left` : `${v} right`) : (v < 0 ? `${-v} down` : `${v} up`));
    return P(`What are the coordinates of point <b>${l}</b>?`, { type: 'pair', a: x, b: y, sep: ',', neg: four }, [`From the origin, go ${how(x, 'x')} along the x-axis. So x = ${x}.`, `Then go ${how(y, 'y')}. So y = ${y}.`, `Point ${l} is at <b>${pair(x, y)}</b>.`], four ? tip + ' Left of the origin x is negative; below it y is negative.' : tip, { visual: grid([[x, y, l]], lo, hi), diagnose: (u) => (u.a === y && u.b === x ? 'You swapped them. The x number (across) comes first, then y (up).' : null) });
  }
  if (kind === 1) {
    const [x, y] = rp();
    const pts = [[x, y], [y, x]]; while (pts.length < 4) { const p = rp(); if (!pts.some((q) => q[0] === p[0] && q[1] === p[1])) pts.push(p); }
    const order = shuffle(pts), labels = ['A', 'B', 'C', 'D'], k = order.findIndex((p) => p[0] === x && p[1] === y);
    return P(`Which point is at <b>${pair(x, y)}</b>?`, choice(labels, k), [`Go ${x} across, then ${y} up.`, `You land on point <b>${labels[k]}</b>.`], tip, { visual: grid(order.map((p, i) => [p[0], p[1], labels[i]]), lo, hi), diagnose: (u) => (order[u.i] && order[u.i][0] === y && order[u.i][1] === x ? 'That point is at the swapped coordinates. Go across first, then up.' : null) });
  }
  const same = Math.random() < 0.5, c = ri(1, 9); let a = ri(0, 10), b; do b = ri(0, 10); while (Math.abs(a - b) < 2);
  const P1 = same ? [c, a] : [a, c], P2 = same ? [c, b] : [b, c];
  return P(`How many units apart are <b>A ${pair(...P1)}</b> and <b>B ${pair(...P2)}</b>?`, num(Math.abs(a - b)), [`The ${same ? 'x' : 'y'} numbers are the same, so the points are on the same ${same ? 'vertical' : 'horizontal'} line.`, `Subtract the other numbers: ${Math.max(a, b)} − ${Math.min(a, b)} = <b>${Math.abs(a - b)}</b> units.`], 'When two points share an x or a y number, the distance is the difference of the numbers that change.', { visual: grid([[...P1, 'A'], [...P2, 'B']], 0, 10) });
};

// ---------------------------------------------------------------- exponents
const sup = (b, e) => `${b}<sup>${e}</sup>`;
const expo = (kind) => () => {
  if (kind === 0) { const n = ri(2, 12); return P(`<b>${sup(n, 2)}</b> = ?`, num(n * n), [`${sup(n, 2)} means ${n} × ${n}.`, `${n} × ${n} = <b>${n * n}</b>`], 'A small raised 2 means "squared": multiply the number by itself.', { diagnose: (u) => (u.v === 2 * n ? `${sup(n, 2)} is ${n} × ${n}, not ${n} × 2.` : null) }); }
  if (kind === 1) { const k = ri(1, 6), v = 10 ** k; return Math.random() < 0.5 ? P(`<b>${sup(10, k)}</b> = ?`, num(v), [`${sup(10, k)} means ${Array(k).fill(10).join(' × ')}.`, `That is 1 followed by ${k} zero${k > 1 ? 's' : ''}: <b>${fmt(v)}</b>.`], 'A power of 10 is 1 followed by as many zeros as the exponent.', { answerText: String(v) }) : P(`<b>${fmt(v)}</b> = 10 to the power of ?`, num(k), [`Count the zeros in ${fmt(v)}: there are ${k}.`, `So ${fmt(v)} = ${sup(10, k)}. The exponent is <b>${k}</b>.`], 'A power of 10 is 1 followed by as many zeros as the exponent.'); }
  if (kind === 2) { let b, e; do { b = ri(2, 6); e = ri(2, 5); } while (b ** e > 1000); return P(`<b>${sup(b, e)}</b> = ?`, num(b ** e), [`${sup(b, e)} means ${Array(e).fill(b).join(' × ')}.`, `Multiply step by step: ${Array.from({ length: e }, (_, i) => b ** (i + 1)).join(', ')}. So the answer is <b>${b ** e}</b>.`], 'The exponent tells how many times to use the base as a factor.', { diagnose: (u) => (u.v === b * e ? `${sup(b, e)} is not ${b} × ${e}. Multiply ${b} by itself ${e} times.` : null) }); }
  if (Math.random() < 0.4) { const n = ri(5, 120), r = Math.round(Math.sqrt(n)), yes = r * r === n; return P(`Is <b>${n}</b> a perfect square?`, choice(['yes', 'no'], yes ? 0 : 1), [yes ? `${r} × ${r} = ${n}.` : `${Math.floor(Math.sqrt(n))} × ${Math.floor(Math.sqrt(n))} = ${Math.floor(Math.sqrt(n)) ** 2} and ${Math.ceil(Math.sqrt(n))} × ${Math.ceil(Math.sqrt(n))} = ${Math.ceil(Math.sqrt(n)) ** 2}. ${n} is in between.`, `So the answer is <b>${yes ? 'yes' : 'no'}</b>.`], 'A perfect square is a whole number times itself: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144.'); }
  const r = ri(2, 12); return P(`<b>?<sup>2</sup> = ${r * r}</b>`, num(r), [`Which number times itself makes ${r * r}?`, `${r} × ${r} = ${r * r}, so the answer is <b>${r}</b>.`], 'Know your square numbers: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144.', { diagnose: (u) => (u.v === (r * r) / 2 ? 'Squaring is not doubling. Find a number that times itself makes it.' : null) });
};

export default [
  { id: 'counting', name: 'Counting and numbers to 120', icon: '🔢', strand: 'Numbers & Place Value', grades: [1, 2],
    levels: [{ name: 'Count objects to 20', gen: counting('objects') }, { name: 'Before and after, to 30', gen: counting('nextprev') }, { name: 'Teen numbers: a ten and ones', gen: counting('teens') }, { name: 'Tens and ones to 120', gen: counting('tens') }, { name: 'Skip count by 2s, 5s, 10s, 25s and 100s', gen: counting('skip') }, { name: 'Even or odd', gen: counting('evenodd') }] },
  { id: 'calendar', name: 'Calendar and days', icon: '📅', strand: 'Measurement & Geometry', grades: [1, 2],
    levels: [{ name: 'Days of the week', gen: calendar('days') }, { name: 'Months of the year', gen: calendar('months') }, { name: 'First, second, third...', gen: calendar('ordinal') }, { name: 'Days and weeks later', gen: calendar('later') }] },
  { id: 'coins', name: 'Counting coins', icon: '🪙', strand: 'Measurement & Geometry', grades: [1, 3],
    levels: [{ name: 'Coins that are all the same', gen: coins(0) }, { name: 'Mixed coins', gen: coins(1) }, { name: 'Coins and notes', gen: coins(2) }, { name: 'Coins and notes, bigger amounts', gen: coins(3) }] },
  { id: 'geometry-words', name: 'Polygons, lines and triangles', icon: '🔺', strand: 'Measurement & Geometry', grades: [3, 5],
    levels: [{ name: 'Name the polygon', gen: geom('polygon') }, { name: 'Points, lines, rays and angles', gen: geom('lines') }, { name: 'Parallel and perpendicular', gen: geom('pairs') }, { name: 'Quadrilaterals', gen: geom('quads') }, { name: 'Classify triangles', gen: geom('triangles') }] },
  { id: 'input-output', name: 'Input/output tables', icon: '🔁', strand: 'Data & Algebra', grades: [3, 5],
    levels: [{ name: 'Add or subtract rules', gen: io(0) }, { name: 'Multiply or divide rules', gen: io(1) }, { name: 'Find the rule', gen: io(2) }, { name: 'Two-step rules', gen: io(3) }] },
  { id: 'probability', name: 'Probability', icon: '🎲', strand: 'Data & Algebra', grades: [4, 6],
    levels: [{ name: 'Impossible to certain', gen: prob(0) }, { name: 'Probability as a fraction', gen: prob(1) }, { name: 'Counting outcomes', gen: prob(2) }] },
  { id: 'data-stats', name: 'Mean, median, mode and range', icon: '📈', strand: 'Data & Algebra', grades: [5, 6],
    levels: [{ name: 'Range', gen: stats(0) }, { name: 'Mode', gen: stats(1) }, { name: 'Median', gen: stats(2) }, { name: 'Mean', gen: stats(3) }, { name: 'Mixed, including even-sized sets', gen: stats(4) }] },
  { id: 'coordinates', name: 'Coordinate grid', icon: '📍', strand: 'Data & Algebra', grades: [5, 6],
    levels: [{ name: 'Read a point', gen: coords(0) }, { name: 'Find a point', gen: coords(1) }, { name: 'Distance along a grid line', gen: coords(2) }, { name: 'All four quadrants', gen: coords(3) }] },
  { id: 'exponents', name: 'Exponents and square numbers', icon: '🔋', strand: 'Multiplication & Division', grades: [5, 6],
    levels: [{ name: 'Square numbers', gen: expo(0) }, { name: 'Powers of 10', gen: expo(1) }, { name: 'Any power', gen: expo(2) }, { name: 'Perfect squares', gen: expo(3) }] },
];
