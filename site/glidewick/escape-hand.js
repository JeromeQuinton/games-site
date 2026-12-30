// The loose hand comes back for a high five. Clean: the greatest high five there has ever been. Bumped: one careful fingertip. Calm: two palms meet, softly.
// The hand is a small skeleton in three dimensions, so it can turn, lean and come nearer. Its colours, pipes, thimbles, key and fire are the ones in giant-hand.js.
(function (root) {
if (!root.document) return;
const A = root.Art, { disc, halo, CREAM, INK, LIGHT } = A, few = root.GiantChase.few, TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, soft = u => (u = clamp(u), u * u * (3 - 2 * u)), out = u => 1 - Math.pow(1 - clamp(u), 3);
const COPPER = '#e0703a', LIT = '#ffb27a', SHADE = '#a8431f', FAR = '#7d3230', FARLIT = '#a84d3c', BRASS = '#ffb52e', GOLD = '#ffe08a', TEAL = '#2fa39a', DEEP = '#1d6f78', EMBER = '#ffd23f', LIVE = '#7df9ff';
const path = (g, P) => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); }, line = (g, P, c, w) => { g.strokeStyle = c; g.lineWidth = w; path(g, P); g.stroke(); };
const HIT = 2.4, TAP = 1.75, FREEZE = .12; // when the palms meet, when the fingertip is tapped, how long the world holds its breath
const TINT = {}, dim = (a, b, u) => { const k = Math.round(clamp(u) * 6), n = a + b + k; return TINT[n] || (TINT[n] = A.mix(a, b, k / 6)); };

// ---- poses. x and y put the wrist (y up from the ground), s is size, then turn (0: palm to you, 1.57: palm to the courier), nod, lean (towards the courier), spread.
// Then two bends for each finger, first to little, and the thumb: how far out, how far in, how bent.
const P = (x, y, s, yaw, nod, lean, spread, f, th) => [x, y, s, yaw, nod, lean, spread, ...f, ...th];
const OPEN = [.05, .12, 0, .1, 0, .12, .05, .16], FLAT = [-.12, .05, -.14, .05, -.14, .05, -.1, .08], CLAW = [.75, .75, .7, .8, .72, .85, .8, .9], SHY = [.35, .5, 1.15, 1.3, 1.3, 1.4, 1.35, 1.5], POINT = [.0, .1, 1.45, 1.5, 1.5, 1.55, 1.5, 1.6], SLAP = [-.3, .25, -.34, .28, -.32, .28, -.26, .3], LIMP = [.75, .5, .85, .6, .8, .65, .7, .7], HEART = [.62, .95, 1.5, 1.6, 1.55, 1.65, 1.5, 1.7], WIDE = [-.28, .02, -.3, 0, -.3, 0, -.28, .02];
const OUT = [1.15, .1, .1], IN = [.7, .9, .7], CROSS = [.32, .78, .55];
// how: 0 eases both ways, 1 comes to rest, 2 gathers speed, 3 springs past and back
const BLOW = [1.05, .95, 1.1, 1, 1.05, 1.05, 1, 1.1], BOW = [-.05, .1, 1.2, 1.3, 1.3, 1.4, 1.35, 1.5], REST = [.12, .2, .06, .2, .1, .22, .16, .26];
const clean = X => [
  [.00, 0, P(X + 8, -15, .88, 1.45, 0, .75, .1, CLAW, IN)],
  [.34, 1, P(X + 3.5, -2, .88, 1.45, 0, 1.2, .12, CLAW, IN)],
  [.62, 0, P(X + 2.5, 4.6, .88, 1.4, 0, 1.46, .14, CLAW, IN)],
  [.98, 3, P(X, -7.6, .88, .45, 0, -.06, .2, OPEN, OUT)],
  [1.2, 0, P(X + .5, -7.4, .88, .95, .22, .26, .05, SHY, IN)],
  [1.42, 0, P(X + .5, -7.4, .88, .95, .2, .22, .05, SHY, IN)],
  [1.66, 3, P(X - 1.8, -7.2, .9, .5, 0, .24, .24, FLAT, OUT)],
  [1.86, 0, P(X - 1.8, -7.2, .9, .5, 0, .24, .24, FLAT, OUT)],
  [2.18, 1, P(X + .2, -7.6, .86, .55, -.12, -.36, .3, WIDE, OUT)],
  [2.3, 0, P(X + .7, -8, .85, .55, -.14, -.42, .32, WIDE, OUT)],
  [HIT, 2, P(12, -2.6, .95, 1.12, .05, .3, .3, SLAP, OUT)],
  [HIT + FREEZE, 0, P(11.6, -2.6, .99, 1.14, .05, .36, .38, SLAP, OUT)],
  [2.9, 1, P(X - 2, -3.4, .9, .5, -.1, -.34, .3, OPEN, OUT)],
  [3.25, 3, P(X, -7.6, .88, .15, 0, 0, .16, LIMP, OUT)],
  [3.6, 0, P(X, -7.6, .88, .15, 0, .02, .12, LIMP, OUT)],
  [3.85, 0, P(X + .3, -6.6, .9, .35, .2, .16, .06, BLOW, OUT)],
  [4.25, 0, P(X + .3, -6.6, .9, .35, .2, .16, .06, BLOW, OUT)],
  [4.5, 3, P(X - .8, -5.6, .93, .62, 0, .1, .05, HEART, CROSS)],
  [4.85, 0, P(X - .8, -5.6, .93, .62, 0, .1, .05, HEART, CROSS)],
  [5.08, 3, P(X - .4, -7.6, .88, .2, 0, .1, .2, OPEN, OUT)],
  [5.9, 0, P(X, -8.6, .88, .25, .12, .3, .1, REST, OUT)]];
// Calm: it rises slowly, comes over, and lays its palm against yours.
const still = X => [
  [.00, 0, P(X, -26, .88, .3, 0, 0, .14, REST, OUT)],
  [1.15, 1, P(X, -7.8, .88, .3, 0, .04, .18, OPEN, OUT)],
  [1.45, 0, P(X, -7.8, .86, .5, 0, .1, .2, FLAT, OUT)],
  [HIT, 0, P(8.6, -1.5, .62, 1.15, 0, .1, .2, FLAT, OUT)],
  [3.1, 0, P(8.7, -1.5, .62, 1.15, 0, .1, .2, FLAT, OUT)],
  [4.3, 0, P(X, -7.8, .86, .3, 0, 0, .18, OPEN, OUT)],
  [5.9, 0, P(X, -8.4, .86, .3, .08, .14, .12, REST, OUT)]];
// Bumped: over the edge, along the grass on tiptoe, and down on its wrist like a puppy with one finger out.
const shy = R => [
  [.00, 0, P(R + 5, -9, .68, 1.45, 0, .8, .1, CLAW, IN)],
  [.36, 1, P(27.6, 4.4, .68, 1.45, 0, 1.4, .1, CLAW, IN)],
  [1.05, 0, P(20, 4.4, .68, 1.45, 0, 1.42, .1, CLAW, IN)],
  [1.35, 3, P(20.6, 2.6, .68, 1.42, 0, 1.5, .06, BOW, IN)],
  [1.62, 0, P(20.4, 2.8, .68, 1.42, 0, 1.54, .05, BOW, IN)],
  [TAP, 0, P(19.6, 2.9, .68, 1.42, 0, 1.58, .05, BOW, IN)],
  [1.88, 0, P(19.6, 2.9, .68, 1.42, 0, 1.58, .05, BOW, IN)],
  [2.3, 3, P(23, -3.6, .66, .3, 0, .06, .24, OPEN, OUT)],
  [3.4, 0, P(23, -4, .66, .3, 0, .06, .2, REST, OUT)]];
const channel = (K, t, a, b, D) => { let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const [t0, , p] = K[i], [t1, how, q] = K[i + 1], v = clamp((t - t0) / (t1 - t0)), u = how === 1 ? out(v) : how === 2 ? v * v : how === 3 ? 1 - Math.pow(1 - v, 2) * Math.cos(v * 6.2) : soft(v); for (let k = a; k < b; k++) D[k] = p[k] + (q[k] - p[k]) * u; };

// ---- the skeleton. Across the palm (thumb side is plus), along the fingers, out of the palm.
const FINGERS = [{ k: [4.2, 9.9], a: 4.9, b: 5.6, w: 2.5 }, { k: [1.4, 10.8], a: 5.4, b: 6.1, w: 2.5 }, { k: [-1.4, 10.6], a: 5.1, b: 5.8, w: 2.45 }, { k: [-4.1, 9.4], a: 4.2, b: 4.9, w: 2.2 }];
const PALM = [[-3.3, .4], [3.3, .4], [5, 3], [5.1, 8.4], [4.4, 9.8], [1.4, 10.8], [-1.6, 10.6], [-4.3, 9.3], [-5, 7.4], [-4.6, 3]];
function frame(D) {
  const [, , s, yaw, nod, lean] = D, cy = Math.cos(yaw), sy = Math.sin(yaw), cn = Math.cos(nod), sn = Math.sin(nod), cl = Math.cos(lean), sl = Math.sin(lean), roll = ([x, y, z]) => [x * cl - y * sl, x * sl + y * cl, z];
  const u = roll([cy, 0, sy]), v = roll([-sy * sn, cn, cy * sn]), n = roll([-sy * cn, -sn, cy * cn]);
  const at = (a, b, c) => { const x = u[0] * a + v[0] * b + n[0] * c, y = u[1] * a + v[1] * b + n[1] * c, z = (u[2] * a + v[2] * b + n[2] * c) * s, k = s / (1 - z * .014); return [D[0] + x * k, -D[1] - y * k, z, k]; };
  return { u, v, n, at, s };
}
// One finger, from knuckle to thimble, as giant-hand.js draws them. K, M, T: points on the picture.
function finger(g, K, M, T, w, dark, hot) {
  const c = dim(COPPER, FAR, dark), l = dim(LIT, FARLIT, dark), br = dim(BRASS, '#b8703a', dark), k = M[3], W = w * k, at = u => [mix(M[0], T[0], u), mix(M[1], T[1], u)], n = Math.hypot(T[0] - M[0], T[1] - M[1]) || 1, nx = -(T[1] - M[1]) / n, ny = (T[0] - M[0]) / n, m = Math.hypot(M[0] - K[0], M[1] - K[1]) || 1, mx = -(M[1] - K[1]) / m, my = (M[0] - K[0]) / m, e = nx > 0 ? -1 : 1, f = mx > 0 ? -1 : 1;
  line(g, [K, M, T], INK, W + .95); line(g, [K, M], c, W); line(g, [M, T], c, W * .92); if (!E.lite) line(g, [[mix(K[0], M[0], .15) + mx * f * W * .27, mix(K[1], M[1], .15) + my * f * W * .27], [mix(K[0], M[0], .8) + mx * f * W * .27, mix(K[1], M[1], .8) + my * f * W * .27]], l, W * .16);
  const a = at(.62); line(g, [a, T], INK, W * 1.14 + .85); line(g, [a, T], hot ? dim(br, '#ff5a3c', hot) : br, W * 1.14); g.lineCap = 'butt'; const s = at(.46), q = at(.6); if (!E.lite) line(g, [s, q], INK, W * 1.36 + .5); line(g, [[mix(s[0], q[0], .22), mix(s[1], q[1], .22)], [mix(s[0], q[0], .78), mix(s[1], q[1], .78)]], dim(GOLD, '#8a4a2c', dark), W * 1.36); g.lineCap = 'round';
  if (dark < .6) line(g, [[at(.78)[0] + nx * e * W * .3, at(.78)[1] + ny * e * W * .3], [at(.98)[0] + nx * e * W * .3, at(.98)[1] + ny * e * W * .3]], CREAM, W * .17);
  if (!E.lite) halo(g, M[0], M[1], W * 1.1, '#ff9d3c', .7 * (1 - dark)); disc(g, M[0], M[1], W * .56 + .34, INK); disc(g, M[0], M[1], W * .54, br); if (!E.lite) line(g, [[M[0] - my * W * .28, M[1] + mx * W * .28], [M[0] + my * W * .28, M[1] - mx * W * .28]], dim(SHADE, '#7a3a28', dark), W * .17);
}
function cog(g, x, y, r, n, a, col) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); for (let i = 0; i < n; i++) for (const [u, k] of [[0, .82], [.14, 1], [.46, 1], [.6, .82]]) { const b = (i + u) / n * TAU; g.lineTo(Math.cos(b) * r * k, Math.sin(b) * r * k); } g.closePath(); g.fill(); g.restore(); }
function key(g, x, y, r, a, glow) {
  halo(g, x, y, r * (2.6 + glow), '#ff8a2a', clamp(.5 + glow * .5)); cog(g, x, y, r + .45, 12, a * .5, INK); cog(g, x, y, r, 12, a * .5, BRASS); disc(g, x, y, r * .7, INK); disc(g, x, y, r * .6, '#ff6a2a'); disc(g, x, y, r * .4, EMBER);
  g.save(); g.translate(x, y); g.rotate(a); for (const [k, c] of [[.16, INK], [0, GOLD]]) { g.fillStyle = c; g.beginPath(); for (const d of [-1, 1]) { g.moveTo(0, -r * (.13 + k)); g.lineTo(d * r * (1.05 + k * .8), -r * (.42 + k)); g.quadraticCurveTo(d * r * (1.4 + k), 0, d * r * (1.05 + k * .8), r * (.42 + k)); g.lineTo(0, r * (.13 + k)); g.closePath(); } g.fill(); } line(g, [[-r * .95, 0], [r * .95, 0]], '#c9741c', r * .13); g.restore();
}
// The whole hand. o: spin of the key, glow (0 to 1.4) at the seams, open (how far the plates stand apart), hot fingertips, feet (where fingertips are planted), chain (which way it trails).
function hand(g, D, o) {
  const F = frame(D), { u, v, n, at, s } = F, side = Math.abs(n[0]) > .2 ? u[2] : 0, W0 = at(0, 0, 0), B = [];
  // The chain that held it, still trailing behind.
  const tail = at(0, -8.4, 0); if (o.chain && tail[1] < E.B) for (let i = 8; i >= 0; i--) { const q = i / 8, x = tail[0] + (o.chain[0] * q + Math.sin(E.time * 9 - i * .7) * .35 * q), y = tail[1] + o.chain[1] * q + i * .25; g.beginPath(); g.ellipse(x, y, (i % 2 ? .5 : 1.2) * s, 1.2 * s, 0, 0, TAU); g.strokeStyle = INK; g.lineWidth = 1.15 * s; g.stroke(); g.strokeStyle = '#b8c6e0'; g.lineWidth = .55 * s; g.stroke(); }
  // Fingers: bend each, or reach for the place where its tip is planted.
  FINGERS.forEach((f, i) => { let a = D[7 + i * 2], b = D[8 + i * 2]; const fan = (1.5 - i) * D[6], K = at(f.k[0], f.k[1], 0);
    if (o.feet && o.feet[i]) { const [fx, fy, w] = o.feet[i], dx = (fx - K[0]) / s, dy = -(fy - K[1]) / s, L = dx * v[0] + dy * v[1], N = dx * n[0] + dy * n[1], d = clamp(Math.hypot(L, N), 1.2, f.a + f.b - .05), al = Math.atan2(N, L), h = al - Math.acos(clamp((f.a * f.a + d * d - f.b * f.b) / (2 * f.a * d), -1, 1)), Mx = Math.cos(h) * f.a, My = Math.sin(h) * f.a, e = Math.atan2(Math.sin(al) * d - My, Math.cos(al) * d - Mx) - h; a = mix(a, h, w); b = mix(b, e, w); }
    const p = (len, q, r, m) => [f.k[0] + Math.sin(fan) * (len * Math.cos(q) + (r ? r * Math.cos(m) : 0)), f.k[1] + Math.cos(fan) * (len * Math.cos(q) + (r ? r * Math.cos(m) : 0)), len * Math.sin(q) + (r ? r * Math.sin(m) : 0)];
    const M = at(...p(f.a, a)), T = at(...p(f.a, a, f.b, a + b)); B.push({ K, M, T, w: f.w, z: M[2] * .6 + T[2] * .4, k: K[2], dark: clamp((side * -f.k[0]) / 6.5), hot: o.hot, i }); });
  { const [th, cu, be] = [D[15], D[16], D[17]], K = at(4.3, 3.6, .4), q = (l, a, c) => [Math.sin(a) * Math.cos(c) * l, Math.cos(a) * Math.cos(c) * l, Math.sin(c) * l], p = q(5, th, cu), r = q(4.7, th - be * .9, cu + be * .55), M = at(4.3 + p[0], 3.6 + p[1], .4 + p[2]), T = at(4.3 + p[0] + r[0], 3.6 + p[1] + r[1], .4 + p[2] + r[2]); B.push({ K, M, T, w: 2.8, z: M[2] * .6 + T[2] * .4, k: K[2], dark: clamp(side * -.7), hot: o.hot, i: 4, thumb: 1 }); }
  const mid = at(0, 6, 0)[2], first = q => q.thumb ? q.z < mid - .5 : n[2] > 0 ? q.z < q.k + 1.2 * s : q.z < q.k + 3 * s; B.sort((a, b) => a.z - b.z);
  const draw1 = q => finger(g, q.K, q.M, q.T, q.w, q.dark, q.hot);
  B.filter(first).forEach(draw1);
  // Wrist and cuff: a deep sleeve and a teal band, turning with the hand.
  const c0 = at(0, 1.2, 0), c1 = at(0, -.5, 0), c2 = at(0, -4, 0), c3 = at(0, -8.6, 0); line(g, [c0, c1], INK, 7.4 * s + .9); line(g, [c0, c1], SHADE, 7.4 * s); g.lineCap = 'butt';
  const ext = (a, b, d) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [[a[0] - (b[0] - a[0]) / l * d, a[1] - (b[1] - a[1]) / l * d], [b[0] + (b[0] - a[0]) / l * d, b[1] + (b[1] - a[1]) / l * d]]; };
  line(g, ext(c2, c3, .45), INK, 7.6 * s + .9); line(g, [c2, c3], DEEP, 7.6 * s); line(g, ext(c1, c2, .45), INK, 9.6 * s + .9); line(g, [c1, c2], TEAL, 9.6 * s); if (!E.lite) line(g, [at(0, -.8, 0), at(0, -1.4, 0)], '#9ff0dc', 8.6 * s); g.lineCap = 'round';
  // The palm: its edge first, then the face that is turned to you.
  const front = n[2] >= 0, near = front ? 1.3 : -1.3, face = PALM.map(p => at(p[0], p[1], near)), back = PALM.map(p => at(p[0], p[1], -near)); g.lineJoin = 'round';
  const both = (c, w) => { g.fillStyle = g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const Q of [back, face]) { Q.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); } for (let i = 0; i < PALM.length; i += 2) { const j = (i + 1) % PALM.length; g.moveTo(back[i][0], back[i][1]); g.lineTo(face[i][0], face[i][1]); g.lineTo(face[j][0], face[j][1]); g.lineTo(back[j][0], back[j][1]); g.closePath(); } g.stroke(); g.fill('nonzero'); };
  both(INK, 2 * s + 1); both(SHADE, 2 * s); g.fillStyle = g.strokeStyle = COPPER; g.lineWidth = 1.1 * s; path(g, face); g.closePath(); g.stroke(); g.fill();
  // Everything flat on that face is drawn in its own plane, so it turns with it.
  const O = at(0, 0, near * 1.4), k = O[3]; g.save(); g.transform(u[0] * k, -u[1] * k, v[0] * k, -v[1] * k, O[0], O[1]); const glow = o.glow, gap = o.open;
  if (Math.abs(n[2]) > .12) {
    if (front) { g.fillStyle = '#c95a2c'; g.beginPath(); g.ellipse(3.1, 3.7, 1.9, 2.9, -.25, 0, TAU); g.ellipse(-3.2, 4, 1.5, 3.1, .15, 0, TAU); g.fill(); }
    g.strokeStyle = LIT; g.lineWidth = .7; g.beginPath(); g.moveTo(-4.9, 4.4); g.quadraticCurveTo(-5.2, 8.2, -3.6, 9.4); g.lineTo(-1.6, 10.3); g.stroke();
    // Seams, with the fire inside showing. The plates stand apart when it winds itself up.
    const S = [[[-4.8, 7.7], [-1.4, 7.9], [1.8, 8.9], [4.9, 8.4]], [[2.6, .9], [1.2, 3.4], [2.4, 6], [5, 6.9]], [[-4.7, 5.4], [-2.6, 5.4]]]; for (const [c, w] of [['#7a2a18', .75 + gap * .8], ['#ff8a2a', .35 + gap * .75], [EMBER, .18 + gap * .45]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const L of S) L.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
    // The round hatch in the middle, with the boiler behind it.
    disc(g, 0, 5.6, 2.55, INK); disc(g, 0, 5.6, 2.2, BRASS); disc(g, 0, 5.6, 1.7, '#7a2a18'); disc(g, 0, 5.6, 1.45, '#ff6a2a'); disc(g, 0, 5.6, .7 + gap * .6, EMBER); if (gap < .9) { g.strokeStyle = SHADE; g.lineWidth = .36; g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + gap * 1.5 + .4; g.moveTo(Math.cos(a) * 1.6, 5.6 + Math.sin(a) * 1.6); g.lineTo(Math.cos(a) * gap * 1.5, 5.6 + Math.sin(a) * gap * 1.5); } g.stroke(); }
    if (!E.lite) { for (const [r, c] of [[.42, SHADE], [.27, GOLD]]) { g.fillStyle = c; g.beginPath(); for (const [x, y] of [[-3.9, 8.7], [3.7, 7.8], [-3.1, 1.6], [3.6, 1.7], [-4, 6.4]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill(); } }
  }
  g.restore(); const H = at(0, 5.6, near); halo(g, H[0], H[1], (5 + glow * 6) * s, '#ff8a2a', clamp(.12 + glow * .35));
  // Knuckles, then the fingers that are on your side of the palm.
  const Q = B.filter(q => !first(q)); for (const q of B) if (!q.thumb && !Q.includes(q)) { const r = q.w * .66 * q.K[3]; disc(g, q.K[0], q.K[1], r + .35, INK); disc(g, q.K[0], q.K[1], r, dim(COPPER, FAR, q.dark)); if (!E.lite) disc(g, q.K[0], q.K[1], r * .42, dim(BRASS, '#b8703a', q.dark)); }
  Q.forEach(draw1);
  const w = at(0, -1.9, 4.6 * Math.sign(n[2] || 1)); key(g, mix(W0[0], w[0], .4), w[1], 2.9 * s, o.spin, glow); return { F, B, at };
}

// ---- the stage
let E = null;
const X0 = E => Math.min(29.5, E.R - 9.6), G0 = E => E.G(4);
// How far up the courier is: a crouch, a leap, a moment hung in the air with the palms together, and down again.
const LEAP = 3.1, hop = E => { const t = E.t; if (!E.clean) { const u = (t - TAP + .16) / .32; return u > 0 && u < 1 ? Math.sin(u * Math.PI) * .7 : 0; } if (t < 2) return 0; if (t < 2.17) return -.22 * soft((t - 2) / .12); if (t < HIT) return mix(-.22, LEAP, out((t - 2.17) / (HIT - 2.17))); if (t < HIT + FREEZE) return LEAP; const u = (t - HIT - FREEZE) / .42; if (u < 1) return LEAP * (1 - u * u) + Math.sin(u * Math.PI) * .5; const v = (u - 1) / .5; return v < 1 ? Math.sin(v * Math.PI) * .55 : 0; };
const mark = E => [6, G0(E) - LEAP - 2.9];
function star(g, x, y, r, a) { g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); for (let k = 1; k < 10; k++) { const b = a + k * TAU / 10, q = k % 2 ? r * .42 : r; g.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q); } g.closePath(); }
// The far skyline: small islands, each with a pylon and its lamps, dark until the ring of light goes over them.
const ISLES = [[-15.5, 4.6, 1.1], [-7.5, 6.8, .8], [6.4, 9.3, .7], [22.6, 7.2, .8], [30.6, 3.6, 1.1], [39.4, 6.4, .9]];
function skyline(g, E, t, c) {
  const come = soft(E.t / .8), H = G0(E), top = i => { const [x, y, s] = ISLES[i]; return [x, H - y - 3.7 * s + (1 - come) * 3]; }; g.globalAlpha = come * .8; g.fillStyle = g.strokeStyle = '#55307f'; g.beginPath();
  for (const [x, y0, s] of ISLES) { const y = H - y0 + (1 - come) * 3; g.moveTo(x - 3.4 * s, y); g.lineTo(x + 3.4 * s, y); g.quadraticCurveTo(x + 3 * s, y + .9 * s, x + 2.2 * s, y + 1.1 * s); g.lineTo(x + 1.6 * s, y + 2 * s); g.lineTo(x + .9 * s, y + 1.2 * s); g.lineTo(x - .3 * s, y + 3 * s); g.lineTo(x - 1.2 * s, y + 1.2 * s); g.lineTo(x - 1.9 * s, y + 1.8 * s); g.quadraticCurveTo(x - 3.2 * s, y + .8 * s, x - 3.4 * s, y); g.rect(x - 2.6 * s, y - 1.1 * s, 1.2 * s, 1.2 * s); g.rect(x + 1.5 * s, y - 1.6 * s, 1 * s, 1.7 * s); } g.fill();
  g.lineWidth = .24; g.beginPath(); for (const [x, y0, s] of ISLES) { const y = H - y0 + (1 - come) * 3; g.moveTo(x - .8 * s, y); g.lineTo(x, y - 3.6 * s); g.lineTo(x + .8 * s, y); g.moveTo(x - 1 * s, y - 2.6 * s); g.lineTo(x + 1 * s, y - 2.6 * s); g.moveTo(x - .5 * s, y - 1.3 * s); g.lineTo(x + .5 * s, y - 1.3 * s); } g.stroke(); g.globalAlpha = 1;
  ISLES.forEach(([x, y0, s], i) => { const d = Math.abs(x - c[0]) / 26, on = soft((t - d) / .25); if (on <= 0) return; const [X, Y] = top(i), y = H - y0; if (!E.lite) halo(g, X, Y, 2.6 * s + (1 - clamp((t - d) / .6)) * 2, LIGHT, .85 * on); g.fillStyle = LIGHT; g.beginPath(); for (const [a, b, r] of [[0, -3.7, .42], [-2, -.5, .26], [2, -.9, .26], [-1, -2.6, .2], [1, -2.6, .2]]) { g.moveTo(x + a * s + r, y + b * s); g.arc(x + a * s, y + b * s, r * on, 0, TAU); } g.fill(); });
  // Lightning, very quietly, from one pylon to the next.
  if (!E.calm) for (let i = 0; i < ISLES.length - 1; i++) { const right = i >= 2, d = Math.abs((right ? ISLES[i][0] : ISLES[i + 1][0]) - c[0]) / 26 + .04, v = (t - d) / .5; if (v <= 0 || v >= 1) continue; const a = top(right ? i : i + 1), b = top(right ? i + 1 : i), L = []; for (let k = 0; k <= 7; k++) { const q = k / 7; if (q > v * 3.4) break; L.push([mix(a[0], b[0], q), mix(a[1], b[1], q) - Math.sin(q * Math.PI) * 1.2 + (k % 7 ? Math.sin(k * 7.3 + i * 2.1) * 1.1 : 0)]); } g.globalAlpha = 1 - v; line(g, L, LIVE, .5); if (!E.lite) line(g, L, '#ffffff', .2); g.globalAlpha = 1; }
}
// The ring of light, and the rays behind it. t: since the palms met.
function ring(g, E, t, c, big) {
  const R = Math.max(E.R - c[0], c[0] - E.L) + 4; if (t < 0 || t > 1.5) return; const n = big && !E.lite ? 3 : 2;
  for (let i = 0; i < n; i++) { const u = (t - i * .09) / (big ? 1.05 : .7); if (u <= 0 || u >= 1) continue; const r = 2 + out(u) * (big ? R : 7); g.globalAlpha = (1 - u) * [.95, .7, .6][i]; g.strokeStyle = [CREAM, EMBER, LIVE][i]; g.lineWidth = (big ? [2.6, 1.5, .8] : [.6, .35, .3])[i] * (1 - u * .7) + .1; g.beginPath(); g.arc(c[0], c[1], r, 0, TAU); g.stroke(); } g.globalAlpha = 1;
}
function rays(g, E, t, c) {
  const u = clamp(t / .9); if (t < 0 || u >= 1) return; const n = few(9, 16), R = 60; for (const k of [0, 1]) { g.globalAlpha = (k ? .5 : .62) * Math.pow(1 - u, 1.6); g.fillStyle = k ? EMBER : CREAM; g.beginPath(); for (let i = k; i < n; i += 2) { const a = i * TAU / n + .15 + t * .12, w = .055 + (i * .37 % 1) * .07; g.moveTo(c[0], c[1]); g.lineTo(c[0] + Math.cos(a - w) * R, c[1] + Math.sin(a - w) * R); g.lineTo(c[0] + Math.cos(a + w) * R, c[1] + Math.sin(a + w) * R); g.closePath(); } g.fill(); } g.globalAlpha = 1;
}
// Brass stars thrown out of the clap, falling slowly.
function stars(g, E, t, c) {
  const n = few(12, 30); [GOLD, EMBER, CREAM, LIVE].forEach((col, j) => { g.fillStyle = col; g.beginPath(); for (let i = j; i < n; i += 4) { const T = 1.1 + i % 5 * .16, v = t / T; if (v <= 0 || v >= 1) continue; const a = i * 2.4, d = 2.6 + (3 + i % 7 * 2.6) * out(v * 1.3); star(g, c[0] + Math.cos(a) * d * 1.5, c[1] + Math.sin(a) * d * .85 + v * v * 6, (.55 + i % 3 * .35) * (v < .7 ? 1 : (1 - v) / .3), t * (i % 2 ? 4 : -3) + i); } g.fill(); });
}
// Grass leaning away as the wind of it goes by, and the dust it lifts.
function grass(g, E, t) {
  if (t < 0 || t > .9) return; g.lineCap = 'round'; for (const [c, w] of [['#a9fff0', .3], [CREAM, .16]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i < few(16, 40); i++) { const x = E.L + 1 + i * (25 - E.L) / few(16, 40), d = Math.abs(x - 4), f = clamp((t - d / 60) / .12) * (1 - soft((t - d / 60 - .25) / .4)); if (f <= 0) continue; const y = E.G(x), s = x < 4 ? -1 : 1, h = .8 + i % 3 * .3 + (w < .2 ? -.2 : 0); g.moveTo(x, y); g.quadraticCurveTo(x + s * f * .4, y - h * (1 - f * .4), x + s * (.3 + f * 1.8), y - h * (1 - f * .72)); } g.stroke(); }
  const v = clamp(t / .7); if (v < 1) { g.globalAlpha = (1 - v) * .75; for (let i = 0; i < few(4, 12); i++) { const s = i % 2 ? 1 : -1, x = 4 + s * (2 + out(v) * (9 + i * .9)); if (x < 26) disc(g, x, E.G(x) - .3 - v * (i % 3) * .8, (.6 + i % 3 * .3) * (1 + v), i % 3 ? CREAM : '#ffd9b0'); } g.globalAlpha = 1; }
}
// The burst where they touch: flat, sharp and brief.
function burst(g, t, c, k) {
  const v = clamp(t / .3); if (t < 0 || v >= 1) return; const q = (.55 + .45 * out(v * 3)) * (1 - soft((v - .45) / .55)); for (const [r, col] of [[1, INK], [.92, EMBER], [.66, CREAM]]) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 24; i++) { const a = i * TAU / 24 + .1, R = i % 2 ? .5 : i % 4 ? .82 : 1.1; g.lineTo(c[0] + Math.cos(a) * R * r * k * q, c[1] + Math.sin(a) * R * r * k * q); } g.closePath(); g.fill(); }
}
// The courier's arm, up for the clap. Only the arm: the rest is the game's own drawing.
function arm(g, E, u, c) {
  if (u <= 0) return; const y = E.G(3.2) - hop(E), a = [3.35, y - 1.75], q = soft(u), b = [mix(3.6, c[0] - .3, q), mix(y - 1.2, Math.min(y - 2.6, c[1] + 1.6), q)], m = [(a[0] + b[0]) / 2 + .1, (a[1] + b[1]) / 2 + .15]; line(g, [a, m, b], CREAM, .54); line(g, [a, m, b], E.coat[1], .26); disc(g, b[0], b[1], .36, CREAM); disc(g, b[0], b[1], .24, '#ffd7a8');
}
const puffs = (g, x, y, t, n, dx, dy, r) => { for (let i = 0; i < n; i++) { const u = (t * 1.5 + i / n) % 1; g.globalAlpha = Math.sin(u * Math.PI) * .8; disc(g, x + dx * u + Math.sin(i * 3 + u * 4) * .5, y + dy * u, r * (.5 + u * 1.3), i % 2 ? CREAM : '#ffd9b0'); } g.globalAlpha = 1; };

const heart = (g, x, y, s) => { halo(g, x, y, s * 2.6, '#ff6f91', .8); for (const [k, col] of [[1.28, CREAM], [1, '#ff4f6d']]) { const r = s * k; g.fillStyle = col; g.beginPath(); g.moveTo(x, y + r * .9); g.bezierCurveTo(x - r * 1.5, y - r * .1, x - r * .8, y - r * 1.15, x, y - r * .4); g.bezierCurveTo(x + r * .8, y - r * 1.15, x + r * 1.5, y - r * .1, x, y + r * .9); g.fill(); } disc(g, x - s * .42, y - s * .3, s * .17, '#ffffff'); };
function pose(K, t, lag) { const D = []; channel(K, t, 0, 7, D); for (let i = 0; i < 4; i++) channel(K, t - lag * (1 + i * 1.6), 7 + i * 2, 9 + i * 2, D); channel(K, t - lag * 1.5, 15, 18, D); return D; }
const wave = (D, u, t) => { const a = Math.pow(1 - clamp(u), 1.5); D[5] += Math.sin(t) * .2 * a; for (let i = 0; i < 4; i++) D[7 + i * 2] += Math.sin(t - 1) * .16 * a; };
const landed = (g, x, y, u) => { if (u <= 0 || u >= 1) return; g.globalAlpha = 1 - u; g.strokeStyle = LIVE; g.lineWidth = .4; g.beginPath(); g.ellipse(x, y, 1 + u * 3, .3 + u * .6, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; };

function bigFive(g, layer) {
  const t = E.t, X = X0(E), H = G0(E), c = mark(E), since = t - HIT;
  if (layer === 'far') {
    const dusk = soft((t - 1.8) / .45) * (1 - soft((since - .1) / .35)); if (dusk > 0) { g.globalAlpha = dusk * .55; g.fillStyle = '#1d0b4a'; g.fillRect(E.L - 2, E.T - 2, E.R - E.L + 4, E.B - E.T + 4); g.globalAlpha = 1; halo(g, X + 2, H + 1, 24, '#ff8a2a', dusk * .8); }
    skyline(g, E, since, c); rays(g, E, since, c); ring(g, E, since, c, 1); return;
  }
  if (layer === 'mid') {
    const K = clean(X), D = pose(K, t, t > HIT - .1 && t < HIT + .3 ? 0 : .03);
    // Feet over the edge, one after another.
    const plant = 1 - soft((t - .62) / .16), feet = plant > 0 ? [0, 1, 2, 3].map(i => { const x = Math.min(20.4, X - 9.6) + i * 1.25, a = clamp((t - .05 - i * .07) / .16), s = clamp((t - .4 - i * .05) / .14), y = -Math.sin(Math.PI * s) * 1.6; return [x + (1 - a) * 4 - s * 1.2, E.G(24) - .6 + (1 - a) * 4 - Math.sin(a * Math.PI) * 3 + y, plant * clamp(a * 3)]; }) : null;
    D[1] -= H; if (t > 1.0 && t < 1.5) { D[7] += Math.max(0, Math.sin((t - 1.08) * 21)) * .5; D[5] += Math.sin((t - 1) * 12) * .03; } // shy: one finger taps
    const sting = clamp((t - 3.05) / .15) * (1 - soft((t - 3.6) / .2)); if (sting) { D[3] += Math.sin(t * 34) * .22 * sting; D[5] += Math.sin(t * 34 + .6) * .12 * sting; for (let i = 0; i < 4; i++) D[7 + i * 2] += Math.sin(t * 34 - .8 - i * .3) * .28 * sting; }
    if (t > 1.9 && t < HIT - .1) D[0] += Math.sin(t * 70) * soft((t - 1.9) / .3) * .09; if (t > 5) wave(D, (t - 5.1) / .8, (t - 5) * 15 - (t - 5) * (t - 5) * 5);
    const wind = soft((t - 1.85) / .4) * (1 - soft(since / .5)), spin = t < 1.85 ? Math.floor(t * 5) * .5 + soft((t * 5 % 1) * 3) * .5 : 5 + Math.pow(Math.min(t, HIT) - 1.85, 2) * 60 + Math.max(0, Math.min(since, 2.7)) * 3 - Math.pow(clamp(since, 0, 2.7), 2) * .55;
    // Streaks behind it as it comes, from where each part of it was a moment ago.
    if (since > -.09 && since < .06) { const Q = [0, .02, .04, .06, .08].map(q => { const d = pose(K, Math.min(t, HIT) - q, 0); d[1] -= H; return frame(d); }); g.globalAlpha = since > 0 ? .5 * (1 - since / .06) : .75; [[-3, 19, .9, CREAM], [2, 17, 1.6, LIT], [5, 12, .8, EMBER], [4, 6, 1.8, COPPER], [0, 2, .8, CREAM], [0, -4, 1.5, TEAL]].forEach(([a, b, w, col]) => line(g, Q.map(f => f.at(a, b, 0)), col, w)); g.globalAlpha = 1; }
    const M = hand(g, D, { spin, glow: .15 + wind * 1.25, open: wind, hot: sting || clamp(since / .1) * (1 - soft((t - 3.9) / .4)), feet, chain: t > 2.3 && t < 3.3 ? [10 * (t < HIT + .2 ? 1 : -1), 3] : null });
    if (t < .8) for (let i = 0; i < 4; i++) landed(g, feet ? feet[i][0] : 22, E.G(20), (t - .2 - i * .07) / .3);
    // It blows on its fingers: steam from a valve on the cuff.
    if (t > 3.72 && t < 4.4) { const p = M.at(-4.4, -.4, 4), q = M.B.find(b => b.i === 2).T, a = soft((t - 3.72) / .15) * (1 - soft((t - 4.2) / .2)); if (a > .05) { puffs(g, p[0], p[1], t, few(5, 10), (q[0] - p[0]) * 1.5 - 2, (q[1] - p[1]) * 1.4, 1.25 * a); disc(g, p[0], p[1], .95, INK); disc(g, p[0], p[1], .6, BRASS); } }
    // A heart from finger and thumb.
    const h = clamp((t - 4.52) / .2); if (h > 0) { const p = M.B.find(b => b.i === 0).T, u = clamp((t - 4.52) / 1.4), k = (1 - Math.pow(1 - h, 2) * Math.cos(h * 8)) * 1.9 * (1 + Math.sin(t * 9) * .05), q = frame(P(X - .8, -5.6 - H, .93, .62, 0, .1, .05, HEART, CROSS)).at(4.6, 13, 6); const w = soft((u - .12) / .75); heart(g, mix(q[0] - .6, 4.4, w), mix(q[1] - 1.2, H - 4.6, w) - Math.sin(w * Math.PI) * 2.2 + Math.sin(t * 6) * .25, k * mix(1, .55, w)); }
    burst(g, since, c, 4.4); return;
  }
  if (layer === 'front') { arm(g, E, clamp((t - 2.1) / .2) * (1 - soft((since - .3) / .3)), [c[0] - .7, c[1] + .1]); stars(g, E, since - .05, c); grass(g, E, since); return; }
  if (since >= 0 && since < .2) { g.globalAlpha = .3 * Math.pow(1 - since / .2, 1.5); g.fillStyle = '#fff3cf'; g.fillRect(0, 0, E.W, E.H); g.globalAlpha = 1; }
}
function quiet(g, layer) {
  const t = E.t, H = G0(E), c = [4.9, H - 2.6], since = t - HIT;
  if (layer === 'far') { skyline(g, E, since, c); const u = since / 2.2; if (u > 0 && u < 1) { g.globalAlpha = Math.sin(Math.sqrt(u) * Math.PI) * .55; g.strokeStyle = CREAM; g.lineWidth = 1.2 * (1 - u) + .3; g.beginPath(); g.arc(c[0], c[1], 2 + out(u) * 24, 0, TAU); g.stroke(); g.globalAlpha = 1; } return; }
  if (layer === 'mid') { const D = pose(still(X0(E)), t, .05); D[1] -= H; if (t > 4) wave(D, (t - 4.2) / 1.6, (t - 4.2) * 4); const w = soft((t - 1.8) / .6) * (1 - soft((t - 2.9) / .6)); hand(g, D, { spin: t * .5, glow: .15 + w * .5, open: w * .4, hot: 0 }); const a = soft((since + .15) / .4) * (1 - soft((since - .5) / .6)); if (a > 0) { halo(g, c[0], c[1], 6, LIGHT, a * .9); disc(g, c[0], c[1], .5 * a, CREAM); } return; }
  if (layer === 'front') arm(g, E, soft((t - 1.9) / .4) * (1 - soft((t - 2.95) / .4)), [c[0] - .1, c[1] - .1]);
}
// One careful fingertip.
function touch(g, layer) {
  const t = E.t, H = G0(E), c = [5.4, H - 3.1], since = t - TAP;
  if (layer === 'far') { skyline(g, E, since, c); ring(g, E, since, c, 0); return; }
  if (layer === 'mid') {
    const D = pose(shy(Math.min(E.R, 34)), t, .02), on = soft(t / .2) * (1 - soft((t - 1.08) / .2)), S = 3.6, near = soft((t - 1.2) / .4) * (1 - soft((t - 1.9) / .12)); D[1] -= H;
    // Four fingers trotting: each foot stays where it is put until its turn comes.
    const feet = [0, 1, 2, 3].map(i => { const q = (30 - D[0]) / S + i * .27, n = Math.floor(q), f = clamp((q - n - .5) / .5), x = 30 - (n + soft(f) - i * .27 + .25) * S - 9 + [-1.9, -.2, 1.3, 2.7][i]; return [x, E.G(x) - .6 - Math.sin(f * Math.PI) * 1.9, on]; }); if (near > 0) { const back = since < 0 ? (1 - soft((t - 1.62) / .13)) * 1.5 + Math.sin(t * 16) * .12 * (1 - near * .5) : 0; feet[0] = [c[0] + .7 + back, c[1] + .1, near]; }
    if (t > 2.1) wave(D, (t - 2.2) / 1.2, (t - 2.1) * 13); const M = hand(g, D, { spin: t * 2.2, glow: .2 + clamp(1 - Math.abs(since) * 3) * .5, open: 0, hot: 0, feet });
    if (near > .5 && since > -.4) halo(g, c[0], c[1], 2.4 + clamp(1 - Math.abs(since) * 3) * 2, LIGHT, .8 * near); const n = few(6, 12), v = since / .7; if (v > 0 && v < 1) { [CREAM, EMBER].forEach((col, j) => { g.strokeStyle = col; g.lineWidth = .3; g.globalAlpha = 1 - v; g.beginPath(); for (let i = j; i < n; i += 2) { const a = i * TAU / n + .3, d = 1 + out(v) * (2.6 + i % 3), l = 1.1 * (1 - v), x = c[0] + Math.cos(a) * d, y = c[1] + Math.sin(a) * d + v * v * 1.6; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.stroke(); }); g.globalAlpha = 1; } return; }
  if (layer === 'front') arm(g, E, clamp((t - 1.5) / .2) * (1 - soft((since - .3) / .3)), [c[0] - .2, c[1] - .9]);
}
root.Escape.add('hand', { len: [3, 5.5], view: () => 6, hop,
  cues: E => E.clean && E.calm ? [[.1, 'escape-hand-rise', 0, 8], [HIT, 'escape-hand-tap', 0, 14]] : E.clean ? [[.12, 'escape-hand-rise', .12, 12], [1.9, 'escape-hand-ready', 0, 8], [HIT, 'escape-hand-five', .5, 40], [3.1, 'escape-hand-ouch', 0, 8], [3.72, 'escape-hand-steam'], [4.52, 'escape-hand-heart', 0, 8]] : [[.12, 'escape-hand-rise', .08, 10], [TAP, 'escape-hand-tap', 0, 14]],
  draw(g, e, layer) { E = e; (!e.clean ? touch : e.calm ? quiet : bigFive)(g, layer); } });
})(typeof window === 'undefined' ? globalThis : window);
