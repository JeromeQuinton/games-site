// The big things in a fight that anyone can strike: three buckets on an arm, a seesaw, a bell on wheels and a market awning.
// ArtHandy.ground is drawn under everybody, ArtHandy.thing in depth order with people, ArtHandy.air over everybody. px on the map: 52 a square wide, 48 tall.
(function (root) {
'use strict';
const PW = 52, PH = 48, TAU = Math.PI * 2, INK = '#142E30', LINEN = '#FFF3D7', EMBER = '#FFBC62', MOSS = '#A8D29D', WATER = '#9FD6DD', { sin, cos, max, min, hypot, atan2, abs, floor, PI } = Math;
const WOOD = '#a87547', PALE = '#d9a86c', DARK = '#6d4529', BRASS = '#e9a93c', RED = '#c9604a', IRON = '#6f8286', SHADE = 'rgba(4,16,20,.38)';
const mix = (a, b, k) => a + (b - a) * k, part = (p, a, b) => max(0, min(1, (p - a) / (b - a))), soft = p => p * p * (3 - 2 * p), near = (a, b, k) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return a + d * k; };
const oval = (g, x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, max(0, a), max(0, b), r, 0, TAU); g.fill(); };
const trace = (g, l) => { g.beginPath(); l.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
const flat = (g, l, c) => { trace(g, l); g.fillStyle = c; g.fill(); };
const solid = (g, l, c, w = 6) => { trace(g, l); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); g.fillStyle = c; g.fill(); };
const line = (g, c, w, ...l) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); l.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
const beam = (g, a, b, w, c, lit = PALE) => { line(g, INK, w + 6, a, b); line(g, c, w, a, b); if (w > 4) { const L = hypot(b[0] - a[0], b[1] - a[1]) || 1; let x = (a[1] - b[1]) / L, y = (b[0] - a[0]) / L; if (x + y * .8 > 0) { x = -x; y = -y; } const o = w / 2 - 1.2; line(g, lit, 2.2, [a[0] + x * o, a[1] + y * o], [b[0] + x * o, b[1] + y * o]); } };

// ---- round and square solids that can lean any way. Seen from the front and above: depth counts for F, height for 1.
const F = .45, turn = (d, a) => ({ A: [sin(a) * cos(d), sin(a) * sin(d), cos(a)], U: [cos(a) * cos(d), cos(a) * sin(d), -sin(a)], V: [-sin(d), cos(d), 0] }), flatly = v => [v[0], v[1] * F - v[2]], facing = v => v[1] * .9 + v[2] * .44;
const ring = (x, y, T, h, r) => { const l = []; for (let i = 0; i < 16; i++) { const q = i / 16 * TAU, c = cos(q) * r, s = sin(q) * r, p = flatly([0, 1, 2].map(n => T.A[n] * h + T.U[n] * c + T.V[n] * s)); l.push([x + p[0], y + p[1]]); } return l; };
function hull(l) { l = [...l].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = m => { const o = []; for (const p of m) { while (o.length > 1) { const a = o[o.length - 2], b = o[o.length - 1]; if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break; o.pop(); } o.push(p); } o.pop(); return o; }; return [...half(l), ...half(l.reverse())]; }
// prof: [height, radius] along the axis. d is the way it leans, a how far.
function lathe(g, x, y, d, a, prof, col, lit, dark) {
  const T = turn(d, a), R = prof.map(([h, r]) => ring(x, y, T, h, r)), H = R.slice(1).map((r, i) => hull([...r, ...R[i]])); for (const h of H) { trace(g, h); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); } for (const h of H) flat(g, h, col);
  const p = flatly(T.A), L = hypot(p[0], p[1]); if (L > .55) { let s = [-p[1] / L, p[0] / L]; if (s[0] + s[1] * .6 > 0) s = [-s[0], -s[1]]; g.save(); g.beginPath(); for (const h of H) { h.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); } g.clip(); const at = ([h, r], k) => [x + p[0] * h + s[0] * r * k, y + p[1] * h + s[1] * r * k]; flat(g, [...prof.map(q => at(q, -.4)), ...prof.map(q => at(q, -1)).reverse()], dark); line(g, lit, 3, ...prof.map(q => at(q, .58))); g.restore(); }
  return { T, R, first: facing(T.A) < 0, last: facing(T.A) > 0 };
}

// ---- the pennant: up and flying when the thing is ready, half way down its stick and limp when not
function pennant(g, x, y, up, t, calm, tall = 24) {
  beam(g, [x, y], [x, y - tall], 2.5, PALE); const Y = y - tall + 1 + (1 - up) * tall * .3, f = calm ? 0 : sin(t * 5 + x) * 2.4 * up, k = soft(up);
  const l = [[0, 0, 0, 0], [8, 3, 12, 2 + f * .5], [10, 18, 26, 7 + f], [4, 25, 12, 12 + f * .5], [0, 14, 0, 15]].map(([a, b, c, d]) => [x + 1 + mix(a, c, k), Y + mix(b, d, k)]), h = [mix(l[2][0], l[3][0], .5), mix(l[2][1], l[3][1], .5)]; solid(g, l, '#e39a45', 5); flat(g, [l[0], l[1], l[2], h, [x + 1, Y + 6]], '#ffd58c');
}
const flown = t => t.state === 'ready' ? 1 : t.state === 'back' ? part(t.p, .86, 1) : 0;
const spark = (g, x, y, k) => { if (!(k > 0)) return; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3, r = 14 + (1 - k) * 16, l = 9 * k; for (const [w, c] of [[6, INK], [3, LINEN]]) line(g, c, w, [x + cos(a) * r, y + sin(a) * r], [x + cos(a) * (r + l), y + sin(a) * (r + l)]); } };

// ---- 1. the buckets: a post, an arm that turns on top of it, a stone on the short end and three buckets on the long one
const ARM = 84, HANG = [30, 56, 82], drop = (g, x, y, r) => { for (const [k, c] of [[r + 2, INK], [r, WATER]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - k * 2); g.quadraticCurveTo(x + k * 1.2, y - k * .2, x + k, y + k * .3); g.arc(x, y + k * .3, k, 0, PI); g.quadraticCurveTo(x - k * 1.2, y - k * .2, x, y - k * 2); g.fill(); } };
function armNow(t) { const d = t.dir || 0, p = t.p || 0, s = t.state; // which way the arm points, how far the buckets tip, how full they are
  return s === 'go' ? { a: near(0, d, soft(p)), tip: -.6 * soft(p), full: 1 } : s === 'down' ? { a: d, tip: p < .16 ? mix(-.6, 2, soft(p / .16)) : 2, full: 1 - part(p, .1, .8), pour: part(p, .06, .2) * (1 - part(p, .72, 1)) } : s === 'back' ? { a: near(d, 0, soft(part(p, .06, .24))), tip: mix(2, .2 * (1 - p), soft(part(p, 0, .08))), full: p, drip: p < .98 } : { a: 0, tip: 0, full: 1 }; }
function bucket(g, x, y, d, tip, full) { // (x, y) is where it hangs from the arm
  const top = y + 15, B = turn(d, tip), up = facing(B.A) > 0, H = [ring(x, top + 8, B, -11, 8.5), ring(x, top + 8, B, 9, 12)];
  const ears = [H[1][4], H[1][12]]; line(g, INK, 5, ears[0], [x, y], ears[1]); line(g, '#c7b48c', 2, ears[0], [x, y], ears[1]);
  lathe(g, x, top + 8, d, tip, [[-11, 8.5], [-5, 9.6], [9, 12]], WOOD, PALE, DARK); for (const [h, r] of [[-6, 9.5], [4, 11.2]]) { const q = ring(x, top + 8, B, h, r).filter((p, i) => facing([0, 1, 2].map(n => B.U[n] * cos(i / 16 * TAU) + B.V[n] * sin(i / 16 * TAU))) > 0).sort((a, b) => a[0] - b[0]); if (q.length > 1 && abs(tip) < 1) line(g, IRON, 3, ...q); }
  if (!up) { flat(g, H[0], DARK); return; } trace(g, H[1]); g.fillStyle = '#3a2a20'; g.fill(); if (full > .04) { g.save(); g.clip(); const k = min(1, full); flat(g, ring(x, top + 8, B, mix(-6, 9, k), mix(9.5, 11.5, k)), WATER); oval(g, x - 3, top + 1.5 + (1 - k) * 15, 4.5, 1.6, '#f2ffff'); g.restore(); } trace(g, H[1]); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
}
function pour(g, x, y, d, k, w, t, calm) { // from the lip of a tipped bucket down to the ground ahead of it
  const c = cos(d), s = sin(d) * PH / PW, X = x + c * 20, Y = y + 24 + s * 9, ex = x + c * 34, ey = y + 80 + s * (s < 0 ? 84 : 34), bx = x + c * 34, by = Y + 4, n = [mix(1, .25, abs(c)), .5 * abs(c)]; if (k <= 0) return;
  const run = (e, f) => { const l = [], r = []; for (let i = 0; i <= 8; i++) { const u = i / 8, v = 1 - u, h = (w * (.55 + u * .6) * k) + e, px = v * v * X + 2 * u * v * bx + u * u * ex, py = v * v * Y + 2 * u * v * by + u * u * ey; l.push([px - h * (f ? .35 : 1) * max(.6, n[0]), py - h * n[1] * v]); r.push([px + h * max(.6, n[0]), py + h * n[1] * v]); } return [...l, ...r.reverse()]; };
  oval(g, ex, ey, (w + 13) * k + 3, (w * .5 + 5) * k + 3, INK); oval(g, ex, ey, (w + 13) * k, (w * .5 + 5) * k, WATER); solid(g, run(0), WATER); flat(g, run(-w * .35 * k, 1), '#dff6f4'); oval(g, ex, ey, w * .8 * k, w * .32 * k, '#f2ffff'); for (let i = 0; i < 4; i++) { const q = calm ? .5 : (t * 2.6 + i * .27) % 1, a = i * 1.7 + .4; oval(g, ex + cos(a) * (w + 6 + q * 8), ey - sin(q * PI) * 13 + sin(a) * 6, 3.6 * k, 3.6 * k, INK); oval(g, ex + cos(a) * (w + 6 + q * 8), ey - sin(q * PI) * 13 + sin(a) * 6, 2 * k, 2 * k, '#f2ffff'); }
}
function buckets(g, t, x, y, o) {
  const m = armNow(t), z = 82, c = cos(m.a), s = sin(m.a) * PH / PW, at = (r, h = 0) => [x + c * r, y - z + s * r - h], sway = o.calm ? 0 : sin(o.t * 1.7) * .05;
  const one = i => { const r = HANG[i], p = at(r), k = m.drip ? max(0, min(1, m.full * 1.25 - i * .12)) : m.full; const wet = () => { if (m.pour && (i > 1 || abs(c) > .4)) pour(g, p[0], p[1], m.a, m.pour, [6, 7, 13][i], o.t + i * .3, o.calm); }; if (s < -.05) wet(); bucket(g, p[0], p[1] + 3, m.a, m.tip + (m.tip ? 0 : sway * (i % 2 ? 1 : -1)), k); if (s >= -.05) wet(); if (m.drip && t.p > .24) { const q = o.calm ? .5 : (o.t * 1.1 + i * .37) % 1; if (q < .8) drop(g, p[0], p[1] + 2 + q * 22, 2.6); } };
  const stone = () => { const p = at(-30); line(g, INK, 5, p, [p[0], p[1] + 12]); lathe(g, p[0], p[1] + 20, 0, 0, [[-10, 9], [-6, 12], [6, 12], [10, 8]], '#8b9a94', '#c9d6cc', '#5f7071'); };
  const back = s < -.05 ? [2, 1, 0] : [], front = s < -.05 ? [] : [0, 1, 2]; if (s > .05) stone();   // the post
  lathe(g, x, y - 4, 0, 0, [[-3, 17], [5, 13]], '#8b9a94', '#c9d6cc', '#5f7071'); lathe(g, x, y, 0, 0, [[4, 8], [70, 7]], WOOD, PALE, DARK); line(g, IRON, 4, [x - 7, y - 30], [x, y - 28], [x + 7, y - 30]); line(g, IRON, 4, [x - 7, y - 56], [x, y - 54], [x + 7, y - 56]); lathe(g, x, y, 0, 0, [[70, 11], [76, 11]], IRON, '#b9cbca', '#4b5e62');
  beam(g, at(-36), at(ARM + 6), 9, WOOD); for (const r of HANG) { const p = at(r); oval(g, p[0], p[1], 4, 4, INK); oval(g, p[0], p[1], 2.2, 2.2, '#b9cbca'); } oval(g, x, y - z, 7.5, 6.5, INK); oval(g, x, y - z, 5, 4.2, BRASS);
  if (s <= .05) stone(); pennant(g, x, y - z - 5, flown(t), o.t, o.calm); [...back, ...front].forEach(one);
}

// ---- 2. the seesaw: whichever half is low lies in the ground layer, so anyone can stand on it; the half in the air is a thing
function tilt(t, time, calm) { const s = t.high ? 1 : 0, p = t.p || 0, k = t.state === 'go' ? p * p : t.state === 'down' ? 1 : t.state === 'back' ? 1 - soft(p) : 0, j = t.state === 'down' && !calm ? sin(time * 46) * 2.6 * (1 - p) : 0, z = [0, 0]; z[s] = mix(34, 3, k) + j * .3; z[1 - s] = mix(3, 34, k) + j; return { s, z }; }
function half(g, t, i, m, time, calm) {
  const x = t.x * PW, y = t.y * PH, e = t.ends[i], dx = e.x * PW - x, dy = e.y * PH - y, L = hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, w = 12, nx = -uy * w, ny = ux * w * .85, mid = 18.5, at = (r, v, h = 0) => { const k = r / L; return [x + ux * r + nx * v, y + uy * r + ny * v - mix(mid, m.z[i], k) - h]; }, end = L + 15, top = [at(-1, -1), at(end - 5, -1), at(end, -.6), at(end, .6), at(end - 5, 1), at(-1, 1)], col = '#79b7bf';
  solid(g, hull([...top, ...top.map(p => [p[0], p[1] + 6])]), DARK); flat(g, top, col); flat(g, [at(-1, -1), at(end - 5, -1), at(end - 2, -.62), at(-1, -.62)], '#b5dfe0'); flat(g, [at(L - 22, -1), at(end - 5, -1), at(end, -.6), at(end, .6), at(end - 5, 1), at(L - 22, 1)], i === m.s ? EMBER : LINEN);
  line(g, 'rgba(20,46,48,.45)', 1.8, at(0, 0), at(L - 22, 0)); for (const [r, v, l] of [[20, .5, 11], [33, -.45, 8], [L - 32, .55, 7]]) line(g, '#a87547', 3, at(r, v), at(r + l, v)); // where feet have worn the paint through
  if (i === m.s) { const c = at(L - 3, 0), l = []; for (let q = 0; q < 10; q++) { const a = q / 10 * TAU - PI / 2, r = q % 2 ? 4 : 9; l.push([c[0] + cos(a) * r, c[1] + sin(a) * r * .9]); } solid(g, l, LINEN, 3.5); } else for (const r of [L - 14, L - 4, L + 6]) line(g, '#c9a878', 2.4, at(r, -.6), at(r, .6));
  const j = ux * uy > 0 ? -6 * abs(ux) : 6 * abs(ux), a = at(L - 30 - j, -.7), b = at(L - 30 + j, .7), H = 15; for (const [c, W] of [[INK, 9], [BRASS, 4]]) { g.strokeStyle = c; g.lineWidth = W; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0], a[1] - H); g.lineTo(b[0], b[1] - H); g.lineTo(b[0], b[1]); g.stroke(); }
}
function seesawGround(g, t, time, calm) {
  const m = tilt(t, time, calm), x = t.x * PW, y = t.y * PH, [a, b] = t.ends.map(e => [e.x * PW, e.y * PH + 4]), L = hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / L * 12, (b[1] - a[1]) / L * 12]; line(g, SHADE, 26, [a[0] - u[0], a[1] - u[1]], [b[0] + u[0], b[1] + u[1]]);
  // the trestle: two short legs either side, and a round bar for the plank to rock on
  const n = [-u[1] / 12 * 19, u[0] / 12 * 17], v = u[0] < 0 ? [-u[0], -u[1]] : u; for (const s of n[1] < 0 ? [1, -1] : [-1, 1]) { const X = x + n[0] * s, Y = y + n[1] * s; solid(g, hull([[X - v[0] - 4, Y - v[1] * .6 + 4], [X + v[0] + 4, Y + v[1] * .6 + 4], [X + 4, Y - 18], [X - 4, Y - 18]]), WOOD); line(g, PALE, 2.4, [X - v[0] * .8 - 1, Y - v[1] * .5 + 1], [X - 1, Y - 15]); }
  beam(g, [x - n[0], y - n[1] - 14], [x + n[0], y + n[1] - 14], 7, IRON, '#b9cbca'); for (const i of [0, 1]) if (m.z[i] < 18) half(g, t, i, m, time, calm);
}
function seesaw(g, t, x, y, o) {
  const m = tilt(t, o.t, o.calm), [a, b] = t.ends, dx = (b.x - a.x) * PW, dy = (b.y - a.y) * PH, L = hypot(dx, dy) || 1, k = abs(dx) / L; let nx = -dy / L, ny = dx / L; if (ny > 0 || ny === 0 && nx > 0) { nx = -nx; ny = -ny; }
  pennant(g, x + nx * 21, y + ny * 19 - 14, flown(t), o.t, o.calm, 34); g.save(); g.translate(x - t.x * PW, y - t.y * PH); for (const i of [0, 1]) if (m.z[i] >= 18) half(g, t, i, m, o.t, o.calm); g.restore();
  const w = 13, p = (r, v) => [x + dx / L * r + nx * w * v, y - 18.5 + dy / L * r + ny * w * .85 * v]; solid(g, [p(-5, -1), p(5, -1), p(5, 1), p(-5, 1)], IRON, 5); for (const v of [-.6, .6]) { const q = p(0, v); oval(g, q[0], q[1], 2.4, 2.4, '#dbe7e2'); }
}

// ---- 3. the bell: brass in a wooden frame, on a little deck with four wheels
function bell(g, t, x, y, o) {
  const d = t.dir || 0, c = cos(d), s = sin(d), p = t.p || 0, at = (l, w, z) => [x + c * l - s * w, y + (s * l + c * w) * F * 1.25 - z], roll = t.roll || 0, idle = o.calm ? 0 : sin(o.t * 1.6) * .04;
  const sw = t.state === 'go' ? (o.calm ? -.3 : -.25 + sin(roll * 1.1) * .3) : t.state === 'ring' ? (o.calm ? .45 : sin(o.t * 11) * .66 * (1 - p * .55)) : t.state === 'ready' ? idle : 0, tied = t.state === 'back', wheels = [];
  for (const l of [-17, 17]) for (const w of [-23, 23]) wheels.push([l, w]); wheels.sort((a, b) => at(...a, 0)[1] - at(...b, 0)[1]);
  const wheel = ([l, w]) => { const q = at(l, w, 9), W = lathe(g, q[0], q[1], d + PI / 2, PI / 2, [[-3.5, 9.5], [3.5, 9.5]], WOOD, PALE, DARK), f = W.last ? 1 : 0, R = W.R[f], T = W.T, m = flatly(T.A).map(v => v * (f ? 3.5 : -3.5)), C = [q[0] + m[0], q[1] + m[1]]; flat(g, R, PALE); trace(g, R); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
    if (abs(facing(T.A)) > .25) for (let i = 0; i < 2; i++) { const a = -roll + i * PI / 2 + .4, e = flatly([0, 1, 2].map(n => (T.U[n] * cos(a) + T.V[n] * sin(a)) * 8)); line(g, DARK, 2.6, [C[0] - e[0], C[1] - e[1]], [C[0] + e[0], C[1] + e[1]]); } else { const k = ((roll / (PI / 3)) % 1 + 1) % 1; for (let i = 0; i < 3; i++) { const h = q[1] + (((i + k * (s > 0 ? 1 : -1) + 3) % 3) - 1.5) * 6; line(g, DARK, 2.2, [q[0] - 3, h], [q[0] + 3, h]); } } oval(g, C[0], C[1], 2.6, 2.6, INK); };
  // the rope tail, behind it as it goes
  const tail = () => { const a = at(-24, 0, 15), up = t.state === 'ready' ? 1 : 0, run = t.state === 'go' ? 1 : 0, e = at(-46 - run * 12, up ? 0 : 5, up ? 26 : run ? 14 : 1), m = at(-38, up ? 0 : -4, up ? 2 : run ? 18 : 0); for (const [w, k] of [[8, INK], [3.6, '#e3c88f']]) { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...m, ...e); g.stroke(); } oval(g, ...e, 7, 7, INK); oval(g, ...e, 4.4, 4.4, EMBER); };
  if (s > 0) tail(); wheel(wheels[0]); wheel(wheels[1]); const deck = [[-24, -19], [24, -19], [24, 19], [-24, 19]], top = deck.map(q => at(...q, 19)); solid(g, hull([...top, ...deck.map(q => at(...q, 12))]), DARK); flat(g, top, WOOD); for (const w of [-8, 5]) line(g, 'rgba(20,46,48,.5)', 1.8, at(-23, w, 19), at(23, w, 19)); line(g, PALE, 2, at(-23, -17, 19), at(-23, 17, 19));
  // The beam runs whichever way lies more across the screen, so that no post ever stands in front of the bell.
  const along = abs(c) > abs(s) * .9, leg = k => along ? [27 * k, 0] : [0, 27 * k], flip = (along ? s : c) < 0 ? -1 : 1, TOP = 79, legs = [-1, 1].map(k => k * flip); const post = k => { const [l, w] = leg(k); for (const e of [-1, 1]) beam(g, at(l * .86 + (along ? 0 : e * 13), w * .7 + (along ? e * 13 : 0), 19), at(l, w, 40), 4.5, DARK, WOOD); beam(g, at(l * .86, w * .7, 19), at(l, w, TOP), 7.5, WOOD); };
  post(legs[0]); const hang = at(0, 0, TOP - 5), T0 = turn(d, -sw), clap = () => { const v = r => flatly(T0.A.map(q => q * -r)), a = v(38), q = v(57), e = sw * 6, X = hang[0] + q[0] + c * e, Y = hang[1] + q[1] + s * e * F; line(g, INK, 6, [hang[0] + a[0], hang[1] + a[1]], [X, Y]); oval(g, X, Y, 7, 7, INK); oval(g, X, Y, 4.4, 4.4, IRON); oval(g, X - 1.4, Y - 1.4, 1.5, 1.5, '#dbe7e2'); }; if (!tied && facing(T0.A) > 0) clap(); const B = lathe(g, hang[0], hang[1], d, -sw, [[-3, 4], [-6, 11], [-16, 15.5], [-28, 19], [-36, 24], [-41, 24.5]], BRASS, '#ffe7a6', '#b06f24'), T = B.T, mouth = B.R[5], down = r => { const q = flatly(T.A.map(v => v * -r)); return [hang[0] + q[0], hang[1] + q[1]]; };
  for (const [h, r] of [[-14, 15], [-33, 22]]) { const l = ring(hang[0], hang[1], T, h, r).filter((q, i) => facing([0, 1, 2].map(n => T.U[n] * cos(i / 16 * TAU) + T.V[n] * sin(i / 16 * TAU))) > -.1).sort((a, b) => a[0] - b[0]); if (l.length > 1) line(g, '#a8641f', 2.4, ...l); } if (facing(T.A) < 0) { flat(g, mouth, '#4a2c1c'); trace(g, mouth); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); }
  if (tied) { const l = ring(hang[0], hang[1], T, -39, 25).filter((q, i, a) => q[1] >= down(39)[1] - 1).sort((a, b) => a[0] - b[0]); line(g, INK, 12, ...l); line(g, LINEN, 7, ...l); const k = down(36); for (const e of [-1, 1]) { solid(g, [[k[0], k[1] + 11], [k[0] + e * 13, k[1] + 4], [k[0] + e * 12, k[1] + 16]], LINEN, 5); } oval(g, k[0], k[1] + 11, 5, 5, INK); oval(g, k[0], k[1] + 11, 2.8, 2.8, '#d8c08a'); } else if (facing(T.A) <= 0) clap();
  post(legs[1]); const a = at(...leg(-1 * flip).map(v => v * 1.25), TOP), b = at(...leg(flip).map(v => v * 1.25), TOP); beam(g, a, b, 9, WOOD); wheel(wheels[2]); wheel(wheels[3]); if (s <= 0) tail(); pennant(g, x, y - TOP - 5, flown(t), o.t, o.calm, 20);
  if (t.state === 'ring') for (const k of [-1, 1]) for (const r of [0, 1]) { const m = o.calm ? 0 : sin(o.t * 11) * k * 2; g.globalAlpha = 1 - p * .7; for (const [w, q] of [[6, INK], [2.8, LINEN]]) { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.arc(x, y - 50, 43 + r * 10 + m, (k < 0 ? PI : 0) - .32, (k < 0 ? PI : 0) + .32); g.stroke(); } g.globalAlpha = 1; }
}
function hum(g, t, calm) { // the sound going out over the deck: thin, broken, linen, with nothing inside
  const x = t.x * PW, y = t.y * PH, R = t.R || 4, p = t.p || 0; g.strokeStyle = LINEN; for (let i = 0; i < 3; i++) { const u = calm ? (i + 1) / 3.3 : (p * 3.4 + i / 3) % 1, r = .7 + (R - .7) * u; g.globalAlpha = .62 * (1 - u * .75) * (1 - part(p, .8, 1)); g.lineWidth = 3 - u; for (let q = 0; q < 4; q++) { const a = q * PI / 2 + PI / 4; g.beginPath(); g.ellipse(x, y, r * PW, r * PH, 0, a - .5, a + .5); g.stroke(); } } g.globalAlpha = 1;
}

// ---- 4. the awning: a pole, a crank at its foot and a square of striped canvas. It stands in the thing layer and falls in the air layer.
const POLE = 98, N = 7;
function fall(t) { const p = t.p || 0; return t.state === 'go' ? p ** 2.6 : t.state === 'down' ? 1 : t.state === 'back' ? 1 - soft(part(p, 0, .4)) : 0; }
const spread = t => t.state === 'back' ? part(t.p, .4, .86) : 1;
// s: 0 square on its pole to 1 a round lying on the ground; b: how far it leans towards d; w: how far it is spread
function canopy(g, X, Y, s, b, d, w, R) {
  const at = (u, v) => { const m = mix(44, 56, w), x = mix(u * m, u * Math.sqrt(1 - v * v / 2) * R * PW, s), y = mix(v * m * .3, v * Math.sqrt(1 - u * u / 2) * R * PH, s), z = (1 - max(abs(u), abs(v))) * mix(mix(44, 34, w), 5, s) - (u * cos(d) + v * sin(d)) * b * 46; return [X + x, Y + y - z]; }, edge = (u, a) => [...new Set([0, .3, .6, 1, abs(u)].map(v => v * a))].sort((m, n) => m - n).map(v => at(u, v)), ink = [], lap = [];
  for (const a of [-1, 1]) for (let i = 0; i < N; i++) { const u = i / N * 2 - 1, o = u + 2 / N, M = i === 3, l = [...edge(u, a), ...(M ? [at(0, a > 0 ? 1 : 0)] : []), ...edge(o, a).reverse(), ...(M ? [at(0, a > 0 ? 0 : -1)] : [])]; ink.push([s < .35 ? hull(l) : l, i % 2 ? LINEN : RED, i]); }
  const hem = mix(mix(17, 13, w), 0, s), out = 9 * s; for (let side = 0; side < 4; side++) { if (side && s < .25) break; for (let i = 0; i < N; i++) { const u = i / N * 2 - 1, o = u + 2 / N, f = k => side === 0 ? at(k, 1) : side === 1 ? at(k, -1) : side === 2 ? at(1, k) : at(-1, k), A = f(u), B = f(o), m = [(A[0] + B[0]) / 2 - X, (A[1] + B[1]) / 2 - Y], L = hypot(...m) || 1, c = [m[0] / L * out, m[1] / L * out + hem]; lap.push([A, B, c, (side < 2 ? i % 2 : side === 2 || side === 3 ? 0 : 1) ? LINEN : RED]); } }
  const flap = ([A, B, c]) => { g.beginPath(); g.moveTo(...A); g.bezierCurveTo(A[0] + c[0] * 1.25, A[1] + c[1] * 1.25, B[0] + c[0] * 1.25, B[1] + c[1] * 1.25, ...B); g.closePath(); }; g.strokeStyle = INK; g.lineWidth = 6; for (const q of ink) { trace(g, q[0]); g.stroke(); } for (const q of lap) { flap(q); g.stroke(); }
  for (const [l, c, i] of ink) { flat(g, l, c); g.strokeStyle = c; g.lineWidth = .8; g.stroke(); if (i > 4) { g.fillStyle = 'rgba(60,20,40,.16)'; g.fill(); } } for (const q of lap) { flap(q); g.fillStyle = q[3]; g.fill(); if (s < .5) { g.fillStyle = 'rgba(60,20,40,.13)'; g.fill(); } }
  if (s < .5) line(g, 'rgba(20,46,48,.55)', 2, ...Array.from({ length: N + 1 }, (_, i) => at(i / N * 2 - 1, 1))); line(g, 'rgba(255,250,230,.8)', 2.6, at(-.86, -.5), at(-.86, .6)); for (const e of [-1, 1]) line(g, 'rgba(20,46,48,.3)', 2, at(0, 0), at(e * .5, .5), at(e, s < .5 ? 1 : .8)); if (s > .5) for (const e of [-1, 1]) line(g, 'rgba(20,46,48,.22)', 2, at(e * .1, -.12), at(e * .7, -.75)); const q = at(0, 0); oval(g, ...q, 6, 5, INK); oval(g, ...q, 3.5, 2.8, BRASS);
}
const kept = new Map(), FINE = 3; // the standing canopy is see-through, so it is drawn whole once and laid down
function standing(g, x, y, w) { const k = Math.round(w * 6) / 6; let c = kept.get(k); if (!c) { c = document.createElement('canvas'); c.width = 140 * FINE; c.height = 112 * FINE; const q = c.getContext('2d'); q.scale(FINE, FINE); q.lineJoin = q.lineCap = 'round'; canopy(q, 70, 70, 0, 0, 0, k, 1); kept.set(k, c); } const a = g.globalAlpha; g.globalAlpha = a * .86; g.drawImage(c, x - 70, y - 70, 140, 112); g.globalAlpha = a; }
function awning(g, t, x, y, o) {
  const q = fall(t), w = spread(t), turnTo = t.state === 'back' ? t.p * 60 : t.state === 'ready' ? .6 : 2.4; lathe(g, x, y - 3, 0, 0, [[-3, 18], [4, 16]], '#8b9a94', '#c9d6cc', '#5f7071'); if (!q) { beam(g, [x, y - 8], [x, y - POLE], 8, WOOD); for (const h of [44, 50, 56]) line(g, '#e3c88f', 3, [x - 4, y - h], [x + 4, y - h - 2]); }
  lathe(g, x, y, 0, 0, [[2, 10], [20, 9]], IRON, '#b9cbca', '#4b5e62'); const a = turnTo, h = [x + 13, y - 13], e = [h[0] + cos(a) * 6 + 3, h[1] + sin(a) * 13]; line(g, INK, 11, [x + 7, h[1]], h, e); line(g, BRASS, 5, [x + 7, h[1]], h, e); line(g, INK, 13, e, [e[0] + 9, e[1]]); line(g, RED, 7, e, [e[0] + 9, e[1]]);
  if (!q) { const s = o.calm || t.state !== 'ready' ? 0 : sin(o.t * 1.4) * 1.2; pennant(g, x + s * .5, y - POLE - mix(44, 34, w) + 3, flown(t), o.t, o.calm, 22); standing(g, x + s, y - POLE, w); }
}
function lump(g, x, y, i, t, calm, mid, R) { // somebody under the canvas, trying to find the edge of it: the same stripes, pushed up from below
  const a = calm ? .3 : sin(t * 8 + i * 2.1), b = calm ? 0 : sin(t * 13 + i * 1.3), e = i % 2 ? 1 : -1, X = x + a * 4, H = 37 + b * 3, k = calm ? .6 : .5 + .5 * sin(t * 6 + i * 2.7), path = () => { // a round head, sloping skirts, and an elbow that comes and goes
    const P = (u, v) => [x + e * u, y + v]; g.beginPath(); g.moveTo(...P(-37, 9)); g.bezierCurveTo(...P(-24, 5), ...P(-22 + a * 3 * e, -H * .55), X - e * 15, y - H * .8); g.bezierCurveTo(X - e * 10, y - H * 1.12, X + e * 11, y - H * 1.12, X + e * 15, y - H * .74); g.bezierCurveTo(X + e * 17, y - H * .5, ...P(20 + k * 4, -14 - k * 13), ...P(28 + k * 5, -11 - k * 8)); g.bezierCurveTo(...P(36 + k * 5, -6 - k * 4), ...P(32, 4), ...P(43, 9)); };
  oval(g, x + 7, y + 8, 38, 11, 'rgba(60,20,40,.3)'); path(); g.quadraticCurveTo(x, y + 20, x - e * 37, y + 9); g.save(); g.clip(); g.fillStyle = LINEN; g.fillRect(x - 60, y - 60, 120, 90); const w = R * PW * 2 / N; g.fillStyle = RED; for (let n = 0; n < N; n += 2) { const l = mid + (n - N / 2) * w, m = a * 4; g.beginPath(); g.moveTo(l, y + 22); g.quadraticCurveTo(l + m * .3, y - 10, l + m, y - 50); g.lineTo(l + w + m, y - 50); g.quadraticCurveTo(l + w + m * .3, y - 10, l + w, y + 22); g.fill(); }
  g.fillStyle = 'rgba(60,20,40,.24)'; g.beginPath(); g.ellipse(x + 34, y - 6, 24, 46, .25, 0, TAU); g.fill(); g.restore(); path(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); line(g, 'rgba(255,250,230,.85)', 3, [X - 9, y - H * .66], [X - 5, y - H * .84]); g.strokeStyle = 'rgba(20,46,48,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(X - 3, y - H * .4); g.quadraticCurveTo(x - 6, y - 4, x - 13, y + 9); g.moveTo(X + 6, y - H * .36); g.quadraticCurveTo(x + 7, y - 3, x + 12, y + 10); g.stroke();
}
function falling(g, t, time, calm) {
  const q = fall(t); if (!q) return; const x = t.x * PW, y = t.y * PH, dx = t.cx * PW - x, dy = t.cy * PH - y, a = q * PI / 2, k = sin(a), h = cos(a) * POLE, X = x + dx * k, Y = y + dy * k - h, s = soft(part(q, .35, 1)), R = t.R || 1.6;
  if (q > .5) { g.globalAlpha = part(q, .5, 1); oval(g, X + 4, y + dy * k + 7, R * PW * s + 14, R * PH * s + 13, SHADE); g.globalAlpha = 1; } beam(g, [x, y - 14], [X, Y], 8, WOOD); if (q < 1) pennantDown(g, X, Y - mix(34, 5, s), dx, dy); canopy(g, X, Y, s, sin(q * PI) * .8, atan2(dy, dx), 1, R);
  if (t.state === 'down') { [...(t.under || [])].sort((m, n) => m.y - n.y).forEach((u, i) => lump(g, u.x * PW, u.y * PH, i, time, calm, X, R)); const p = t.p || 0; if (p < .16) for (let i = 0; i < 9; i++) { const b = i / 9 * TAU, r = 1 + p * 1.6; g.globalAlpha = 1 - p / .16; oval(g, X + cos(b) * (R * PW + 10) * r, Y + sin(b) * (R * PH + 8) * r, 9, 7, '#e8dcc0'); } g.globalAlpha = 1; }
}
const pennantDown = (g, x, y, dx, dy) => { const L = hypot(dx, dy) || 1, e = [x + dx / L * 12, y + dy / L * 12 - 8]; beam(g, [x, y], e, 2.5, PALE); solid(g, [e, [e[0] - dx / L * 20 - 3, e[1] - dy / L * 20 - 8], [e[0] - dx / L * 5, e[1] - 11]], EMBER, 5); };

// ---- where it would go if it were struck now: an offer, so an empty dashed line and two small arrows
function aim(g, m) {
  const c = cos(m.dir), s = sin(m.dir), at = (x, y, l, w) => [(x + c * l - s * w) * PW, (y + s * l + c * w) * PH]; g.save(); g.globalAlpha *= m.empty ? .55 : .8; g.strokeStyle = LINEN; g.lineWidth = 3; g.setLineDash([11, 10]); g.beginPath(); let X = m.cx, Y = m.cy, gap = .2;
  if (m.shape === 'circle') g.ellipse(X * PW, Y * PH, m.r * PW, m.r * PH, 0, 0, TAU); else { const L = m.length, w = m.width / 2, r = min(w, .35); [[0, -w], [L - r, -w], [L, -w, L, r - w], [L, w - r], [L, w, L - r, w], [0, w]].forEach((p, i) => { const q = at(m.x, m.y, p[0], p[1]); if (!i) g.moveTo(...q); else if (p.length > 2) g.quadraticCurveTo(...q, ...at(m.x, m.y, p[2], p[3])); else g.lineTo(...q); }); [X, Y] = [m.x + c * L * .62, m.y + s * L * .62]; }
  g.stroke(); g.setLineDash([]); if (m.empty) { g.restore(); return; } g.lineWidth = 4; for (const l of [-gap, gap]) { g.beginPath(); g.moveTo(...at(X, Y, l - .16, -.24)); g.lineTo(...at(X, Y, l + .1, 0)); g.lineTo(...at(X, Y, l - .16, .24)); g.stroke(); } g.restore();
}

const seen = (t, v, m = 230) => !v || t.x * PW > v.x - m && t.x * PW < v.x + v.w + m && t.y * PH > v.y - m && t.y * PH < v.y + v.h + m, pens = g => { g.save(); g.lineJoin = g.lineCap = 'round'; };
function ground(g, W, time, view, calm) {
  pens(g); for (const t of W.handy || []) { if (!seen(t, view, 330)) continue; const x = t.x * PW, y = t.y * PH;
    if (t.look === 'seesaw') seesawGround(g, t, time, calm);
    else if (t.look === 'buckets') { const m = armNow(t), c = cos(m.a), s = sin(m.a) * PH / PW; oval(g, x + 3, y + 1, 25, 11, SHADE); for (const r of HANG) oval(g, x + c * r, y + s * r + 2, 13, 6, 'rgba(4,16,20,.3)'); }
    else if (t.look === 'bell') { if (t.state === 'ring') hum(g, t, calm); oval(g, x + 3, y + 2, 41, 20, SHADE); }
    else if (t.look === 'awning') { oval(g, x + 3, y, 27, 11, SHADE); if (!fall(t)) oval(g, x + 4, y + 2, 54, 23, 'rgba(4,16,20,.22)'); } }
  if (W.handyAim) aim(g, W.handyAim); g.restore();
}
const LOOK = { buckets, seesaw, bell, awning }, STRUCK = { buckets: 60, seesaw: 26, bell: 52, awning: 40 };
function thing(g, t, x, y, o = {}) { const f = LOOK[t.look]; if (!f) return; const k = o.hit || 0, q = { t: o.t || 0, calm: !!o.calm }; pens(g); f(g, t, x + (k && !q.calm ? sin(q.t * 70) * 3 * k : 0), y, q); spark(g, x, y - STRUCK[t.look], k); g.restore(); }
function air(g, W, time, view, calm) { pens(g); for (const t of W.handy || []) if (t.look === 'awning' && seen(t, view, 330)) falling(g, t, time, calm); g.restore(); }
root.ArtHandy = { ground, thing, air };
})(typeof window === 'undefined' ? globalThis : window);
