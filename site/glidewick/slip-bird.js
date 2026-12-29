// Halcyon: the great migrating crane whose slipstream carries the courier. Shapes only, no clock but o.time.
// (x, y) is the tip of her tail; she faces right. flap 0 = wings fully up, .5 = fully down. While her wings are up you see their gold undersides; down, their teal backs.
(function (root) {
if (typeof document === 'undefined' || !root.Art) return;
const { halo, CREAM, INK, LIGHT } = root.Art, TAU = Math.PI * 2, { sin, cos, max, min, PI } = Math;
const lerp = (a, b, t) => a + (b - a) * t, cl = t => t < 0 ? 0 : t > 1 ? 1 : t, sm = t => (t = cl(t), t * t * (3 - 2 * t));
const NAVY = '#262a78', TEAL = '#137c92', LIT = '#38c6bf', MINT = '#b8ffe6', CORAL = '#ff6b5c', ROSE = '#d63f62', GOLD = '#ffc042', PEACH = '#ffd9a6';
// The view is from a little above, so the near wing never quite disappears as it passes level.
const VIEW = .22, CE = cos(VIEW), SE = sin(VIEW);
const FACE = [ // [flight feathers, every other one, their tips, long coverts, short coverts, arm]
  { up: [TEAL, '#1a93a0', GOLD, NAVY, '#1b5f95', LIT], under: [CORAL, '#ff8a5f', GOLD, PEACH, '#ffb879', TEAL] },
  { up: ['#0f5676', '#136a84', '#e59a4a', '#1f2264', '#174a7c', '#2a9aa4'], under: ['#cf4a5e', '#dc6260', '#eda848', '#eab08a', '#dc8a66', '#0f5676'] }
];
const GREAT = {
  tail: 12, body: [10, 26.5, -.4, 3.9], neck: [[20.5, -.5], [30, .1], [28.4, -6.6], [36, -7]], nw: [3, .95], head: [36.6, -7.1, 2.3], beak: 46, eye: 1.16, legs: .8,
  wing: { x: 19.4, y: -1.7, arm: 16.5, sec: 11, prim: 13.4, n: 15, w: 1.55 }, plumes: 5, lamps: 5, ink: .42
};
// Her young one: a round, fluffy body, a short neck, and a head too big for it. Drawn at the same length, then scaled.
const YOUNG = {
  tail: 11, body: [6, 30, 0, 7.2], neck: [[19, -.6], [26, -1], [27, -6], [32.5, -7]], nw: [6, 4.2], head: [34.6, -7.6, 5.6], beak: 45, eye: 2.35, legs: .7,
  wing: { x: 18.6, y: -3.4, arm: 13, sec: 11, prim: 11, n: 10, w: 2 }, plumes: 3, lamps: 1, ink: .85, young: 1
};
const bez = (p, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0], a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1]]; };

// ---- a wing: a bone of joints that lag one another, with feathers fanned along it, turned in space and laid flat
function pose(W, flap, side) {
  const a = flap * TAU + .4, N = 16, B = W.arm, lift = l => { const c = cos(a - l); return .2 + 1.02 * c * (1.32 - .32 * c * c) - .1 * cos(2 * (a - l)); }, open = .6 + .4 * sin(a + .25), shut = 1 - open;
  const bone = []; let d = 0, z = 0;
  for (let i = 0; i <= N; i++) { const s = i / N, f = lift(-.12 + .5 * s) + .16 * shut * (s < .5 ? 1 : -1); if (i) { d += cos(f) * B / N; z += sin(f) * B / N; } bone.push([W.x + (side < 0 ? 2.4 : 0) + 2.6 * sin(PI * min(1, s * 1.15)) - (1.6 + 4.6 * shut) * s * s, d, z, f]); }
  const Y0 = W.y + (side < 0 ? 1.1 : 0), P = (x, d, z) => [x, Y0 - z * CE + side * d * SE];
  const at = s => { const q = cl(s) * N, i = min(N - 1, q | 0), t = q - i, u = bone[i], v = bone[i + 1]; return [lerp(u[0], v[0], t), lerp(u[1], v[1], t), lerp(u[2], v[2], t), lerp(u[3], v[3], t)]; };
  // One feather from s along the bone, pointing `ang` out from straight back.
  const plume = (s, ang, len, wide, bend) => {
    const q0 = at(s), x = q0[0] - .9, d = q0[1], z = q0[2], f = lift(-.12 + .5 * s + bend), co = cos(ang), si = sin(ang), cf = cos(f), sf = sin(f), D = [-co, si * cf, si * sf], Q = [si, co * cf, co * sf];
    const pt = (l, w) => P(x + D[0] * len * l + Q[0] * w, d + D[1] * len * l + Q[1] * w, z + D[2] * len * l + Q[2] * w), o = pt(0, 0), u = pt(1, 0), v = pt(0, 1), flip = ((u[0] - o[0]) * (v[1] - o[1]) - (u[1] - o[1]) * (v[0] - o[0])) < 0 ? -1 : 1;
    return { pt, w: wide * flip, face: flip * side < 0 ? 'up' : 'under' };
  };
  return { bone, P, plume, open };
}
// Adds a feather to the path from l0 along its length: broad and round at the end.
const vane = (g, q, l0, k = 1) => { const { pt } = q, w = q.w * k, a = pt(l0, l0 ? 0 : w * .1), b = pt(lerp(l0, 1, .34), w * 1.12), c = pt(.97, w * 1.12), t = pt(1, 0), e = pt(.97, -w * 1.12), f = pt(lerp(l0, 1, .34), -w * 1.12), h = pt(l0, l0 ? 0 : -w * .1); g.moveTo(a[0], a[1]); g.bezierCurveTo(b[0], b[1], c[0], c[1], t[0], t[1]); g.bezierCurveTo(e[0], e[1], f[0], f[1], h[0], h[1]); g.closePath(); };

function wing(g, M, o, side, pull) {
  const W = M.wing, w = pose(W, o.flap || 0, side), C = FACE[side < 0 ? 1 : 0], n = W.n, lite = o.lite, fl = [], cov = [], les = [];
  for (let i = 0; i < n; i++) { const u = i / (n - 1), out = sm((u - .3) / .7), ang = lerp(-.1, .16, u / .45 > 1 ? 1 : u / .45) + out * (.7 + 1.02 * w.open) + .14 * sm((u - .9) / .1), len = lerp(W.sec, W.prim, sm((u - .25) / .5)) * (1 - .16 * sm((u - .85) / .15)) * (.86 + .14 * w.open) * (i ? i > 1 ? 1 : .88 : .72); fl.push(w.plume(.07 + .93 * u ** .92, ang, len, W.w * lerp(1, .74, out), .22 + .25 * u)); }
  const m = n * .72 | 0; for (let i = 0; i < m; i++) { const u = i / (m - 1), out = sm((u - .4) / .6), ang = out * (.7 + .5 * w.open); cov.push(w.plume(.02 + .96 * u, ang, W.sec * lerp(.6, .5, out), W.w * 1.15, .15)); les.push(w.plume(.02 + .95 * u, ang * .9, W.sec * lerp(.36, .28, out), W.w * 1.15, .1)); }
  const L = w.bone.map(b => w.P(b[0], b[1], b[2])), arm = k => { g.beginPath(); L.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); for (let i = L.length - 1; i >= 0; i--) { const b = w.bone[i], q = w.P(b[0] - k * (1 - .93 * i / 16), b[1], b[2]); g.lineTo(q[0], q[1]); } g.closePath(); };
  g.lineJoin = g.lineCap = 'round';
  // Lanterns along her feathers.
  const lamp = fl.filter((q, i) => i > 1 && (n - 1 - i) % 2 === 0).map(q => q.pt(.9, 0)), hot = .25 + .75 * pull;
  const show = cl((Math.abs(lamp[lamp.length - 1][1] - W.y) - 2) / 9); if (show > .05) for (let i = lite ? 1 : 0; i < lamp.length; i += lite ? 3 : 1) halo(g, lamp[i][0], lamp[i][1], (2.6 + 2.2 * pull) * (M.young ? 1.3 : 1), LIGHT, (side < 0 ? .5 : .85) * hot * show);
  // One dark outline round the lot, then the colours in layers. All of it thins as the wing passes level with the eye.
  g.strokeStyle = INK; g.lineWidth = M.ink * 2 * lerp(.55, 1, show); g.beginPath(); for (const q of fl) vane(g, q, 0); if (!lite) for (const q of cov) vane(g, q, 0); g.stroke(); arm(1.5); g.stroke();
  const lay = (list, l0, col, k) => { for (const face of ['up', 'under']) { let on = 0; g.beginPath(); for (const q of list) if (q.face === face) { vane(g, q, l0, k); on = 1; } if (on) { g.fillStyle = C[face][col]; g.fill(); } } };
  const A = fl.filter((q, i) => i % 2), E = fl.filter((q, i) => i % 2 === 0); if (!lite) { lay(A, 0, 0); lay(A, .62, 2, .8); } lay(lite ? fl : E, 0, 1); lay(lite ? fl : E, .62, 2, .8);
  if (!lite && show > .4) { g.strokeStyle = INK; g.globalAlpha *= .35; g.lineWidth = .14; g.beginPath(); for (const q of fl) { const a = q.pt(.3, 0), b = q.pt(.94, 0); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); } g.stroke(); g.globalAlpha /= .35; }
  lay(cov, 0, 3); if (!lite) lay(les, 0, 4);
  g.fillStyle = C[fl[2].face][5]; arm(2.8); g.fill();
  if (lite && side < 0) return; g.fillStyle = pull > .5 ? '#fffbe2' : PEACH; g.beginPath(); for (const p of lamp) { const r = show * (.2 + .2 * pull) * (M.young ? 1.7 : 1); g.moveTo(p[0] + r, p[1]); g.arc(p[0], p[1], r, 0, TAU); } g.fill();
}

function body(g, M, o, pull) {
  const t = o.time || 0, a = (o.flap || 0) * TAU, sway = sin(t * 1.3), lag = sin(a - .9), lite = o.lite, [bx0, bx1, by, bh] = M.body, [hx, hy, hr] = M.head, hb = -lag * .35, H = hy + hb, nk = M.neck.map((p, i) => [p[0], p[1] + hb * i / 3]), ink = M.ink;
  g.lineJoin = g.lineCap = 'round';
  // legs, trailing under her tail
  const lg = (k, j) => { const e = .9 + k * 1.9, y = by + bh * .6 + k * .7 + lag * .5 * j; g.moveTo(bx0 + 7, by + bh * .62); g.quadraticCurveTo(lerp(bx0, e, .3), y - .3, e, y + .9 - lag * .3); g.moveTo(e + .2, y + .9 - lag * .3); g.lineTo(e - 1.5, y + .4 - lag * .3); g.moveTo(e + .2, y + .9 - lag * .3); g.lineTo(e - 1.2, y + 1.6 - lag * .3); };
  g.beginPath(); lg(0, 1); lg(1, 1.4); g.strokeStyle = INK; g.lineWidth = .5 * M.legs + ink * 1.5; g.stroke(); g.strokeStyle = CORAL; g.lineWidth = .5 * M.legs; g.stroke();
  // tail: five long feathers meeting at the point the wind leaves her
  const tl = [[3.6, -3.1, 1], [4, 2.1, 1], [1.8, -1.7, 1.05], [2, 1.1, 1.05], [0, 0, 1.1]], T = (q, k, l0) => { const X = bx0 + 6, Y = by, dx = q[0] - X, dy = q[1] + lag * .35 * (1.5 - q[0]) - (q[0] ? 0 : lag * .52) - Y, L = Math.hypot(dx, dy), nx = -dy / L * q[2] * k, ny = dx / L * q[2] * k, p = (l, w) => [X + dx * l + nx * w, Y + dy * l + ny * w], s = p(l0, 0), c1 = p(lerp(l0, 1, .5), 1.2), c2 = p(.9, 1), e = p(1, 0), c3 = p(.9, -1), c4 = p(lerp(l0, 1, .5), -1.2); g.moveTo(s[0], s[1]); g.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], e[0], e[1]); g.bezierCurveTo(c3[0], c3[1], c4[0], c4[1], s[0], s[1]); };
  halo(g, 1.2, 0, 3 + 3 * pull, LIGHT, .35 + .6 * pull);
  g.strokeStyle = INK; g.lineWidth = ink * 2; g.beginPath(); for (const q of tl) T(q, 1, 0); g.stroke();
  for (const [i, j, c] of lite ? [[0, 5, CORAL]] : [[0, 2, ROSE], [2, 4, CORAL], [4, 5, '#ff8a5f']]) { g.fillStyle = c; g.beginPath(); for (let k = i; k < j; k++) T(tl[k], 1, 0); g.fill(); g.fillStyle = GOLD; g.beginPath(); for (let k = i; k < j; k++) T(tl[k], .75, .74); g.fill(); }
  // crest plumes, behind the head
  const pl = []; for (let i = 0; i < M.plumes; i++) { const u = M.plumes > 1 ? i / (M.plumes - 1) : 0, an = PI + .5 - u * .95 + sin(t * 1.7 - i * .5) * .05 - lag * .1, L = hr * (M.young ? 1.25 : 2.5) * (1 - .22 * Math.abs(u - .4) * 2); pl.push([hx - hr * .35, H - hr * (M.young ? .75 : .62), an, L]); }
  const crest = (l, w) => { g.beginPath(); for (const [x, y, an, L] of pl) { const c = cos(an), s = sin(an), k = L * l, q = (u, v) => [x + c * u - s * v, y + s * u + c * v], p1 = q(k * .6, -w - L * .1), e = q(k, L * .08), p2 = q(k * .6, w - L * .1); g.moveTo(x, y); g.quadraticCurveTo(p1[0], p1[1], e[0], e[1]); g.quadraticCurveTo(p2[0], p2[1], x, y); } };
  const tips = pl.map(([x, y, an, L]) => [x + cos(an) * L - sin(an) * L * .08, y + sin(an) * L + cos(an) * L * .08]); for (const p of tips) if (!lite) halo(g, p[0], p[1], 1.8 + pull, LIGHT, .3 + .6 * pull);
  crest(1, hr * .2); g.strokeStyle = INK; g.lineWidth = ink * 1.7; g.stroke(); g.fillStyle = GOLD; g.fill(); if (!lite) crest(.72, hr * .15), g.fillStyle = CORAL, g.fill();
  // body, neck and head: one silhouette
  const N = 18, up = [], dn = []; for (let i = 0; i <= N; i++) { const u = i / N, p = bez(nk, u), q = bez(nk, min(1, u + .02)), r = bez(nk, max(0, u - .02)), L = Math.hypot(q[0] - r[0], q[1] - r[1]), nx = -(q[1] - r[1]) / L, ny = (q[0] - r[0]) / L, w = M.nw[1] + (M.nw[0] - M.nw[1]) * (1 - u) ** 2.4; up.push([p[0] - nx * w, p[1] - ny * w]); dn.push([p[0] + nx * w, p[1] + ny * w]); }
  const trunk = () => { g.moveTo(bx0 - 3, by); g.bezierCurveTo(bx0 + 3, by - bh * .9, bx0 + (bx1 - bx0) * .4, by - bh * 1.22, bx1 - 5, by - bh * .82); g.bezierCurveTo(bx1 + .5, by - bh * .5, bx1 + 1, by + bh * .55, bx1 - 5, by + bh * .92); g.bezierCurveTo(bx0 + (bx1 - bx0) * .45, by + bh * 1.3, bx0 + 3, by + bh * .8, bx0 - 3, by); };
  const throat = () => { g.moveTo(up[0][0], up[0][1]); for (const p of up) g.lineTo(p[0], p[1]); for (let i = N; i >= 0; i--) g.lineTo(dn[i][0], dn[i][1]); g.closePath(); };
  const skull = () => { g.moveTo(hx + hr, H); g.ellipse(hx, H, hr * 1.06, hr * .94, 0, 0, TAU); };
  const beak = () => { const r = hr, b = M.beak, y = H + r * .22; g.moveTo(hx + r * .7, y - r * .5); g.quadraticCurveTo(lerp(hx + r, b, .5), y - r * .32, b, y + r * .22); g.quadraticCurveTo(lerp(hx + r, b, .4), y + r * .5, hx + r * .6, y + r * .48); g.closePath(); };
  g.beginPath(); trunk(); throat(); skull(); beak(); g.strokeStyle = INK; g.lineWidth = ink * 2; g.stroke();
  g.fillStyle = GOLD; g.beginPath(); beak(); g.fill(); g.fillStyle = '#e8803a'; { const r = hr, b = M.beak, y = H + r * .22; g.beginPath(); g.moveTo(hx + r * .6, y + r * .12); g.quadraticCurveTo(lerp(hx + r, b, .5), y + r * .1, b, y + r * .22); g.quadraticCurveTo(lerp(hx + r, b, .4), y + r * .5, hx + r * .6, y + r * .48); g.fill(); }
  g.fillStyle = NAVY; g.beginPath(); trunk(); g.fill(); g.beginPath(); throat(); g.fill(); g.beginPath(); skull(); g.fill();
  // the lit side: teal over her back and up the neck, with a bright rim
  const b0 = [bx0 - 3, by]; g.fillStyle = TEAL; g.beginPath(); g.moveTo(b0[0], b0[1]); g.bezierCurveTo(bx0 + 3, by - bh * .9, bx0 + (bx1 - bx0) * .4, by - bh * 1.22, bx1 - 5, by - bh * .82); for (let i = 5; i <= N; i++) g.lineTo(up[i][0], up[i][1]); for (let i = N; i >= 0; i--) { const k = lerp(.62, .5, i / N); g.lineTo(lerp(up[i][0], dn[i][0], k), lerp(up[i][1], dn[i][1], k)); } g.bezierCurveTo(bx0 + (bx1 - bx0) * .6, by + bh * .55, bx0 + 5, by + bh * .3, b0[0], b0[1]); g.fill();
  // feathers over the join of tail and body, 
  g.fillStyle = TEAL; g.beginPath(); for (const [ax, ay, L] of [[bx0 + 4, by - 1.1, 7.6], [bx0 + 4, by + .1, 9]]) { const k = L * .13 * (M.young ? 2 : 1); g.moveTo(ax, ay - k); g.quadraticCurveTo(ax - L * .7, ay - k * 1.2, ax - L, ay + .3); g.quadraticCurveTo(ax - L * .6, ay + k * 1.2, ax, ay + k); } g.fill();
  // cream breast
  g.fillStyle = PEACH; g.beginPath(); { const j = 13, e = dn[j]; g.moveTo(e[0], e[1]); for (let i = j; i >= 3; i--) { const k = .7 + .3 * ((i - 3) / (j - 3)) ** 2; g.lineTo(lerp(up[i][0], dn[i][0], k), lerp(up[i][1], dn[i][1], k)); } g.quadraticCurveTo(bx1 - 7, by + bh * .55, bx0 + 8, by + bh * .84); g.bezierCurveTo(bx0 + (bx1 - bx0) * .5, by + bh * 1.12, bx1 - 7, by + bh * 1.03, bx1 - 5, by + bh * .92); g.quadraticCurveTo(bx1 - 1.4, by + bh * .62, dn[4][0], dn[4][1]); for (let i = 5; i <= j; i++) g.lineTo(dn[i][0], dn[i][1]); g.fill(); }
  // face: a cream mask, a coral cap
  g.fillStyle = CREAM; g.beginPath(); g.moveTo(hx + hr * .98, H - hr * .2); g.quadraticCurveTo(hx + hr * .5, H - hr * .75, hx - hr * .3, H - hr * .5); g.quadraticCurveTo(hx - hr * 1.0, H - hr * .1, hx - hr * .7, H + hr * .62); g.quadraticCurveTo(hx + hr * .1, H + hr * 1.12, hx + hr * .8, H + hr * .6); g.closePath(); g.fill();
  g.fillStyle = CORAL; g.beginPath(); g.moveTo(hx + hr * .98, H - hr * .26); g.quadraticCurveTo(hx + hr * .72, H - hr * .95, hx, H - hr * .94); g.quadraticCurveTo(hx - hr * .62, H - hr * .92, hx - hr * .86, H - hr * .5); g.quadraticCurveTo(hx, H - hr * .72, hx + hr * .98, H - hr * .26); g.fill();
  // eye
  const e = M.eye, ex = hx + hr * .12, ey = H + hr * .06, calm = o.calm === true ? 1 : +o.calm || 0, wink = sin(t * .8 + 1) > .985, lid = wink ? 1 : .2 + .28 * calm; g.strokeStyle = INK; g.lineWidth = e * .3;
  if (wink) { g.beginPath(); g.arc(ex, ey - e * .3, e, .35, PI - .35); g.stroke(); }
  else { const y0 = ey - e * (1 - 1.5 * lid * .6); g.fillStyle = INK; g.beginPath(); g.arc(ex, ey, e, 0, TAU); g.fill(); g.fillStyle = '#ffb52e'; g.beginPath(); g.arc(ex, ey, e * .84, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(ex + e * .06, ey - e * .06, e * .68, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ex + e * .32, ey - e * .24, e * .25, 0, TAU); g.arc(ex - e * .2, ey + e * .26, e * .13, 0, TAU); g.fill();
    // a soft upper lid that follows the round of the eye, and lashes swept back
    g.fillStyle = CORAL; g.beginPath(); g.arc(ex, ey, e * 1.06, PI, TAU); g.quadraticCurveTo(ex + e * .8, y0 - e * .12, ex, y0 - e * .12); g.quadraticCurveTo(ex - e * .8, y0 - e * .12, ex - e * 1.06, ey); g.fill(); g.lineWidth = e * .2; g.beginPath(); g.moveTo(ex + e * 1.04, ey); g.quadraticCurveTo(ex + e * .8, y0 - e * .12, ex, y0 - e * .12); g.quadraticCurveTo(ex - e * .8, y0 - e * .12, ex - e * 1.08, ey); g.lineTo(ex - e * 1.5, ey - e * .12); g.moveTo(ex - e * .95, ey - e * .36); g.lineTo(ex - e * 1.35, ey - e * .62); g.stroke(); }
  if (!lite) { g.lineWidth = e * .16; g.beginPath(); g.moveTo(hx + hr * .95, H + hr * .36); g.quadraticCurveTo(hx + hr * .7, H + hr * .72, hx + hr * .4, H + hr * .66); g.stroke(); }
  // the bright rim along her back
  g.strokeStyle = LIT; g.lineWidth = ink * .9; g.beginPath(); g.moveTo(up[8][0], up[8][1] + .3); for (let i = 9; i < N - 2; i++) g.lineTo(up[i][0], up[i][1] + .3); g.stroke();
  // village lanterns on a line under her breast
  const K = M.lamps, s0 = [bx1 - 2.6, by + bh * .78], s1 = [bx0 + 3.2, by + bh * .72], on = [];
  if (K > 1) { const rope = u => [lerp(s0[0], s1[0], u), lerp(s0[1], s1[1], u) + sin(PI * u) * (3.1 - lag * .3)]; g.strokeStyle = INK; g.lineWidth = .22; g.beginPath(); for (let i = 0; i <= 10; i++) { const p = rope(i / 10); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); for (let i = 0; i < K; i++) { const p = rope((i + .7) / (K + .4)); on.push([p[0] - .25 - lag * .2 + sway * .12, p[1] + .35, .92 + (i % 2) * .2]); } }
  else { const X = bx1 - 2.2, Y = by + bh * .72; on.push([X + sway * .3 - lag * .3, Y + 2.2, 1.7]); g.strokeStyle = INK; g.lineWidth = .4; g.beginPath(); g.moveTo(X, Y); g.lineTo(on[0][0], on[0][1]); g.stroke(); }
  for (const p of on) halo(g, p[0], p[1] + p[2], 1.9 + 1.2 * pull, LIGHT, .4 + .4 * pull);
  const box = k => { g.beginPath(); for (const [X, Y, r] of on) g.roundRect(X - r * .62 * k, Y + r * (1 - k), r * 1.24 * k, r * 1.7 * k + r * .3 * (k - 1), r * .4); };
  g.fillStyle = INK; box(1.3); g.fill(); g.fillStyle = pull > .5 ? '#fff0b0' : LIGHT; box(1); g.fill(); g.fillStyle = CORAL; g.beginPath(); for (const [X, Y, r] of on) g.rect(X - r * .62, Y + r * .72, r * 1.24, r * .3); g.fill();
}
// Shoulder feathers that close over the root of the near wing.
function shoulder(g, M, o) {
  const W = M.wing, k = M.young ? 1.25 : 1, dip = cos((o.flap || 0) * TAU), x = W.x, y = W.y; g.fillStyle = TEAL; g.beginPath();
  g.moveTo(x + 4.6 * k, y - .1); g.bezierCurveTo(x + 2 * k, y - 2.5 * k, x - 6 * k, y - 2.3 * k, x - 11.5 * k, y + .9 * k); g.bezierCurveTo(x - 7 * k, y + 2.9 * k, x + 2 * k, y + 2.7 * k, x + 4.6 * k, y - .1); g.fill();
  if (o.lite) return; g.lineCap = 'round'; g.strokeStyle = LIT; g.lineWidth = M.ink * .55; g.beginPath(); for (const [u, v] of [[2.2, 0], [-.6, -1], [-.6, .9], [-3.4, 0], [-3.6, 1.7], [-6.2, .6]]) { const X = x + u * k, Y = y + v * k, q = .62 * k; g.moveTo(X + q, Y - q); g.quadraticCurveTo(X - q * 1.5, Y - q, X - q * 1.5, Y); g.quadraticCurveTo(X - q * 1.5, Y + q, X + q, Y + q); } g.stroke();
}

function draw(g, x, y, o = {}) {
  const size = o.size || 1, M = size < .7 ? YOUNG : GREAT, pull = cl(o.pull || 0), all = o.front == null;
  g.save(); g.translate(x, y); g.rotate((o.tilt || 0)); g.scale(size, size);
  if (all || !o.front) { wing(g, M, o, -1, pull); body(g, M, o, pull); }
  if (all || o.front) { wing(g, M, o, 1, pull); shoulder(g, M, o); }
  g.restore();
}

// ---- the slipstream: a road of moving wind. Streaks run left to right, into her tail.
function wake(g, pts, o = {}) {
  const n = pts.length; if (n < 2) return; const t = o.time || 0, pull = cl(o.pull || 0), near = cl(o.near == null ? 1 : o.near), lite = o.lite, A = g.globalAlpha;
  // distance back from her tail, so nothing slides when the far end grows
  const D = new Array(n); D[n - 1] = 0; for (let i = n - 2; i >= 0; i--) D[i] = D[i + 1] + Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); const len = D[0]; if (len < .5) return; g.save();
  let hint = n - 2; const at = (d, k) => { d = max(0, min(len, d)); while (hint > 0 && D[hint] < d) hint--; while (hint < n - 2 && D[hint + 1] > d) hint++; const a = pts[hint], b = pts[hint + 1], L = D[hint] - D[hint + 1] || 1, u = (D[hint] - d) / L, h = lerp(a[2], b[2], u); return [lerp(a[0], b[0], u) - (b[1] - a[1]) / L * h * k, lerp(a[1], b[1], u) + (b[0] - a[0]) / L * h * k]; };
  const ease = d => min(1, d / 7) ** .6 * min(1, (len - d) / 9), step = max(1.4, len / 34);
  const band = (k, w0 = 0) => { g.beginPath(); for (let d = len; d > 0; d -= step) { const p = at(d, -k * lerp(w0, 1, ease(d))); d === len ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1]); } for (let d = 0; d <= len; d += step) { const p = at(d, k * lerp(w0, 1, ease(d))); g.lineTo(p[0], p[1]); } g.closePath(); };
  // the bed of the road: soft steps of sea-green, which tints a bright sky and lights a dark one
  g.fillStyle = '#06bccd'; for (const [k, a] of lite ? [[1, .2], [.7, .16]] : [[1.14, .11], [1, .18], [.82, .14], [.6, .12]]) { g.globalAlpha = A * a; band(k); g.fill(); }
  if (pull > .02) { g.fillStyle = MINT; for (const [k, a] of [[.42, .16], [.3, .22], [.17, .34]]) { g.globalAlpha = A * a * pull * (.6 + .4 * near); band(k); g.fill(); } }
  // streaks: long tapering slips of paper
  const slip = (d, l, k, w, wob) => { const m = 7, q = []; for (let i = 0; i <= m; i++) { const u = i / m, dd = d + l * (1 - u); if (dd > len || dd < 0) continue; q.push([at(dd, k + sin(dd * .16 + wob) * .05), w * sin(PI * (.04 + .96 * u) ** 1.9) * ease(dd)]); } if (q.length < 3) return; g.moveTo(q[0][0][0], q[0][0][1]); for (const [p, h] of q) g.lineTo(p[0], p[1] - h); for (let i = q.length - 1; i >= 0; i--) g.lineTo(q[i][0][0], q[i][0][1] + q[i][1]); g.closePath(); };
  const run = (count, gap, v, f) => { const M = count * gap; for (let i = 0; i < count; i++) { const d = M - ((i * gap + t * v) % M + M) % M; if (d < len + 12) f(d - 6, i); } };
  const c = max(2, Math.ceil((len + 14) / 13)), rows = lite ? [-.62, .5] : [-.78, -.5, -.24, .3, .56, .82];
  const rowsOf = grow => { g.beginPath(); rows.forEach((k, r) => run(c, 13, 25 + (r * 7 % 5) * 2.2, (d, i) => slip(d, 8 + (r + i) % 3 * 1.6, k + ((i * 7 + r * 3) % 5 - 2) * .025, .17 + .07 * ((r + i) % 3) + grow, r))); g.fill(); };
  if (!lite) { g.fillStyle = '#0f2c5e'; g.globalAlpha = A * .3; rowsOf(.13); }
  g.fillStyle = '#eafff6'; g.globalAlpha = A * (.62 + .25 * pull); rowsOf(0);
  // the two edges, so you can see where the road stops
  const edge = grow => { g.beginPath(); for (const s of [-1, 1]) run(max(2, Math.ceil((len + 14) / 9)), 9, 19, (d, i) => slip(d, 7.6, s * 1, .27 + grow, s * 2)); g.fill(); };
  g.fillStyle = '#0f2c5e'; g.globalAlpha = A * .4; edge(.15); g.fillStyle = '#5ff0d8'; g.globalAlpha = A * (.95 - .3 * near); edge(0);
  if (lite) { g.restore(); return; }
  // feathers and bright flecks carried along
  run(max(2, Math.ceil((len + 14) / 19)), 19, 17, (d, i) => { if (d < 1 || d > len - 2) return; const k = sin(t * 1.4 + i * 2.1) * .6, p = at(d, k), a = sin(t * 3 + i * 1.7) * .7, L = 1.25 * ease(d), cx = cos(a), sx = sin(a), q = (u, v) => [p[0] + (cx * u - sx * v) * L, p[1] + (sx * u + cx * v) * L], f = (w, c) => { const b = q(-.2, -.62 * w), e = q(w, 0), z = q(-.2, .62 * w), s = q(-w, 0); g.fillStyle = c; g.beginPath(); g.moveTo(s[0], s[1]); g.quadraticCurveTo(b[0], b[1], e[0], e[1]); g.quadraticCurveTo(z[0], z[1], s[0], s[1]); g.fill(); }; g.globalAlpha = A; f(1.25, INK); f(1, i % 2 ? CREAM : LIT); });
  g.fillStyle = '#ffffff'; g.globalAlpha = A * (.4 + .6 * pull); g.beginPath(); run(max(2, Math.ceil((len + 14) / 6)), 6, 31, (d, i) => { if (d < .5 || d > len - 1) return; const p = at(d, sin(i * 2.4 + t * .9) * .7), r = (.1 + .07 * (i % 3)) * ease(d); g.moveTo(p[0] + r, p[1]); g.arc(p[0], p[1], r, 0, TAU); }); g.fill(); g.restore();
}

// ---- far away: one bird of a skein, `s` units long, in one fill
function far(g, x, y, s, time, col) {
  const a = time * 2.4 + x * .37 + y * .6, w = cos(a), v = cos(a - .6), k = s / 10; g.save(); g.fillStyle = col || NAVY; g.beginPath();
  const P = (a, b) => [x + a * k, y + b * k], M = (a, b) => { const p = P(a, b); g.moveTo(p[0], p[1]); }, Q = (a, b, c, d) => { const p = P(a, b), q = P(c, d); g.quadraticCurveTo(p[0], p[1], q[0], q[1]); };
  M(-5, .3); Q(-2, -.9, 1, -.5); Q(3, -.4, 4, -1); Q(4.6, -1.3, 5.6, -.7); Q(3.8, .1, 1, .6); Q(-2, .9, -5, .3);
  M(1.6, -.2); Q(1.4, -2.4 * w, -.6, -3.2 * w - 1.8 * v); Q(-1.6, -2 * w - .4, -2, 0); g.closePath(); M(1.2, -.3); Q(2.6, -2 * w - .6, 1.6, -2.7 * w - 1.4 * v - .5); Q(-.2, -1.7 * w - .6, -1, -.2); g.closePath(); g.fill(); g.restore();
}
root.Halcyon = { draw, wake, far, pose, GREAT, YOUNG };
})(globalThis);
