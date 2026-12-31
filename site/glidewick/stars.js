// The signature move. Perfect moments in a row, with no hit or fall between them, gather stars around the courier. After FULL of them the next perfect sets them free
// as a great animal of starlight in the sky, and which perfect it was chooses the animal. It only reads what the rules report, and everything large is drawn behind the road.
(function (root) {
const FULL = 4, T = { join: .6, top: 2.6, end: 3.8 }, LIST = {
  hare: { name: 'Star Hare', why: 'A last-moment leap calls the hare', a: '#fff3c4', b: '#ffb04f', c: '#ff6f8a' },
  swan: { name: 'Star Swan', why: 'A soft landing calls the swan', a: '#ffffff', b: '#9fe6ff', c: '#5f8cff' },
  dragon: { name: 'Star Dragon', why: 'Lines, star posts and cannons call the dragon', a: '#ffe6fb', b: '#ff9be6', c: '#8a62ff' } };
const BY = { leap: 'hare', land: 'swan', line: 'dragon', swing: 'dragon', shot: 'dragon' };
let on = false, n = 0, news = [], beast = null, marks = [], lost = null, count = {}, puls = 0;
function start(ok) { on = !!ok; n = puls = 0; news = []; beast = lost = null; marks = []; count = {}; }
// Call once a step, before the events are used up. hold: something else fills the sky, so a full set waits for the next perfect.
function see(S, hold) {
  if (!on) return; for (const [e, a] of S.ev) {
    if (e === 'hit' || e === 'fall' || e === 'saved') { if (n) { news.push(['lost', n]); lost = { t: 0, n }; } n = 0; continue; }
    if (e !== 'perfect' || !BY[a]) continue;
    if (n < FULL) { n++; puls = 1; news.push(['star', n]); }
    else if (!hold && !beast) { n = 0; const id = BY[a]; count[id] = (count[id] || 0) + 1; beast = { id, t: 0 }; news.push(['free', id]); }
  }
}
const take = () => { const q = news; news = []; return q; };
root.Stars = { FULL, T, LIST, BY, start, see, take, get n() { return n; }, get beast() { return beast; }, get count() { return count; }, get marks() { return marks; } };
if (!root.document) return;

const A = root.Art, TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, ease = u => u * u * (3 - 2 * u), out = u => 1 - Math.pow(1 - u, 3), rnd = i => { const q = Math.sin(i * 127.1 + 11.7) * 43758.5453; return q - Math.floor(q); };
// A limb: a smooth line through points, each with its own thickness. Every limb of an animal goes into one path and is filled once, so nothing shows where they meet.
function through(p, m) { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let k = 0; k < m; k++) { const u = k / m, u2 = u * u, u3 = u2 * u, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u3); o.push([f(0), f(1), Math.max(.004, f(2))]); } } o.push(p[p.length - 1]); return o; }
function limb(g, p, fat, m = 5) {
  const q = p.length > 2 || m === 1 ? m === 1 ? p : through(p, m) : p, L = [], R = []; for (let i = 0; i < q.length; i++) { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / d, y = (b[0] - a[0]) / d, r = q[i][2] * fat; L.push([q[i][0] + x * r, q[i][1] + y * r]); R.push([q[i][0] - x * r, q[i][1] - y * r]); }
  g.moveTo(L[0][0], L[0][1]); for (let i = 1; i < L.length; i++) g.lineTo(L[i][0], L[i][1]); for (let i = R.length - 1; i >= 0; i--) g.lineTo(R[i][0], R[i][1]); g.closePath(); for (const e of [q[0], q[q.length - 1]]) { g.moveTo(e[0] + e[2] * fat, e[1]); g.arc(e[0], e[1], e[2] * fat, 0, TAU, true); }
}
function star(g, x, y, r, col, a = 1) { if (a <= 0) return; A.halo(g, x, y, r * 3.4, col, a * .8); g.save(); g.globalAlpha *= a; g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * TAU / 8 - TAU / 4, w = i % 2 ? r * .3 : r * (i % 4 ? .8 : 1.2); g.lineTo(x + Math.cos(q) * w, y + Math.sin(q) * w); } g.closePath(); g.fill(); g.restore(); }

// ---- the three animals. Each gives its limbs (filled), the ones further away, and its bones (drawn as a constellation). One unit is about a body length.
const pose = (a, b, k) => a.map((l, i) => l.map((p, j) => p.map((v, z) => mix(v, b[i][j][z], k))));
const LEAP = [ // back, neck and head, two ears, near fore, near hind, tail, far fore, far hind
  [[-.5, .02, .19], [-.2, -.06, .21], [.14, -.03, .19], [.36, -.05, .15]], [[.34, -.08, .14], [.5, -.16, .125], [.64, -.21, .13], [.8, -.15, .065]], [[.6, -.29, .045], [.36, -.45, .08], [.02, -.53, .015]], [[.64, -.3, .04], [.45, -.55, .072], [.16, -.72, .015]],
  [[.32, .05, .11], [.6, .12, .055], [.9, .08, .04], [1.03, .1, .035]], [[-.44, .07, .2], [-.7, .18, .1], [-.96, .15, .05], [-1.18, .28, .04]], [[-.66, -.1, .085], [-.76, -.17, .09]], [[.26, .06, .09], [.5, .24, .055], [.76, .27, .04], [.88, .31, .032]], [[-.38, .09, .16], [-.6, .3, .085], [-.84, .33, .046], [-1.02, .46, .036]]];
const TUCK = [
  [[-.34, .06, .22], [-.13, -.13, .22], [.12, -.11, .2], [.3, .0, .16]], [[.28, -.03, .15], [.42, -.14, .125], [.55, -.2, .13], [.71, -.13, .065]], [[.5, -.28, .045], [.34, -.52, .08], [.12, -.74, .015]], [[.54, -.29, .04], [.46, -.58, .072], [.32, -.84, .015]],
  [[.28, .08, .11], [.22, .28, .055], [.04, .41, .04], [.1, .5, .035]], [[-.3, .13, .21], [-.02, .3, .11], [.2, .44, .05], [.46, .52, .04]], [[-.52, -.02, .085], [-.62, -.08, .09]], [[.24, .08, .09], [.32, .3, .055], [.22, .45, .04], [.3, .53, .032]], [[-.26, .15, .16], [-.08, .38, .085], [.06, .51, .046], [.28, .56, .036]]];
const LAND = [.35, .9, 1.45, 2]; // when the hare leaves, and touches down
function hare(t, still) { let k = .15; if (!still) { let i = 0; while (i < 3 && t > LAND[i + 1]) i++; const last = i === 3, u = clamp((t - LAND[i]) / (last ? .7 : .55), 0, 1); k = last ? 1 - ease(clamp(u * 3, 0, 1)) : 1 - Math.sin(u * Math.PI) ** .7; } const p = pose(LEAP, TUCK, k); return { near: p.slice(0, 7), far: p.slice(7), bones: [[p[6][1], p[0][0], p[0][1], p[0][2], p[1][1], p[1][3]], [p[1][2], p[2][1], p[2][2]], [p[1][2], p[3][2]], [p[0][2], p[4][1], p[4][3]], [p[0][0], p[5][1], p[5][3]], [p[0][0], p[8][1], p[8][3]], [p[0][2], p[7][1], p[7][3]]] }; }
const dir = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
// Raised and pressed down are two shapes. In between the wing is drawn part way from one to the other, which shortens it as it passes the eye.
const blend = (a, b, k) => typeof a === 'number' ? mix(a, b, k) : a.map((v, i) => blend(v, b[i], k));
function wing(x, y, up, wide, lite) { const a = held(x, y, -1, wide, lite), b = held(x, y, 1, wide, lite), k = (up + 1) / 2; return { F: blend(a.F, b.F, k), bone: blend(a.bone, b.bone, k), mid: blend(a.mid, b.mid, k) }; }
function held(x, y, up, wide, lite) { // up: 1 raised, -1 pressed down
  const k = (up + 1) / 2, a1 = mix(1.15, -1.95, k), a2 = mix(1.75, -1.35, k) + (1 - Math.abs(up)) * .5, s = [x, y], e = dir(s, a1, .4 * wide), w = dir(e, a2, .46 * wide), F = [[[...s, .15], [...e, .115], [...w, .07]]], N = lite ? 8 : 12; let tip = w, back = Math.PI * (k > .5 ? .96 : 1.04);
  for (let i = 0; i < N; i++) { const q = i / (N - 1), r = q < .5 ? [mix(s[0], e[0], q * 2), mix(s[1], e[1], q * 2)] : [mix(e[0], w[0], q * 2 - 1), mix(e[1], w[1], q * 2 - 1)]; let to = a2 < 0 ? a2 + TAU : a2; const a = mix(back, to, Math.pow(q, 1.5) * .97), l = mix(.42, .82, Math.sin(q * 1.9) / .946) * wide, m = dir(r, a, l * .55), z = dir(r, a + (a2 < 0 ? -.05 : .05), l); F.push([[...r, .05], [...m, .082 * wide], [...z, .02]]); if (i === N - 1) tip = z; if (i === (N >> 1)) F.mid = z; }
  return { F, bone: [s, e, w, tip], mid: [w, F.mid, s] };
}
function swan(t, still, lite) { let up = .55, wide = 1.05; if (!still) { up = t < .5 ? mix(-.2, 1, ease(clamp(t / .5, 0, 1))) : t < .9 ? mix(1, -.8, ease((t - .5) / .4)) : t < 1.35 ? mix(-.8, 1, ease((t - .9) / .45)) : t < 1.75 ? mix(1, -.8, ease((t - 1.35) / .4)) : mix(-.8, .8, ease(clamp((t - 1.75) / .7, 0, 1))); wide = 1 + .3 * ease(clamp((t - 1.75) / .8, 0, 1)); }
  const b = up * .05, body = [[-.72, .16 + b, .03], [-.45, .11 + b, .12], [-.12, .08 + b, .19], [.2, .04 + b, .16], [.36, -.03 + b, .09]], neck = [[.3, 0 + b, .1], [.52, -.13 + b, .066], [.74, -.17 + b, .05], [.95, -.25 + b, .055], [1.05, -.27 + b, .066], [1.24, -.23 + b, .014]], P = wing(.08, 0 + b, up, wide, lite), Q = wing(.2, -.05 + b, up * .92 + .06, wide * .92, lite);
  return { near: [body, neck, ...P.F], far: Q.F, bones: [[body[0], body[2], neck[0], neck[2], neck[4], neck[5]], P.bone, P.mid, Q.bone] }; }
// The dragon follows a road of its own, worked out once for each screen: in from the courier, round a loop, and away upwards.
let road = null; function way(W, H, x, y) { const R = H * .235, cx = W * .6, cy = H * .33, p = [[x, y, 0], [mix(x, cx, .45), mix(y, cy + R, .7), 0]]; for (let i = 0; i <= 14; i++) { const a = TAU / 4 - i / 14 * TAU; p.push([cx + Math.cos(a) * R * (1.12 + i * .012), cy + Math.sin(a) * R, 0]); } p.push([cx + R * 1.5, cy + R * .72, 0], [cx + R * 2.5, cy + R * .1, 0], [cx + R * 3.1, cy - R * .55, 0]); const q = through(p, 8), at = [0]; for (let i = 1; i < q.length; i++) at.push(at[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); return { q, at, L: at[at.length - 1] }; }
function along(R, d) { d = clamp(d, 0, R.L - .01); let lo = 0, hi = R.at.length - 1; while (hi - lo > 1) { const m = lo + hi >> 1; if (R.at[m] <= d) lo = m; else hi = m; } const u = (d - R.at[lo]) / (R.at[hi] - R.at[lo] || 1); return [mix(R.q[lo][0], R.q[hi][0], u), mix(R.q[lo][1], R.q[hi][1], u)]; }
function dragon(R, u, H, t, calm) { // in screen points
  const head = R.L * u, len = Math.min(head, H * 1.75), N = 26, P = []; for (let i = 0; i <= N; i++) { const v = i / N, a = along(R, head - len * v), b = along(R, head - len * v - 2), d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, w = calm ? 0 : Math.sin(v * 13 - t * 9) * H * .016 * v; P.push([a[0] - (a[1] - b[1]) / d * w, a[1] + (a[0] - b[0]) / d * w, H * (v < .12 ? mix(.034, .05, v / .12) : mix(.05, .006, Math.pow((v - .12) / .88, 1.25)))]); }
  const at = i => { const a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return [(a[0] - b[0]) / d, (a[1] - b[1]) / d]; }, near = [P], [ux, uy] = at(0), h = P[0], z = H * .052, F = (f, s, r) => [h[0] + ux * f * z - uy * s * z, h[1] + uy * f * z + ux * s * z, r * z];
  near.push([F(-.8, 0, .95), F(.3, -.14, 1.02), F(1.2, 0, .6), F(2.1, .02, .42), F(2.5, -.08, .3)], [F(.2, .45, .6), F(1, .74, .32), F(1.8, .74, .12)], [F(.1, -.7, .34), F(-.9, -1.75, .26), F(-2.3, -2, .16), F(-3.2, -1.6, .02)], [F(.5, -.7, .26), F(.1, -1.9, .2), F(-1, -2.8, .13), F(-1.9, -2.8, .02)]);
  for (let i = 0; i < 6; i++) near.push([F(-.2 - i * .35, .9 - i * .3, .42), F(-1.5 - i * .3, 1.5 - i * .52, .3), F(-2.7 - i * .2 + Math.sin(t * 6 + i) * (calm ? 0 : .25), 1.7 - i * .62, .02)]); // the mane
  for (let i = 2; i < N - 1; i++) { const [x, y] = at(i), r = P[i][2], q = [P[i][0] + y * r * .8, P[i][1] - x * r * .8]; near.push([[...q, r * .4], [q[0] + y * r * 1.1 - x * r * 1.3, q[1] - x * r * 1.1 - y * r * 1.3, r * .03]]); }
  for (const [i, k] of [[6, 1], [15, .8]]) { const [x, y] = at(i), p = P[i], r = p[2] * 1.1, f = (a, b, w) => [p[0] + x * a * r - y * b * r, p[1] + y * a * r + x * b * r, w * r]; for (const o of [0, .9]) near.push([f(o, .5, .42 * k), f(o - .9, 1.7, .26 * k), f(o + .3, 2.5, .16 * k), f(o + .9, 2.4, .05)]); }
  { const [x, y] = at(N), p = P[N]; for (const a of [-.5, 0, .5]) { const c = Math.cos(a), s = Math.sin(a), X = -(x * c - y * s), Y = -(x * s + y * c); near.push([[p[0], p[1], H * .006], [p[0] + X * H * .05, p[1] + Y * H * .05, H * .013], [p[0] + X * H * .12, p[1] + Y * H * .12, H * .002]]); } }
  return { near, far: [], bones: [[F(2, .06, .1), ...P.filter((_, i) => i % 3 === 0)], [h, F(-.9, -1.75, .1), F(-3.2, -1.6, .1)], [h, F(.1, -1.9, .1), F(-1.9, -2.8, .1)]], eye: F(.75, -.35, .17), whisk: [[F(1.9, .1, 0), F(2.7, 1.5, 0), F(.8, 2.3, 0)], [F(1.8, -.2, 0), F(2.9, -1.2, 0), F(1.1, -1.9, 0)]], head: h };
}

// ---- the sky
let field = null, W0 = 0, H0 = 0;
// Where an animal is and how large, in screen points, at time t. from: the courier.
function place(id, t, W, H, x, y, calm) {
  const z = H * .4, u = ease(clamp(t / T.join, 0, 1)); if (calm) return { x: W * .6, y: H * (id === 'swan' ? .5 : .4), z: id === 'swan' ? z * .84 : z, r: 0, u: 1 };
  if (id === 'swan') { const lift = ease(clamp((t - .3) / 2.3, 0, 1)), bob = Math.sin(clamp((t - .9) / .85, 0, 1) * Math.PI) * -.05; return { x: mix(x, W * mix(.48, .62, lift), u), y: mix(y, H * (mix(.46, .5, lift) + bob), u), z: z * mix(.25, .84, u), r: -.1, u }; }
  let i = 0; while (i < 3 && t > LAND[i + 1]) i++; const last = i === 3, v = clamp((t - LAND[i]) / (last ? .75 : .55), 0, 1), X = [.3, .42, .54, .66, .8], gx = W * mix(X[i], X[i + 1], v), gy = H * (.45 - (last ? .14 * out(v) : .13 * Math.sin(v * Math.PI))), slope = last ? -.42 * (1 - v * .6) : -Math.cos(v * Math.PI) * .32; return { x: mix(x, gx, u), y: mix(y, gy, u), z: z * mix(.25, 1, u), r: slope * u, u };
}
function made(b, t, W, H, x, y, calm, lite) {
  const id = b.id; if (id === 'dragon') { if (!road || W0 !== W || H0 !== H || b.fresh !== 1) { road = way(W, H, x, y); W0 = W; H0 = H; b.fresh = 1; } const q = calm ? .93 : t < .5 ? .16 * ease(t / .5) : .16 + .84 * Math.pow(clamp((t - .5) / 2.1, 0, 1), .92); return Object.assign(dragon(road, q, H, t, calm), { at: { x: 0, y: 0, z: 1, r: 0 } }); }
  return Object.assign(id === 'hare' ? hare(t, calm) : swan(t, calm, lite), { at: place(id, t, W, H, x, y, calm) });
}
const onto = (m, p) => { const c = Math.cos(m.r), s = Math.sin(m.r); return [m.x + (p[0] * c - p[1] * s) * m.z, m.y + (p[0] * s + p[1] * c) * m.z]; };
function paint(g, b, B, a, lite) {
  const k = LIST[b.id], m = B.at, own = b.id === 'dragon', C = own ? [B.head[0], B.head[1]] : [m.x, m.y], R = H0 * .55; g.save(); g.translate(m.x, m.y); g.rotate(m.r); g.scale(m.z, m.z); const c = own ? C : [0, 0], q = own ? R * 1.5 : 1.35, G = g.createLinearGradient(c[0] - (own ? q : 1.1), c[1] + q * .3, c[0] + (own ? q * .2 : 1.1), c[1] - q * .3); G.addColorStop(0, k.c); G.addColorStop(.5, k.b); G.addColorStop(1, k.a);
  const lay = (L, fat, al, col) => { if (!L.length) return; g.beginPath(); for (const p of L) limb(g, p, fat, own && p === B.near[0] ? 1 : 4); g.globalAlpha = al * a; g.fillStyle = col; g.fill(); };
  lay(B.far, 1, .42, k.c); if (!lite) lay(B.near, 1.55, .16, k.b); lay(B.near, 1, .82, G); if (!lite) lay(B.near.slice(0, own ? 2 : 1 + (b.id === 'hare' ? 6 : 12)), .42, .3, '#ffffff'); g.restore();
  g.save(); g.globalAlpha = a * .85; g.strokeStyle = '#ffffff'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = Math.max(1, H0 * .0036); g.beginPath(); for (const l of B.bones) l.forEach((p, i) => { const q = onto(m, p); i ? g.lineTo(...q) : g.moveTo(...q); }); g.stroke(); g.restore();
  if (B.eye) { g.globalAlpha = a; A.disc(g, B.eye[0], B.eye[1], B.eye[2] * 1.5, '#2a1050'); A.disc(g, B.eye[0] + 1, B.eye[1] - 1, B.eye[2] * .6, '#ffffff'); g.strokeStyle = k.a; g.lineWidth = Math.max(1, H0 * .005); g.beginPath(); for (const [p, q, z] of B.whisk) { g.moveTo(p[0], p[1]); g.quadraticCurveTo(q[0], q[1], z[0], z[1]); } g.stroke(); g.globalAlpha = 1; } else { const e = onto(m, b.id === 'hare' ? [B.near[1][2][0] + .03, B.near[1][2][1] - .02] : [B.near[1][4][0] + .01, B.near[1][4][1] - .015]); g.globalAlpha = a; A.disc(g, e[0], e[1], m.z * .024, '#2a1050'); g.globalAlpha = 1; }
}
// What it leaves behind: a scatter of dust along the way it came.
function dust(g, L, H, k, a, w, lite) { for (let i = 3; i < L.length; i += lite ? 8 : 3) { const q = 1 - i / L.length; star(g, L[i][0] - H * .1 * w - i * H * .012 * w, L[i][1] + (rnd(i) - .5) * H * .34 * w + i * H * .003, H * (.008 + rnd(i + 7) * .009) * (.5 + q), i % 2 ? k.a : k.c, a * q); } }
const joints = B => { const o = [], had = new Set(); for (const l of B.bones) for (const p of l) { const k = p[0].toFixed(2) + p[1].toFixed(2); if (!had.has(k)) { had.add(k); o.push(onto(B.at, p)); } } return o; };
// tell(what) is called as each moment comes, so the road can answer: 'step' as the hare touches down, 'beat' for a wingbeat, 'burst' at the height of it.
function sky(g, W, H, x, y, dt, o) {
  H0 = H0 || H; keep(g, W, H, o); if (!beast) return; const b = beast, t0 = b.t, t = b.t = t0 + dt * (o.over ? 2.5 : 1), calm = o.calm, k = LIST[b.id]; if (t >= T.end) { beast = null; return; } if (b.id !== 'dragon') { W0 = W; H0 = H; }
  for (const [at, what] of b.id === 'hare' ? [[.9, 'step'], [1.45, 'step'], [2, 'step'], [T.top, 'burst']] : b.id === 'swan' ? [[.9, 'beat'], [1.75, 'beat'], [T.top, 'burst']] : [[T.top, 'burst']]) if (t0 < at && t >= at) o.tell(what);
  // Dusk falls behind the road, never in front of it, so what you have to see stays as bright as it was.
  const dusk = ease(clamp(t / .5, 0, 1)) * ease(clamp((T.end - t) / 1.1, 0, 1)); g.save(); { const G = g.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#120a3c'); G.addColorStop(.6, '#2a1560'); G.addColorStop(1, '#5a2f8a'); g.globalAlpha = dusk * (calm ? .45 : .72); g.fillStyle = G; g.fillRect(0, 0, W, H); }
  if (!o.lite) { field = field || Array.from({ length: 46 }, (_, i) => [rnd(i), rnd(i + 99), .5 + rnd(i + 200) * 1.1, rnd(i + 300) * 6]); g.fillStyle = '#ffffff'; for (const f of field) { g.globalAlpha = dusk * (calm ? .6 : .45 + .4 * Math.sin(t * 5 + f[3])); g.fillRect(f[0] * W, f[1] * H * .7, f[2] * H / 290, f[2] * H / 290); } }
  g.globalAlpha = 1; const from = calm ? 0 : .3, shown = calm ? ease(clamp((t - .2) / .7, 0, 1)) * ease(clamp((T.end - .3 - t) / .9, 0, 1)) : ease(clamp((t - from) / .35, 0, 1)) * (1 - clamp((t - T.top) / .16, 0, 1));
  if (shown > .01) {
    const B = made(b, calm ? 1 : Math.min(t, T.top), W, H, x, y, calm, o.lite), c = b.id === 'dragon' ? B.head : [B.at.x, B.at.y], near = calm ? 0 : ease(clamp((t - 2.15) / .45, 0, 1)); A.halo(g, c[0], c[1], H * (.62 + near * .25), k.b, shown * (.34 + near * .4));
    if (!calm) { const L = b.path = b.path || []; if (dt) { L.unshift([c[0], c[1]]); if (L.length > 34) L.pop(); } dust(g, L, H, k, shown, b.id === 'dragon' ? .5 : 1, o.lite); }
    paint(g, b, B, shown, o.lite); const J = joints(B); J.forEach((p, i) => star(g, p[0], p[1], H * (.011 + rnd(i) * .009) * (calm ? 1 : 1 + .25 * Math.sin(t * 9 + i * 2)), k.a, shown)); b.J = J; b.c = c;
    // The four gathered stars fly up and become its joints.
    if (!calm && t < T.join) for (let i = 0; i < FULL; i++) { const u = ease(clamp(t / T.join, 0, 1)), a = i / FULL * TAU + t * 8, to = J[(i * 3) % J.length], r = H * .13 * Math.sin(u * Math.PI); star(g, mix(x, to[0], u) + Math.cos(a) * r, mix(y, to[1], u) + Math.sin(a) * r, H * .022 * (1.2 - u * .5), k.b, 1); }
    if (!calm && b.id === 'hare') for (let i = 1; i < 4; i++) { const u = (t - LAND[i]) / .6; if (u > 0 && u < 1) { const X = W * [.3, .42, .54, .66][i], Y = H * .66; g.strokeStyle = k.a; g.globalAlpha = (1 - u) * .8 * shown; g.lineWidth = H * .012 * (1 - u) + .5; for (const z of [1, .6]) { g.beginPath(); g.ellipse(X, Y, H * .34 * out(u) * z, H * .07 * out(u) * z, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1; } }
  }
  if (!calm && t > T.top && b.J) burst(g, W, H, b, t - T.top, k, o.lite); g.restore(); g.globalAlpha = 1;
}
function burst(g, W, H, b, u, k, lite) {
  const v = u / (T.end - T.top), [cx, cy] = b.c; A.halo(g, cx, cy, H * (.5 + out(v) * .7), k.a, Math.max(0, .85 * (1 - v * 2.2))); g.lineCap = 'round';
  for (const [z, w] of [[1, .02], [.66, .011]]) { g.globalAlpha = Math.max(0, 1 - v * 1.5); g.strokeStyle = k.b; g.lineWidth = H * w * (1 - v) + .4; g.beginPath(); g.arc(cx, cy, H * (.1 + out(clamp(v * 1.4, 0, 1)) * .85) * z, 0, TAU); g.stroke(); }
  const N = lite ? 26 : 64; for (let i = 0; i < N; i++) { const s = b.J[i % b.J.length], a = Math.atan2(s[1] - cy, s[0] - cx) + (rnd(i) - .5) * 1.6, far = H * (.2 + rnd(i + 50) * .75), q = w => { const e = out(clamp(w, 0, 1)); return [s[0] + Math.cos(a) * far * e, s[1] + Math.sin(a) * far * .72 * e + H * .3 * w * w]; }, p = q(v), z = q(Math.max(0, v - .07)), al = clamp((1 - v) * 1.7, 0, 1); g.globalAlpha = al * .7; g.strokeStyle = i % 3 ? k.b : k.c; g.lineWidth = H * .007 * (1 - v * .6); g.beginPath(); g.moveTo(...z); g.lineTo(...p); g.stroke(); g.globalAlpha = 1; if (i % (lite ? 3 : 2) === 0) star(g, p[0], p[1], H * (.008 + rnd(i + 9) * .012), k.a, al); else { g.globalAlpha = al; A.disc(g, p[0], p[1], H * .005, '#ffffff'); g.globalAlpha = 1; } }
}
// Each one set free stays up there as a small constellation for the rest of the ride.
const SMALL = { hare: hare(0, true).bones, swan: swan(0, true, true).bones, dragon: null };
function keep(g, W, H, o) {
  if (beast && beast.t > T.top && !beast.kept) { beast.kept = 1; marks.push({ id: beast.id, t: 0 }); if (marks.length > 4) marks.shift(); }
  if (!SMALL.dragon) { const R = way(400, 200, 40, 170), B = dragon(R, .97, 200, 0, true); SMALL.dragon = B.bones.map(l => l.map(p => [(p[0] - 235) / 105, (p[1] - 75) / 105])); }
  g.save(); g.lineCap = g.lineJoin = 'round'; marks.forEach((m, i) => { m.t += o.dt; const a = clamp(m.t / 1.2 - .2, 0, 1) * .95, z = H * .07, X = W * (.93 - i * .105), Y = H * .3 - (i % 2) * H * .035, k = LIST[m.id]; g.globalAlpha = a * .75; g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(.8, H * .0028); g.beginPath(); for (const l of SMALL[m.id]) l.forEach((p, j) => j ? g.lineTo(X + p[0] * z, Y + p[1] * z) : g.moveTo(X + p[0] * z, Y + p[1] * z)); g.stroke(); g.globalAlpha = a; for (const l of SMALL[m.id]) for (const p of l) A.disc(g, X + p[0] * z, Y + p[1] * z, H * .0042, k.a); }); g.restore();
}
// ---- on the road: the gathered stars ride in an arc behind and above the courier.
function near(g, x, y, dt, o) {
  puls = Math.max(0, puls - dt * 2.2); const full = n >= FULL, tm = o.time; if (lost) { lost.t += dt; const u = lost.t / .7; if (u >= 1) lost = null; else for (let i = 0; i < lost.n; i++) { const [sx, sy] = seat(i); star(g, x + sx - u * 2.5 - i * u, y + sy + u * u * 5 - u * 2, .3 * (1 - u), '#cfd6ff', 1 - u); } }
  if (!n) return; if (full && !o.calm) { const q = .5 + .5 * Math.sin(tm * 7); A.halo(g, x, y - 1.2, 3.6 + q * .5, '#ffe08a', .42 + q * .16); }
  g.save(); g.strokeStyle = '#ffffff'; g.lineWidth = .1; g.globalAlpha = .75; g.beginPath(); for (let i = 0; i < n; i++) { const [sx, sy] = seat(i); i ? g.lineTo(x + sx, y + sy) : g.moveTo(x + sx, y + sy); } g.stroke(); g.restore();
  for (let i = 0; i < n; i++) { const [sx, sy] = seat(i), new1 = i === n - 1 ? puls : 0; star(g, x + sx, y + sy, .5 + (full ? .12 : 0) + new1 * .6, full ? '#ffd45c' : '#9ff5e6'); }
}
// Under the road bar: four places for stars, so it is always clear how many are still wanted. X, Y: the right end, in screen points.
let shown = 0; function tally(g, H, X, Y, dt, o) { shown = clamp(shown + (n || lost ? dt * 5 : -dt * 3), 0, 1); if (shown <= 0) return; const z = Math.max(7.5, H * .027), full = n >= FULL, w = z * 2.9; X -= w * FULL + z * .7; g.save(); g.globalAlpha = shown; g.fillStyle = '#1c1836'; g.beginPath(); g.roundRect(X, Y, w * FULL + z * .7, z * 2.9, z * 1.45); g.fill(); for (let i = 0; i < FULL; i++) { const x = X + z * .35 + w * (i + .5), y = Y + z * 1.45, a = i < n; g.globalAlpha = shown * (a ? 1 : .3); if (a) star(g, x, y, z * (1 + (i === n - 1 ? puls * .5 : 0) + (full && !o.calm ? .12 * Math.sin(o.time * 7 + i) : 0)), full ? '#ffd45c' : '#5ff0d8'); else A.disc(g, x, y, z * .34, '#ffffff'); } g.restore(); }
const seat = i => { const a = Math.PI * (1.04 + i * .135), r = 3.3; return [Math.cos(a) * r - .2, Math.sin(a) * r * .92 - 1.1]; };
// One animal standing still, for a card or a page.
function badge(g, id, x, y, z, alpha = 1) { const was = H0; if (id === 'dragon') { const R = way(400, 200, 40, 170), B = Object.assign(dragon(R, .97, 200, 0, true), { at: { x: 0, y: 0, z: 1, r: 0 } }); H0 = 200; g.save(); g.translate(x, y); g.scale(z / 85, z / 85); g.translate(-250, -72); paint(g, { id }, B, alpha, false); g.restore(); } else { H0 = z * 2; paint(g, { id }, Object.assign(id === 'hare' ? hare(0, true) : swan(0, true), { at: { x: x, y: y + (id === 'swan' ? z * .15 : z * .1), z: z * (id === 'swan' ? .62 : .8), r: 0 } }), alpha, false); } H0 = was; }
Object.assign(root.Stars, { badge, sky, near, tally, star, demo(id, t) { beast = id ? { id, t } : null; }, seats: v => { n = v; } });
})(globalThis);
