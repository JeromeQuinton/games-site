// Isinglass chases the Rush run of Last Light Tower: a race, not a hunt. She winds herself round the road behind you, loops the loop round your last leap, and is gone ahead before you reach the stretch where she herself is the road.
(function (root) {
const { clamp } = root.Core, soft = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
// lift: the one high branch of this stretch runs from 427 to 453, just where her eye would be, so she ducks under it.
root.GiantChase.add('tower', { giant: 'isinglass', region: 1, from: 284, to: 536, early: 47, v: 13.9, far: 19, back: 15, lift: x => -4.2 * soft((x - 419) / 10) * (1 - soft((x - 459) / 14)), call: 'Isinglass wants to race! Go!', won: 'You outran Isinglass! +1 light and 40 sparks', hit: 'She caught you. Smooth landings outrun her', lost: 'Isinglass wins this one! No bumps wins a light' });
if (!root.document) return;
const A = root.Art, { leaf, disc, CREAM, INK, LIGHT } = A, { shine: halo, sight, reach } = root.GiantChase, TAU = Math.PI * 2, ease = u => u * u * (3 - 2 * u);
const DARK = '#12324f', BACK = '#1f6f96', SHINE = '#2fa9b8', BELLY = '#ffe3a6', GLOW = '#8ff5ff', MANE = ['#ff5d8f', '#ffb52e', '#5ff0d8', '#5fd8ff', '#c07bff'], LONG = 70;
const thick = s => (s < 40 ? 3.5 - s * .02 : 2.7 * Math.max(.12, 1 - (s - 40) / 24)) * (1 - .12 * Math.exp(-s / 5));
// ---- the finish. Where her nose is, measured from the end of the stretch: how far you have run, then across and down.
const KEYS = [[0, 0, 0], [.09, 8, 5], [.17, 20, 13], [.25, 32, 11], [.31, 40, 0], [.37, 33, -11], [.43, 22, -12], [.49, 14, -3], [.55, 19, 9], [.61, 34, 12], [.68, 56, 4], [.76, 92, -20], [.84, 150, -58], [1, 270, -140]];
const spline = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
let track = null, flight = null;
// The whole path once, as points an even step of the ride apart, with the distance flown at each.
function lay(gap) {
  if (track && track.gap === gap) return track; const pts = [], K = KEYS.map((k, i) => i ? k : [0, -gap, 0]), at = i => K[clamp(i, 0, K.length - 1)];
  for (let n = 0; n <= 200; n++) { const u = n / 200; let i = 0; while (i < K.length - 2 && K[i + 1][0] < u) i++; const t = (u - K[i][0]) / (K[i + 1][0] - K[i][0]), p = i ? at(i - 1) : [0, -gap - 14, 0], x = spline(p[1], at(i)[1], at(i + 1)[1], at(i + 2)[1], t), y = spline(p[2], at(i)[2], at(i + 1)[2], at(i + 2)[2], t), q = pts[n - 1]; pts.push({ x, y, d: q ? q.d + Math.hypot(x - q.x, y - q.y) : 0 }); }
  return track = { gap, pts };
}
const along = (T, d) => { const P = T.pts; if (d <= 0) return [P[0].x + d, 0]; let a = 0, b = P.length - 1; while (b - a > 1) { const m = a + b >> 1; P[m].d > d ? b = m : a = m; } const k = (d - P[a].d) / (P[b].d - P[a].d || 1); return [P[a].x + (P[b].x - P[a].x) * k, P[a].y + (P[b].y - P[a].y) * k]; };
function exit(u, x0, y0, S, C) {
  const T = lay(S.gapEnd), n = clamp(u, 0, 1) * 200, i = Math.min(199, n | 0), d = u < 0 ? u * 62 : T.pts[i].d + (T.pts[i + 1].d - T.pts[i].d) * (n - i), [a, b] = along(T, d), [e, f] = along(T, d - 2.5), X = C.giant.to;
  flight = { T, d, u, X, y0, x: X + a, y: y0 + b }; return [X + a, y0 + b, Math.atan2(b - f, a - e)];
}
// ---- her body: points from the back of her head to her tail. near: this part passes in front of the road.
function spine(x, y, tilt, time, C) {
  const F = flight && flight.x === x && flight.y === y ? flight : null, coil = F ? 1 - ease(clamp(F.u / .12, 0, 1)) : 1, pts = [];
  // The road rises and falls, and her coils go with it.
  const lv = root.GiantChase.level, base = C ? lv(C, x) : 0, road = []; for (let i = 0; i <= 7; i++) road.push(C && coil ? lv(C, x - i * 9) - base : 0); const dip = s => { const q = clamp(s / 9, 0, 6.99), i = q | 0; return road[i] + (road[i + 1] - road[i]) * (q - i); };
  for (let s = 6; s <= LONG; s += 1.25) {
    const env = ease(clamp((s - 9) / 15, 0, 1)), a = s * .25 - time * 3.6, w = Math.sin(a); let px, py;
    if (F) { const [q, r] = along(F.T, F.d - s), [q2, r2] = along(F.T, F.d - s - 1), L = Math.hypot(q - q2, r - r2) || 1, o = w * env * 1.1 * (1 - coil); px = F.X + q - (r - r2) / L * o; py = F.y0 + r + (q - q2) / L * o; } else { px = x - s; py = y; }
    py += coil * (dip(s) * env + env * (4.6 + 6.6 * w));
    // Going back along her, she comes down the near side and up the far side.
    pts.push({ x: px, y: py, s, r: thick(s), near: coil > .5 ? s > 11 && Math.cos(a) > 0 : !!F && px < F.X + 21 && px > F.X + 3 && F.d - s > 118 });
  }
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(a.x - b.x, a.y - b.y) || 1; p.tx = (a.x - b.x) / L; p.ty = (a.y - b.y) / L; }); return pts;
}
// o is across her: -1 along her back, 1 along her belly.
const px = (p, o) => p.x - p.ty * p.r * o, py = (p, o) => p.y + p.tx * p.r * o;
// She is longer than the screen is wide, so only what can be seen of her is painted: E is the edges of the screen, m how far a leaf or a glow can reach.
const seen = (p, E, m) => p.x > E[0] - m && p.x < E[1] + m && p.y > E[2] - m && p.y < E[3] + m;
function part(g, P, time, lite, E) {
  let i0 = 0, i1 = P.length - 1; while (i0 <= i1 && !seen(P[i0], E, 12)) i0++; if (i0 > i1) return; while (!seen(P[i1], E, 12)) i1--; P = P.slice(Math.max(0, i0 - 1), i1 + 2);
  const band = (a, b, c, k = 0) => { g.fillStyle = c; g.beginPath(); P.forEach((p, i) => { const o = a - k / p.r; i ? g.lineTo(px(p, o), py(p, o)) : g.moveTo(px(p, o), py(p, o)); }); for (let i = P.length - 1; i >= 0; i--) { const p = P[i], o = b + k / p.r; g.lineTo(px(p, o), py(p, o)); } g.fill(); };
  const ang = p => Math.atan2(p.ty, p.tx);
  for (const p of P) { if (!seen(p, E, 12)) continue; const n = Math.round(p.s / 1.25); if (n % 3 === 0) leaf(g, px(p, -.9), py(p, -.9), 1.3 + p.r * .8, .75, ang(p) - 2.45 + Math.sin(time * 6 + p.s) * .12, MANE[n / 3 % 2], '#ffffff66'); if (n % 6 === 2) for (let i = 0; i < 3; i++) leaf(g, px(p, .85), py(p, .85), (6 - i * 1.2) * p.r / 3.4, 1.05, ang(p) + 2.35 + i * .24 + Math.sin(time * 5 + p.s) * .16, [MANE[4], MANE[3], '#5dffb0'][i], '#ffffff55'); }
  band(-1, 1, INK, .42); band(-1, 1, BACK); band(-.96, -.3, SHINE); band(.58, 1, BELLY);
  g.strokeStyle = GLOW; g.lineWidth = .2; for (const p of P) if (Math.round(p.s / 1.25) % 2 === 0 && seen(p, E, 6)) { const a = ang(p); g.beginPath(); g.arc(px(p, -.12), py(p, -.12), p.r * .36, a + 2, a + 4.3); g.stroke(); }
  g.strokeStyle = '#d9a860'; g.lineWidth = .16; g.beginPath(); for (const p of P) { g.moveTo(px(p, .6), py(p, .6)); g.lineTo(px(p, .98), py(p, .98)); } g.stroke();
  g.strokeStyle = CREAM; g.lineWidth = .32; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(px(p, -.97), py(p, -.97)) : g.moveTo(px(p, -.97), py(p, -.97))); g.stroke();
  for (const p of P) if (Math.round(p.s / 1.25) % 4 === 1 && seen(p, E, 8)) { const x = px(p, .3), y = py(p, .3), r = p.r / 3.4; if (!lite) halo(g, x, y, 3.2 * r, LIGHT, .75 + Math.sin(time * 4 + p.s) * .2); disc(g, x, y, .72 * r, LIGHT); disc(g, x, y, .36 * r, CREAM); }
}
function body(g, pts, near, time, lite) {
  const E = sight(g); if (!near && seen(pts[pts.length - 1], E, 12)) { const p = pts[pts.length - 1], a = Math.atan2(-p.ty, -p.tx); for (let i = 0; i < 5; i++) leaf(g, p.x, p.y, 10 - i, 1.7, a - .6 + i * .3 + Math.sin(time * 5 + i) * .12, MANE[i], '#ffffff66'); }
  // From the tail forward, so each turn of her lies over the one behind. Runs overlap by a point so no seam shows.
  for (let i = pts.length - 1; i > 0;) { let k = i; while (k > 0 && pts[k].near === pts[i].near) k--; if (pts[i].near === near) part(g, pts.slice(near ? k : Math.max(0, k - 1), near ? i + 1 : Math.min(pts.length, i + 2)), time, lite, E); if (k === i) break; i = k; }
}
// The frill behind her cheek. Drawn again over the road side, so it covers the place where a near coil begins.
function ruff(g, time) {
  for (let j = 0; j < 9; j++) { const i = j % 2 ? 8 - (j >> 1) : j >> 1, a = Math.PI + .95 - i * .235 + Math.sin(time * 6 + i * 1.3) * .08, x = -10.7 - Math.sin(i / 8 * Math.PI) * .6, y = -4.7 + i * 1.12; for (const [k, c] of [[.4, INK], [0, MANE[(i + 2) % 5]]]) leaf(g, x + k * .5, y, 5.6 - Math.abs(i - 4) * .25 + k, 1.6 + k * 1.3, a, c, k ? 0 : '#ffffff55'); }
}
function head(g, x, y, tilt, time, close) {
  const w = Math.sin(time * 5), m = 1.9 + close * 1.3 + Math.sin(time * 9) * .3; g.save(); g.translate(x, y); g.rotate(tilt + Math.sin(time * 3.6) * .035); g.lineJoin = g.lineCap = 'round';
  // Mane, streaming.
  for (let i = 0; i < 9; i++) { const a = Math.PI + .95 - i * .24 + Math.sin(time * 6 + i * .9) * .1; for (const [k, c] of [[.9, INK], [0, MANE[i % 5]]]) leaf(g, -9.4 - Math.cos((i - 4) * .3) * .8, -4.2 + i * 1.12, 10.5 - Math.abs(i - 3) * .6 + k * .7, 1.75 + k * .75, a, c, k ? 0 : '#ffffff55'); }
  // Antlers: cream over dark, with amber tips.
  for (const [ax, ay, k] of [[-7.6, -5.4, .82], [-9.4, -5, 1]]) for (const [lw, c] of [[1.75, INK], [1, k < 1 ? '#e6c79a' : CREAM]]) { g.strokeStyle = c; g.lineWidth = lw * k; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(ax - 1.4 * k, ay - 4.6 * k, ax - 7 * k, ay - 5.4 * k); g.moveTo(ax - 1.9 * k, ay - 3.4 * k); g.quadraticCurveTo(ax - 1.6 * k, ay - 5.6 * k, ax - 3 * k, ay - 7 * k); g.stroke(); }
  // Lower jaw, then mouth, then the rest of her face over both.
  const jaw = k => { g.beginPath(); g.moveTo(-11.6 - k, 1); g.lineTo(-6, 1.2 - k); g.quadraticCurveTo(-3.6, 1.6 + m - k, -1.5 + k * .4, 1.7 + m - k); g.quadraticCurveTo(-.1 + k, 2.3 + m, -1.3 + k * .6, 3.4 + m + k * .7); g.quadraticCurveTo(-5.5, 6.5 + m * .5 + k, -11.6 - k, 5.1 + k); g.closePath(); };
  g.fillStyle = INK; jaw(.45); g.fill(); g.fillStyle = BELLY; jaw(0); g.fill();
  g.fillStyle = '#5a1840'; g.beginPath(); g.moveTo(-.6, .6); g.lineTo(-8, .6); g.quadraticCurveTo(-6.6, 3.5 + m * .4, -4, 2.8 + m * .75); g.quadraticCurveTo(-2.6, 1.9 + m, -1.4, 1.9 + m); g.closePath(); g.fill(); g.fillStyle = '#ff7a8f'; g.beginPath(); g.ellipse(-4, 2 + m * .72, 2.2, .8, .12, 0, TAU); g.fill();
  const face = k => { g.beginPath(); g.moveTo(-11.4, -3.6); g.bezierCurveTo(-9.8, -6.2 - k, -5.6, -6.6 - k, -4, -4 - k); g.bezierCurveTo(-3, -2.7 - k, -1.8, -3.1 - k, -.8, -2.7 - k); g.bezierCurveTo(.6 + k, -2.2 - k, .6 + k, .5 + k, -.8, 1.2 + k); g.bezierCurveTo(-3, 2 + k, -5, .7 + k, -7.6, 2.3 + k); g.bezierCurveTo(-9, 3.3 + k, -10.4, 3.6 + k, -11.4, 3); g.quadraticCurveTo(-12.6, 0, -11.4, -3.6); g.closePath(); };
  g.fillStyle = INK; face(.45); g.fill(); g.fillStyle = BACK; face(0); g.fill(); g.save(); face(0); g.clip(); g.fillStyle = SHINE; g.beginPath(); g.ellipse(-7.4, -5.2, 8.6, 3.3, .3, 0, TAU); g.fill(); g.strokeStyle = GLOW; g.lineWidth = .22; for (const [a, b] of [[-10.8, -.2], [-9.4, 1.2], [-10.9, 2.1], [-2.7, -1.5], [-3.6, -.4]]) { g.beginPath(); g.arc(a, b, .75, .3, 2.6); g.stroke(); } g.restore();
  g.strokeStyle = CREAM; g.lineWidth = .34; g.beginPath(); g.moveTo(-11.4, -4.5); g.bezierCurveTo(-9.6, -6.2, -5.8, -6.4, -4.1, -3.9); g.bezierCurveTo(-3, -2.5, -1.8, -2.9, -.9, -2.5); g.stroke(); disc(g, -1.1, -1.25, .36, INK); g.fillStyle = '#ff9db588'; g.beginPath(); g.ellipse(-8.4, 1.1, 1.3, .75, 0, 0, TAU); g.fill();
  ruff(g, time);
  // Eye: amber, wide, delighted.
  const blink = Math.sin(time * 1.7) > .985 ? .12 : 1; g.save(); g.translate(-6.5, -2.3); g.scale(1, blink); disc(g, 0, 0, 2.3, INK); disc(g, 0, 0, 1.98, CREAM); disc(g, .45, .1, 1.45, '#ffb52e'); disc(g, .72, .15, .85 - close * .15, INK); disc(g, 1.05, -.3, .34, '#ffffff'); g.restore();
  // Whiskers with a lantern on each, blown back over her. When she has nearly got you they come forward, one over you and one under, to tickle, and turn blue so nobody takes them for lights to collect.
  const near = reach(close); for (const [a, b, l] of [[0, -9.4, 6], [1, 7.6, 7.5]]) { const tx = -l * .55 + w * .5 + near * (l * .55 + 5.5 + Math.sin(time * 7 + a * 3) * 1.3), ty = b * (1 - near * .3) + Math.sin(time * 4 + a * 2) * .8; g.strokeStyle = GLOW; g.lineWidth = .34; g.beginPath(); g.moveTo(-.4, a ? .9 : -1.9); g.bezierCurveTo(3.4, a ? 1.6 : -3.4, 2.4, ty * .8, tx, ty); g.stroke(); halo(g, tx, ty, 3.6, LIGHT, 1 - near); if (near) halo(g, tx, ty, 5, GLOW, near); disc(g, tx, ty, .72, near ? A.mix(LIGHT, GLOW, near) : LIGHT); disc(g, tx, ty, .4, CREAM); }
  g.restore();
}
// A hanging thorn she has reached is brushed aside, so its long cord never lies across her face. It is behind you by then.
const hung = A.REG[1].items, bell = hung.bell;
hung.bell = (g, o, S, ...rest) => { const a = S.big > 0 && S.big < 4 ? clamp(1 - (S.gx - o.x - 1) / 2.5, 0, 1) : 1; if (!a) return; g.save(); g.globalAlpha *= a; bell(g, o, S, ...rest); g.restore(); };
// Under the branch her eye is as low as the tall plants, so she flattens each one as she comes to it. Plants are only for looks.
const tread = (C, x) => { for (const p of C.pieces) if (p.spots && p.x1 > 412 && p.x0 < 466) for (const s of p.spots) if (s.back && s.x > 412 && s.x < 466) { s.full = s.full || s.s; s.s = s.full * (1 - .75 * soft((x - s.x) / 3)); } };
// A long way off: she threads in and out of the cloud, hump after hump, with her lanterns lit.
function far(g, v, time, col, H, C) {
  const sea = H * .74, hx = 106 - v * 128, P = [], f = x => sea - 3 - Math.sin(x * .2) * H * .2, fog = A.mix(A.th(C.theme).mist, CREAM, .35); for (let s = 0; s <= 58; s += 1.5) P.push([hx + s, f(hx + s), 2.1 * Math.min(1, (60 - s) / 30)]);
  g.save(); g.beginPath(); g.rect(-20, -5, 140, sea + 5); g.clip(); g.fillStyle = col; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1] - p[2]) : g.moveTo(p[0], p[1] - p[2])); for (let i = P.length - 1; i >= 0; i--) g.lineTo(P[i][0], P[i][1] + P[i][2]); g.fill();
  for (let i = 3; i < P.length; i += 2) leaf(g, P[i][0], P[i][1] - P[i][2] * .8, 2.4, .6, -.75, col); for (let i = 4; i < P.length - 6; i += 4) { halo(g, P[i][0], P[i][1], 2.2, LIGHT, .8); disc(g, P[i][0], P[i][1], .42, LIGHT); }
  const a = Math.atan2(f(hx + 2) - f(hx - 2), 4) ; g.translate(hx, f(hx)); g.rotate(a); for (let i = 0; i < 6; i++) leaf(g, 1.6, -1.8 + i * .75, 5.4, 1, -.8 + i * .3, col); g.strokeStyle = col; g.lineWidth = .55; g.beginPath(); g.moveTo(1, -2); g.quadraticCurveTo(1.6, -5, 5, -5.6); g.moveTo(1.8, -3.8); g.lineTo(2.2, -6.2); g.stroke(); g.fillStyle = col; g.beginPath(); g.ellipse(-1.6, 0, 4.4, 2.5, 0, 0, TAU); g.fill(); disc(g, -1.6, -.8, .68, '#ffb52e'); g.restore();
  // A little mist wherever she goes in or comes out.
  for (let k = 0; k < 8; k++) { const x = (k * Math.PI + (k % 2 ? .15 : -.15)) / .2; if (x > hx - 1 && x < hx + 56) { g.globalAlpha = .75; for (let i = -1; i < 2; i++) disc(g, x + i * 2, sea + .5 - Math.sin(time * 3 + k + i) * .3, 1.7 - Math.abs(i) * .4, fog); } } g.globalAlpha = 1;
}
root.GiantChase.look('isinglass', { y: 4.4, exit, far, draw(g, x, y, tilt, time, front, close, C) {
  if (!front && x < 500) tread(C, x);
  const lite = root.Feel && root.Feel.lite, pts = spine(x, y, tilt, time, C); g.save(); g.lineJoin = g.lineCap = 'round'; body(g, pts, front, time, lite); if (front && !(flight && flight.x === x && flight.y === y)) { g.translate(x, y); g.rotate(tilt + Math.sin(time * 3.6) * .035); ruff(g, time); } g.restore(); if (!front) head(g, x, y, tilt, time, close);
} });
})(globalThis);
