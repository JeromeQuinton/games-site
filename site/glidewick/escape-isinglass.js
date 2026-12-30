// Isinglass comes back to be admired. Clean: one long spiral round the low sun, the light splits through her into every colour there is, and then she ties herself in a knot. Bumped: she won, so one smug little loop and a sporting nod.
// She follows her own nose along a path worked out once, so every turn of her lies exactly where her head has been. Her colours, mane, antlers and lanterns are the ones in giant-isinglass.js.
(function (root) {
if (!root.document) return;
const A = root.Art, { disc, halo, CREAM, INK, LIGHT } = A, few = root.GiantChase.few, TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, soft = u => (u = clamp(u), u * u * (3 - 2 * u)), out = u => 1 - Math.pow(1 - clamp(u), 3), bell = (t, a, b, c, d) => soft((t - a) / (b - a)) * (1 - soft((t - c) / (d - c)));
const BACK = '#1f6f96', SHINE = '#2fa9b8', BELLY = '#ffe3a6', GLOW = '#8ff5ff', MANE = ['#ff5d8f', '#ffb52e', '#5ff0d8', '#5fd8ff', '#c07bff'], BOW = ['#ff3f6e', '#ff8a2a', '#ffd93b', '#4fe08a', '#35d6ff', '#4a7dff', '#b04bff'];
const HIT = 2.7, LONG = 76, SIZE = .5, NECK = 3.4; // when the light splits, how long she is, how big her head is drawn, where her body starts behind her nose
const line = (g, P, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
const petal = (g, x, y, l, w, a) => { const c = Math.cos(a), s = Math.sin(a); g.moveTo(x, y); g.quadraticCurveTo(x + c * l * .45 - s * w, y + s * l * .45 + c * w, x + c * l, y + s * l); g.quadraticCurveTo(x + c * l * .45 + s * w, y + s * l * .45 - c * w, x, y); };

// ---- where her nose goes: second, across, down from the ground, and how near (0 behind the village, 1 before it, 2 before the rest of her).
const knotAt = E => [Math.min(27.4, E.R - 7), -2.6], TIE = 1.95;
const spiral = [[-.1, 12, 18, 0], [.12, 19, 14, 0], [.32, 28, 9, 0], [.54, 35, 1, 0], [.77, 31.8, -6, 0], [.98, 22.8, -9.6, 1], [1.18, 13.4, -10, 1], [1.36, 6.8, -5.6, 0], [1.55, 9.6, 1.6, 0], [1.76, 18.5, 7.4, 0], [1.97, 27.4, 4.6, 0], [2.17, 30.2, -2.6, 0], [2.38, 27, -6.6, 0], [2.58, 19.8, -7.9, 1]];
function route(E) {
  const [kx, ky] = knotAt(E), aside = Math.min(0, E.R - 40) * .35, around = spiral.map(([t, x, y, z]) => [t, x + aside, y, z]);
  if (!E.clean) { const K = [[-.1, 31, 20, 0], [.2, 35, 9, 0], [.44, 34.6, 0, 0], [.66, 30.6, -6.6, 0]]; for (let i = 0; i < 9; i++) { const a = 1.35 + i * .785; K.push([.84 + i * .088, 24 + Math.cos(a) * 5, -3.7 - Math.sin(a) * 5, i < 5 ? 1 : 2]); } return K.concat([[1.72, 17.4, -8.6, 2], [1.95, 13, -7.6, 2], [2.2, 11.2, -7, 2], [3.6, 10.8, -6.9, 2]]).map(([t, x, y, z]) => [t, x + aside * 1.3 * soft((x - 11) / 6), y, z]); }
  if (E.calm) return around.map(([t, x, y, z]) => [t * 1.1, x, y, z]).concat([[3.5, 16, -9.4, 1], [4.4, 11.8, -7.6, 1], [5, 10.4, -6, 1], [6.4, 10.2, -5.8, 1]]);
  const K = around.concat([[3.2, 17, -8.1, 1], [3.4, 13.4, -7, 1], [3.51, 16.5, -3, 1]]), T = [2.25, 1.8, 1.35, .9, .4, -.05, -.5, -.95, -1.4, -1.8, -2.2, -2.65, -3.1]; T.forEach((q, i) => K.push([3.6 + i * .038, kx + TIE * (Math.sin(q) + 2 * Math.sin(2 * q)), ky + TIE * (Math.cos(q) - 2 * Math.cos(2 * q)), Math.sin(3 * q) > 0 ? 2 : 1]));
  return K.concat([[4.13, kx - 5.4, ky - 6, 2], [4.23, 14, -8.2, 2], [4.33, 11.6, -7, 2], [6.4, 11.2, -6.7, 2]]);
}
const spline = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
// The whole path once for each finish, as points an even moment apart, with the distance flown at each.
const N = 1000, T0 = -.1, T1 = 6.4;
function lay(E) {
  const key = E.clean + ' ' + E.calm + ' ' + knotAt(E)[0].toFixed(1); if (lay.key === key) return lay.P; const K = route(E), P = [], at = i => K[clamp(i, 0, K.length - 1)]; let i = 0;
  for (let n = 0; n <= N; n++) { const t = mix(T0, T1, n / N); while (i < K.length - 2 && K[i + 1][0] < t) i++; const u = clamp((t - K[i][0]) / (K[i + 1][0] - K[i][0])), q = P[n - 1], x = spline(at(i - 1)[1], at(i)[1], at(i + 1)[1], at(i + 2)[1], u), y = spline(at(i - 1)[2], at(i)[2], at(i + 1)[2], at(i + 2)[2], u); P.push({ x, y, z: at(i + (u > .5))[3], d: q ? q.d + Math.hypot(x - q.x, y - q.y) : 0 }); }
  P.tie = P[Math.round((3.612 - T0) / (T1 - T0) * N)].d; lay.key = key; return lay.P = P;
}
const flown = (P, t) => { const n = clamp((t - T0) / (T1 - T0)) * N, i = Math.min(N - 1, n | 0); return mix(P[i].d, P[i + 1].d, n - i); };
function along(P, d) { if (d <= 0) return [P[0].x + d * .4, P[0].y - d, 0]; let a = 0, b = P.length - 1; while (b - a > 1) { const m = a + b >> 1; P[m].d > d ? b = m : a = m; } const k = clamp((d - P[a].d) / (P[b].d - P[a].d || 1)); return [mix(P[a].x, P[b].x, k), mix(P[a].y, P[b].y, k), P[k > .5 ? b : a].z]; }

// ---- her body, from the back of her head to her tail
const thick = s => 1.62 * (s < 44 ? 1 - s * .0035 : .846 * Math.max(.14, 1 - (s - 44) / 36)) * (1 - .1 * Math.exp(-s / 3));
function spine(E, o) {
  const P = lay(E), D = flown(P, E.t), H = E.G(20), pts = [], step = E.lite ? 1.5 : 1.15, [kx, ky] = knotAt(E), loose = E.clean && !E.calm ? soft((E.t - 4.02) / .22) : 0, s0 = D - P.tie;
  let base = null; if (loose) { const a = along(P, P.tie), b = along(P, P.tie + .6); base = [a[0], a[1], Math.atan2(a[1] - b[1], a[0] - b[0])]; }
  for (let s = NECK; s <= LONG; s += step) {
    let [x, y, z] = along(P, D - s); const [x2, y2] = along(P, D - s - 1), L = Math.hypot(x - x2, y - y2) || 1, w = Math.sin(s * .3 - E.time * 3) * .45 * clamp((s - 8) / 10) * (1 - loose * .8); x -= (y - y2) / L * w; y += (x - x2) / L * w;
    // The end of her that sticks out of the knot, and waves.
    if (loose && s > s0) { const q = s - s0, a0 = base[2], lean = -clamp(1.3 - (E.R - kx - 5) * .14, -.35, 1.1), turn = u => a0 + (lean - a0) * soft((u - 2) / 10) + Math.sin(E.t * 13) * o.wave * soft((u - 6) / 9) * .8; let X = base[0], Y = base[1]; for (let u = 0; u < q; u += .8) { const l = Math.min(.8, q - u); X += Math.cos(turn(u)) * l; Y += Math.sin(turn(u)) * l; } x = mix(x, X, loose); y = mix(y, Y, loose); z = 1; }
    if (o.tug && s > 9 && s < s0 + 6) { x = kx + (x - kx) * (1 - o.tug * .13); y = ky + (y - ky) * (1 - o.tug * .13) + o.tug * .2; } if (o.tight) { x = 22 + (x - 22) * (1 - o.tight); y = -1.6 + (y + 1.6) * (1 - o.tight); }
    pts.push({ x, y: y + H, z, s, n: pts.length, r: thick(s) * (1 + (o.swell || 0) * Math.sin(s * .5 - E.t * 22) * .1) });
  }
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(a.x - b.x, a.y - b.y) || 1; p.tx = (a.x - b.x) / L; p.ty = (a.y - b.y) / L; }); return pts;
}
// o is across her: 1 along her back, -1 along her belly. She always turns with her mane to the outside.
const px = (p, o) => p.x - p.ty * p.r * o, py = (p, o) => p.y + p.tx * p.r * o;
function part(g, E, P, o) {
  if (P.length < 2 || !P.some(p => p.x > E.L - 4 && p.x < E.R + 4 && p.y > E.T - 4 && p.y < E.B + 4)) return; const ang = p => Math.atan2(p.ty, p.tx), t = E.time;
  const run = (Q, a, on) => { const n = Q.length; Q.forEach((p, i) => { const x = px(p, a), y = py(p, a); if (!i) return on ? g.lineTo(x, y) : g.moveTo(x, y); if (i === n - 1) return g.lineTo(x, y); const q = Q[i + 1]; g.quadraticCurveTo(x, y, (x + px(q, a)) / 2, (y + py(q, a)) / 2); }); };
  const band = (a, b, c, Q = P) => { g.fillStyle = c; g.beginPath(); run(Q, a); run([...Q].reverse(), b, 1); g.fill(); }, edge = (a, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); run(P, a); g.stroke(); };
  // Mane along her back and fins under her, a colour at a time.
  for (let c = 0; c < (E.lite ? 1 : 2); c++) { g.fillStyle = MANE[c]; g.beginPath(); for (const p of P) if (p.n % 4 === c * 2) petal(g, px(p, .85), py(p, .85), .9 + p.r * 1.15, .55, ang(p) + 2.5 + Math.sin(t * 6 + p.s) * .12); g.fill(); }
  for (let c = 0; c < (E.lite ? 0 : 3); c++) { g.fillStyle = [MANE[4], MANE[3], '#5dffb0'][c]; g.beginPath(); for (const p of P) if (p.n % 8 === 3) petal(g, px(p, -.8), py(p, -.8), (3.3 - c * .6) * p.r / 1.6, .62, ang(p) - 2.35 - c * .26 + Math.sin(t * 5 + p.s) * .16); g.fill(); }
  // Glass: you can see what is behind her, until she is in a tangle.
  g.globalAlpha = o.clear; band(1, -1, BACK); band(.94, .2, SHINE); band(-.55, -1, BELLY); g.globalAlpha = 1; if (o.lit > .02) { g.globalAlpha = o.lit * .75; band(.55, -.3, '#e6fff4'); g.globalAlpha = 1; }
  edge(1.1, INK, .3); edge(-1.1, INK, .3); if (!E.lite) edge(.8, CREAM, .17);
  if (!E.lite) { g.strokeStyle = GLOW; g.lineWidth = .13; g.beginPath(); for (const p of P) if (p.n % 2 === 0) { const a = ang(p), x = px(p, .12), y = py(p, .12), r = p.r * .36; g.moveTo(x + Math.cos(a - 2) * r, y + Math.sin(a - 2) * r); g.arc(x, y, r, a - 2, a - 4.3, true); } g.stroke(); }
  // A gleam running up her towards her head.
  if (o.gleam != null) for (const k of [0, 1]) { const m = o.gleam - k * 26, Q = P.filter(p => Math.abs(p.s - m) < 3.6); if (Q.length > 1) { g.globalAlpha = .85; band(.8, -.8, '#fffbe2', Q); g.globalAlpha = 1; } }
  const Q = P.filter(p => p.n % 5 === 2); if (!E.lite) for (const p of Q) halo(g, px(p, -.3), py(p, -.3), p.r * 1.15, LIGHT, .7); for (const [k, c] of E.lite ? [[.24, LIGHT]] : [[.24, LIGHT], [.12, CREAM]]) { g.fillStyle = c; g.beginPath(); for (const p of Q) { const x = px(p, -.3), y = py(p, -.3), r = p.r * k; g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill(); }
}
// From the tail forward, the far runs first, so each turn of her lies over the one behind.
function body(g, E, pts, z, o) {
  const end = pts[pts.length - 1]; if (end.z === z || z === 1 && end.z > 0) { const a = Math.atan2(-end.ty, -end.tx); MANE.forEach((c, i) => { g.fillStyle = c; g.beginPath(); petal(g, end.x, end.y, 5 - i * .5, .85, a - .6 + i * .3 + Math.sin(E.time * 5 + i) * .12); g.fill(); }); }
  for (let i = pts.length - 1; i > 0;) { let k = i; while (k > 0 && pts[k].z === pts[i].z) k--; if (pts[i].z === z) part(g, E, pts.slice(k, Math.min(pts.length, i + 2)), o); if (k === i) break; i = k; }
}
// ---- her head: nose at 0, 0, facing right, as in the chase. o: look (where her eye turns), lid (0 open, 1 shut and content), jaw, blush, wh: where the lower lantern hangs, or null.
function head(g, E, x, y, a, o) {
  const t = E.time, w = Math.sin(t * 5), m = o.jaw, ca = Math.cos(a), sa = Math.sin(a); g.save(); g.translate(x, y); g.rotate(a); g.scale(SIZE, -SIZE);
  const plume = (n, at) => { g.fillStyle = INK; g.beginPath(); for (let i = 0; i < n; i++) petal(g, ...at(i, .5)); g.fill(); for (let c = 0; c < 5; c++) { g.fillStyle = MANE[c]; g.beginPath(); for (let i = c; i < n; i += 5) petal(g, ...at(i, 0)); g.fill(); } };
  plume(9, (i, k) => [-9.4 - Math.cos((i - 4) * .3) * .8 + k, -4.2 + i * 1.12, 10.5 - Math.abs(i - 3) * .6 + k * 2, 1.9 + k * 1.3, Math.PI + .95 - i * .24 + Math.sin(t * 6 + i * .9) * .1]);
  for (const [ax, ay, k] of [[-7.6, -5.4, .82], [-9.4, -5, 1]]) for (const [lw, c] of [[1.75, INK], [1, k < 1 ? '#e6c79a' : CREAM]]) { g.strokeStyle = c; g.lineWidth = lw * k; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(ax - 1.4 * k, ay - 4.6 * k, ax - 7 * k, ay - 5.4 * k); g.moveTo(ax - 1.9 * k, ay - 3.4 * k); g.quadraticCurveTo(ax - 1.6 * k, ay - 5.6 * k, ax - 3 * k, ay - 7 * k); g.stroke(); }
  const jaw = k => { g.beginPath(); g.moveTo(-11.6 - k, 1); g.lineTo(-6, 1.2 - k); g.quadraticCurveTo(-3.6, 1.6 + m - k, -1.5 + k * .4, 1.7 + m - k); g.quadraticCurveTo(-.1 + k, 2.3 + m, -1.3 + k * .6, 3.4 + m + k * .7); g.quadraticCurveTo(-5.5, 6.5 + m * .5 + k, -11.6 - k, 5.1 + k); g.closePath(); }; g.fillStyle = INK; jaw(.5); g.fill(); g.fillStyle = BELLY; jaw(0); g.fill();
  g.fillStyle = '#5a1840'; g.beginPath(); g.moveTo(-.6, .6); g.lineTo(-8, .6); g.quadraticCurveTo(-6.6, 3.5 + m * .4, -4, 2.8 + m * .75); g.quadraticCurveTo(-2.6, 1.9 + m, -1.4, 1.9 + m); g.closePath(); g.fill(); g.fillStyle = '#ff7a8f'; g.beginPath(); g.ellipse(-4, 2 + m * .72, 2.2, .3 + m * .3, .12, 0, TAU); g.fill();
  const face = k => { g.beginPath(); g.moveTo(-11.4, -3.6); g.bezierCurveTo(-9.8, -6.2 - k, -5.6, -6.6 - k, -4, -4 - k); g.bezierCurveTo(-3, -2.7 - k, -1.8, -3.1 - k, -.8, -2.7 - k); g.bezierCurveTo(.6 + k, -2.2 - k, .6 + k, .5 + k, -.8, 1.2 + k); g.bezierCurveTo(-3, 2 + k, -5, .7 + k, -7.6, 2.3 + k); g.bezierCurveTo(-9, 3.3 + k, -10.4, 3.6 + k, -11.4, 3); g.quadraticCurveTo(-12.6, 0, -11.4, -3.6); g.closePath(); };
  g.fillStyle = INK; face(.5); g.fill(); g.fillStyle = BACK; face(0); g.fill(); g.fillStyle = SHINE; g.beginPath(); g.moveTo(-11.3, -3.6); g.bezierCurveTo(-9.8, -6.1, -5.6, -6.5, -4, -4); g.quadraticCurveTo(-2.6, -2.8, -1, -2.6); g.quadraticCurveTo(-5, -.6, -11.8, -2); g.closePath(); g.fill();
  g.strokeStyle = CREAM; g.lineWidth = .4; g.beginPath(); g.moveTo(-11.4, -4.5); g.bezierCurveTo(-9.6, -6.2, -5.8, -6.4, -4.1, -3.9); g.bezierCurveTo(-3, -2.5, -1.8, -2.9, -.9, -2.5); g.stroke(); disc(g, -1.1, -1.25, .36, INK); g.globalAlpha = .5 + o.blush * .5; g.fillStyle = '#ff7f9f'; g.beginPath(); g.ellipse(-8.3, 1.1, 1.3 + o.blush * .5, .75 + o.blush * .3, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
  plume(7, (i, k) => [-10.7 - Math.sin(i / 6 * Math.PI) * .6 + k, -4.4 + i * 1.4, 5.6 - Math.abs(i - 3) * .3 + k * 2, 1.8 + k * 1.3, Math.PI + .95 - i * .31 + Math.sin(t * 6 + i * 1.3) * .08]);
  // Her eye, amber and proud of itself, or shut with pleasure.
  if (o.lid > .85) for (const [c, lw] of [[INK, 1.5], [CREAM, .6]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.arc(-6.5, -1.4, 1.9, Math.PI + .3, -.3); g.stroke(); }
  else { g.save(); g.translate(-6.5, -2.3); g.scale(1, 1 - o.lid); disc(g, 0, 0, 2.5, INK); disc(g, 0, 0, 2.15, CREAM); disc(g, .45 * o.look[0], .1 + .5 * o.look[1], 1.5, '#ffb52e'); disc(g, .85 * o.look[0], .1 + .75 * o.look[1], .9, INK); disc(g, .85 * o.look[0] + .35, -.4 + .7 * o.look[1], .36, '#ffffff'); g.restore(); }
  // Whiskers with a lantern on each.
  const D = [[-3.4 + w * .5, -9.2 + Math.sin(t * 4) * .8], [-4.2 + w * .5, 7.6 + Math.sin(t * 4 + 2) * .8]]; if (o.wh) { const dx = o.wh[0] - x, dy = o.wh[1] - y; D[1] = [mix(D[1][0], (dx * ca + dy * sa) / SIZE, o.wh[2]), mix(D[1][1], (dx * sa - dy * ca) / SIZE, o.wh[2])]; }
  D.forEach(([X, Y], i) => { g.strokeStyle = GLOW; g.lineWidth = .4; g.beginPath(); g.moveTo(-.4, i ? .9 : -1.9); g.bezierCurveTo(3.4 + (i && o.wh ? o.wh[2] * 3 : 0), i ? 1.6 : -3.4, Math.max(2.4, X + 1.5), Y * .8 - (i && o.wh ? o.wh[2] * 3 : 0), X, Y); g.stroke(); halo(g, X, Y, 4.4 + (i && o.wh ? o.wh[2] * 3 : 0), LIGHT, 1); disc(g, X, Y, .95, LIGHT); disc(g, X, Y, .5, CREAM); }); g.restore();
}

// ---- the light
const heart = E => [mix(E.L, E.R, .66), mix(E.T, E.B, .36)], lamp = E => [14.45, E.G(15) - 6.3];
const FAN = [1.1, 1.0, .925, .84, .7, .43, .17, -.05]; // where each band begins, in half turns: closer together on your side, where the sky is long
// The prism: seven flat bands from the middle of her, opening like a fan over the whole sky, with a paler heart and a fine bright line between each and the next.
function prism(g, E, open, a, turn) {
  if (a <= .01) return; const [x, y] = heart(E), R = 66, at = i => -Math.PI * mix(.56, FAN[i], open) + turn; g.globalAlpha = a * .88;
  BOW.forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(at(i)) * R, y + Math.sin(at(i)) * R); g.lineTo(x + Math.cos(at(i + 1)) * R, y + Math.sin(at(i + 1)) * R); g.closePath(); g.fill(); });
  g.fillStyle = CREAM; for (const [r, q] of [[29, .15], [17, .22]]) { g.globalAlpha = a * q; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r * (.5 + .5 * open), at(0), at(7)); g.closePath(); g.fill(); }
  g.globalAlpha = a * .5; g.strokeStyle = CREAM; g.lineWidth = .16; g.beginPath(); for (let i = 1; i < 7; i++) { g.moveTo(x, y); g.lineTo(x + Math.cos(at(i)) * R, y + Math.sin(at(i)) * R); } g.stroke(); g.globalAlpha = 1;
}
// Stained glass on the grass and in the air, sliding from her side of the island to yours. Thin enough to see everybody through.
function panes(g, E, u, a) {
  if (a <= .01) return; const W = 5.4, x0 = mix(27, -19, u); BOW.forEach((c, i) => { const x = x0 + i * W, l = Math.max(x, E.L - 2), r = Math.min(x + W, 25.4); if (r <= l) return; const y0 = E.G(l), y1 = E.G(r); g.fillStyle = c; g.globalAlpha = a * .2; g.beginPath(); g.moveTo(l, y0); g.lineTo(r, y1); g.lineTo(r + 9, y1 - 14); g.lineTo(l + 9, y0 - 14); g.closePath(); g.fill();
    g.globalAlpha = a * .85; g.beginPath(); for (let k = 0; k < 3; k++) { const q = x + W * (k + .5) / 3, h = W / 6 - .12, f = k % 2 * .35; if (q - h - .6 < E.L || q + h > 25.2) continue; const y = E.G(q); g.moveTo(q - h, y + .12 + f); g.lineTo(q + h, y + .12); g.lineTo(q + h - .7, y + 1.05); g.lineTo(q - h - .7, y + 1.05 + f * .4); g.closePath(); } g.fill(); }); g.globalAlpha = 1;
}
// Little lozenges of coloured glass thrown up and floating down.
function chips(g, E, t) {
  if (t <= 0 || t > 1.7) return; const [x, y] = heart(E), n = few(14, 35); BOW.forEach((c, j) => { g.fillStyle = c; g.beginPath(); for (let i = j; i < n; i += 7) { const v = t / (1.2 + i % 4 * .15); if (v >= 1) continue; const a = -Math.PI * (.04 + .92 * (i * .618 % 1)), d = 5 + (6 + i % 5 * 3.4) * out(v * 1.4), X = x + Math.cos(a) * d * 1.5, Y = y + Math.sin(a) * d * .8 + v * v * 5, r = (.4 + i % 3 * .22) * Math.min(1, (1 - v) * 3), q = r * Math.cos(t * 5 + i); g.moveTo(X, Y - r * 1.5); g.lineTo(X + q, Y); g.lineTo(X, Y + r * 1.5); g.lineTo(X - q, Y); g.closePath(); } g.fill(); });
}
// The lighthouse shines up through her as she goes over, and comes out of her back in three colours.
function through(g, E, t) {
  const a = bell(t, .95, 1.1, 1.5, 1.75); if (a <= 0) return; const [x, y] = lamp(E), q = mix(-1.25, -1.95, soft((t - .95) / .8)), H = E.G(15) - 11.8, d = (H - y) / Math.sin(q), at = (r, k) => [x + Math.cos(q + k) * r, y + Math.sin(q + k) * r]; g.globalAlpha = a * .6; g.fillStyle = '#fff3b0'; g.beginPath(); g.moveTo(x, y); g.lineTo(...at(d, -.16)); g.lineTo(...at(d, .16)); g.closePath(); g.fill(); [0, 2, 4, 6].forEach((c, i) => { g.globalAlpha = a * .7; g.fillStyle = BOW[c]; g.beginPath(); g.moveTo(...at(d, -.16 + i * .08)); g.lineTo(...at(d, -.08 + i * .08)); g.lineTo(...at(d * 4, -.44 + (i + 1) * .22)); g.lineTo(...at(d * 4, -.44 + i * .22)); g.closePath(); g.fill(); }); g.globalAlpha = 1;
}
const lift = E => E.G(20);

// Everything she is doing at this moment.
function acting(E) {
  const t = E.t, o = { clear: .8, lit: 0, gleam: null, tug: 0, tight: 0, swell: 0, wave: 0, look: [1, .2], lid: 0, jaw: 1.3 + Math.sin(E.time * 7) * .2, blush: 0, wh: null, nod: 0, dx: 0, dy: 0 }; if (Math.sin(E.time * 1.7) > .985) o.lid = .95;
  if (!E.clean) { o.lit = bell(t, 1, 1.4, 2, 2.6) * .7; o.lid = t > 1.5 && t < 2.05 ? .95 : o.lid; o.nod = Math.sin(clamp((t - 2.15) / .55) * Math.PI) * .75 + Math.sin(clamp((t - 2.75) / .3) * Math.PI) * .2; o.jaw = .8; o.look = [1, .8]; o.dx = -Math.sin(clamp((t - 2.15) / .55) * Math.PI) * .5; o.dy = -o.dx * 1.6; return o; }
  if (E.calm) { o.lit = bell(t, 2.2, 3.4, 3.8, 5); const n = soft((t - 4.3) / .8); o.lid = n > .6 || t > 2.6 && t < 3.6 ? .95 : o.lid; o.jaw = .7; o.nod = n * .15; o.wh = [4.75, E.G(4.7) - 2.3, n]; return o; }
  const g = clamp((t - 2.1) / .55), pop = clamp((t - HIT) / .5); o.lit = Math.max(bell(t, .7, .95, 1.3, 1.6) * .5, t < HIT ? soft((t - 2.2) / .5) : 1 - soft((t - HIT - .5) / .6)); if (t > 2 && t < HIT) { o.gleam = mix(80, -14, (t - 2) / .7); o.swell = g; } o.tight = t < HIT ? soft(g) * .13 : (1 - pop) * (1 - pop) * Math.cos(pop * 9) * .13; o.clear = mix(.8, 1, soft((t - 3.5) / .3));
  if (t > 2.45 && t < 3.15) { o.lid = .95; o.jaw = .7; }
  // The bow, very low, with her eye shut.
  o.nod = bell(t, 3, 3.18, 3.24, 3.4) * .75; if (o.nod > .05) o.lid = .95;
  if (t > 3.95) { const p = t - 4.24, pull = Math.max(bell(t, 4.2, 4.27, 4.3, 4.42), bell(t, 4.52, 4.6, 4.66, 4.78)); o.tug = pull; o.dx = -pull * 1.1 + (p > 0 && p < .3 ? Math.sin(p * 30) * .4 * (1 - p / .3) : 0); o.blush = soft(p / .3); o.wave = bell(t, 4.35, 4.5, 5.5, 5.9); o.look = t < 4.2 ? [1, .2] : t < 4.85 ? [-1, -.2] : [1, .9]; o.jaw = pull > .3 ? .1 : t < 4.85 ? 1.7 : .8; if (t > 4.42 && t < 4.5 || t > 4.8 && t < 4.88) o.lid = .95;
    const n = soft((t - 4.85) / .4); o.dy = n * 1.7; o.dx -= n * .9; o.nod = n * .22; if (t > 5.2) o.lid = .95; if (n) o.wh = [4.75 + Math.sin((t - 5.2) * 8) * .16 * n, E.G(4.7) - 2.25, n]; }
  return o;
}
function snake(g, E, layer) {
  if (E.t < 0) return; const o = E.act, pts = E.pts, P = lay(E), D = flown(P, E.t), a = along(P, D), b = along(P, D - 1.6), H = lift(E), near = a[2] > 0, show = () => { let an = Math.atan2(a[1] - b[1], a[0] - b[0]); const settle = E.clean ? E.calm ? soft((E.t - 3.4) / 1) : Math.max(bell(E.t, 2.45, 2.65, 3.2, 3.4), soft((E.t - 4.1) / .2)) : soft((E.t - 1.8) / .3); let d = Math.PI - an; d = Math.atan2(Math.sin(d), Math.cos(d)); an += d * settle * .75; const k = 1 - o.tight, X = 22 + (a[0] - 22) * k + o.dx, Y = -1.6 + (a[1] + 1.6) * k + o.dy; head(g, E, X, Y + H, an - o.nod, o); };
  // Her neck always reaches her head, wherever she has moved it to.
  if (layer === 'far') { body(g, E, pts, 0, o); if (!near) show(); } else { body(g, E, pts, 1, o); body(g, E, pts, 2, o); if (near) show(); }
}
function draw(g, E, layer) {
  const t = E.t, since = t - HIT;
  if (layer === 'far') { E.act = acting(E); E.pts = spine(E, E.act); const o = E.act; E.pts.forEach(p => { const k = Math.exp(-(p.s - NECK) / 4); p.x += o.dx * k; p.y += o.dy * k; });
    const [x, y] = heart(E);
    if (!E.clean) { // one modest rainbow
      const a = bell(t, 1.25, 1.7, 2.5, 3.3), u = soft((t - 1.25) / .8); if (a > 0) { g.globalAlpha = a * .55; g.lineCap = 'butt'; for (let i = 0; i < 7; i++) { g.strokeStyle = BOW[i]; g.lineWidth = .75; g.beginPath(); g.arc(13, E.G(13) + 1, 15.5 - i * .72, -.12, -.12 - Math.PI * u, true); g.stroke(); } g.lineCap = 'round'; g.globalAlpha = 1; }
    } else if (E.calm) prism(g, E, soft((t - 2.4) / 1.4), bell(t, 2.4, 3.5, 3.9, 5.4) * .75, 0);
    else { const dusk = bell(t, 1.95, 2.55, 3, 4); if (dusk > 0) { g.globalAlpha = dusk * .55; g.fillStyle = '#1d0b4a'; g.fillRect(E.L - 2, E.T - 2, E.R - E.L + 4, E.B - E.T + 4); g.globalAlpha = 1; } through(g, E, t); if (since > 0) prism(g, E, .06 + .94 * out(since / .4), 1 - soft((since - .75) / 1), Math.sin(since * 1.4) * .05); }
    const w = o.lit * (E.clean ? 1 : .5); if (w > .02) { halo(g, x, y, 10 + w * 9, '#fff3b0', w); if (E.clean && !E.calm) disc(g, x, y, 4.2 * w * (since > 0 ? 1 + out(since / .15) * .5 : .6 + .4 * w), '#fffbe2'); } snake(g, E, layer); return; }
  if (layer === 'mid') { snake(g, E, layer); return; }
  if (layer === 'front') { if (E.clean) { if (E.calm) panes(g, E, soft((t - 2.6) / 2.6), bell(t, 2.6, 3.4, 4, 5.2) * .7); else { panes(g, E, out((since - .05) / 1.5) * .9, bell(since, .02, .25, 1, 1.8)); chips(g, E, since); } if (E.act.wh) { const [x, y, n] = E.act.wh; halo(g, x, y, 3.4, LIGHT, n * .6); } } return; }
  if (E.clean && !E.calm && since >= 0 && since < .2) { g.globalAlpha = .18 * Math.pow(1 - since / .2, 1.5); g.fillStyle = '#fffbe2'; g.fillRect(0, 0, E.W, E.H); g.globalAlpha = 1; }
}
root.Escape.add('isinglass', { len: [3, 5.5], view: () => 6, hop: E => { const u = E.clean ? (E.t - HIT - .12) / .42 : (E.t - 2.3) / .3; return u > 0 && u < 1 ? Math.sin(u * Math.PI) * (E.clean ? .9 : .35) : 0; },
  cues: E => !E.clean ? [[.1, 'escape-glass-rise', 0, 8], [1.05, 'escape-glass-loop', 0, 10]] : E.calm ? [[.1, 'escape-glass-rise', 0, 6], [2.5, 'escape-glass-loop', 0, 0], [4.9, 'escape-glass-nuzzle', 0, 8]] : [[.1, 'escape-glass-rise', 0, 10], [2.05, 'escape-glass-gather', 0, 8], [HIT, 'escape-glass-prism', .35, 36], [4.24, 'escape-glass-knot', .06, 14], [5.2, 'escape-glass-nuzzle', 0, 8]], draw });
})(typeof window === 'undefined' ? globalThis : window);
