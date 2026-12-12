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
