// Moss & Ember drawing kit. Everything is drawn from shapes; there are no image files.
(function (root) {
'use strict';
const TAU = Math.PI * 2, INK = '#142e30', DEEP = '#0b1c22', LINEN = '#fff3d7', EMBER = '#ffbc62', MOSS = '#a8d29d', WATER = '#9fd6dd', DANGER = '#ff9183';
const rnd = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mixes = new Map();
function mix(a, b, t) { const key = a + b + t; let v = mixes.get(key); if (!v) { const x = hex(a), y = hex(b); v = '#' + x.map((n, i) => Math.round(n + (y[i] - n) * t).toString(16).padStart(2, '0')).join(''); if (mixes.size > 4000) mixes.clear(); mixes.set(key, v); } return v; }
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const paths = new Map(), P = d => { let p = paths.get(d); if (!p) { if (paths.size > 6000) paths.clear(); paths.set(d, p = new Path2D(d)); } return p; };
const ell = (x, y, rx, ry = rx) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
const disc = (g, x, y, r, c) => { if (c) g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fill(); };
const oval = (g, x, y, rx, ry, c, rot = 0) => { if (c) g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); g.fill(); };
const poly = (g, pts, c) => { if (c) g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); };
const box = (g, x, y, w, h, r, c) => { if (c) g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const glows = {}; function glow(col) { if (glows[col]) return glows[col]; const c = canvas(128, 128), g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, col + 'ff'); q.addColorStop(.22, col + '99'); q.addColorStop(.55, col + '30'); q.addColorStop(1, col + '00'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return glows[col] = c; }
// Soft light. add=true brightens what is beneath it instead of covering it.
function halo(g, x, y, r, col, a = 1, add) { if (a <= 0 || r <= 0 || add && root.Art.lite && !root.ArtKit.rich) return; const o = g.globalAlpha, m = g.globalCompositeOperation; g.globalAlpha = o * Math.min(1, a); if (add) g.globalCompositeOperation = 'lighter'; g.drawImage(glow(col), x - r, y - r, r * 2, r * 2); g.globalAlpha = o; g.globalCompositeOperation = m; }
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ease = t => 1 - (1 - t) ** 3, inout = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, wave = Math.sin, bump = t => Math.sin(clamp(t) * Math.PI);

// The pen draws a figure twice: first a thick ink edge round everything, then the colours. This gives each piece one bold outline.
const grads = new WeakMap();
function paint(g, f) { if (typeof f === 'string') return f; let m = grads.get(g); if (!m) grads.set(g, m = new Map()); const key = f.join(); let q = m.get(key); if (!q) { const [a, b, y0, y1, x0 = 0, x1 = 0] = f; q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, a); q.addColorStop(1, b); if (m.size > 900) m.clear(); m.set(key, q); } return q; }
class Pen {
  constructor() { this.edge = 7; this.ink = INK; this.over = null; }
  // A solid part: outlined, and separated from the part behind it.
  f(d, fill, seam = 2.6) { const g = this.g, p = typeof d === 'string' ? P(d) : d; if (!this.pass) { g.lineWidth = this.edge; g.stroke(p); return; } if (seam) { g.lineWidth = seam; g.strokeStyle = this.ink; g.stroke(p); } g.fillStyle = this.over || paint(g, fill); g.fill(p); }
  // Surface detail: no edge of its own.
  d(d, fill, a) { if (!this.pass || this.over) return; const g = this.g; if (a !== undefined) { g.save(); g.globalAlpha *= a; } g.fillStyle = paint(g, fill); g.fill(typeof d === 'string' ? P(d) : d); if (a !== undefined) g.restore(); }
  // A line. With edge, it is a limb or a stick and gets the ink edge too.
  l(d, col, w, edge) { const g = this.g; if (!this.pass) { if (edge) { g.lineWidth = w + this.edge; g.stroke(P(d)); } return; } if (this.over && !edge) return; if (edge) { g.lineWidth = w + 2.6; g.strokeStyle = this.ink; g.stroke(P(d)); } g.lineWidth = w; g.strokeStyle = this.over || paint(g, col); g.stroke(P(d)); }
  at(x, y, rot, sx, fn, sy) { const g = this.g; g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (sx !== 1 || sy) g.scale(sx, sy || sx); fn(this); g.restore(); }
  light(x, y, r, col, a) { if (this.pass) halo(this.g, x, y, r, col, a, true); }
}
const pen = new Pen();
function draw(g, fn, over, edge = 7) { const k = pen; k.g = g; k.over = over || null; k.edge = edge; g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = k.ink; k.pass = 0; fn(k); k.pass = 1; fn(k); g.restore(); }
root.Art = Object.assign(root.Art || {}, { C: { INK, DEEP, LINEN, EMBER, MOSS, WATER, DANGER } });
root.ArtKit = { TAU, INK, DEEP, LINEN, EMBER, MOSS, WATER, DANGER, rnd, mix, canvas, P, ell, disc, oval, poly, box, glow, halo, clamp, ease, inout, wave, bump, draw };
})(typeof window === 'undefined' ? globalThis : window);
