// Small inline SVG pictures used in questions and explanations.
const svg = (w, h, body, cls = '') =>
  `<svg class="viz ${cls}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-hidden="true">${body}</svg>`;
const FILL = '#7c5cff', EMPTY = '#ffffff', LINE = '#1f2544';

export const fracBar = (n, d) => {
  const W = 280, H = 46, pw = W / d;
  let b = '';
  for (let i = 0; i < d; i++) {
    b += `<rect x="${2 + i * pw}" y="2" width="${pw}" height="${H}" fill="${i < n ? FILL : EMPTY}" stroke="${LINE}" stroke-width="2"/>`;
  }
  return svg(W + 4, H + 4, b);
};

export const fracPie = (n, d) => {
  const r = 58, c = 62;
  let b = `<circle cx="${c}" cy="${c}" r="${r}" fill="${EMPTY}" stroke="${LINE}" stroke-width="2"/>`;
  for (let i = 0; i < d; i++) {
    const a0 = (i / d) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / d) * 2 * Math.PI - Math.PI / 2;
    const x0 = c + r * Math.cos(a0), y0 = c + r * Math.sin(a0), x1 = c + r * Math.cos(a1), y1 = c + r * Math.sin(a1);
    b += `<path d="M${c},${c} L${x0.toFixed(2)},${y0.toFixed(2)} A${r},${r} 0 0 1 ${x1.toFixed(2)},${y1.toFixed(2)} Z" fill="${i < n ? FILL : EMPTY}" stroke="${LINE}" stroke-width="2"/>`;
  }
  return svg(124, 124, b);
};

export const clock = (h, m) => {
  const c = 70, r = 64;
  let b = `<circle cx="${c}" cy="${c}" r="${r}" fill="#fff" stroke="${LINE}" stroke-width="4"/>`;
  for (let i = 1; i <= 12; i++) {
    const a = (i / 12) * 2 * Math.PI - Math.PI / 2;
    b += `<text x="${(c + (r - 14) * Math.cos(a)).toFixed(1)}" y="${(c + (r - 14) * Math.sin(a) + 5).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="${LINE}">${i}</text>`;
  }
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * 2 * Math.PI, len = i % 5 === 0 ? 5 : 2.5;
    b += `<line x1="${(c + (r - 1) * Math.sin(a)).toFixed(1)}" y1="${(c - (r - 1) * Math.cos(a)).toFixed(1)}" x2="${(c + (r - 1 - len) * Math.sin(a)).toFixed(1)}" y2="${(c - (r - 1 - len) * Math.cos(a)).toFixed(1)}" stroke="${LINE}" stroke-width="${i % 5 === 0 ? 2 : 1}"/>`;
  }
  const ma = (m / 60) * 2 * Math.PI, ha = (((h % 12) + m / 60) / 12) * 2 * Math.PI;
  b += `<line x1="${c}" y1="${c}" x2="${(c + 30 * Math.sin(ha)).toFixed(1)}" y2="${(c - 30 * Math.cos(ha)).toFixed(1)}" stroke="${LINE}" stroke-width="5" stroke-linecap="round"/>`;
  b += `<line x1="${c}" y1="${c}" x2="${(c + 44 * Math.sin(ma)).toFixed(1)}" y2="${(c - 44 * Math.cos(ma)).toFixed(1)}" stroke="${FILL}" stroke-width="3.5" stroke-linecap="round"/>`;
  b += `<circle cx="${c}" cy="${c}" r="4" fill="${LINE}"/>`;
  return svg(140, 140, b);
};

const label = (x, y, t, anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="14" font-weight="700" fill="${LINE}">${t}</text>`;

export const rect = (w, h, wl, hl) => {
  const max = 170, s = max / Math.max(w, h * 1.4);
  const W = Math.max(60, w * s), H = Math.max(40, h * s);
  return svg(W + 90, H + 44, `<rect x="45" y="8" width="${W}" height="${H}" fill="#ede8ff" stroke="${LINE}" stroke-width="2.5"/>` +
    label(45 + W / 2, H + 28, wl) + label(40, 8 + H / 2 + 5, hl, 'end'));
};

// L-shape: big rectangle W x H with a w x h notch cut from the top-right corner.
export const lshape = (W, H, w, h, u) => {
  const s = 150 / Math.max(W, H);
  const X = 50, Y = 24, a = W * s, b = H * s, c = w * s, d = h * s;
  const pts = [[X, Y], [X + a - c, Y], [X + a - c, Y + d], [X + a, Y + d], [X + a, Y + b], [X, Y + b]];
  return svg(a + 110, b + 56,
    `<polygon points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="#ede8ff" stroke="${LINE}" stroke-width="2.5"/>` +
    label(X + a / 2, Y + b + 20, `${W} ${u}`) + label(X - 6, Y + b / 2 + 5, `${H} ${u}`, 'end') +
    label(X + (a - c) / 2, Y - 8, `${W - w} ${u}`) + label(X + a + 6, Y + d + (b - d) / 2 + 5, `${H - h} ${u}`, 'start'));
};

export const triangle = (base, height, u) => {
  const s = 150 / Math.max(base, height), B = base * s, H = Math.max(50, height * s);
  const X = 20, Y = 10, ax = X + B * 0.35;
  return svg(B + 90, H + 44,
    `<polygon points="${X},${Y + H} ${X + B},${Y + H} ${ax},${Y}" fill="#ede8ff" stroke="${LINE}" stroke-width="2.5"/>` +
    `<line x1="${ax}" y1="${Y}" x2="${ax}" y2="${Y + H}" stroke="${LINE}" stroke-width="1.5" stroke-dasharray="5 4"/>` +
    label(X + B / 2, Y + H + 20, `${base} ${u}`) + label(ax + 6, Y + H / 2, `${height} ${u}`, 'start'));
};

export const triAngles = (a, b) =>
  svg(240, 130, `<polygon points="20,110 220,110 90,18" fill="#ede8ff" stroke="${LINE}" stroke-width="2.5"/>` +
    label(50, 103, `${a}°`) + label(188, 103, `${b}°`) + label(92, 48, '?'));

export const lineAngle = (a) => {
  const rad = (a * Math.PI) / 180, x = 120 + 85 * Math.cos(rad), y = 100 - 85 * Math.sin(rad);
  return svg(240, 120, `<line x1="10" y1="100" x2="230" y2="100" stroke="${LINE}" stroke-width="2.5"/>` +
    `<line x1="120" y1="100" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${LINE}" stroke-width="2.5"/>` +
    label(a < 90 ? 168 : 178, 92, `${a}°`) + label(a < 90 ? 78 : 62, 92, '?'));
};

export const barChart = (labels, values, step) => {
  const top = Math.ceil(Math.max(...values) / step) * step, H = 130, X = 38, bw = 34, gap = 16;
  const W = X + labels.length * (bw + gap) + 10;
  let b = '';
  for (let v = 0; v <= top; v += step) {
    const y = 10 + H - (v / top) * H;
    b += `<line x1="${X}" y1="${y}" x2="${W - 4}" y2="${y}" stroke="#d5d8e8" stroke-width="1"/>` +
      `<text x="${X - 6}" y="${y + 4}" text-anchor="end" font-size="11" fill="${LINE}">${v}</text>`;
  }
  labels.forEach((l, i) => {
    const h = (values[i] / top) * H, x = X + gap / 2 + i * (bw + gap);
    b += `<rect x="${x}" y="${10 + H - h}" width="${bw}" height="${h}" fill="${FILL}" rx="3"/>` +
      `<text x="${x + bw / 2}" y="${H + 26}" text-anchor="middle" font-size="11" font-weight="700" fill="${LINE}">${l}</text>`;
  });
  b += `<line x1="${X}" y1="10" x2="${X}" y2="${10 + H}" stroke="${LINE}" stroke-width="2"/><line x1="${X}" y1="${10 + H}" x2="${W - 4}" y2="${10 + H}" stroke="${LINE}" stroke-width="2"/>`;
  return svg(W, H + 34, b);
};

export const dots = (rows, cols) => {
  let b = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) b += `<circle cx="${9 + c * 18}" cy="${9 + r * 18}" r="6.5" fill="${FILL}"/>`;
  return svg(cols * 18, rows * 18, b, 'dots');
};

export const cuboid = (l, w, h, u) => {
  const s = 110 / Math.max(l, h, w), L = Math.max(50, l * s), H = Math.max(36, h * s), d = Math.max(18, w * s * 0.45);
  const X = 14, Y = 14 + d;
  return svg(L + d + 80, H + d + 44,
    `<polygon points="${X},${Y} ${X + d},${Y - d} ${X + L + d},${Y - d} ${X + L},${Y}" fill="#d9d0ff" stroke="${LINE}" stroke-width="2"/>` +
    `<polygon points="${X + L},${Y} ${X + L + d},${Y - d} ${X + L + d},${Y + H - d} ${X + L},${Y + H}" fill="#c7baff" stroke="${LINE}" stroke-width="2"/>` +
    `<rect x="${X}" y="${Y}" width="${L}" height="${H}" fill="#ede8ff" stroke="${LINE}" stroke-width="2"/>` +
    label(X + L / 2, Y + H + 18, `${l} ${u}`) + label(X + L + d + 6, Y + H / 2 - d / 2 + 5, `${h} ${u}`, 'start') +
    label(X + L + d / 2 + 8, Y + H - d / 2 + 16, `${w} ${u}`, 'start'));
};

// Number line from lo to hi. marks: [{ v, label, hi }]; jumps: [{ from, to, label }] drawn as arcs.
export const numberLine = (lo, hi, marks = [], jumps = [], { step = null } = {}) => {
  const W = 420, X0 = 20, X1 = W - 20, y = jumps.length ? 78 : 40, span = hi - lo || 1;
  const x = (v) => X0 + ((v - lo) / span) * (X1 - X0);
  const st = step || (span <= 24 ? 1 : span <= 60 ? 5 : span <= 240 ? 10 : span <= 1200 ? 100 : 1000);
  let b = `<line x1="${X0 - 8}" y1="${y}" x2="${X1 + 8}" y2="${y}" stroke="${LINE}" stroke-width="2"/>`;
  for (let v = Math.ceil(lo / st) * st; v <= hi; v += st) b += `<line x1="${x(v).toFixed(1)}" y1="${y - 6}" x2="${x(v).toFixed(1)}" y2="${y + 6}" stroke="${LINE}" stroke-width="1.5"/>`;
  for (const j of jumps) {
    const a = x(j.from), c = x(j.to), m = (a + c) / 2, h = Math.min(46, 14 + Math.abs(c - a) / 4);
    b += `<path d="M${a.toFixed(1)},${y - 4} Q${m.toFixed(1)},${(y - h * 1.6).toFixed(1)} ${c.toFixed(1)},${y - 4}" fill="none" stroke="${FILL}" stroke-width="2.5"/>` +
      `<polygon points="${c.toFixed(1)},${y - 3} ${(c + (c > a ? -8 : 8)).toFixed(1)},${y - 9} ${(c + (c > a ? -3 : 3)).toFixed(1)},${y - 12}" fill="${FILL}"/>` +
      `<text x="${m.toFixed(1)}" y="${(y - h * 0.85 - 4).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="${FILL}">${j.label}</text>`;
  }
  for (const mk of marks) {
    b += `<circle cx="${x(mk.v).toFixed(1)}" cy="${y}" r="${mk.hi ? 6 : 4.5}" fill="${mk.hi ? FILL : LINE}"/>` +
      `<text x="${x(mk.v).toFixed(1)}" y="${y + 24}" text-anchor="middle" font-size="13" font-weight="${mk.hi ? 800 : 600}" fill="${mk.hi ? FILL : LINE}">${mk.label}</text>`;
  }
  return svg(W, y + 34, b, 'nline');
};

// Bar model: rows of equal units. rows: [{ label, units, extra }] (extra = a part of a different
// size on the end, labelled). `total` labels a brace on the right.
export const barModel = (rows, total = '', { unitW = null, extraLabel = '' } = {}) => {
  const maxU = Math.max(...rows.map((r) => r.units + (r.extra ? 0.6 : 0)));
  const U = unitW || Math.min(52, 260 / maxU), X = 70, H = 28, G = 12;
  let b = '', widest = 0;
  rows.forEach((r, i) => {
    const y = 8 + i * (H + G);
    b += `<text x="${X - 8}" y="${y + H / 2 + 5}" text-anchor="end" font-size="13" font-weight="700" fill="${LINE}">${r.label}</text>`;
    for (let u = 0; u < r.units; u++) b += `<rect x="${X + u * U}" y="${y}" width="${U}" height="${H}" fill="#ede8ff" stroke="${LINE}" stroke-width="2"/>`;
    let end = X + r.units * U;
    if (r.extra) { const w = U * 0.6; b += `<rect x="${end}" y="${y}" width="${w}" height="${H}" fill="#ffe7a3" stroke="${LINE}" stroke-width="2"/><text x="${end + w / 2}" y="${y + H / 2 + 5}" text-anchor="middle" font-size="11" font-weight="700" fill="${LINE}">${r.extra}</text>`; end += w; }
    widest = Math.max(widest, end);
  });
  const Ht = rows.length * (H + G) - G + 8;
  if (total) b += `<path d="M${widest + 8},8 q8,0 8,8 v${Ht / 2 - 16} l6,6 l-6,6 v${Ht / 2 - 16} q0,8 -8,8" fill="none" stroke="${LINE}" stroke-width="1.5"/><text x="${widest + 26}" y="${8 + Ht / 2 + 4}" font-size="14" font-weight="800" fill="${FILL}">${total}</text>`;
  return svg(widest + (total ? 90 : 12), Ht + 12, b, 'bars');
};

// Area model for a × b: each number split into place value parts.
export const areaModel = (a, b) => {
  const parts = (n) => String(n).split('').map((d, i, s) => +d * 10 ** (s.length - 1 - i)).filter(Boolean);
  const A = parts(a), B = parts(b), X = 46, Y = 26;
  const sc = (arr, total) => arr.map((v) => Math.max(46, (v / total) * 300));
  const ws = sc(A, a), hs = sc(B, b).map((h) => Math.min(h, 120));
  let s = '', x = X;
  A.forEach((va, i) => {
    s += `<text x="${x + ws[i] / 2}" y="${Y - 8}" text-anchor="middle" font-size="13" font-weight="700" fill="${LINE}">${va}</text>`;
    let y = Y;
    B.forEach((vb, j) => {
      s += `<rect x="${x}" y="${y}" width="${ws[i]}" height="${hs[j]}" fill="${(i + j) % 2 ? '#ede8ff' : '#dcd3ff'}" stroke="${LINE}" stroke-width="2"/>` +
        `<text x="${x + ws[i] / 2}" y="${y + hs[j] / 2 + 5}" text-anchor="middle" font-size="13" font-weight="800" fill="${LINE}">${(va * vb).toLocaleString('en')}</text>`;
      if (i === 0) s += `<text x="${X - 8}" y="${y + hs[j] / 2 + 5}" text-anchor="end" font-size="13" font-weight="700" fill="${LINE}">${vb}</text>`;
      y += hs[j];
    });
    x += ws[i];
  });
  return svg(x + 8, Y + hs.reduce((p, c) => p + c, 0) + 8, s, 'area');
};

// Fraction bars stacked to compare or add, all the same width. bars: [[n, d, label]]
export const fracBars = (bars, W = 240) => {
  let b = '';
  bars.forEach(([n, d, lab], r) => {
    const y = 4 + r * 34, pw = W / d;
    for (let i = 0; i < d; i++) b += `<rect x="${70 + i * pw}" y="${y}" width="${pw}" height="26" fill="${i < n ? FILL : EMPTY}" stroke="${LINE}" stroke-width="1.5"/>`;
    if (n > d) { /* more than a whole: note it */ }
    b += `<text x="62" y="${y + 18}" text-anchor="end" font-size="13" font-weight="700" fill="${LINE}">${lab}</text>`;
  });
  return svg(W + 76, bars.length * 34 + 6, b, 'fbars');
};

// Tens rods and ones cubes for small place value numbers.
export const baseTen = (n) => {
  const t = Math.floor(n / 10), o = n % 10;
  let b = '';
  for (let i = 0; i < t; i++) { b += `<rect x="${4 + i * 16}" y="4" width="12" height="100" fill="#dcd3ff" stroke="${LINE}" stroke-width="1.5"/>`; for (let k = 1; k < 10; k++) b += `<line x1="${4 + i * 16}" y1="${4 + k * 10}" x2="${16 + i * 16}" y2="${4 + k * 10}" stroke="${LINE}" stroke-width="0.7"/>`; }
  const ox = 10 + t * 16;
  for (let i = 0; i < o; i++) b += `<rect x="${ox + (i % 3) * 14}" y="${62 + Math.floor(i / 3) * 14 - (o > 6 ? 14 : 0)}" width="12" height="12" fill="#ffe7a3" stroke="${LINE}" stroke-width="1.5"/>`;
  return svg(ox + 46, 108, b, 'b10');
};
