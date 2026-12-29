// Moss & Ember drawing kit. Everything is drawn from shapes; there are no image files.
(function (root) {
'use strict';
const TAU = Math.PI * 2, INK = '#142e30', DEEP = '#0b1c22', LINEN = '#fff3d7', EMBER = '#ffbc62', MOSS = '#a8d29d', WATER = '#9fd6dd', DANGER = '#ff9183';
const rnd = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mixes = new Map();
function mix(a, b, t) { const key = a + b + t; let v = mixes.get(key); if (!v) { const x = hex(a), y = hex(b); v = '#' + x.map((n, i) => Math.round(n + (y[i] - n) * t).toString(16).padStart(2, '0')).join(''); if (mixes.size > 4000) mixes.clear(); mixes.set(key, v); } return v; }
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const paths = new Map(), entry = d => { let e = paths.get(d); if (!e) { if (paths.size > 6000) paths.clear(); paths.set(d, e = { p: new Path2D(d), n: 0, o: null }); } return e; }, P = d => entry(d).p;
// Filling a shape costs about half as much as stroking it. So a solid shape that is drawn often has its fattened outline worked out once, and that is filled where its edge used to be stroked.
// The two look the same because the shape's own colour goes on top. Shapes with holes, gaps or crossings, and anything see-through, are still stroked.
const OFTEN = 24, turnOf = (a, b) => { let t = b - a; while (t > Math.PI) t -= TAU; while (t < -Math.PI) t += TAU; return t; };
function pieces(d, open) { // every curve as short runs of [from x, y, to x, y, direction at each end], one list for each part. A shape must close every part and a line must close none, or it is null
  const T = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || [], parts = []; let i = 0, c = '', x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0, was = '', list = null, shut = true; const n = () => +T[i++];
  const curve = (x1, y1, x2, y2, x3, y3) => { const at = t => { const u = 1 - t; return [u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3]; }, dir = t => { const u = 1 - t; let a = u * u * (x1 - x) + 2 * u * t * (x2 - x1) + t * t * (x3 - x2), b = u * u * (y1 - y) + 2 * u * t * (y2 - y1) + t * t * (y3 - y2); if (Math.abs(a) + Math.abs(b) < 1e-6) { a = t < .5 ? x2 - x : x3 - x1; b = t < .5 ? y2 - y : y3 - y1; } return Math.atan2(b, a); };
    const step = (t0, a0, t1, a1, deep) => { const tm = (t0 + t1) / 2, am = dir(tm); const p = at(t0), q = at(t1), c = at(tm), t = turnOf(a0, a1); let off = 9; if (Math.abs(t) > .02) { const m = ((q[0] - p[0]) * Math.sin(a1) - (q[1] - p[1]) * Math.cos(a1)) / Math.sin(t); if (m > 0) off = Math.hypot((p[0] + q[0]) / 4 + (p[0] + Math.cos(a0) * m) / 2 - c[0], (p[1] + q[1]) / 4 + (p[1] + Math.sin(a0) * m) / 2 - c[1]); } else off = Math.hypot((p[0] + q[0]) / 2 - c[0], (p[1] + q[1]) / 2 - c[1]);
      if (deep < 6 && (deep < 1 || off > .03 || Math.abs(turnOf(a0, am)) + Math.abs(turnOf(am, a1)) > .7)) { step(t0, a0, tm, am, deep + 1); step(tm, am, t1, a1, deep + 1); } else { if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 1e-4) list.push([p[0], p[1], q[0], q[1], a0, a1]); } }; step(0, dir(0), 1, dir(1), 0); x = x3; y = y3; };
  const line = (X, Y) => { if (Math.hypot(X - x, Y - y) > 1e-4) { const a = Math.atan2(Y - y, X - x); list.push([x, y, X, Y, a, a]); } x = X; y = Y; };
  const arc = (rx, ry, big, way, X, Y) => { let dx = (x - X) / 2 / rx, dy = (y - Y) / 2 / ry, q = dx * dx + dy * dy; if (q > 1) { rx *= Math.sqrt(q); ry *= Math.sqrt(q); dx /= Math.sqrt(q); dy /= Math.sqrt(q); q = 1; } const s = Math.sqrt(Math.max(0, 1 / q - 1)) * (big === way ? -1 : 1), cx = s * dy, cy = -s * dx, a0 = Math.atan2(dy - cy, dx - cx); let sw = Math.atan2(-dy - cy, -dx - cx) - a0; if (way && sw < 0) sw += TAU; if (!way && sw > 0) sw -= TAU; if (Math.abs(sw) < 1e-9) sw = way ? Math.PI : -Math.PI;
    const ox = (x + X) / 2 + cx * rx, oy = (y + Y) / 2 + cy * ry, m = Math.ceil(Math.abs(sw) / .8), k = 4 / 3 * Math.tan(sw / m / 4); for (let j = 0; j < m; j++) { const a = a0 + sw * j / m, b = a + sw / m, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); curve(ox + rx * (ca - k * sa), oy + ry * (sa + k * ca), ox + rx * (cb + k * sb), oy + ry * (sb - k * cb), ox + rx * cb, oy + ry * sb); } x = X; y = Y; };
  while (i < T.length) {
    if (/[a-zA-Z]/.test(T[i])) c = T[i++]; else if (c === 'M') c = 'L'; else if (c === 'm') c = 'l'; const C = c.toUpperCase(), r = c !== C, X = r ? x : 0, Y = r ? y : 0;
    if (C === 'M') { if (list && list.length && !shut && !open) return null; x = X + n(); y = Y + n(); sx = x; sy = y; parts.push(list = []); shut = false; }
    else if (C === 'Z') { if (open) return null; line(sx, sy); shut = true; } else if (!list || shut) return null;
    else if (C === 'L') line(X + n(), Y + n()); else if (C === 'H') line(X + n(), y); else if (C === 'V') line(x, Y + n());
    else if (C === 'C') { const a = [n(), n(), n(), n(), n(), n()]; px = X + a[2]; py = Y + a[3]; curve(X + a[0], Y + a[1], px, py, X + a[4], Y + a[5]); }
    else if (C === 'S') { const a = [n(), n(), n(), n()], u = /[CS]/i.test(was) ? 2 * x - px : x, v = /[CS]/i.test(was) ? 2 * y - py : y; px = X + a[0]; py = Y + a[1]; curve(u, v, px, py, X + a[2], Y + a[3]); }
    else if (C === 'Q' || C === 'T') { let u, v; if (C === 'Q') { u = X + n(); v = Y + n(); } else { u = /[QT]/i.test(was) ? 2 * x - px : x; v = /[QT]/i.test(was) ? 2 * y - py : y; } const e = X + n(), f = Y + n(); px = u; py = v; curve(x + (u - x) * 2 / 3, y + (v - y) * 2 / 3, e + (u - e) * 2 / 3, f + (v - f) * 2 / 3, e, f); }
    else if (C === 'A') { const rx = n(), ry = n(), tilt = n(), big = n(), way = n(), e = X + n(), f = Y + n(); if (tilt || !rx || !ry) return null; arc(rx, ry, big, way, e, f); }
    else return null; was = c;
  }
  if (open) return parts.some(l => !l.length) ? null : parts; if (list && list.length && !shut) return null; return parts.filter(l => l.length > 1);
}
function fat(d, by, open) { // the outline of shape d, by units bigger all round with round corners, or of a line that thick each side; 0 if it has to be stroked
  const parts = pieces(d, open); if (!parts || !parts.length) return 0; const N = v => Math.round(v * 1000) / 1000, sizes = []; let out = '', way = 0;
  for (const l of parts) {
    if (open) { for (let i = l.length - 1; i >= 0; i--) { const [a, b, c, e, f, h] = l[i]; l.push([c, e, a, b, h + Math.PI, f + Math.PI]); } way = 1; } else {
    let area = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [a, b, c, e] of l) { area += a * e - c * b; x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); } const s = area > 0 ? 1 : -1; if (Math.abs(area) < .5) return 0;
    for (const o of sizes) if (o.s !== s && x0 < o.x1 && x1 > o.x0 && y0 < o.y1 && y1 > o.y0) return 0; sizes.push({ s, x0, x1, y0, y1 }); if (way && s !== way) { l.reverse(); for (const q of l) { const [a, b, c, e, f, h] = q; q[0] = c; q[1] = e; q[2] = a; q[3] = b; q[4] = h + Math.PI; q[5] = f + Math.PI; } } else way = s;
    for (let i = 0; i < l.length; i++) for (let j = i + 2; j < l.length; j++) { if (!i && j === l.length - 1) continue; const [a, b, c, e] = l[i], [f, h, m, o] = l[j], z = (p, q, r, t, u, v) => (r - p) * (v - q) - (t - q) * (u - p); if (z(a, b, c, e, f, h) * z(a, b, c, e, m, o) < 0 && z(f, h, m, o, a, b) * z(f, h, m, o, c, e) < 0) return 0; }
    }
    const off = (x, y, a) => [x + Math.sin(a) * by * way, y - Math.cos(a) * by * way], to = (p, a, q, b) => { const t = turnOf(a, b); if (Math.abs(t) < .02 || Math.abs(t) > 2.4) return `L${N(q[0])} ${N(q[1])}`; const dx = q[0] - p[0], dy = q[1] - p[1], m = (dx * Math.sin(b) - dy * Math.cos(b)) / Math.sin(t); return m > 0 && m < 200 ? `Q${N(p[0] + Math.cos(a) * m)} ${N(p[1] + Math.sin(a) * m)} ${N(q[0])} ${N(q[1])}` : `L${N(q[0])} ${N(q[1])}`; };
    l.forEach((q, i) => { const p = off(q[0], q[1], q[4]), e = off(q[2], q[3], q[5]); if (!i) out += `M${N(p[0])} ${N(p[1])}`; out += to(p, q[4], e, q[5]); const nx = l[(i + 1) % l.length], u0 = turnOf(q[5], nx[4]) * way, t = u0 < -3.1 ? Math.PI : u0, w = off(nx[0], nx[1], nx[4]); if (t < -.02) out += `L${N(q[2])} ${N(q[3])}L${N(w[0])} ${N(w[1])}`; else if (t > .02) { const m = Math.ceil(t / .7); let a = q[5], u = e; for (let j = 1; j <= m; j++) { const b = q[5] + t * way * j / m, v = off(q[2], q[3], b); out += to(u, a, v, b); a = b; u = v; } } }); out += 'Z';
  }
  return new Path2D(out);
}
let due = 0; const solid = f => typeof f === 'string' ? f[0] === '#' && f.length < 8 : f[0].length < 8 && f[1].length < 8;
function outline(e, d, w, open) { if (e.n < OFTEN) { e.n++; return 0; } const o = e.o || (e.o = {}), key = open ? -w : w; let p = o[key]; if (p === undefined) { if (!due) return 0; due--; try { p = fat(d, w / 2, open); } catch (x) { p = 0; } o[key] = p; } return p; }
const ell = (x, y, rx, ry = rx) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
const disc = (g, x, y, r, c) => { if (c) g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fill(); };
const oval = (g, x, y, rx, ry, c, rot = 0) => { if (c) g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); g.fill(); };
const poly = (g, pts, c) => { if (c) g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); };
const box = (g, x, y, w, h, r, c) => { if (c) g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const thrift = { on: true, fat }; // off draws everything the old way, for comparing
// Lays down a kept picture without its empty edges: the same dots land in the same places, but nothing is spent on air. What is empty is found once, on a small copy, and for one picture at a time.
let small, looked = 0; const CELL = 4;
function snug(c) {
  const now = performance.now(); if (!thrift.on || now - looked < 25 && looked) return null; looked = now; const w = Math.ceil(c.width / CELL), h = Math.ceil(c.height / CELL); if (!small) small = canvas(1, 1).getContext('2d', { willReadFrequently: true }); if (small.canvas.width < w || small.canvas.height < h) { small.canvas.width = Math.max(w, small.canvas.width); small.canvas.height = Math.max(h, small.canvas.height); }
  small.imageSmoothingQuality = 'medium'; small.clearRect(0, 0, w, h); small.drawImage(c, 0, 0, w * CELL, h * CELL, 0, 0, w, h); const D = small.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1; for (let i = 3, n = 0; n < w * h; n++, i += 4) if (D[i]) { const x = n % w, y = n / w | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return c.snug = [0, 0, c.width, c.height]; x0 = Math.max(0, (x0 - 1) * CELL); y0 = Math.max(0, (y0 - 1) * CELL); return c.snug = [x0, y0, Math.min(c.width, (x1 + 2) * CELL) - x0, Math.min(c.height, (y1 + 2) * CELL) - y0];
}
function lay(g, c, x, y, w, h) { const b = thrift.on && (c.snug || snug(c)); if (!b) { g.drawImage(c, x, y, w, h); return; } const a = w / c.width, d = h / c.height; g.drawImage(c, b[0], b[1], b[2], b[3], x + b[0] * a, y + b[1] * d, b[2] * a, b[3] * d); }
const glows = {}; function glow(col) { if (glows[col]) return glows[col]; const c = canvas(128, 128), g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, col + 'ff'); q.addColorStop(.22, col + '99'); q.addColorStop(.55, col + '30'); q.addColorStop(1, col + '00'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return glows[col] = c; }
// Soft light. add=true brightens what is beneath it instead of covering it.
function halo(g, x, y, r, col, a = 1, add) { if (a <= 0 || r <= 0 || add && root.Art.lite && !root.ArtKit.rich) return; const o = g.globalAlpha, m = g.globalCompositeOperation; g.globalAlpha = o * Math.min(1, a); if (add) g.globalCompositeOperation = 'lighter'; g.drawImage(glow(col), x - r, y - r, r * 2, r * 2); g.globalAlpha = o; g.globalCompositeOperation = m; }
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ease = t => 1 - (1 - t) ** 3, inout = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, wave = Math.sin, bump = t => Math.sin(clamp(t) * Math.PI);

// The pen draws a figure twice: first a thick ink edge round everything, then the colours. This gives each piece one bold outline.
const grads = new WeakMap();
function paint(g, f) { if (typeof f === 'string') return f; let m = grads.get(g); if (!m) grads.set(g, m = new Map()); const key = f.join(); let q = m.get(key); if (!q) { const [a, b, y0, y1, x0 = 0, x1 = 0] = f; q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, a); q.addColorStop(1, b); if (m.size > 900) m.clear(); m.set(key, q); } return q; }
const rod = (g, e, d, w, c) => { const o = thrift.on && g.lineCap === 'round' && !g.getLineDash().length ? outline(e, d, w, true) : 0; if (o) { g.fillStyle = c; g.fill(o); } else { g.lineWidth = w; g.strokeStyle = c; g.stroke(e.p); } };
class Pen {
  constructor() { this.edge = 7; this.ink = INK; this.over = null; }
  // A solid part: outlined, and separated from the part behind it.
  f(d, fill, seam = 2.6) {
    const g = this.g, e = typeof d === 'string' ? entry(d) : null, p = e ? e.p : d, w = this.pass ? seam : this.edge;
    if (w) { const o = e && thrift.on && g.globalAlpha === 1 && g.lineJoin === 'round' && !g.getLineDash().length && solid(this.over || fill) ? outline(e, d, w) : 0; if (o) { g.fillStyle = this.pass ? this.ink : g.strokeStyle; g.fill(o); } else { g.lineWidth = w; if (this.pass) g.strokeStyle = this.ink; g.stroke(p); } }
    if (this.pass) { g.fillStyle = this.over || paint(g, fill); g.fill(p); }
  }
  // Surface detail: no edge of its own.
  d(d, fill, a) { if (!this.pass || this.over) return; const g = this.g; if (a !== undefined) { g.save(); g.globalAlpha *= a; } g.fillStyle = paint(g, fill); g.fill(typeof d === 'string' ? P(d) : d); if (a !== undefined) g.restore(); }
  // A line. With edge, it is a limb or a stick and gets the ink edge too.
  l(d, col, w, edge) {
    if (this.pass ? this.over && !edge : !edge) return; const g = this.g, e = entry(d), ink = this.pass ? this.ink : g.strokeStyle;
    if (edge) rod(g, e, d, this.pass ? w + 2.6 : w + this.edge, ink); if (this.pass) rod(g, e, d, w, this.over || paint(g, col));
  }
  at(x, y, rot, sx, fn, sy) { const g = this.g; g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (sx !== 1 || sy) g.scale(sx, sy || sx); fn(this); g.restore(); }
  light(x, y, r, col, a) { if (this.pass) halo(this.g, x, y, r, col, a, true); }
}
const pen = new Pen();
function draw(g, fn, over, edge = 7, once) { const k = pen; k.g = g; k.over = over || null; k.edge = edge; due = 1; g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = k.ink; k.pass = 0; if (!once) fn(k); k.pass = 1; fn(k); g.restore(); }
root.Art = Object.assign(root.Art || {}, { C: { INK, DEEP, LINEN, EMBER, MOSS, WATER, DANGER } });
root.ArtKit = { TAU, INK, DEEP, LINEN, EMBER, MOSS, WATER, DANGER, rnd, mix, canvas, P, ell, disc, oval, poly, box, glow, halo, clamp, ease, inout, wave, bump, draw, thrift, lay };
})(typeof window === 'undefined' ? globalThis : window);
