// Lodestone Hall's giant chase: one of Old Thrum's spare hands has got loose. It runs on its fingers, all by itself, like a clockwork toy the size of a house.
// He is asleep and knows nothing about it. It only wants to play.
(function (root) {
const NOSE = 5, soft = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
root.GiantChase.add('lode', { giant: 'hand', region: 2, from: 601, to: 856, early: 47, v: 14.95, far: 15, back: 10,
  // Over the long gap you hang from the ceiling, so it climbs after you. On the steep hill it keeps low.
  lift: x => 10 * soft((x - 695) / 75) * (1 - soft((x - 783) / 26)) - 3 * soft((x - 808) / 16), call: 'A giant hand is loose! Outrun it!', won: 'You outran the hand! +1 light and 40 sparks', hit: 'It caught you. Smooth landings outrun it', lost: 'Off it goes! No bumps next time wins a light' });
if (!root.document) return;

// ---- pictures. Inside the drawing the road is at y = 0 and the leading fingertip reaches x = 0.
const A = root.Art, { disc, CREAM, INK } = A, { shine: halo, sight, reach: closing, few } = root.GiantChase, TAU = Math.PI * 2, clamp = root.Core.clamp, mix = (a, b, u) => a + (b - a) * u, ease = u => u * u * (3 - 2 * u);
const COPPER = '#e0703a', LIT = '#ffb27a', SHADE = '#a8431f', FAR = '#7d3230', FARLIT = '#a84d3c', BRASS = '#ffb52e', GOLD = '#ffe08a', TEAL = '#2fa39a', DEEP = '#1d6f78', EMBER = '#ffd23f', LIVE = '#7df9ff';
const path = (g, P) => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); }, line = (g, P, c, w) => { g.strokeStyle = c; g.lineWidth = w; path(g, P); g.stroke(); };
const rivet = (g, x, y, r = .34) => { disc(g, x, y + .1, r + .12, SHADE); disc(g, x, y, r, GOLD); };
function cog(g, x, y, r, n, a, col) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); for (let i = 0; i < n; i++) for (const [u, k] of [[0, .82], [.14, 1], [.46, 1], [.6, .82]]) { const b = (i + u) / n * TAU; g.lineTo(Math.cos(b) * r * k, Math.sin(b) * r * k); } g.closePath(); g.fill(); g.restore(); }
// The winding key, seen face on, turning in the side of the wrist. It glows brighter as the hand gains on you.
function key(g, x, y, r, a, glow) {
  halo(g, x, y, r * 2.7, '#ff8a2a', .55 + glow * .45); cog(g, x, y, r + .45, 12, a * .5, INK); cog(g, x, y, r, 12, a * .5, BRASS); disc(g, x, y, r * .7, INK); disc(g, x, y, r * .6, '#ff6a2a'); disc(g, x, y, r * .4, EMBER);
  // Two solid wings, so it can never look like a pair of eyes.
  g.save(); g.translate(x, y); g.rotate(a); for (const [k, c] of [[.16, INK], [0, GOLD]]) { g.fillStyle = c; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(0, -r * (.13 + k)); g.lineTo(d * r * (1.05 + k * .8), -r * (.42 + k)); g.quadraticCurveTo(d * r * (1.4 + k), 0, d * r * (1.05 + k * .8), r * (.42 + k)); g.lineTo(0, r * (.13 + k)); g.closePath(); g.fill(); } } line(g, [[-r * .95, 0], [r * .95, 0]], '#c9741c', r * .13); g.restore();
}
// One finger from knuckle K to tip T: two riveted pipes, a warm joint and a brass thimble. The joint always bends up and forward.
function finger(g, K, T, a, b, w, far) {
  const dx = T[0] - K[0], dy = T[1] - K[1], d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + .3, a + b - .05), q = Math.atan2(dy, dx), h = q - Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), M = [K[0] + Math.cos(h) * a, K[1] + Math.sin(h) * a];
  T = [K[0] + Math.cos(q) * d, K[1] + Math.sin(q) * d - w * .5]; const c = far ? FAR : COPPER, l = far ? FARLIT : LIT, br = far ? '#b8703a' : BRASS, at = u => [mix(M[0], T[0], u), mix(M[1], T[1], u)], n = Math.hypot(T[0] - M[0], T[1] - M[1]) || 1, nx = -(T[1] - M[1]) / n, ny = (T[0] - M[0]) / n;
  line(g, [K, M, T], INK, w + .95); line(g, [K, M], c, w); line(g, [M, T], c, w * .92); line(g, [[K[0] + .2, K[1] - w * .27], [M[0], M[1] - w * .27]], l, w * .16); line(g, [[at(.15)[0] - nx * w * .26, at(.15)[1] - ny * w * .26], [at(.5)[0] - nx * w * .26, at(.5)[1] - ny * w * .26]], l, w * .15);
  // Thimble and its collar.
  line(g, [at(.68), T], INK, w * 1.2 + .5); line(g, [at(.68), T], br, w * 1.14); g.lineCap = 'butt'; const s = at(.55), e = at(.63); line(g, [s, e], INK, w * 1.36 + .5); line(g, [[mix(s[0], e[0], .25), mix(s[1], e[1], .25)], [mix(s[0], e[0], .75), mix(s[1], e[1], .75)]], far ? '#8a4a2c' : GOLD, w * 1.36); g.lineCap = 'round';
  if (!far) { line(g, [[at(.8)[0] - nx * w * .3, at(.8)[1] - ny * w * .3], [at(.98)[0] - nx * w * .3, at(.98)[1] - ny * w * .3]], CREAM, w * .17); halo(g, M[0], M[1], w * 1.1, '#ff9d3c', .7); }
  disc(g, M[0], M[1], w * .56 + .34, INK); disc(g, M[0], M[1], w * .54, br); line(g, [[M[0] - Math.cos(h) * w * .28, M[1] - Math.sin(h) * w * .28], [M[0] + Math.cos(h) * w * .28, M[1] + Math.sin(h) * w * .28]], far ? '#7a3a28' : SHADE, w * .17);
}
// Knuckle, pipe lengths, thickness, place in the gallop. The first three are on your side of the road, the last two beyond it.
const FINGERS = [{ k: [-10.6, -9.4], a: 7.8, b: 9, w: 2.5, p: 0 }, { k: [-15, -9.2], a: 7.6, b: 8.8, w: 2.5, p: .5 }, { k: [-22, -7], a: 5, b: 6, w: 2.8, p: .2, r: [5, -2.6], up: 2 }, { k: [-11.4, -11], a: 8.2, b: 9.6, w: 2.3, p: .74, far: 15 }, { k: [-17, -10.4], a: 7.4, b: 8.8, w: 2.1, p: .24, far: 1 }];
const BEAT = 1.75, DOWN = .4;
// Where a fingertip is: planted and pushing back for the first DOWN of its turn, then lifted and thrown forward.
const tip = (f, time) => { const u = ((time * BEAT + f.p) % 1 + 1) % 1, [a, b] = f.r || [10.6, -1.4], v = (u - DOWN) / (1 - DOWN); return u < DOWN ? [f.k[0] + mix(a, b, u / DOWN), 0, u / DOWN] : [f.k[0] + mix(b, a, ease(v)), -Math.sin(v * Math.PI) * (f.up || 3.6), -1]; };
// Reaching out after you in the leap, then paddling at the air.
const reach = (f, i, time, u) => { const q = clamp((u - .2) * 6, 0, 1), s = Math.sin(time * 15 + i * 1.7) * 2.6 * q; return [f.k[0] + (i === 2 ? 5 : 13.5) - q * 3, f.k[1] + [-4.5, 1, 8, -8, -1.5][i] + 2 + s]; };
const palm = (g, k) => { g.beginPath(); g.moveTo(-6 + k, -9.6); g.bezierCurveTo(-6 + k, -13.6 - k, -10, -15.4 - k, -14, -15.3 - k); g.bezierCurveTo(-18, -15.2 - k, -21, -14 - k, -24 - k, -12.8 - k); g.lineTo(-24 - k, -5.8 + k); g.bezierCurveTo(-20, -4.4 + k, -13, -4.6 + k, -9.5, -5.8 + k); g.bezierCurveTo(-7, -6.6 + k, -6 + k, -7.4, -6 + k, -9.6); g.closePath(); };
function puffs(g, x, y, time, n, back) { for (let i = 0; i < n; i++) { const u = (time * 1.3 + i / n) % 1; g.globalAlpha = (1 - u) * .7; disc(g, x - u * back + Math.sin(i * 3) * .5, y - u * 4.5, .7 + u * 2.3, i % 2 ? CREAM : '#ffd9b0'); } g.globalAlpha = 1; }
// The hand itself, all but the near fingers.
function hand(g, time, close) {
  const L = sight(g)[0];
  // The end of the chain that held it, streaming behind like a tail.
  for (let i = 9; i >= 0; i--) { const x = -29.5 - i * 1.9; if (x + 2 < L) continue; const y = -9 + Math.sin(time * 9 - i * .7) * i * .42; g.strokeStyle = INK; g.lineWidth = 1.15; g.beginPath(); g.ellipse(x, y, 1.25, i % 2 ? .35 : .85, 0, 0, TAU); g.stroke(); g.strokeStyle = '#b8c6e0'; g.lineWidth = .55; g.stroke(); }
  // Wrist and cuff.
  const bar = (x, y, w, h, c) => { g.fillStyle = INK; g.beginPath(); g.roundRect(x - .45, y - .45, w + .9, h + .9, 1.2); g.fill(); g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, .9); g.fill(); };
  if (L < -24) puffs(g, -28, -11, time, 5, 9); bar(-29.4, -12, 7, 5.4, DEEP); bar(-27.4, -14, 5.2, 9.6, TEAL); g.fillStyle = '#9ff0dc'; g.fillRect(-26.8, -13.5, 4, .7); for (const y of [-11.6, -9.2, -6.8]) rivet(g, -26.2, y);
  g.fillStyle = INK; palm(g, .5); g.fill(); g.fillStyle = COPPER; palm(g, 0); g.fill(); g.save(); palm(g, 0); g.clip();
  g.fillStyle = SHADE; g.beginPath(); g.ellipse(-16, -3.6, 15, 4.2, .03, 0, TAU); g.fill(); g.strokeStyle = LIT; g.lineWidth = .8; g.beginPath(); g.moveTo(-23, -12.3); g.bezierCurveTo(-18, -14.5, -11, -15.4, -7.4, -11.6); g.stroke();
  // Plates, and the fire inside showing at the seams.
  g.globalAlpha = .7 + .3 * Math.sin(time * 11); line(g, [[-13.2, -16], [-12.6, -10], [-14, -4]], '#7a2a18', .75); line(g, [[-13.2, -16], [-12.6, -10], [-14, -4]], EMBER, .3); g.globalAlpha = 1; for (const [x, y] of [[-11.4, -13.4], [-14.4, -13.8], [-22.4, -11.6], [-22.4, -7]]) rivet(g, x, y); g.restore();
  // A valve on the back of the hand, spitting steam on every stride.
  const j = Math.abs(Math.sin(time * BEAT * Math.PI)); g.fillStyle = INK; g.fillRect(-11.6, -17.2, 2.9, 2.6); g.fillStyle = BRASS; g.fillRect(-11.15, -16.8, 2, 2.2); line(g, [[-12, -17.2 - j * .5], [-8.3, -17.2 - j * .5]], INK, 1.1); line(g, [[-12, -17.2 - j * .5], [-8.3, -17.2 - j * .5]], TEAL, .5); puffs(g, -10.4, -17.6, time + .3, 4, 7);
  key(g, -19, -10.2, 3.7, time * (3.4 + close * 2.5), close);
}
function knuckle(g, f) { const [x, y] = f.k, r = f.w * .72; disc(g, x, y, r + .4, INK); disc(g, x, y, r, COPPER); g.strokeStyle = LIT; g.lineWidth = .5; g.beginPath(); g.arc(x, y, r * .62, Math.PI * 1.05, Math.PI * 1.75); g.stroke(); }
// Well played: a great copper thumb. x, y is the bottom of the cuff. u: 0 as it comes up, 1 when it has wound down.
function thumb(g, time, u) {
  const slow = clamp(1 - (u - .55) * 2.2, 0, 1), bar = (x, y, w, h, r, c) => { g.fillStyle = INK; g.beginPath(); g.roundRect(x - .5, y - .5, w + 1, h + 1, r + .4); g.fill(); g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  halo(g, 0, -13, 20, '#ff9d3c', .55); g.rotate(Math.sin(time * 5) * .05 * slow); puffs(g, -7, -5, time, 5, 6); bar(-4.6, -3, 9.2, 22, 1, DEEP); bar(-6, -5.6, 12, 5.4, 1, TEAL); g.fillStyle = '#9ff0dc'; g.fillRect(-5.2, -5, 10.4, .7); for (const x of [-4, 0, 4]) rivet(g, x, -2.6, .42);
  const lean = mix(.32, 0, slow); g.save(); g.translate(-3.2, -15); g.rotate(-.08 - lean); line(g, [[0, 2], [-.4, -8.4]], INK, 5.3); line(g, [[0, 2], [-.4, -8.4]], COPPER, 4.3); line(g, [[-.2, -5.6], [-.4, -8.4]], INK, 5.7); line(g, [[-.2, -5.8], [-.4, -8.4]], BRASS, 4.8); line(g, [[-1.7, -6], [-1.8, -8.2]], CREAM, .7); g.lineCap = 'butt'; line(g, [[-.2, -4.4], [-.1, -5.9]], INK, 6.1); line(g, [[-.2, -4.75], [-.1, -5.55]], GOLD, 5.6); g.lineCap = 'round'; line(g, [[-1.4, 1], [-1.5, -3.4]], LIT, .6); g.restore();
  bar(-7, -16.4, 13, 11.4, 3.4, COPPER); g.strokeStyle = LIT; g.lineWidth = .6; g.beginPath(); g.moveTo(-6, -8); g.lineTo(-6, -13); g.quadraticCurveTo(-5.8, -15.4, -3.4, -15.5); g.stroke();
  for (let i = 0; i < 4; i++) { const y = -15.5 + i * 2.75, x = [1, .5, .7, 1.4][i]; line(g, [[x, y + .6], [7.2 - i * .35, y + .6]], INK, 3.5); line(g, [[x, y + .6], [7.2 - i * .35, y + .6]], COPPER, 2.6); line(g, [[x + .2, y - .1], [6.6 - i * .35, y - .1]], LIT, .4); disc(g, x, y + .6, 1.15, BRASS); disc(g, x, y + .6, .45, SHADE); }
  key(g, -3.2, -10.4, 2.7, 9 * u - 5 * u * u, .5 * slow);
}

const UP = .4, SPOT = 905; let act = null; // the finish: where it was last put, and how far through it is
// Nearly got you: finger and thumb come together with a snap, always just short of your scarf. Gives each tip's place and how long since the last snap.
const pinch = (time, close) => { const r = closing(close), q = (time * 1.5) % 1, shut = q < .3 ? ease(q / .3) : 1 - ease(clamp((q - .42) / .58, 0, 1)), x = Math.min(3.4, 1.6 + (1 - close) * 14 - 2.4); return { r, q, x, y: -7, top: [x, -7 - 3.4 * (1 - shut)], low: [x - .4, -6 + 3 * (1 - shut)] }; };
function draw(g, x, y, tilt, time, front, close) {
  const u = act && act.x === x && act.y === y ? act.u : -1, lite = root.Feel && root.Feel.lite; g.save(); g.translate(x, y); g.lineJoin = g.lineCap = 'round';
  if (u >= UP) { if (!front) { g.scale(.72, .72); thumb(g, time, (u - UP) / (1 - UP)); } g.restore(); return; }
  g.rotate(tilt); g.translate(0, NOSE); g.scale(.77, .77); const run = u < 0, w = time * BEAT * TAU, body = () => { if (run) { g.translate(-14, -9 + Math.sin(w + .6) * .75); g.rotate(Math.sin(w - .5) * .055); g.translate(14, 9); } };
  // The body rocks, the fingertips stay where they are planted.
  const rock = K => { if (!run) return K; const a = Math.sin(w - .5) * .055, X = K[0] + 14, Y = K[1] + 9; return [X * Math.cos(a) - Y * Math.sin(a) - 14, X * Math.sin(a) + Y * Math.cos(a) - 9 + Math.sin(w + .6) * .75]; };
  const nip = pinch(time, close), to = (T, q) => nip.r ? [mix(T[0], q[0], nip.r), mix(T[1], q[1], nip.r), nip.r > .4 ? -1 : T[2]] : T, at = (f, i) => !run ? reach(f, i, time, u) : i === 0 ? to(tip(f, time), nip.low) : i === 3 ? to(tip(f, time), nip.top) : tip(f, time);
  if (!front) { FINGERS.forEach((f, i) => { if (f.far) finger(g, rock(f.k), at(f, i), f.a, f.b, f.w, 1); }); g.save(); body(); g.translate(-2, 0); hand(g, time, close); g.restore(); g.restore(); return; }
  for (const i of [2, 1, 0]) { const f = FINGERS[i], T = at(f, i); finger(g, rock(f.k), T, f.a, f.b, f.w); g.save(); body(); knuckle(g, f); g.restore();
    // Iron on lodestone: a ring of blue light where each finger lands, and sparks off the back of it.
    if (run && T[2] >= 0) { const q = T[2]; g.globalAlpha = 1 - q; g.strokeStyle = LIVE; g.lineWidth = .4; g.beginPath(); g.ellipse(T[0], .1, 1.6 + q * 3.4, .5 + q * .7, 0, 0, TAU); g.stroke(); for (let k = 0; k < (lite ? 3 : 7); k++) { const s = 1.2 + (k * .37 % 1) * 1.6, sx = T[0] - q * 5 * s, sy = -q * (2 + k % 4 * 2.2) + q * q * 5; line(g, [[sx, sy], [sx + 1.1 * (1 - q), sy + .5 * (1 - q)]], k % 2 ? EMBER : CREAM, .34); } g.globalAlpha = 1; } }
  if (run && !(root.Feel && root.Feel.calm) && nip.r > .3 && nip.q > .28 && nip.q < .55) { const v = (nip.q - .28) / .27; g.globalAlpha = nip.r * (1 - v); for (let k = 0; k < 7; k++) { const a = k * TAU / 7 + .3, d = 1 + v * 2.4; line(g, [[nip.x + Math.cos(a) * d, nip.y + Math.sin(a) * d], [nip.x + Math.cos(a) * (d + 1.2), nip.y + Math.sin(a) * (d + 1.2)]], k % 2 ? CREAM : EMBER, .4); } g.globalAlpha = 1; }
  g.restore();
}
// After your last leap it jumps too, fingers out, falls short, and drops into the cloud. Then one great thumb comes up: well played.
function exit(u, x0, y0, C) {
  let x, y, tilt; const G = root.GiantChase;
  if (u < UP) { const v = u / UP; x = mix(x0, 868, v); y = y0 - Math.sin(clamp(v * 1.3, 0, 1) * Math.PI) * 5 + Math.pow(Math.max(0, v - .45), 2) * 190; tilt = mix(-.22, .5, ease(v)); if (v < .15) tilt *= v / .15; }
  else { const v = (u - UP) / (1 - UP), up = clamp(v / .2, 0, 1), k = 1 - Math.pow(1 - up, 3) * Math.cos(up * 5); x = SPOT; y = G.level(C, SPOT) + 3 + (1 - k) * 26 + Math.max(0, v - .8) * 30; tilt = 0; }
  return [x, y, tilt];
}
// The tall plants where the thumb comes up lie down for it, so nothing stands in front. Plants are only for looks.
const clear = (C, u) => { const k = 1 - soft((u - UP + .1) / .12); for (const p of C.pieces) if (p.spots && p.x1 > SPOT - 14 && p.x0 < SPOT + 10) for (const s of p.spots) if (s.back && s.x > SPOT - 14 && s.x < SPOT + 10) { s.full = s.full || s.s; s.s = s.full * k; } };
// Got away without a bump: the thumb throws a shower of brass stars.
function win(g, S, C, u, x, y, time) { const n = few(10, 24); for (let i = 0; i < n; i++) { const v = (u - UP - .06 - i % 3 * .05) / .3; if (v <= 0 || v >= 1) continue; const a = -Math.PI * (.08 + .84 * (i * .618 % 1)), d = (9 + i % 4 * 3) * (1 - Math.pow(1 - v, 2)), px = x + Math.cos(a) * d, py = y - 16 + Math.sin(a) * d + v * v * 9; g.save(); g.globalAlpha = Math.min(1, (1 - v) * 2.5); g.translate(px, py); g.rotate(time * 3 + i); g.fillStyle = [GOLD, EMBER, CREAM, LIVE][i % 4]; g.beginPath(); for (let k = 0; k < 10; k++) { const b = k * TAU / 10, r = k % 2 ? .42 : 1; g.lineTo(Math.cos(b) * r, Math.sin(b) * r); } g.closePath(); g.fill(); g.restore(); } g.globalAlpha = 1; }
// A long way off: it runs along the skyline on its fingertips, winding key turning, and hops off the end.
function far(g, v, time, col, H, C) {
  const x = 106 - v * 126, base = H * .74, hop = Math.pow(Math.max(0, Math.sin(v * 9.4)), 3) * 5, w = v * 60, y = base - hop - 7; g.save(); g.translate(x, y); g.scale(-1, 1); g.rotate(Math.sin(w) * .08);
  g.strokeStyle = col; g.lineWidth = 1.7; for (let i = 0; i < 4; i++) { const p = w + i * 1.65, kx = 5 - i * 2.6, tx = kx + 3.4 + Math.cos(p) * 3, ty = 7 + hop * .3 - Math.max(0, Math.sin(p)) * 2.6; g.beginPath(); g.moveTo(kx, 0); g.lineTo((kx + tx) / 2 + 1.7, 1.2 - Math.max(0, Math.sin(p)) * 1.3); g.lineTo(tx, ty); g.stroke(); }
  g.fillStyle = col; g.beginPath(); g.ellipse(-1, -1.6, 7.6, 3.3, -.06, 0, TAU); g.fill(); g.beginPath(); g.roundRect(-13, -3.8, 5.4, 4.4, .8); g.fill(); g.lineWidth = .7; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(-14.6 - i * 1.7, -1.6 + Math.sin(w - i) * (.4 + i * .4), .9, .5, 0, 0, TAU); g.stroke(); }
  halo(g, -2.4, -1.8, 4.2, '#ff8a2a', .8); disc(g, -2.4, -1.8, 1.5, '#ff6a2a'); g.save(); g.translate(-2.4, -1.8); g.rotate(time * 4); line(g, [[-1.9, 0], [1.9, 0]], GOLD, .8); g.restore(); g.restore();
  g.globalAlpha = .55; for (let i = 0; i < 4; i++) { const q = (v * 14 + i / 4) % 1; disc(g, x + 4 + q * 9, base - q * 2, .5 + q * 1.1, A.th(C.theme).mist); } g.globalAlpha = 1;
}
// The drawing needs to know how far through it is.
root.GiantChase.look('hand', { draw, y: NOSE, far, win, exit: (u, x0, y0, S, C) => { const p = exit(u, x0, y0, C); act = { x: p[0], y: p[1], u }; clear(C, u); return p; } });
})(globalThis);
