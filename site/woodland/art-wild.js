// Weather over the whole play screen: rain, mist, leaves, petals, snow and fireflies. It belongs to the world, so it slides as the camera moves, and it thins out round the middle, where the fight is.
(function (root) {
'use strict';
const { TAU, INK, rnd, canvas, P, ell, disc, halo, clamp } = root.ArtKit, sin = Math.sin, cos = Math.cos, Z = 3, NR = 2048, R = new Float32Array(NR);
{ const r = rnd(4177); for (let i = 0; i < 40; i++) r(); for (let i = 0; i < NR; i++) R[i] = r(); }
const N = { rain: 130, mist: 12, leaves: 36, petals: 46, snow: 84, fireflies: 22 }, sheets = {};
const mod = (v, m) => (v %= m) < 0 ? v + m : v, soft = q => (q = clamp(q)) * q * (3 - 2 * q);
// How much may show here: nearly nothing in the middle third, all of it towards the sides.
const room = (x, y, W, H) => { const a = x / W * 2 - 1, b = (y / H * 2 - 1) * .52; return soft((Math.sqrt(a * a + b * b) - .3) / .36); };
// Each piece has its own moment to appear, so more strength means more pieces and not only stronger ones.
// Spread evenly, so there is never a bare side or a clump.
const ux = i => i * .7549 % 1, uy = i => i * .5698 % 1;
const share = (k, i, n) => clamp((k * 1.2 - i / n) / .2) * (.7 + .3 * k);
// Small pictures in a row, drawn once. Each cell is s units wide with 0,0 in its middle.
function sheet(kind, s, list) { const c = canvas(s * Z * list.length, s * Z), g = c.getContext('2d'); g.lineJoin = g.lineCap = 'round'; list.forEach((f, i) => { g.save(); g.beginPath(); g.rect(i * s * Z, 0, s * Z, s * Z); g.clip(); g.scale(Z, Z); g.translate((i + .5) * s, s / 2); f(g); g.restore(); }); return sheets[kind] = { c, s, z: s * Z }; }
const put = (g, S, i, x, y, m = 1) => g.drawImage(S.c, i * S.z, 0, S.z, S.z, x - S.s * m / 2, y - S.s * m / 2, S.s * m, S.s * m);
const spun = (g, S, i, x, y, rot, sx, sy) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx, sy); g.drawImage(S.c, i * S.z, 0, S.z, S.z, -S.s / 2, -S.s / 2, S.s, S.s); g.restore(); };
// One leaf or petal: ink round it, light on one side, darker on the other, then its marks.
function flat(d, a, b, half, marks, ink = INK, w = 2.4) { return g => { const p = P(d); g.strokeStyle = ink; g.lineWidth = w; g.stroke(p); const q = g.createLinearGradient(-6, -8, 6, 8); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fill(p); g.save(); g.clip(p); if (half) { g.globalAlpha = .2; g.fillStyle = half[1]; g.fill(P(half[0])); g.globalAlpha = 1; } marks(g); g.restore(); }; }
const vein = (d, col, w = 1) => g => { g.strokeStyle = col; g.lineWidth = w; g.stroke(P(d)); };

const MAKE = {
  rain() { const S = sheet('rain', 44, [[40, 2.3], [31, 1.8], [22, 1.4]].map(([L, w]) => g => { const x = L * .11, y = L / 2; for (const [o, c, a] of [[.9, '#123a4c', .5], [0, '#e2f5fa', 1]]) { const q = g.createLinearGradient(0, -y, 0, y); q.addColorStop(0, c + '00'); q.addColorStop(1, c); g.globalAlpha = a; g.fillStyle = q; g.beginPath(); g.moveTo(x + o, -y); g.lineTo(-x + w * .6 + o, y - 1); g.quadraticCurveTo(-x + o, y + w, -x - w * .6 + o, y - 1.4); g.closePath(); g.fill(); } }));
    // A drop lands: a little crown, then a ring that runs out and fades.
    S.wet = sheet('wet', 40, [0, 1, 2, 3, 4, 5, 6, 7].map(i => g => { const u = (i + .5) / 8, r = 2 + 13 * Math.sqrt(u), a = 1 - u; for (const [c, w, b] of [['#123a4c', 2.6, .45], ['#e2f5fa', 1.5, 1]]) { g.strokeStyle = c; g.lineWidth = w * (1 - u * .45); g.globalAlpha = a * b; g.beginPath(); g.ellipse(0, 0, r, r * .5, 0, 0, TAU); g.stroke(); if (u > .45) { g.globalAlpha *= .6; g.beginPath(); g.ellipse(0, 0, r * .5, r * .25, 0, 0, TAU); g.stroke(); } }
      if (u < .6) for (const d of [-1, -.1, .9]) { const v = u / .6, x = d * (2 + v * 8), y = -(d === -.1 ? 11 : 7) * 4 * v * (1 - v) - 1; g.globalAlpha = 1; disc(g, x, y, 1.9 - v * .7, '#123a4c80'); disc(g, x, y, 1.35 - v * .5, '#f2fbfd'); } })); return S; },
  leaves() { const oak = 'M0 -11C3 -11 4 -9 3 -7C6 -8 8 -5 5 -3C8 -3 9 1 5 2C7 4 5 7 2 6L1 8L1 12L-1 12L-1 8L-2 6C-5 7 -7 4 -5 2C-9 1 -8 -3 -5 -3C-8 -5 -6 -8 -3 -7C-4 -9 -3 -11 0 -11Z', beech = 'M0 -11C6 -7 8 0 1 7L1 12L-1 12L-1 7C-8 0 -6 -7 0 -11Z', fan = 'M0 11C-1 5 -4 2 -11 -1C-10 -7 -5 -10 -1 -9L0 -5L1 -9C5 -10 10 -7 11 -1C4 2 1 5 0 11Z', side = 'M0 -14H14V14H0Z';
    const vo = 'M0 -8V11M0 -2L4 -5M0 -2L-4 -5M0 3L4 1M0 3L-4 1', vb = 'M0 -8V11M0 -3L4 -6M0 -3L-4 -6M0 2L5 -2M0 2L-5 -2', vf = 'M0 9L-7 -4M0 9L-3 -6M0 9L3 -6M0 9L7 -4';
    // Two of each: the bright face, then the paler back that shows as it turns over.
    return sheet('leaves', 30, [[oak, vo, '#ffdc7e', '#eda83c', '#8a5a1e'], [oak, vo, '#f7e0ae', '#d6b06a', '#8a6a34'], [beech, vb, '#e2e982', '#a9bf4a', '#5d7428'], [beech, vb, '#dfe3ae', '#a9b46c', '#74803e'], [beech, vb, '#ffd38a', '#f0a64c', '#8f5a22'], [beech, vb, '#f8dfb8', '#dcae74', '#87663a'], [fan, vf, '#fff09a', '#f7c94a', '#a67a1c'], [fan, vf, '#fcf0c6', '#e6cf86', '#9a8440']].map(([d, v, a, b, c]) => flat(d, a, b, [side, c], vein(v, c, .9)))); },
  petals() { const one = 'M0 9C-7 5 -8 -3 -4 -8C-2 -9 -1 -8 0 -6C1 -8 2 -9 4 -8C8 -3 7 5 0 9Z', curl = 'M-1 9C-7 4 -6 -5 1 -9C6 -6 6 3 -1 9Z', ink = '#6d5468', blush = g => { g.globalAlpha = .55; g.fillStyle = '#f0a6c4'; g.fill(P(ell(0, 10, 6, 7))); g.globalAlpha = .7; g.strokeStyle = '#dc9cba'; g.lineWidth = .8; g.stroke(P('M0 7V-2M-1 6L-3 -1M1 6L3 -1')); g.globalAlpha = 1; };
    return sheet('petals', 26, [flat(one, '#fffaf6', '#fcdbe6', null, blush, ink, 1.9), flat(one, '#fff4f0', '#f3cbd9', null, () => {}, ink, 1.9), flat(curl, '#fffdf8', '#fbe3ea', ['M-1 9C-3 3 -2 -4 1 -9C8 -6 8 3 -1 9Z', '#e8a4c0'], () => {}, ink, 1.9), flat(curl, '#fff6ee', '#f6d5df', null, () => {}, ink, 1.9),
      g => { for (let q = 0; q < 2; q++) for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * TAU / 5); const p = P('M0 0C-5 -3 -5 -9 -1.500 -10L0 -8.600L1.500 -10C5 -9 5 -3 0 0Z'); if (q) { g.fillStyle = i % 2 ? '#fff6f4' : '#ffe9ef'; g.fill(p); g.strokeStyle = '#e9b4c9'; g.lineWidth = .7; g.stroke(p); } else { g.strokeStyle = ink; g.lineWidth = 2; g.stroke(p); } g.restore(); } disc(g, 0, 0, 2.6, '#c9913a'); disc(g, 0, -.4, 1.9, '#ffd873'); }]); },
  snow() { const star = (n, L, w) => g => { let d = ''; for (let i = 0; i < 6; i++) { const a = i * TAU / 6, at = (r, b = 0) => `${(sin(a + b) * r).toFixed(2)} ${(-cos(a + b) * r).toFixed(2)}`; d += `M0 0L${at(L)}`; if (n) d += `M${at(L * .85, .3)}L${at(L * .55)}L${at(L * .85, -.3)}`; if (n > 1) d += `M${at(L * .45, .42)}L${at(L * .26)}L${at(L * .45, -.42)}`; } const p = P(d); g.globalAlpha = .5; g.strokeStyle = '#274a66'; g.lineWidth = w + 1.6; g.stroke(p); g.globalAlpha = 1; g.strokeStyle = '#ffffff'; g.lineWidth = w; g.stroke(p); if (n > 1) disc(g, 0, 0, 1.9, '#d8ecf8'); };
    const ball = r => g => { disc(g, 0, .5, r + .7, '#274a6666'); disc(g, 0, 0, r, '#ffffff'); disc(g, r * .15, r * .3, r * .6, '#dfeef8'); disc(g, -r * .15, -r * .2, r * .6, '#ffffff'); }; return sheet('snow', 26, [ball(1.6), ball(2.5), ball(3.6), star(1, 7, 1.4), star(2, 10.5, 1.5)]); },
  fireflies() { const bug = up => g => { g.globalAlpha = .75; for (const d of [-1, 1]) { g.save(); g.scale(d, 1); g.rotate(up ? .95 : .3); g.fillStyle = '#e8f6ee'; g.strokeStyle = INK; g.lineWidth = .8; const p = P(ell(0, -5.4, 2, 4.4)); g.fill(p); g.stroke(p); g.restore(); } g.globalAlpha = 1; g.fillStyle = INK; g.fill(P(ell(0, -1.6, 2.5, 3.4))); disc(g, 0, -4.8, 1.9, INK); g.fill(P(ell(0, 2.6, 3.1, 3.8))); g.fillStyle = '#93a24a'; g.fill(P(ell(0, 2.8, 2.1, 2.8))); };
    return sheet('fireflies', 28, [bug(0), bug(1), g => { g.fillStyle = '#fbffc4'; g.fill(P(ell(0, 2.8, 2.6, 3.3))); disc(g, -.5, 2, 1.3, '#ffffff'); }]); },
  mist() { const r = rnd(91), w = 200, h = 80, list = []; for (let b = 0; b < 3; b++) { const c = canvas(w, h), g = c.getContext('2d'); for (let q = 0; q < 3; q++) { const y = 24 + q * 15; g.globalAlpha = .72 + q * .1; const v = g.createLinearGradient(0, y - 18, 0, y + 34); v.addColorStop(0, ['#cfe3ea', '#dcebee', '#ecf5f4'][q]); v.addColorStop(.3, ['#c4dbe4', '#d3e6eb', '#e2f0f1'][q] + '80'); v.addColorStop(1, '#dcebee00'); g.fillStyle = v; g.beginPath(); for (let x = -10 + r() * 20; x < w + 10;) { const z = 9 + r() * 13, e = sin(x / w * 3.1) * 7; g.moveTo(x + z, y + 40); g.ellipse(x, y - e + 4, z, z * .72, 0, 0, TAU); g.rect(x - z, y - e + 4, z * 2, 60); x += z * 1.15; } g.fill(); }
      g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; const e = g.createRadialGradient(0, 0, .25, 0, 0, 1); e.addColorStop(0, '#fff'); e.addColorStop(.45, '#ffffffc0'); e.addColorStop(1, '#fff0'); g.setTransform(w / 2, 0, 0, h * .56, w / 2, h * .46); g.fillStyle = e; g.fillRect(-1, -1, 2, 2.2); list.push(c); }
    const S = sheet('mist', 60, [g => wisp(g, 'M-26 6C-14 9 -2 8 8 3C16 -1 17 -9 10 -10C4 -11 2 -4 8 -3'), g => wisp(g, 'M-24 -2C-12 -8 2 -7 12 -3M-12 6C-2 2 12 2 20 6C27 9 25 15 20 13')]); S.banks = list; return S; }
};
function wisp(g, d) { for (const [c, w, a] of [['#2a5566', 4, .3], ['#f3fafa', 2.2, 1]]) { g.strokeStyle = c; g.lineWidth = w; g.globalAlpha = a; g.stroke(P(d)); } }

// Mist is put together very small, thinned in the middle, then laid over the screen in one piece.
const Q = 4; let fog, fg, mask;
function thin(W, H, w, h) { if (mask && mask.width === w && mask.height === h) return; mask = canvas(w, h); const m = mask.getContext('2d'), d = m.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d.data[(y * w + x) * 4 + 3] = 255 * (.07 + .93 * room(x * Q, y * Q, W, H)); m.putImageData(d, 0, 0); fog = canvas(w, h); fg = fog.getContext('2d'); }

const LEAF = [0, 3, 2, 0, 1, 2, 3];
const DRAW = {
  rain(g, S, W, H, t, k, cx, cy, n, calm, A) { const X = W + 60, Y = H + 60, sp = calm ? 190 : 640;
    for (let i = 0; i < n; i++) { const j = i * 6, a = share(k, i, n), l = i % 3; if (a <= 0) continue; const par = 1.12 - l * .12, v = t * sp * (1.12 - l * .16 + R[j] * .15), y = mod(uy(i) * Y + R[j + 1] * 70 + v - cy * par, Y) - 30, x = mod(ux(i) * X + R[j + 2] * 40 - v * .22 - cx * par, X) - 30, m = .06 + .94 * room(x, y, W, H); g.globalAlpha = A * a * m * (.95 - l * .1); g.drawImage(S.c, l * S.z + 48, 0, 36, S.z, x - 6, y - 22, 12, 44); }
    const e = Math.ceil(n * .36), T = calm ? 2.6 : 1.05; for (let i = 0; i < e; i++) { const a = share(k, i, e); if (a <= 0) continue; const c = t / T + R[i + 900], f = Math.floor(c), u = (c - f) * 1.9; if (u >= 1) continue; const j = mod(f * 37 + i * 101, NR >> 1) * 2, x = mod(R[j] * X - cx, X) - 30, y = mod(R[j + 1] * Y - cy, Y) - 30, m = room(x, y, W, H); if (m < .04) continue; g.globalAlpha = A * a * m * .72; put(g, S.wet, Math.floor(u * 8), x, y, .8 + R[i + 700] * .5); } },
  mist(g, S, W, H, t, k, cx, cy, n, calm, A) { if (!(root.Art.lite | 0)) { const w = Math.ceil(W / Q), h = Math.ceil(H / Q); thin(W, H, w, h); fg.globalCompositeOperation = 'source-over'; fg.clearRect(0, 0, w, h);
    for (let i = 0; i < n; i++) { const a = share(k, i, n); if (a <= 0) continue; const j = i * 5 + 300, z = 1.7 + R[j] * 1, bw = 200 * z, bh = 80 * z, X = W + bw, Y = H + bh, par = .92 + i % 3 * .09, x = mod((i * .382 + R[j + 1] * .2) * X + t * (5 + R[j + 2] * 7) * (i % 2 ? 1 : -.7) - cx * par, X) - bw, y = mod((i * .618 + R[j + 3] * .1) * Y + sin(t * .22 + i * 2) * 7 - cy * par, Y) - bh; fg.globalAlpha = a * (.8 + .2 * sin(t * .3 + i * 1.7)); fg.drawImage(S.banks[i % 3], x / Q, y / Q, bw / Q, bh / Q); }
    fg.globalAlpha = 1; fg.globalCompositeOperation = 'destination-in'; fg.drawImage(mask, 0, 0); g.globalAlpha = A * .7; g.drawImage(fog, 0, 0, w * Q, h * Q); } // the lighter mode keeps only the curls of wind
    for (let i = 0; i < n; i++) { const a = share(k, i, n), X = W + 120, Y = H + 80, x = mod(R[i + 400] * X + t * (9 + i % 3 * 3) - cx * 1.05, X) - 60, y = mod((i * .618 + .3) * Y + sin(t * .4 + i) * 5 - cy * 1.05, Y) - 40, m = room(x, y, W, H) * a; if (m < .04) continue; g.globalAlpha = A * m * (.24 + .16 * sin(t * .5 + i * 2.1)); put(g, S, i % 2, x, y, 1 + R[i + 420] * .5); } },
  leaves(g, S, W, H, t, k, cx, cy, n, calm, A) { const X = W + 60, Y = H + 60; for (let i = 0; i < n; i++) { const a = share(k, i, n); if (a <= 0) continue; const j = i * 6 + 100, z = .72 + R[j] * .5, par = .78 + z * .28, s = t * (.8 + R[j + 1] * .7) + R[j + 2] * 40, w = sin(s), x = mod(ux(i) * X + R[j + 3] * 40 + t * (16 + R[j + 5] * 16) + w * 26 - cx * par, X) - 30, y = mod(uy(i) * Y + t * (24 + z * 16) - Math.abs(cos(s)) * 9 - cy * par, Y) - 30, m = room(x, y, W, H); if (m < .04) continue;
      const f = cos(s * .63 + i), q = LEAF[i % 7] * 2 + (f < 0 ? 1 : 0); g.globalAlpha = A * a * m * .88; spun(g, S, q, x, y, w * .9 + R[j + 1] * 6 + t * (i % 2 ? .25 : -.2), z * (.42 + .58 * Math.abs(f)), z); } },
  petals(g, S, W, H, t, k, cx, cy, n, calm, A) { const X = W + 50, Y = H + 50; for (let i = 0; i < n; i++) { const a = share(k, i, n); if (a <= 0) continue; const j = i * 6 + 500, bloom = i % 11 === 5, z = bloom ? .72 + R[j] * .2 : .5 + R[j] * .45, par = .85 + z * .3, s = t * (1 + R[j + 1] * .8) + R[j + 2] * 40, x = mod(ux(i) * X + R[j + 3] * 40 + t * (24 + R[j + 5] * 20) + sin(s) * 16 + sin(t * .35 + R[j + 4] * 2) * 34 - cx * par, X) - 25, y = mod(uy(i) * Y + t * (13 + z * 20) + cos(s * .8) * 9 - cy * par, Y) - 25, m = room(x, y, W, H); if (m < .04) continue;
      const f = cos(s * .7 + i), q = bloom ? 4 : i % 2 * 2 + (f < 0 ? 1 : 0); g.globalAlpha = A * a * m * .88; spun(g, S, q, x, y, s * (bloom ? .25 : .5) + i, bloom ? z : z * (.3 + .7 * Math.abs(f)), z); } },
  snow(g, S, W, H, t, k, cx, cy, n, calm, A) { const X = W + 40, Y = H + 40; for (let i = 0; i < n; i++) { const a = share(k, i, n); if (a <= 0) continue; const j = i * 6 + 800, l = i % 12 === 7 ? 4 : i % 6 === 3 ? 3 : i % 5 === 1 ? 2 : i % 2, par = .86 + l * .06, s = t * (.5 + R[j] * .5) + R[j + 1] * 40, x = mod(ux(i) * X + R[j + 2] * 30 + t * (6 + l * 2) + sin(s) * (10 + l * 4) - cx * par, X) - 20, y = mod(uy(i) * Y + t * (20 + l * 6 + R[j + 4] * 10) - cy * par, Y) - 20, m = room(x, y, W, H); if (m < .04) continue;
      g.globalAlpha = A * a * m * .8; if (l > 2) spun(g, S, l, x, y, s * (i % 2 ? .4 : -.4), .85, .85); else put(g, S, l, x, y); } },
  // They keep to a patch of the wood each, wander round it, and glow slowly on and off.
  fireflies(g, S, W, H, t, k, cx, cy, n, calm, A) { const X = W + 80, Y = H + 80, lite = root.Art.lite | 0; for (let i = 0; i < n; i++) { const a = share(k, i, n); if (a <= 0) continue; const j = i * 6 + 1300, s = t * (.34 + R[j] * .22) + R[j + 1] * 50, x = mod((ux(i) + R[j + 2] * .06) * X + sin(s) * 42 + sin(s * 2.3 + i) * 15 - cx, X) - 40, y = mod((uy(i) + R[j + 3] * .06) * Y + cos(s * .8 + i) * 26 + sin(s * 2.9) * 9 - cy, Y) - 40, m = room(x, y, W, H); if (m < .04) continue;
      const v = soft(.5 + .8 * sin(t * (calm ? .9 : 1.5 + R[j + 4] * .7) + R[j + 5] * TAU)), z = .78 + R[j + 4] * .3, dx = cos(s) * 42 + cos(s * 2.3 + i) * 34, dy = -sin(s * .8 + i) * 21 + cos(s * 2.9) * 26, rot = clamp(dx * .012, -.7, .7), up = calm ? 0 : Math.floor(t * 14 + i) & 1; g.globalAlpha = A * a * m;
      if (v > .02) { halo(g, x, y + 2, (40 + 12 * R[j]) * (.6 + .4 * v), '#e4f26a', v * .75); if (!lite) halo(g, x, y + 2, 19, '#fbffc0', v * .75); }
      g.globalAlpha = A * a * m * .9; spun(g, S, up, x, y + (dy > 0 ? .5 : 0), rot, z, z); if (v > .02) { g.globalAlpha = A * a * m * v; spun(g, S, 2, x, y, rot, z, z); } } }
};
// k: strength 0 to 1. cam: {x, y} or [x, y], or left out: how far the picture has moved over the world, in px, as given to land.ground. o.calm: slow and sparse.
function weather(g, kind, W, H, t = 0, k = 1, cam, o) {
  const f = DRAW[kind]; if (!f) return false; const lite = root.Art.lite | 0; k = clamp(k); if (!(k > 0) || lite > 1 || !(W > 0 && H > 0)) return true;
  const calm = !!(o && o.calm), S = sheets[kind] || MAKE[kind](), size = clamp(W * H / 329160, .5, 1.8), n = Math.max(2, Math.round(N[kind] * size * (calm ? .45 : 1) * (lite ? .34 : 1)));
  g.save(); g.imageSmoothingEnabled = true; f(g, S, W, H, calm && kind !== 'rain' ? t * .4 : t, k, cam ? +(cam.x === undefined ? cam[0] : cam.x) || 0 : 0, cam ? +(cam.y === undefined ? cam[1] : cam.y) || 0 : 0, n, calm, g.globalAlpha); g.restore(); return true;
}
weather.kinds = Object.keys(DRAW); (root.Art = root.Art || {}).weather = weather;
})(typeof window === 'undefined' ? globalThis : window);
// The toll road and the washing: a toad at his gate, a racing snail, runaway laundry, a rolling log, a bee nest, a puffball, two clouds you should not stand in, and two new foe poses.
(function (root) {
'use strict';
const { TAU, INK, P, ell, disc, oval, halo, clamp, ease, inout, wave, bump, draw } = root.ArtKit, AB = root.ArtBoard, { CAST } = root.ArtCast, { PROP, FX } = AB, M = root.ArtMove, N = '#0f1720', lite = () => root.Art.lite | 0, mod = (a, b) => (a % b + b) % b;
const WOOD = ['#c98a50', '#7a4a2a'], RED = '#e8505a', CREAM = '#fff3d7', GOLD = (a, b) => ['#ffe39a', '#c98a34', a, b], SQ = .92;
const bowed = p => ease(clamp(p * 2.8)) * (1 - inout(clamp((p - .66) / .34)));
const coin = (k, x, y, z = 1, a = 0) => k.at(x, y, a, z, () => { k.f(ell(0, 0, 7), GOLD(-7, 7), 2); k.l('M0 -3V3', '#8a5a1c', 2.2); });
const still = { x: 0, y: 0, rot: 0, lean: 0, sq: 1, ll: 0, rl: 0, la: 0, ra: 0, bob: 0, head: 0 }, gab = t => Math.max(0, .5 + .5 * wave(t * 14) * (.7 + .3 * wave(t * 7)));

// ---- the toll keeper: a very small toad under a very large hat
M.TALL.toller = 84; M.BOX.toller = [190, 212, 90, 180];
CAST.toller = (k, r, o) => {
  const p = o.p || 0, act = o.act, bow = act === 'bow' ? bowed(p) : 0, run = act === 'run', cheer = act === 'cheer', talk = act === 'talk' ? gab(o.t) : 0, hop = run ? Math.abs(wave(o.t * 2.25)) : cheer ? Math.abs(wave(o.t * 7)) : 0, lag = run ? Math.max(0, wave(o.t * 2.25 - .7)) : hop, up = cheer ? 13 + hop * 13 : run ? lag * 8 : talk * 4, air = hop * (run ? 13 : 10);
  k.at(r.x * .5, run || cheer || act === 'bow' || act === 'idle' ? 0 : r.y * .6, r.rot, .9, () => {
    for (const x of [-19, 11]) k.at(x, -5 - air * .75, run ? (hop - .4) * .9 : 0, 1, () => { k.f('M-9 -4C-9 -12 8 -12 10 -3L17 1C21 3 19 6 15 6H-6C-11 6 -11 1 -9 -4Z', ['#c78f4a', '#7a4c2c', -10, 6], 2); if (k.pass) k.l('M10 2L12 5M5 2L6 5', '#5a3422', 1.8); });
    k.at(0, -air, bow * .3 + (run ? .12 - hop * .16 : act === 'talk' ? wave(o.t * 7) * .04 : 0), 1, () => {
      k.f('M-31 -14C-36 -30 -24 -44 -4 -45C10 -50 32 -44 33 -26C34 -8 22 0 2 0C-16 0 -28 -4 -31 -14Z', ['#e0b064', '#8a5630', -46, 0]);
      if (!k.back) { const puff = 1 + (act === 'idle' ? wave(o.t * 2.4) * .06 : cheer ? hop * .14 : talk * .1); k.at(10, -11, 0, puff, () => k.d('M-15 -9C-4 -3 12 -4 21 -10C22 3 12 10 1 10C-10 10 -16 2 -15 -9Z', '#ffe9b8'), puff); }
      for (const [x, y, q] of [[-22, -22, 4], [-15, -33, 3.4], [-24, -11, 2.8], [-12, -16, 3], ...(k.back ? [[4, -26, 4], [16, -14, 3.4], [2, -9, 3], [20, -30, 3]] : [])]) { k.d(ell(x, y, q), '#8a5630'); k.d(ell(x - .8, y - 1, q * .5), '#f4cc88'); }
      if (!k.back) {
        for (const [x, q] of [[2, 8], [21, 7.5]]) { k.f(ell(x, -38, q, q + .5), ['#e8bc72', '#b87c40', -47, -30], 1.8); k.d(ell(x + 1, -37, q - 2.3, q - 2), '#fff6c8'); if (cheer) k.l(`M${x - 4} -36Q${x + 1} -42 ${x + 6} -36`, N, 3); else k.d(ell(x + 2.4, -36, 3.8, 2.7), N); }
        if (talk) k.at(12, -23, 0, 1, () => k.f('M-15 -1C-6 -5 10 -5 17 -1C15 8 -12 8 -15 -1Z', '#7a2a34', 2), .25 + talk * 1.05); else { k.l(cheer ? 'M-8 -24Q12 -10 30 -25' : 'M-9 -21C0 -26 20 -26 30 -20', '#4a2a1c', 3); if (cheer) k.d('M-3 -21Q12 -12 25 -21Z', '#a8404a'); } k.d(ell(-6, -27, 4, 2.6), '#ff8a5a', .6);
      }
      // the strap, the cash box and two hands that will not let go of it
      k.l(k.back ? 'M-24 -26L22 -10' : 'M-26 -20C-18 -10 -8 -7 2 -8M31 -18L33 -10', '#a83a4a', 4);
      if (!k.back) k.at(18, -2 - talk * 2, bow * -.3 + (cheer ? wave(o.t * 14) * .05 : 0), .84, () => {
        k.at(-16, -9, cheer ? -.75 : 0, 1, () => k.f('M-1 1V-5C2 -9 30 -9 33 -5V1Z', ['#7fd0c8', '#3a8a8c', -8, 1], 2));
        if (cheer) for (const [i, x] of [[0, -6], [1, 3], [2, 12]]) coin(k, x, -14 - Math.abs(wave(o.t * 7 + i * 1.05)) * 15, .75, i);
        k.f('M-17 -8H17V10H-17Z', ['#5fb8b0', '#22606a', -8, 10]); k.l('M-17 -2H17', '#2a7078', 2); k.f('M-6 -5H6V6H-6Z', GOLD(-5, 6), 1.8); k.l('M0 -2V3', N, 2.6); for (const x of [-13, 13]) k.d(ell(x, 6, 1.7), '#ffe39a'); for (const x of [-18, 18]) k.f(ell(x, 2, 5, 4.4), '#e0b064', 1.8);
      });
      // the hat. It belonged to somebody much bigger.
      k.at(2 + bow * 8, -51 - up + bow * 32, -.1 + bow * .34 + (run ? wave(o.t * 4.5) * .1 : cheer ? wave(o.t * 7) * .12 : act === 'talk' ? wave(o.t * 7 + 1) * .05 : wave(o.t * 2.4) * .025), 1, () => {
        k.f('M-30 1C-30 -10 -31 -16 -40 -26C-46 -34 -38 -42 -26 -46C-8 -53 14 -53 32 -46C46 -41 50 -32 43 -25C35 -16 33 -10 33 1C14 7 -14 7 -30 1Z', ['#4f74d8', '#22306e', -50, 4]); k.d('M-34 -34C-24 -45 4 -49 24 -45C6 -43 -14 -39 -24 -28Z', '#a8c4ff', .55); k.l('M-38 -27C-16 -18 20 -18 43 -26', '#1b2658', 2.4);
        k.f('M-31 -12C-14 -5 16 -5 34 -12L34 1C16 8 -14 8 -31 1Z', [RED, '#98283e', -12, 6], 2); k.l('M-30 -9C-14 -2 16 -2 33 -9M-30 -1C-14 6 16 6 33 -1', '#ffd35a', 2.4);
        if (!k.back) { k.f('M-6 5C10 7 26 4 34 0C48 3 53 11 47 13C32 10 12 10 -4 14C-9 12 -10 8 -6 5Z', ['#39406a', '#14182e', 0, 14], 2); k.l('M4 9C18 7 34 6 43 9', '#8f9cd8', 2); k.f('M8 -33L13 -26L22 -29L19 -20L25 -14L15 -13L8 -5L1 -13L-9 -14L-3 -20L-6 -29L3 -26Z', GOLD(-33, -5), 2); k.f(ell(8, -19, 5), '#fff6d8', 1.4); k.d(ell(8, -19, 2.2), RED); }
      });
    });
  }, .9 * (act === 'idle' ? r.sq : run || cheer ? 1.05 - .1 * (1 - hop) : 1));
};
// ---- the racing snail. An 8 reads the same from both sides.
M.TALL.racer = 74; M.BOX.racer = [260, 190, 140, 150];
CAST.racer = (k, r, o) => {
  const p = o.p || 0, act = o.act, bow = act === 'bow' ? bowed(p) : 0, run = act === 'run', cheer = act === 'cheer', talk = act === 'talk' ? gab(o.t) : 0, s = run ? wave(o.t * 9) : cheer ? wave(o.t * 14) : act === 'talk' ? wave(o.t * 7) : wave(o.t * 2.4), up = cheer ? Math.abs(wave(o.t * 7)) : 0;
  k.at(run ? 0 : r.x, cheer ? -up * 12 : run ? 0 : r.y, r.rot, run ? 1 + s * .035 : 1, () => {
    if (run && k.pass) for (const [x, y, q] of [[-74, -8, 9], [-88, -14, 6], [-98, -7, 4]]) k.d(ell(Math.round(x + s * 5), Math.round(y - s * 2), q), CREAM, .75);
    k.at(0, 0, cheer ? -.14 * up : 0, 1, () => {
      // foot, neck and scarf
      k.f('M-58 -2C-54 -10 -36 -14 -18 -14L20 -15C27 -18 27 -30 35 -38C46 -42 56 -36 53 -26C52 -12 46 -2 34 1C8 4 -46 4 -58 -2Z', ['#ffc56a', '#c65a34', -40, 2]); k.l('M-46 -3C-24 -7 12 -6 36 -8', '#ffe9b0', 3.6);
      // exhaust, for the noise
      k.f('M-32 -18L-56 -25L-58 -16L-34 -9Z', ['#e4ecf4', '#75849a', -25, -9], 2); k.f(ell(-57, -20.500, 3.4, 5.2), '#2a3142', 1.6);
      k.at(-8, -14, run ? -.05 + s * .025 : s * .012, 1, () => {
        k.f('M-26 -44L-55 -61C-58 -52 -54 -36 -42 -24Z', ['#fff6e0', '#d8b890', -61, -24], 2.2); k.l('M-50 -53L-36 -38', RED, 5);
        k.f('M-45 2C-50 -22 -36 -52 -6 -56C20 -58 40 -30 44 0C30 7 -32 8 -45 2Z', ['#ff6a5a', '#a8243e', -56, 6]); k.d('M-34 -34C-26 -47 -14 -52 -4 -52C-16 -46 -24 -38 -28 -28Z', '#ffd0c0', .75);
        k.l('M-44 -6C-20 0 20 0 43 -7', '#fff6e0', 5.5); k.l('M40 -14C34 -34 22 -46 8 -50', '#fff6e0', 4);
        k.f(ell(-3, -25, 18.500), '#fffdf4', 2.6); k.l(ell(-3, -25, 14.500), '#2a4a9a', 2); k.l(ell(-3, -30.500, 4.2, 4) + ell(-3, -20.500, 5.2, 5), N, 4.4);
      });
      k.at(42, -32, -.1 + bow * 1.05 + (run ? .16 + s * .05 : 0) + r.head * .6 + (cheer ? -.12 : 0) - talk * .1, 1, () => {
        k.at(-10, 2, run ? .16 + s * .16 : .95 + (cheer ? -.7 * up : s * .06), 1, () => { k.f('M2 -7C-10 -12 -18 -2 -32 -7L-36 3L-30 10C-18 12 -10 6 3 6Z', ['#5fd0e0', '#256a9a', -10, 10], 2); k.d('M-13 -6L-8 -8L-6 7L-11 8ZM-25 -6L-20 -5L-19 10L-25 10Z', '#fff6e0'); });
        k.f('M-12 -4C-8 3 8 5 14 -1L12 8C4 12 -8 10 -13 5Z', ['#5fd0e0', '#256a9a', -4, 10], 2);
        // eyes on short stalks, both behind one pair of goggles
        for (const [x, a] of [[-6, -.12], [12, .1]]) k.at(x, -4, a - (run ? .12 : 0), 1, () => k.l('M0 0V-22', '#ffb65c', 8, 1));
        k.f('M-14 -4C-16 -20 16 -24 21 -9C24 2 14 8 2 7C-8 7 -13 2 -14 -4Z', ['#ffcf7a', '#e88a44', -20, 7], 2);
        k.l('M-19 -31C-8 -39 18 -40 27 -32', '#6a3f2a', 6, 1);
        if (k.back) { for (const x of [-7, 14]) k.f(ell(x, -29, 10.500), ['#ffcf7a', '#e88a44', -40, -18], 2); k.l('M-18 -30C-6 -26 14 -26 26 -31', '#6a3f2a', 6); }
        else { for (const [x, q] of [[-7, 12], [15, 11.500]]) { k.f(ell(x, -29, q), GOLD(-41, -17), 2); k.f(ell(x, -29, q - 3.6), ['#eaffff', '#7fd0e8', -38, -20], 1.8); if (cheer) k.l(`M${x - 4} -28Q${x + 1} -34 ${x + 6} -28`, N, 3); else { k.d(ell(x + 2.500, -28.500, 3.6, 4.6), N); k.d(ell(x + 3.600, -30.600, 1.4), '#ffffff'); } k.l(`M${x - 5} -31L${x - 1} -35`, '#ffffff', 2.4); } k.l('M3 -30H6', '#8a5a1c', 4);
          if (talk) k.at(8, -5, 0, 1, () => k.f('M-8 -1C-2 -4 5 -4 10 -2C10 8 -6 8 -8 -1Z', '#7a2a34', 1.8), .3 + talk); else if (cheer) k.f('M-1 -5H16C15 5 2 6 -1 -5Z', '#a8404a', 1.8); else { k.f('M0 -5C6 -3 12 -4 17 -7C17 1 6 4 0 -5Z', '#ffffff', 1.8); if (k.pass) k.l('M6 -4V0M11 -4.500V-1', N, 1.4); } k.d(ell(-6, -5, 4, 2.6), '#ff6a4a', .55); }
      });
    });
  }, (run ? 1 - s * .03 : 1) * (act === 'idle' ? r.sq : 1));
};
// 'talk' loops, and only acts the game already loops do that, so it borrows the cheer's clock under a name of its own.
for (const id of ['toller', 'racer']) { const T = id + '-talk'; M.TALL[T] = M.TALL[id]; M.BOX[T] = M.BOX[id]; CAST[T] = (k, r, o) => CAST[id](k, still, { ...o, act: 'talk' }); }

// ---- the hollow porter braced behind a travelling trunk. p is a knock against it: braced again by the end.
const porter0 = CAST.porter; M.FINE.porter = { ...M.FINE.porter, guard: 7 };
CAST.porter = (k, r, o) => {
  if (o.act !== 'guard') return porter0(k, r, o); const h = bump(o.p || 0);
  const trunk = () => k.at(46 - h * 7, 1, -.05 - h * .09, 1, () => {
    k.f('M-22 -90C-22 -95 -18 -97 -14 -97H16C21 -97 24 -95 24 -90V0H-22Z', ['#d98a4a', '#7a3f28', -97, 0]); k.d('M-18 -91H-10V-4H-18Z', '#ffc98a', .5);
    k.f('M24 -92C31 -90 33 -86 33 -80V-8C33 -4 30 0 24 0Z', ['#eef4f8', '#7f90a4', -92, 0], 2.2); if (k.pass) for (const y of [-78, -56, -34, -13]) k.d(ell(28.500, y, 2.4), '#445468');
    for (const y of [-76, -28]) { k.f(`M-23 ${y - 5}H25V${y + 5}H-23Z`, ['#5a7a4a', '#33502f', y - 5, y + 5], 1.8); k.f(`M-4 ${y - 7}H8V${y + 7}H-4Z`, GOLD(y - 7, y + 7), 1.8); k.d(`M-1 ${y - 3}H5V${y + 3}H-1Z`, '#33502f'); }
    for (const [x, y, a] of [[-22, -96, 0], [-22, 0, -TAU / 4]]) k.at(x, y, a, 1, () => k.f('M-1 -1H12L-1 13Z', GOLD(-1, 13), 1.8));
    if (k.back) return; k.at(-6, -56, -.18, 1, () => { k.f('M-10 -8H11V8H-10Z', '#fff6e0', 1.6); k.d('M-7 5L-1 -4L3 2L6 -1L9 5Z', '#3fa08a'); k.d(ell(6, -4, 2), '#ff9a3a'); }); k.at(11, -46, .2, 1, () => { k.f(ell(0, 0, 8), '#ffb0c8', 1.6); k.d('M0 5C-7 0 -4 -6 0 -2C4 -6 7 0 0 5Z', '#c23d64'); }); k.at(-8, -12, .1, 1, () => k.f('M0 -8L2.500 -2.500L8 -2L4 2L5 8L0 5L-5 8L-4 2L-8 -2L-2.500 -2.500Z', '#ffd35a', 1.6));
  });
  if (k.back) trunk(); porter0(k, { ...r, x: -15 - h * 7, y: 0, lean: .1 - h * .1, sq: .92, ll: .6, rl: -.25, la: .45, ra: -1.15 }, o); if (k.back) return;
  trunk(); k.at(-h * 7, 0, 0, 1, () => { k.f('M12 -52C20 -58 34 -56 36 -51C38 -46 34 -43 28 -44C34 -42 33 -36 27 -36C24 -31 14 -32 11 -36Z', ['#a3bac8', '#5c7284', -56, -34], 2.2); k.l('M28 -44L22 -45M27 -36L21 -38', '#445767', 2); });
};
// ---- the flour mite up on a beetle. A figure of its own, 'mite-ride', so the mite keeps its small pictures; Art.actor sends act 'ride' to it.
M.TALL['mite-ride'] = 108; M.BOX['mite-ride'] = [310, 236, 175, 186];
const mite0 = CAST.mite;
CAST['mite-ride'] = (k, r, o) => { const run = o.act === 'run', s = run ? o.t * 9 : 0, j = run ? Math.abs(wave(s)) * 4 : 0, legs = (list, c) => { for (const [x, q] of list) { const a = run ? wave(s + q) : wave(q) * .2, l = run ? Math.round(Math.max(0, Math.cos(s + q)) * 7) : 0; k.at(x, -18, a * .62, 1, () => { k.l('M0 0L6 6', c, 6, 1); k.l(`M6 6L2 ${17 - l}L8 ${18 - l}`, c, 5, 1); }); } };
  k.at(run ? 0 : r.x, run ? 0 : r.y, r.rot, 1, () => k.at(0, 0, run ? 0 : r.lean, 1, () => {
    legs([[-26, 1.6], [-6, 3.7], [14, 5.8]], '#2a1c4c');
    k.at(0, -j, run ? wave(s) * .03 : 0, 1, () => {
      k.at(42, -32, wave(s + 1) * .05, 1, () => { k.l('M4 -14C4 -26 12 -32 20 -30M12 -11C14 -21 22 -25 30 -21', '#4a2f86', 4, 1); for (const [x, y] of [[21, -30], [31, -21]]) k.f(ell(x, y, 3.6), '#ffd35a', 1.4); k.f('M-12 10C-18 -8 -6 -18 6 -17C20 -16 26 -4 22 6C16 17 -6 18 -12 10Z', ['#8a68d0', '#3a2470', -17, 14]); if (!k.back) { k.f(ell(3, -3, 6.500, 7.500), '#fffbe8', 1.8); k.f(ell(16, -3, 5.500, 6.500), '#fffbe8', 1.8); k.d(ell(5.500, -2, 3, 3.6), N); k.d(ell(18, -2, 2.6, 3.2), N); k.f('M9 8C14 5 20 6 24 9C20 14 12 14 9 8Z', '#5a3a9a', 1.6); } k.l('M-10 6C0 13 14 10 23 3', '#e8a04a', 3.2); });
      k.f('M-48 -16C-54 -40 -36 -58 -8 -58C18 -58 34 -42 34 -18C22 -8 -34 -6 -48 -16Z', ['#b98af4', '#4a2a90', -58, -8]); k.l('M34 -20C10 -14 -20 -12 -47 -18', '#33206a', 3); for (const [x, y, q] of [[-36, -30, 5], [-22, -23, 4], [20, -28, 4.500]]) k.d(ell(x, y, q), '#ffe0a0'); k.d('M-42 -34C-38 -46 -28 -52 -20 -53C-30 -46 -36 -38 -38 -28Z', '#ffffff', .5);
      k.f('M-24 -58C-10 -52 6 -52 18 -56L13 -32C4 -26 -10 -26 -17 -32Z', ['#ff8a6a', '#b8324a', -58, -28], 2.2); k.l('M-17 -36C-8 -30 4 -30 13 -36', '#ffe39a', 2.6);
    });
    k.at(-5, -47 - j * 1.5, run ? .1 + wave(s + 1) * .07 : 0, .76, () => { mite0(k, still, { ...o, t: 0 }); if (!k.back) { k.f(ell(38, -14, 5.500), '#a9713f', 1.8); k.f(ell(12, -9, 5.500), '#a9713f', 1.8); } });
    if (!k.back) k.l(`M24 ${-57 - Math.round(j * 1.500)}Q44 ${-38 - Math.round(j)} 58 ${-24 - Math.round(j)}M4 ${-54 - Math.round(j * 1.500)}Q26 -30 44 ${-20 - Math.round(j)}`, '#ffcf7a', 3, 1);
    legs([[-32, 0], [-10, 2.1], [12, 4.2]], '#5a3a9a'); if (run && k.pass) for (const [x, y, q] of [[-62, -4, 6], [-74, -10, 4]]) k.d(ell(Math.round(x + wave(s) * 5), y, q), CREAM, .7);
  }, run ? 1 : r.sq));
};
const actor0 = root.Art.actor; root.Art.actor = (g, type, x, y, s, o = {}) => type === 'mite' && o.act === 'ride' ? actor0(g, 'mite-ride', x, y, s, { ...o, act: 'run' }) : o.act === 'talk' && (type === 'toller' || type === 'racer') ? actor0(g, type + '-talk', x, y, s, { ...o, act: 'cheer' }) : actor0(g, type, x, y, s, o);

// ---- things. These carry their own shadow, so they skip the plain one.
const OWN = new Set(['washing', 'toll-gate', 'log', 'hiccup-house', 'gnome', 'fallen-cloud', 'undone-sheep']), prop0 = root.Art.prop;
root.Art.prop = (g, type, x, y, s, o = {}) => { if (!OWN.has(type)) return prop0(g, type, x, y, s, o); g.save(); g.translate(x, y); g.scale(s / 100 * (o.face === -1 ? -1 : 1), s / 100); draw(g, k => PROP[type](k, { t: 0, ...o })); g.restore(); };
const soft = (k, x, w, a = 1) => { if (!k.pass) for (const q of [1, .8, .58]) oval(k.g, x, 2, w * q, w * q * .23, `rgba(8,20,26,${.15 * a})`); };
const peg = (k, x, y, a = 0) => k.at(x, y, a, 1, () => { k.f('M-3.500 -9H3.500L4 7H1L0 1L-1 7H-4Z', ['#f0bd80', '#a8683c', -9, 7], 1.8); k.l('M-4 -2H4', '#7f8ea4', 2); });
const step = (t, w, n = 5) => Math.round(wave(t * w) * n);
const WASH = [
  (k, t) => { k.at(0, 0, .16 + wave(t * 9) * .2, 1, () => { k.at(1, 9, wave(t * 9 + 1.1) * .5, 1, () => { k.f('M-12 -8H11C12 0 18 3 27 4C37 6 36 20 25 20H0C-10 20 -14 10 -12 -8Z', ['#ffd35a', '#e08a34', -6, 20]); k.f('M22 3C38 4 38 21 23 20C20 14 20 8 22 3Z', ['#5fc8c0', '#2a7a80', 3, 20], 2); k.f('M-12 5C-12 14 -8 20 0 20C2 14 -3 6 -12 5Z', '#3fa09a', 2); k.l('M10 7L17 14M17 7L10 14', '#8a4a2a', 2); });
    k.f('M-12 -30H12L12 4C4 9 -6 8 -12 4Z', ['#ffe07a', '#eba63c', -30, 6]); k.d('M-12 -14H12V-7H-12ZM-12 -1H12V5C4 8 -6 8 -12 5Z', '#4ab0aa'); k.f('M-14 -36H14V-24H-14Z', ['#6fd4cc', '#2f8a8c', -36, -24], 2); k.l('M-8 -33V-27M-2 -33V-27M4 -33V-27M10 -33V-27', '#22666c', 1.8); peg(k, -5, -38, -.2); }); },
  (k, t) => { const a = wave(t * 10), b = step(t, 7, 4); for (const s of [-1, 1]) k.at(s * 22, -24, s * (-.35 + a * .6), s, () => { k.f('M-4 -8C10 -8 22 -2 34 7L25 23C14 16 6 12 -4 12Z', ['#eaf6ff', '#94b8e4', -8, 22]); k.l('M29 4L20 19', '#ff7a6a', 4.500); }, 1);
    k.f(`M-25 -33C-10 -28 10 -28 25 -33L23 6C${26 + b} 16 ${24 + b} 22 ${24 + b * 2} 29C${10 + b} ${34 - b} ${-6 + b} ${24 + b} ${-22 + b} 30C${-26 + b} 18 -22 8 -23 2Z`, ['#ffffff', '#a4c4ea', -33, 32]); k.l(`M-13 -26L${-12 + b} 23M13 -26L${13 + b} 24`, '#6a9ade', 3); k.l(`M0 -24L${b} 26`, '#c4d4ea', 2); if (k.pass) for (const y of [-14, -1, 12]) k.at(b * (y + 30) / 60, y, 0, 1, () => k.d(ell(0, 0, 2.4), '#ff7a6a')); k.f('M-15 -34L0 -24L15 -34L9 -40H-9Z', ['#ffffff', '#c4d8f0', -40, -24], 2); k.f('M8 -12H18V-1L13 3L8 -1Z', '#ffd35a', 1.6); peg(k, -23, -36, -.4); peg(k, 23, -36, .4); },
  (k, t) => { const s = t * 12, leg = q => { const a = wave(s + q), b = Math.max(0, Math.cos(s + q)); k.at(q ? 8 : -5, 2, -a * .85, 1, () => { k.at(0, 22, .15 + b * 1.1, 1, () => { k.f('M-9 -4H9L7 21H-6Z', ['#f0705a', '#b0303e', -4, 21]); k.f('M-8 17H9V25H-8Z', '#ffe0c0', 1.8); }); k.f('M-11 -6H11L9 24C4 28 -5 28 -9 24Z', ['#ff8a6a', '#d84a48', -6, 26], 2.2); }); };
    k.at(0, -6, .14 + wave(s) * .05, 1, () => { leg(Math.PI); k.f('M-17 -34H17C20 -20 21 -6 19 5C8 11 -8 11 -18 5C-20 -6 -20 -20 -17 -34Z', ['#ff9a74', '#d84a48', -34, 8]); k.f('M-18 -40H18V-30H-18Z', ['#fff0d8', '#e8bfa0', -40, -30], 2); k.f('M-17 -14H-1V3H-16Z', '#ff8468', 2); k.d(ell(-13, -11, 2), '#fff6e0'); k.d(ell(-5, -11, 2), '#fff6e0'); k.l('M8 -28V2', '#b8383e', 2); if (k.pass) for (const y of [-23, -13, -3]) k.d(ell(12, y, 2), '#fff6e0'); leg(0); peg(k, -9, -41, -.25); peg(k, 10, -41, .3); }); },
  (k, t) => { const a = step(t, 6, 5), b = step(t + .35, 6, 5); k.at(0, 0, wave(t * 3) * .16, 1, () => { k.f(`M-30 -30C-12 ${-34 + a} 10 ${-26 - a} 31 -31C${34 + b} -12 ${28 + b} 6 ${33 + a} 25C${20 + a} ${32 + b} ${10 + a} ${18 + b} 0 ${27 + a}C-10 ${34 - b} -20 ${20 - a} ${-31 + b} ${28 + b}C${-26 - a} 8 ${-35 + a} -10 -30 -30Z`, ['#fff2fa', '#c79ae0', -32, 32]);
    k.l(`M-29 ${15 + b}C-16 ${10 - a} -8 ${20 - b} 2 ${15 + a}S20 ${12 + b} ${31 + a} ${15 + a}`, '#ff9ac0', 4); for (const [x, y] of [[-16, -16], [6, -10], [20, -20], [-8, 4], [16, 3]]) k.at(x, y + a * .3, 0, 1, () => { if (!k.pass) return; for (const [u, v] of [[-3, -2], [3, -2], [0, 3.500]]) k.d(ell(u, v, 2.8), '#8a6ae0'); k.d(ell(0, 0, 1.7), '#ffd35a'); }); peg(k, -27, -32, -.3); peg(k, 28, -32, .3); }); },
  (k, t) => { const a = wave(t * 5), kick = q => .16 + wave(t * 10 + q) * .32, B = 1 + a * .045; k.at(0, -8, wave(t * 5 + 1) * .07, B, () => {
    for (const s of [-1, 1]) k.at(s * 30, 0, s * -kick(s), s, () => { k.f('M-30 -20C0 -34 34 -20 36 8C38 22 30 32 22 36H-14C-26 26 -32 4 -30 -20Z', ['#ffe9f0', '#e89ab8', -30, 36]); k.l('M8 -14C18 -2 18 16 12 30M-8 -4C-2 8 -2 20 -6 30', '#d8809f', 2.4); k.f('M-18 34H26V41H-18Z', '#ff7a94', 2); k.f('M-22 41H30L34 52L26 49L20 56L13 50L5 57L-2 50L-10 56L-16 49L-26 52Z', '#fffaf4', 2); }, 1);
    k.f('M-40 -50H40C56 -34 60 -14 54 0C34 12 14 8 0 14C-14 8 -34 12 -54 0C-60 -14 -56 -34 -40 -50Z', ['#fff4f6', '#f0a8c4', -50, 12], 2.4); k.l('M-26 -40C-34 -26 -36 -14 -34 -2M26 -40C34 -26 36 -14 34 -2M0 -38V10', '#dc88a8', 2.4); if (k.pass) for (const [x, y] of [[-46, -18], [-18, -20], [17, -12], [46, -20], [-24, 0], [26, 2]]) k.at(x, y, 0, 1, () => k.d('M0 6C-8 0 -5 -7 0 -3C5 -7 8 0 0 6Z', '#ff7a94'));
    k.f('M-43 -58C-20 -63 20 -63 43 -58V-46C20 -51 -20 -51 -43 -46Z', ['#fffaf4', '#e8c4cc', -60, -46], 2.2); k.l('M-34 -56V-50M-22 -58V-52M22 -58V-52M34 -56V-50', '#d8a0b0', 2); k.f('M0 -54C-8 -66 -22 -64 -20 -54C-22 -44 -8 -44 0 -54C8 -66 22 -64 20 -54C22 -44 8 -44 0 -54Z', ['#ff8aa4', '#d04468', -64, -44], 2); k.f(ell(0, -54, 4.500), '#ffd35a', 1.8); peg(k, -38, -60, -.2); peg(k, 38, -60, .2); }, 2 - B); }
], WIDE = [22, 34, 26, 32, 58], HIGH = [48, 56, 62, 54, 82];
PROP.washing = (k, o) => { const i = mod(o.i | 0, 5), t = (o.t || 0) + i * .7, b = wave(t * 4.200); soft(k, 0, WIDE[i] * (1 - b * .1), 1);
  k.at(0, -HIGH[i] - 6 - b * 7, .06, 1, () => { WASH[i](k, t); if (k.pass && lite() < 1) { const w = WIDE[i]; k.at(-w - 14 + wave(t * 10) * 4, 4, 0, 1, () => k.l('M0 -16H-18M-4 0H-26M0 16H-16', '#ffffff', 3.4)); const u = mod(t * 1.300, 1); k.at(-w * .5, 26 + u * 26, 0, 1, () => k.d(ell(0, 0, 2.600, 4), '#bfeeff', 1 - u)); } }); };

// ---- a cottage with the hiccups: round as a teapot, spotted roof, a letterbox for a mouth. k is how much breath it has taken, hop runs from 1 to 0 after a hiccup.
PROP['hiccup-house'] = (k, o) => { const t = o.t || 0, still = !!o.calm, q = clamp(o.k || 0), hop = clamp(o.hop || 0), jump = bump(clamp((1 - hop) * 1.6)) * (hop > 0 ? 1 : 0), shock = clamp((o.shock || 0) * 2.5), well = !!o.well, shake = still || q < .75 ? 0 : wave(t * 46) * 1.6, up = jump * (still ? 8 : 26), W1 = 1 + q * .15 + jump * -.06 + (well && !still ? wave(t * 2.4) * .012 : 0), H1 = 1 + q * .12 + jump * .12 + shock * .06;
  soft(k, 0, 58 - up * .5, 1.5); for (const s of [-1, 1]) k.at(s * 21, -4 - up * .55, 0, 1, () => { k.f('M-7 -10H7V0C13 0 13 6 9 6H-9C-13 6 -12 0 -7 0Z', ['#9a6a4a', '#5f3a30', -10, 6], 2.2); });
  k.at(shake, -8 - up, 0, 1, () => { const X = v => v * W1, Y = v => v * H1, body = `M${X(-34)} 0C${X(-50)} ${Y(-16)} ${X(-48)} ${Y(-44)} ${X(-34)} ${Y(-54)}H${X(34)}C${X(48)} ${Y(-44)} ${X(50)} ${Y(-16)} ${X(34)} 0C${X(16)} 5 ${X(-16)} 5 ${X(-34)} 0Z`;
    k.f(body, ['#c4f0e2', '#5aa89c', Y(-54), 2], 2.8); for (const s of [-1, 1]) k.d(ell(X(s * 34), Y(-22), 8 + q * 5, 5.5 + q * 4), '#ff8fa0', .55 + q * .4);
    for (const s of [-1, 1]) { const ex = X(s * 18), ey = Y(-36); k.f(ell(ex, ey, 11, 11 + shock * 3), '#a8603c', 2); if (q > .35 && !shock) { k.f(ell(ex, ey, 8.2), '#8ed0c2', 1.2); k.l(`M${ex - 6 * s} ${ey - 4}L${ex + 4 * s} ${ey}L${ex - 6 * s} ${ey + 4}`, INK, 3); } else { k.f(ell(ex, ey, 8.2, 8.2 + shock * 3), ['#fffbe0', '#ffc24f', ey - 8, ey + 8], 1.2); if (well && !shock) k.l(`M${ex - 5} ${ey + 1}Q${ex} ${ey - 7} ${ex + 5} ${ey + 1}`, INK, 3); else { k.d(ell(ex, ey + 1, 3.4 - shock * 1.2), INK); k.d(ell(ex + 1.2, ey - .8, 1.2), '#ffffff'); } } }
    // the front door is its mouth
    if (jump > .05 || shock) k.f(ell(0, Y(-13), 11 + jump * 4, 11 + jump * 5), ['#5a2234', '#a8405a', Y(-24), 0], 2.4); else if (well) { k.f('M-12 -17Q0 -14 12 -17Q9 -3 0 -3Q-9 -3 -12 -17Z', ['#5a2234', '#a8405a', -17, -3], 2.4); } else if (q > .05) { k.f(ell(0, Y(-14), 6.5 - q * 2.5, 5 - q * 1.5), '#5a2234', 2.2); } else { k.f('M-10 -22A10 10 0 0 1 10 -22V-1H-10Z', ['#ff9a74', '#c04a48', -32, -1], 2.2); k.l('M-5 -14H5', '#5a2234', 3); }
    k.at(0, -Y(54) - jump * (still ? 4 : 14), 0, 1, () => { k.f(`M${X(-46)} 4C${X(-44)} -18 ${X(-20)} -40 0 -46C${X(20)} -40 ${X(44)} -18 ${X(46)} 4C${X(24)} 11 ${X(-24)} 11 ${X(-46)} 4Z`, ['#f08ab8', '#a03a78', -46, 8], 2.8); for (const [x, y, r] of [[-24, -10, 5], [-4, -26, 5.5], [20, -14, 5.5], [2, -4, 4.5], [34, -1, 3.6], [-36, 0, 3.4]]) k.d(ell(X(x), y, r, r * .85), '#fff0f6'); k.f('M12 -34V-56H25V-26Z', ['#ffd9a8', '#c98a5a', -56, -26], 2.2); k.f('M9 -60H28V-53H9Z', '#fff0cf', 2); });
  });
  if (k.pass && well && !still) { const u = mod(t * .6, 1); k.at(18 + u * 8, -128 - u * 22, 0, 1 - u * .3, () => k.d('M0 6C-8 0 -5 -7 0 -3C5 -7 8 0 0 6Z', '#ff8aa8', 1 - u)); }
};
// ---- a gnome who is definitely a statue. Its back is to you (hat, coat, bow) until look is 1; then its whole face is. bell shakes the hat before it turns. own: it has given up pretending.
PROP.gnome = (k, o) => { const t = o.t || 0, look = !!o.look || !!o.own, run = !!o.run, still = !!o.calm, ring = o.bell ? (still ? .1 : wave(t * 34) * .16) : 0, shock = clamp((o.shock || 0) * 2), stone = !run && !o.own && !shock, C1 = stone ? ['#a9b3b8', '#6d7c86', -50, 0] : ['#5a94d0', '#2f5a94', -50, 0], S1 = stone ? '#cdd2d0' : '#ffd2a8', B = stone ? '#e4e6e2' : '#ffffff', hat = stone ? ['#b8868a', '#84585f', -112, -52] : ['#f0605a', '#b03444', -112, -52], hop = run && !still ? Math.abs(wave(t * 11)) * 7 : shock * 12;
  soft(k, 0, 27); if (!run && !o.own) { k.f('M-24 -5H24L27 4H-27Z', ['#8d9a8a', '#5c6a62', -5, 4], 2.2); k.l('M-14 0H-4M6 0H15', '#c3cdbd', 2); }
  k.at(0, -4 - hop, run ? wave(t * 11) * .1 : 0, 1, () => { for (const s of [-1, 1]) k.at(s * 9, -2 + (run ? s * wave(t * 11) * 4 : 0), 0, 1, () => k.f('M-9 2C-10 -8 -4 -10 2 -9C8 -9 9 -4 9 2Z', ['#6a4a3a', '#3c2a2a', -9, 2], 2));
    k.f('M-20 -6C-25 -26 -17 -46 0 -47C17 -46 25 -26 20 -6C10 -1 -10 -1 -20 -6Z', C1, 2.6); k.d('M-22 -20C-10 -16 10 -16 22 -20L22 -13C10 -9 -10 -9 -22 -13Z', stone ? '#59656e' : '#5a3a2a'); if (look) k.d(ell(0, -15, 5, 4.5), stone ? '#c9cfa8' : '#ffd25a');
    const p = o.pose || 0; // fishing, pointing, thinking
    if (p === 0) { k.f('M14 -38C25 -40 31 -36 32 -31L27 -27C23 -31 19 -31 14 -30Z', C1, 2.2); k.d(ell(31, -30, 5, 5), S1); k.l('M29 -26L46 -76', stone ? '#7c8488' : '#8a5a34', 3); k.l('M46 -76Q50 -50 47 -34', '#e8f2f4', 1.6); k.f('M41 -34C47 -38 52 -34 53 -30C52 -25 45 -25 41 -29L36 -26V-36Z', ['#9fb8bc', '#5f7f8a', -36, -25], 1.8); } else if (p === 1) { k.f('M14 -40L38 -56L42 -50L18 -30Z', C1, 2.2); k.d(ell(41, -54, 5, 5), S1); k.l('M43 -56L51 -62', S1, 3.4); k.f('M-15 -40C-26 -36 -28 -26 -20 -20L-15 -24C-19 -28 -18 -31 -13 -32Z', C1, 2.2); } else { k.f('M15 -34C26 -30 24 -20 12 -22L8 -40L14 -44Z', C1, 2.2); k.d(ell(10, -44, 5, 5), S1); k.f('M-15 -36C-26 -28 -18 -18 6 -20L6 -26C-8 -25 -14 -28 -11 -33Z', C1, 2.2); }
    k.f(ell(0, -56, 17, 15), look ? S1 : B, 2.4);
    if (look) { k.f('M-17 -54C-18 -34 -8 -24 0 -22C8 -24 18 -34 17 -54C12 -48 7 -49 0 -49C-7 -49 -12 -48 -17 -54Z', B, 2.2); for (const s of [-1, 1]) { k.f(ell(s * 7, -59, 5.6 + shock, 6.6 + shock), '#ffffff', 1.4); k.d(ell(s * 6, -58, 2.6, 3.2), INK); } k.f(ell(0, -51, 5.4, 4.4), stone ? '#c5a9a4' : '#ff9a84', 1.8); if (o.own) k.l('M-6 -42Q0 -37 6 -42', '#7a3a3a', 2.4); else k.l('M-4 -41H4', '#5a5a5a', 2.4); } else { k.l('M-9 -58V-47M-3 -57V-44M3 -57V-44M9 -58V-47', '#aab4b4', 1.8); k.d('M0 -20L-9 -26V-14ZM0 -20L9 -26V-14Z', stone ? '#7b8890' : '#ffd25a'); }
    k.at(0, look ? -71 : -62, ring, 1, () => { k.f('M-21 2C-17 -10 -12 -30 6 -46C9 -30 19 -12 21 2C10 8 -10 8 -21 2Z', hat, 2.6); k.at(7, -47, ring * 3, 1, () => { k.f(ell(0, 0, 5.5, 5.5), ['#ffe27a', '#d99a2a', -5, 5], 2); k.l('M0 1V4', INK, 1.8); }); if (o.bell) for (const s of [-1, 1]) k.l(`M${7 + s * 11} -54L${7 + s * 18} -59M${7 + s * 12} -46H${7 + s * 20}`, '#fff3c0', 3); }); }); };
// ---- a cloud that has come down. sad 1 sat on the floor with a wobbling lip, 0 in the air and enjoying it; wet: raining on itself.
PROP['fallen-cloud'] = (k, o) => { const t = o.t || 0, still = !!o.calm, sad = clamp(o.sad || 0), q = clamp(o.squash || 0), wx = 1 + q * .16, hy = 1 - q * .2, bob = still ? 0 : wave(t * 2.2) * 2;
  if (sad > .5) soft(k, 0, 46); if (o.wet > 0) for (let i = 0; i < 7; i++) { const u = mod((still ? .3 : t * 1.7) + i * .37, 1), x = -33 + i * 11; k.l(`M${x} ${-12 + u * 14}L${x - 1.5} ${-5 + u * 14}`, '#8fd0ff', 3.2); }
  if (o.home && k.pass) for (const [i, c] of ['#ff9aa0', '#ffd36a', '#9fe6a0', '#8fc8ff'].entries()) k.l(`M${-54 + i * 5} 34A${54 - i * 5} ${46 - i * 5} 0 0 1 ${54 - i * 5} 34`, c, 5);
  k.at(0, -6 + bob * (1 - sad), 0, 1, () => { const X = v => v * wx, Y = v => v * hy; k.f(`M${X(-36)} 0C${X(-54)} -2 ${X(-54)} ${Y(-26)} ${X(-36)} ${Y(-27)}C${X(-36)} ${Y(-46)} ${X(-14)} ${Y(-54)} ${X(-5)} ${Y(-43)}C${X(4)} ${Y(-62)} ${X(32)} ${Y(-54)} ${X(30)} ${Y(-35)}C${X(52)} ${Y(-37)} ${X(56)} -3 ${X(36)} 0Z`, ['#ffffff', sad > .5 ? '#a9c0dc' : '#cfe4fb', Y(-54), 0], 2.8);
    k.d(`M${X(-40)} -5C${X(-20)} -11 ${X(20)} -11 ${X(42)} -6L${X(36)} -2H${X(-36)}Z`, '#7f9cc4', .35); for (const s of [-1, 1]) { k.d(ell(s * 21, Y(-17), 6, 4), '#ffb0c0', .8); if (sad > .5) { k.d(ell(s * 12, Y(-23), 3.8, 4.8), INK); k.d(ell(s * 12 + 1.2, Y(-25), 1.3, 1.5), '#ffffff'); k.l(`M${s * 7} ${Y(-33)}L${s * 17} ${Y(-30)}`, '#5a7090', 2.4); } else k.l(`M${s * 12 - 5} ${Y(-22)}Q${s * 12} ${Y(-29)} ${s * 12 + 5} ${Y(-22)}`, INK, 3); }
    if (sad > .5) { const w = still ? 0 : wave(t * 13) * 1; k.l(`M-6 ${Y(-11) + w}Q0 ${Y(-17)} 6 ${Y(-11) - w}`, INK, 2.8); } else k.f(ell(0, Y(-14), 5, 5.5), '#a8405a', 2); }); };
// ---- a sheep who has come undone. k is how much wool is back on; swell is the sneeze on its way.
PROP['undone-sheep'] = (k, o) => { const t = o.t || 0, still = !!o.calm, q = clamp(o.k || 0), w = clamp(o.swell || 0), shock = clamp((o.shock || 0) * 1.6), sh = still ? 0 : q < .4 && !w ? wave(t * 30) * .8 : w > .7 ? wave(t * 40) * 1.4 : 0, R1 = 20 + q * 17, R2 = 14 + q * 16;
  soft(k, 0, 34 + q * 8); for (const [x, y] of [[-15, 0], [-6, 3], [9, 3], [17, 0]]) k.f(`M${x - 3.5} -22H${x + 3.5}V${y - 1}H${x - 3.5}Z`, ['#6a5a60', '#3a3038', -22, 2], 2);
  k.at(sh, -30 - (still ? 0 : shock * 6), w * -.08, 1, () => { k.f(ell(0, 0, 23, 16), ['#ffd8cf', '#e0a49c', -16, 16], 2.6); if (q < .9) k.l('M-12 -6Q-8 -2 -12 2M4 -8Q8 -4 4 0', '#c98a84', 1.8);
    if (q > .04) { const n = 13, d = []; for (let i = 0; i < n; i++) { const a = i * TAU / n; d.push(ell(Math.cos(a) * R1 * .8, Math.sin(a) * R2 * .8, 6 + q * 6, 6 + q * 6)); } k.f(d.join('') + ell(0, 0, R1 * .85, R2 * .85), ['#fffaf0', '#dccfc0', -R2 - 8, R2 + 8], 2.6); k.d(ell(0, 0, R1 * .86, R2 * .86), '#fbf2e4'); const turns = Math.ceil(q * 5); for (let i = 0; i < turns; i++) k.l(`M${-R1 * .8} ${-R2 * .6 + i * R2 * .3}Q0 ${-R2 * .3 + i * R2 * .32} ${R1 * .8} ${-R2 * .6 + i * R2 * .3}`, '#cdbba8', 2); }
    if (!o.well) k.l(`M${-R1 * .8} 4Q${-R1 - 14} 12 ${-R1 - 8} 24T${-R1 - 22} 31`, '#fff3e0', 3.4);
    k.at(R1 * .72 + 8, -13 - w * 9, w * -.5 + shock * .4, 1, () => { for (const s of [-1, 1]) k.f(`M${s * 7} -8C${s * 20} -14 ${s * 22} -3 ${s * 9} -2Z`, ['#7a6a72', '#4a3c46', -12, 0], 2); k.f('M-11 -12C-10 -20 10 -20 11 -12C12 0 8 13 0 13C-8 13 -12 0 -11 -12Z', ['#7a6a72', '#463a44', -18, 13], 2.4); k.f(ells4, ['#fffaf0', '#e2d6c8', -24, -10], 2);
      for (const s of [-1, 1]) if (w > .35 || shock) k.l(`M${s * 5 - 3} -5L${s * 5 + 3} -3M${s * 5 - 3} -1L${s * 5 + 3} -3`, '#fff8ea', 2); else if (o.well) k.l(`M${s * 5 - 3} -2Q${s * 5} -7 ${s * 5 + 3} -2`, '#fff8ea', 2.4); else { k.d(ell(s * 5, -4, 3.4, 4), '#fff8ea'); k.d(ell(s * 5 + .8, -3.6, 1.6, 2.1), INK); }
      k.d(ell(0, 6, 4 + w * 2.5, 2.6 + w * 3.5 + shock * 3), w > .2 || shock ? '#c25a68' : '#2c2230'); }); }); };
const ells4 = [[-7, -17, 5], [0, -20, 6], [7, -17, 5]].map(([x, y, r]) => ell(x, y, r, r)).join('');
PROP['toll-gate'] = (k, o) => { const t = o.t || 0, q = clamp(+o.open || 0), a = -1.28 * q + wave(t * 2) * .006 + (q > .97 ? wave(t * 5) * .008 : 0); soft(k, -70, 42, 1.4); soft(k, 92, 14, 1.4); if (!k.pass) oval(k.g, -34 + 62 * Math.cos(a), 3, 64 * Math.cos(a), 5, 'rgba(8,20,26,.24)');
  // the booth, built for somebody the size of a boot
  k.f('M-98 0V-62H-46V0Z', ['#e0a45e', '#8a5230', -62, 0]); k.l('M-85 -60V-2M-59 -22V-2M-72 -22V-2', '#7a4628', 2); k.f('M-91 -52H-53V-26H-91Z', ['#2a2140', '#57406a', -52, -26], 2.4); k.light(-72, -38, 34, '#ffb84a', .7); k.at(-72, -52, 0, 1, () => { k.l('M0 0V4', '#ffd35a', 2); k.f(ell(0, 8, 5, 5.500), ['#fff6c0', '#ffa83a', 2, 14], 1.6); });
  k.f('M-91 -52H-82C-82 -44 -85 -38 -91 -34ZM-53 -52H-62C-62 -44 -59 -38 -53 -34Z', ['#ff8a7a', '#c23d4a', -52, -34], 1.8); k.f('M-97 -28H-47V-21H-97Z', ['#ffd69a', '#b87440', -28, -21], 2); coin(k, -80, -31, .62); coin(k, -76, -34, .62); k.f('M-63 -34H-55V-28H-63Z', '#8a5230', 1.6); k.l('M-60 -35L-52 -44', '#fff6e0', 2.6);
  k.f(ell(-72, -11, 7), GOLD(-18, -4), 2); k.l('M-72 -14V-8', '#8a5a1c', 2.6);
  k.f('M-108 -58L-94 -84H-50L-36 -58C-52 -54 -92 -54 -108 -58Z', ['#8fc46a', '#3a7048', -84, -56]); k.l('M-104 -62L-40 -62M-97 -72H-46M-88 -83L-94 -58M-72 -84V-56M-56 -83L-50 -58', '#2f6040', 2.2); for (const [x, z] of [[-90, 1], [-83, .7]]) k.at(x, -78, -.1, z, () => { k.l('M0 2V-7', '#fff3d7', 5, 1); k.f('M-9 -6C-8 -17 8 -17 9 -6Z', ['#ff7a6a', '#c23d4a', -15, -6], 2); k.d(ell(-3, -10, 1.8), '#fff3d7'); k.d(ell(4, -9, 1.5), '#fff3d7'); });
  k.f('M-76 -84V-94H-68V-84Z', '#7a4a2a', 2); k.at(-72, -97, wave(t * 2) * .1, 1, () => k.f('M-9 3C-7 -9 7 -9 9 3Z', GOLD(-7, 3), 2));
  // where the far end rests
  k.f('M87 2L88 -40L78 -56L84 -60L92 -48L101 -60L107 -55L97 -40L98 2Z', [...WOOD, -60, 2], 2.4); k.d('M80 1L85 -9L89 0L93 -10L97 0L102 -8L105 1Z', '#6fc05a');
  k.f('M-41 2V-64C-41 -70 -27 -70 -27 -64V2Z', [...WOOD, -68, 2], 2.4); k.l('M-34 -40V-8', '#8a5230', 2);
  k.at(-34, -54, a, 1, () => { k.f('M-18 -6H132C137 -6 137 6 132 6H-18Z', ['#fffaf0', '#dcc8a8', -6, 6]); if (k.pass) for (let x = 4; x < 130; x += 28) k.d(`M${x + 5} -5H${x + 19}L${x + 13} 5H${x - 1}Z`, '#e0404e'); k.f(ell(-22, 0, 13, 12), ['#a9b8c4', '#566878', -12, 12], 2.2); k.l('M-32 -4C-26 2 -18 2 -12 -4M-22 -11V11', '#e8c890', 2.4);
    k.at(66, 5, -a + wave(t * 2.200) * .06, 1, () => { k.l('M-8 0V9M8 0V9', '#8a5a34', 2.4); k.at(0, 20, 0, 1, () => { k.f('M-15 -12H15V11H-15Z', ['#ffe9b8', '#d9a860', -12, 11], 2.2); coin(k, 0, -.500, 1.05); }); }); });
  k.f(ell(-34, -54, 5.500), GOLD(-60, -48), 2); k.d('M-104 2L-99 -8L-95 1L-90 -7L-86 2ZM-46 2L-42 -9L-37 0L-31 -8L-26 2Z', '#6fc05a'); };

// ---- the log. spin grows as it rolls whichever way it goes; dir is the way it goes.
const LR = 42;
PROP.log = (k, o) => { const dir = o.dir === -1 ? -1 : 1, a = (o.spin || 0) * dir, L = lite(); if (!k.pass) oval(k.g, dir * -4, -14, 54, 26, 'rgba(8,20,26,.34)');
  if (k.pass && !o.still) for (const [y, l] of [[-96, 26], [-74, 38], [-52, 30], [-26, 22]]) k.l(dir > 0 ? `M-54 ${y}H${-54 - l}` : `M54 ${y}H${54 + l}`, '#ffffff', 5);
  k.f('M-42 -42V-84A42 42 0 0 1 42 -84V-42Z', ['#b87e4a', '#5a3524', 0, 0, -30, 46]);
  // bark runs over the top and away
  const over = (n, off, fn, lo = .05) => { for (let i = 0; i < n; i++) { const u = a + off + i * TAU / n, c = Math.cos(u); if (c > lo) k.at(LR * Math.sin(u), -42 - LR * c, 0, Math.max(.12, c), () => fn(i), .75); } };
  if (k.pass) { over(13, 0, i => k.d(i % 2 ? 'M-3 0L-4 -20L-1 -34L-3 -56H3L4 -36L2 -18L4 0Z' : 'M-2.500 0L1 -24L-2 -56H2.500L4 -26L2 0Z', '#4a2a1e', .85)); over(13, .22, () => k.d('M-1.500 -4L0 -30L-1 -52H2L3 -28L1 -4Z', '#e0ac70', .7)); }
  over(3, .5, i => { k.at(0, -28 - i * 7, 0, 1, () => { if (i === 1) { k.d(ell(0, 0, 11, 9), '#4a2a1e'); k.d(ell(0, 0, 7.500, 6), '#d99a5c'); k.d(ell(1, 0, 3.500, 3), '#4a2a1e'); } else { k.d('M-13 6C-16 -6 -8 -16 0 -13C10 -18 17 -4 12 6C6 14 -8 13 -13 6Z', '#6fb84a'); k.d(ell(-3, -4, 5, 4), '#b8e86a'); } }); }, .1);
  k.at(0, -42, 0, 1, () => { k.f(ell(0, 0, LR), ['#9a6238', '#5a3524', -42, 42]); k.at(0, 0, a, 1, () => { k.f(ell(0, 0, 35), '#f4cd8c', 2); k.d(ell(-1, 1, 28), '#d99a5c'); k.d(ell(0, 0, 25), '#f4cd8c'); k.d(ell(2, 0, 18), '#d99a5c'); k.d(ell(2, 0, 15), '#f8d89c'); k.d(ell(3, 1, 8.500), '#d99a5c'); k.d(ell(3, 1, 5), '#8a4f2c'); k.f('M4 1L30 -17C34 -10 35 -3 34 4Z', '#6a3a24', 2); k.l('M-2 6L-14 28M-4 -4L-26 -16', '#a86a3c', 2.6);
      k.at(-15, -22, .4, 1, () => { if (k.pass) for (let i = 0; i < 5; i++) k.at(0, 0, i * TAU / 5, 1, () => k.d(ell(0, -5.500, 3.200, 4), '#ffffff')); k.d(ell(0, 0, 3.200), '#ffd35a'); }); k.f('M-20 34L-12 47L-6 40L2 49L6 39Z', '#6fb84a', 2); });
    k.d('M-28 -22C-20 -33 -8 -37 2 -37C-8 -32 -18 -25 -23 -16Z', '#ffffff', .35); });
  // somebody was asleep on it
  if (L < 1) { const j = o.still ? 0 : wave(a * 6); k.at(dir * 2, -112 - Math.abs(j) * 4, 0, dir, () => { for (const [x, s] of [[-7, 1], [0, -1], [7, 1]]) k.at(x, 0, s * j * .7, 1, () => k.l('M0 0V9', '#33203a', 3, 1)); k.f('M-15 1C-16 -18 12 -20 13 0Z', ['#ff7a5a', '#b82a3e', -16, 1], 2); k.l('M-2 -15L-3 0', N, 2); for (const [x, y] of [[-9, -6], [5, -8]]) k.d(ell(x, y, 2.600), N); k.f(ell(16, -6, 8, 7.500), '#3a2a44', 1.8); for (const x of [14, 20]) { k.d(ell(x, -7, 3.200, 4), '#ffffff'); k.d(ell(x + .8, -6.500, 1.500), N); } k.l('M13 -13L10 -20M19 -13L23 -20', '#3a2a44', 2.600, 1); }, 1); }
  if (k.pass && L < 2 && !o.still) for (let i = 0; i < 3; i++) { const u = mod(Math.abs(o.spin || 0) * .7 + i / 3, 1); k.at(-dir * (36 + u * 34), -4 - u * 14, 0, 4 + u * 7, () => k.d(ell(0, 0, 1), CREAM, .85 * (1 - u))); } };

const beeBody = (k, up) => { k.at(-1, -5, -.35 + up * .5, 1, () => k.f(ell(-2, -6, 4, 7), '#e8fbff', 1.4)); k.f('M-9 0C-9 -7 8 -7 9 0C8 7 -9 7 -9 0Z', '#ffd035', 1.6); k.l('M-4 -4V4M1 -5V5', N, 2.6); k.d(ell(6.500, -1, 1.500), N); };
PROP['bee-nest'] = (k, o) => { const t = o.t || 0, h = clamp(o.hit || 0), F = o.face === -1 ? -1 : 1, a = wave(t * 19) * .3 * h + wave(t * 1.700) * .03;
  k.at(0, 0, 0, F, () => {
    k.d('M-50 2L-46 -9L-41 0L-36 -12L-30 1L-24 -8L-20 2Z', '#6fc05a'); k.f('M-42 2C-38 -30 -42 -70 -38 -104L-50 -122L-43 -126L-34 -114C-20 -124 8 -122 22 -118L30 -126L34 -122L28 -112C10 -110 -12 -112 -25 -102C-28 -70 -26 -30 -26 2Z', [...WOOD, -126, 2]); k.l('M-34 -92C-36 -60 -33 -40 -34 -14M-24 -110C-10 -117 6 -116 18 -114', '#6a3d24', 2.4);
    k.at(29, -118, wave(t * 1.500) * .12, 1, () => k.f('M0 0C4 -14 18 -18 26 -12C22 0 10 6 0 0Z', ['#a8dc62', '#4f9440', -16, 3], 2)); k.at(-46, -122, -.3, 1, () => k.f('M0 0C-4 -13 -16 -16 -24 -10C-19 1 -9 5 0 0Z', ['#a8dc62', '#4f9440', -14, 3], 2));
    k.at(6, -113, a, 1, () => { k.l('M-6 -4C-4 6 4 6 6 -4M0 2V14', '#e8c890', 5, 1);
      k.at(0, 14, 0, 1 + h * .06, () => { k.f('M-13 0C-4 -6 6 -6 13 0C24 2 28 10 26 16C36 20 39 30 36 37C42 43 41 54 35 58C36 67 28 74 20 74C12 82 -12 82 -20 74C-28 74 -36 67 -35 58C-41 54 -42 43 -36 37C-39 30 -36 20 -26 16C-28 10 -24 2 -13 0Z', ['#ffd76a', '#d0782a', -4, 80]);
        k.l('M-25 17C-10 23 10 23 25 17M-35 37C-14 45 14 45 35 37M-34 58C-14 66 14 66 34 58', '#a85a1e', 3); k.l('M-19 7C-8 11 -2 12 4 12M-29 25C-20 30 -12 31 -4 32M-34 46C-26 51 -18 52 -10 53', '#fff0a8', 3.4);
        k.f(ell(8, 48, 13, 12.500), '#3a1c14', 2.600); if (h > .15) for (const x of [3, 14]) { k.d(ell(x, 47, 4.200, 5), '#fff6c8'); k.d(ell(x + .5, 48, 2), N); k.l(x < 9 ? 'M-1 40L6 43' : 'M18 40L11 43', '#fff6c8', 2.4); }
        k.f('M-8 36C-6 28 22 28 25 36L22 42C19 37 16 41 13 41C10 37 6 41 3 41C0 37 -3 41 -6 42Z', ['#ff8a7a', '#c23d4a', 29, 42], 2); k.f('M-6 60H23V65H-6Z', [...WOOD, 60, 65], 2); k.f('M-24 61C-26 72 -21 78 -19 84C-16 78 -13 72 -15 64Z', '#ffc23a', 1.800); k.d(ell(-20, 70, 1.600, 3), '#fff6c8'); }, 1 - h * .05); });
    if (h > .02 && k.pass) for (const [x, s] of [[-46, 1], [60, -1]]) k.at(x + s * wave(t * 19) * 5, -62, 0, s, () => { k.l('M0 -20C-9 -8 -9 8 0 20M-12 -13C-18 -5 -18 5 -12 13', INK, 7); k.l('M0 -20C-9 -8 -9 8 0 20M-12 -13C-18 -5 -18 5 -12 13', CREAM, 3.6); }, 1);
    const n = (lite() ? 2 : 3) + (h > .3 ? 2 : 0), w = 1.8; for (let i = 0; i < n; i++) { const u = t * w + i * TAU / n; k.at(8 + Math.cos(u) * 52, -58 + wave(u * 2 + i) * 14 - wave(u) * 12, 0, wave(u) > 0 ? -1 : 1, () => beeBody(k, wave(t * 40 + i)), 1); }
  }, 1); };

const spike = (n, R, q, f = 1) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - .1, r = i % 2 ? q : i % 4 ? R * f : R; d += `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; } return d + 'Z'; }, WARN = spike(14, 72, 50, .9), WARN2 = spike(14, 60, 46, .92);
PROP.puffball = (k, o) => { const t = o.t || 0, s = clamp(o.swell || 0), hot = clamp((s - .8) / .06), F = o.face === -1 ? -1 : 1, R = .66 + s * .62, sh = hot ? wave(t * 47) * 2.200 * hot : s > .4 ? wave(t * 30) * s * .8 : 0, br = 1 + wave(t * (hot ? 11 : 4)) * (.02 + s * .015), cy = -8 - 36 * R;
  // about to go: a jagged ring stands out all round it
  if (hot) k.at(0, cy, wave(t * 9) * .06, hot * (1 + wave(t * 16) * .05), () => { k.f(WARN, '#ffe45a', 2); k.d(WARN2, '#fffbe0'); });
  k.at(0, 0, 0, F, () => { k.f('M-16 2C-12 -4 -13 -12 -11 -20H12C13 -12 13 -4 18 2C8 7 -8 7 -16 2Z', ['#fff0d0', '#c49a78', -20, 4]);
    k.at(sh, cy, sh * .012, R * br, () => {
      k.f('M-36 6C-40 -16 -24 -37 0 -37C24 -37 40 -16 36 6C33 24 18 33 0 33C-18 33 -33 24 -36 6Z', ['#fffaf0', '#d8b080', -37, 33]); k.d('M-27 -8C-25 -22 -14 -30 -3 -31C-13 -24 -19 -15 -20 -4Z', '#ffffff', .85);
      for (const [x, y, q] of [[14, -25, 5], [-8, -20, 4], [27, -10, 4.500], [-28, 9, 4.500], [27, 13, 4], [-12, 25, 4.200], [13, 26, 3.600]]) { k.d(ell(x, y, q, q * .8), '#b88a58'); }
      if (s > .35) k.l('M-34 -4L-27 -6M33 -14L27 -15M-20 -28L-16 -23M22 -27L19 -22', '#9a6a40', 2.600);
      // the face, trying very hard not to
      if (s < .4) { for (const x of [-5, 13]) { k.d(ell(x, -5, 3.600, 5), N); k.d(ell(x + 1, -7, 1.400), '#ffffff'); } k.l('M0 7Q5 10 10 7', N, 2.800); }
      else { k.l('M-10 -10L-2 -5L-10 -1M19 -10L11 -5L19 -1', N, 3.400); k.f(ell(4.500, 8, 3.200, 2.800), '#6a2a2a', 1.600); k.l('M-12 -17L-3 -14M21 -17L12 -14', N, 2.800); }
      for (const x of [-14, 22]) k.at(x, 6, 0, 1 + s * .5, () => k.d(ell(0, 0, 6, 4.500), '#ff6a5a', .3 + s * .35));
      if (hot) { k.f('M-9 -37L-4 -27L0 -31L3 -23L7 -31L12 -26L13 -36C6 -40 -2 -40 -9 -37Z', '#fff36a', 2.400); k.l('M-35 0L-28 3L-31 8L-24 12M35 -2L29 2L32 7L25 11', N, 2.600); }
      k.f('M-10 -34C-6 -42 6 -42 11 -34C6 -30 -4 -30 -10 -34Z', hot ? '#5a2a30' : '#8f6040', 2); }, R * (2 - br));
    if (s > .4 && lite() < 1) for (const [x, d] of [[-1, -.5], [1, .4]]) { const u = mod(t * 1.600 + d, 1); k.at(x * 38 * R, cy - 10 * R + u * 16, 0, 1, () => k.d('M0 -6C5 1 4 6 0 6C-4 6 -5 1 0 -6Z', '#8fe6ff', 1 - u)); }
    if (hot && k.pass) for (const [x, r] of [[-7, -.45], [2, 0], [11, .45]]) { const u = mod(t * 3 + x * .13, 1); k.at(x + Math.sin(r) * u * 34, cy - 40 * R - u * 26, 0, 1 + u * .6, () => { k.d(ell(0, 0, 7), INK, .8 * (1 - u)); k.d(ell(0, 0, 5), '#fffbe0', 1 - u); }); }
    k.d('M-28 3L-24 -9L-19 1L-15 -6L-11 3ZM10 3L15 -8L19 1L24 -11L30 3Z', '#6fc05a'); }, 1); };

// ---- two areas. r is in squares, a circle on the ground whose edge is the true reach; x,y is its middle. They fade in and out with k and otherwise move with t, so k can be held at .5.
const hold = k => clamp(Math.min(k, 1 - k) * 9), edge = (g, R, n, inner, off) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = off + i * Math.PI / n, q = i % 2 ? inner : R; g.lineTo(Math.cos(a) * q, Math.sin(a) * q * SQ); } g.closePath(); };
const WING = P(ell(-1, -9, 4.600, 7.500)), WINGB = P(ell(-7, -8, 4, 6.500)), BEE = P('M-11 0C-11 -9 9 -9 11 0C9 9 -11 9 -11 0Z'), STRIPE = P('M-5 -6V6M1 -7V7'), STING = P('M-9 -4L-24 0L-9 4Z'), BROW = P('M3 -7L10 -3');
FX.bees = (g, k, o) => { const t = o.t || 0, R = (o.r || 1) * 100, mad = !!o.angry, A = hold(k), w = mad ? 5.600 : 2, L = lite(); if (A <= 0) return; g.lineJoin = g.lineCap = 'round'; const base = g.globalAlpha, al = a => { g.globalAlpha = base * A * a; };
  if (mad) edge(g, R, Math.round(R * .16 + 6), R - 17, t * 1.200); else { g.beginPath(); g.ellipse(0, 0, R - 4, (R - 4) * SQ, 0, 0, TAU); }
  al(mad ? .34 : .24); g.fillStyle = mad ? '#ff7a3a' : '#ffd35a'; g.fill(); if (!mad) { g.setLineDash([17, 15]); g.lineDashOffset = -t * 26; } al(.8); g.strokeStyle = INK; g.lineWidth = mad ? 11 : 10; g.stroke(); al(1); g.strokeStyle = mad ? '#ffdf4a' : '#ffe9a0'; g.lineWidth = 5; g.stroke(); g.setLineDash([]);
  const n = clamp(Math.round(5 + (o.r || 1) * 4), 7, L ? 10 : 15), bees = []; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, f = Math.sqrt((i + .5) / n) * (mad ? .56 : .82), u = s * (t * w + wave(t * 1.3 + i * 1.9) * .3) + i * 2.399, wob = 1 + wave(t * w * 1.700 + i * 2) * .14, x = Math.cos(u) * R * f * wob, y = Math.sin(u) * R * f * wob * SQ; bees.push([x, y, -Math.sin(u) * s < 0 ? -1 : 1, Math.cos(u) * s, i]); }
  al(.3); for (const [x, y] of bees) oval(g, x, y + 4, 11, 4, '#0b1c22'); bees.sort((a, b) => a[1] - b[1]);
  for (const [x, y, d, v, i] of bees) { g.save(); g.translate(x, y - 20 - wave(t * 7 + i) * 4); g.scale(d * 1.150, 1.150); g.rotate(v * .5);
    if (mad) { al(.85); g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.moveTo(-28, -5); g.lineTo(-42, -5); g.moveTo(-28, 5); g.lineTo(-38, 5); g.stroke(); }
    al(1); g.strokeStyle = INK; g.lineWidth = 6; if (mad) g.stroke(STING); g.stroke(BEE); const W = wave(t * 60 + i * 2) > 0 ? WING : WINGB; g.lineWidth = 4; g.stroke(W); if (mad) { g.fillStyle = '#ffffff'; g.fill(STING); } g.fillStyle = mad ? '#ffb02a' : '#ffd84a'; g.fill(BEE); g.strokeStyle = N; g.lineWidth = 3.600; g.stroke(STRIPE); g.fillStyle = '#eafcff'; g.fill(W); disc(g, 7, -1, 2.400, mad ? '#c2203a' : N); if (mad) { g.strokeStyle = N; g.lineWidth = 2.600; g.stroke(BROW); } g.restore(); }
  g.globalAlpha = base; };
const scallop = (g, R, n, off) => { const h = Math.PI / n, a = R * .9, c = 2 * R - a * Math.cos(h); g.beginPath(); for (let i = 0; i <= n; i++) { const u = off + i * 2 * h, x = Math.cos(u) * a, y = Math.sin(u) * a * SQ; if (!i) g.moveTo(x, y); else g.quadraticCurveTo(Math.cos(u - h) * c, Math.sin(u - h) * c * SQ, x, y); } g.closePath(); };
FX.spores = (g, k, o) => { const t = o.t || 0, R = (o.r || 1) * 100, A = hold(k), L = lite(); if (A <= 0) return; const base = g.globalAlpha, al = a => { g.globalAlpha = base * A * a; }, n = Math.round(R * .06 + 5); g.lineJoin = 'round';
  scallop(g, R - 4, n, t * .150); al(.52); g.fillStyle = '#cf8ef5'; g.fill(); al(.85); g.strokeStyle = INK; g.lineWidth = 11; g.stroke(); al(1); g.strokeStyle = '#f6e4ff'; g.lineWidth = 5; g.stroke();
  scallop(g, R * (.72 + wave(t * 1.700) * .025), n - 1, -t * .220); al(.3); g.fillStyle = '#ffd9f8'; g.fill(); al(.5); g.strokeStyle = '#fff4ff'; g.lineWidth = 3; g.stroke();
  const m = Math.round(clamp(8 + (o.r || 1) * 7, 8, L ? 12 : 24)); for (let i = 0; i < m; i++) { const u = mod(t * .33 + i * .618, 1), f = Math.sqrt((i + .5) / m) * .82, a = i * 2.399 + wave(t * .7 + i) * .12, x = Math.cos(a) * R * f, y = Math.sin(a) * R * f * SQ + 12 - u * 34, q = 4 + i % 3 * 1.500; al(bump(u) * .9); disc(g, x, y, q + 2.600, '#5a3a86'); disc(g, x, y, q, i % 3 ? '#ffe6fa' : '#ffd35a'); }
  g.globalAlpha = base; };
root.ArtWildC = { OWN };
})(typeof window === 'undefined' ? globalThis : window);
// Named troublemakers: twelve dressings that fit any foe, in the order of Content.wanted, and the wanted poster. ArtMove.picture calls dress() when it is given o.named.
// 0 crown of forks, 1 gardening bonnet with a lawn on it, 2 patched balloon, 3 monocle and bow tie, 4 duck ring, 5 welly, 6 luggage, 7 tea cosy, 8 long scarf, 9 tall wig with a ship, 10 stuck-on moustache, 11 turned-up collar and trilby.
(function (root) {
'use strict';
const { TAU, INK, ell, clamp, ease, wave, bump, canvas, draw, disc, rnd, halo } = root.ArtKit, { CAST } = root.ArtCast, M = root.ArtMove, N = '#0f1720', KINDS = 12;
// Where things sit on each foe. head: start of the path that marks the head's frame (else its first hollow eye); body: the same for the body (else the head's).
// T top of the head [x, y, half width, tilt], K neck [x, y, half width], L upper lip [x, y, scale], E near eye [x, y, r] when it has no hollow ones, side: a head seen from the side, so nothing hangs down its front; own: groups that are its own hat [x, y, how many to let by first, give in x, in y, least depth], left off under another.
// crown: a frame of its own for T. mark: a part that slides up and down in its frame, with where it usually is. level: it rolls, but what it wears stays the right way up. B: moves the balloon. alt: another set for when the foe has come apart.
const HALF = { head: 'M-33 7L-39 -13L-25 -30L-8', T: [-14, -36, 21, -.1], K: [-12, 24, 20], L: [-10, 13, .75] }, FIT = {
  husk: { T: [0, -88, 25, -.08], K: [2, -24, 31], L: [4, -36, 1] }, mite: { T: [1, -71, 24, -.06], K: [0, -13, 29], L: [5, -22, .95] },
  prefect: { T: [0, -89, 25, -.08], K: [2, -24, 31], L: [4, -36, 1], own: [[1, -92]] }, spitter: { B: [-15, -10], crown: 'M-30 -3C-37 -23', T: [0, -21, 25, -.08], K: [0, -22, 25], L: [6, -26, .85], own: [[-15, -76], [4, -31]] },
  eel: { body: 'M-40 -8C-34 -30', side: 1, T: [-6, -26, 19, -.14], K: [9, -48, 14], L: [25, 9, .75] }, jumper: { body: 'M-40 -8C-34 -30', side: 1, T: [-6, -26, 19, -.14], K: [9, -48, 14], L: [25, 9, .75], own: [[16, -70, 1]] },
  wasp: { body: ell(3, -4, 15, 14), side: 1, T: [0, -21, 17, -.06], K: [14, 4, 14], L: [8, 13, .75] }, spore: { head: 'M-15 -58C-24 -66', T: [0, -70, 23, -.05], K: [0, -3, 24], L: [4, -13, .9], alt: { head: 'M0 -21C14 -14', T: [0, -19, 13, -.05], K: [0, 11, 12], L: [2, 7, .5], E: [8, -1, 5] } }, beetle: { side: 1, T: [17, -55, 16, -.24], K: [18, -13, 16], L: [25, -23, .7] },
  drummer: { T: [2, -33, 25, -.06], K: [4, 28, 24], L: [8, 11, .95], own: [[-1, -76]] }, magpie: { body: 'M-20 -28C-26 -50', side: 1, T: [-2, -25, 20, -.18], K: [6, -58, 18], L: [22, 9, .75], own: [[-1, -21]] },
  mole: { head: 'M-6 -2C4 -16', body: 'M-38 -14C-44', side: 1, T: [-6, -32, 25, -.16], K: [4, -26, 36], L: [32, 9, .85], E: [9, -6, 9] }, 'looking-glass': { T: [0, -114, 22, -.06], K: [0, -26, 23], L: [2, -48, .9] },
  twins: { body: 'M-18 -64H19', T: [0, -21, 21, -.06], K: [1, -61, 17], L: [4, 15, .85] }, snail: { body: 'M-52 -2C-46', T: [0, -52, 19, 0], K: [46, -16, 14], L: [7, 12, .75] },
  clerk: { body: 'M-20 -14C-26 -34', T: [2, -24, 23, -.06], K: [2, -55, 18], L: [5, 16, .9] }, filer: { body: 'M-20 -14C-26 -34', T: [2, -26, 23, -.06], K: [2, -55, 18], L: [5, 18, .9] },
  porter: { T: [0, -90, 29, -.05], K: [1, -25, 37], L: [3, -31, 1], own: [[0, -104]] }, finch: { side: 1, T: [2, -64, 20, -.14], K: [3, -20, 23], L: [18, -26, .8] }, geyser: { head: 'M-22 -19C-8 -12', mark: [/^M-24 (-?[\d.]+)C-10 /, -71], T: [0, -76, 24, -.05], K: [1, -13, 24], L: [4, -28, .85], E: [14, -46, 8], own: [[0, -72, 0, 8, 45]] },
  clinker: { level: 1, head: 'M-33 7L-39 -13L-25 -30L-7', T: [-2, -37, 27, -.06], K: [2, 22, 29], L: [8, 11, 1], own: [[4, -66, 0, 1, 5]], alt: HALF }, stoker: { level: 1, head: 'M-33 7L-39 -13L-25 -30L-7', T: [-2, -45, 26, -.06], K: [2, 22, 29], L: [8, 11, 1], alt: HALF }, moth: { body: 'M-13 -8L-16 0', T: [1, -20, 17, 0], K: [1, 5, 14], L: [3, 13, .65] }, chandelier: { T: [0, -32, 19, -.04], K: [0, 18, 13], L: [2, 7, .8] },
  blank: { head: ell(0, 0, 20, 19), body: 'M-18 -58C-27 -48', T: [1, -22, 22, -.06], K: [1, -52, 19], L: [5, 14, .8], E: [11, 0, 8], own: [[0, -8, 0, 1, 6, 3]], alt: { fall: 1, head: 'M-31 -5C-20 -14', T: [2, -8, 22, 0], L: [2, 12, .8], E: [9, 6, 8], own: [[-1, -62, 0, 4, 49]] } }, 'bun-baker': { head: 'M-18 0C-20 -20', body: 'M-15 -40C-20', side: 1, T: [-3, -29, 21, -.1], K: [3, -38, 20], L: [27, 9, .75], E: [12, -4, 8] },
  skittle: { head: 'M-20 0C-30', T: [1, -88, 17, -.05], K: [1, -48, 18], L: [3, -57, .75], E: [9, -71, 7] }, knight: { body: 'M-19 2C-27', T: [1, -30, 23, -.06], K: [1, -33, 19], L: [3, 0, 1], own: [[-1, -10]] },
  straw: { head: 'M-21 -12C-25', T: [1, -46, 23, -.06], K: [1, 0, 19], L: [3, -7, .95], E: [12, -24, 9] }, 'straw-swinger': { head: 'M-21 -12C-25', T: [1, -54, 21, -.06], K: [1, 0, 19], L: [3, -7, .95], E: [12, -24, 9] }, 'straw-thrower': { head: 'M-21 -12C-25', T: [1, -53, 20, -.06], K: [1, 0, 19], L: [3, -7, .95], E: [12, -24, 9] }
};
FIT.faceless = { head: 'M-14 -78C-13', T: [1, -94, 22, -.06], K: [0, -57, 18], L: [4, -70, .85], E: [12, -80, 8] }; FIT['mite-ride'] = FIT.mite; FIT.crust = { T: [-4, -26, 27, -.08], K: [-2, 44, 31], L: [3, 7, .95], own: [[-2, -84, 0, 1, 12]] };
// Walk through the figure without drawing it, to learn where its head, body and eyes are in this very pose.
let pad = null; const EYE = /^M(-?[\d.]+) (-?[\d.]+)a([\d.]+) ([\d.]+)/;
function find(k, type, fig, r, args) {
  const F = FIT[type] || {}, g0 = k.g, back = k.back, A = F.alt && (!F.alt.fall || args.act === 'fall') ? F.alt : null, out = { eyes: [] }; let dy = 0; pad = pad || canvas(2, 2).getContext('2d'); pad.setTransform(1, 0, 0, 1, 0, 0);
  const see = (d, fill, a) => { if (typeof d !== 'string') return; if (F.crown && !out.crown && d.startsWith(F.crown)) out.crown = pad.getTransform(); if (A && !out.alt && d.startsWith(A.head)) out.alt = pad.getTransform(); if (F.mark) { const m = F.mark[0].exec(d); if (m) dy = +m[1] - F.mark[1]; } if (F.head && !out.head && d.startsWith(F.head)) out.head = pad.getTransform(); if (F.body && !out.body && d.startsWith(F.body)) out.body = pad.getTransform(); if (fill === '#0a0d14' && typeof a !== 'number' || fill === '#0f2226' && d[d.length - 1] === 'Z') { const m = EYE.exec(d); if (m) { if (!out.first) out.first = pad.getTransform(); if (out.eyes.length < 2) out.eyes.push([+m[1] + +m[3], +m[2], +m[3], +m[4]]); } } };
  k.g = pad; k.back = false; k.f = see; k.d = see; k.l = see; try { fig(k, { ...r }, args); } finally { delete k.f; delete k.d; delete k.l; k.g = g0; k.back = back; }
  const t = M.TALL[type] || 96, [p, q] = out.eyes, w = q ? Math.max(9, Math.abs(q[0] - p[0])) : 18, x = q ? (p[0] + q[0]) / 2 : p ? p[0] : 2, y = p ? p[1] : -t * .6; out.head = out.head || out.first || pad.getTransform(); out.body = F.body ? out.body || out.head : out.head;
  const G = out.alt ? { ...F, ...A } : F; if (out.alt) { out.head = out.alt; if (!F.body) out.body = out.alt; } out.crown = out.alt ? null : out.crown;
  if (F.level && !out.alt) { const m = out.head, a = Math.atan2(m.b, m.a), q = clamp(a, -.35, .35); if (Math.abs(a) > .35) out.crown = out.body = pad.getTransform().translate(m.e, m.f).rotate(q * 180 / Math.PI); }
  out.B = F.B || [0, 0]; out.T = G.T || [x, y - w * 1.5, w * 1.25, -.06]; out.K = G.K || [x, y + w * 1.6, w * 1.4]; out.L = G.L || [x, y + w * .8, w / 21]; out.E = (!out.eyes.length || !F.mark) && G.E || (q ? [Math.max(p[0], q[0]), q[0] > p[0] ? q[1] : p[1], Math.max(p[2], p[3], q[2], q[3]) + 1] : p ? [p[0], p[1], p[2] + 3] : [x + 8, y, 8]); if (dy) for (const q of G.E && !out.eyes.length ? ['T', 'L', 'E'] : ['T', 'L']) { out[q] = [...out[q]]; out[q][1] += dy; } out.side = F.side; out.own = G.own; return out;
}
const on = (k, m, fn) => { const g = k.g; g.save(); g.transform(m.a, m.b, m.c, m.d, m.e, m.f); fn(); g.restore(); }, turn = m => Math.atan2(m.b, m.a), F1 = v => v.toFixed(1);
const hat = (k, a, fn) => on(k, a.crown || a.head, () => k.at(a.T[0], a.T[1], a.T[3] || 0, a.T[2] / 22, fn)), neck = (k, a, fn) => on(k, a.body, () => k.at(a.K[0], a.K[1], 0, 1, fn));
// The same place, but upright whatever the body does: for things that hang.
const plumb = (k, m, x, y, fn) => on(k, m, () => k.at(x, y, -turn(m), 1, fn));
const rose = (k, x, y, z, c, a = 0, n = 6) => k.at(x, y, a, z, () => { let d = ''; for (let i = 0; i < n; i++) { const q = i * TAU / n; d += ell(+F1(Math.cos(q) * 7), +F1(Math.sin(q) * 7), 5.4); } k.f(d, c, 3.2); k.d(d, c); k.f(ell(0, 0, 5), '#ffd23f', 1.6); });
const fork = (k, x, a, z, spoon) => k.at(x, 2, a, z, () => { k.l('M0 0V-18', '#dfe8ee', 5, 1); if (spoon) { k.f(ell(0, -29, 8.5, 12), ['#ffffff', '#9fb0c0', -41, -17], 2.2); k.d(ell(-2, -31, 3, 6), '#ffffff'); } else k.f('M-10 -42L-9 -25C-8 -15 8 -15 9 -25L10 -42H5L4.500 -27H2.500V-42H-2.500V-27H-4.500L-5 -42Z', ['#ffffff', '#9fb0c0', -42, -16], 2.2); });
const WHISK = 'M0 -1C-10 -13 -27 -10 -33 2C-36 9 -45 6 -43 -1C-42 -6 -37 -5 -37 -2L-33 -6C-37 -14 -50 -11 -51 0C-51 13 -36 19 -23 13C-12 9 -5 8 0 5C5 8 12 9 23 13C36 19 51 13 51 0C50 -11 37 -14 33 -6L37 -2C37 -5 42 -6 43 -1C45 6 36 9 33 2C27 -10 10 -13 0 -1Z', GINGER = ['#ffa04a', '#b8481e', -12, 16], MAC = ['#d8b884', '#7a5a4a'];
const lying = a => a.act === 'fall' ? clamp(Math.abs(turn(a.body)) / 1.4) : 0;
const coat = (w, L, sw, s) => `M${F1(-w - 3)} -7C${F1(-w - 11 - s + sw * .5)} ${F1(L * .4)} ${F1(-w - 14 - s + sw)} ${F1(L * .7)} ${F1(-w - 16 - s + sw)} ${F1(L)}L${F1(-w * .1 + sw * .5)} ${F1(L - 5)}L${F1(w + 14 + s + sw * .3)} ${F1(L)}C${F1(w + 12 + s)} ${F1(L * .6)} ${F1(w + 9 + s)} ${F1(L * .3)} ${F1(w + 3)} -7Z`;
// head: worn on the head, so the foe's own hat comes off. up: how far it stands above the head. under is drawn behind the foe, over in front.
const LOOK = [
  { head: 1, up: 48, over: (k, a) => hat(k, a, () => { fork(k, -21, -.55, .98); fork(k, 21, .55, .98); fork(k, -10.5, -.24, 1.08); fork(k, 11, .26, 1.08, true); fork(k, 0, 0, 1.16); k.f('M-27 -5C-12 1 12 1 27 -6L25 8C10 14 -10 14 -25 9Z', ['#ffe27a', '#c9822a', -6, 13]); k.f(ell(0, 5, 4.5), '#e8505a', 1.6); k.d(ell(-14, 3, 2.6), '#fff6d0'); k.d(ell(14, 2, 2.6), '#fff6d0'); }) },
  { head: 1, up: 38, over: (k, a) => hat(k, a, () => { const s = wave(a.t * 2.4) * .06; for (const [x, q, z] of [[-12, -.5, .9], [-5, -.15, 1.15], [3, .1, 1.3], [10, .4, 1], [16, .7, .8]]) k.at(x, -17, q + s, z, () => k.f('M-5 3C-5 -8 -3 -16 1 -23C4 -14 5 -6 5 3Z', ['#b4ec62', '#4f9a3a', -23, 3], 2));
    k.f('M-21 4C-24 -24 -10 -25 1 -25C14 -25 25 -22 22 3Z', ['#fff0b0', '#d9a04a', -25, 4]); k.f('M-22 -8C-8 -13 10 -13 23 -9L22 2C8 -3 -8 -3 -21 3Z', '#ff7a9a', 2); k.f('M-46 8C-38 -5 -20 -6 0 -6C20 -6 40 -6 48 6C51 14 42 16 34 13C16 8 -14 8 -30 14C-39 18 -50 16 -46 8Z', ['#fff0b0', '#d9a04a', -6, 16]); k.l('M-38 9C-20 2 20 1 40 8M-30 12C-14 6 16 6 32 11', '#c98a3a', 1.8);
    rose(k, -15, -11, 1, '#ffffff', .2); rose(k, 1, -14, 1.2, '#ff7a5a', 0); rose(k, 16, -12, .95, '#c9b0ff', .4); }) },
  { up: 0, under: (k, a) => { const q = lying(a), h = (a.crown || a.head).transformPoint({ x: a.T[0], y: a.T[1] }), n = a.body.transformPoint({ x: a.K[0] - a.K[2] * .7 * (1 - q), y: a.K[1] - 2 }), s = wave(a.t * 2.4), X = h.x - (30 + a.T[2] * .5) * (1 - q) - (a.r.cape || 0) * 20 + s * 2 + a.B[0], Y = Math.min(h.y - 6, -78) - 8 * q + s * 1.5 + a.B[1];
      k.l(`M${F1(n.x)} ${F1(n.y)}Q${F1(n.x - 16)} ${F1((n.y + Y) / 2 + 14)} ${F1(X)} ${F1(Y + 26)}`, '#fff3d7', 2.4, 1);
      k.at(X, Y, s * .05 - (a.r.cape || 0) * .25, 1, () => { k.f('M-6 31L0 22L6 31Z', '#c42a4a', 2); k.f('M0 25C-15 18 -23 7 -23 -6C-23 -20 -13 -30 0 -30C13 -30 23 -20 23 -6C23 7 15 18 0 25Z', ['#ff7a8a', '#d02a52', -30, 25]); k.d('M-15 -8C-15 -18 -9 -23 -4 -24C-9 -17 -11 -10 -11 -3C-14 -3 -15 -5 -15 -8Z', '#ffffff', .85); k.at(6, 3, -.6, 1, () => { k.f('M-13 -4.500H13V4.500H-13Z', '#ffe2b8', 1.8); k.f('M-4.500 -13H4.500V13H-4.500Z', '#ffe2b8', 1.8); k.d('M-3.500 -4H3.500V4H-3.500Z', '#fff6e4'); }); }); },
    over: (k, a) => neck(k, a, () => k.at(-a.K[2] * .7 * (1 - lying(a)), -1, 0, 1, () => { k.f('M0 0C-6 -9 -15 -8 -14 0C-14 7 -6 8 0 0ZM0 0C6 -9 15 -8 14 0C14 7 6 8 0 0Z', '#fff3d7', 2); k.f(ell(0, 0, 4), '#ffd35a', 1.8); })) },
  { up: 0, over: (k, a) => { const [x, y, r] = a.E, b = a.K; if (!k.back) { on(k, a.head, () => { const q = r + 3.5; k.l(ell(x, y, q), '#ffd35a', 4, 1); k.l(`M${F1(x - q * .97)} ${F1(y - q * .26)}Q${F1(x - q * .7)} ${F1(y - q * .8)} ${F1(x - q * .1)} ${F1(y - q)}`, '#fff8d8', 2); });
      const h = a.head.transformPoint({ x: x + r + 3, y: y + r * .6 }), n = a.body.transformPoint({ x: b[0] + b[2] * .7, y: b[1] }); k.l(`M${F1(h.x)} ${F1(h.y)}Q${F1(Math.max(h.x, n.x) + 9)} ${F1((h.y + n.y) / 2 + 6)} ${F1(n.x)} ${F1(n.y)}`, '#ffd35a', 2.2, 1); }
    neck(k, a, () => k.at(0, 5, k.back ? 0 : -.08 + wave(a.t * 2.4) * .04, clamp(b[2] / 24, .7, 1.12), () => { k.f('M0 -4C-10 -20 -26 -22 -33 -16C-30 -6 -30 6 -33 15C-26 20 -10 18 0 6C10 18 26 20 33 15C30 6 30 -6 33 -16C26 -22 10 -20 0 -4Z', ['#ff6fae', '#b02a72', -20, 18]); for (const [X, Y] of [[-24, -9], [-22, 6], [-13, -2], [24, -9], [22, 6], [13, -2]]) k.d(ell(X, Y, 3), '#fff0c8'); k.f('M-7 -7H7L8 8H-8Z', ['#ff9ccb', '#c43a82', -7, 8], 2.2); }, clamp(b[2] / 24, .7, 1.12) * .84)); } },
  { up: 0, under: (k, a) => neck(k, a, () => ringHalf(k, a.K[2], -1)), over: (k, a) => neck(k, a, () => { const w = a.K[2]; ringHalf(k, w, 1); k.at(w + 13, a.side ? 14 : 0, .08 + wave(a.t * 2.4) * .06, clamp(w / 22, .8, 1.1), () => { k.f('M-9 4C-10 -8 -8 -14 -9 -20C-10 -36 14 -36 13 -20C13 -12 9 -8 10 4C6 9 -5 9 -9 4Z', ['#ffe86a', '#e8a01f', -34, 6]); k.f('M10 -24C17 -28 24 -26 27 -21C22 -16 15 -15 10 -17Z', ['#ff9a4a', '#d8502a', -26, -15], 2); if (!k.back) { k.d(ell(4, -24, 3, 3.8), N); k.d(ell(5, -25.5, 1.1), '#ffffff'); } k.l('M-5 -32L-9 -38M0 -34L0 -40', '#e8a01f', 3, 1); }); }) },
  { head: 1, up: 58, over: (k, a) => hat(k, a, () => { k.f('M-20 6L-18 -28C-19 -44 -12 -50 0 -50H27C42 -51 48 -43 46 -34C44 -26 34 -24 24 -23C20 -22 19 -18 19 -12L20 5C8 11 -8 11 -20 6Z', ['#ffe04a', '#e0941f', -50, 8]); k.f('M-19 -44L-17 -58H1L2 -53H30C44 -54 51 -46 49 -39C38 -45 8 -45 -19 -44Z', ['#5a6a7a', '#2c3a48', -58, -40], 2.4); k.l('M8 -53V-49M16 -53V-49M24 -53V-49M32 -52V-48', '#a8bac8', 2.6); k.d('M-14 -38C-14 -42 -10 -44 -5 -44L-8 -8L-13 -8Z', '#fff8c0', .85); k.f('M-23 3C-8 9 8 9 22 2L23 10C8 17 -9 17 -23 11Z', ['#fff0a0', '#e0a02a', 3, 15], 2); const u = (a.t / (TAU / 2.4)) % 1; for (const [x, y] of [[43, -15 + u * 6], [-31, 12]]) k.f(`M${x} ${F1(y - 9)}C${x + 6} ${F1(y)} ${x + 5} ${F1(y + 6)} ${x} ${F1(y + 6)}C${x - 5} ${F1(y + 6)} ${x - 6} ${F1(y)} ${x} ${F1(y - 9)}Z`, ['#d8fbff', '#4fb8e8', y - 9, y + 6], 1.8); }) },
  { head: 1, up: 56, over: (k, a) => hat(k, a, () => { const s = wave(a.t * 2.4) * .025, bag = (w, h, c, st) => { k.l(`M-7 ${-h}V${-h - 6}H7V${-h}`, '#5a3428', 4, 1); k.f(`M${-w} -3Q${-w} 0 ${-w + 4} 0H${w - 4}Q${w} 0 ${w} -3V${-h + 4}Q${w} ${-h} ${w - 4} ${-h}H${-w + 4}Q${-w} ${-h} ${-w} ${-h + 4}Z`, [c[0], c[1], -h, 0]); for (const x of [-w * .55, w * .55]) k.d(`M${F1(x - 3)} ${-h + 1}H${F1(x + 3)}V-1H${F1(x - 3)}Z`, st); k.d(ell(0, -h * .5, 3), '#ffe08a'); };
    k.at(0, 7, s, 1, () => { bag(33, 24, ['#d98a4a', '#8a4a2a'], '#5a2f22'); k.at(3, -30, .09 + s, 1, () => { bag(25, 18, ['#4fb8b0', '#1f6a72'], '#fff0c8'); k.at(-3, -24, -.2 + s * 2, 1, () => { k.f('M-14 0H14V-13H-14Z', ['#ff9ab8', '#c43f72', -13, 0], 2.4); k.f('M-17 -12H17V-19H-17Z', ['#ffd0e0', '#e86a98', -19, -12], 2.2); }); }); k.at(33, -12, .15 + s * 3 - turn(a.crown || a.head) * .8, 1, () => { k.l('M0 0L4 10', '#fff3d7', 2, 1); k.f('M-3 9L9 7L13 14L10 23L-1 24Z', '#fff3d7', 2); k.l('M3 15L8 14M4 19L8 18', '#b08a6a', 1.6); }); }); }) },
  { head: 1, up: 52, over: (k, a) => hat(k, a, () => { const s = wave(a.t * 2.4) * .08, c = ['#ff8a5a', '#c43a4a'], q = turn(a.crown || a.head) + (a.T[3] || 0); for (const e of a.side ? [-1] : [-1, 1]) k.at(e * 25, 4, 0, e, () => { k.at(1, 17, (-q * .7 + s) * e, 1, () => { k.l('M0 0V16', '#fff3d7', 3.4, 1); k.f('M-5 14H5L7 27H-7Z', ['#ffe9b8', '#e0a85a', 14, 27], 2); }); k.f('M-6 -8H7C10 4 8 16 1 20C-6 16 -8 4 -6 -8Z', [c[0], c[1], -30, 20], 2.2); }, 1);
    k.f('M-26 6C-29 -18 -19 -34 0 -35C20 -34 30 -18 26 6C10 11 -10 11 -26 6Z', [c[0], c[1], -35, 8]); k.d('M-27 -8C-10 -3 10 -3 27 -8L25 -17C10 -12 -10 -12 -25 -17Z', '#fff0c8'); k.l('M-24 -11L-18 -8L-12 -12L-6 -7L0 -11L6 -7L12 -12L18 -8L24 -11', '#3f9a9a', 2.6); k.l('M-17 -24L-13 -20M-6 -29L-3 -24M7 -29L4 -24M18 -24L14 -20', '#ffc09a', 2.4); k.f('M-28 2C-12 8 12 8 28 2L28 10C12 16 -12 16 -28 10Z', ['#fff3d7', '#e0b878', 2, 15], 2); k.l('M-19 6V11M-9 8V13M1 8V13M11 8V13M20 6V11', '#c99a5a', 1.8);
    k.at(0, -43, s, 1, () => { let d = ''; for (let i = 0; i < 9; i++) d += ell(+F1(Math.cos(i * TAU / 9) * 9), +F1(Math.sin(i * TAU / 9) * 9), 5.5); k.f(d, ['#ffffff', '#e8c48a', -14, 14], 3); k.d(d + ell(0, 0, 9), ['#ffffff', '#e8c48a', -14, 14]); k.l('M-6 -4L-2 -1M5 -6L3 -2M-3 6L0 3M7 4L4 3', '#c99a5a', 1.8); }); }) },
  { up: 0, over: (k, a) => { const w = a.K[2], q = lying(a), c = ['#ffd84a', '#e39a22', -9, 12], v = '#7a3fa8', tail = (x, y, th, z, s) => plumb(k, a.body, a.K[0] + x, a.K[1] + y, () => k.at(0, 0, th + wave(a.t * 2.4 + s) * .07, z, () => { k.l('M-57 -3L-65 -3M-57 3L-65 4M-55 10L-62 13', '#ffd84a', 3.4, 1); k.f('M4 -8C-12 -14 -22 -2 -36 -6C-46 -9 -52 -8 -58 -4L-55 12C-48 8 -42 9 -34 11C-20 14 -12 4 4 9Z', c); k.d('M-13 -9L-22 -6L-21 10L-12 7ZM-33 -7L-42 -8L-40 9L-32 11Z', v); }));
    const x = -w * .72 * (1 - q), swish = a.r.cape || 0; tail(x, 3, (-.42 + swish * .75) * (1 - q) - 2.5 * q, 1, 0); tail(x + 3, 2, (.1 + swish * .6) * (1 - q) - 3 * q, .74, 1.3);
    neck(k, a, () => k.at(0, 0, 0, w / 20, () => { k.f('M-21 -8C-10 -1 12 -1 22 -8C27 -5 27 5 22 8C10 14 -10 14 -21 9C-26 5 -26 -5 -21 -8Z', c); k.d('M-13 -5L-6 -3L-7 12L-14 10ZM8 -3L15 -5L16 10L9 12Z', v); }, 1)); } },
  { head: 1, up: 74, over: (k, a) => hat(k, a, () => { const c = ['#ffffff', '#c0b4e0', -48, 14], s = wave(a.t * 2.4) * .04;
    k.at(1, -44, s * 1.6, 1, () => { k.l('M0 0V-30', '#8a5a3a', 3, 1); k.f('M2 -29C13 -24 15 -14 13 -7L2 -6Z', ['#fff6dc', '#ffb070', -29, -6], 2); k.f('M-2 -25C-10 -21 -13 -13 -12 -7L-2 -6Z', '#fff6dc', 2); k.f('M0 -31L-9 -34L0 -38Z', '#ff5a6a', 1.6); k.f('M-17 -4H18C16 5 11 9 6 9H-7C-12 8 -16 4 -17 -4Z', ['#c9783f', '#7a3a24', -4, 9], 2.2); k.l('M-14 0H15', '#ffd98a', 1.8); });
    for (const e of a.side ? [-1] : [-1, 1]) k.at(e * 29, 3, e * (-.1 + s), e, () => { for (let i = 1; i >= 0; i--) { const y = 5 + i * 15; k.f(`M-8 ${y - 8}H8C14 ${y - 6} 14 ${y + 6} 8 ${y + 8}H-8C-14 ${y + 6} -14 ${y - 6} -8 ${y - 8}Z`, ['#ffffff', '#c4b8e4', y - 8, y + 8], 2.2); k.l(`M8 ${y}C8 ${y - 4} 3 ${y - 4} 3 ${y}C3 ${y + 2} 6 ${y + 2} 6 ${y}`, '#9484bc', 1.8); } }, 1);
    k.f('M-32 8C-40 -10 -31 -20 -27 -24C-30 -40 -14 -50 0 -46C15 -51 31 -40 28 -24C33 -19 40 -10 33 7C25 10 21 3 14 0C5 -3 -6 -3 -14 1C-21 4 -25 11 -32 8Z', c); k.l('M-25 -23C-15 -29 -8 -29 -1 -23C7 -29 16 -29 26 -23M-14 -41C-8 -44 -3 -42 -1 -37C3 -43 10 -44 16 -40M-24 -4C-20 -12 -12 -16 -4 -15M25 -5C21 -13 13 -16 6 -15', '#9484bc', 2.4);
    k.at(-22, -25, -.35, 1, () => { k.f('M0 0C-7 -9 -15 -8 -14 0C-15 8 -7 9 0 0ZM0 0C7 -9 15 -8 14 0C15 8 7 9 0 0Z', '#ff7ab0', 2); k.f(ell(0, 0, 4), '#ffd35a', 1.6); }); }) },
  { up: 0, under: (k, a) => { if (k.back) on(k, a.head, () => k.at(a.L[0], a.L[1], -.08, a.L[2] * 1.12, () => k.f(WHISK, GINGER))); }, over: (k, a) => { if (!k.back) on(k, a.head, () => k.at(a.L[0], a.L[1], -.1 + wave(a.t * 2.4) * .045, a.L[2], () => { k.f(WHISK, GINGER); k.l('M-6 0C-14 -5 -22 -4 -27 3M-8 5C-16 5 -22 8 -30 9M6 0C14 -5 22 -4 27 3M8 5C16 5 22 8 30 9', '#8a3218', 1.8); k.at(25, 5, -.45, 1, () => { k.f('M-4.500 -12L-1.500 -10L1.500 -12L4.500 -11V12L1.500 10L-1.500 12L-4.500 11Z', '#e4f4fa', 1.6); k.d('M-4 -6H4V-3H-4ZM-4 4H4V7H-4Z', '#a8cad8'); }); })); } },
  { head: 1, up: 28, under: (k, a) => neck(k, a, () => { const w = a.K[2], C = a.side || w < 16 ? 17 : 34, sw = -(a.r.cape || 0) * 26; k.f(coat(w, a.drop, sw, 6), [MAC[0], MAC[1], -8, a.drop]); k.f(`M${-w} 6L${-w - 16} ${-C}C${-w - 3} ${4 - C} ${-w + 6} ${-C * .65} ${F1(-w * .3)} ${-C * .4}L${F1(w * .3)} ${-C * .4}C${w - 6} ${-C * .65} ${w + 3} ${4 - C} ${w + 16} ${-C}L${w} 6Z`, ['#a88460', '#5f4440', -34, 6]); }),
    over: (k, a) => { neck(k, a, () => { const w = a.K[2], C = a.side || w < 16 ? 17 : 34; if (k.back) { k.f(coat(w, a.drop, -(a.r.cape || 0) * 20, 2), [MAC[0], MAC[1], -8, a.drop]); k.l(`M0 6V${F1(a.drop - 8)}`, '#6a4a40', 2.4); k.f(`M${-w - 2} 4L${-w - 16} ${-C}C${F1(-w * .5)} ${-C * .65} ${F1(w * .5)} ${-C * .65} ${w + 16} ${-C}L${w + 2} 4C${F1(w * .4)} 9 ${F1(-w * .4)} 9 ${-w - 2} 4Z`, ['#f0d09a', '#a87a58', -34, 6]); return; }
      for (const s of [-1, 1]) k.at(0, 0, 0, s, () => k.f(`M1 12L${F1(w * .55)} 3L${w - 2} ${-C * .25}L${w + 14} ${-C}C${w + 13} ${-C * .4} ${w + 9} 0 ${F1(w * .75)} 9L${F1(w * .35)} 17Z`, ['#f0d09a', '#a87a58', -34, 14], 2.2), 1); k.f(ell(0, 13, 4.5), '#6a4038', 2); k.d(ell(-1.2, 12.5, .9), '#ffe0b0'); k.d(ell(1.4, 12.5, .9), '#ffe0b0'); });
      hat(k, a, () => { k.f('M-21 3L-19 -22C-16 -30 -6 -28 -1 -22C5 -29 16 -31 20 -22L22 2C8 -3 -8 -3 -21 3Z', ['#7a86a8', '#39405f', -28, 4]); k.l('M-1 -21C-1 -15 -2 -12 -4 -9', '#2a3050', 2.4); k.f('M-22 -7C-8 -12 8 -12 22 -8L22 2C8 -3 -8 -3 -21 4Z', '#2a3050', 2); k.f('M-35 5C-22 -4 20 -6 37 3C41 9 32 12 23 8C8 3 -10 4 -22 9C-33 13 -39 10 -35 5Z', ['#8d9abc', '#454d70', -5, 11]); }); } }
];
// Half of the swimming ring: the far side goes behind the foe, the near side in front.
function ringHalf(k, w, s) { const R = w + 9, q = 11 + w * .06, d = `M${-R} 0C${-R} ${s * q * 1.3} ${R} ${s * q * 1.3} ${R} 0`; k.l(d, '#ff6a5a', 15, 1); if (!k.pass || k.over) return; const g = k.g; g.save(); g.lineCap = 'butt'; g.setLineDash([w * .42, w * .42]); g.lineDashOffset = w * .2; k.l(d, '#fff3d7', 15); g.restore(); if (s > 0) k.l(`M${F1(-R * .9)} ${F1(q * .2)}C${F1(-R * .7)} ${F1(q * .75)} ${F1(-R * .3)} ${F1(q * .8)} 0 ${F1(q * .8)}`, '#ffffff', 2.4); }
const kind = n => n === undefined || n === null || typeof n === 'boolean' || !Number.isFinite(+n) ? -1 : ((Math.floor(+n) % KINDS) + KINDS) % KINDS, drops = {};
// How far the ground is below the neck when the foe simply stands there.
function drop(k, type, fig) { if (drops[type] !== undefined) return drops[type]; const r = root.ArtGear.rigNow('idle', 0, .1); r.cast = 0; const a = find(k, type, fig, r, { t: .1, pose: 'idle', p: 0, type, act: 'idle' }), p = a.body.transformPoint({ x: a.K[0], y: a.K[1] }); return drops[type] = clamp(-p.y - 1, 16, 62); }
// Draws the foe with its dressing. k is the pen, the rest is what picture() is about to hand the figure.
function dress(k, n, type, fig, r, args) {
  if (!k.pass) { args.wear = find(k, type, fig, r, args); args.wear.drop = drop(k, type, fig); } const a = args.wear, W = LOOK[n], own = W.head && a.own; a.r = r; a.t = args.t; a.act = args.act;
  if (W.under) W.under(k, a);
  if (own) { const at = k.at, seen = own.map(() => 0); let deep = 0; k.at = function (x, y, rot, sx, fn, sy) { for (let i = 0; i < own.length; i++) { const o = own[i]; if (Math.abs(x - o[0]) <= (o[3] || 0) && Math.abs(y - o[1]) <= (o[4] || 4) && deep + 1 >= (o[5] || 0) && seen[i]++ >= (o[2] || 0)) return; } deep++; at.call(this, x, y, rot, sx, fn, sy); deep--; }; try { fig(k, { ...r }, args); } finally { delete k.at; } } else fig(k, { ...r }, args);
  if (W.over) W.over(k, a);
}
// How tall a dressed foe stands, in figure units (100 = the size given to actor), for whatever floats above it.
const tops = {}; function top(type, named) {
  const n = kind(named), t = M.TALL[type] || 96, fig = CAST[type]; if (n < 0 || !fig) return t; const key = type + n; if (tops[key]) return tops[key]; let y = t;
  pad = pad || canvas(2, 2).getContext('2d'); draw(pad, k => { if (k.pass) return; const r = root.ArtGear.rigNow('idle', 0, .1); r.cast = 0; const a = find(k, type, fig, r, { t: .1, pose: 'idle', p: 0, type, act: 'idle' }), h = (a.crown || a.head).transformPoint({ x: a.T[0], y: a.T[1] }); y = n === 2 ? Math.max(110, 40 - h.y) : LOOK[n].up ? Math.max(t, 5 - h.y + LOOK[n].up * a.T[2] / 22) : Math.max(t, 14 - h.y); });
  return tops[key] = Math.round(y * (M.BIG[type] || 1));
}

// ---- a wanted poster, pinned up. x, y is its middle, w by h px. k 0 to 1 is the pinning up, and it stays drawn at 1. done stamps it (a number 0 to 1 brings the stamp down).
const sheets = new Map(), PAWS = ell(0, 9, 14, 11) + ell(-17, -5, 6, 8) + ell(-6.5, -14, 6, 8.5) + ell(6.5, -14, 6, 8.5) + ell(17, -5, 6, 8);
function sheet(w, h) { const key = w + 'x' + h; let p = sheets.get(key); if (p) return p; const R = rnd(77), X = w / 2, Y = h / 2, e = Math.max(2, w * .02), pts = [], edge = (x0, y0, x1, y1, nx, ny, bite) => { const n = Math.max(6, Math.round(Math.hypot(x1 - x0, y1 - y0) / (e * 2.6))); for (let i = 0; i < n; i++) { const u = i / n, q = (R() - .5) * e * (bite ? 2.2 : .8); pts.push([x0 + (x1 - x0) * u + nx * q, y0 + (y1 - y0) * u + ny * q]); } };
  edge(-X, -Y, X, -Y, 0, 1); edge(X, -Y, X, Y - e * 6, 1, 0); pts.push([X - e * 3, Y - e * 4.5], [X - e * 4, Y - e * 2]); edge(X - e * 6, Y - e, -X, Y - e, 0, 1, 1); edge(-X, Y - e, -X, Y * .1, 1, 0); pts.push([-X + e * 2.6, Y * .06], [-X + e * .4, 0]); edge(-X, -e * 2, -X, -Y, 1, 0); p = new Path2D; pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); if (sheets.size > 24) sheets.clear(); sheets.set(key, p); return p; }
// The name on one line, or two if that lets it be bigger.
function lettering(g, name, w, h) { const face = z => `800 ${z}px Fraunces, Georgia, serif`, fit = l => { g.font = face(20); return Math.min(...l.map(t => w / Math.max(1, g.measureText(t).width) * 20)); }, words = String(name).split(' '), one = Math.min(h * .62, fit([name])); let best = [one, [String(name)]], bar = one * 1.08; for (let i = 1; i < words.length; i++) { const l = [words.slice(0, i).join(' '), words.slice(i).join(' ')], z = fit(l); if (Math.min(h * .42, z) > one * 1.08 && z > bar) { bar = z; best = [Math.min(h * .42, z), l]; } } g.font = face(best[0].toFixed(1)); return best; }
function poster(g, x, y, k, o) {
  const w = o.w || 150, h = o.h || 200, u = clamp(k === undefined ? 1 : k), s = Math.min(w / 150, h / 200), X = w / 2, Y = h / 2, P = sheet(w, h), land = clamp(u / .55), pin = clamp((u - .4) / .25); if (u <= 0) return;
  g.save(); g.translate(x, y); g.globalAlpha *= clamp(u * 5); g.translate(0, (1 - ease(land)) * h * .35); g.translate(0, -Y + 9 * s); g.rotate(-.014 + (1 - ease(land)) * .3 + wave(Math.max(0, u - .5) * 34) * (1 - u) * .11 + (root.Art.lite || u < 1 ? 0 : wave((o.t || 0) * 1.1) * .004)); g.translate(0, Y - 9 * s); g.lineJoin = g.lineCap = 'round';
  g.save(); g.translate(3 * s, 5 * s); g.fillStyle = 'rgba(8,18,24,.38)'; g.fill(P); g.restore(); const q = g.createLinearGradient(-X, -Y, X, Y); q.addColorStop(0, '#fff2cc'); q.addColorStop(.6, '#f3d9a0'); q.addColorStop(1, '#d9ae6c'); g.fillStyle = q; g.fill(P);
  g.save(); g.clip(P); g.globalAlpha *= .16; g.strokeStyle = '#8a5020'; g.lineWidth = 5 * s; g.beginPath(); g.ellipse(X * .72, Y * .8, 17 * s, 16 * s, 0, .5, 5.8); g.stroke(); g.fillStyle = '#8a5020'; for (const [a, b, c] of [[-.8, -.86, 13], [.93, -.5, 11], [-.95, .5, 16], [.2, .98, 14]]) disc(g, a * X, b * Y, c * s); g.restore();
  g.save(); g.clip(P); g.globalAlpha *= .3; g.strokeStyle = '#a8743c'; g.lineWidth = 1.2 * s; g.beginPath(); g.moveTo(-X, -Y * .02); g.lineTo(X, Y * .01); g.stroke(); g.restore(); g.strokeStyle = INK; g.lineWidth = Math.max(1.8, 3 * s); g.stroke(P);
  // the picture
  const m = 11 * s, T = -Y + 21 * s, B = Y - (o.name ? h * .29 : 14 * s), F = X - m, fr = g.createLinearGradient(0, T, 0, B); fr.addColorStop(0, '#8fc4b0'); fr.addColorStop(1, '#4f8f80'); g.fillStyle = fr; g.beginPath(); g.roundRect(-F, T, F * 2, B - T, 5 * s); g.fill(); g.save(); g.clip(); halo(g, 0, (T + B) / 2, F * 1.1, '#ffe9a8', .75); g.fillStyle = 'rgba(20,46,48,.2)'; g.fillRect(-F, B - 15 * s, F * 2, 15 * s); g.restore();
  g.lineWidth = Math.max(1.6, 2.6 * s); g.beginPath(); g.roundRect(-F, T, F * 2, B - T, 5 * s); g.stroke();
  if (o.foe) { g.save(); g.beginPath(); g.rect(-X, -Y - h, w, B + Y + h - 1.5 * s); g.clip(); const big = M.BIG[o.foe] || 1, tall = Math.max(112, top(o.foe, o.named) / (kind(o.named) < 0 ? 1 : big)), z = Math.min((B - T - 12 * s) / tall, F * 2 / 158) * 100; root.Art.actor(g, o.foe, (SHIFT[o.foe] || 0) * z / 100, B - 9 * s, z / big, { t: .05, named: o.named }); g.restore(); g.beginPath(); g.moveTo(-F + 5 * s, B); g.lineTo(F - 5 * s, B); g.stroke(); }
  // the name, between two rules
  if (o.name) { const N0 = B + 5 * s, room = Y - 11 * s - N0, [z, lines] = lettering(g, o.name, w - 22 * s, room); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; const mid = N0 + room * .5; lines.forEach((l, i) => g.fillText(l, 0, mid + (i - (lines.length - 1) / 2) * z * 1.02 - (lines.length - 1) * 1.5 * s + z * .04)); g.lineWidth = 1.6 * s; const yy = Y - 9.5 * s; g.beginPath(); g.moveTo(-F * .62, yy); g.lineTo(-7 * s, yy); g.moveTo(7 * s, yy); g.lineTo(F * .62, yy); g.stroke(); g.beginPath(); g.moveTo(0, yy - 3.5 * s); g.lineTo(3.5 * s, yy); g.lineTo(0, yy + 3.5 * s); g.lineTo(-3.5 * s, yy); g.fill(); }
  const d = o.done === true ? 1 : clamp(+o.done || 0); if (d > 0) { const e = clamp(d / .4), z = Math.min(w * .56, (B - T) * .66) / 100 * (1 + (1 - ease(e)) * .9); g.save(); g.save(); g.globalAlpha *= .3 * e; g.fillStyle = '#fff2cc'; g.beginPath(); g.roundRect(-F, T, F * 2, B - T, 5 * s); g.fill(); g.restore(); g.globalAlpha *= clamp(e * 1.6); g.translate(w * .19, B - (B - T) * .3); g.rotate(-.24); g.scale(z, z); stamp(g); g.restore(); }
  if (pin > 0) { g.save(); g.translate(0, -Y + 9 * s - (1 - ease(pin)) * 40 * s); g.globalAlpha *= clamp(pin * 3); g.scale(s, s); if (pin >= 1) { g.fillStyle = 'rgba(8,18,24,.35)'; g.beginPath(); g.ellipse(4, 6, 8, 5, .4, 0, TAU); g.fill(); } draw(g, c => { c.f('M-3 1L0 10L3 1Z', '#c8d4dc', 1.6); c.f(ell(0, 0, 9), ['#ff8a7a', '#c4303f', -9, 9], 2); c.d(ell(-3, -3.500, 3, 2.400), '#ffffff', .85); }, null, 4); g.restore(); }
  g.restore();
}
const SHIFT = { magpie: 16, wasp: 14, beetle: -16, eel: 4, jumper: 4, snail: -12, 'straw-swinger': -22 };
// A paw print with a tick across it, inside a rubber-stamped ring. 100 across.
function stamp(g) { const red = '#c42f3f'; g.lineCap = g.lineJoin = 'round'; for (const [c, w] of [['#fff2cc', 6], [red, 0]]) { g.strokeStyle = c; g.lineWidth = 7 + w; g.beginPath(); g.arc(0, 0, 45, .12, TAU - .06); g.stroke(); g.lineWidth = 2 + w; g.beginPath(); g.arc(0, 0, 37, 1.2, TAU + .9); g.stroke(); } g.save(); g.translate(-4, 1); g.scale(1.12, 1.12); g.strokeStyle = '#fff2cc'; g.lineWidth = 6; const p = root.ArtKit.P(PAWS); g.stroke(p); g.fillStyle = red; g.fill(p); g.restore(); for (const [c, w] of [[INK, 21], ['#fff2cc', 16], ['#2f8f5a', 10]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-15, 13); g.lineTo(3, 31); g.lineTo(39, -17); g.stroke(); } g.fillStyle = '#fff2cc'; g.globalAlpha *= .8; for (const [x, y, r] of [[-44, -8, 2.4], [-30, 34, 2], [22, -40, 2.6], [-14, 6, 2], [4, -16, 1.6], [44, 12, 2.2]]) disc(g, x, y, r); }
const fx0 = root.Art.fx; root.Art.fx = function (g, kind, x, y, s, k, o) { return kind === 'poster' ? poster(g, x, y, k, o || {}) : fx0.apply(this, arguments); };
root.ArtWild = Object.assign(root.ArtWild || {}, { dress, kind, top, FIT, KINDS });
})(typeof window === 'undefined' ? globalThis : window);
// Six areas with a look of their own. art-land.js asks for these by the area's id: what the floor, the path and the walls are made of. Load last.
// tall, wide, low: pieces that stand on wall squares (one square is 100 x 92, feet at 0,0). flat: bits painted into the walkable ground. (k, r, v): pen, dice, variant.
(function (root) {
'use strict';
const { TAU, INK, mix, ell: E } = root.ArtKit, wave = Math.sin, n1 = v => Math.round(v * 10) / 10;
const R = (x, y, w, h) => `M${n1(x)} ${n1(y)}h${n1(w)}v${n1(h)}h${n1(-w)}Z`, pick = (r, l) => l[Math.floor(r() * l.length) % l.length], dk = (c, t = .35) => mix(c, '#160f22', t), lt = (c, t = .3) => mix(c, '#fff3d7', t);
const S = (k, d, fill, seam) => k.f(d, fill, seam), box = (k, x, y, w, h, c, seam) => k.f(R(x, y, w, h), [lt(c, .14), dk(c, .22), y, y + h], seam);
const bulb = (k, x, y, r = 8, col = '#ffd98a') => { k.light(x, y, r * 4.4, col, .55); k.f(E(x, y, r), lt(col, .4)); };
// ---- shared joinery
const BOOK = ['#b8604e', '#d8a458', '#4f8878', '#75609c', '#d6c49a', '#46709a', '#8a4a66', '#7f9458'];
function books(k, r, x0, x1, y, hh, pal = BOOK) { let x = x0; while (x < x1 - 5) { const w = Math.min(x1 - x, 6.5 + r() * 6), h = hh * (.66 + r() * .3), c = pick(r, pal); if (r() < .08) { x += w; continue; } if (r() < .1 && x + 16 < x1) { k.at(x + 4, y, .28, 1, () => k.d(R(0, -h, 8, h), [c, dk(c), -h, 0])); x += 17; continue; } k.d(R(x, y - h, w - 1.3, h), [lt(c, .12), dk(c, .3), y - h, y]); if (r() < .65) k.d(R(x, y - h * .8, w - 1.3, 3), lt(c, .55)); x += w; } }
const WOOD = '#8a6148';
function bookcase(k, x0, x1, top, rows, inside, c = WOOD) { box(k, x0, top, x1 - x0, -top, c); const hh = (-top - 16) / rows; for (let i = 0; i < rows; i++) { const y = top + 10 + hh * (i + 1) - 4; k.d(R(x0 + 7, y - hh + 5, x1 - x0 - 14, hh - 5), '#2b1a28'); inside(y, hh - 8, i); k.d(R(x0 + 5, y, x1 - x0 - 10, 4), lt(c, .28)); } S(k, R(x0 - 4, top - 9, x1 - x0 + 8, 11), [lt(c, .35), c, top - 9, top + 2]); }
const ROOTC = '#6d4a3a', root1 = (k, d, w) => { k.l(d, ROOTC, w, true); k.l(d, lt(ROOTC, .28), w * .28); };
const leaf = (k, x, y, a, s, c) => k.at(x, y, a, s, () => k.f('M0 0C-8 -6 -7 -17 0 -22C7 -17 8 -6 0 0Z', c, 2));
const candle = (k, x, y, h = 16) => { k.f(R(x - 3.5, y - h, 7, h), '#f3e6c8', 2); k.light(x, y - h - 7, 26, '#ffcf7a', .6); k.f(`M${x} ${y - h - 15}C${x + 6} ${y - h - 7} ${x + 4} ${y - h - 1} ${x} ${y - h - 1}C${x - 4} ${y - h - 1} ${x - 6} ${y - h - 7} ${x} ${y - h - 15}Z`, ['#fff0a8', '#ff9a4a', y - h - 15, y - h], 1.6); };
const rope = (k, d, c = '#d8b878', w = 5) => { k.l(d, c, w, true); };
const plate = (k, x, y, rx, c = '#e6e0d4') => { k.f(E(x, y, rx, rx * .34), c, 2); k.d(E(x, y - 1, rx * .6, rx * .18), dk(c, .16)); };
const brick = (k, x0, x1, y0, y1, c, r, gap = 13) => { k.f(R(x0, y0, x1 - x0, y1 - y0), [lt(c, .1), dk(c, .28), y0, y1]); let i = 0, d = ''; for (let y = y0 + gap; y < y1 - 3; y += gap, i++) { d += `M${n1(x0 + 3)} ${n1(y)}H${n1(x1 - 3)}`; for (let x = x0 + (i % 2 ? 22 : 11); x < x1 - 4; x += 23) d += `M${n1(x)} ${n1(y - gap)}V${n1(y)}`; } k.l(d, dk(c, .42), 2.4); for (let j = 0; j < (x1 - x0) / 16; j++) { const row = Math.floor(r() * ((y1 - y0) / gap - .6)), x = x0 + 4 + r() * (x1 - x0 - 26); k.d(R(x, y0 + row * gap + 2.6, 17, gap - 4.6), r() > .5 ? lt(c, .3) : dk(c, .2), .55); } };
const moss = (k, x0, x1, y, c = ['#9fcf7a', '#4f8a5a']) => { let d = `M${x0} ${y - 5}`; const n = Math.round((x1 - x0) / 16), w = (x1 - x0) / n; for (let i = 0; i < n; i++) d += `q${n1(w * .5)} ${-8 - i % 2 * 3} ${n1(w)} 0`; d += `v6`; for (let i = 0; i < n; i++) d += `q${n1(-w * .5)} ${8 + i % 3 * 7} ${n1(-w)} 0`; k.f(d + 'Z', [c[0], c[1], y - 12, y + 14], 2.4); };
const bottle = (k, x, y, s, c) => k.at(x, y, 0, s, () => { k.f('M-8 0V-17C-8 -23 -3 -23 -3 -28V-34H3V-28C3 -23 8 -23 8 -17V0Z', [lt(c, .3), dk(c, .25), -34, 0], 2); k.d('M-5 -3V-16C-5 -19 -3 -20 -2 -21V-3Z', '#ffffff', .5); });
const GLASS = ['#5fc0b0', '#e8b04a', '#7a9fe0', '#c883c8', '#8fc46a', '#e08a5a'];
const wheel = (k, x, y, r, c) => { let d = ''; for (let i = 0; i < 6; i++) d += `M${x} ${y}L${n1(x + Math.cos(i * TAU / 6 + .3) * r)} ${n1(y + wave(i * TAU / 6 + .3) * r)}`; k.l(d, c, 5, true); k.l(E(x, y, r), c, 7, true); k.l(E(x, y, r), lt(c, .4), 2); k.f(E(x, y, 7), lt(c, .3), 2); };
const pipe = (k, d, c = '#7f9a94', w = 14) => { k.l(d, c, w, true); k.l(d, lt(c, .4), w * .25); }, collar = (k, x, y, w, h, c = '#66807c') => box(k, x - w / 2, y - h / 2, w, h, c, 2);
// ---- shared floors. floor and road are drawn once, on a cloth six squares by four that repeats without a seam; chunks are filled with it. edge follows the path's own outline.
const { hash } = root.ArtLand, NX = 6, NY = 4, cloths = new Map(), mod = (v, n) => (v % n + n) % n;
function lay(g, q, Y, what) { const key = Y.id + what; let c = cloths.get(key); if (!c) { for (const k of cloths.keys()) if (!k.startsWith(Y.id)) cloths.delete(k); c = root.ArtKit.canvas(NX * 100, NY * 92); const t = c.getContext('2d'); t.lineJoin = t.lineCap = 'round'; t.fillStyle = what === 'road' ? Y.path[0] : Y.pal.b; t.fillRect(0, 0, c.width, c.height); Y[what](t, { ...q, g: t, at: () => what === 'road' ? 'p' : '.', all(n, f) { for (let y = -1; y <= NY; y++) for (let x = -1; x <= NX; x++) f(x, y, hash(mod(x, NX), mod(y, NY), n), hash(mod(x, NX), mod(y, NY), n + 1)); } }); cloths.set(key, c); } g.fillStyle = g.createPattern(c, 'repeat'); if (what === 'road') g.fill(q.S.path); else g.fillRect(q.x0 * 100, q.y0 * 92, (q.x1 - q.x0) * 100, (q.y1 - q.y0) * 92); }
const rows = (q, f) => { const p = new Path2D(); q.all(200, (x, y, a, b) => f(p, x * 100, y * 92, a, b, x, y)); return p; };
const ink = (g, p, c, w, a) => { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.stroke(p); g.globalAlpha = 1; }, wash = (g, p, c, a) => { g.globalAlpha = a; g.fillStyle = c; g.fill(p); g.globalAlpha = 1; };
const stain = (q, a = .3) => { q.g.globalAlpha = a; q.all(20, (x, y, u, v) => { if (u < .32) { q.g.fillStyle = u < .16 ? q.c.a : q.c.tuft; q.g.beginPath(); q.g.ellipse(x * 100 + v * 90, y * 92 + u * 180, 60 + v * 80, 30 + v * 30, 0, 0, TAU); q.g.fill(); } }); q.g.globalAlpha = 1; };
const diamond = (p, x, y, a, b) => { p.moveTo(x - a, y); p.lineTo(x, y - b); p.lineTo(x + a, y); p.lineTo(x, y + b); p.closePath(); };
const flags = q => rows(q, (p, X, Y, a, b, x, y) => { const s = (x + y) & 1 ? 40 + a * 20 : 60 - a * 14, t = 40 + b * 14; p.rect(X, Y, 100, 92); p.moveTo(X + s, Y); p.lineTo(X + s, Y + t); p.moveTo(X, Y + t); p.lineTo(X + 100, Y + t); p.moveTo(X + 100 - s, Y + t); p.lineTo(X + 100 - s, Y + 92); });

const W = {};
// ================ the Root Archive
{
  const scroll = (k, r, x, y) => { const c = pick(r, ['#f0dfb8', '#e2cda0', '#d8c8b0']); k.d(E(x, y, 6.6), c); k.l(`M${x - 2.5} ${y}a2.6 2.6 0 1 1 3 2.4`, '#8a6a4a', 1.6); };
  const drape = (k, v, top, x = 1) => { root1(k, `M${-60 * x} ${top + 34}C${-44 * x} ${top - 24} ${-14 * x} ${top + 10} ${6 * x} ${top - 12}S${44 * x} ${top - 16} ${58 * x} ${top + 12}`, 11); root1(k, `M${-52 * x} ${top + 14}C${-58 * x} ${top + 44} ${-46 * x} ${top + 66} ${-52 * x} ${top + 104}`, 6); leaf(k, 4 * x, top - 16, .5 * x, .8, '#a3b86a'); leaf(k, 18 * x, top - 18, 1.2 * x, .6, '#7f9f62'); };
  W['root-archive'] = {
    pal: { soil: '#5a3a2c', a: '#94707c', b: '#8a6674', lit: '#f4d8a0', tuft: '#6d5264' }, path: ['#d6bc8c', '#8a7564'], mass: ['#3a2733', '#22161f'],
    floor(g, q) { ink(g, rows(q, (p, X, Y, a, b) => { for (let i = 0; i < 4; i++) { const y = Y + i * 23, x = X + ((i * 37 + a * 60) % 100); p.moveTo(X, y); p.lineTo(X + 100, y); if ((X / 100 + i) & 1) { p.moveTo(x, y); p.lineTo(x, y + 23); } } }), '#4f404c', 3, .42); },
    road(g, q) { const lines = new Path2D(); for (const [n, c] of [[210, '#e4d0a2'], [220, '#cbb185']]) { const p = new Path2D(); q.all(n, (x, y, a, b) => { if (!'p='.includes(q.at(x, y))) return; const X = x * 100 + 18 + a * 64, Y = y * 92 + 14 + b * 64, t = (a - .5) * 1.5, C = Math.cos(t), N = wave(t), at = (u, v) => [X + u * C - v * N, Y + u * N + v * C]; p.moveTo(...at(-25, -32)); p.lineTo(...at(25, -32)); p.lineTo(...at(25, 32)); p.lineTo(...at(-25, 32)); p.closePath(); if (n === 220) for (let i = -20; i <= 20; i += 10) { lines.moveTo(...at(-17, i)); lines.lineTo(...at(i > 9 ? 4 : 17, i)); } }); wash(g, p, c, .8); ink(g, p, '#8a7564', 2.4, .6); } ink(g, lines, '#7d6a62', 2.2, .4); },
    tall: [
      (k, r, v) => { bookcase(k, -48, 48, -122, 3, (y, h) => books(k, r, -40, 40, y, h)); drape(k, v, -126, v ? -1 : 1); },
      (k, r, v) => { bookcase(k, -48, 48, -112, 3, (y, h, i) => { if (i === 1) for (let x = -34; x <= 34; x += 13.6) scroll(k, r, x, y - 8); if (i === 1) for (let x = -27; x <= 30; x += 13.6) scroll(k, r, x, y - 20); if (i !== 1) books(k, r, -40, 40, y, h); }); books(k, r, -30, 14, -121, 22); root1(k, 'M52 0C40 -40 60 -70 48 -104C44 -122 26 -130 10 -128', 10); leaf(k, 14, -130, -.8, .8, '#a3b86a'); },
      (k, r, v) => { box(k, -48, -108, 96, 108, '#7a5540'); for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) { const x = -43 + i * 22, y = -101 + j * 20; k.d(R(x, y, 20, 17.5), '#3a2430'); k.d(R(x + 1, y + 1, 18, 14.5), ['#b98a5c', '#93643f', y, y + 16]); k.d(R(x + 5, y + 3, 10, 5), '#efe0ba'); k.d(E(x + 10, y + 11.5, 2.2), '#f0c060'); } if (v) { k.f(R(-22, -64, 24, 20), '#a87a50', 2); k.d(R(-19, -70, 18, 10), '#f3e8cc'); } S(k, R(-52, -117, 104, 11), ['#b08560', '#7a5540', -117, -106]); lamp(k, v ? 20 : -20, -117); books(k, r, v ? -40 : 4, v ? -6 : 40, -117, 20); },
      (k, r, v) => { S(k, 'M-50 0V-84C-50 -146 50 -146 50 -84V0Z', ['#8a6350', '#4f3540', -130, 0]); k.d('M-34 0V-80C-34 -116 34 -116 34 -80V0Z', '#2b1a28'); for (const y of [-58, -26]) { books(k, r, -33, 33, y, 28); k.d(R(-34, y, 68, 5), '#a87a58'); } k.light(0, -84, 60, '#ffcf7a', .55); bulb(k, 0, -86, 8); k.l('M0 -108V-94', '#c99a58', 3); for (const s of [-1, 1]) root1(k, `M${s * 56} 0C${s * 40} -40 ${s * 58} -80 ${s * 44} -108C${s * 34} -128 ${s * 16} -130 0 -130`, 9); }
    ],
    wide: [
      (k, r, v) => { bookcase(k, -97, 97, -124, 3, (y, h) => { books(k, r, -89, -16, y, h); books(k, r, 16, 89, y, h); }); root1(k, 'M-10 2C-18 -40 12 -70 -4 -128', 22); root1(k, 'M-2 -96C-34 -108 -60 -128 -104 -118', 9); root1(k, 'M2 -110C40 -122 60 -146 104 -122', 9); leaf(k, -52, -120, -.5, .9, '#a3b86a'); leaf(k, 62, -132, .4, .9, '#7f9f62'); const x = v ? -52 : 50; k.l(`M${x - 12} 0L${x - 5} -118M${x + 14} 0L${x + 9} -118`, '#d0a068', 5, true); k.l([-14, -34, -54, -74, -94].map(y => `M${x - 10} ${y}H${x + 12}`).join(''), '#d0a068', 4); },
      (k, r, v) => { bookcase(k, -97, 97, -92, 2, (y, h, i) => { if (i ^ v) for (let x = -84; x <= 86; x += 14.2) { scroll(k, r, x, y - 8); if (r() < .8) scroll(k, r, x + 7, y - 20); } else books(k, r, -89, 89, y, h); }); lamp(k, -58, -100); books(k, r, -34, 30, -100, 28); k.f('M46 -101C42 -118 56 -128 66 -126C78 -128 86 -114 82 -101Z', '#c8a878'); k.l('M52 -112H78', '#8a6a4a', 2); root1(k, 'M104 0C88 -30 110 -60 92 -90', 10); }
    ],
    low: [
      (k, r, v) => { let y = 0; for (let i = 0; i < 5; i++) { const w = 62 - i * 5 + r() * 10, c = BOOK[(i * 3 + v) % 8], x = -w / 2 + (r() - .5) * 12; k.f(R(x, y - 13, w, 13), [lt(c, .15), dk(c, .2), y - 13, y], 2.2); k.d(R(x + w - 7, y - 11, 6, 9), '#f3e8cc'); k.d(R(x + 7, y - 13, 4, 13), lt(c, .5)); y -= 13; } if (v) lamp(k, 0, y, .7); },
      (k, r, v) => { root1(k, 'M-52 -6C-30 -50 -12 -8 10 -40S44 -30 54 -4', 15); root1(k, 'M-44 2C-20 -20 14 6 48 -34', 11); leaf(k, -16, -36, -.4, .9, '#a3b86a'); leaf(k, 14, -44, .5, .8, '#7f9f62'); if (v) { k.f(R(-24, -20, 40, 11), '#b8604e', 2); k.f(R(-18, -31, 34, 11), '#d6c49a', 2); } },
      (k, r, v) => { bookcase(k, -46, 46, -52, 1, (y, h) => books(k, r, -38, 38, y, h)); if (v) books(k, r, -34, 20, -61, 20); else for (const x of [-22, -6, 10]) { k.f(E(x, -67, 8), '#ecdab0', 2); k.l(`M${x - 3} -67a3 3 0 1 1 3 3`, '#8a6a4a', 1.6); } },
      (k, r, v) => { box(k, -40, -46, 80, 46, '#7a5540'); for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) { const x = -35 + i * 24, y = -41 + j * 20; k.d(R(x, y, 22, 17), '#3a2430'); k.d(R(x + 1, y + 1, 20, 14.5), '#a87a50'); k.d(R(x + 6, y + 3, 10, 5), '#efe0ba'); k.d(E(x + 11, y + 11.5, 2.2), '#f0c060'); } lamp(k, v ? 18 : -18, -46, .75); }
    ],
    flat: [
      (k, r, v) => { k.f('M-20 -14L16 -18L20 12L-16 16Z', '#cfc0a4', 1.6); k.l('M-12 -7L10 -10M-11 0L12 -3M-10 7L4 5', '#7d6a62', 1.8); },
      (k, r, v) => { k.f('M-24 -10C-14 -15 -6 -13 0 -8C6 -13 14 -15 24 -10V12C14 8 6 9 0 14C-6 9 -14 8 -24 12Z', '#cdbd9e', 2); k.l('M0 -8V13M-18 -4L-6 -4M-18 3L-6 3M6 -4L18 -4M6 3H14', '#7d6a62', 1.7); },
      (k, r, v) => { k.l('M-30 6C-14 -10 -6 10 8 -2S26 -4 32 4M-6 2C-4 10 2 14 8 16', '#54424a', 5); }
    ]
  };
  function lamp(k, x, y, s = 1) { k.at(x, y, 0, s, () => { k.light(0, -26, 52, '#ffcf7a', .55); k.f('M-10 0C-10 -5 10 -5 10 0Z', '#c99a50', 2); k.l('M0 -4V-20', '#c99a50', 3.4, true); k.f('M-15 -18C-14 -32 -7 -36 0 -36C7 -36 14 -32 15 -18Z', ['#9fd0a0', '#4f8a72', -36, -18], 2); k.d('M-12 -18H12L10 -14H-10Z', '#fff0b0'); }); }
}
// ================ the Buried High Street
{
  const PL = ['#8f97cc', '#c4a08c', '#74a8a4', '#a886c0'];
  // Dark window with somebody pale and polite behind it.
  const win = (k, x, y, w, h, who) => { k.f(R(x - 3, y - 3, w + 6, h + 6), '#d8d0cc', 2.2); k.d(R(x, y, w, h), ['#1c2440', '#2f3a5c', y, y + h]); if (who) { k.d(`M${x + w / 2 - w * .32} ${y + h}C${x + w / 2 - w * .3} ${y + h * .62} ${x + w / 2 + w * .3} ${y + h * .62} ${x + w / 2 + w * .32} ${y + h}Z`, '#8f94b8', .8); k.d(E(x + w / 2, y + h * .46, w * .2, h * .2), '#a8adca', .85); } k.l(`M${x + w / 2} ${y}V${y + h}`, '#d8d0cc', 2); k.d(`M${x + 2} ${y + h * .5}L${x + w * .4} ${y + 2}H${x + w * .2}L${x + 2} ${y + h * .25}Z`, '#ffffff', .2); };
  const door = (k, x, w, h, c) => { k.f(`M${x} 0V${-h + 8}Q${x + w / 2} ${-h - 6} ${x + w} ${-h + 8}V0Z`, [lt(c, .1), dk(c, .3), -h, 0], 2.4); k.d(E(x + w * .78, -h * .42, 2.4), '#e8c878'); k.d(R(x + w * .2, -h + 12, w * .6, h * .28), '#22304c'); };
  const awning = (k, x0, x1, y, h, c) => { const n = Math.round((x1 - x0) / 15), w = (x1 - x0) / n; k.f(`M${x0 + 5} ${y}H${x1 - 5}L${x1 + 5} ${y + h}H${x0 - 5}Z`, c); for (let i = 0; i < n; i++) { const a = x0 + i * w, X = i * (w + 10 / n) + x0 - 5, z = w + 10 / n, q = i % 2 ? '#cfcbd4' : c; k.d(`M${n1(a + 5 - i * 10 / n)} ${y}h${n1(w - 10 / n)}L${n1(X + z)} ${y + h}H${n1(X)}Z`, [q, dk(q, .15), y, y + h]); k.f(`M${n1(X)} ${y + h - 1}h${n1(z)}q${n1(-z / 2)} 13 ${n1(-z)} 0Z`, q, 1.8); } };
  const roof = (k, w, y, h, c) => { k.f(`M${-w - 7} ${y}L${-w * .3} ${y - h}H${w * .3}L${w + 7} ${y}Z`, [lt(c, .12), dk(c, .3), y - h, y]); let d = ''; for (let i = 1; i < 4; i++) d += `M${n1(-w - 4 + i * (w * .7) / 4)} ${n1(y - h * i / 4)}H${n1(w + 4 - i * (w * .7) / 4)}`; k.l(d, dk(c, .45), 2.2); };
  const stack = (k, x, y, c = '#8a7080') => { box(k, x - 8, y - 22, 16, 24, c, 2.2); k.f(R(x - 10, y - 26, 20, 6), lt(c, .25), 2); k.f(R(x - 4, y - 34, 8, 9), '#b0826e', 2); };
  // A sign on a bracket: a picture of what they sold.
  const sign = (k, x, y, a, v) => { k.l(`M${x - 14} ${y}H${x + 14}`, '#4a4a66', 4, true); k.at(x, y, a, 1, () => { k.l('M-9 0V8M9 0V8', '#4a4a66', 2); k.f(R(-15, 7, 30, 22), '#cbbfa8', 2.4); if (v === 0) k.d('M-8 22C-10 12 10 12 8 22ZM-4 15l2 4M2 14l2 4', '#8a6248'); else if (v === 1) { k.l('M-8 18H4M-8 18v4M-4 18v3', '#7a6a50', 3); k.l(E(6, 18, 3.4), '#7a6a50', 2.6); } else k.d('M-6 11H0V18C4 18 8 19 8 24H-6Z', '#7a5a58'); }); };
  const bunt = (k, d, pts) => { k.l(d, '#5a5a74', 2); for (const [x, y, c] of pts) k.f(`M${x - 6} ${y}H${x + 6}L${x} ${y + 13}Z`, ['#a8a6b4', '#8c8a9c', '#bcb8c0'][c], 1.6); };
  const earth = (k, x0, x1, h = 12) => { k.f(`M${x0} 4C${x0 + 4} ${-h} ${x0 + (x1 - x0) * .3} ${-h * .5} ${(x0 + x1) / 2} ${-h * .7}S${x1 - 4} ${-h} ${x1} 4Z`, ['#6a5a66', '#40364a', -h, 4]); };
  W['high-street'] = {
    pal: { soil: '#54402e', a: '#7480b4', b: '#6a75a8', lit: '#d4dcff', tuft: '#5a6294' }, path: ['#b8b4d4', '#7c7aa8'], mass: ['#38344c', '#1f1d30'],
    floor(g, q) { const p = rows(q, (p, X, Y, a, b) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = X + 12.5 + i * 25 + (j % 2) * 12.5, y = Y + 11.5 + j * 23; p.roundRect(x - 10.5, y - 9, 21, 18, 7); } }); wash(g, p, '#8088a4', .28); ink(g, p, '#4a506c', 2.4, .38); },
    road(g, q) { const p = flags(q); ink(g, p, '#6f738c', 3.4, .55); q.all(212, (x, y, a, b) => { if (a < .3) { g.globalAlpha = .3; g.fillStyle = b > .5 ? '#c4c6d4' : '#8f92a8'; g.fillRect(x * 100 + 3, y * 92 + 3, 38, 36); g.globalAlpha = 1; } }); },
    tall: [
      (k, r, v) => k.at(0, 0, v ? .035 : -.03, 1, () => { const c = PL[v]; box(k, -45, -92, 90, 92, c); stack(k, v ? 22 : -22, -118); roof(k, 45, -90, 44, '#5a5878'); win(k, -36, -82, 26, 30, true); win(k, 10, -82, 26, 30, !v); door(k, v ? -34 : 8, 26, 42, '#4f6a7c'); win(k, v ? 6 : -36, -38, 28, 24, false); earth(k, -52, 52, 9); }),
      (k, r, v) => { const c = PL[2 + v]; box(k, -47, -124, 94, 124, c); k.f(R(-51, -132, 102, 11), lt(c, .3)); win(k, -34, -114, 22, 28, !v); win(k, 12, -114, 22, 28, v); win(k, -38, -48, 44, 34, true); door(k, 12, 28, 50, ['#7a5a6c', '#55707a'][v]); awning(k, -44, 44, -76, 20, ['#8a5f78', '#4f7f88'][v]); earth(k, -52, 52, 8); },
      (k, r, v) => k.at(0, 0, v ? -.04 : .03, 1, () => { const c = PL[3 - v * 3]; k.f('M-44 0V-96L0 -142L44 -96V0Z', [lt(c, .14), dk(c, .25), -140, 0]); k.l('M-50 -92L0 -145L50 -92', '#565274', 11, true); k.f(E(0, -104, 13), '#d8d0cc', 2); k.d(E(0, -104, 10), '#263052'); k.l('M0 -114V-94M-10 -104H10', '#d8d0cc', 2); win(k, -34, -82, 28, 30, v); win(k, 6, -82, 28, 30, !v); win(k, -36, -40, 40, 30, true); door(k, 12, 24, 44, '#6a5a80'); sign(k, -26, -50, .3, v); earth(k, -52, 52, 9); })
    ],
    wide: [
      (k, r, v) => { const c = PL[v * 2]; box(k, -94, -126, 188, 126, c); k.f(R(-99, -136, 198, 13), lt(c, .3)); for (const x of [-78, -34, 10, 54]) win(k, x, -116, 24, 28, (x + v) % 3); win(k, -84, -52, 66, 38, true); win(k, 38, -52, 46, 38, v); door(k, -8, 34, 54, '#4f5f80'); awning(k, -90, -12, -80, 22, ['#8a5f78', '#7a7450'][v]); awning(k, 32, 90, -80, 22, ['#4f7f88', '#66608f'][v]); sign(k, 12, -82, -.32, 0); earth(k, -102, 102, 10); bunt(k, 'M-96 -128Q-50 -98 0 -126Q50 -100 96 -130', [[-74, -117, 0], [-50, -113, 1], [-26, -116, 2], [26, -117, 1], [50, -114, 0], [74, -118, 2]]); },
      (k, r, v) => { for (const [x, i] of [[-50, 0], [50, 1]]) k.at(x, 0, i ? .04 : -.04, 1, () => { const c = PL[(i * 2 + v + 1) % 4]; box(k, -42, -84 - i * 14, 84, 84 + i * 14, c); stack(k, i ? 20 : -20, -112 - i * 14); roof(k, 42, -82 - i * 14, 40, i ? '#6a5470' : '#4f6078'); win(k, -32, -74 - i * 12, 26, 28, i ^ v); win(k, 8, -74 - i * 12, 26, 28, !(i ^ v)); door(k, i ? -30 : 6, 25, 40, i ? '#7a5a6c' : '#4f7078'); win(k, i ? 4 : -34, -35, 30, 22, false); }); sign(k, 0, -62, .36, 1 + v); earth(k, -102, 102, 10); }
    ],
    low: [
      (k, r, v) => { earth(k, -54, 54, 26); k.at(0, -8, v ? .1 : -.08, 1, () => { stack(k, v ? 16 : -16, -44); roof(k, 36, 0, 46, v ? '#6a5470' : '#4f6078'); win(k, -11, -26, 22, 18, true); }); earth(k, -54, 54, 10); },
      (k, r, v) => { earth(k, -52, 52, 34); for (const [x, y, s] of [[-22, -16, 1], [14, -22, 1.1], [30, -4, .8]]) k.at(x, y, (r() - .5) * .8, s, () => box(k, -15, -9, 30, 18, pick(r, ['#8a8098', '#7a7088', '#968690']), 2.2)); k.l('M-40 -20q8 -20 2 -34M-34 -18q10 -8 18 -22', '#6d5a5a', 4, true); },
      (k, r, v) => { earth(k, -52, 52, 18); k.l('M-4 -4L4 -70', '#55587a', 6, true); k.at(4, -70, v ? .16 : .3, 1, () => { k.f('M-30 -4H24L36 8L24 20H-30Z', '#c6bca8', 2.4); k.l('M-20 8H18', '#a39a92', 5); }); k.f(R(-20, -14, 30, 14), '#7a7088', 2); },
      (k, r, v) => { earth(k, -52, 52, 16); for (const x of [-26, 2, 28]) stack(k, x, -4 - Math.abs(x) * .2, ['#8a7080', '#7c6a88'][v]); roof(k, 44, 0, 18, '#54587a'); }
    ],
    flat: [
      (k, r, v) => { k.l('M-34 -6Q0 12 34 -4', '#5a5f78', 2); for (const [x, y, a] of [[-20, 0, .3], [0, 4, 0], [20, 1, -.3]]) k.at(x, y, a, 1, () => k.f('M-6 0H6L0 13Z', v ? '#9a9bae' : '#8b8da4', 1.4)); },
      (k, r, v) => { k.f(E(0, 0, 21, 17), '#6d728c', 2.4); k.l('M-12 -6H12M-15 0H15M-12 6H12', '#4f5470', 3); },
      (k, r, v) => { k.l('M-24 4q12 -14 24 -4t24 -6', '#565c78', 3); k.l('M2 -2l6 12', '#565c78', 3); }
    ]
  };
}
// ================ the Hundred-Year Table
{
  const OAK = '#9a6a48';
  const chair = (k, x, y, s, c, up = 1) => k.at(x, y, 0, s, () => { k.l('M-17 0V-26M17 0V-26M-11 -4V-26M11 -4V-26', dk(c, .2), 5, true); k.f('M-19 -24V-62C-12 -72 12 -72 19 -62V-24Z', [lt(c, .15), dk(c, .2), -70, -24]); k.d('M-12 -34V-57C-6 -62 6 -62 12 -57V-34Z', dk(c, .5)); k.l('M-5 -34V-60M5 -34V-60', lt(c, .15), 4); k.f(R(-22, -31, 44, 9), '#a85a68', 2.4); k.d(R(-20, -30, 40, 3), '#d08a90'); });
  const sheet = (k, d, folds) => { k.f(d, ['#d9d4d2', '#97929e', -120, 0]); k.l(folds, '#8a8494', 3); };
  const sticks = (k, x, y, s = 1) => k.at(x, y, 0, s, () => { k.l('M0 0V-24M-19 -26C-19 -12 19 -12 19 -26', '#c9a050', 4.4, true); k.f('M-10 0C-8 -7 8 -7 10 0Z', '#c9a050', 2); for (const q of [-19, 0, 19]) { k.f(R(q - 6, -29, 12, 5), '#e0bc6a', 1.8); candle(k, q, -29, 13); } });
  const plates = (k, x, y, n, w = 17) => { for (let i = 0; i < n; i++) plate(k, x + (i % 3 - 1), y - i * 5, w, i % 2 ? '#c9d0d8' : '#e8e0d2'); };
  const side = (k, x0, x1, h, c = OAK) => { box(k, x0, -h, x1 - x0, h - 5, c); k.l(`M${x0 + 6} -5V0M${x1 - 6} -5V0`, dk(c, .3), 8, true); const n = Math.round((x1 - x0) / 46), w = (x1 - x0 - 8) / n; for (let i = 0; i < n; i++) { const x = x0 + 4 + i * w; k.d(R(x + 2, -h + 20, w - 4, h - 32), dk(c, .35)); k.d(R(x + 5, -h + 23, w - 10, h - 38), lt(c, .1)); k.d(R(x + 2, -h + 6, w - 4, 11), dk(c, .35)); k.d(R(x + 4, -h + 7.500, w - 8, 8), lt(c, .2)); k.d(E(x + w / 2, -h + 11.5, 2.4), '#f0cc78'); } k.f(R(x0 - 5, -h - 7, x1 - x0 + 10, 9), lt(c, .28)); };
  const cloth = (k, x0, x1, y, h) => { const n = Math.round((x1 - x0) / 15), w = (x1 - x0) / n; let d = `M${x0} ${y}H${x1}V${y + h}`; for (let i = 0; i < n; i++) d += `q${n1(-w / 2)} 9 ${n1(-w)} 0`; k.f(d + 'Z', ['#e6dccd', '#b5a9ac', y, y + h], 2.4); k.l(`M${x0 + 3} ${y + h - 4}H${x1 - 3}`, '#a06a78', 2.4); };
  W['hundred-year-table'] = {
    pal: { soil: '#5a3a2a', a: '#805670', b: '#764d67', lit: '#f0c8a0', tuft: '#5e3e54' }, path: ['#dcc8ba', '#94808a'], mass: ['#3c2a30', '#221720'],
    floor(g, q) { const p = rows(q, (p, X, Y, a, b, x, y) => { diamond(p, X + 50, Y + 46, 50, 46); if ((x + y) & 1) { for (const [i, j] of [[0, -14], [14, 0], [0, 14], [-14, 0]]) { p.moveTo(X + 50 + i + 7, Y + 46 + j); p.arc(X + 50 + i, Y + 46 + j, 7, 0, TAU); } } else diamond(p, X + 50, Y + 46, 16, 20); }); ink(g, p, '#a07a88', 3.4, .3); },
    road(g, q) { const p = rows(q, (p, X, Y, a, b, x, y) => { for (let i = 0; i < 4; i++) { p.moveTo(X + i * 25, Y); p.lineTo(X + i * 25, Y + 92); } }); ink(g, p, '#b9a8a4', 3, .45); ink(g, rows(q, (p, X, Y, a, b, x, y) => { if (q.at(x, y) === 'p' && a < .5) { const u = X + 50, v = Y + 46; p.moveTo(u - 9, v); p.lineTo(u + 9, v); p.moveTo(u, v - 9); p.lineTo(u, v + 9); p.moveTo(u - 6, v - 6); p.lineTo(u + 6, v + 6); p.moveTo(u + 6, v - 6); p.lineTo(u - 6, v + 6); } }), '#a5727e', 2.8, .5); q.all(214, (x, y, a, b) => { if (a < .13 && q.at(x, y) === 'p') { g.globalAlpha = .35; g.strokeStyle = '#8f6a62'; g.lineWidth = 5; g.beginPath(); g.ellipse(x * 100 + 50, y * 92 + 46, 18, 16, 0, b, b + 5); g.stroke(); g.globalAlpha = 1; } }); },
    edge(g, q) { for (const [c, w] of [['#93607a', 21], ['#e6dacd', 14]]) { g.strokeStyle = c; g.lineWidth = w; g.stroke(q.S.path); } },
    tall: [
      (k, r, v) => { const c = ['#a87850', '#8f6a5e'][v]; k.at(4, -70, .05, 1, () => chair(k, 0, 0, .98, c)); k.at(-3, -36, -.05, 1, () => chair(k, 0, 0, 1.04, ['#8f6a5e', '#a87850'][v])); chair(k, 0, 0, 1.15, c); },
      (k, r, v) => { side(k, -46, 46, 66); plates(k, v ? -24 : 24, -76, 7); sticks(k, v ? 18 : -18, -73, .9); },
      (k, r, v) => { sheet(k, 'M-46 0C-50 -40 -44 -78 -34 -104C-24 -128 18 -132 32 -110C46 -84 50 -40 46 0C36 7 30 -4 20 2S4 -4 -8 2S-34 7 -46 0Z', 'M-26 -96C-32 -60 -28 -30 -32 -8M-4 -112C-2 -70 -10 -40 -6 -10M22 -98C22 -64 30 -40 26 -8'); if (v) { k.l('M-12 -10V4M20 -8V4', OAK, 6, true); } k.d(E(0, -122, 16, 5), '#f0ece6', .7); },
      (k, r, v) => { box(k, -46, -120, 92, 118, OAK); k.d(R(-40, -112, 80, 62), '#2c1c26'); for (const y of [-84, -52]) { for (const x of [-26, 0, 26]) { k.d(E(x, y - 13, 11.5), ['#e8e0d2', '#c9d0d8'][v]); k.d(E(x, y - 13, 7), ['#b8c0cc', '#e0c8c0'][v]); } k.d(R(-42, y, 84, 5), lt(OAK, .3)); } for (const x of [-42, 2]) { k.d(R(x, -42, 40, 36), dk(OAK, .35)); k.d(R(x + 4, -38, 32, 28), lt(OAK, .12)); } k.d(E(-6, -24, 2.6), '#f0cc78'); k.d(E(8, -24, 2.6), '#f0cc78'); k.f('M-52 -118C-40 -128 -20 -124 0 -136C20 -124 40 -128 52 -118Z', lt(OAK, .25)); }
    ],
    wide: [
      (k, r, v) => { side(k, -96, 96, 62); cloth(k, -70, 70, -71, 22); sticks(k, v ? -46 : 46, -70); plates(k, v ? 14 : -14, -72, 5, 20); k.f('M-8 -70C-22 -88 -14 -104 -2 -104H6C18 -104 24 -88 12 -70Z', ['#c9b070', '#8a6a3a', -104, -70]); k.l('M16 -92q14 0 8 14', '#c9b070', 4, true); plates(k, v ? 56 : -56, -72, 9, 16); },
      (k, r, v) => { for (const [x, i] of [[-66, 0], [0, 1], [66, 2]]) { const c = ['#a87850', '#8f6a5e', '#99784a'][(i + v) % 3]; k.at(x + 2, -36, (i - 1) * .06, 1, () => chair(k, 0, 0, 1.02, dk(c, .08))); chair(k, x, 0, 1.12, c); } if (v) sheet(k, 'M22 -4C18 -40 26 -92 62 -108C92 -104 104 -60 102 -2C90 6 84 -4 72 2S36 5 22 -4Z', 'M46 -88C40 -56 44 -30 40 -8M76 -92C78 -60 74 -34 80 -8'); }
    ],
    low: [
      (k, r, v) => chair(k, 0, 0, 1.12, ['#a87850', '#8f6a5e'][v]),
      (k, r, v) => { sheet(k, v ? 'M-46 0C-48 -30 -36 -62 -10 -62S40 -56 46 0C34 7 24 -4 12 2S-30 7 -46 0Z' : 'M-44 0V-36C-40 -48 -8 -44 -6 -58C4 -74 34 -66 40 -44L46 0C34 7 24 -4 12 2S-30 7 -44 0Z', 'M-26 -40C-30 -24 -26 -14 -28 -6M6 -50C2 -30 8 -18 4 -6M28 -48C34 -28 28 -16 32 -6'); },
      (k, r, v) => { side(k, -34, 34, 38, '#8a6a4e'); if (v) sticks(k, 0, -45, .85); else { plates(k, -10, -48, 6, 16); k.f('M12 -46V-60H26V-46Z', '#c9d0d8', 2); k.l('M26 -57q8 2 0 8', '#c9d0d8', 3, true); } },
      (k, r, v) => { k.l('M-22 0L-14 -38M22 0L14 -38', dk(OAK, .15), 6, true); k.f(E(0, -40, 30, 10), ['#c08a5c', '#8a5a3e', -50, -30]); plates(k, 0, -44, v ? 3 : 7, 18); if (v) candle(k, 0, -55, 18); }
    ],
    flat: [
      (k, r, v) => { k.f(E(0, 0, 19, 16), '#b3a8ac', 2); k.l(E(0, 0, 11, 9), '#8f8290', 2.4); if (v) k.l('M4 -15L-2 -2L6 4L2 15', '#6a5464', 2.4); },
      (k, r, v) => { k.l('M-20 -14L14 14', '#a59aa2', 4); k.l(E(-22, -16, 6, 4), '#a59aa2', 3.4); k.l('M18 -16L-4 16M14 -18l-3 6M22 -14l-4 6', '#a59aa2', 3.4); },
      (k, r, v) => { k.f('M-20 -8L6 -16L20 4L-2 16Z', v ? '#a8929c' : '#96707f', 1.8); k.l('M-14 -6L5 -12L14 3', '#c4b2b6', 2); }
    ]
  };
}
// ================ the Night Auction
{
  const CR = '#8f7258', NUM = ['M-5 -6H5L-2 7', 'M3 7V-7L-6 2H6', 'M-5 -4C-3 -9 5 -8 4 -3C3 1 -5 4 -5 7H6', 'M-4 -7H4L0 -1C6 0 5 7 -1 7L-5 5'];
  // Lots are roped, strapped and much larger than anything you could smash.
  const crate = (k, x, y, w, h, c = CR) => { box(k, x - w / 2, y - h, w, h, c); let d = ''; for (let q = y - h + 13; q < y - 4; q += 13) d += `M${n1(x - w / 2 + 3)} ${n1(q)}H${n1(x + w / 2 - 3)}`; k.l(d, dk(c, .38), 2); for (const s of [-1, 1]) k.d(R(x + s * w * .32 - 4, y - h + 2, 8, h - 4), '#5f6a88'); k.d(R(x - w / 2 + 2, y - h + 2, w - 4, 4), lt(c, .35)); };
  const paddle = (k, x, y, a, n, s = 1) => k.at(x, y, a, s, () => { k.l('M0 0V-22', '#d8b070', 4, true); k.f(E(0, -36, 16, 15), ['#fdf0d0', '#e0c89a', -52, -20], 2.4); k.at(0, -36, 0, 1.15, () => k.l(NUM[n % 4], '#4a3a5c', 3.4)); });
  const cloth = (k, d, folds, c) => { k.f(d, [lt(c, .16), dk(c, .3), -120, 0]); k.l(folds, dk(c, .42), 3.4); }, CL = ['#3f8088', '#8a5a94', '#b08a48', '#55689c'];
  const moth = (k, x, y, a, s = 1) => k.at(x, y, a, s, () => { k.f('M0 0C-6 -14 -20 -12 -18 -2C-16 6 -6 6 0 0C6 6 16 6 18 -2C20 -12 6 -14 0 0Z', '#e8dcc0', 2); k.d(E(-10, -4, 3), '#a8906a'); k.d(E(10, -4, 3), '#a8906a'); });
  const mlamp = (k, x, y, h) => { k.l(`M${x} ${y}V${y - h}`, '#4c4a72', 5, true); k.light(x, y - h - 12, 58, '#ffd890', .6); k.f(`M${x - 13} ${y - h}L${x - 9} ${y - h - 24}H${x + 9}L${x + 13} ${y - h}Z`, ['#fff3c0', '#ffc868', y - h - 24, y - h], 2.4); k.f(`M${x - 12} ${y - h - 23}Q${x} ${y - h - 38} ${x + 12} ${y - h - 23}Z`, '#5a5888', 2.2); };
  const posts = (k, xs, c = '#8f4a78') => { for (const x of xs) { k.f(E(x, -1, 10, 4.500), '#c9a050', 2); k.l(`M${x} -3V-40`, '#d8b05c', 5, true); k.f(E(x, -43, 6), '#f0d080', 2); } for (let i = 1; i < xs.length; i++) { const a = xs[i - 1], b = xs[i]; k.l(`M${a} -36Q${(a + b) / 2} -6 ${b} -36`, c, 8, true); k.l(`M${a + 6} -31Q${(a + b) / 2} -11 ${b - 6} -31`, lt(c, .35), 2); } };
  W['night-auction'] = {
    pal: { soil: '#54402e', a: '#5561a4', b: '#4c5798', lit: '#c8ccf4', tuft: '#434a70' }, path: ['#b89660', '#6c5c5e'], mass: ['#262a48', '#15172c'],
    floor(g, q) { const p = rows(q, (p, X, Y, a, b, x, y) => { p.moveTo(X, Y + 46); p.lineTo(X + 50, Y); p.lineTo(X + 100, Y + 46); p.lineTo(X + 50, Y + 92); p.closePath(); }); ink(g, p, '#7c84ae', 3, .28); wash(g, rows(q, (p, X, Y, a, b, x, y) => { if ((x + y) & 1) diamond(p, X + 50, Y + 46, 13, 13); }), '#7c84ae', .25); },
    road(g, q) { const d = rows(q, (p, X, Y, a, b, x, y) => { diamond(p, X + 50, Y + 46, 30, 28); diamond(p, X, Y, 18, 17); }); wash(g, d, '#8a7468', .35); ink(g, d, '#c9b488', 3, .5); wash(g, rows(q, (p, X, Y) => diamond(p, X + 50, Y + 46, 11, 10)), '#5f7a8a', .5);  },
    edge(g, q) { for (const [c, w] of [['#434d70', 24], ['#d0b478', 15], ['#7a6468', 5]]) { g.strokeStyle = c; g.lineWidth = w; g.stroke(q.S.path); } g.globalAlpha = 1; },
    tall: [
      (k, r, v) => { crate(k, v ? 4 : -4, -62, 66, 54, '#a08060'); crate(k, 0, 0, 92, 62); rope(k, `M${v ? 26 : -26} 0V-62M-46 -26H46`, '#d8c08a', 3.6); paddle(k, v ? -18 : 18, -106, v ? -.2 : .2, v); },
      (k, r, v) => { const c = CL[v]; cloth(k, 'M-46 0C-44 -46 -34 -64 -24 -84C-22 -118 -14 -128 0 -128S22 -118 24 -84C34 -64 44 -46 46 0C36 7 28 -4 16 2S-6 -4 -18 2S-36 7 -46 0Z', 'M-18 -78C-28 -50 -26 -26 -30 -6M4 -88C2 -56 -6 -30 -2 -8M20 -74C22 -48 30 -28 26 -8', c); k.l('M-25 -86Q0 -74 25 -86', '#e0bc6a', 5, true); k.f('M8 -80l12 10l-5 12l-10 -10Z', '#f3e4bc', 2); paddle(k, v ? 30 : -30, -20, v ? .22 : -.22, 2 + v, .95); },
      (k, r, v) => { crate(k, 0, 0, 90, 50, '#7f6a5c'); mlamp(k, v ? 20 : -20, -50, 44); moth(k, v ? -14 : 14, -106, v ? .4 : -.4); moth(k, v ? 42 : -42, -122, .3, .65); const c = CL[2 + v]; cloth(k, `M${v ? -44 : 2} -48C${v ? -42 : 4} -72 ${v ? -32 : 14} -84 ${v ? -22 : 24} -84S${v ? -2 : 42} -72 ${v ? 0 : 44} -48Z`, `M${v ? -26 : 20} -76Q${v ? -30 : 16} -62 ${v ? -28 : 18} -52`, c); },
      (k, r, v) => { const c = CL[3 - v * 3]; k.l('M-44 0V-126M44 0V-126', '#7a5f52', 7, true); k.f('M-48 -128H48V-12C40 -4 34 -16 24 -10S8 -4 0 -12S-20 -2 -28 -10S-44 -4 -48 -12Z', [lt(c, .12), dk(c, .3), -128, -10]); k.l('M-28 -118V-20M-6 -120V-24M18 -120V-22M36 -116V-18', dk(c, .4), 4); for (const y of [-92, -52]) k.l([-36, -12, 12, 36].map(x => `M${x} ${y}l6 7l-6 7l-6 -7Z`).join(''), lt(c, .45), 2.6); k.f(R(-54, -136, 108, 10), '#a07c58'); }
    ],
    wide: [
      (k, r, v) => { crate(k, -52, 0, 84, 58); crate(k, 48, 0, 88, 74, '#7f6a5c'); crate(k, -44, -58, 58, 48, '#a08060'); rope(k, 'M-70 0V-58M-94 -24H-10', '#d8c08a', 3.6); const c = CL[v * 2]; cloth(k, 'M8 -40C12 -70 20 -108 46 -116C74 -112 86 -70 88 -36C78 -28 72 -40 60 -34S30 -28 8 -40Z', 'M34 -104C28 -80 30 -60 26 -44M60 -106C64 -80 62 -60 66 -42', c); paddle(k, -44, -104, -.12, 3 - v); paddle(k, 92, -20, .2, 1, .8); },
      (k, r, v) => { k.l('M-88 0V-122M88 0V-122', '#7a5f52', 7, true); box(k, -92, -46, 184, 46, '#7f6a5c'); k.f('M-94 -50H94V-34q-12 9 -23.500 0t-23.500 0t-23.500 0t-23.500 0t-23.500 0t-23.500 0t-23.500 0t-23.500 0Z', CL[1 - v], 2.4); k.f('M-68 -50C-80 -64 -70 -78 -62 -78V-88H-50V-78C-42 -78 -32 -64 -44 -50Z', ['#6fa8b0', '#3a6a80', -88, -50]); k.f('M-14 -50V-78C-14 -92 14 -92 14 -78V-50Z', ['#b88a58', '#7a5a40', -88, -50]); k.d(E(0, -70, 9), '#f3e8cc'); k.l('M0 -70V-76M0 -70H4', INK, 2); paddle(k, 30, -48, .16, v, .8); k.f(R(50, -76, 30, 26), '#caa860', 2.4); k.d(R(54, -72, 22, 18), '#54708a'); k.f('M-100 -120Q0 -142 100 -120V-104q-12.500 9 -25 0t-25 0t-25 0t-25 0t-25 0t-25 0t-25 0t-25 0Z', [lt(CL[3], .15), dk(CL[3], .2), -136, -100]); k.light(0, -98, 60, '#ffd890', .4); }
    ],
    low: [
      (k, r, v) => { posts(k, [-40, 40], v ? '#8f4a78' : '#5a5aa0'); },
      (k, r, v) => { const c = CL[v * 2 + 1]; cloth(k, 'M-44 0C-42 -34 -30 -60 -4 -60S40 -40 44 0C34 7 24 -4 12 2S-30 7 -44 0Z', 'M-18 -50C-28 -30 -24 -18 -28 -6M8 -52C10 -30 2 -18 6 -6M26 -40C30 -26 28 -16 30 -6', c); k.f('M14 -46l12 10l-5 12l-10 -10Z', '#f3e4bc', 2); },
      (k, r, v) => { for (const [x, y, c] of [[-22, 0, 0], [22, 0, 3], [0, -24, 2]]) { k.f(R(x - 21, y - 26, 42, 26), [lt(CL[c], .15), dk(CL[c], .3), y - 26, y], 2.4); k.f(E(x + 21, y - 13, 8, 13), lt(CL[c], .35), 2.2); k.l(`M${x + 21} ${y - 13}m-3 0a3 5 0 1 1 3 5`, dk(CL[c], .3), 2); k.d(R(x - 14, y - 26, 5, 26), '#e0c890', .8); } if (v) paddle(k, -2, -48, .15, 0, .55); },
      (k, r, v) => { crate(k, 0, 0, 72, 40, '#7f6a5c'); if (v) mlamp(k, 0, -40, 8); else { k.f('M-16 -40C-26 -52 -16 -66 -8 -66V-72H8V-66C16 -66 26 -52 16 -40Z', ['#6fa8b0', '#3a6a80', -72, -40]); k.l('M-14 -56Q0 -48 14 -56', '#e8dcc0', 3); } }
    ],
    flat: [
      (k, r, v) => { k.at(0, 0, .5, 1, () => { k.f(E(0, -6, 13, 12), '#8b8a9e', 2); k.at(0, -6, 0, .9, () => k.l(NUM[v * 2], '#4d5074', 2.8)); k.l('M0 6V20', '#7c7484', 4); }); },
      (k, r, v) => { k.f(R(-17, -11, 34, 22), '#8583a0', 1.8); k.l('M-10 -4H10M-10 3H3', '#565a80', 2.2); k.d(E(-12, -7, 2), '#4a4f74'); },
      (k, r, v) => { for (const [x, y, a] of [[-16, 0, .3], [2, 8, 1.4], [16, -6, -.5], [-2, -12, 2.4]]) k.at(x, y, a, 1, () => k.d('M-6 0C-2 -5 4 -4 7 0C3 3 -3 4 -6 0Z', v ? '#7d83aa' : '#8a7f9c')); }
    ]
  };
}
// ================ the Eel Locks
{
  const BR = '#5f8078', TM = '#7a6650', RUST = '#c08a4a';
  const gate = (k, x0, x1, h, v) => { const n = Math.round((x1 - x0) / 17), w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const c = mix(TM, '#5a6a5c', (i * 37 + v * 11) % 7 / 9); k.f(R(x0 + i * w, -h + (i % 3) * 2, w, h - (i % 3) * 2), [lt(c, .16), dk(c, .4), -h, 0], 2); } for (const y of [-h + 20, -24]) { k.f(R(x0 - 2, y - 6, x1 - x0 + 4, 12), ['#8fa098', '#56706e', y - 6, y + 6], 2.2); for (let i = 0; i < n; i += 2) k.d(E(x0 + (i + .5) * w, y, 2.4), '#2f4a4e'); } };
  const drip = (k, x, y, h) => { k.l(`M${x} ${y}V${y + h}`, '#8fdcec', 6); k.l(`M${x - 1.5} ${y + 2}V${y + h - 3}`, '#e8ffff', 2); k.d(E(x, y + h, 11, 3.5), '#c8f4fa', .8); };
  const coil = (k, x, y, s = 1) => k.at(x, y, 0, s, () => { for (const q of [0, -8, -16]) { k.f(E(0, q - 5, 22 - q * -.2, 8), '#c9a86a', 2.2); k.l(`M-16 ${q - 3}q16 8 32 0`, '#94733f', 2); } k.d(E(0, -22, 9, 3), '#4a3a30'); });
  const boll = (k, x, y, s = 1) => k.at(x, y, 0, s, () => { k.f('M-15 0C-13 -10 -13 -26 -13 -38H13C13 -26 13 -10 15 0Z', ['#74868c', '#33474f', -38, 0]); k.f(E(0, -41, 19, 10), ['#a4b4b6', '#5d7278', -51, -31]); k.l('M-15 -12Q0 -4 15 -12M-15 -19Q0 -11 15 -19', '#d0b070', 5.5, true); });
  W['eel-locks'] = {
    pal: { a: '#56909a', b: '#4e8690', lit: '#b8e4e0', tuft: '#476a72' }, path: ['#a4c2ba', '#688486'], mass: ['#263f44', '#132629'],
    floor(g, q) { const p = flags(q); ink(g, p, '#35565e', 4, .5); const m = rows(q, (p, X, Y, a, b) => { if (a < .2) { p.moveTo(X + 6, Y + 2); p.quadraticCurveTo(X + 30, Y + 10 + b * 8, X + 52, Y + 2); } }); ink(g, m, '#7fa86a', 7, .5); puddles(g, q, 230, .16, '.'); },
    road(g, q) { ink(g, rows(q, (p, X, Y, a, b) => { p.moveTo(X, Y); p.lineTo(X + 100, Y); p.moveTo(X, Y + 46); p.lineTo(X + 100, Y + 46); p.moveTo(X + 34 + a * 20, Y); p.lineTo(X + 34 + a * 20, Y + 46); p.moveTo(X + 60 + b * 20, Y + 46); p.lineTo(X + 60 + b * 20, Y + 92); }), '#688486', 3.4, .6); puddles(g, q, 240, .13, 'p'); },
    tall: [
      (k, r, v) => { brick(k, -49, 49, -116, 0, BR, r); k.f(R(-53, -127, 106, 13), ['#a4b8ae', '#6a857e', -127, -114]); moss(k, v ? -50 : -4, v ? 10 : 50, -118); if (v) { k.d('M-20 0V-28C-20 -48 20 -48 20 -28V0Z', '#142b30'); k.l('M-20 0V-28C-20 -48 20 -48 20 -28V0', '#a4b8ae', 6); k.l('M-10 -4V-38M0 -4V-42M10 -4V-38', '#6a7f80', 3.6); } else drip(k, 24, -58, 56); if (!v) { k.d(E(24, -60, 11, 9), '#142b30'); k.l(E(24, -60, 11, 9), '#8aa098', 4); } },
      (k, r, v) => { brick(k, -49, 49, -104, 0, BR, r); k.f(R(-53, -115, 106, 13), ['#a4b8ae', '#6a857e', -115, -102]); pipe(k, v ? 'M-30 0V-128M-30 -46H52' : 'M30 0V-128M30 -46H-52'); wheel(k, v ? 16 : -16, -48, 22, RUST); collar(k, v ? -30 : 30, -84, 24, 9); collar(k, v ? -30 : 30, -16, 24, 9); },
      (k, r, v) => { gate(k, -47, 47, 112, v); k.l('M-56 -118H56', '#94785a', 15, true); k.l('M-54 -121H54', '#c4a884', 3); k.l(`M${v ? 24 : -24} -112V-138`, '#6a7f84', 7, true); wheel(k, v ? 24 : -24, -140 + 4, 14, RUST); drip(k, v ? -14 : 14, -26, 24); moss(k, -48, -12, -2, ['#8fc07a', '#46785a']); }
    ],
    wide: [
      (k, r, v) => { gate(k, -92, 92, 104, v); k.l('M-112 -110H-4M112 -118H4', '#94785a', 17, true); k.l('M-108 -114H-8M108 -122H8', '#c4a884', 3); k.l('M0 0V-108', '#142b30', 3); k.l('M-80 -98L-14 -14M80 -98L14 -14', '#6a7f80', 8, true); k.f(R(-104, -124, 16, 124), ['#a4b8ae', '#5a746e', -124, 0]); k.f(R(88, -124, 16, 124), ['#a4b8ae', '#5a746e', -124, 0]); wheel(k, v ? 50 : -50, -62, 24, RUST); drip(k, v ? -30 : 30, -26, 24); drip(k, v ? -48 : 48, -20, 18); moss(k, -106, -80, -122); },
      (k, r, v) => { brick(k, -97, 97, -108, 0, BR, r); k.f(R(-101, -120, 202, 14), ['#a4b8ae', '#6a857e', -120, -106]); for (const x of [-52, 52]) { k.d(`M${x - 24} 0V-40C${x - 24} -66 ${x + 24} -66 ${x + 24} -40V0Z`, '#142b30'); k.l(`M${x - 24} 0V-40C${x - 24} -66 ${x + 24} -66 ${x + 24} -40V0`, '#a4b8ae', 7); } const x = v ? 52 : -52; k.l([-14, 0, 14].map(q => `M${x + q} -4V-52`).join(''), '#6a7f80', 4); k.d(R(-x - 20, -13, 40, 13), '#5fb0c4'); k.d(R(-x - 20, -13, 40, 3), '#d8fbff'); pipe(k, 'M-104 -84H104', '#b08a5a', 12); collar(k, 0, -84, 12, 24, '#8f6a44'); wheel(k, 0, -46, 17, RUST); moss(k, v ? 30 : -90, v ? 90 : -30, -112); }
    ],
    low: [
      (k, r, v) => { boll(k, v ? 16 : -16, 0); coil(k, v ? -24 : 24, 0, .85); },
      (k, r, v) => { brick(k, -49, 49, -44, 0, BR, r); k.f(R(-52, -55, 104, 13), ['#a4b8ae', '#6a857e', -55, -42]); moss(k, v ? -48 : 0, v ? -4 : 48, -45); },
      (k, r, v) => { pipe(k, v ? 'M-54 -22H10Q24 -22 24 -8V2' : 'M54 -22H-10Q-24 -22 -24 -8V2', '#7f9a94', 18); collar(k, v ? -12 : 12, -22, 11, 28); k.l(`M${v ? -30 : 30} -30V-46`, '#6a7f84', 6, true); wheel(k, v ? -30 : 30, -54, 13, RUST); },
      (k, r, v) => { for (const [x, y, w, h] of [[-24, 0, 44, 30], [22, 0, 46, 26], [-4, -28, 48, 26]]) { box(k, x - w / 2, y - h, w, h, ['#7d988f', '#6d8a86'][(x > 0) ^ v]); k.d(R(x - w / 2 + 4, y - h + 3, w - 8, 3), '#c0d4c8', .6); } moss(k, -26, 18, -52); }
    ],
    flat: [
      (k, r, v) => { k.l('M-26 6C-20 -14 0 -16 4 -4S24 14 28 -6', '#8a8468', 5); k.l('M-26 6C-20 -14 0 -16 4 -4S24 14 28 -6', '#b0a47c', 2.4); },
      (k, r, v) => { k.f(E(0, 0, 20, 17), '#5d7c82', 2.4); for (const y of [-7, 0, 7]) k.l(`M-13 ${y}H13`, '#34525a', 3.4); },
      (k, r, v) => { k.d('M-18 4C-20 -8 -6 -14 2 -9C12 -14 22 -4 16 5C8 13 -12 13 -18 4Z', '#6f9a68', .8); k.d('M-10 0C-8 -7 4 -8 8 -2C4 4 -6 6 -10 0Z', '#93b87c', .8); }
    ]
  };
  function puddles(g, q, n, p, on) { q.all(n, (x, y, a, b) => { if (a > p || q.at(x, y) !== on) return; const X = x * 100 + 50, Y = y * 92 + 40 + b * 16, w = 30 + b * 14; g.globalAlpha = .55; g.fillStyle = '#3f6a78'; g.beginPath(); g.ellipse(X, Y, w, w * .5, 0, 0, TAU); g.ellipse(X + w * .6, Y + 9, w * .5, w * .28, 0, 0, TAU); g.fill(); g.globalAlpha = .5; g.strokeStyle = '#c4e8ea'; g.lineWidth = 3; g.beginPath(); g.ellipse(X, Y, w * .7, w * .32, 0, 3.4, 5.2); g.stroke(); g.globalAlpha = 1; }); }
}
// ================ the Glass Kiln
{
  const BR = '#a8694c', PIT = '#2a1418';
  const mouth = (k, x, w, h, hot = 1) => { k.f(`M${x - w - 7} 0V${-h + w * .5}C${x - w - 7} ${-h - w * .7} ${x + w + 7} ${-h - w * .7} ${x + w + 7} ${-h + w * .5}V0Z`, '#6a4238', 2.4); k.d(`M${x - w} 0V${-h + w * .5}C${x - w} ${-h - w * .4} ${x + w} ${-h - w * .4} ${x + w} ${-h + w * .5}V0Z`, hot ? ['#ffd070', '#e8702e', -h, 0] : PIT); if (hot) { k.d(`M${x - w * .6} 0V${-h * .5}C${x - w * .5} ${-h} ${x + w * .5} ${-h} ${x + w * .6} ${-h * .5}V0Z`, '#fff0b0', .8); k.light(x, -h * .5, w * 2.8, '#ffa040', .5); } k.l(`M${x - w * .45} 0V${-h * .72}M${x + w * .45} 0V${-h * .72}`, '#4a2a2c', 4); };
  const vent = (k, x, y, w) => { k.d(R(x - w / 2 - 3, y - 3, w + 6, 20), '#5a342e'); for (let i = 0; i < 3; i++) k.d(R(x - w / 2, y + i * 5.5, w, 3.2), ['#ffd070', '#ff9040', '#e8702e'][i]); k.light(x, y + 7, w * 1.1, '#ffa040', .45); };
  const rack = (k, r, x0, x1, y, s = .86) => { k.d(R(x0, y, x1 - x0, 5), '#b98a5c'); for (let x = x0 + 9; x < x1 - 5; x += 16.4) if (r() > .1) bottle(k, x, y, s * (.8 + r() * .25), pick(r, GLASS)); };
  const heap = (k, r, x, w, h, v) => { k.f(`M${x - w} 2C${x - w * .8} ${-h * .5} ${x - w * .3} ${-h} ${x} ${-h}S${x + w * .8} ${-h * .5} ${x + w} 2Z`, ['#7fb0a4', '#45707a', -h, 0]); for (let i = 0; i < 19; i++) { const u = (r() - .5) * 1.7, t = r() * (1 - Math.abs(u)), c = pick(r, GLASS); k.f(E(n1(x + u * w), n1(-t * h * .86 - 4), n1(5 + r() * 4), n1(4 + r() * 3)), lt(c, r() * .3), 1.4); } for (let i = 0; i < 5; i++) k.d(E(n1(x + (r() - .5) * w), n1(-r() * h * .7 - 6), 2), '#ffffff', .9); };
  W['glass-kiln'] = {
    pal: { a: '#b4925e', b: '#aa8856', lit: '#f4dca0', tuft: '#836f58' }, path: ['#dec48c', '#94795a'], mass: ['#4c2e2c', '#2b191d'],
    floor(g, q) { ink(g, rows(q, (p, X, Y, a, b) => { for (let i = 0; i < 3; i++) { const x = X + ((a * 100 + i * 41) % 100), y = Y + 14 + i * 30 + b * 10; p.moveTo(x, y); p.quadraticCurveTo(x + 18, y - 9, x + 36, y); p.quadraticCurveTo(x + 52, y + 7, x + 66, y); } }), '#6f5c48', 3.2, .4); q.all(216, (x, y, a, b) => { if (a < .16) { g.globalAlpha = .75; for (let i = 0; i < 3; i++) { g.fillStyle = GLASS[Math.floor(b * 90 + i * 2) % 6]; g.beginPath(); g.arc(x * 100 + b * 80 + i * 13, y * 92 + a * 300 + (i % 2) * 11, 3.4, 0, TAU); g.fill(); } g.globalAlpha = 1; } }); },
    road(g, q) { ink(g, rows(q, (p, X, Y) => { for (let j = 0; j < 4; j++) { const y = Y + j * 23; p.moveTo(X, y); p.lineTo(X + 100, y); for (const x of j % 2 ? [0, 50] : [25, 75]) { p.moveTo(X + x, y); p.lineTo(X + x, y + 23); } } }), '#94795a', 3, .42); q.all(218, (x, y, a, b) => { if (a < .4) { g.globalAlpha = .3; g.fillStyle = b > .5 ? '#e4d2a6' : '#b0966e'; g.fillRect(x * 100 + (b > .5 ? 25 : 0) + 2, y * 92 + (b > .5 ? 0 : 23) + 2, 46, 19); g.globalAlpha = 1; } }); },
    tall: [
      (k, r, v) => { brick(k, -49, 49, -108, 0, BR, r); k.f(R(-53, -118, 106, 12), ['#d09a74', '#94604a', -118, -106]); if (v) { mouth(k, 0, 21, 44); vent(k, 0, -92, 40); } else { vent(k, -22, -44, 32); vent(k, 22, -44, 32); bottle(k, -26, -118, .6, GLASS[1]); bottle(k, 10, -118, .7, GLASS[0]); bottle(k, 30, -118, .55, GLASS[3]); } },
      (k, r, v) => { box(k, -48, -120, 96, 120, '#8a5f42'); for (const y of [-82, -45, -8]) { k.d(R(-42, y - 33, 84, 33), PIT); rack(k, r, -42, 42, y); } k.f(R(-52, -128, 104, 11), '#b98a5c'); },
      (k, r, v) => { k.f('M-47 0C-52 -62 -34 -104 0 -112C34 -104 52 -62 47 0Z', ['#cf9068', '#7a4438', -112, 0]); k.f(R(-13, -136, 26, 30), ['#b87a58', '#7a4a3c', -136, -106]); k.f(R(-17, -142, 34, 9), '#d09a74', 2.2); k.l('M-44 -36H-24M24 -36H44M-42 -58H42M-34 -80H34M-22 -98H22M-28 -58V-80M0 -58V-80M28 -58V-80M-12 -80V-98M12 -80V-98', '#64382f', 2.6); mouth(k, 0, 18, 38, 1); if (v) k.l('M-46 -10C-40 -14 -44 -48 -36 -72', '#eab48a', 3); }
    ],
    wide: [
      (k, r, v) => { brick(k, -97, 97, -70, 0, BR, r); k.f('M-66 -64C-66 -122 66 -122 66 -64Z', ['#cf9068', '#94573f', -116, -64]); k.l('M-58 -82H58M-44 -98H44M-30 -82V-98M0 -82V-108M30 -82V-98', '#64382f', 2.6); const x = v ? -84 : 84; k.f(R(x - 12, -136, 24, 70), ['#b87a58', '#7a4a3c', -136, -66]); k.f(R(x - 16, -142, 32, 9), '#d09a74', 2.2); k.f(R(-101, -76, 202, 11), ['#d09a74', '#94604a', -76, -65]); mouth(k, 0, 28, 50); vent(k, -66, -44, 36); vent(k, 66, -44, 36); bottle(k, v ? 80 : -84, -76, .75, GLASS[2]); },
      (k, r, v) => { box(k, -96, -116, 192, 116, '#8a5f42'); for (const y of [-80, -44, -8]) { k.d(R(-90, y - 31, 84, 31), PIT); k.d(R(6, y - 31, 84, 31), PIT); rack(k, r, -90, -6, y, .8); rack(k, r, 6, 90, y, .8); } k.f(R(-101, -125, 202, 12), '#b98a5c'); k.l(`M${v ? 40 : -60} 0L${v ? 58 : -40} -132`, '#8f9aa0', 5, true); k.f(E(v ? 59 : -39, -136, 12, 10), ['#ffe08a', '#ff9040', -148, -126], 2.4); k.light(v ? 59 : -39, -136, 32, '#ffa040', .5); }
    ],
    low: [
      (k, r, v) => { heap(k, r, 0, 46, 48, v); },
      (k, r, v) => { brick(k, -48, 48, -42, 0, BR, r); k.f(R(-52, -52, 104, 12), ['#d09a74', '#94604a', -52, -40]); vent(k, v ? 18 : -18, -28, 34); if (v) bottle(k, -28, -52, .75, GLASS[4]); },
      (k, r, v) => { box(k, -40, -34, 80, 34, '#9a6e4a'); k.l('M-38 -17H38M-14 -32V-2M14 -32V-2', '#5f3f30', 3); for (const [x, c] of [[-26, 0], [0, 1], [26, 2]]) bottle(k, x, -30, .9, GLASS[(c * 2 + v) % 6]); k.f(R(-43, -36, 86, 9), '#b98a5c', 2.2); },
      (k, r, v) => { for (const [x, y] of [[-30, 0], [0, 0], [30, 0], [-15, -17], [15, -17], [0, -34]]) box(k, x - 14, y - 16, 28, 16, r() > .5 ? BR : '#bb7d58', 2.2); if (v) { k.l('M34 0L46 -58', '#8f9aa0', 4, true); k.f(E(47, -62, 9, 8), ['#ffe08a', '#ff9040', -70, -54], 2.2); } }
    ],
    flat: [
      (k, r, v) => { for (const [x, y, c] of [[-14, 2, 0], [2, -8, 2], [12, 7, 3], [-3, 9, 1]]) { k.f(E(x, y, 6, 4.500), mix(GLASS[(c + v) % 6], '#a08c6c', .3), 1.4); k.d(E(x - 2, y - 1.5, 1.6, 1), '#ffffff', .8); } },
      (k, r, v) => { for (const [x, y, a] of [[-10, 0, .3], [12, 6, -.4]]) k.at(x, y, a, 1, () => { k.f(R(-12, -7, 24, 14), '#a57a5c', 1.8); k.l('M-8 -3H6', '#c29a74', 2.4); }); },
      (k, r, v) => { k.l('M-26 -4q12 10 26 0t26 2M-20 8q10 7 22 0t18 1', '#76624c', 3); }
    ]
  };
}
for (const id in W) Object.assign(W[id], { id, stain, lay });
root.ArtWild = Object.assign(root.ArtWild || {}, W);
})(typeof window === 'undefined' ? globalThis : window);
// One odd thing to see in each of the eight hidden clearings of the eastern areas. art-land.js keeps each as one picture (see sights and sightPic there). 100 units = one square, feet at 0,0.
(function (root) {
'use strict';
const { TAU, INK, mix, ell: E, oval, clamp } = root.ArtKit, S = (root.ArtWild ||= {}).SIGHTS ||= {}, wave = Math.sin, n1 = v => Math.round(v * 10) / 10;
const R = (x, y, w, h) => `M${n1(x)} ${n1(y)}h${n1(w)}v${n1(h)}h${n1(-w)}Z`, dk = (c, t = .35) => mix(c, '#160f22', t), lt = (c, t = .3) => mix(c, '#fff3d7', t);
const shade = (k, x, rx, y = 2) => k.pass || oval(k.g, x, y, rx, 11, 'rgba(6,16,24,.4)');
const GOLD = (y0, y1) => ['#ffe08a', '#b8762a', y0, y1], WOOD = (y0, y1) => ['#c98a52', '#7a4a34', y0, y1];

// The Ash Nursery. The clinkers clock in every night to keep the one green shoot warm: a clock in a nightcap, cards in the rack, and the bellows.
S['night-shift'] = [{ dx: 8.55, dy: 3.4, box: [280, 330, 140, 312], clear: .85, r: .4, draw(k) {
  shade(k, 4, 84); for (const s of [-1, 1]) k.f(`M${s * 34} -150H${s * 52}L${s * 60} 0H${s * 40}Z`, WOOD(-150, 0));
  k.f(R(-56, -122, 112, 88), ['#5f7f9a', '#34506c', -122, -34]); for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { const x = -48 + i * 25, y = -114 + j * 40; k.d(R(x, y + 8, 20, 26), '#1c2c40'); if (i + j * 4 !== 5) { k.f(R(x + 2, y - (i * 3 + j) % 4 * 2, 16, 26), i % 2 ? '#fff3d7' : '#ffd98a', 1.6); k.d(R(x + 5, y + 8, 10, 3), '#c4702c'); } }
  k.f(E(0, -188, 64), GOLD(-252, -124)); k.f(E(0, -188, 51), ['#fffbe8', '#f0d9a8', -239, -137], 2.4); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, q = i % 3 ? 3 : 5; k.d(E(n1(wave(a) * 41), n1(-188 - Math.cos(a) * 41), q), '#8a5a3c'); }
  k.l('M0 -188L-13 -166M0 -188L4 -221', INK, 7); k.d(E(0, -188, 6), '#ff7a5a');
  // the nightcap
  k.f('M-60 -216C-52 -276 6 -304 62 -286C96 -276 112 -252 112 -222L94 -218C88 -240 74 -252 56 -252C58 -238 60 -226 60 -212Z', ['#7fb4f0', '#3f66b4', -300, -212]); k.d('M-42 -252C-24 -262 0 -268 22 -268L10 -290C-10 -284 -30 -272 -42 -252ZM40 -291C62 -288 84 -280 96 -266L74 -250C64 -258 52 -260 40 -260Z', '#fff3d7');
  k.f('M-68 -210C-68 -226 -40 -236 0 -236C40 -236 68 -226 68 -210C68 -200 40 -212 0 -212C-40 -212 -68 -200 -68 -210Z', ['#ffffff', '#cfe0f0', -236, -200], 2.4); k.f(E(103, -208, 19), ['#ffffff', '#cfe0f0', -227, -189]);
  // the bellows, pointed at the shoot
  k.at(-62, -34, -.12, 1, () => { k.f('M-68 -5L-24 -9V11L-68 7Z', GOLD(-9, 11)); k.f('M-28 -2C-14 -34 22 -42 46 -26L64 -22V-10L48 -8L48 12L64 14V26L46 28C22 42 -14 34 -28 2Z', ['#ff8a5a', '#b8304a', -40, 40]); k.l('M-10 -18C0 -8 0 8 -10 18M10 -28C22 -12 22 12 10 28', '#7a1c34', 5); k.d(E(24, -18, 7, 4), '#ffd0a0', .8); });
} }];

// The Glass Kiln. Mirrors sold as seconds, because they are slightly late, and the one that came out right, turned to the wall so that the others do not feel bad.
const paw = (k, a, y = 0) => k.at(4, y, a, 1, () => { k.f('M-15 60L-13 -4C-24 -10 -25 -30 -14 -34C-12 -46 0 -46 2 -36C8 -46 20 -42 19 -30C28 -26 26 -8 14 -3L16 60Z', ['#ff9a4a', '#c8582a', -40, 60], 2.6); k.d('M-15 -4C-24 -10 -25 -30 -14 -34C-12 -46 0 -46 2 -36C8 -46 20 -42 19 -30C28 -26 26 -8 14 -3C6 2 -6 2 -15 -4Z', '#5a3436'); k.d(E(1, -14, 8, 6), '#ffc8b0'); });
const pane = (k, x, y, rot, d, a, py, w, h) => k.at(x, y, rot, 1, () => { k.f(d, GOLD(-h, 0)); k.at(0, -h / 2, 0, w, () => { k.f(E(0, 0, 38, h * .4), ['#d6f6ff', '#7fb8dc', -h * .4, h * .4], 2.4); if (k.pass) { const g = k.g; g.save(); g.clip(root.ArtKit.P(E(0, 0, 37, h * .4 - 1))); paw(k, a, py); g.restore(); } k.d('M-28 -26L-6 -54L4 -50L-26 -8Z', '#ffffff', .6); }); });
S['right-mirror'] = [{ dx: .1, dy: -.52, box: [190, 270, 95, 256], clear: .5, r: .4, draw(k) {
  shade(k, 0, 70); k.at(0, 0, .035, 1, () => {
    k.f('M-66 0V-150C-66 -196 -34 -216 0 -216C34 -216 66 -196 66 -150V0Z', GOLD(-216, 0)); for (const x of [-52, 52]) k.f(E(x, -204, 10), '#ffe9a8', 2.4); k.f('M-20 -212C-20 -240 20 -240 20 -212Z', GOLD(-236, -212));
    k.f('M-52 -12V-148C-52 -184 -28 -200 0 -200C28 -200 52 -184 52 -148V-12Z', ['#b98a62', '#80553c', -200, -12], 2.4); k.l('M-18 -196V-14M18 -196V-14', '#5f3a2c', 3.4); k.l('M-50 -58H50', '#5f3a2c', 7); k.l('M-50 -59H50', '#d9ac7c', 3);
    k.l('M-40 -118Q0 -178 40 -118', '#eef6fa', 3.4); for (const x of [-40, 40]) k.f(E(x, -118, 6), '#eef6fa', 2); k.f('M-8 -158H8V-142H-8Z', GOLD(-158, -142), 2);
    k.at(0, -92, -.1, 1, () => { k.f(R(-27, -19, 54, 38), '#fff3d7', 2.4); k.d('M0 13C-20 -2 -12 -15 0 -7C12 -15 20 -2 0 13Z', '#ff7a6a'); }); k.at(-38, -28, .6, 1, () => k.d(R(-15, -5, 30, 10), '#efe0b8')); });
} }, { dx: -9.45, dy: 1.45, box: [310, 250, 155, 236], clear: .8, r: .4, draw(k) {
  shade(k, 0, 130); k.f(R(-140, -20, 280, 20), WOOD(-20, 0)); k.d(R(-136, -17, 272, 4), '#efb87a');
  pane(k, -84, -16, -.05, 'M-48 0C-60 -40 -58 -170 0 -186C58 -170 60 -40 48 0Z', -.5, 4, 1, 186);
  pane(k, 4, -16, .03, 'M-42 0C-56 -30 -36 -60 -46 -96C-52 -140 -30 -204 2 -204C36 -204 50 -150 44 -108C36 -66 58 -30 42 0Z', .05, 26, .92, 204);
  pane(k, 88, -16, .07, 'M-42 0C-54 -40 -52 -146 0 -160C52 -146 54 -40 42 0Z', .55, 46, .9, 160);
  for (const x of [-84, 4, 88]) k.at(x + 14, -14, .15, 1, () => k.f('M-13 -9H8L15 0L8 9H-13Z', '#fff3d7', 2));
} }];

// The Glass Moor. The snail's figure of eight, one half of it done, and the cup for it: one skate, with a shell.
const eight = (y, s) => { let d = ''; for (let i = 0; i < 9; i++) { const f = u => { const a = -Math.PI / 2 * s + u * TAU; return `${n1(Math.cos(a) * 92)} ${n1(y + wave(a) * 98)}`; }; d += `M${f(i / 9 + .03)}Q${f(i / 9 + .056)} ${f(i / 9 + .082)}`; } return d; };
S['snail-skate'] = [{ dx: -1.95, dy: -.55, box: [250, 470, 125, 10], clear: 0, r: 0, edge: 5, draw(k) {
  const loop = 'M12 214C-30 214 -96 172 -96 112C-96 50 -50 16 0 16C50 16 96 50 96 112C96 172 40 206 -14 222';
  k.l(loop, '#4f8fc4', 25); k.l(loop, '#f2ffff', 17); k.l(loop, '#a4f0d0', 7); k.l(eight(322, 1), '#3f7fb8', 13); k.l(eight(322, 1), '#ffffff', 7);
  for (const [x, y] of [[-96, 96], [44, 26], [88, 150], [-52, 34]]) k.d(`M${x} ${y - 17}L${x + 4} ${y - 4}L${x + 17} ${y}L${x + 4} ${y + 4}L${x} ${y + 17}L${x - 4} ${y + 4}L${x - 17} ${y}L${x - 4} ${y - 4}Z`, '#ffffff');
} }, { dx: -9.5, dy: 3.4, box: [250, 280, 125, 264], clear: .7, r: .4, draw(k) {
  shade(k, 0, 84); k.f('M-80 0L-72 -26H72L80 0Z', ['#8a5a8a', '#4a3060', -26, 0]); k.f('M-60 -26L-52 -72H52L60 -26Z', ['#a46ca0', '#5f3c74', -72, -26]); k.f(R(-22, -58, 44, 20), GOLD(-58, -38), 2);
  // blade, boot and the shell it is worn on
  k.f('M-74 -72C-86 -72 -90 -84 -84 -92L-74 -86C-70 -84 -66 -84 -60 -84H78V-70Z', ['#f4fcff', '#8fa8c0', -92, -70]); for (const x of [-40, 46]) k.f(R(x - 6, -104, 12, 22), '#a8bccc', 2);
  k.f('M-72 -102C-80 -130 -56 -140 -34 -146C-20 -150 -14 -160 -14 -178H62C60 -150 72 -130 66 -102Z', GOLD(-178, -102)); k.d('M-60 -112C-62 -126 -44 -132 -28 -136C-18 -138 -12 -142 -8 -148L-4 -138C-18 -126 -44 -126 -52 -110Z', '#fff6d0', .8); k.l('M-20 -150L4 -138M-14 -164L12 -152', '#a83a5a', 7);
  k.f('M-24 -192C-24 -200 72 -200 72 -192V-172H-24Z', ['#ffffff', '#cfe0f0', -198, -172]);
  k.f(E(28, -212, 46), ['#ff9ad0', '#a84a9c', -258, -166]); k.l('M28 -178C2 -178 -4 -206 8 -224C24 -242 54 -232 56 -210C56 -194 36 -188 28 -200C24 -208 34 -216 40 -210', '#fff0fa', 7);
} }];

// The Root Archive. A den, made of books: shelves K to M, a counterpane for a door, and the torch still on.
const stack = (k, x, w, list) => { let y = 0; list.forEach(([h, c, o], i) => { k.f(R(x - w / 2 + o, y - h, w, h), [lt(c, .16), dk(c, .24), y - h, y], 2.4); k.d(R(x - w / 2 + o + 8, y - h, 5, h), lt(c, .55)); k.d(R(x - w / 2 + o + w - 13, y - h, 5, h), lt(c, .55)); y -= h; }); };
S['book-den'] = [{ dx: -3, dy: 2.92, box: [310, 220, 155, 204], clear: 0, r: .5, draw(k) {
  shade(k, 0, 92); k.f('M-84 -96L0 -170L84 -96V-60H-84Z', '#3a2440'); k.f('M-62 0V-110H62V0Z', ['#ffd27a', '#e8843a', -110, 0]); k.light(0, -70, 84, '#ffe9a8', .8);
  k.f('M-60 -112H60V-92C36 -84 34 -50 40 0H16C14 -40 4 -78 -60 -88Z', ['#5fc0b0', '#2f7a80', -112, 0], 2.4); for (const [x, y, c] of [[24, -26, '#ffd98a'], [20, -58, '#ff9a8a'], [30, -86, '#fff3d7'], [-8, -92, '#ffd98a'], [-38, -100, '#ff9a8a']]) k.d(R(x - 7, y - 7, 14, 14), c);
  stack(k, -70, 52, [[24, '#b8604e', 0], [20, '#d8a458', 4], [26, '#46709a', -3], [18, '#7f9458', 3], [22, '#8a4a66', -1]]); stack(k, 70, 52, [[20, '#4f8878', 0], [26, '#75609c', -4], [18, '#d8a458', 2], [24, '#b8604e', -2], [22, '#46709a', 3]]);
  // the roof: the biggest book of all, face down
  k.f('M0 -176L-132 -94L-124 -82L0 -156L124 -82L132 -94Z', ['#fffaf0', '#d8c49c', -176, -82]); k.f('M0 -196C-8 -196 -14 -192 -22 -186L-148 -106L-134 -92L0 -174L134 -92L148 -106L22 -186C14 -192 8 -196 0 -196Z', ['#ff7a6a', '#a8304c', -196, -92]);
  k.l('M-126 -106L-20 -174M126 -106L20 -174', '#ffd98a', 4); k.f('M-9 -194H9V-168H-9Z', GOLD(-194, -168), 2); k.f('M92 -128L108 -118V-74L99 -82L90 -74Z', '#ffd35a', 2.4);
} }];

// The Buried High Street. Washing day, a hundred years ago. It is still wet, and something has been at the jumper.
const peg = (k, x, y) => k.f(R(x - 4, y - 9, 8, 21), '#ffd98a', 2);
S['back-garden'] = [{ dx: 2.75, dy: -5.55, box: [350, 290, 175, 268], clear: 1.05, r: .4, draw(k) {
  shade(k, -140, 22); shade(k, 140, 22); for (const s of [-1, 1]) { k.f(R(s * 142 - 8, -230, 16, 230), WOOD(-230, 0)); k.f(R(s * 142 - 26, -236, 52, 14), WOOD(-236, -222)); }
  k.l('M-142 -226Q0 -196 142 -226', '#fff3d7', 5, 1);
  // long johns
  k.f('M-62 -210C-40 -204 -18 -202 4 -204L10 -118L2 -34L-26 -32L-28 -112L-38 -34L-66 -38L-66 -122Z', ['#ff6a5a', '#b82a44', -210, -32]); k.f('M-62 -210L-92 -160L-76 -146L-60 -164ZM4 -204L36 -156L20 -142L6 -160Z', ['#ff6a5a', '#c43248', -210, -142]); k.l('M-28 -202V-122', '#8a1c38', 3); for (const y of [-190, -168, -146]) k.d(E(-22, y, 4), '#fff3d7'); k.d('M-64 -48L-39 -44L-38 -34L-66 -38ZM-27 -44L3 -46L2 -34L-26 -32Z', '#ffc0a8'); k.d(R(-52, -128, 18, 16), '#ffd98a');
  // the jumper, mostly
  k.f('M50 -210L110 -218L132 -160L116 -152L108 -176L110 -136C102 -140 100 -128 92 -132C86 -120 78 -132 70 -124C66 -134 58 -126 54 -130L54 -172L46 -148L30 -154Z', ['#7fdcb0', '#2f8f7a', -218, -124]); k.d('M53 -190L108 -196V-184L54 -178ZM54 -160L109 -166V-154L54 -148Z', '#fff3d7'); for (const [x, y, q] of [[74, -170, 10], [96, -150, 8]]) { k.d(E(x, y, q), '#26304c'); }
  // socks that were never a pair
  k.f('M-122 -216L-102 -212L-104 -168C-104 -154 -126 -150 -132 -160L-122 -172Z', ['#ffe08a', '#d8923a', -216, -154]); k.d('M-121 -200L-103 -197V-188L-121 -191Z', '#a83a5a');
  for (const [x, y] of [[-112, -216], [-54, -208], [-4, -204], [58, -211], [102, -219]]) peg(k, x, y);
}, live(g, t) { g.fillStyle = '#bfeaff'; for (const [x, y, o] of [[-52, -30, 0], [-12, -28, .45], [84, -122, .7]]) { const u = (t * .55 + o) % 1; g.globalAlpha = 1 - u * u * u; g.beginPath(); g.ellipse(x, y + u * u * (-y - 4), 4, 7, 0, 0, TAU); g.fill(); } g.globalAlpha = 1; } }];

// The Hundred-Year Table. A hundred years of plates, and on the very top the one clean cup.
S['washing-up'] = [{ dx: 3.1, dy: -2.1, box: [230, 340, 115, 322], clear: 0, r: .5, draw(k, rnd) {
  shade(k, 6, 70); const rows = [[0, 66], [8, 62], [-4, 70], [6, 58], [-8, 66], [-16, 60], [-4, 68], [8, 56], [2, 64], [-10, 58], [-18, 50], [-10, 56]]; let y = -8;
  rows.forEach(([x, w], i) => { const c = ['#f2ead8', '#cfe0ee', '#f0d0c8'][i % 3], h = 17, rim = ['#4f86b8', '#b85a6a', '#d8a04a'][i % 3]; k.at(x + 4, y, (i % 3 - 1) * .035, 1, () => { k.f(`M${-w} -8C${-w} 2 ${n1(-w * .5)} 9 0 9C${n1(w * .5)} 9 ${w} 2 ${w} -8C${w} -15 ${-w} -15 ${-w} -8Z`, [c, dk(c, .3), -14, 9], 2.6); k.l(`M${3 - w} -4C${n1(-w * .5)} 5 ${n1(w * .5)} 5 ${w - 3} -4`, rim, 3); if (i % 2) k.d(`M${n1(w * .2)} 0C${n1(w * .22)} 12 ${n1(w * .4)} 14 ${n1(w * .42)} -1Z`, '#8a5a34'); }); y -= h; if (i === 4 || i === 8) { k.l(`M${x - w - 10} ${y - 2}L${x + 20} ${y - 5}`, '#dfe8ee', 6, 1); y -= 4; } });
  // the clean one
  k.at(-6, y - 5, 0, 1, () => { k.f(E(0, 0, 40, 10), '#ffffff', 2.4); k.l('M24 -40C48 -44 46 -12 20 -14', '#ffffff', 8, 1); k.f('M-30 -52H30C30 -20 18 -4 0 -4C-18 -4 -30 -20 -30 -52Z', ['#ffffff', '#c9ecff', -52, -4]); k.f(E(0, -52, 30, 8), '#e6f7ff', 2.4); k.d('M-21 -42C-20 -26 -14 -14 -8 -11C-14 -24 -14 -34 -14 -42Z', '#8fd0f0'); for (const [x, q, r] of [[-44, -62, 17], [50, -70, 12]]) k.d(`M${x} ${q - r}L${x + r * .22} ${q - r * .22}L${x + r} ${q}L${x + r * .22} ${q + r * .22}L${x} ${q + r}L${x - r * .22} ${q + r * .22}L${x - r} ${q}L${x - r * .22} ${q - r * .22}Z`, '#fffbd0'); });
  for (const [x, v, q] of [[-66, -8, 18], [-44, -4, 15], [70, -8, 19], [48, -3, 14], [-58, -26, 11], [66, -28, 12]]) { k.f(E(x, v, q), ['#ffffff', '#bfe4f4', v - q, v + q], 2); k.d(E(x - q * .3, v - q * .35, q * .28), '#ffffff'); }
}, live(g, t) { g.strokeStyle = '#e6f8ff'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { const u = (t * .3 + i / 3) % 1; g.globalAlpha = .9 * (1 - u); g.beginPath(); g.arc(-62 + i * 62 + wave(t * 2 + i) * 8, -30 - u * 110, 6 + i * 2, 0, TAU); g.stroke(); } g.globalAlpha = 1; } }];

// The Night Auction. Lot nought, painted in oils. Nobody has ever made it an offer.
S['lot-nought'] = [{ dx: 1.32, dy: 1.92, box: [240, 270, 120, 254], clear: 0, r: .5, draw(k) {
  shade(k, 0, 74); for (const s of [-1, 1]) k.l(`M${s * 26} -200L${s * 66} -2`, '#8a5636', 11, 1);
  k.f(R(-92, -212, 184, 160), GOLD(-212, -52)); k.f(R(-78, -198, 156, 132), ['#c4822e', '#ffe08a', -198, -66], 2.4); k.f(R(-68, -188, 136, 112), ['#3f7a74', '#1c3c4c', -188, -76], 2.4); k.light(0, -140, 80, '#ffe9a8', .5);
  for (const [x, y] of [[-92, -212], [92, -212], [-92, -52], [92, -52]]) { k.f(E(x, y, 15), GOLD(y - 15, y + 15), 2.4); k.d(E(x - 3, y - 4, 5), '#fff6d0'); }
  k.f('M-38 -86V-138C-60 -150 -52 -180 -24 -180H24C52 -180 60 -150 38 -138V-86Z', ['#e8a04e', '#8f4c22', -180, -86]); k.f('M-28 -95V-141C-46 -150 -38 -170 -20 -170H20C38 -170 46 -150 28 -141V-95Z', ['#fff0c0', '#f4c878', -170, -95], 2); k.f('M-14 -146L14 -150L18 -126L-10 -122Z', ['#fff6a0', '#ffd23a', -150, -122], 2); k.d('M16 -128C22 -122 22 -112 18 -112C13 -112 13 -120 16 -128Z', '#ffd23a');
  k.f(R(-92, -64, 184, 16), WOOD(-64, -48)); k.f(E(0, -56, 17), '#fff3d7', 2.4); k.l(E(0, -56, 6, 8), '#a8304c', 4);
  k.l('M0 -212V-238C0 -246 10 -248 18 -246', '#d8a04a', 6, 1); k.f('M-30 -226C-30 -244 30 -248 34 -230Z', GOLD(-246, -226), 2.4);
} }];

// Hartsease. The snow fort, with the scarf up. It has never surrendered.
S['hart-fort'] = [{ dx: 1.55, dy: .92, box: [260, 300, 130, 284], clear: 0, r: .5, draw(k) {
  shade(k, 0, 92); const snow = (y0, y1) => ['#ffffff', '#a9c8ee', y0, y1];
  k.l('M-34 -150L-42 -272', '#8a5636', 9, 1); k.f('M-44 -268C-16 -286 10 -250 40 -264C62 -274 78 -262 88 -266L82 -218C64 -212 50 -226 30 -218C6 -208 -12 -236 -38 -222Z', ['#ff6a5a', '#b82a44', -276, -214]); k.d('M-14 -274C-4 -272 4 -266 12 -262L14 -215C6 -214 -2 -218 -10 -224ZM40 -264C48 -268 56 -269 64 -268L62 -220C54 -221 46 -222 38 -220Z', '#fff3d7'); k.f(E(-43, -274, 9), '#ffd35a', 2.4);
  k.f('M-82 0L-76 -138V-176C-76 -184 -46 -184 -46 -176V-154H-18V-176C-18 -184 14 -184 14 -176V-154H42V-176C42 -184 74 -184 74 -176V-138L82 0Z', snow(-180, 0)); k.d('M-70 -4L-64 -138H-46L-52 -4Z', '#ffffff', .8); k.l('M-76 -112H-34M22 -112H76M-78 -74H-44M40 -74H78M-80 -36H-46M44 -36H80M-52 -112V-74M56 -74V-36M-62 -74V-36M50 -146V-112', '#8fb0dc', 5);
  k.f('M-34 -98C-34 -132 34 -132 34 -98V0H-34Z', ['#4f74b4', '#26407c', -124, 0], 2.6); k.f('M-27 0V-90C-20 -106 20 -106 27 -90V0Z', WOOD(-104, 0), 2.4); k.l('M-9 -98V-3M9 -98V-3', '#6a3c28', 3.4); k.l('M-25 -70H25M-25 -28H25', '#d1304a', 7);
  for (const [x, y] of [[-98, -13], [-72, -11], [-85, -34], [74, -12], [100, -13], [87, -35]]) { k.f(E(x, y, 15), snow(y - 15, y + 15), 2.4); k.d(E(x - 4, y - 5, 5), '#ffffff'); }
} }];
})(typeof window === 'undefined' ? globalThis : window);

// A few things to press that looked like something else. play.js hands Art.prop the thing's name; these names get a picture of their own, and none has more pieces than the plain one it stands in for.
(function (root) {
'use strict';
const { ell: E } = root.ArtKit, wave = Math.sin, prop0 = root.Art.prop, GOLD = (a, b) => ['#ffd98a', '#a86a2a', a, b];
const NAMED = {
  // two leaves, not a little tree
  'One green shoot'(k) { k.f('M-24 0C-20 -13 20 -13 24 0Z', '#6a4028'); k.l('M0 -8C-3 -20 3 -26 0 -36', '#8fe05a', 6, 1); k.f('M0 -32C-20 -30 -28 -44 -27 -54C-10 -54 0 -46 0 -32ZM0 -34C18 -34 26 -48 24 -60C8 -58 -1 -48 0 -34Z', ['#d8ff8a', '#4fae4a', -60, -32]); k.light(0, -44, 48, '#d8ff8a', .5); },
  'A branch Left has dropped'(k) { k.l('M-38 -6C-14 -16 10 -6 38 -18', '#8a5a3c', 9, 1); k.l('M2 -11C8 -20 12 -24 20 -28', '#8a5a3c', 6, 1); k.f(E(24, -34, 9), ['#ffb04a', '#c8502a', -43, -25], 2); k.f(E(40, -24, 8), ['#ffb04a', '#c8502a', -32, -16], 2); },
  'A cake for a cottage, aged 300'(k, o) { k.f('M-30 0L-24 -30L-16 -30L-20 0ZM20 0L16 -30L24 -30L30 0Z', '#7a4a34'); k.f('M-46 -40H46L40 -27H-40Z', ['#fff6e2', '#d9bfd6', -40, -27]); k.f('M-32 -40V-72H32V-40Z', ['#e8a868', '#a85c3a', -72, -40], 2.4); k.f('M-35 -78H35V-64C28 -52 20 -66 12 -58C4 -50 -4 -66 -14 -58C-22 -52 -30 -62 -35 -62Z', '#fff3f0', 2.4); if (!o.used) k.l('M-24 -80V-90M-12 -80V-94M0 -80V-90M12 -80V-94M24 -80V-90', '#ff9ab8', 5); if (!o.used) k.d('M-28 -92L-24 -104L-20 -92ZM-16 -96L-12 -108L-8 -96ZM-4 -92L0 -104L4 -92ZM8 -96L12 -108L16 -96ZM20 -92L24 -104L28 -92Z', '#ffd24a'); },
  // the door is still standing up. The house has gone
  'A blue door, and no house'(k) { k.f('M-42 4L-34 -5V-96H34V-5L42 4Z', ['#fff3d7', '#a89a98', -96, 0]); k.d('M-25 -5V-87H25V-5Z', ['#5fa8f0', '#2f5fb4', -87, 0]); k.d('M-16 -78H16V-51H-16ZM-16 -40H16V-13H-16Z', '#234a94'); k.d(E(18, -46, 4.500), '#ffd35a'); },
  // unlit until somebody lights it
  'Dead street lamp'(k, o) { const on = o.used; if (on) k.light(0, -70, 80, '#ffb84a', .6); k.f('M-14 0L-6 -10L-4 -52L4 -52L6 -10L14 0Z', ['#5f7484', '#2a3a48', -52, 0]); k.f('M-15 -52L15 -52L19 -84L-19 -84Z', on ? ['#fff3b0', '#ffae3a', -84, -52] : ['#4a5a70', '#2a3448', -84, -52]); k.l('M0 -84L0 -52M-17 -68L17 -68', on ? '#8a4a1c' : '#8494a8', 2.600); k.f('M-24 -84L0 -104L24 -84Z', on ? ['#ffd06a', '#a85c24', -104, -84] : ['#7a8a9c', '#4a586a', -104, -84]); if (!on) k.l('M-12 -80L-2 -70L-8 -62', '#b8c8d8', 2.4); },
  // not loaves
  'The washing, a hundred years old'(k) { k.f('M-42 -46H42L34 -16H-34Z', ['#e0a060', '#93562f', -46, -16]); k.l('M-39 -36H39M-37 -26H37', '#7a4426', 2.600); k.f('M-38 -46C-44 -66 -22 -76 -10 -64L-4 -46Z', ['#ff8a7a', '#c43a50', -72, -46], 2.4); k.f('M-14 -46C-16 -72 14 -84 20 -62L18 -46Z', ['#fffaf0', '#cfd8ea', -78, -46], 2.4); k.f('M10 -46C10 -62 36 -72 42 -54L56 -30L46 -26L36 -46Z', ['#8fe0c0', '#2f8f7a', -68, -26], 2.4); for (const x of [-22, 22]) { k.f(E(x, -12, 14), '#6a3c24'); k.d(E(x, -12, 9), '#d99a5a'); k.l(`M${x - 9} -12h18M${x} -21v18`, '#6a3c24', 2.800); } k.l('M-40 -40L-56 -46', '#93562f', 5, 1); },
  'Lot 4. One kettle, crooked'(k, o) { k.f('M-34 0L-28 -30H28L34 0Z', ['#8a4a78', '#4a2850', -30, 0]); k.at(0, -30, o.used ? wave(o.t * 9) * .06 : .08, 1, () => { k.l('M-18 -44C-22 -76 22 -76 18 -44', '#4a3a4a', 6, 1); k.f('M22 -8C34 -12 38 -26 46 -38L54 -34C50 -16 44 0 26 4C-4 4 -28 0 -28 0C-40 -22 -26 -46 0 -46C16 -46 28 -36 30 -22Z', GOLD(-46, 0)); k.d('M-22 -12C-26 -26 -16 -38 -4 -40C-14 -32 -17 -22 -14 -10Z', '#fff6d0', .8); k.d(E(0, -48, 6), '#ff8a6a'); }); k.d(E(-20, -14, 8), '#fff3d7'); },
  'Lot 23. A chair, with somebody in it'(k, o) { const b = wave(o.t * 1.6) * 1.2; k.f('M-25 0L-24 -34L-20 -34L-22 -76C-14 -86 14 -86 22 -76L20 -34L24 -34L25 0H17L15 -18H-15L-17 0Z', ['#e88a6a', '#7a3440', -84, 0]); if (!o.used) { k.f(`M-20 -24C-24 -46 -14 ${-60 - b} 0 ${-60 - b}C14 ${-60 - b} 24 -46 20 -24Z`, ['#7fb4e0', '#3f66a0', -60, -24]); k.d('M-15 -44C-4 -37 6 -37 15 -44L15 -39C6 -32 -4 -32 -15 -39Z', '#fff3d7'); k.d('M10 -30L28 -26L25 -12L7 -16Z', '#fff3d7'); } }
};
root.Art.prop = (g, type, x, y, s, o) => { const f = o && o.name && Object.hasOwn(NAMED, o.name) && NAMED[o.name]; if (!f) return prop0(g, type, x, y, s, o); g.save(); g.translate(x, y); g.scale(s / 100, s / 100); g.fillStyle = 'rgba(8,20,26,.36)'; g.beginPath(); g.ellipse(0, 1, 38, 9, 0, 0, Math.PI * 2); g.fill(); root.ArtKit.draw(g, k => f(k, { t: 0, ...o })); g.restore(); };
root.ArtWild.NAMED = NAMED;
})(typeof window === 'undefined' ? globalThis : window);
// The odd sights in the eight hidden clearings of the western areas. Data only: see sights() in art-land.js for how they are placed.
(function (root) {
'use strict';
const { ell, INK, halo, disc } = root.ArtKit, S = (root.ArtWild = root.ArtWild || {}).SIGHTS = root.ArtWild.SIGHTS || {};
const shade = (k, x, y, rx, ry) => k.d(ell(x, y, rx, ry), 'rgba(6,16,24,.36)');
// A big piece stands in the solid wood at the side, where it shows from the whole clearing: its foot comes this far below the line it is sorted by, and the wood in front hides the rest.
const LOW = 84, low = q => ({ ...q, box: [q.box[0], q.box[1], q.box[2], q.box[3] - LOW], draw(k, r) { k.at(0, LOW, 0, 1, () => q.draw(k, r)); }, live: q.live && ((g, t) => { g.translate(0, LOW); q.live(g, t); }) });
// Two curls of steam for `live`: two strokes a frame.
const steam = (g, t, x, y, h = 26) => { g.lineWidth = 5; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,250,235,.6)'; for (let i = 0; i < 2; i++) { const a = Math.sin(t * 1.6 + i * 2) * 5, X = x + i * 16, Y = y - i * 8; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + 9 + a, Y - h * .35, X, Y - h * .6); g.quadraticCurveTo(X - 9 - a, Y - h * .85, X + a, Y - h * 1.2); g.stroke(); } };

// Seed Path. Derek's tea: a pot big enough for the whole family, in a cosy knitted to look like them.
S['dereks-tea'] = [low({ dx: -5.85, dy: -2.6, box: [310, 280, 160, 246], clear: 2.1, draw(k) {
  shade(k, 0, 0, 122, 20);
  k.f('M-92 -4L-84 -34L84 -34L92 -4C60 14 -60 14 -92 -4Z', ['#a8764e', '#5d3a30', -34, 10]); k.f(ell(0, -34, 86, 16), ['#e8bd86', '#c08a58', -50, -18]); k.l('M-52 -34C-30 -26 30 -26 52 -34M-88 -14L-70 -8M60 -6L82 -14', '#8a5a3c', 3.5);
  k.l('M-66 -132C-128 -140 -132 -66 -70 -64', '#fff0d2', 15, 1); k.f('M56 -72C92 -70 92 -112 118 -146L140 -138C132 -98 122 -44 58 -46Z', ['#fff7e2', '#d8bfa2', -146, -46]); k.d('M116 -138C104 -108 98 -80 74 -66C96 -74 106 -98 122 -138Z', '#ffffff', .8);
  k.f('M-46 -38C-92 -56 -92 -146 0 -150C92 -146 92 -56 46 -38Z', ['#fff7e2', '#d8bfa2', -150, -38]);
  k.f('M-79 -84C-86 -178 -34 -200 0 -202C34 -200 86 -178 79 -84L66 -70L53 -84L40 -70L27 -84L13 -70L0 -84L-13 -70L-27 -84L-40 -70L-53 -84L-66 -70Z', ['#b0508c', '#5c2650', -202, -72]);
  k.l('M-74 -112C-40 -100 40 -100 74 -112M-72 -140C-36 -128 36 -128 72 -140M-58 -168C-30 -158 30 -158 58 -168', '#e986b4', 7); k.l('M-46 -186C-66 -150 -64 -110 -58 -84M0 -200L0 -86M46 -186C66 -150 64 -110 58 -84', '#7c3568', 4);
  k.f('M-4 -198C-46 -204 -54 -232 -48 -240C-18 -240 -2 -222 -4 -198Z', ['#a6dc6a', '#3f8f4e', -240, -198]); k.f('M2 -198C0 -230 26 -242 54 -236C54 -214 34 -198 2 -198Z', ['#c0ea7a', '#4d9c50', -240, -198]);
  k.d('M-44 -50C-60 -58 -66 -66 -68 -72L-54 -72C-50 -62 -44 -56 -36 -50Z', '#ffffff', .8);
}, live(g, t) { steam(g, t, 126, -158, 34); } }),
// Four cups in a stack. Derek has licked the top one.
{ dx: -4.2, dy: -4.1, box: [130, 190, 62, 172], clear: .7, draw(k) {
  shade(k, 0, 0, 42, 10); const C = [['#fff0d2', '#e2a8a0'], ['#bfe6dc', '#5a9c98'], ['#ffd98a', '#d08a4a'], ['#fff0d2', '#c08ab0']];
  C.forEach((c, i) => k.at([0, 6, -5, 4][i], -i * 37, [0, .05, -.07, .12][i], 1, () => { k.f(ell(0, -4, 38, 8), [c[0], c[1], -12, 6]); k.l('M24 -28C46 -32 44 -10 22 -12', c[0], 6, 1); k.f('M-28 -38L28 -38C28 -18 18 -7 0 -6C-18 -7 -28 -18 -28 -38Z', [c[0], c[1], -38, -6]); k.d('M-20 -34L-12 -34C-12 -22 -8 -14 -4 -10C-14 -14 -20 -22 -20 -34Z', '#ffffff', .75); if (i === 3) { k.f(ell(0, -38, 28, 7), '#8a4a34', 2); k.l('M8 -38L30 -62M20 -50L18 -60M22 -53L34 -52', '#8c4470', 5, 1); } }));
} }];

// Flour Road. The mite school: an apple for the teacher, with a mite-shaped hole in one side and out the other.
S['mite-school'] = [low({ dx: -4.2, dy: 5, box: [330, 280, 160, 256], clear: 2.1, draw(k) {
  shade(k, 0, 0, 128, 20);
  k.l('M0 -186C-4 -206 4 -226 18 -238', '#7a4a34', 13, 1); k.f('M14 -208C26 -244 70 -248 96 -230C82 -200 44 -190 14 -208Z', ['#c8ee6a', '#4b9a44', -244, -196]); k.l('M20 -210C44 -218 64 -224 86 -228', '#e6ffa8', 3.5);
  k.f('M0 -186C-34 -216 -122 -204 -128 -118C-132 -48 -76 6 -34 2C-16 -2 16 -2 34 2C76 6 132 -48 128 -118C122 -204 34 -216 0 -186Z', ['#ff7a5a', '#a81f3c', -204, 4]);
  k.d('M-104 -128C-104 -166 -78 -186 -54 -184C-82 -168 -90 -146 -90 -116C-92 -108 -104 -112 -104 -128Z', '#ffd0b0', .85); k.d('M128 -118C132 -48 76 6 34 2C16 -2 -16 -2 -34 2C36 -10 104 -40 112 -150C122 -142 128 -130 128 -118Z', '#6f1434', .35); k.d('M-26 -188C-10 -176 10 -176 26 -188C12 -168 -12 -168 -26 -188Z', '#7a1c30', .8);
  // the hole: body, two ears of flour hat and six legs, and daylight at the other end
  k.f('M50 -96C48 -122 104 -126 104 -98C112 -92 112 -78 104 -74L110 -58L100 -60L94 -70L88 -56L80 -57L79 -69L72 -57L64 -58L62 -71L50 -61L42 -65L51 -77C43 -82 43 -92 50 -96Z', ['#3a0f24', '#7a2434', -120, -58], 4); k.d('M70 -98C70 -108 92 -108 92 -98C96 -94 94 -84 90 -83L72 -83C66 -86 66 -94 70 -98Z', '#e6f6a8');
  k.f('M-34 0L-34 -52C-34 -88 26 -88 26 -52L26 0Z', ['#ffe9bc', '#d8a86a', -80, 0]); k.f('M-24 0L-24 -50C-24 -76 16 -76 16 -50L16 0Z', ['#5aa7a0', '#28605e', -76, 0], 3); k.l('M-4 -68L-4 0', '#1f4c4c', 3); k.d(ell(8, -30, 4), '#ffe08a');
  k.f(ell(-76, -84, 20, 22), '#ffe9bc'); k.d(ell(-76, -84, 13, 15), '#ffd35e'); k.l('M-76 -100L-76 -68M-90 -84L-62 -84', '#a8703c', 4);
  k.f('M-34 -104L-38 -142L30 -142L26 -104Z', ['#c98a52', '#8a5636', -142, -104]); k.f('M-46 -140L-4 -168L38 -140Z', ['#ffe08a', '#d89a42', -168, -138]); k.d('M-24 -106L-24 -134L16 -134L16 -106Z', '#4a2a2c'); k.f('M-18 -110C-12 -116 -14 -130 -4 -131C6 -130 4 -116 10 -110Z', ['#fff0a0', '#d08a2a', -131, -110], 2.4); k.d(ell(-4, -108, 4), '#8a4a1c');
  k.f('M-46 2L-40 -8L32 -8L38 2Z', '#e8d2a4', 2.6);
} }),
// Running in straight lines: three chalk lanes and a finishing post. Lines only, so red ground still shows through.
{ dx: 2.35, dy: 4.55, box: [660, 140, 330, 8], r: 0, edge: 1, draw(k) {
  if (!k.pass) return; const c = 'rgba(255,252,236,.85)'; for (let i = 0; i < 3; i++) k.l(`M-300 ${12 + i * 54}C-120 ${8 + i * 54} 90 ${16 + i * 54} ${300 - i * 5} ${12 + i * 54}`, c, 7); k.l('M-300 10L-300 122M-278 12L-278 120', c, 7);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 6; j++) k.d(ell(-224 + j * 92 + i * 24, 30 + i * 54, 8, 5) + ell(-200 + j * 92 + i * 24, 45 + i * 54, 8, 5), c);
} },
// And stopping: the sack at the end of the lanes, with the last class still printed on it.
{ dx: 7.35, dy: 5.2, box: [170, 160, 86, 142], clear: .6, draw(k) {
  shade(k, 0, 0, 66, 13); k.f('M-62 0C-78 -40 -66 -104 -54 -116C-24 -126 30 -126 54 -116C70 -96 76 -40 62 0C30 10 -30 10 -62 0Z', ['#fff0cc', '#c89c66', -122, 6]); k.f('M-54 -116C-66 -132 -56 -138 -44 -128ZM54 -116C68 -130 58 -138 44 -128Z', '#e2bd84'); k.l('M-54 -106C-20 -116 24 -116 54 -106', '#a8763e', 4);
  for (const [x, y] of [[-30, -80], [26, -74], [-6, -30]]) { k.d(`M${x - 20} ${y}C${x - 20} ${y - 22} ${x + 20} ${y - 22} ${x + 20} ${y}C${x + 24} ${y + 14} ${x - 24} ${y + 14} ${x - 20} ${y}Z`, '#9c6c40'); k.l(`M${x - 16} ${y + 8}l-6 10M${x - 4} ${y + 10}l-2 10M${x + 6} ${y + 10}l3 10M${x + 17} ${y + 8}l6 9`, '#9c6c40', 5); k.d(`M${x - 13} ${y + 1}C${x - 12} ${y - 10} ${x + 12} ${y - 10} ${x + 13} ${y + 1}Z`, '#7a4e30', .7); }
} }];

// Millrace. Lost hats, please take only your own: one tree, and nobody's own.
const topper = (k, a, b, c) => { k.f('M-22 -6L-26 -46L26 -46L22 -6Z', [a, b, -46, -6]); k.d('M-23 -18L23 -18L22 -8L-22 -8Z', c); k.f(ell(0, -5, 38, 8), [a, b, -13, 3]); }, bowler = (k, a, b, c) => { k.f('M-25 -5C-28 -46 28 -46 25 -5Z', [a, b, -38, -4]); k.d('M-26 -16C-10 -11 10 -11 26 -16L25 -6L-25 -6Z', c); k.f('M-40 -10C-20 -2 20 -2 40 -10C36 6 -36 6 -40 -10Z', [a, b, -10, 4]); }, woolly = (k, a, b, c) => { k.f('M-27 -8C-30 -50 30 -50 27 -8Z', [a, b, -42, -8]); k.l('M-23 -26C-8 -20 8 -20 23 -26', c, 6); k.f('M-31 -14L31 -14L30 2L-30 2Z', c); k.f(ell(0, -44, 11), c); }, straw = (k, a, b, c) => { k.f('M-22 -8C-22 -36 22 -36 22 -8Z', [a, b, -32, -6]); k.d('M-22 -16L22 -16L22 -7L-22 -7Z', c); k.f(ell(0, -4, 46, 9), [a, b, -13, 5]); };
S['small-hat'] = [low({ dx: -3, dy: 4.9, box: [290, 356, 146, 332], clear: 1.9, draw(k) {
  shade(k, 0, 0, 62, 14); k.l('M0 -8L-34 2M0 -8L34 2M0 -10L4 6', '#8a5636', 11, 1); k.l('M0 -8L0 -262', '#a86c42', 13, 1); k.l('M0 -66C-46 -66 -70 -78 -78 -100M0 -84C46 -84 72 -92 80 -116M0 -150C-44 -150 -66 -164 -74 -186M0 -172C40 -172 62 -182 70 -204', '#a86c42', 10, 1);
  k.at(-78, -92, -.16, 1.12, () => topper(k, '#5b4f86', '#2c2850', '#ff8a7a')); k.at(82, -106, .14, 1.12, () => straw(k, '#ffe79a', '#d59a45', '#e0506a')); k.at(-74, -178, -.1, 1.1, () => woolly(k, '#ff8a6a', '#c23c52', '#fff0d2')); k.at(72, -196, .16, 1.12, () => bowler(k, '#7fb0a6', '#2f6468', '#ffd07a'));
  k.at(0, -240, 0, 1.1, () => { k.f('M-24 -4L-28 -26C-52 -40 -34 -66 -16 -58C-8 -74 14 -74 20 -58C44 -64 50 -36 28 -26L24 -4Z', ['#ffffff', '#c9d2dc', -70, -4]); k.l('M-12 -26L-10 -10M2 -28L2 -10M16 -26L14 -10', '#aab6c4', 3); k.f('M-27 -10L27 -10L26 2L-26 2Z', '#eef2f4'); });
  k.at(0, -118, .04, .95, () => { k.f('M-30 0C-34 -30 -8 -44 14 -70C16 -40 34 -28 30 0Z', ['#9ccf6a', '#3d7f4c', -66, 0]); k.f(ell(15, -70, 8), '#ffe08a'); k.f('M-35 -10L35 -10L33 3L-33 3Z', '#d8f0b0'); });
  k.f('M-26 -22L30 -26L32 -48L-28 -44Z', '#fff3d7'); k.l('M-18 -36L22 -39M-16 -29L8 -31', '#8a7a68', 3.5);
} }),
// Two more, still arriving.
{ dx: 3.1, dy: 2.2, box: [120, 90, 60, 64], r: 0, draw(k) { k.d('M-46 2C-46 -10 46 -10 46 2C40 14 -40 14 -46 2Z', '#ffffff', .4); k.at(0, 0, -.12, .9, () => topper(k, '#e87a5a', '#8f2f42', '#ffe9b0')); } },
{ dx: 3.95, dy: 6.2, box: [120, 90, 60, 64], r: 0, draw(k) { k.d('M-46 2C-46 -10 46 -10 46 2C40 14 -40 14 -46 2Z', '#ffffff', .4); k.at(0, 0, .14, .9, () => straw(k, '#fff0b8', '#dba24e', '#4a9aa8')); } }];

// Nettlecombe. The hopscotch cup: first place well worn, second and third never needed.
S['hopscotch-cup'] = [low({ dx: -5.5, dy: -3.6, box: [310, 330, 155, 308], clear: 2.1, draw(k) {
  shade(k, 0, 0, 138, 18);
  k.f('M-134 0L-134 -36L-42 -36L-42 0Z', ['#b9a7c4', '#6d5c84', -36, 0]); k.f('M42 0L42 -26L134 -26L134 0Z', ['#b9a7c4', '#6d5c84', -26, 0]); k.d('M-132 -36L-44 -36L-50 -28L-126 -28ZM44 -26L132 -26L126 -19L50 -19Z', '#d8cade'); k.l('M-130 -34L-108 -6M-134 -14C-118 -14 -108 -22 -106 -34M-124 -34C-122 -22 -128 -20 -134 -22M132 -24L112 -2M108 -24C110 -14 122 -8 134 -8', '#fff8ff', 2.2);
  k.f('M-50 2L-50 -66L50 -66L50 2Z', ['#ff9a6a', '#b0405a', -66, 2]); k.f('M-56 -62L-50 -74L50 -74L56 -62Z', '#ffd0a0'); k.d(ell(0, -30, 17), '#ffe9b0'); k.d(ell(0, -30, 7), '#a83c50'); k.d(ell(-98, -16, 4) + ell(-82, -16, 4) + ell(76, -10, 3.6) + ell(88, -10, 3.6) + ell(100, -10, 3.6), '#57486c');
  k.l('M-50 -236C-112 -250 -106 -160 -34 -166M50 -236C112 -250 106 -160 34 -166', '#ffc94e', 13, 1);
  k.f('M-34 -74L-28 -90C-12 -98 -10 -110 -9 -130L9 -130C10 -110 12 -98 28 -90L34 -74Z', ['#ffe07a', '#b8691f', -130, -74]); k.f(ell(0, -126, 15, 8), '#ffd24a');
  k.f('M-62 -262L62 -262C64 -190 44 -136 0 -130C-44 -136 -64 -190 -62 -262Z', ['#ffe98a', '#d2852a', -262, -130]); k.d('M-46 -250L-26 -250C-28 -200 -20 -166 -6 -146C-32 -158 -46 -198 -46 -250Z', '#fffbe0', .9); k.d('M62 -262C64 -190 44 -136 0 -130C32 -148 44 -200 42 -262Z', '#a8541c', .35); k.f(ell(0, -262, 64, 12), ['#fff2b0', '#c8842e', -274, -250]); k.d(ell(0, -260, 50, 7), '#7a431c');
  // one foot down, one foot up
  k.d('M-2 -182C-14 -186 -14 -212 0 -214C14 -212 16 -188 6 -180C14 -172 8 -160 -4 -164Z', '#a85a1c'); k.d(ell(-14, -218, 4) + ell(-5, -223, 4) + ell(5, -223, 4) + ell(14, -218, 4), '#a85a1c');
  k.f('M34 -168L52 -190L70 -178L62 -104L50 -118L36 -108Z', ['#6fb6e0', '#2f5a9c', -190, -104]); k.f(ell(50, -176, 17), '#ffffff'); k.d(ell(50, -176, 10), '#5a9ad4');
} }),
// Chalk on the boards, with a pip for each hop. Lines only.
{ dx: 1.55, dy: -4.5, box: [640, 300, 320, 14], r: 0, edge: 1, draw(k) {
  if (!k.pass) return; const c = 'rgba(255,252,240,.8)', q = [[-245, 138], [-145, 46], [-145, 230], [-45, 138], [55, 46], [55, 230], [155, 138], [255, 46], [255, 230]];
  q.forEach(([x, y], i) => { k.l(`M${x - 37} ${y - 33}L${x + 38} ${y - 36}L${x + 36} ${y + 33}L${x - 39} ${y + 35}Z`, c, 5); let d = ''; for (let n = 0; n <= i; n++) d += ell(x - 20 + n % 3 * 20, y - 16 + Math.floor(n / 3) * 16, 4.6); k.d(d, c); });
} }];

// Ferry Queue. What the second queue was for: please take a ticket. A full roll.
S['queue-tickets'] = [low({ dx: -1.2, dy: 4.8, box: [300, 330, 150, 300], clear: 1.9, draw(k) {
  shade(k, 0, 0, 74, 15); k.f('M-52 4L-40 -14L-14 -20L-12 -110L12 -110L14 -20L40 -14L52 4Z', ['#8fa6ac', '#3f5a68', -110, 4]);
  k.f('M-92 -188C-96 -262 -36 -290 8 -286C70 -282 98 -236 94 -178L118 -138L98 -116L-70 -104C-88 -124 -92 -156 -92 -188Z', ['#ff7a62', '#a8283e', -286, -104]); k.d('M-78 -190C-80 -244 -36 -274 4 -272C-34 -258 -58 -232 -62 -184C-62 -172 -78 -172 -78 -190Z', '#ffc8a8', .85); k.d('M118 -138L98 -116L-70 -104C-76 -110 -80 -118 -84 -128C-30 -120 60 -128 110 -150Z', '#6f1830', .4);
  k.f(ell(2, -194, 60), '#6f1c30'); k.f(ell(2, -194, 53), ['#fffaf0', '#e6cfa4', -248, -140]); k.l('M2 -236A42 42 0 1 1 -40 -194A36 36 0 0 1 2 -228A32 32 0 1 1 -28 -194A24 24 0 0 1 4 -216', '#cfae7a', 3.5); k.f(ell(2, -194, 14), '#8a5a4a');
  k.f('M94 -148C128 -142 136 -116 130 -84L132 -56L118 -66L106 -54L100 -84C104 -106 98 -122 80 -128Z', ['#fffaf0', '#e8d2a4', -148, -54]); k.l('M102 -100L132 -98', '#b08a58', 3); k.l('M108 -84L124 -83M108 -75L120 -74', '#c0506a', 4);
  k.f('M-46 -62L46 -66L48 -100L-48 -96Z', '#fff3d7'); k.l('M-34 -82L-6 -83M4 -83L16 -84M-32 -74L6 -75', '#8a7a68', 3.5); k.f('M22 -90L42 -80L23 -71Z', '#e0506a', 2);
  k.l('M-84 -236L-128 -286M-90 -206L-138 -226M-72 -256L-90 -298M-96 -214C-108 -222 -104 -240 -90 -238M-112 -219C-126 -238 -114 -262 -100 -252M-100 -252C-94 -268 -84 -270 -78 -264', 'rgba(240,250,246,.75)', 2.6);
} }),
// Rope and posts, so the queue goes round properly. Nothing is behind them.
{ dx: 5.6, dy: -1.95, box: [240, 130, 120, 108], clear: .6, draw(k) {
  shade(k, -82, 0, 26, 7); shade(k, 0, 0, 26, 7); shade(k, 82, 0, 26, 7); for (const x of [-82, 0, 82]) { k.f(ell(x, -2, 21, 7), ['#ffe08a', '#b07028', -9, 5]); k.l(`M${x} -4L${x} -72`, '#ffd062', 7, 1); k.f(ell(x, -80, 10), ['#fff2b0', '#d08a2e', -90, -70]); } k.l('M-82 -64C-62 -26 -20 -26 0 -64C20 -26 62 -26 82 -64', '#c8345a', 10, 1); k.l('M-72 -54C-56 -30 -26 -30 -10 -52M10 -54C26 -30 56 -30 72 -52', '#ff8a9c', 3);
} }];

// Eel Locks. The warm baths: the best towel in the building. NOT for eels.
S['warm-towel'] = [low({ dx: -3.1, dy: 3.4, box: [360, 280, 180, 256], clear: 1.7, draw(k) {
  shade(k, 0, 0, 150, 14); const p = '#e8a45a'; k.l('M-140 0L-140 -186C-140 -204 -130 -212 -114 -212L114 -212C130 -212 140 -204 140 -186L140 0', p, 14, 1); k.l('M-140 -40L140 -40M-140 -92L140 -92M-140 -150L140 -150', p, 9, 1); k.l('M-144 -14L-144 -184C-144 -200 -134 -215 -116 -215L112 -215', '#ffe0a8', 3.5);
  for (const x of [-140, 140]) { k.f(ell(x, -2, 17, 7), '#a8643a'); k.f(ell(x, -120, 11), '#c98246'); }
  k.f('M-104 -222C-60 -232 70 -232 104 -220C112 -160 96 -100 106 -28C90 -20 82 -30 66 -24C40 -16 20 -28 -6 -22C-34 -16 -60 -28 -98 -20C-108 -90 -94 -160 -104 -222Z', ['#fffaf0', '#e2cdb8', -226, -20]); k.d('M-104 -222C-60 -232 70 -232 104 -220C106 -208 106 -200 106 -192C60 -202 -60 -202 -102 -194Z', '#ffffff');
  for (const [y, h] of [[-184, 22], [-62, 18]]) k.d(`M-101 ${y}C-50 ${y - 9} 50 ${y - 9} 103 ${y}L102 ${y + h}C50 ${y + h - 9} -50 ${y + h - 9} -99 ${y + h}Z`, '#ff7a6a'); k.l('M-99 -154C-50 -163 50 -163 101 -154M-100 -36C-60 -44 60 -44 102 -36', '#ffb8a0', 5); k.l('M-52 -214C-46 -160 -58 -90 -52 -30M46 -212C54 -150 42 -90 50 -30', '#c9a898', 3.5);
  // no eels: a small blue one in a red ring
  k.f(ell(0, -112, 34), '#fff3d7'); k.l('M-15 -98C-19 -114 2 -100 2 -114C2 -128 12 -132 18 -126', '#2f86a8', 9); k.l('M0 -143A31 31 0 1 1 -1 -143M-22 -134L22 -90', '#d83a4e', 7);
  k.l('M-94 -20L-94 -8M-76 -22L-76 -10M-56 -24L-56 -11M-34 -20L-34 -8M-12 -22L-12 -10M10 -23L10 -10M32 -22L32 -10M54 -22L54 -10M76 -26L76 -13M96 -25L96 -12', '#fff3dc', 5);
}, live(g, t) { steam(g, t, -128, -224, 28); steam(g, t + 2, 116, -224, 28); } }),
// The duck has not been told about the eels.
{ dx: 4.6, dy: 3.9, box: [150, 130, 74, 108], r: 0, draw(k) {
  k.d(ell(0, 0, 62, 13), 'rgba(10,50,70,.45)'); k.f('M-58 -34C-46 -26 -36 -38 -8 -40C30 -44 54 -26 46 -8C38 6 -34 8 -46 -8C-54 -16 -58 -26 -58 -34Z', ['#ffe25e', '#e8962e', -44, 4]); k.f('M36 -66L66 -60C66 -50 52 -46 36 -48Z', ['#ff9a4a', '#d0502e', -66, -46]); k.f(ell(22, -62, 27), ['#fff08a', '#ffc23e', -89, -35]); k.d(ell(31, -68, 5, 7), INK); k.d(ell(32.5, -71, 2), '#ffffff'); k.f('M-28 -22C-18 -36 10 -34 14 -20C6 -8 -20 -8 -28 -22Z', '#ffd048', 3); k.f('M-4 -84C0 -106 44 -108 46 -84C34 -78 8 -78 -4 -84Z', ['#ff9ab0', '#c84a72', -102, -80]); k.d(ell(10, -92, 4) + ell(24, -96, 4) + ell(36, -90, 4), '#fff3d7');
} }];

// Bell Barge. The understudy's own theatre: curtain up, scenery painted, waiting on somebody being poorly.
S['understudy'] = [{ dx: 2.15, dy: .4, box: [330, 360, 165, 262], clear: 1.35, draw(k) {
  k.d('M-150 70L150 70L156 90L-150 90Z', 'rgba(6,16,24,.4)');
  k.f('M-146 0L146 0L152 84L-152 84Z', ['#8a5a4a', '#4a2c34', 0, 84]); k.l('M-104 4L-108 82M-54 4L-56 82M0 4L0 82M54 4L56 82M104 4L108 82', '#3a2230', 3.5); k.f('M-46 84L-42 52L42 52L46 84Z', ['#d9a066', '#9a6440', 52, 84]); k.l('M-44 68L44 68', '#7a4a34', 4);
  k.f('M-128 -22L-128 -200L128 -200L128 -22Z', ['#7fd0e0', '#ffe0b0', -200, -60]); k.d(ell(50, -128, 24), '#fff6c8'); k.d('M-126 -78C-100 -98 -84 -62 -58 -80C-34 -98 -18 -62 8 -80C32 -98 50 -62 76 -80C100 -96 112 -70 126 -80L126 -24L-126 -24Z', '#3f9ab8'); k.d('M-126 -52C-100 -70 -84 -36 -58 -54C-34 -70 -18 -36 8 -54C32 -70 50 -36 76 -54C100 -68 112 -44 126 -54L126 -24L-126 -24Z', '#246a92'); k.l('M-60 -200L-60 -164M-16 -200L-16 -172', '#8a7a68', 2.6); k.f('M-84 -146C-88 -164 -66 -172 -58 -160C-46 -170 -28 -160 -34 -146Z', '#fffaf0', 2.6); k.f('M-2 -160C-4 -172 -14 -174 -20 -168C-32 -170 -34 -158 -28 -154Z', '#fffaf0', 2.6);
  k.f('M-150 0L150 0L138 -30L-138 -30Z', ['#e8b47a', '#b87a4c', -30, 0]); k.l('M-90 -28L-98 -2M-30 -28L-32 -2M30 -28L32 -2M90 -28L98 -2', '#8f5a3a', 3);
  for (const s of [-1, 1]) k.at(0, 0, 0, s, () => { k.f('M144 -206L144 -14C126 -6 110 -16 96 -8C88 -50 102 -72 92 -92C62 -120 54 -170 52 -206Z', ['#e8485a', '#7a1a3a', -206, -8]); k.l('M126 -196C122 -140 128 -70 124 -16M106 -196C98 -150 112 -110 110 -18M82 -198C80 -160 92 -130 100 -104', '#a02648', 5); k.f('M88 -100L146 -88L146 -76L86 -86Z', '#ffd062', 2.6); }, 1);
  k.f('M-158 -196L-158 -232C-90 -250 90 -250 158 -232L158 -196C142 -170 120 -170 106 -196C90 -170 68 -170 53 -196C38 -170 16 -170 0 -196C-16 -170 -38 -170 -53 -196C-68 -170 -90 -170 -106 -196C-120 -170 -142 -170 -158 -196Z', ['#ff6a6a', '#a8264a', -246, -174]); k.l('M-152 -198C-140 -180 -120 -180 -106 -200C-90 -180 -68 -180 -53 -200C-38 -180 -16 -180 0 -200C16 -180 38 -180 53 -200C68 -180 90 -180 106 -200C120 -180 142 -180 152 -198', '#ffd062', 5);
  k.f(ell(0, -226, 27), ['#fff0a0', '#d08a2e', -253, -199]); k.d('M-13 -214C-7 -220 -10 -240 0 -241C10 -240 7 -220 13 -214Z', '#8a4a1c'); k.d(ell(0, -211, 4), '#8a4a1c');
  for (const x of [-112, -68, 68, 112]) k.f(`M${x - 13} 4C${x - 13} -14 ${x + 13} -14 ${x + 13} 4Z`, ['#fff6c0', '#ffb84a', -10, 4], 2.6);
} }];

// Long Picnic. Pass the parcel: the music stopped nine years ago and nobody liked to open it.
S['pass-the-parcel'] = [low({ dx: 2, dy: -.2, box: [320, 330, 160, 302], clear: 2.2, draw(k) {
  shade(k, 0, 0, 124, 18);
  k.f('M-112 0L-118 -164L112 -170L116 0C60 8 -60 8 -112 0Z', ['#6ac4e8', '#2c5fa8', -170, 4]); k.d('M112 -170L116 0C104 2 90 3 78 4L74 -168Z', '#1f3f80', .4);
  for (const [x, y] of [[-88, -138], [-50, -150], [-92, -70], [-56, -96], [-60, -28], [-92, -14], [48, -146], [54, -84], [92, -120], [92, -52], [56, -24]]) k.d(ell(x, y, 8), '#fff3c0', .9);
  // one corner undone, very politely, down through the layers
  k.f('M112 -170L38 -168C44 -136 70 -110 113 -104Z', '#ffd062', 3); k.f('M112 -170L58 -168C64 -146 84 -128 113 -124Z', '#ff8a7a', 3); k.f('M112 -170L78 -169C84 -156 96 -146 113 -144Z', '#a8dc7a', 3); k.f('M38 -168C44 -136 70 -110 113 -104C92 -84 34 -108 38 -168Z', ['#e6f6ff', '#9cc4e0', -168, -92], 3);
  k.f('M-16 4L-20 -168L14 -169L16 4Z', ['#ff7a8a', '#c02c58', -168, 4]); k.f('M-116 -70L-117 -100L114 -102L115 -72Z', ['#ff8a96', '#d03c62', -102, -70]);
  k.f('M-4 -170C-30 -262 -122 -244 -106 -196C-98 -170 -40 -164 -4 -170Z', ['#ff96a0', '#c02c58', -246, -166]); k.f('M0 -170C26 -262 118 -248 102 -198C94 -172 40 -164 0 -170Z', ['#ff96a0', '#c02c58', -246, -166]); k.d('M-22 -180C-44 -220 -84 -222 -86 -200C-84 -184 -50 -178 -22 -180ZM20 -180C42 -222 80 -224 82 -202C80 -186 48 -178 20 -180Z', '#8f1c48'); k.f(ell(-2, -176, 20, 17), ['#ffb0b4', '#d03c62', -193, -159]);
  // nine summers
  k.f('M-120 -164C-116 -186 -72 -190 -64 -168C-72 -150 -84 -166 -92 -146C-100 -132 -112 -150 -120 -164Z', ['#a8dc6a', '#4a8f4a', -188, -136], 3); k.f('M-122 2C-128 -34 -96 -40 -88 -18C-76 -30 -58 -16 -62 4C-80 12 -108 12 -122 2ZM74 6C76 -16 98 -20 104 -8C122 -14 128 2 122 6Z', ['#8fd05e', '#3f7f46', -38, 8], 3);
  for (const [x, y, s] of [[-84, -184, 1], [-56, -176, .7], [104, -14, .9]]) k.at(x, y, 0, s, () => { k.f('M-6 0L-5 -16L5 -16L6 0Z', '#fff3d7', 2.4); k.f('M-20 -12C-18 -36 18 -36 20 -12Z', ['#ffb25a', '#c8502e', -32, -12]); k.d(ell(-7, -20, 3.4) + ell(6, -24, 3), '#fff3d7'); });
} }),
// The music. A flower has come up through it.
{ dx: -5.75, dy: -3.05, box: [190, 210, 86, 190], clear: .8, draw(k) {
  shade(k, 0, 0, 52, 11); k.f('M-46 0L-42 -40L42 -40L46 0Z', ['#c0815a', '#6a3a34', -40, 0]); k.f(ell(0, -42, 40, 9), '#2c2440'); k.d(ell(0, -42, 12, 4), '#ff8a7a'); k.l('M44 -18L62 -18L62 -30', '#e0b05a', 5, 1); k.l('M-26 -44C-36 -70 -24 -82 -8 -88', '#e0b05a', 9, 1);
  k.f('M-22 -92C2 -92 22 -118 26 -150L88 -106C58 -98 22 -80 -12 -74Z', ['#ffe08a', '#b8702c', -150, -74]); k.at(57, -128, .62, 1, () => { k.f(ell(0, 0, 40, 18), ['#fff0b0', '#d0923e', -18, 18]); k.d(ell(0, 1, 28, 11), '#6a3a28'); });
  k.l('M54 -126C58 -148 52 -158 56 -168', '#5aa04e', 5, 1); for (const [x, y] of [[-11, 0], [11, 0], [0, -11], [0, 11]]) k.f(ell(56 + x, -170 + y, 9), '#fff6e8', 2.4); k.d(ell(56, -170, 7), '#ffb83e');
} }];
})(typeof window === 'undefined' ? globalThis : window);
// The way out of each area: one gate for each kind of land, and one of its own where the area has a look of its own.
// Art.prop(g, 'way-out', x, y, s, { theme, area, to, t, open }): feet at 0,0, s = 100 units. Each is drawn once and kept, so it costs one drawImage a frame. open: false hangs a rope across.
(function (root) {
'use strict';
const { INK, ell, canvas, draw, halo } = root.ArtKit, prop0 = root.Art.prop, CREAM = '#fff3d7', B = [270, 236, 135, 208], WOOD = (a, b) => ['#d9a066', '#7f4c30', a, b];
const ells = l => l.map(q => ell(...q)).join(''), both = (k, f) => { for (const s of [-1, 1]) k.at(0, 0, 0, s, () => f(s), 1); };
// Out: half width and height of the outside, then of the gap.
const arch = (X, Y, x, y) => `M${-X} 3L${-X} ${-Y * .5}C${-X} ${-Y * 1.17} ${X} ${-Y * 1.17} ${X} ${-Y * .5}L${X} 3L${x} 3L${x} ${-y * .5}C${x} ${-y * 1.17} ${-x} ${-y * 1.17} ${-x} ${-y * .5}L${-x} 3Z`;
const shade = (k, x, w = 24) => k.d(ell(x, 2, w, 7), 'rgba(6,16,24,.36)');
// Daylight coming through, and a worn step under it: a gap, and somewhere to go.
const through = (k, x = 41, y = 104, c = '255,240,184') => { k.d(`M${-x} 0L${-x} ${-y * .5}C${-x} ${-y * 1.17} ${x} ${-y * 1.17} ${x} ${-y * .5}L${x} 0Z`, [`rgba(${c},0)`, `rgba(${c},.5)`, -y, 0]); k.d(`M${-x} 0L${x} 0L${x + 16} 20C${x * .5} 26 ${-x * .5} 26 ${-x - 16} 20Z`, [`rgba(${c},.5)`, `rgba(${c},0)`, 0, 23]); };
const step = (k, a, b, w = 40) => { k.f(`M${-w} -4L${w} -4L${w + 6} 6C${w * .5} 9 ${-w * .5} 9 ${-w - 6} 6Z`, [a, b, -4, 8], 2.4); };
const lamp = (k, x, y, z = 1) => { k.light(x, y + 13, 46 * z, '#ffbc62', .75); k.at(x, y, 0, z, () => { k.l('M0 -7L0 0', '#5a3a2c', 3.4, 1); k.f('M-9 3L-6 -3L6 -3L9 3Z', '#7a4a34', 2); k.f('M-9 3L9 3L7 23L-7 23Z', ['#fff6c0', '#ffa53c', 3, 23], 2.2); k.l('M0 4L0 22', '#a85a24', 2); k.f('M-9 23L9 23L9 28L-9 28Z', '#7a4a34', 2); }); };
// Home: a paw on a board with a small chimney, still smoking. Anywhere else: whatever the place would put there.
const home = (k, y, z = 1) => k.at(0, y, 0, z, () => { k.f(ells([[21, -32, 4.5], [26, -39, 5.5], [22, -47, 6], [30, -53, 7.5], [39, -57, 5]]), ['#ffffff', '#d8dcea', -60, -28], 1.8); k.f('M14 -10L14 -26L26 -26L26 -6Z', ['#e08a6a', '#9a4a3c', -26, -8], 2.2); k.f('M-38 -8L0 -29L38 -8L33 -3L33 17L-33 17L-33 -3Z', ['#fff6dc', '#eac891', -29, 17], 2.4); k.l('M-38 -7L0 -28L38 -7', '#c8604a', 6); k.d(ell(0, 6, 9, 7) + ell(-10, -3, 3.6, 4.6) + ell(-3.6, -8, 3.6, 4.8) + ell(3.6, -8, 3.6, 4.8) + ell(10, -3, 3.6, 4.6), '#a8562c'); });
const top = (k, o, y, f, z) => o.home ? home(k, y, z) : f && k.at(0, y, 0, 1, f);

const GATE = {
  // A clipped hedge with a white wicket, both halves open.
  butterbank(k, o) {
    through(k); shade(k, -62, 34); shade(k, 62, 34); step(k, '#f0dcb0', '#c09a68');
    both(k, () => { for (const x of [84, 98, 112]) k.f(`M${x - 5} 4L${x - 5} -30L${x} -38L${x + 5} -30L${x + 5} 4Z`, ['#fffaf0', '#d8c8b0', -38, 4], 2); k.f('M74 -25L117 -25L117 -18L74 -18ZM74 -10L117 -10L117 -3L74 -3Z', '#fff3e0', 2); });
    const L = [[-60, -8, 21, 15], [60, -8, 21, 15], [-62, -32, 21], [62, -32, 21], [-61, -58, 21], [61, -58, 21], [-58, -84, 22], [58, -84, 22], [-43, -107, 22], [43, -107, 22], [-20, -121, 21], [20, -121, 21], [0, -125, 20]];
    k.f(ells(L), ['#5fae3f', '#2f7a3a', -140, 0]); k.d(ells(L.map(([x, y, r]) => [x - 3, y - 5, r * .74])), '#8fce4c', .75); k.d(ells(L.map(([x, y, r]) => [x - 6, y - 9, r * .38])), '#d9f070');
    for (const [x, y, c] of [[-66, -20, 0], [-54, -46, 1], [-68, -70, 2], [-46, -96, 0], [-28, -128, 1], [30, -112, 2], [52, -90, 0], [68, -64, 1], [56, -38, 2], [66, -12, 0], [-40, -122, 2], [46, -124, 1]]) { k.f(ells([[x - 4, y, 4], [x + 4, y, 4], [x, y - 4, 4], [x, y + 4, 4]]), ['#fff8e6', '#ffd84f', '#ff9ab0'][c], 1.6); k.d(ell(x, y, 2.4), '#f2963a'); }
    if (o.home) lamp(k, -30, -92, .8); top(k, o, -134, () => k.f(ell(0, 0, 13), '#ffd84f'));
  },
  // Two old trees that have leaned together, and the stile between them with its bar down.
  canopy(k, o) {
    through(k, 41, 106); shade(k, -58, 32); shade(k, 58, 32); step(k, '#c98f5c', '#7a4a34');
    both(k, () => { k.f('M40 3C48 -8 46 -30 47 -56C46 -84 30 -104 4 -114L10 -130C44 -124 66 -100 68 -62C68 -34 68 -12 80 3C68 8 50 8 40 3Z', ['#b08468', '#57384a', -130, 4]); k.l('M57 -6C54 -30 60 -52 56 -76', '#dcb08c', 3.4); k.f(ell(58, -44, 6.500), '#3a2436', 2); k.d(ell(58, -44, 3.600), '#ffcf6a');
      for (const [x, y, w] of [[74, -76, 32], [68, -98, 30], [56, -120, 27]]) k.f(`M${x - w} ${y + 12}C${x - w * .6} ${y - 5} ${x - 8} ${y - 14} ${x} ${y - 22}C${x + 10} ${y - 13} ${x + w * .7} ${y - 4} ${x + w} ${y + 11}C${x + w * .5} ${y + 6} ${x + w * .4} ${y + 17} ${x} ${y + 9}C${x - w * .4} ${y + 17} ${x - w * .5} ${y + 6} ${x - w} ${y + 12}Z`, ['#e0f0a0', '#3f8f5a', y - 22, y + 15], 2.4);
      k.f('M84 5L84 -34L93 -34L93 5Z', WOOD(-34, 5), 2); k.f('M46 -13L114 -17L114 -9L46 -5Z', ['#e8b87a', '#a86c40', -17, -5], 2); k.f('M104 5L104 -28L113 -28L113 5Z', WOOD(-28, 5), 2); });
    lamp(k, o.home ? -27 : 0, -96, .85); top(k, o, -132, () => k.f('M-34 -14L26 -14L40 -2L26 10L-34 10Z', ['#f0cc94', '#b07a48', -14, 10]));
  },
  // The last posts of a jetty, roped, with a float hung on them.
  reedwater(k, o) {
    through(k, 42, 100, '214,246,255'); shade(k, -54); shade(k, 54);
    for (let i = 0; i < 3; i++) k.f(`M${-46 - i * 4} ${-9 + i * 9}L${46 + i * 4} ${-9 + i * 9}L${49 + i * 4} ${-1 + i * 9}L${-49 - i * 4} ${-1 + i * 9}Z`, i % 2 ? '#d8a468' : '#c08a54', 2.2);
    both(k, s => { for (const [x, h, b] of [[76, 62, 6], [88, 86, 10], [100, 54, 15]]) { k.l(`M${x} 4Q${x} ${-h * .5} ${x + b} ${-h}`, '#5f9f6a', 4.500, 1); k.f(ell(x + b, -h - 4, 6, 13), ['#c98a4b', '#6a3a24', -h - 17, -h + 9], 2); } k.f('M66 4C70 -20 74 -32 84 -44C84 -26 82 -10 80 4Z', ['#f0d06a', '#5f9f6a', -44, 4], 2);
      k.f('M44 6L45 -122C45 -130 65 -130 65 -122L66 6Z', ['#e0b07a', '#6f4a3c', -128, 6]); k.f(ell(55, -124, 10.500, 4.500), '#f4d8a4', 2); k.l('M44 -76L66 -72M44 -69L66 -65M44 -62L66 -58', '#fff0cc', 4.600); k.d('M44 -16L66 -12L66 6L44 6Z', '#2f8a86', .6); });
    k.f('M-78 -112L78 -112L82 -98L-82 -98Z', ['#edbc80', '#a06a44', -112, -98]); k.l('M-60 -105L-20 -105M14 -105L62 -105', '#8a5636', 2.6);
    k.l('M-44 -98C-26 -84 26 -84 44 -98', '#fff0cc', 4, 1); if (!o.home) { k.f(ell(0, -88, 15), CREAM); k.f(ell(0, -88, 6), '#2f7f96', 2); k.d('M-14 -92L-6 -90L-6 -84L-14 -84ZM14 -92L6 -90L6 -84L14 -84Z', '#3f9ac0'); }
    if (o.home) lamp(k, -82, -92, .85); top(k, o, -128, () => { k.f('M-3 14L-3 -14L3 -14L3 14Z', WOOD(-14, 14), 2); k.f('M3 -14L32 -6L3 4Z', '#7fdcf0'); });
  },
  // One pipe up and over, bolted down.
  foundry(k, o) {
    through(k, 41, 104, '190,255,240'); shade(k, -56, 30); shade(k, 56, 30); step(k, '#a8c4c0', '#4f747c');
    k.f(arch(70, 132, 43, 104), ['#ffd98a', '#96522c', -140, 4]); k.l('M-63 -8L-63 -64C-63 -146 63 -146 63 -66', '#fff0c0', 4.500);
    both(k, () => { for (const y of [-6, -62]) k.f(`M36 ${y - 7}L77 ${y - 7}L77 ${y + 7}L36 ${y + 7}Z`, ['#f0b060', '#8a4a28', y - 7, y + 7]); for (const x of [43, 70]) k.d(ell(x, -6, 2.6) + ell(x, -62, 2.6), '#5a2f20'); k.f('M31 -124L43 -135L53 -121L41 -109Z', '#e09a45'); });
    if (o.home) lamp(k, -30, -94, .8); top(k, o, -126, () => { k.f(ell(0, 0, 21), ['#ffe39a', '#c98a34', -21, 21]); k.f(ell(0, 0, 14), CREAM, 2); k.l('M0 0L8 -8', '#2a9a94', 4); });
  },
  // A five-bar gate, propped wide open under two ember boughs.
  orchard(k, o) {
    through(k, 42, 104, '255,226,170'); shade(k, -56); shade(k, 60, 40); step(k, '#eac09a', '#a0685c');
    k.l('M-56 -92C-46 -126 -20 -134 4 -128M56 -92C48 -124 24 -138 -6 -130M-54 -104C-66 -112 -76 -112 -84 -122M54 -104C66 -112 76 -114 82 -124', '#7a4860', 9, 1); k.l('M-52 -100C-42 -124 -20 -132 0 -128', '#ff9a4a', 2.4);
    const L = [[-84, -124, 14], [-66, -120, 13], [-44, -128, 15], [-22, -138, 14], [22, -138, 14], [44, -128, 15], [66, -120, 13], [84, -126, 14], [0, -140, 13]]; k.f(ells(L), ['#e2603a', '#8f2f4f', -152, -108]); k.d(ells(L.map(([x, y, r]) => [x - 2, y - 3, r * .72])), '#ff8a44', .8); k.d(ells(L.map(([x, y, r]) => [x - 4, y - 6, r * .36])), '#ffd070');
    both(k, () => { k.f('M44 4L45 -98L55 -108L65 -98L66 4Z', ['#e6b088', '#7a4448', -108, 4]); k.l('M51 -88L51 -8', '#f6d0a4', 3.4); });
    // the leaves of the gate, swung back
    both(k, () => { k.f('M66 -66L74 -66L74 6L66 6ZM108 -56L116 -56L116 12L108 12Z', ['#fff0d0', '#c49a78', -66, 12], 2.2); for (const y of [-58, -40, -22, -5]) k.f(`M68 ${y}L114 ${y + 7}L114 ${y + 14}L68 ${y + 7}Z`, ['#fff0d0', '#d8b08c', y, y + 14], 2); k.f('M68 -4L110 -46L114 -39L73 2Z', '#e8c8a0', 2); });
    for (const [x, y] of [[-30, -112], [30, -112]]) { k.l(`M${x} ${y - 8}l2 -6`, '#5a3048', 3); k.f(ell(x, y, 8), ['#fff0a0', '#e8a03a', y - 8, y + 8], 2); }
    if (o.home) lamp(k, -78, -98, .85); top(k, o, -130, () => { k.f('M-22 -9L22 -9L22 11L-22 11Z', ['#ffe6b8', '#d09a68', -9, 11]); k.l('M-13 1L11 1M5 -5L12 1L5 7', '#8f3f4f', 3.4); });
  },
  // Crystals that have grown together overhead, with snow along the top.
  moor(k, o) {
    through(k, 41, 104, '255,240,214'); shade(k, -62, 34); shade(k, 62, 34); step(k, '#f0f4ff', '#a4b0dc');
    both(k, s => { const c = (d, a, b, y0, y1) => k.f(d, [a, b, y0, y1], 2.4);
      c('M72 4L76 -46L92 -62L100 -42L96 4Z', '#e8fbff', '#7f9cec', -62, 4); c('M42 4L44 -72L56 -90L70 -76L78 4Z', '#fbffff', '#8fb0f4', -90, 4); k.d('M58 -86L70 -75L77 2L62 2Z', '#5a68c0', .32); k.d('M47 -4L49 -70L55 -80L54 -4Z', '#ffffff', .8);
      c('M46 -70L12 -130L26 -144L48 -128L72 -84L62 -66Z', '#ffffff', '#86a4f0', -144, -66); k.d('M46 -126L71 -84L62 -68L36 -118Z', '#5a68c0', .3); k.d('M18 -130L25 -138L40 -118L34 -110Z', '#ffffff', .9);
      c('M94 4L98 -20L108 -28L112 4Z', '#ffe4f6', '#c08fe0', -28, 4); });
    k.f('M-20 -124L-8 -156L6 -160L20 -128L10 -108L-10 -108Z', ['#fff6fb', '#d89cec', -160, -108]); k.d('M4 -156L18 -128L9 -111L2 -118Z', '#7a4ab0', .28); k.l('M-34 -136C-28 -145 -20 -144 -16 -138M20 -140C28 -148 36 -142 42 -132', '#ffffff', 7);
    if (o.home) lamp(k, -31, -88, .85); top(k, o, -128);
  },
  // A round door in the roots, with its door stood open beside it.
  underbough(k, o) {
    through(k, 42, 98, '255,232,176'); shade(k, 0, 84); step(k, '#d8b48c', '#80584c');
    k.at(88, -48, 0, 1, () => { k.f(ell(0, 0, 25, 47), ['#5fb0a4', '#28585f', -47, 47]); k.l('M-10 -40L-10 40M4 -45L4 45M15 -36L15 36', '#1f4a54', 2.6); k.f('M-23 -20L16 -24L16 -17L-23 -12ZM-23 17L16 20L16 13L-23 9Z', '#ffd98a', 1.8); k.f(ell(13, 0, 5), ['#ffe39a', '#c98a34', -5, 5], 2); });
    k.f('M-42 3C-58 -20 -58 -76 -36 -96C-16 -114 18 -114 36 -96C58 -76 58 -20 42 3L74 5C84 -2 78 -14 80 -34C84 -66 78 -96 60 -114C32 -142 -32 -142 -60 -114C-80 -94 -84 -60 -80 -32C-78 -12 -84 -2 -74 5Z', ['#c898d0', '#5f3a68', -136, 5]);
    k.l('M-64 -4C-76 -50 -66 -96 -36 -114C-10 -128 22 -124 42 -110M66 -8C72 -40 72 -70 60 -92', '#f0c8ec', 4.4); k.l('M-52 -10C-64 -44 -58 -76 -42 -94', '#7d4f88', 3.4); k.l('M-60 -112C-78 -118 -84 -130 -80 -140M58 -114C74 -120 78 -134 88 -134', '#8a5a94', 8, 1);
    for (const [x, y] of [[-70, -30], [-50, -108], [50, -108]]) { k.f(ell(x, y, 7), '#ffe9a0', 2); k.d(ell(x - 1, y - 2, 3), '#ffffff'); } if (o.home) lamp(k, -30, -88, .8); top(k, o, -128, () => k.f('M-15 6C-19 -10 -8 -20 0 -20C8 -20 19 -10 15 6Z', ['#ffb0c8', '#c0508a', -20, 6]));
  },
  // A lock gate wound all the way open. Two leaves, one wheel, a little weed.
  'eel-locks'(k, o) {
    through(k, 42, 104, '196,250,255'); shade(k, 0, 104); step(k, '#b8d4d4', '#5a8088');
    both(k, () => { k.f('M66 -92L112 -82L112 10L66 4Z', ['#4fb0ac', '#1c5464', -92, 10]); k.l('M70 -62L109 -54M70 -30L109 -24', '#ffd98a', 6); k.l('M88 -84L88 3', '#17424f', 3); for (const [x, y] of [[74, -80], [104, -73], [74, -12], [104, -6]]) k.d(ell(x, y, 2.8), '#d4fff4'); });
    k.f(arch(72, 128, 43, 106), ['#dce8e0', '#5e808a', -136, 4]); k.l('M-72 -34L-44 -34M-72 -66L-44 -64M-62 -100L-40 -88M72 -34L44 -34M72 -66L44 -64M62 -100L40 -88M-30 -122L-24 -104M30 -122L24 -104', '#4a6a76', 3.4); k.l('M-66 -14L-66 -28M-66 -44L-66 -58', '#ffffff', 3.4);
    k.f('M-74 4C-76 -12 -66 -16 -60 -10C-54 -18 -44 -10 -44 4ZM74 4C78 -18 64 -20 60 -10C54 -14 46 -8 46 4Z', '#3f9a78', 2); k.l('M-48 -92C-50 -82 -46 -78 -49 -68M50 -92C48 -80 53 -76 50 -62', '#4fb084', 4);
    if (o.home) lamp(k, -30, -92, .8); top(k, o, -128, () => { k.l(ell(0, 0, 19), '#ffc45a', 7, 1); k.l('M-17 0L17 0M0 -17L0 17M-12 -12L12 12M12 -12L-12 12', '#ffc45a', 4.500, 1); k.f(ell(0, 0, 6), '#fff0b0', 2); });
  },
  // A kiln mouth, gone cold, with somebody's best window over it.
  'glass-kiln'(k, o) {
    through(k, 42, 86, '255,232,170'); shade(k, 0, 88); step(k, '#ecc89a', '#a0705a');
    k.f(arch(78, 140, 43, 88), ['#ea9c6c', '#8a4438', -146, 4]); k.l('M-78 -20L-44 -20M-78 -42L-44 -42M-76 -66L-46 -60M-62 -30L-62 -42M-56 -8L-56 -20M-66 -54L-66 -62M78 -20L44 -20M78 -42L44 -42M76 -66L46 -60M62 -30L62 -42M56 -8L56 -20M66 -54L66 -62', '#6f3430', 3);
    k.l('M-70 -56C-66 -84 -60 -98 -48 -110', '#ffd0a0', 4); k.f('M-50 -84C-46 -140 46 -140 50 -84C30 -104 -30 -104 -50 -84Z', '#4a2a38');
    [['M-46 -88C-44 -104 -36 -114 -26 -119L-20 -100C-32 -97 -40 -93 -46 -88Z', '#7fe8e0'], ['M-22 -120C-14 -124 -8 -125 -2 -125L-2 -102C-8 -102 -12 -102 -16 -101Z', '#ffd45e'], ['M2 -125C10 -125 16 -123 22 -120L16 -101C12 -102 8 -102 2 -102Z', '#ff8fa0'], ['M26 -119C36 -114 44 -104 46 -88C40 -93 32 -97 20 -100Z', '#8fb4ff']].forEach(([d, c]) => { k.d(d, c); }); k.l('M-38 -100L-30 -110M-12 -116L-8 -119M10 -118L14 -118M32 -106L38 -102', '#ffffff', 3);
    both(k, () => { k.f('M82 5L80 -36L108 -42L112 5Z', ['#ffe0b0', '#a86c48', -42, 5], 2.2); k.d('M86 0L85 -31L95 -33L96 0Z', '#8ff0e4'); k.d('M99 0L98 -34L104 -35L107 0Z', '#ffc860'); k.l('M87 -14L90 -27', '#ffffff', 2.6); });
    if (o.home) lamp(k, -28, -76, .8); top(k, o, -138, () => { k.f('M-15 8L-13 -18L13 -18L15 8Z', ['#d08058', '#7a3c34', -18, 8]); k.f('M-18 -14L18 -14L18 -21L-18 -21Z', '#f0b080', 2); });
  },
  // Two stacks of books, and one more left open over the top to keep the rain off.
  'root-archive'(k, o) {
    through(k, 42, 100, '255,236,186'); shade(k, 0, 84); step(k, '#e0bc90', '#8a5f50');
    const C = ['#c8506a', '#3f9a94', '#e0a040', '#6a5ab8', '#5f9a50', '#d87848', '#4a7ab8'];
    both(k, s => { let y = 4; for (let i = 0; i < 7; i++) { const h = [17, 13, 16, 12, 18, 13, 15][i], d = [0, 5, -3, 4, -2, 6, 0][(i + (s > 0 ? 0 : 3)) % 7], c = C[(i + (s > 0 ? 0 : 4)) % 7]; k.f(`M${44 + d} ${y}L${78 + d} ${y}L${78 + d} ${y - h}L${44 + d} ${y - h}Z`, c, 2.4); k.d(`M${44 + d} ${y - 3}L${51 + d} ${y - 3}L${51 + d} ${y - h + 3}L${44 + d} ${y - h + 3}Z`, '#fff0cc'); k.l(`M${69 + d} ${y - 3}L${69 + d} ${y - h + 3}`, '#ffe2a0', 3); y -= h; } });
    k.f('M0 -112C-26 -132 -60 -122 -92 -96L-86 -84C-58 -106 -26 -112 0 -96C26 -112 58 -106 86 -84L92 -96C60 -122 26 -132 0 -112Z', ['#b04a5c', '#702840', -126, -84]); k.f('M0 -118C-24 -138 -56 -130 -86 -104C-58 -120 -24 -122 0 -104C24 -122 58 -120 86 -104C56 -130 24 -138 0 -118Z', ['#fffaf0', '#e8cfa0', -134, -104], 2.4); k.l('M0 -117L0 -106M-60 -115C-44 -123 -28 -124 -14 -118M60 -115C44 -123 28 -124 14 -118', '#b89468', 2.6);
    k.f('M-10 -104L-10 -78L-4 -84L2 -78L2 -104Z', '#ffbc62', 2);
    if (o.home) lamp(k, -28, -92, .8); top(k, o, -134, () => { k.l('M0 10C-4 0 4 -6 0 -14', '#a878b8', 6, 1); k.f('M0 -12C-14 -10 -20 -20 -16 -28C-6 -28 0 -22 0 -12C2 -22 10 -28 18 -24C18 -14 10 -8 0 -12Z', '#c8e88a', 2.2); });
  },
  // The end of the street: two brick posts, a shop blind and a street lamp each.
  'high-street'(k, o) {
    through(k, 42, 96, '255,236,190'); shade(k, 0, 84); step(k, '#d4d0e8', '#8480ac');
    both(k, () => { k.f('M44 4L44 -92L72 -92L72 4Z', ['#d88a78', '#7a4058', -92, 4]); k.l('M44 -14L72 -14M44 -34L72 -34M44 -54L72 -54M44 -74L72 -74M58 -14L58 -34M58 -54L58 -74M52 0L52 -14M64 -34L64 -54', '#6a3450', 2.6); k.f('M39 5L39 -6L77 -6L77 5Z', '#c8c4e0', 2.2); k.l('M80 -86L92 -86L92 -78', '#3a3a60', 5, 1); });
    lamp(k, -92, -74, .95); lamp(k, 92, -74, .95);
    k.f('M-78 -128L78 -128L88 -92C80 -82 66 -82 58 -92C50 -82 38 -82 29 -92C21 -82 8 -82 0 -92C-8 -82 -21 -82 -29 -92C-38 -82 -50 -82 -58 -92C-66 -82 -80 -82 -88 -92Z', ['#fff6e0', '#e0cca8', -128, -84]); for (const i of [-3, -1, 1, 3]) { const x = i * 26, X = i * 29.300; k.d(`M${x * .83 - 11} -126L${x * .83 + 11} -126L${X + (i > 0 ? 0 : 29) - 0} -92C${X + (i > 0 ? -8 : 21)} -84 ${X + (i > 0 ? -21 : 8)} -84 ${X + (i > 0 ? -29 : 0)} -92Z`, '#6a5ac0'); }
    k.f('M-82 -126L82 -126L82 -136L-82 -136Z', ['#ffd98a', '#b8743c', -136, -126]);
    top(k, o, -142, () => { k.f('M-24 -10L24 -10L24 8L-24 8Z', ['#4a4a80', '#2c2c58', -10, 8]); k.l('M-14 -1L12 -1M5 -7L13 -1L5 5', '#ffe2a0', 3.6); });
  },
  // Two of the good chairs, with the bunting still up between them.
  'hundred-year-table'(k, o) {
    through(k, 43, 98, '255,232,180'); shade(k, -62, 32); shade(k, 62, 32); k.f('M-40 -4L40 -4L50 14L-50 14Z', ['#c85a78', '#7a2c50', -4, 14], 2.2); k.l('M-40 0L40 0M-46 10L46 10', '#ffd98a', 2.6);
    both(k, () => { k.f('M46 5L46 -114C46 -122 54 -122 54 -114L54 5ZM78 5L78 -114C78 -122 86 -122 86 -114L86 5Z', ['#e0a86a', '#70402c', -120, 5]); k.f('M50 -104C54 -124 78 -124 82 -104L82 -54L50 -54Z', ['#d8607c', '#8a2f54', -118, -54]); k.d(ells([[60, -96, 2.6], [72, -96, 2.6], [66, -84, 2.6], [60, -72, 2.6], [72, -72, 2.6]]), '#ffd98a'); k.f('M42 -44L90 -44L94 -30L38 -30Z', ['#f08a98', '#a83c60', -44, -30], 2.4); k.f('M42 -30L90 -30L90 -23L42 -23Z', '#b87848', 2); k.f(ell(50, -120, 5.500) + ell(82, -120, 5.500), '#ffd062', 2); });
    k.l('M-50 -118C-24 -92 24 -92 50 -118', '#fff0cc', 4, 1); for (const [x, y, c] of [[-36, -108, '#7fd0c8'], [-18, -101, '#ffd062'], [0, -98, '#ff9ab0'], [18, -101, '#7fd0c8'], [36, -108, '#ffd062']]) k.f(`M${x - 8} ${y - 1}L${x + 8} ${y - 1}L${x} ${y + 14}Z`, c, 2);
    k.l('M-50 -120C-24 -134 24 -134 50 -120', '#9a5a38', 8, 1); if (o.home) lamp(k, -100, -84, .85); top(k, o, -138, () => { k.f('M-5 8L-5 -14L5 -14L5 8Z', CREAM, 2); k.f('M0 -16C-6 -22 -2 -28 0 -33C3 -28 6 -22 0 -16Z', '#ffbc42', 2); });
  },
  // The tent flap, tied back. Everything must go, and so may you.
  'night-auction'(k, o) {
    through(k, 42, 100, '255,226,160'); shade(k, 0, 90); step(k, '#e8c890', '#96704c');
    both(k, () => { k.f('M12 -124L82 -124C92 -80 92 -40 88 4C74 10 60 10 50 4C50 -20 58 -34 54 -48C36 -62 18 -86 12 -124Z', ['#5a6ae0', '#26246c', -124, 6]); k.l('M34 -118C42 -84 56 -66 62 -50M58 -118C62 -90 68 -70 68 -50M66 -40C62 -24 62 -10 62 2M76 -40C76 -24 78 -10 76 4', '#9aa8ff', 3.400); k.f('M48 -54L88 -50L88 -40L50 -42Z', ['#ffe08a', '#c8843a', -54, -40], 2); k.l('M54 -44L50 -28', '#ffd062', 5, 1); k.f('M84 5L84 -128L93 -128L93 5Z', ['#ffd98a', '#90562e', -128, 5]); k.f(ell(88.500, -132, 8), ['#fff0a8', '#d08a34', -140, -124]); });
    k.f('M-88 -132L88 -132L88 -112C78 -98 66 -98 58 -112C50 -98 38 -98 29 -112C21 -98 8 -98 0 -112C-8 -98 -21 -98 -29 -112C-38 -98 -50 -98 -58 -112C-66 -98 -78 -98 -88 -112Z', ['#ff8a72', '#b03060', -132, -100]); k.l('M-86 -110C-78 -98 -66 -98 -58 -110C-50 -98 -38 -98 -29 -110C-21 -98 -8 -98 0 -110C8 -98 21 -98 29 -110C38 -98 50 -98 58 -110C66 -98 78 -98 86 -110', '#ffe08a', 4);
    if (o.home) lamp(k, -108, -92, .85); if (o.home) k.l('M-92 -106L-108 -106L-108 -98', '#b0703a', 4, 1); top(k, o, -142, () => { k.f(ell(0, 0, 15), ['#ffe39a', '#c98a34', -15, 15]); });
  }
};
const kept = new Map();
function wayOut(g, x, y, s, o) {
  const own = o.area && Object.hasOwn(GATE, o.area) ? o.area : Object.hasOwn(GATE, o.theme) ? o.theme : 'canopy', m = g.getTransform(), d = Math.min(3, Math.max(.5, Math.ceil(Math.hypot(m.a, m.b) * (root.Art.still || 1) * s / 25 - .001) / 4)), shut = o.open === false, key = own + (o.to === 'village' ? 'h' : '') + (shut ? 's' : '') + d; let c = kept.get(key);
  if (!c) { c = canvas(B[0] * d, B[1] * d); const q = c.getContext('2d'), rich = root.ArtKit.rich; q.scale(d, d); q.translate(B[2], B[3]); root.ArtKit.rich = true; draw(q, k => { GATE[own](k, { home: o.to === 'village' }); if (shut) k.l('M-46 -44C-20 -30 20 -30 46 -44', '#fff0cc', 5, 1); }, null, 6.5); root.ArtKit.rich = rich; kept.set(key, c); }
  g.drawImage(c, x - B[2] * s / 100, y - B[3] * s / 100, B[0] * s / 100, B[1] * s / 100);
}
root.Art.prop = (g, type, x, y, s, o) => type === 'way-out' ? wayOut(g, x, y, s, o || {}) : prop0(g, type, x, y, s, o);
})(typeof window === 'undefined' ? globalThis : window);

// ---- the neighbours. Everybody who is neither in the party nor a foe: they stand, wait, wave, talk, duck and cheer in their own way. Looks only.
// Art.folk(g, type, x, y, size, o): o.who is the thing in the world, or a name that stays the same. In the village o.life says what goes on: { me, folk, say, hear, press, fresh:[x, since] }.
// One small picture is kept for each person and redrawn at most 15 times a second, and only when a limb or the face has changed. Hops, leans and breathing move that picture, on every frame.
(function (root) {
'use strict';
const { TAU, INK, ell, canvas, clamp, ease, wave, bump, draw, oval } = root.ArtKit, { CAST } = root.ArtCast, { HEROES } = root.ArtHeroes, M = root.ArtMove, { rigNow } = root.ArtGear, cos = Math.cos, abs = Math.abs, SAME = { owl: 'owlet', ferryman: 'ferrywoman' };
// sleeve and hand, and how tall, for the small folk who share one body
const LIMB = { miller: ['#6f9fe0', '#f4f4f4', 1.12], baker: ['#ffffff', '#f3c48a', 1], worker: ['#ffbe4a', '#8a86a4', 1], passenger: ['#4fbf9a', '#e8bd8f', 1], apprentice: ['#ff8a5a', '#c98a6a', .9], ferrywoman: ['#3fa0c0', '#c08a5c', 1.06], astronomer: ['#4a56b8', '#8a5a44', 1], alder: ['#8a5fc4', '#e4e2ea', 1.12], pedlar: ['#7a5fc0', '#f4b877', 1] };
const HAT = new Set(['miller', 'worker', 'ferrywoman', 'alder', 'pedlar']), BUSY = { spirit: 7, faceless: 7, toller: 8, racer: 8, snail: 8, duckling: 8, purl: 5, 'starter-calm': 6, 'bell-calm': 6, 'engine-calm': 6, 'root-calm': 5, 'stag-calm': 4 };
const FEELS = { proud: 'happy', sad: 'worried', surprised: 'shock', angry: 'cross', shy: 'shy', laugh: 'laugh' };
const REST_R = [23.5, -19], REST_L = [-19.7, -18.7], lite = () => root.Art.lite | 0, mixr = (a, b, u) => a + (b - a) * u, put = (r, R, L) => { if (R) r.R = R; if (L) r.L = L; };
const hop = (t, w, h) => -abs(wave(t * w)) * h, chat = t => wave(t * 23) + .6 * wave(t * 13.7) > -.15; // a mouth that opens and shuts like speech

// ---- how each one passes the time: how they stand, then the things they do now and then. u goes 0 to 1, a is seconds in.
const WAIT = {
  baker: [(r, b, t) => { b.rot = wave(t * .9) * .015; }, [2.2, (r, b, u, a) => { const s = wave(a * 17) * 5; put(r, [6 + s, -27 - s * .4], [0 - s, -25 + s * .4]); r.mood = 'happy'; r.fx = 'flour'; b.sy *= 1 + s * .003; }], [1.8, (r, b, u) => { r.head = -.22 * bump(u); b.rot = -.05 * bump(u); r.mood = 'laugh'; put(r, [3, -26], [-1, -24]); }]],
  miller: [(r, b) => { b.rot = -.1; r.head = .08; r.rl = -.35; put(r, [2, -25], [8, -28]); }, [2.6, (r, b, u) => { const k = bump(u); b.rot = -.1 + .06 * k; r.head = -.2 * k; put(r, [mixr(2, 26, k), mixr(-25, -78, k)], [-22, -18]); }], [2, (r, b, u) => { b.rot = -.1 + ease(bump(u)) * .2; r.mood = u > .3 && u < .8 ? 'laugh' : 'calm'; }]],
  ferrywoman: [(r, b, t) => { b.rot = wave(t * .8) * .035; b.dx = wave(t * .8) * 2; }, [3.2, (r, b, u) => { const k = clamp(bump(u) * 2); put(r, [mixr(23, 31, k), mixr(-19, -76, k)]); b.rot = .09 * k; r.head = .06 * k; }], [2, (r, b, u) => { b.sy = 1 - .05 * bump(u); r.head = .12 * bump(u); r.mood = u > .2 && u < .8 ? 'sleep' : 'calm'; }]],
  apprentice: [(r, b, t) => { const s = wave(t * 3.1); b.rot = s * .045; b.hop = -Math.max(0, wave(t * 6.2)) * 1.5; r.rl = -.3 * Math.max(0, wave(t * 9)); put(r, null, [-14, -20]); }, [1.7, (r, b, u, a) => { b.hop = hop(a, 7.5, 7); const s = wave(a * 7.5); put(r, [30, -30 + s * 9], [-28, -30 - s * 9]); r.mood = 'happy'; }], [2, (r, b, u) => { const k = clamp(bump(u) * 2); put(r, [mixr(23, 24, k), mixr(-19, -84, k)], [mixr(-19, -14, k), mixr(-19, -82, k)]); r.head = .1 * k; }]],
  worker: [(r, b, t) => { b.sy = .97 + wave(t * 1.4) * .015; r.head = .07; put(r, [22, -14], [-18, -14]); }, [2.8, (r, b, u) => { const k = clamp(bump(u) * 1.8); b.sy = 1 + .1 * k; b.sx = 1 - .05 * k; put(r, [mixr(22, 26, k), mixr(-14, -86, k)], [mixr(-18, -26, k), mixr(-14, -84, k)]); r.head = -.16 * k; if (k > .3) { r.mood = 'sleep'; r.mouth = 'shock'; } }]],
  passenger: [(r, b, t) => { const s = wave(t * 1.1); b.rot = s * .04; b.dx = s * 2; put(r, null, [-6, -26]); }, [2.6, (r, b, u) => { b.look = u > .15 && u < .5 ? -1 : 0; r.head = u > .5 && u < .85 ? -.12 : 0; r.mood = 'worried'; b.sy = 1 + .05 * bump(u); }], [1.6, (r, b, u) => { const k = bump(u); r.head = .2 * k; b.rot = .08 * k; put(r, [28, mixr(-19, -24, k)], [mixr(-6, 12, k), -22]); }]],
  astronomer: [(r, b, t) => { r.head = -.16 + wave(t * .7) * .03; b.rot = -.05; put(r, null, [-20, -24]); }, [3, (r, b, u, a) => { const k = clamp(bump(u) * 2.2); r.head = -.24; b.rot = -.08; put(r, [mixr(23, 36, k) + wave(a * 5) * 2, mixr(-19, -78, k)]); r.mood = 'happy'; }], [2, (r, b, u, a) => { const s = wave(a * 9) * 3; put(r, [14 + s, -30], [4, -27 - s]); r.head = .12; }]],
  alder: [(r, b, t) => { b.sy = .985 + wave(t * 1.1) * .012; r.head = .05; }, [3.4, (r, b, u) => { const k = bump(u); b.sy = 1 + (u < .4 ? .035 : -.05) * k; r.head = u < .4 ? -.06 : .16 * k; r.mood = 'worried'; }], [2.4, (r, b, u) => { r.head = -.1 * bump(u); b.look = u > .25 && u < .75 ? -1 : 0; }]],
  pedlar: [(r, b, t) => { b.rot = wave(t * 1.6) * .03; const s = wave(t * 5) * 2; put(r, [6 + s, -25], [1 - s, -24]); r.mood = 'happy'; }, [1.2, (r, b, u) => { b.sy = 1 - .1 * bump(u * 2); b.hop = -12 * bump(u * 1.6 - .6); r.mood = 'happy'; }], [2.4, (r, b, u, a) => { const k = clamp(bump(u) * 2); put(r, [mixr(6, 40, k), mixr(-25, -44, k) + wave(a * 6) * 3], [mixr(1, -30, k), mixr(-24, -36, k)]); r.mood = 'laugh'; }]],
  owlet: [() => {}, [4.6, (r, b, u) => { if (u < .72) { const k = ease(u / .72); b.sy = 1 - .16 * k + (u > .4 ? wave(u * 40) * .012 : 0); b.sx = 1 + .06 * k; b.rot = .2 * k; r.mood = u > .15 ? 'sleep' : 'calm'; if (u > .35) r.fx = 'z'; } else { const k = clamp((u - .72) / .28); b.hop = -14 * bump(k * 1.6); r.mood = 'shock'; r.la = r.ra = -1.6 * (1 - k); b.dx = wave(k * 40) * 2 * (1 - k); } }]],
  spirit: [(r, b, t) => { b.rot = wave(t * 1.1) * .05; }, [2.8, (r, b, u) => { const k = bump(u); r.ra = -1 * k; b.rot = -.06 * k; b.look = u > .55 && u < .85 ? -1 : 0; }]],
  faceless: [(r, b, t) => { b.rot = wave(t * .9) * .06; }, [2.6, (r, b, u) => { const k = bump(u); b.rot = .16 * k; b.sy = 1 - .05 * k; r.ra = -.9 * k; }]],
  toller: [() => {}, [1.6, (r, b, u, a) => { b.dx = wave(a * 26) * 1.6 * bump(u); b.sy = 1 + .05 * bump(u); }], [1.8, (r, b, u) => { b.sy = 1 + .13 * bump(u); b.sx = 1 - .05 * bump(u); }]],
  racer: [(r, b, t) => { b.dx = wave(t * 31) * .5; }, [1.5, (r, b, u, a) => { b.dx = wave(a * 60) * 2; b.rot = -.1 * bump(u); }]],
  duckling: [(r, b, t) => { b.rot = wave(t * 2.2) * .05; }, [1, (r, b, u) => { b.rot = .55 * bump(clamp(abs(u * 2 % 1))); }], [1.2, (r, b, u) => { b.look = u > .2 && u < .7 ? -1 : 0; b.hop = -5 * bump(u * 2); }]],
  snail: [(r, b, t) => { b.dx = wave(t * .9) * 34; b.dy = wave(t * 1.8) * 9; b.rot = cos(t * .9) * .09; b.look = cos(t * .9) < 0 ? -1 : 1; b.fixed = 1; }],
  knight: [(r, b, t) => { b.sy = 1 + wave(t * 1.5) * .01; }, [2.2, (r, b, u) => { const k = bump(u); r.la = -.9 * k; r.head = -.14 * k; b.sy = 1 + .05 * k; }], [2, (r, b, u) => { r.head = wave(u * 12) * .1; }]],
  stag: [(r, b, t) => { b.sy = 1 + wave(t * 1.2) * .012; }, [2.6, (r, b, u) => { r.head = .3 * bump(u); }], [1.2, (r, b, u) => { r.head = wave(u * 25) * .09 * bump(u); r.ear = wave(u * 40) * .4; }]],
  sorrel: [(r, b, t) => { r.tail = wave(t * 2) * .16; }, [2.4, (r, b, u, a) => { r.head = -.12 * bump(u); r.ear = .1; b.sy = 1 + .05 * bump(u); r.tail = wave(a * 9) * .4; r.mood = 'happy'; }], [2, (r, b, u) => { b.look = u > .2 && u < .7 ? -1 : 0; }]],
  kit: [(r, b, t) => { b.rot = -.05; r.tail = wave(t * 1.4) * .2; }, [2.2, (r, b, u) => { b.look = u > .15 && u < .55 ? -1 : 0; b.sy = 1 - .06 * bump(u); r.ear = -.25; }], [1.4, (r, b, u, a) => { b.rot = wave(a * 9) * .07; r.la = -1.2 * bump(u); r.mood = 'happy'; }]],
  moss: [(r, b, t) => { b.sy = 1 + wave(t * 1.8) * .025; b.sx = 1 - wave(t * 1.8) * .02; }, [1.3, (r, b, u) => { b.sy = u < .25 ? 1 - .5 * u : 1 + .06 * bump(u); b.hop = -20 * bump(clamp((u - .25) / .6)); r.ll = .7 * bump(u); r.rl = -.7 * bump(u); r.mood = 'happy'; }]],
  purl: [(r, b, t) => { b.hop = hop(t, 2.6, 2.5); r.ear = wave(t * 1.3) * .08; }, [1.4, (r, b, u, a) => { b.hop = hop(a, 9, 9); r.ear = .3 * wave(a * 18); r.mood = 'laugh'; }], [1.8, (r, b, u) => { r.ear = -.35 * bump(u); r.head = .12 * bump(u); }]],
  brass: [(r, b, t) => { b.sy = 1 + wave(t * 1.3) * .018; b.rot = wave(t * .65) * .02; }, [2.8, (r, b, u) => { const k = clamp(bump(u) * 1.6); b.sy = 1 + .07 * k; r.la = -2.6 * k; r.head = -.12 * k; r.mood = k > .4 ? 'sleep' : 'calm'; }]],
  nim: [(r, b, t) => { r.head = wave(t * .8) * .04; }, [3, (r, b, u) => { r.head = .22 * clamp(bump(u) * 2); b.sy = 1 - .03 * bump(u); }], [1, (r, b, u, a) => { b.dx = wave(a * 34) * 1.6; b.sx = 1 + .08 * bump(u); r.la = r.ra = -.7 * bump(u); }]]
};
const PLAIN = [(r, b, t) => { b.sy = 1 + wave(t * 1.3) * .015; }];

// ---- what they do about other people. a is seconds since it began.
const DO = {
  // A small start, up on the toes, then a wave, a tipped hat or whatever else they have.
  greet(r, b, a, t, q) { const u = clamp(a / .16), up = clamp((a - .16) / .22), on = a < .3 ? 0 : a < 1.35 ? 1 : 1 - clamp((a - 1.35) / .25), w = wave((a - .3) * 15); r.mood = a < .22 ? 'shock' : 'happy'; if (q.says && a > .3) r.mouth = chat(t) ? 'happy' : 'calm'; b.sy = 1 - .13 * bump(u) + .07 * bump(up); b.hop = -11 * bump(up);
    if (q.type === 'knight' || q.type === 'toller') { q.args.act = 'bow'; q.args.p = clamp(a / 1.6); b.hop = 0; return; } if (q.type === 'duckling' || q.type === 'racer') { q.args.act = 'cheer'; return; }
    if (HAT.has(q.type)) { const dip = bump(clamp((a - .55) / .7)); if (on) put(r, [27, -78 + dip * 4]); b.rot = .17 * dip; r.head = .16 * dip; if (q.type === 'pedlar') put(r, null, [-30, -36]); } else if (LIMB[q.type]) { if (on) put(r, [37 + w * 8, -76 + abs(w) * 4]); b.rot = -.05 * on; } else { r.la = (-2.3 + w * .35) * on; if (q.type === 'owlet' || q.type === 'nim') r.ra = r.la; if (q.type === 'spirit' || q.type === 'faceless') r.ra = (-1.6 + w * .4) * on; b.rot = w * .09 * on; b.hop -= 7 * bump(clamp((a - .7) / .3)) + 5 * bump(clamp((a - 1.05) / .25)); r.ear = w * .2; r.tail = w * .4; if (q.type === 'stag') r.head = -.2 * on; } },
  // The mouth goes with the line, and the hands and the whole body with its mood.
  talk(r, b, a, t, q) { const m = FEELS[q.mood] || q.mood || 'calm', open = chat(t) && a < q.T - .25, beat = wave(a * 4.6), beat2 = wave(a * 2.9 + 1); r.mood = m === 'laugh' ? 'happy' : m; r.mouth = open ? m === 'worried' || m === 'shock' || m === 'shy' ? 'shock' : 'happy' : m === 'happy' || m === 'laugh' ? 'calm' : m; q.args.act = q.type === 'toller' || q.type === 'racer' ? 'talk' : q.args.act;
    if (m === 'happy' || m === 'laugh') { const pr = q.mood === 'proud'; b.hop = pr ? 0 : hop(a, 4.6, 5); b.sy = 1 + (pr ? .06 : 0) + beat * .02; b.rot = pr ? -.09 : beat * .03; put(r, pr ? [4, -28] : [36, -52 + beat * 12], pr ? [-26, -22] : [-33, -46 - beat * 9]); r.la = -.9 - beat * .4; r.head = pr ? -.1 : beat * .05; r.tail = wave(a * 9) * .3; }
    else if (m === 'worried') { const sad = q.mood === 'sad'; b.sy = sad ? .93 : .96; b.rot = sad ? .06 : beat2 * .02; r.head = sad ? .17 + beat2 * .03 : beat * .07; if (sad) put(r, [21, -13], [-15, -13 - Math.max(0, beat2) * 10]); else { const s = wave(a * 13) * 2.5; put(r, [7 + s, -30], [1 + s, -27]); b.dx = wave(a * 19) * .7; } r.la = -.4; r.ear = .25; r.tail = -.2; }
    else if (m === 'shock') { const k = bump(clamp(a / .3)); b.hop = -14 * k; b.sy = 1.05 + beat * .02; b.rot = -.08; put(r, [38, -58 + beat * 4], [-35, -54 - beat * 4]); r.la = -1.7; r.ear = -.25; }
    else if (m === 'cross') { b.rot = .08 + Math.max(0, beat) * .05; b.sy = 1 + beat * .025; put(r, [33, -33 + abs(beat) * 8], [-25, -21]); r.la = -.5; r.rl = -.4 * Math.max(0, wave(a * 9)); r.head = beat * .05; }
    else { b.sy = 1 + beat * .018; b.rot = beat2 * .03; put(r, [31 + beat2 * 4, -34 - Math.max(0, beat) * 14], beat2 > .3 ? [-28, -30] : null); r.la = -.3 - Math.max(0, beat) * .7; r.head = beat * .045; } },
  // Somebody else has the word: turned to them, a nod now and then.
  hear(r, b, a, t, q) { const n = (a + q.st.seed) % 2.4; r.head = n < .7 ? .16 * bump(n / .35 % 1) : -.05; b.rot = .05; if (q.mood === 'laugh' || q.mood === 'happy' || q.mood === 'proud') r.mood = 'happy'; else if (q.mood === 'worried' || q.mood === 'sad') r.mood = 'worried'; },
  // A fight is close: down, hands over the head, until it stops.
  duck(r, b, a) { const k = ease(clamp(a / .2)); r.mood = a < .35 ? 'shock' : 'worried'; b.hop = -9 * bump(clamp(a / .2)); b.sy = 1 - .27 * k; b.sx = 1 + .1 * k; b.dx = wave(a * 34) * 1.3 * k; b.rot = -.06 * k; put(r, [21, -84], [-16, -84]); r.la = -1.9 * k; r.head = .12 * k; r.hy = 5 * k; r.ear = .4 * k; r.tail = -.3 * k; r.ll = .3 * k; r.rl = -.3 * k; },
  cheer(r, b, a, t, q) { const s = abs(wave(a * 7)), w = wave(a * 14); r.mood = 'laugh'; b.hop = -24 * s; b.sy = .9 + .16 * s; b.sx = 1.05 - .08 * s; put(r, [36 + w * 3, -82], [-34 + w * 3, -80]); r.la = r.ra = -2.3 + w * .25; r.ll = .35 * s; r.rl = -.35 * s; r.tail = w * .35; r.ear = -.2 * s; r.head = -.08; if (q.type === 'toller' || q.type === 'racer' || q.type === 'duckling') { q.args.act = 'cheer'; b.hop = 0; b.sx = b.sy = 1; } },
  // Helped: two jumps, then arms wide and a squeeze.
  thanks(r, b, a, t, q) { if (a < .9) return DO.cheer(r, b, a, t, q); const v = a - .9, k = clamp(v / .25), h = clamp((v - .3) / .2), s = wave(v * 6); r.mood = 'laugh'; put(r, [mixr(23, mixr(42, 9, h), k), mixr(-19, mixr(-46, -31, h), k)], [mixr(-20, mixr(-38, 5, h), k), mixr(-19, mixr(-46, -28, h), k)]); r.la = r.ra = -1.4 * k; b.rot = .1 * h + s * .05 * h; b.sy = 1 - .05 * h; r.head = .12 * h; },
  // Something new to look at: chin up, a hand out to it.
  look(r, b, a, t, q) { r.mood = a < .8 ? 'shock' : 'happy'; b.hop = -10 * bump(clamp(a / .3)); r.head = -.2; b.rot = -.05; b.sy = 1.03; r.la = -.8; const s = wave(a * 5) * 3; put(r, (a + q.st.seed) % 3.2 < 1.7 ? [40, -62 + s] : [20, -36], (a + q.st.seed) % 3.2 < 1.7 ? null : [6, -34]); },
  // Two people pass: a lifted hand and a smile, nothing more.
  pass(r, b, a, t, q) { const k = bump(clamp(a / 1.1)); r.mood = 'happy'; r.head = -.1 * k; if (q.go) { put(r, [mixr(23, 34, k), mixr(-19, -66, k)]); if (!LIMB[q.type]) r.la = -1.9 * k; return; } b.rot = .07 * k; if (HAT.has(q.type)) put(r, [mixr(23, 27, k), mixr(-19, -78, k)]); else { put(r, [mixr(23, 35, k) + wave(a * 14) * 4 * k, mixr(-19, -68, k)]); r.la = -1.9 * k; } }
};
const LONG = { greet: 1.6, thanks: 2.6, cheer: 1.7, pass: 1.1 };

// ---- what each of them knows
const kept = new Map(), near = new WeakMap(); let seeds = 0;
function start(st, act, t, more) { if (st.act !== act || more) { st.act = act; st.since = t; st.R0 = 0; } }
// On the road and in the areas: the party, fights and who is speaking, read from the world and never written to it.
function sense(st, who, type, t, q) {
  const P = root.Play, W = P && P.W; if (!W || !W.units) return 'idle'; const L = W.units.find(u => u.id === W.lead) || W.units[0], X = P.life || {}, V = X.voice; q.calm = !!X.calm; if (!L) return 'idle';
  if (!(t - st.look < .15)) { st.look = t; st.d = Math.hypot(L.x - who.x, L.y - who.y); let f = null, m = 4.6; for (const e of W.foes) if (e.awake && !e.dead && !(e.duel && e.duel !== 'on')) { const d = Math.hypot(e.x - who.x, e.y - who.y); if (d < m) { m = d; f = e; } } st.foe = f && { x: f.x };
    if (f) st.scared = t; if (st.d > 10) st.seen = false; if (who.walk) st.led = true; else if (st.led) { const g = W.goals && W.goals[W.goal]; if (!g || g.do !== 'escort') { st.led = false; st.glad = t; } }
    if (W.done && !st.done && W.t > 1) { st.done = true; if (st.d < 12) st.glad = t; } }
  if (!st.foe && st.scared && t - st.scared > .6) { st.scared = 0; if (st.d < 9) start(st, 'cheer', t, 1); }
  const mine = X.talk && X.talk.u === who ? { mood: type === 'racer' ? 'proud' : 'calm', T: X.talk.T, at: t - X.talk.t } : V && (SAME[V.who] || V.who) === type && V.name && V.name === who.name ? V : null;
  if (st.foe) { q.to = st.foe.x - who.x; return 'duck'; } if (abs(L.x - who.x) > .15) q.to = L.x - who.x; if (st.d > 8) q.to = 0;
  const on = () => LONG[st.act] && t - st.since < LONG[st.act];
  if (mine) { q.mood = mine.mood; q.T = mine.T; q.at = mine.at; st.spoke = true; if (!st.seen) { st.seen = true; start(st, 'greet', t, 1); } if (st.act === 'greet' && on() && !/sad|worried|cross|angry/.test(mine.mood)) { q.says = true; return 'greet'; } return 'talk'; }
  if (!V && st.spoke && !st.gave && who.m && (who.m.then || []).some(e => e.do === 'give' || e.do === 'flag' || e.do === 'terrain')) { st.gave = true; st.glad = t; }
  if (st.glad) { st.glad = 0; start(st, 'thanks', t, 1); } if (!st.seen && st.d < 4.8) { st.seen = true; start(st, 'greet', t, 1); }
  if (on()) return st.act; if (V && who.said && st.d < 5) { q.mood = V.mood; return 'hear'; } return 'idle';
}
// In the village the same things come from what the village passes in.
function home(st, life, t, q) {
  const me = life.me, to = x => { if (me && abs(x - me.x) > .004) q.to = x - me.x; }; q.calm = !!life.calm; q.go = !!(me && me.go);
  if (life.say) { q.mood = life.say.mood; q.T = life.say.T || 2.9; q.at = life.say.at; return 'talk'; } if (life.hear) { q.mood = life.hear.mood; return 'hear'; }
  if (life.press) { if (!(t - st.pressed < .3)) start(st, 'greet', t, 1); st.pressed = t; } if (st.act === 'greet' && t - st.since < LONG.greet) { q.says = !!life.press; return 'greet'; } if (life.press) { q.mood = 'happy'; q.T = 9; return 'talk'; }
  if (life.fresh && !q.go) { to(life.fresh[0]); return 'look'; }
  if (me && !me.still && life.folk && !(t - st.look < .2)) { st.look = t; for (const o of life.folk) if (o !== me && !o.still && (o.go || me.go) && abs(o.x - me.x) < .085 && abs(o.y - me.y) < .1 && !(t - (st.met || -99) < 14)) { st.met = t; st.other = o; start(st, 'pass', t, 1); } }
  if (st.act === 'pass' && t - st.since < LONG.pass) { if (!q.go && st.other) to(st.other.x); return 'pass'; } return 'idle';
}

function figure(type) { return HEROES[type] || CAST[type]; }
// Arms that can reach: the short sleeve is turned the same way beneath, so there is only ever one arm to see.
function arms(k, r, type) { const L = LIMB[type]; if (!L || k.back) return; k.at(0, 0, 0, 1, () => { for (const [h, x, on] of [[r.hl, -15, r.onL], [r.hr, 18, r.onR]]) if (on) { const mx = (x + h[0]) / 2 + (x > 0 ? 1 : -1) * (h[1] < -62 && abs(h[0]) < 30 ? 21 : 3), my = (-34 + h[1]) / 2 + 3; k.l(`M${x} -34Q${mx.toFixed(1)} ${my.toFixed(1)} ${h[0].toFixed(1)} ${h[1].toFixed(1)}`, L[0], 9.5, 1); k.f(ell(h[0], h[1], 7.4), L[1]); } }, L[2]); }
const FX = {
  flour(k, t) { for (let i = 0; i < 5; i++) { const u = (t * 1.5 + i / 5) % 1; k.f(ell(4 + wave(i * 2.4) * (8 + u * 24), -28 - u * 20 + u * u * 14, 4.5 * (1 - u * .6)), '#fffaf0', 1.4); } },
  z(k, t) { for (let i = 0; i < 2; i++) { const u = (t * .45 + i * .5) % 1; k.at(26 + u * 14, -56 - u * 26, 0, .6 + u * .6, () => k.l('M-6 -6H6L-6 6H6', '#d9c8ff', 3.4, 1)); } }
};
function paint(st, type, r, args, d, area, B) {
  const w = Math.ceil(B[0] * d), h = Math.ceil(B[1] * d); let c = st.c; if (!c) c = st.c = canvas(w, h); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const g = c.getContext('2d'), fig = figure(type); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(d, 0, 0, d, B[2] * d, B[3] * d);
  const body = k => { fig(k, r, args); arms(k, r, type); if (r.fx && lite() < 2) FX[r.fx](k, args.t); };
  if (area && lite() < 2) { g.globalAlpha = .4; draw(g, k => { if (k.pass) return; g.strokeStyle = '#f3ead0'; body(k); }, null, 15.5); g.globalAlpha = 1; }
  draw(g, body, null, area ? 9 : 7);
}
const FOLKBOX = [142, 166, 73, 136], HEROBOX = [178, 186, 86, 156], BOXES = [252, 214, 118, 174], NONE = { dx: 0, dy: 0, hop: 0, rot: 0, sx: 1, sy: 1, look: 0, fixed: 0 };
// At most one picture is redrawn in a frame, or two in the village, where nothing else is going on. Whoever has waited longest goes first.
let turn = 1, used = 0, longest = 0, next = 0, tight = false, clock = 0;
function count(st) { if (st.n === turn) { const now = performance.now(); tight = now - clock > 30; clock = now; turn++; used = 0; longest = next; next = 0; } st.n = turn; }
function may(st, area) { if (!st.c) return true; st.wait = (st.wait || 0) + 1; if (used < (area || tight || lite() ? 1 : 2) && st.wait > longest) { used++; return true; } next = Math.max(next, st.wait); return false; }
function folk(g, type, x, y, size, o = {}) {
  type = SAME[type] || type; const fig = figure(type); if (!fig) return false; const who = o.who, t = o.t || 0, box = typeof who === 'string' ? kept : near; let st = box.get(who); if (!st || t < st.t - .5 || st.type !== type) box.set(who, st = { type, c: st && st.c, seed: seeds++ * .618 % 1, act: 'idle', since: t, t, face: 0, turned: -9, look: -9, drawn: -9, b: { ...NONE }, hr: [...REST_R], hl: [...REST_L] });
  const area = !o.life, dt = clamp(t - st.t, 0, .1), q = { type, st, args: { t, pose: 'idle', p: 0, type, act: 'idle' }, to: 0 }; st.t = t; count(st);
  let act = area ? sense(st, who, type, t, q) : home(st, o.life, t, q); const told = area && o.act && o.act !== 'idle' ? o.act : null, go = told === 'run' || q.go; if (told && told !== 'run') act = 'told'; if (act !== st.act) start(st, act, q.at !== undefined && act === 'talk' ? Math.max(q.at, st.act === 'talk' ? st.since : q.at) : t); else if (act === 'talk' && q.at > st.since) st.since = q.at;
  const a = Math.max(0, t - st.since), base = type.replace('-calm', ''), b = { ...NONE }, own = go && !LIMB[type] && !HEROES[type] && type !== 'stag' && type !== 'spirit' && type !== 'faceless', r = rigNow(told === 'run' && own ? 'run' : told && M.COUNT[told] ? M.OLD[told] === 'cheer' ? 'cheer' : 'idle' : 'idle', 0, t); r.x = own ? r.x : 0; r.cast = 0; r.blink = (t * .31 + st.seed) % 1 < .04; r.bob = 0; if (!told) { r.sq = 1; r.head = 0; r.la = 0; }
  if (told) { q.args.act = told; q.args.p = o.p || 0; q.args.pose = M.OLD[told] || 'idle'; if (told === 'run' && !own) q.args.act = 'idle'; }
  if (go && !own) { const s = t * 12.5 + st.seed * 6; r.ll = wave(s) * .8; r.rl = -wave(s) * .8; r.la = -wave(s) * .6; r.ra = wave(s) * .4; r.tail = wave(s) * .25; r.ear = -.1; q.args.pose = 'walk'; b.hop = -abs(cos(s)) * 7; b.sy = 1 + abs(cos(s)) * .03; b.rot = .08; put(r, [23 - wave(s) * 9, -20], [-19 + wave(s) * 9, -20]); if (act === 'pass' || act === 'talk') DO[act](r, b, a, t, q); }
  else if (DO[act]) DO[act](r, b, a, t, q);
  else if (!told) { const L = WAIT[base] || PLAIN; L[0](r, b, t + st.seed * 20); const n = L.length - 1; if (n && !b.fixed) { const every = 6.5 + st.seed * 3, v = t + st.seed * every * 1.7 + 2.2, i = Math.floor(v / every), [long, f] = L[1 + (i + Math.floor(st.seed * 7)) % n], s = v - i * every; if (s < long) f(r, b, s / long, s); } if (base !== type) { b.hop *= .3; b.dx = 0; } }
  if (q.calm) { b.hop *= .2; b.dx *= .15; b.rot *= .6; b.sy = 1 + (b.sy - 1) * .6; }
  // Hands and body slide from one thing to the next.
  const ks = 1 - Math.exp(-dt * 20), R = r.R || REST_R, L = r.L || REST_L; for (const i of [0, 1]) { st.hr[i] += (R[i] - st.hr[i]) * ks; st.hl[i] += (L[i] - st.hl[i]) * ks; } for (const n of ['rot', 'sx', 'sy', 'dx']) b[n] = st.b[n] += (b[n] - st.b[n]) * (1 - Math.exp(-dt * 26));
  r.hr = st.hr.map(v => Math.round(v / 1.5) * 1.5); r.hl = st.hl.map(v => Math.round(v / 1.5) * 1.5); r.onR = LIMB[type] && Math.hypot(st.hr[0] - REST_R[0], st.hr[1] - REST_R[1]) > 3; r.onL = LIMB[type] && Math.hypot(st.hl[0] - REST_L[0], st.hl[1] - REST_L[1]) > 3; if (LIMB[type]) { r.ra = Math.atan2(18 - r.hr[0], r.hr[1] + 34) + .35; r.la = Math.atan2(-15 - r.hl[0], r.hl[1] + 34) - .3; }
  // They turn to whoever matters, and round again when it is over. A turn is a quick narrowing, not a jump.
  const way = b.fixed ? b.look : go || told ? (o.face === -1 ? -1 : 1) : (act !== 'idle' && q.to ? (q.to < 0 ? -1 : 1) : area && st.d < 4 && q.to ? (q.to < 0 ? -1 : 1) : (o.face === -1 ? -1 : 1)) * (act === 'idle' && b.look ? b.look : 1); if (!st.face) st.face = way; if (way !== st.face && t - st.turned > .25) { st.face = way; st.turned = t; } const tu = clamp((t - st.turned) / .14), turn = tu < 1 ? (tu < .5 ? -(1 - tu * 1.5) : tu * 1.5 - .5) : 1;
  const B = M.BOX[type] || M.BOX[base] || (LIMB[type] ? FOLKBOX : HEROES[type] ? HEROBOX : BOXES), z = size / 100 * (area || base !== 'knight' ? M.BIG[type] || 1 : 1), m = g.getTransform(), d = clamp(Math.ceil(Math.hypot(m.a, m.b) * (root.Art.still || 1) * z * (area ? 5 : 10) - .001) / (area ? 5 : 10), .4, 3), n1 = v => Math.round((v || 0) * 9), tick = go || told ? Math.floor(t * 15) : r.fx || q.args.act !== 'idle' ? Math.floor(t * 12) : BUSY[type] ? Math.floor(t * BUSY[type]) : 0;
  const key = [r.mood, r.mouth, r.blink, r.hr, r.hl, n1(r.head), n1(r.la), n1(r.ra), n1(r.ll), n1(r.rl), n1(r.tail), n1(r.ear), n1(r.hy / 9), tick, d, q.args.act].join(), gap = [.066, .09, .13][lite()] || .13; if (key !== st.key && (t - st.drawn > gap || t < st.drawn || !st.c) && may(st, area)) { st.wait = 0; st.key = key; st.drawn = t; paint(st, type, r, q.args, d, area, B); }
  const up = clamp(-b.hop / 70), dx = b.dx * z, dy = b.dy * z; if (area) oval(g, x + dx, y + dy + z, (M.TALL[type] < 50 ? 15 : type === 'stag' ? 56 : 33) * z * (1 - up), (M.TALL[type] < 50 ? 5 : 10) * z * (1 - up), 'rgba(6,16,24,.42)'); else oval(g, x + dx, y + dy, (/^(stag|starter)/.test(type) ? .58 : .34) * size * (M.BIG[type] || 1) * (1 - up), size * .11, 'rgba(8,20,26,.38)');
  g.save(); g.translate(x + dx, y + dy + b.hop * z); g.scale(st.face * turn * z, z); g.rotate(b.rot); g.scale(b.sx, b.sy); g.drawImage(st.c, -B[2], -B[3], B[0], B[1]); g.restore();
}
const actor0 = root.Art.actor; root.Art.actor = (g, type, x, y, s, o) => o && o.who && figure(SAME[type] || type) ? folk(g, type, x, y, s, o) : actor0(g, type, x, y, s, o); root.Art.folk = folk; root.ArtFolk = { WAIT, DO, LIMB, near, kept };
})(typeof window === 'undefined' ? globalThis : window);
