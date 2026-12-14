// Time, money, units, perimeter/area/volume, angles and shapes.
import { ri, pick, money, D, P, num, mc, R, name, fmt, loc } from './util.js';
import { clock, rect, lshape, triangle, triAngles, lineAngle, cuboid } from './visuals.js';

const tstr = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
const dur = (mins) => { const h = Math.floor(mins / 60), m = mins % 60; return (h ? `${h} h ` : '') + (m || !h ? `${m} min` : ''); };

const time = (kind) => () => {
  if (kind === 'read1' || kind === 'read5' || kind === 'read') {
    const h = ri(1, 12), m = kind === 'read1' ? pick([0, 30]) : kind === 'read5' ? ri(0, 11) * 5 : ri(1, 59);
    const prev = h === 1 ? 12 : h - 1;
    return P('What time does the clock show?', { type: 'time', h, m }, [
      `The short hand shows the hour. It ${m === 0 ? `points at <b>${h}</b>` : `has passed <b>${h}</b> but has not reached ${h === 12 ? 1 : h + 1}`}.`,
      `The long hand shows the minutes. ${m % 5 === 0 ? `It points at ${m === 0 ? 12 : m / 5}, and ${m === 0 ? 12 : m / 5} × 5 = <b>${m === 0 ? 0 : m}</b> minutes${m === 0 ? " (o'clock)" : ''}.` : `Count by fives to the number before it (${Math.floor(m / 5) * 5}), then count on the small marks to <b>${m}</b>.`}`,
      `The time is <b>${tstr(h, m)}</b>.`,
    ], 'Short hand = hours, long hand = minutes. Each number is 5 minutes for the long hand. If the short hand is between two numbers, the hour is the one it has already passed.',
    { visual: clock(h, m), diagnose: (u) => (u.h === (h === 12 ? 1 : h + 1) && u.m === m ? `The short hand has not reached ${u.h} yet, so the hour is still ${h}.` : u.h === (Math.round(m / 5) || 12) && m > 0 ? 'It looks like the hands were swapped. The short hand gives the hour.' : u.h === prev && u.m === m ? 'Check the short hand again. Which number has it just passed?' : null) });
  }
  if (kind === 'elapsed') {
    const h = ri(1, 11), m = ri(0, 11) * 5, d = pick([15, 20, 25, 35, 40, 45, 50, 55, 70, 80, 95]), end = h * 60 + m + d;
    let eh = Math.floor(end / 60), em = end % 60; if (eh > 12) eh -= 12;
    const act = pick(['A movie', 'Football practice', 'A music lesson', 'A bus ride', loc('A maths class')]);
    const toHour = 60 - m;
    return P(`${act} starts at <b>${tstr(h, m)}</b> and lasts <b>${dur(d)}</b>. What time does it end?`, { type: 'time', h: eh, m: em }, [
      m + d < 60 ? `Add the minutes: ${m} + ${d} = ${m + d} minutes. That is less than 60, so the hour stays the same.`
        : m === 0 ? `${d} minutes is ${dur(d)}. Add it on to ${tstr(h, 0)}.`
        : `Jump to the next hour first: ${tstr(h, m)} + ${toHour} min = ${tstr(h + 1 > 12 ? 1 : h + 1, 0)}.`,
      ...(m + d >= 60 && m !== 0 ? [`You have ${d} − ${toHour} = ${d - toHour} minutes still to add.`] : []),
      `It ends at <b>${tstr(eh, em)}</b>.`,
    ], 'There are 60 minutes in an hour, not 100. Jump to the next full hour first, then add what is left.',
    { diagnose: (u) => (u.h * 100 + u.m === h * 100 + m + d && m + d >= 60 ? 'Minutes only go up to 59. When you pass 60 minutes, trade 60 minutes for 1 hour.' : null) });
  }
  if (kind === 'between') {
    const s = ri(6, 11) * 60 + ri(0, 11) * 5, d = ri(4, 40) * 5, e = s + d, f = (t) => tstr(Math.floor(t / 60) > 12 ? Math.floor(t / 60) - 12 : Math.floor(t / 60), t % 60) + (t >= 720 ? ' p.m.' : ' a.m.');
    return P(`How many <b>minutes</b> are there from <b>${f(s)}</b> to <b>${f(e)}</b>?`, num(d, { unit: 'min' }), [
      `Jump to the next full hour, then count whole hours, then the leftover minutes.`,
      `From ${f(s)} to ${f(e)} is ${dur(d)}.`,
      `In minutes: <b>${d}</b>.`,
    ], 'Use a time number line: jump to the next hour, then hours, then minutes. 1 hour = 60 minutes.',
    { diagnose: (u) => { const sh = Math.floor(s / 60), sm = s % 60, eh = Math.floor(e / 60), em = e % 60; return u.v === (eh * 100 + em) - (sh * 100 + sm) && u.v !== d ? 'You subtracted the times like ordinary numbers. An hour has 60 minutes, so count up instead.' : null; } });
  }
  const h = ri(13, 23), m = ri(0, 59), to24 = Math.random() < 0.5;
  if (to24) return P(`Write <b>${tstr(h - 12, m)} p.m.</b> in 24-hour time.`, { type: 'time', h, m }, [`For p.m. times (after 12 noon), add 12 to the hour: ${h - 12} + 12 = ${h}.`, `The minutes stay the same: <b>${String(h)}:${String(m).padStart(2, '0')}</b>.`], '24-hour time: for p.m. hours add 12. For 24-hour times above 12, subtract 12 to get the p.m. time.');
  return P(`A train leaves at <b>${h}:${String(m).padStart(2, '0')}</b> (24-hour time). What is that on a 12-hour clock (p.m.)?`, { type: 'time', h: h - 12, m }, [`The hour is more than 12, so it is p.m. Subtract 12: ${h} − 12 = ${h - 12}.`, `The time is <b>${tstr(h - 12, m)} p.m.</b>`], '24-hour time: for p.m. hours add 12. For 24-hour times above 12, subtract 12 to get the p.m. time.');
};

const moneySkill = (kind) => () => {
  const c = R().cur, who = name(), big = c === '₹' ? 10 : 1;
  const things = ['a notebook', 'a toy car', 'a kite', 'a storybook', 'a box of crayons', 'a puzzle', 'a water bottle', 'a cap'];
  const t1 = pick(things); let t2; do t2 = pick(things); while (t2 === t1);
  const tip = 'Line up the decimal points when you add or subtract money. To find change, subtract the cost from the amount paid.';
  if (kind === 'whole') {
    const a = ri(2, 20) * big, b = ri(2, 20) * big;
    if (Math.random() < 0.5) return P(`${who} buys ${t1} for <b>${c}${a}</b> and ${t2} for <b>${c}${b}</b>. How much is that altogether?`, num(a + b, { prefix: c }), [`Altogether means add: ${c}${a} + ${c}${b} = <b>${c}${a + b}</b>.`], 'Words like "altogether" and "total" mean add. Words like "left" and "change" mean subtract.');
    return P(`${who} has <b>${c}${a + b}</b> and spends <b>${c}${a}</b> on ${t1}. How much money is left?`, num(b, { prefix: c }), [`"Left" means subtract: ${c}${a + b} − ${c}${a} = <b>${c}${b}</b>.`], 'Words like "altogether" and "total" mean add. Words like "left" and "change" mean subtract.');
  }
  if (kind === 'cents') {
    const a = ri(1, 19) * 100 * big + ri(1, 19) * 5, b = ri(1, 19) * 100 * big + ri(1, 19) * 5;
    return P(`${cap1(t1)} costs <b>${c}${money(a)}</b> and ${t2} costs <b>${c}${money(b)}</b>. What is the total cost?`, num((a + b) / 100, { prefix: c, money: true }), [`Line up the decimal points and add: ${c}${money(a)} + ${c}${money(b)}.`, `Total: <b>${c}${money(a + b)}</b>`], tip, { answerText: money(a + b) });
  }
  if (kind === 'change') {
    const note = pick([10, 20, 50]) * big * 100, cost = ri(note / 500, note / 5 - 1) * 5;
    return P(`${who} buys ${t1} for <b>${c}${money(cost)}</b> and pays with a <b>${c}${note / 100}</b> note. How much change does ${who} get?`, num((note - cost) / 100, { prefix: c, money: true }), [`Change = amount paid − cost.`, `${c}${money(note)} − ${c}${money(cost)} = <b>${c}${money(note - cost)}</b>`, `Check by counting up from ${c}${money(cost)} to ${c}${note / 100}.`], tip,
      { answerText: money(note - cost), diagnose: (u) => (Math.abs(u.v - (note - cost) / 100 - 1) < 1e-9 || Math.abs(u.v - (note - cost) / 100 - 0.1) < 1e-9 ? 'Very close. Check the regrouping when you subtract from all those zeros, or count up from the cost instead.' : null) });
  }
  const p1 = ri(2, 30) * 25 * big, n1 = ri(2, 5), p2 = ri(2, 30) * 25 * big, total = p1 * n1 + p2, note = Math.ceil(total / (1000 * big)) * 1000 * big + (Math.random() < 0.5 ? 1000 * big : 0);
  return P(`${who} buys <b>${n1}</b> ${pick(['pens', 'snacks', 'sticker packs', 'balloons'])} at <b>${c}${money(p1)}</b> each and ${t2} for <b>${c}${money(p2)}</b>. ${who} pays with <b>${c}${note / 100}</b>. How much change is there?`, num((note - total) / 100, { prefix: c, money: true }), [`Cost of the ${n1} items: ${n1} × ${c}${money(p1)} = ${c}${money(p1 * n1)}.`, `Total cost: ${c}${money(p1 * n1)} + ${c}${money(p2)} = ${c}${money(total)}.`, `Change: ${c}${money(note)} − ${c}${money(total)} = <b>${c}${money(note - total)}</b>.`], 'Two-step money problems: find the total cost first, then subtract it from the amount paid.',
    { answerText: money(note - total), diagnose: (u) => (Math.abs(u.v - total / 100) < 1e-9 ? 'That is the total cost. The question asks for the change, so subtract it from the amount paid.' : null) });
};
const cap1 = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const METRIC = [['km', 'm', 1000, 'length'], ['m', 'cm', 100, 'length'], ['cm', 'mm', 10, 'length'], ['kg', 'g', 1000, 'mass'], ['L', 'mL', 1000, 'volume']];
const US = [['ft', 'in', 12], ['yd', 'ft', 3], ['lb', 'oz', 16], ['gal', 'qt', 4], ['qt', 'pt', 2], ['pt', 'cups', 2]];
const TIMEU = [['hours', 'minutes', 60], ['minutes', 'seconds', 60], ['days', 'hours', 24], ['weeks', 'days', 7]];
const units = (kind) => () => {
  const tip = 'Big unit to small unit: multiply (you need more of the small ones). Small unit to big unit: divide.';
  const us = R().key === 'us';
  const set = kind === 'len' ? (us ? [...METRIC.slice(0, 3), US[0], US[1], ['yd', 'in', 36]] : METRIC.slice(0, 3)) : kind === 'mass' ? (us ? [...METRIC.slice(3), ...US.slice(2), ['gal', 'pt', 8]] : METRIC.slice(3)) : kind === 'other' ? (R().key === 'us' ? [...US, ...TIMEU] : TIMEU) : METRIC;
  const [bigU, smallU, f] = pick(set);
  if (kind === 'compound') {
    const w = ri(1, 9), r = ri(1, f - 1), toSmall = Math.random() < 0.5;
    if (toSmall) return P(`<b>${w} ${bigU} ${r} ${smallU}</b> = ? ${smallU}`, num(w * f + r, { unit: smallU }), [`1 ${bigU} = ${fmt(f)} ${smallU}, so ${w} ${bigU} = ${fmt(w * f)} ${smallU}.`, `Add the extra ${r} ${smallU}: ${fmt(w * f)} + ${r} = <b>${fmt(w * f + r)} ${smallU}</b>.`], tip, { diagnose: (u) => (u.v === +`${w}${r}` && u.v !== w * f + r ? `You joined the digits together. Change the ${bigU} into ${smallU} first (× ${f}), then add.` : null) });
    const dp = String(f).length - 1;
    return P(`<b>${fmt(w * f + r)} ${smallU}</b> = ? ${bigU}<br><small>Give your answer as a decimal.</small>`, num((w * f + r) / f, { unit: bigU }), [`${fmt(f)} ${smallU} = 1 ${bigU}, so divide by ${fmt(f)}.`, `${fmt(w * f + r)} ÷ ${fmt(f)} = <b>${D(w * f + r, dp)} ${bigU}</b>`], tip, { answerText: D(w * f + r, dp) });
  }
  if (kind === 'decimal') {
    const tenths = ri(1, 99); if (Math.random() < 0.5) return P(`<b>${D(tenths, 1)} ${bigU}</b> = ? ${smallU}`, num((tenths * f) / 10, { unit: smallU }), [`1 ${bigU} = ${fmt(f)} ${smallU}.`, `Multiply: ${D(tenths, 1)} × ${fmt(f)} = <b>${fmt((tenths * f) / 10)} ${smallU}</b>.`], tip);
    const v = ri(1, 99) * (f / 10) || 5; const dp = String(f).length - 1;
    return P(`<b>${fmt(v)} ${smallU}</b> = ? ${bigU}`, num(v / f, { unit: bigU }), [`${fmt(f)} ${smallU} = 1 ${bigU}, so divide by ${fmt(f)}.`, `${fmt(v)} ÷ ${fmt(f)} = <b>${D(v, dp)} ${bigU}</b>`], tip, { answerText: D(v, dp) });
  }
  const n = ri(2, kind === 'other' ? 6 : 12);
  if (Math.random() < 0.6) return P(`<b>${n} ${bigU}</b> = ? ${smallU}`, num(n * f, { unit: smallU }), [`1 ${bigU.replace(/s$/, '')} = ${fmt(f)} ${smallU}.`, `${n} × ${fmt(f)} = <b>${fmt(n * f)} ${smallU}</b>`], tip, { diagnose: (u) => (u.v * f === n ? 'You divided. Going to a smaller unit needs more of them, so multiply.' : null) });
  return P(`<b>${fmt(n * f)} ${smallU}</b> = ? ${bigU}`, num(n, { unit: bigU }), [`${fmt(f)} ${smallU} = 1 ${bigU.replace(/s$/, '')}.`, `${fmt(n * f)} ÷ ${fmt(f)} = <b>${n} ${bigU}</b>`], tip);
};

const geo = (kind) => () => {
  const u = pick(['cm', 'm']), u2 = `${u}²`;
  const tip = 'Perimeter is the distance around the outside (add the sides). Area is the space inside (length × width), measured in square units.';
  if (kind === 'perim' || kind === 'area') {
    const sq = Math.random() < 0.25, w = ri(3, kind === 'area' ? 12 : 25), h = sq ? w : ri(2, kind === 'area' ? 12 : 20);
    const per = 2 * (w + h), ar = w * h, shape = sq ? 'square' : 'rectangle';
    if (kind === 'perim') return P(`Find the <b>perimeter</b> of this ${shape}.`, num(per, { unit: u }), [`Perimeter means the distance all the way around.`, sq ? `All 4 sides of a square are ${w} ${u}: 4 × ${w} = <b>${per} ${u}</b>.` : `Add all four sides: ${w} + ${h} + ${w} + ${h} = <b>${per} ${u}</b>. (Or 2 × (${w} + ${h}).)`], tip,
      { visual: rect(w, h, `${w} ${u}`, `${h} ${u}`), diagnose: (x) => (x.v === ar && ar !== per ? 'You found the area (the space inside). Perimeter is the distance around the edge.' : x.v === w + h ? 'You added only two sides. A rectangle has four sides.' : null) });
    return P(`Find the <b>area</b> of this ${shape}.`, num(ar, { unit: u2 }), [`Area of a rectangle = length × width.`, `${w} × ${h} = <b>${ar} ${u2}</b>`], tip,
      { visual: rect(w, h, `${w} ${u}`, `${h} ${u}`), diagnose: (x) => (x.v === per && ar !== per ? 'You found the perimeter (the distance around). Area is the space inside: length × width.' : x.v === w + h ? 'You added the sides. For area, multiply length by width.' : null) });
  }
  if (kind === 'missing') {
    const w = ri(3, 15), h = ri(2, 12);
    if (Math.random() < 0.5) return P(`A rectangle has an area of <b>${w * h} ${u2}</b>. Its length is <b>${w} ${u}</b>. What is its width?`, num(h, { unit: u }), [`Area = length × width, so width = area ÷ length.`, `${w * h} ÷ ${w} = <b>${h} ${u}</b>`], 'If you know the area and one side, divide to find the other side.');
    return P(`A rectangle has a perimeter of <b>${2 * (w + h)} ${u}</b>. Its length is <b>${w} ${u}</b>. What is its width?`, num(h, { unit: u }), [`Half the perimeter is one length plus one width: ${2 * (w + h)} ÷ 2 = ${w + h}.`, `Take away the length: ${w + h} − ${w} = <b>${h} ${u}</b>.`], 'Half of the perimeter = length + width. Subtract the side you know.',
      { diagnose: (x) => (x.v === 2 * (w + h) - w ? 'Remember there are two lengths and two widths. Halve the perimeter first.' : null) });
  }
  if (kind === 'composite') {
    const W = ri(6, 14), H = ri(5, 12), w = ri(2, W - 2), h = ri(2, H - 2), ar = W * H - w * h;
    return P('Find the <b>area</b> of this shape. All corners are right angles.', num(ar, { unit: u2 }), [`Imagine the full rectangle: ${W} × ${H} = ${W * H} ${u2}.`, `The missing corner is ${W} − ${W - w} = ${w} ${u} by ${H} − ${H - h} = ${h} ${u}: ${w} × ${h} = ${w * h} ${u2}.`, `Subtract: ${W * H} − ${w * h} = <b>${ar} ${u2}</b>. (You can also split the shape into two rectangles and add.)`], 'Split an L-shape into rectangles and add, or take the missing piece away from the big rectangle.',
      { visual: lshape(W, H, w, h, u), diagnose: (x) => (x.v === W * H ? 'That is the area of the whole rectangle. Take away the corner that is missing.' : null) });
  }
  const b = ri(3, 16), h = ri(2, 12) * (b % 2 ? 2 : 1), ar = (b * h) / 2;
  return P('Find the <b>area</b> of this triangle.', num(ar, { unit: u2 }), [`Area of a triangle = ½ × base × height.`, `½ × ${b} × ${h} = ½ × ${b * h} = <b>${ar} ${u2}</b>`], 'A triangle is half of a rectangle with the same base and height, so remember to halve.',
    { visual: triangle(b, h, u), diagnose: (x) => (x.v === b * h ? 'You found base × height. A triangle is half of that.' : null) });
};

const volume = (kind) => () => {
  const u = 'cm', u3 = 'cm³';
  const tip = 'Volume of a cuboid = length × width × height, measured in cubic units.';
  if (kind === 1) { const l = ri(2, 12), w = ri(2, 9), h = ri(2, 9); return P('Find the <b>volume</b> of this cuboid.', num(l * w * h, { unit: u3 }), [`Volume = length × width × height.`, `${l} × ${w} × ${h} = ${l * w} × ${h} = <b>${l * w * h} ${u3}</b>`], tip, { visual: cuboid(l, w, h, u), diagnose: (x) => (x.v === l + w + h ? 'You added the edges. For volume, multiply all three.' : x.v === l * w ? 'That is the area of the base. Multiply by the height too.' : null) }); }
  if (kind === 2) {
    if (Math.random() < 0.4) { const s = ri(2, 10); return P(`A cube has edges of <b>${s} ${u}</b>. What is its volume?`, num(s ** 3, { unit: u3 }), [`All edges of a cube are equal, so volume = ${s} × ${s} × ${s}.`, `${s} × ${s} = ${s * s}, and ${s * s} × ${s} = <b>${s ** 3} ${u3}</b>`], tip, { diagnose: (x) => (x.v === 3 * s ? `${s} × 3 is not the same as ${s} × ${s} × ${s}.` : null) }); }
    const l = ri(3, 12), w = ri(2, 9), h = ri(2, 9);
    return P(`A cuboid has a volume of <b>${l * w * h} ${u3}</b>. It is <b>${l} ${u}</b> long and <b>${w} ${u}</b> wide. How high is it?`, num(h, { unit: u }), [`Base area = ${l} × ${w} = ${l * w} cm².`, `Height = volume ÷ base area = ${l * w * h} ÷ ${l * w} = <b>${h} ${u}</b>.`], 'Volume = base area × height, so height = volume ÷ base area.');
  }
  const l = ri(2, 8) * 10, w = ri(2, 6) * 10, h = ri(2, 6) * 5, v = l * w * h, lit = R().l;
  return P(`A rectangular tank is <b>${l} cm</b> long, <b>${w} cm</b> wide and <b>${h} cm</b> high. How many <b>${lit}s</b> of water does it hold when full? (1 ${lit} = 1000 cm³)`, num(v / 1000, { unit: 'L' }), [`Volume = ${l} × ${w} × ${h} = ${fmt(v)} cm³.`, `1000 cm³ = 1 ${lit}, so divide by 1000: <b>${v / 1000} L</b>.`], `Find the volume in cm³ first, then divide by 1000 to change to ${lit}s.`, { diagnose: (x) => (x.v === v ? `That is the volume in cm³. Divide by 1000 to get ${lit}s.` : null) });
};

const angles = (kind) => () => {
  if (kind === 'type') {
    const types = [['acute', () => ri(5, 89), 'less than 90°'], ['right', () => 90, 'exactly 90°'], ['obtuse', () => ri(91, 179), 'between 90° and 180°'], ['straight', () => 180, 'exactly 180°'], ['reflex', () => ri(181, 359), 'between 180° and 360°']];
    const [nm, g, why] = pick(types), a = g();
    return P(`What type of angle is <b>${a}°</b>?`, mc(nm, types.map((t) => t[0]).filter((t) => t !== nm).sort(() => Math.random() - 0.5)), [`Compare with 90° (a right angle) and 180° (a straight line).`, `${a}° is ${why}, so it is <b>${nm === 'acute' || nm === 'obtuse' ? 'an' : 'a'} ${nm} angle</b>.`], 'Acute is less than 90°. Right is 90°. Obtuse is between 90° and 180°. Straight is 180°. Reflex is more than 180°.');
  }
  if (kind === 'line') { const a = ri(2, 34) * 5; return P('Find the missing angle on the straight line.', num(180 - a, { unit: '°' }), [`Angles on a straight line add up to <b>180°</b>.`, `180 − ${a} = <b>${180 - a}°</b>`], 'Angles on a straight line always add up to 180°.', { visual: lineAngle(a), diagnose: (u) => (u.v === 90 - a ? 'A straight line is 180°, not 90°.' : u.v === 360 - a ? 'A straight line is 180°. 360° is a full turn.' : null) }); }
  if (kind === 'triangle') { const a = ri(4, 20) * 5, b = ri(4, Math.min(22, (170 - a) / 5)) * 5; return P('Find the missing angle in the triangle.', num(180 - a - b, { unit: '°' }), [`The three angles in a triangle add up to <b>180°</b>.`, `Add the two you know: ${a} + ${b} = ${a + b}.`, `180 − ${a + b} = <b>${180 - a - b}°</b>`], 'The angles in any triangle add up to 180°. Add the ones you know and subtract from 180.', { visual: triAngles(a, b), diagnose: (u) => (u.v === 360 - a - b ? 'The angles in a triangle add up to 180°, not 360°.' : null) }); }
  if (Math.random() < 0.5) { const a = ri(8, 22) * 5, b = ri(8, 22) * 5, c = ri(4, 16) * 5; return P(`Three angles meet at a point: <b>${a}°</b>, <b>${b}°</b> and <b>${c}°</b>. Find the fourth angle.`, num(360 - a - b - c, { unit: '°' }), [`Angles at a point make a full turn: <b>360°</b>.`, `${a} + ${b} + ${c} = ${a + b + c}.`, `360 − ${a + b + c} = <b>${360 - a - b - c}°</b>`], 'Angles around a point add up to 360°. The angles in a quadrilateral also add up to 360°.'); }
  const a = ri(12, 24) * 5, b = ri(12, 24) * 5, c = ri(10, 20) * 5;
  return P(`Three angles of a quadrilateral are <b>${a}°</b>, <b>${b}°</b> and <b>${c}°</b>. Find the fourth angle.`, num(360 - a - b - c, { unit: '°' }), [`The four angles of a quadrilateral add up to <b>360°</b>.`, `${a} + ${b} + ${c} = ${a + b + c}.`, `360 − ${a + b + c} = <b>${360 - a - b - c}°</b>`], 'Angles around a point add up to 360°. The angles in a quadrilateral also add up to 360°.', { diagnose: (u) => (u.v === 180 - (a + b + c) + 180 ? null : u.v === Math.abs(180 - a - b - c) ? 'A quadrilateral has four angles that add up to 360°, not 180°.' : null) });
};

const SHAPES2 = [['triangle', 3], ['square', 4], ['rectangle', 4], ['pentagon', 5], ['hexagon', 6], ['octagon', 8], ['rhombus', 4]];
const SHAPES3 = [['cube', 6, 12, 8], ['cuboid', 6, 12, 8], ['square-based pyramid', 5, 8, 5], ['triangular prism', 5, 9, 6], ['cylinder', 3, 2, 0], ['cone', 2, 1, 1]];
const shapes = (kind) => () => {
  if (kind === 2) { const [nm, s] = pick(SHAPES2), corner = Math.random() < 0.4; return P(`How many <b>${corner ? 'corners (vertices)' : 'sides'}</b> does a <b>${nm}</b> have?`, num(s), [`A ${nm} has <b>${s}</b> straight sides and ${s} corners.`, 'In flat shapes with straight sides, the number of corners equals the number of sides.'], 'Tri- means 3, quad- means 4, penta- means 5, hexa- means 6, octa- means 8.'); }
  const [nm, f, e, v] = pick(SHAPES3.slice(0, 4)), w = ri(0, 2), what = ['faces', 'edges', 'vertices (corners)'][w], val = [f, e, v][w];
  return P(`How many <b>${what}</b> does a <b>${nm}</b> have?`, num(val), [`A ${nm} has ${f} faces, ${e} edges and ${v} vertices.`, `So the number of ${what} is <b>${val}</b>.`], 'Faces are the flat surfaces, edges are the lines where two faces meet, and vertices are the corner points. Picture a real box and count.');
};

export default [
  { id: 'time', name: 'Telling time', icon: '🕒', strand: 'Measurement & Geometry', grades: [1, 4],
    levels: [{ name: "O'clock and half past", gen: time('read1') }, { name: 'To 5 minutes', gen: time('read5') }, { name: 'To the minute', gen: time('read') }, { name: 'End times', gen: time('elapsed') }, { name: 'How long between', gen: time('between') }, { name: '24-hour time', gen: time('24') }] },
  { id: 'money', name: 'Money', icon: '💰', strand: 'Measurement & Geometry', grades: [1, 4],
    levels: [{ name: 'Whole amounts', gen: moneySkill('whole') }, { name: 'Adding prices', gen: moneySkill('cents') }, { name: 'Giving change', gen: moneySkill('change') }, { name: 'Two-step shopping', gen: moneySkill('two') }] },
  { id: 'unit-conversion', name: 'Converting units', icon: '📏', strand: 'Measurement & Geometry', grades: [2, 6],
    levels: [{ name: 'Length', gen: units('len') }, { name: 'Mass and volume', gen: units('mass') }, { name: 'Time and other units', gen: units('other') }, { name: 'Mixed units', gen: units('compound') }, { name: 'With decimals', gen: units('decimal') }] },
  { id: 'perimeter-area', name: 'Perimeter and area', icon: '🟦', strand: 'Measurement & Geometry', grades: [3, 6],
    levels: [{ name: 'Perimeter', gen: geo('perim') }, { name: 'Area of rectangles', gen: geo('area') }, { name: 'Find the missing side', gen: geo('missing') }, { name: 'L-shapes', gen: geo('composite') }, { name: 'Triangles', gen: geo('triangle') }] },
  { id: 'volume', name: 'Volume', icon: '🧊', strand: 'Measurement & Geometry', grades: [5, 6],
    levels: [{ name: 'Cuboids', gen: volume(1) }, { name: 'Cubes and missing edges', gen: volume(2) }, { name: 'Tanks and capacity', gen: volume(3) }] },
  { id: 'angles', name: 'Angles', icon: '📐', strand: 'Measurement & Geometry', grades: [4, 6],
    levels: [{ name: 'Types of angles', gen: angles('type') }, { name: 'On a straight line', gen: angles('line') }, { name: 'In a triangle', gen: angles('triangle') }, { name: 'Full turns and quadrilaterals', gen: angles('four') }] },
  { id: 'shapes', name: 'Shapes', icon: '🔷', strand: 'Measurement & Geometry', grades: [1, 3],
    levels: [{ name: 'Flat shapes', gen: shapes(2) }, { name: 'Solid shapes', gen: shapes(3) }] },
];
