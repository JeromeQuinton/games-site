// Storms. Each region has its own: a leafy downpour in Sunleaf, hail in Glasswind Pass, copper rain and sparks over Thunderworks, and in Silent Reach a storm with no sound, where the rain goes up.
// Looks only. Lightning is drawn behind the islands, so it can never cover a thorn: it shows them up instead.
(function (root) {
if (!root.Art || !root.Feel) return; const A = root.Art, F = root.Feel, { mix, disc, canvas, rnd } = A, TAU = Math.PI * 2, clamp = root.Core.clamp;
// veil: the air, top to bottom. cloud: back to front. bolt and glow: the lightning. drop, len, thick, fall (less than nothing goes up), lean: the rain. land: what a drop does on the road.
const LOOK = [
  { veil: ['#143040', '#3d7468', '#b9c27a'], cloud: ['#4f8078', '#2f5a5e', '#1b3c48'], rim: '#b9d8a0', bolt: '#fffbe0', glow: '#ffe267', drop: '#f2fff2', len: 1.25, thick: 1.15, fall: 1.25, lean: -.2, land: 'splash', leaves: 1, branch: 5, jag: .05 },
  { veil: ['#1f2c6c', '#6a86cc', '#b4c8f0'], cloud: ['#7f98d6', '#4f68b0', '#303f86'], rim: '#dcecff', bolt: '#ffffff', glow: '#8fe4ff', drop: '#ffffff', len: .42, thick: 1.9, fall: 1.5, lean: -.22, land: 'hail', branch: 3, jag: .085 },
  { veil: ['#2a1040', '#8a3a66', '#f08a5c'], cloud: ['#8a4470', '#5c2a5e', '#361848'], rim: '#ffb27a', bolt: '#fff4d8', glow: '#ff9a3d', drop: '#ffd9a8', len: 1.05, thick: 1.2, fall: 1.35, lean: -.16, land: 'spark', embers: 1, branch: 4, jag: .07 },
  { veil: ['#091a44', '#235a84', '#6cc4c0'], cloud: ['#2f6a90', '#1b4470', '#102a54'], rim: '#8ff0e0', bolt: '#eafffb', glow: '#5ff0d8', drop: '#b8fff2', len: 1.3, thick: 1, fall: -.5, lean: .05, land: 'ring', branch: 2, jag: .03, slow: 1 }
];
let made = false, wood = false, zone = 0, L = LOOK[0], on = false, tone = c => c, dark = 0, flash = 0, glowAt = .5, bolts = [], next = 0, at = -9, near = 0, blow = 0, seed = 1, now = 0, wide = 2.6, last = -9, sheets = {};
// How the hour changes a colour comes from weather.js.
function begin(z, dim, late) { zone = z; L = LOOK[z] || LOOK[0]; on = true; made = false; if (typeof innerWidth === 'number') wide = innerWidth / innerHeight || 2.6; tone = dim; dark = late ? .3 : 0; flash = near = blow = 0; bolts = []; next = 2.4; at = -9; last = -9; now = 0; seed = 7 + z * 31; }
const stop = () => { on = false; near = blow = flash = 0; bolts = []; };
const chance = () => { const v = Math.sin(seed++ * 127.1 + zone * 31.7) * 43758.5453; return v - Math.floor(v); };

// ---- painted once: heaped clouds with a lit edge, the same clouds lit from inside, and slanting curtains of rain
function heap(w, h, k, lit) {
  const c = canvas(w, h), g = c.getContext('2d'), r = rnd(91 + k * 37 + zone * 11), T = L.cloud.map(q => mix(tone(q), '#0a0c28', dark * .5)), n = k ? 2 : 1; g.setTransform(1, 0, 0, 1, 0, 0);
  for (let j = 0; j < n; j++) { const back = k + j, base = h * (k ? .34 - j * .16 : .52), col = lit ? mix(T[back], L.glow, .62 - j * .14) : T[back], rim = lit ? L.bolt : mix(T[back], L.rim, .5), step = h * .23, m = Math.round(w / step), lumps = []; for (let i = 0; i < m; i++) lumps.push([(i + r() * .5) / m * w, base + (r() - .35) * h * .16, step * (.62 + r() * .55)]);
    for (const [dy, fill] of [[h * .022, rim], [0, col]]) { g.fillStyle = fill; g.beginPath(); g.rect(0, 0, w, base + dy); for (const [x, y, R] of lumps) for (const o of [-w, 0, w]) { g.moveTo(x + o + R, y + dy); g.arc(x + o, y + dy, R, 0, TAU); } g.fill(); }
    // A few paler folds, so the heap has a shape.
    g.globalAlpha = lit ? .5 : .28; g.fillStyle = rim; for (const [x, y, R] of lumps) if (r() < .5) { const Y = y - R * .5; g.beginPath(); g.ellipse(x, Y, R * .62, R * .1, 0, 0, Math.PI); g.fill(); } g.globalAlpha = 1; }
  return c;
}
function sheet(id, W, H) {
  const key = id + zone + ':' + W + 'x' + H + dark + tone('#808080'); if (sheets[id] && sheets[id].key === key) return sheets[id].c; const w = Math.round(W), h = Math.round(H * .5); let c;
  if (id === 'veil') { c = canvas(W, Math.round(H)); const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); const r = rnd(5 + zone); for (let i = 0; i < 9; i++) { const x = (i + r()) / 9 * W, b = W * (.05 + r() * .07), a = Math.round((.08 + r() * .1) * 255).toString(16).padStart(2, '0'), q = g.createLinearGradient(0, H * .2, 0, H * .95), col = tone(L.drop); q.addColorStop(0, col + '00'); q.addColorStop(.35, col + a); q.addColorStop(1, col + '00'); g.fillStyle = q; const s = L.lean * H; g.beginPath(); g.moveTo(x, H * .2); g.lineTo(x + b, H * .2); g.lineTo(x + b + s, H); g.lineTo(x + s, H); g.fill(); } }
  else c = heap(w, h, id[0] === 'f' ? 0 : 1, id[1] === 'l');
  if (sheets[id]) sheets[id].c.width = 1; sheets[id] = { key, c }; return c;
}
// Everything a storm needs is painted before the ride moves off, not when the first bolt falls.
const ready = (W, H) => { for (const id of ['f', 'n', 'fl', 'nl', 'veil']) sheet(id, W, H); };

// ---- lightning
function strike(big, time = now, calm = F.calm) {
  if (time - last < 1.7) return; last = time; const x = big ? .6 + chance() * .28 : .08 + chance() * .86; glowAt = x; flash = calm ? (big ? .3 : .16) : big ? 1 : .42; if (calm || F.lite && !big) return;
  // One jagged line with side branches, kept as a path. In Silent Reach it bends and doesn't break.
  const p = new Path2D(), thin = new Path2D(), n = big ? 11 : 8, top = .16, end = big ? .92 : .6 + chance() * .16, P = [[x, top]]; for (let i = 1; i <= n; i++) P.push([x + ((chance() - .5) * L.jag * 2.4 + (i / n) * (chance() - .3) * .12) / wide, top + (end - top) * i / n]);
  const trace = (q, line) => { const pts = line.map(v => [v[0] * wide, v[1]]); q.moveTo(pts[0][0] * 100, pts[0][1] * 100); for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; if (L.slow) q.quadraticCurveTo(a[0] * 100 + (i % 2 ? 2.4 : -2.4), (a[1] + b[1]) * 50, b[0] * 100, b[1] * 100); else q.lineTo(b[0] * 100, b[1] * 100); } }; trace(p, P);
  for (let k = 0; k < (big ? L.branch : 1); k++) { const i = 2 + Math.floor(chance() * (n - 5)), s = k % 2 ? 1 : -1, Q = [P[i]]; for (let j = 1; j < 5; j++) { const q = Q[j - 1]; Q.push([q[0] + s * (.03 + chance() * .075) / wide, q[1] + .02 + chance() * .055]); } trace(thin, Q); }
  bolts.push({ p, thin, t: time, big }); if (bolts.length > 2) bolts.shift(); if (root.Sound && root.Sound.thunder) root.Sound.thunder(big ? 1 : .35, zone);
}
function draw(g, W, H) {
  g.lineCap = g.lineJoin = 'round'; for (const b of bolts) { const u = now - b.t, T = L.slow ? .95 : .5; if (u < 0 || u > T) continue; const a = 1 - u / T, k = b.big ? 1 : .6; g.save(); g.scale(H / 100, H / 100); for (const [c, wd, al] of [[L.glow, 15, .28], [L.glow, 6, .75], [L.bolt, 2.6, 1]]) { g.strokeStyle = c; g.globalAlpha = al * Math.min(1, a * 1.7); g.lineWidth = wd * k * (.45 + a * .55) * .75; g.stroke(b.p); if (wd < 9) { g.lineWidth *= .5; g.stroke(b.thin); } } g.restore(); } g.globalAlpha = 1;
}
// Among great trunks the sky is hardly seen, so there the lightning stands between the trees and lights them.
function among(g, W, H) { if (!on || !wood) return; if (flash > .02) { A.halo(g, W * glowAt, H * .3, H * .8, L.glow, flash * .55); } draw(g, W, H); }
// Clouds and slanting curtains stand still, so weather.js paints them into its sky once. They're drawn again only while lightning is behind them or lighting them.
const low = H => -Math.round(H * .05); function still(g, W, H) { g.drawImage(sheet('f', W, H), 0, 0); g.drawImage(sheet('veil', W, H), 0, 0); g.drawImage(sheet('n', W, H), 0, low(H)); }
// Behind the islands, straight after the sky. Nothing at all to draw between flashes.
function sky(g, W, H, trunks) {
  if (!on) return; wide = W / H; wood = !!trunks; if (!made) { made = true; ready(W, H); } const live = flash > .02 || bolts.some(b => now - b.t < 1); if (!live) return;
  if (flash > .02) { g.globalAlpha = flash * .62; g.fillStyle = mix(L.glow, L.veil[1], .25); g.fillRect(0, 0, W, H); g.globalAlpha = 1; A.halo(g, W * glowAt, H * .22, H * .85, L.glow, flash * .9); }
  if (!F.lite && flash > .2) { g.globalAlpha = flash; g.drawImage(sheet('fl', W, H), 0, 0); g.globalAlpha = 1; }
  // Among great trunks the near clouds are hidden anyway.
  if (wood) return; draw(g, W, H); g.drawImage(sheet('n', W, H), 0, low(H)); if (flash > .02) { g.globalAlpha = flash * .85; g.drawImage(sheet('nl', W, H), 0, low(H)); g.globalAlpha = 1; }
}
// Once a picture. Between gusts there is lightning a long way off; the big one comes with the gust.
function pass(dt, calm) { if (!on || !dt) return; now += dt; flash = Math.max(0, flash - dt * (calm ? .5 : L.slow ? 1.3 : 2.6) * (.35 + flash)); if (flash < .01) flash = 0; blow += (near * (calm ? .3 : 1) - blow) * Math.min(1, dt * 5); next -= dt; if (next <= 0 && near < .1) { next = 4.2 + chance() * 4.6; strike(chance() < .4, now, calm); } }
// What storm.js counts down to: how close the next gust is.
function gust(q, S, calm) { if (!on || !q || q.over || S.mode !== 'run') { near = 0; return; } const left = q.next - S.t, since = S.t - (q.at == null ? -9 : q.at); near = left < 1.4 ? 1 - Math.max(0, left) / 1.4 : since < .6 ? 1 - since / .6 : 0; if (q.at != null && q.at !== at) { at = q.at; if (since < .3) { last = -9; strike(true, now, calm); next = 4 + chance() * 3; } } }
root.Tempest = { LOOK, begin, stop, ready, still, sky, among, pass, gust, strike, get look() { return L; }, get on() { return on; }, get flash() { return on ? flash : 0; }, get blow() { return on ? blow : 0; }, get zone() { return zone; } };
})(typeof window === 'undefined' ? globalThis : window);
