// Hollow, the lantern stag, on the Rush run of his own course. He has just stood up, the light he was missing is running off down the road, and he comes bounding after it.
(function (root) {
// His way down the sky: he leaps up from below the antlers you left by, follows the fireflies, then keeps to the road. [x, height of the ground under him]
const WAY = [[516, 24], [534, 19], [548, 9], [560, -1], [574, -3], [588, -4], [600, 1], [612, 5], [641, 5], [681, 9], [712, 11], [735, 14], [746, 20], [757, 24], [770, 26], [783, 30], [792, 36], [806, 40], [840, 41]];
let leap = 0; const path = x => { leap = 0; let i = 1; while (i < WAY.length - 1 && WAY[i][0] < x) i++; const [a, b] = WAY[i - 1], [c, d] = WAY[i], u = Math.max(0, Math.min(1, (x - a) / (c - a))); return b + (d - b) * u * u * (3 - 2 * u); };
root.GiantChase.add('hollow', { giant: 'hollow', region: 3, from: 528, to: 756, v: 13.55, far: 19, back: 18, sweet: 3, wait: 556, path, call: 'Hollow is awake and wants to race! Outrun him!', won: 'What a run! He is wide awake now! +1 light and 40 sparks', hit: 'He caught you. Smooth landings outrun him', lost: 'Over you he goes! No bumps next time wins a light' });
if (!root.document) return;

// ---- pictures
const A = root.Art, { leaf, disc, CREAM, INK, LIGHT } = A, { shine: halo, sight } = root.GiantChase, TAU = Math.PI * 2, clamp = root.Core.clamp, mix = (a, b, u) => a + (b - a) * u;
const COAT = '#4a69d2', LITE = '#7fa8f6', DARK = '#26357c', PALE = '#dfe8ff', BONE = '#f7e4b4', GLOW = '#fff3a8', FAR = '#33489f';
const curve = (g, a, b, c, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(b[0], b[1], c[0], c[1]); g.stroke(); };
// A run of keys [u, a, b, c ...], smoothed between.
const keys = (K, u) => { let i = 1; while (i < K.length - 1 && K[i][0] < u) i++; const p = K[i - 1], q = K[i], v = clamp((u - p[0]) / (q[0] - p[0]), 0, 1), e = v * v * (3 - 2 * v); return p.map((a, n) => mix(a, q[n], e)); };
// One leg from the hip. p: where it is in the stride. When he leaps, fore legs reach ahead and hind legs trail.
function leg(g, x, y, p, fore, near, k, fly) {
  const run = Math.cos(p), up = Math.max(0, -Math.sin(p)); let a = run * 1.1 + .3, b = a - .35 - up * 1.3; if (!fore) { a = run * .8 - .1; b = a - .5 - up * 1.1; }
  if (fly) { a = mix(a, fore ? 1.25 : -1, fly); b = mix(b, fore ? .75 : -1.35, fly); }
  const L = 9.4, kx = x + Math.sin(a) * L, ky = y + Math.cos(a) * L, hx = kx + Math.sin(b) * 9, hy = ky + Math.cos(b) * 9, c = near ? COAT : FAR;
  for (const [o, col] of [[.5, INK], [0, c]]) { const nx = Math.cos(a), ny = -Math.sin(a), mx = Math.cos(b), my = -Math.sin(b), w = 3.6 + o, v = 1.55 + o, z = 1.05 + o; g.fillStyle = col; g.beginPath(); g.moveTo(x + nx * w, y + ny * w); g.lineTo(kx + nx * v, ky + ny * v); g.lineTo(kx - nx * v, ky - ny * v); g.lineTo(x - nx * w, y - ny * w); g.closePath(); g.fill(); if (!o) disc(g, x, y, w, col); disc(g, kx, ky, v, col); g.beginPath(); g.moveTo(kx + mx * v, ky + my * v); g.lineTo(hx + mx * z, hy + my * z); g.lineTo(hx - mx * z, hy - my * z); g.lineTo(kx - mx * v, ky - my * v); g.closePath(); g.fill(); }
  disc(g, x - .3, y - .7, 4, c); g.save(); g.translate(hx, hy); g.rotate(-b); g.fillStyle = INK; g.beginPath(); g.roundRect(-1.9, -.7, 4.2, 3.2, .8); g.fill(); g.fillStyle = near ? CREAM : '#a9b6e6'; g.beginPath(); g.roundRect(-1.4, -.25, 3.2, 2.2, .5); g.fill(); g.restore();
  halo(g, kx, ky, 3.4, GLOW, .7); disc(g, kx, ky, .7, GLOW);
}
// One antler: a long beam swept back and up, and tines standing on it, each with a lantern at its tip.
const BEAM = [[0, 0], [-2.4, -3.4], [-.8, -6], [4, -7.4]], TINES = [[.22, 3, -3.4], [.5, 6.4, -4.6], [.36, -6.4, -4.8], [.72, -3, -8.2]];
const at = u => { const v = 1 - u, q = [0, 1].map(n => v * v * v * BEAM[0][n] + 3 * v * v * u * BEAM[1][n] + 3 * v * u * u * BEAM[2][n] + u * u * u * BEAM[3][n]); return q; };
function antler(g, x, y, s, r, near, time, lit) {
  g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); const tips = [BEAM[3]].concat(TINES.map(q => [q[1], q[2]]));
  for (const [o, c] of [[.75, INK], [0, near ? BONE : '#b9a778']]) { g.strokeStyle = c; g.lineWidth = 1.15 + o; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(...BEAM[1], ...BEAM[2], ...BEAM[3]); g.stroke(); for (const [u, tx, ty] of TINES) { const p = at(u); curve(g, p, [tx * .8 + p[0] * .2, p[1] + .1], [tx, ty], c, .8 + o); } }
  tips.forEach(([a, b], i) => { const sw = Math.sin(time * 9 + i * 1.9) * .28; halo(g, a, b + 1.2, 3.3 + lit * 1.8 + Math.sin(time * 6 + i * 2) * .3, LIGHT, near ? .95 : .7); g.save(); g.translate(a, b); g.rotate(sw - r); g.fillStyle = INK; g.beginPath(); g.roundRect(-1, .05, 2, 2.6, .6); g.fill(); g.fillStyle = near ? '#ffd45a' : '#eab54a'; g.beginPath(); g.roundRect(-.7, .5, 1.4, 1.8, .4); g.fill(); disc(g, 0, 1.45, .42, '#ffffff'); g.fillStyle = BONE; g.fillRect(-.85, .1, 1.7, .4); g.restore(); }); g.restore();
}
function draw(g, x, y, tilt, time, front, close) {
  // Up and away he grows small. fly: how much he is stretched out in the great leap.
  const [, k, fly] = leap ? keys([[0, 1, 0], [.12, .9, .6], [.3, .54, 1], [.48, .44, 1], [.66, .4, 0], [1, .24, 0]], leap) : [0, 1, 0]; if (front && leap) return;
  const w = time * 9.5, s = Math.sin(w), bob = s * .75 * (1 - fly); g.save(); g.lineJoin = g.lineCap = 'round'; g.translate(x, y); g.scale(k, k); g.rotate(tilt + Math.cos(w) * .035 * (1 - fly)); g.translate(0, bob);
  // Most of him is behind the edge of the screen in a chase: a leg, tail or light nobody can see is left out.
  const [L, R, T, B] = sight(g), legs = near => { if (L < -18) leg(g, -42, 10, w + (near ? 2.6 : 3.3), 0, near, k, fly); leg(g, -17, 9, w + (near ? 0 : .8), 1, near, k, fly); };
  if (front) { legs(1); g.restore(); return; }
  if (leap) for (let i = 0; i < (root.Feel && root.Feel.lite ? 11 : 26); i++) { const u = (i * .618 + time * .5) % 1, px = -44 - u * 46, py = 6 + Math.sin(i * 2.4) * 11 * (1 - u * .4) + u * 5; if (px + 3 < L || px - 3 > R || py + 3 < T || py - 3 > B) continue; halo(g, px, py, 3 * (1 - u), i % 2 ? LIGHT : LITE, (1 - u) * .9); disc(g, px, py, .75 * (1 - u), CREAM); }
  halo(g, -9, -7, 17, LIGHT, .55 + leap * .3); legs(0); antler(g, -8.4, -3.6, .92, .42, 0, time, leap ? 1 : 0);
  // Tail
  if (L < -40) for (const [q, c] of [[7.4, INK], [6.4, CREAM]]) leaf(g, -50, 2, q, 2.2, 3.5 + s * .3, c);
  const body = o => { g.beginPath(); g.moveTo(-8 + o, 4.5); g.bezierCurveTo(-9.6 + o, 7, -8.6 + o, 10, -11, 14 + o); g.bezierCurveTo(-16, 18 + o, -26, 15.5 + o, -35, 13 + o); g.bezierCurveTo(-42, 17 + o, -51 - o, 14, -51 - o, 5); g.bezierCurveTo(-51 - o, -1 - o, -45, -2.6 - o, -38, -.8 - o); g.bezierCurveTo(-32, .6 - o, -27, .6 - o, -22, -1.4 - o); g.bezierCurveTo(-16, -3 - o, -13, -3.4 - o, -9.5, -5 - o); g.closePath(); };
  g.fillStyle = INK; body(.5); g.fill(); g.fillStyle = COAT; body(0); g.fill(); g.save(); body(0); g.clip();
  g.fillStyle = DARK; g.beginPath(); g.ellipse(-34, 17.5, 20, 5, 0, 0, TAU); g.fill(); g.strokeStyle = LITE; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-9.5, -5); g.bezierCurveTo(-13, -3.4, -16, -3, -22, -1.4); g.bezierCurveTo(-27, .6, -32, .6, -38, -.8); g.bezierCurveTo(-45, -2.6, -51, -1, -51, 5); g.stroke();
  // Lights in his coat
  for (let i = 0; i < 15; i++) { const a = -13.5 - i * 2.5, b = 1.6 + (i * 5 % 4) * 2.3; if (a + 3 < L) break; halo(g, a, b, 2.6, GLOW, .8); disc(g, a, b, .5 + i % 3 * .2, GLOW); } g.restore();
  // The pale ruff on his chest, blowing back
  for (const [o, c] of [[.45, INK], [0, PALE]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-7.4 + o, 3.6 - o); for (let i = 0; i < 5; i++) { const a = -8 - i * .75, b = 6 + i * 2.2; g.quadraticCurveTo(a + 1.4 + o, b - .6, a - 2.6 - Math.sin(time * 12 + i) * .5, b + 1 + o); g.lineTo(a - .3 + o, b + .5); } g.quadraticCurveTo(-15.6 - o, 9, -12.6 - o, 3 - o); g.closePath(); g.fill(); }
  // Ears, streaming
  for (const [q, h, c] of [[6.2, 1.7, INK], [5.4, 1.25, COAT], [4, .6, '#ffb3cf']]) leaf(g, -9.4, -2.6, q, h, 3.35 + s * .16, c);
  const head = o => { g.beginPath(); g.moveTo(-11 - o, 1); g.bezierCurveTo(-11 - o, -4.6 - o, -7, -5.8 - o, -4.8, -3.6 - o); g.quadraticCurveTo(-2.6, -1.7 - o, -.7, -1.5 - o); g.bezierCurveTo(.9 + o, -1.3 - o, .8 + o, 1.7 + o, -1, 2.1 + o); g.quadraticCurveTo(-4, 2.6 + o, -5.6, 4.5 + o); g.bezierCurveTo(-8, 6.6 + o, -11 - o, 5, -11 - o, 1); g.closePath(); };
  // Mouth open: out of breath and delighted.
  const m = 1.2 + close * .9 + Math.sin(time * 11) * .25; g.fillStyle = INK; g.beginPath(); g.moveTo(-.3, 1.2); g.quadraticCurveTo(-.6, 2.6 + m, -3, 2.8 + m); g.quadraticCurveTo(-6, 4.4 + m * .3, -7, 3); g.closePath(); g.fill();
  g.fillStyle = INK; head(.45); g.fill(); g.fillStyle = COAT; head(0); g.fill(); g.save(); head(0); g.clip(); g.fillStyle = PALE; g.beginPath(); g.ellipse(-1, 1.5, 3.4, 2.4, .1, 0, TAU); g.fill(); g.strokeStyle = LITE; g.lineWidth = .9; g.beginPath(); g.moveTo(-9.6, -4.2); g.bezierCurveTo(-7, -5.6, -5.6, -4.4, -4.8, -3.6); g.quadraticCurveTo(-2.6, -1.7, -.7, -1.5); g.stroke(); g.restore();
  g.fillStyle = '#ff7a8f'; g.beginPath(); g.ellipse(-2.9, 2.5 + m * .72, 1.5, .5, .1, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.ellipse(.1, -.5, 1, .8, .3, 0, TAU); g.fill(); disc(g, .3, -.8, .25, '#ffffff');
  g.fillStyle = '#ff9ccb99'; g.beginPath(); g.ellipse(-6.6, 2.1, 1.3, .8, 0, 0, TAU); g.fill();
  const blink = Math.sin(time * 1.9) > .985 ? .12 : 1; g.save(); g.translate(-6.3, -1.1); halo(g, 0, 0, 4, GLOW, .7); g.scale(1, blink); disc(g, 0, 0, 1.95, INK); disc(g, 0, 0, 1.62, GLOW); disc(g, .42, .12, 1.12, INK); disc(g, .05, .6, .2, '#ffffff'); disc(g, .82, -.2, .32, '#ffffff'); g.restore(); for (const [a, b] of [[-1.6, -1.1], [-2, -.4]]) curve(g, [-6.3 + a, -1.1 + b], [-6.6 + a, -1.2 + b], [-7 + a, -1.7 + b], INK, .34); curve(g, [-7.8, -3.7], [-6.3, -4.7], [-4.9, -3.5], INK, .36);
  antler(g, -8.6, -4, 1, .08, 1, time, leap ? 1 : 0); g.restore();
}
// One enormous leap clean over you, and away across the stars, small and bright. He is placed from where you are, so he always clears your head.
function exit(u, x0, y0, S, C) { if (u < 0) return [S.x - 90, y0, 0]; const [, dx, dy, tilt] = keys([[0, x0 - C.giant.to, 0, 0], [.12, 2, -2, -.25], [.32, 16, -9.4, .12], [.5, 24, -1, .1], [.72, 25, -4, -.08], [1, 46, -16, -.3]], u), y = path(S.x) - 3.8 + dy; leap = Math.max(u, .001); return [S.x + dx, y, tilt]; }
root.GiantChase.look('hollow', { draw, exit, y: 3.4 });
})(globalThis);
