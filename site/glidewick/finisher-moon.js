// Two finishing blows in moonlight: the Moonbow (1) and the Moonglass (4). finisher.js says when, this file only paints.
// The same moment always gives the same picture. Big soft light and whole skies are painted once and kept.
(function (root) {
const F = root.Finisher; if (!F || !root.document) return; const TAU = Math.PI * 2, { sin, cos, min, max, abs, PI } = Math, SILVER = '#e6f0ff', ICE = '#9fd8ff', BLUE = '#aebfee', PRISM = ['#ffb0d6', '#ffe08a', '#9df0d0', '#9fd8ff', '#b9a4ff'];
const cl = (v, a = 0, b = 1) => max(a, min(b, v)), part = (v, a, b) => cl((v - a) / (b - a)), ease = v => v * v * (3 - 2 * v), out = v => 1 - (1 - v) ** 3, back = v => 1 + 2.7 * (v - 1) ** 3 + 1.7 * (v - 1) ** 2, mixn = (a, b, k) => a + (b - a) * k, rnd = i => { const v = sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
const kept = new Map(); // painted once, by name and size
function sprite(g, name, w, h, paint) {
  const z = min(2, abs(g.getTransform().a) || 1), key = [name, Math.round(w), Math.round(h), z].join(); let c = kept.get(key);
  if (!c) { if (kept.size > 40) kept.clear(); c = document.createElement('canvas'); c.width = Math.ceil(w * z); c.height = Math.ceil(h * z); const q = c.getContext('2d'); q.scale(z, z); paint(q, w, h); kept.set(key, c); } return c;
}
const down = (g, h, stops) => { const s = g.createLinearGradient(0, 0, 0, h); stops.forEach(([a, c]) => s.addColorStop(a, c)); return s; };
const line = (g, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const spark = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4 - PI / 2, k = i % 2 ? r * .26 : r; g.lineTo(x + cos(a) * k, y + sin(a) * k); } g.fill(); };
const hills = (g, w, h, a, b) => { for (const [y, c, f, o] of [[.7, a, .011, 1], [.8, b, .017, 4]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, h * (y + .035 * sin(x * f + o) + .018 * sin(x * f * 2.3 + o))); g.lineTo(w, h); g.fill(); } };
// The deep night that both blows start from.
const night = (g, q) => { g.globalAlpha = q.fade; g.drawImage(sprite(g, 'night', q.W, q.H, (c, w, h) => { c.fillStyle = down(c, h, [[0, '#0d0b2b'], [.5, '#221c5c'], [.8, '#4a3a94']]); c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) root.Art.disc(c, rnd(i) * w, rnd(i + 90) * h * .7, .5 + rnd(i + 200) * .9, i % 4 ? '#ffffffaa' : '#9fd8ffcc'); hills(c, w, h, '#2b2266', '#1c1645'); }), 0, 0, q.W, q.H); g.globalAlpha = 1; };
// A paper lantern with a small shadow's happy face: a freed light, home at last. k: 0 gold, 1 moon blue, 2 rose.
const lamp = (g, k) => sprite(g, 'lamp' + k, 30, 34, c => {
  c.translate(-21, -19);   const [a, b, e] = [['#ffd84f', '#fff3b8', '#a84f12'], ['#a9dcff', '#f2fbff', '#2b3a8c'], ['#ffb0d6', '#fff0f8', '#8a2b6b']][k];
  const body = r => { c.beginPath(); c.ellipse(36, 36, 11.5 + r, 13 + r, 0, 0, TAU); c.fill(); }; c.fillStyle = root.Art.INK; body(2); c.fillRect(30, 20, 12, 5); c.fillStyle = a; body(0); c.fillStyle = b; c.beginPath(); c.ellipse(36, 38, 7.5, 9, 0, 0, TAU); c.fill(); c.fillStyle = e; c.fillRect(31.5, 21.5, 9, 2.4); c.fillRect(31.5, 48, 9, 2.4);
  c.lineCap = 'round'; for (const x of [31.5, 40.5]) { c.beginPath(); c.arc(x, 36, 2, PI, 0); line(c, root.Art.INK, 1.7); } c.beginPath(); c.arc(36, 38.5, 3, .2, PI - .2); line(c, root.Art.INK, 1.6);
});

// MOONBOW, the bent moon. The courier pulls a string that reaches across the whole sky, and the moon bends to it.
// Let go, one arrow opens the night, and every freed light hangs in its wake like a lantern in a street.
const TILT = -83 * PI / 180, D = [cos(TILT), sin(TILT)], P = [-D[1], D[0]];
function bowAt(q) { const x = q.x + .5 * q.s, y = q.y - 1.7 * q.s, A = (y - q.H * .075) / -D[1]; return { x, y, A, T: .41 * A, L: q.W * .395, w: q.H * .15, at: (d, p) => [x + D[0] * d + P[0] * p, y + D[1] * d + P[1] * p] }; }
const home = q => [q.W * .82, q.H * .37, q.H * .215];
const curve = (c, t) => { const u = 1 - t; return [u * u * c[0] + 2 * u * t * c[2] + t * t * c[4], u * u * c[1] + 2 * u * t * c[3] + t * t * c[5]]; };
function paths(q, b) { const { W, H } = q, a = b.at(b.A * 1.3, 0), f = (x, y, X, Y) => [b.x, b.y, x, y, X, Y]; return [f(a[0], a[1], W * 1.07, H * .2), f(W * .27, -H * .32, -W * .07, H * .3), f(W * .53, -H * .06, W * 1.05, H * .62), f(W * .2, -H * .1, -W * .05, H * .66), f(W * .4, H * .1, W * .6, -H * .3)].slice(0, 1 + q.grade * 2); }
// m: 0 a round moon at (mx, my, r), 1 a drawn bow. pull: 0 to 1, below 0 as it springs past.
function moon(g, q, b, m, pull, mx, my, r, a = 1) {
  const N = 22, L = b.L * (1 - .07 * pull), T = b.T - b.A * .1 * pull, pt = (i, side) => { const k = i / N * 2 - 1, s = sin(k * PI / 2), c = cos(k * PI / 2) * side, thick = b.w * (1 - k * k) ** .75 * .5, flick = max(0, abs(k) - .8) * b.A * .35, B = b.at(T + (b.A - T) * (1 - k * k) + flick + side * thick - b.w * .4, k * L); return [mixn(mx + (P[0] * s + D[0] * c) * r, B[0], m), mixn(my + (P[1] * s + D[1] * c) * r, B[1], m)]; };
  const O = [], I = []; for (let i = 0; i <= N; i++) { O.push(pt(i, 1)); I.push(pt(i, -1)); } const shape = (A, B) => { g.beginPath(); A.forEach(p => g.lineTo(p[0], p[1])); for (let i = N; i >= 0; i--) g.lineTo(B[i][0], B[i][1]); g.closePath(); };
  g.globalAlpha = a; g.lineJoin = 'round'; if (q.grade && m > .5) { g.globalAlpha = a * (m - .5) * 1.3; PRISM.forEach((c, j) => { g.beginPath(); I.forEach((p, i) => { const k = i / N * 2 - 1, e = (j + .8) * q.H * .017 * (1 - k * k); g.lineTo(p[0] - D[0] * e, p[1] - D[1] * e); }); line(g, c, q.H * .015); }); g.globalAlpha = a; }
  shape(O, I); line(g, root.Art.INK, 9); line(g, root.Art.CREAM, 4.5); g.fillStyle = SILVER; g.fill(); shape(O.map((p, i) => [mixn(p[0], I[i][0], .68), mixn(p[1], I[i][1], .68)]), I); g.fillStyle = BLUE; g.fill();
  // The marks on the moon bend with it.
  for (const [i, k, z] of [[7, .32, .15], [12, .55, .2], [15, .26, .1], [9, .7, .08], [17, .5, .09]]) { const o = O[i], n = I[i]; g.beginPath(); g.ellipse(mixn(o[0], n[0], k), mixn(o[1], n[1], k), r * z * mixn(1, .85, m), r * z * mixn(1, .5, m), TILT + PI / 2 + (i - 11) * .06 * m, 0, TAU); g.fillStyle = '#c3d1f6'; g.fill(); }
  g.globalAlpha = 1; return [O[0], O[N]];
}
// An arrow of moonlight, its nock at 0 and its head at len.
function arrow(g, x, y, rot, len, k) {
  g.save(); g.translate(x, y); g.rotate(rot); const { poly, INK, CREAM } = root.Art, h = 30 * k, head = e => [[len + e * 1.8, 0], [len - h - e, h * .62 + e * 1.3], [len - h * .72 - e * .5, 0], [len - h - e, -h * .62 - e * 1.3]];
  g.fillStyle = INK; g.fillRect(-2, -4.2 * k, len - h * .6, 8.4 * k); poly(g, head(4), INK); g.fillStyle = CREAM; g.fillRect(0, -2.1 * k, len - h * .6, 4.2 * k); poly(g, head(0), '#ffffff'); poly(g, [[len, 0], [len - h, h * .62], [len - h * .72, 0]], ICE);
  for (const s of [-1, 1]) { const f = e => [[-4 * k - e, s * (13 * k + e)], [2 * k, 0], [28 * k + e, 0], [19 * k + e, s * (13 * k + e)]]; poly(g, f(2.5), INK); poly(g, f(0), s < 0 ? '#ffd84f' : '#ffb13c'); } g.restore();
}
// A shadow set free, drawn in stars: a ragged round body, shut eyes, a wide smile. a: shown. v: how far the stars have come.
function smile(g, q, x, y, r, v) {
  const { INK } = root.Art, a = ease(part(v, .45, .8)), N = 18, p = i => { const t = i / N * TAU - PI / 2, k = r * (i % 2 ? .66 : .84) * (1 + (q.calm ? 0 : .025 * sin(q.time * 3 + i * 2))); return [x + cos(t) * k, y + sin(t) * k]; };
  g.globalAlpha = a; g.fillStyle = '#2a1f63'; g.beginPath(); for (let i = 0; i <= N; i++) { const [X, Y] = p(i), t = (i - .5) / N * TAU - PI / 2; i ? g.quadraticCurveTo(x + cos(t) * r * .66, y + sin(t) * r * .66, X, Y) : g.moveTo(X, Y); } line(g, '#fff6de', r * .1); g.fill(); line(g, '#7d5cff', r * .03); g.lineCap = 'round';
  for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * .23, y - r * .06, r * .12, PI, 0); line(g, '#fff6de', r * .065); root.Art.disc(g, x + s * r * .4, y + r * .12, r * .065, '#ff8ccc'); } g.beginPath(); g.arc(x, y + r * .1, r * .24, .1, PI - .1); g.closePath(); g.fillStyle = '#ffd84f'; g.fill(); line(g, '#fff6de', r * .05);
  for (let i = 0; i < N; i++) { const e = q.calm ? 1 : out(part(v, i * .015, .5 + i * .015)), [X, Y] = p(i), f = i / N * TAU, S = r * 2.6; g.globalAlpha = part(v, 0, .3); spark(g, mixn(x + cos(f + 1.2) * S * 1.3, X, e), mixn(y + sin(f + 1.2) * S * .8, Y, e), r * (i % 2 ? .1 : .16), i % 2 ? '#ffffff' : '#ffe58a'); } g.globalAlpha = 1;
}
const bow = {
  sky(g, q) {
    const { W, H, u, v, calm } = q, A = root.Art, b = bowAt(q), [hx, hy, hr] = home(q), all = paths(q, b), shot = v > 0;
    // The night rolls back from the arrow's path.
    const fly = i => calm ? 1 : out(part(v, i * .012, .17 + i * .012)), f0 = fly(0), wide = calm ? 1 : ease(part(v, .07, .42)), lit = shot ? calm ? ease(part(v, 0, .5)) : 1 : 0; if (lit < 1 || wide < 1) night(g, q);
    if (lit) {
      const open = sprite(g, 'open', W, H, (c, w, h) => { c.fillStyle = down(c, h, [[0, '#2a2f8f'], [.4, '#5560cf'], [.72, '#8fd6ea'], [.8, '#d8f7ea']]); c.fillRect(0, 0, w, h); const x = w * .36, y = h * .7; for (let i = 0; i < 11; i++) { const t = PI + (i + .2) * PI / 11, R = w; A.poly(c, [[x, y], [x + cos(t) * R, y + sin(t) * R], [x + cos(t + .13) * R, y + sin(t + .13) * R]], '#ffffff14'); } for (let i = 0; i < 46; i++) A.disc(c, rnd(i + 5) * w, rnd(i + 60) * h * .5, .6 + rnd(i + 9), '#ffffffbb'); hills(c, w, h, '#5a62bd', '#363a8c'); });
      g.save(); g.globalAlpha = lit; if (wide < 1) { g.beginPath(); g.moveTo(b.x - wide * W * .6, H); for (let i = 0; i <= 16; i++) { const p = curve(all[0], f0 * i / 16), k = 1 + wide * 2.2; g.lineTo(b.x + (p[0] - b.x) * k - wide * W * .6 * (1 - i / 16), b.y + (p[1] - b.y) * k); } line(g, '#ffffff', 5 * (1 - wide)); g.lineTo(mixn(b.x, curve(all[0], f0)[0], .4) + wide * W * 1.6, H); g.clip(); } g.drawImage(open, 0, 0, W, H); g.restore();
    }
    // The moon: up, bent, let go, and home on the far side of the sky.
    const up = calm ? 1 : out(part(u, .02, .42)), bend = calm ? 1 : ease(part(u, .34, .62)), pull = ease(part(u, .5, .97)), mid = b.at(b.A * .56, 0), go = calm ? part(v, .1, .5) : ease(part(v, .1, .36)), r = H * .23;
    // The wakes, behind the moon as soon as it is on its way.
    const show = calm ? ease(part(v, .15, .6)) : 1, wakes = () => { g.lineCap = 'round'; all.forEach((c, i) => { const f = fly(i); if (!f) return; g.globalAlpha = show * (i > 2 ? 1 - part(v, .2, .5) : 1); const fat = 1 - ease(part(v, .1, .5)); g.beginPath(); for (let j = 0; j <= 18; j++) g.lineTo(...curve(c, f * j / 18)); line(g, '#ffffff55', 2 + 16 * fat); line(g, '#ffffff', 1.6 + 5 * fat); }); g.globalAlpha = 1; };
    if (shot && (calm || go > .4)) wakes();
    if (shot && calm) { const a = 1 - ease(part(v, 0, .3)); moon(g, q, b, 1, 1, mid[0], mid[1], r, a); g.globalAlpha = a; if (a) arrow(g, b.x, b.y, TILT, b.A * .93, H / 290 * 1.25); g.globalAlpha = 1; A.halo(g, hx, hy, hr * 2.4, SILVER, .7 * go); moon(g, q, b, 0, 0, hx, hy, hr, go); }
    else {
      const wob = shot ? -.9 * Math.exp(-v * 26) * cos(v * 95) : pull, X = mixn(mid[0], hx, go), Y = mixn(mid[1] + H * .8 * (1 - up), hy, go), a = calm ? ease(part(u, 0, .4)) : 1; A.halo(g, X, Y, H * (.62 - .1 * go), '#b9d4ff', a * q.fade * .75);
      // The string runs to the courier's own hand.
      const shiver = !calm && pull > .97 ? sin(q.t * 70) * 1.1 : 0, tips = moon(g, q, b, shot ? 1 - go : bend, wob, X, Y, mixn(r, hr, go), a * q.fade), k = part(u, .5, .62) * (1 - part(v, .06, .14)), d = shot ? b.T + b.A * .16 * Math.exp(-v * 24) * sin(v * 120) : (b.T - b.A * .02) * (1 - pull), N = b.at(d, shiver);
      if (k) { g.globalAlpha = k * a; g.lineJoin = 'round'; for (const [c, w] of [['#7fc6ff66', 8], ['#ffffff', 2.4]]) { g.beginPath(); g.moveTo(...tips[0]); g.lineTo(...N); g.lineTo(...tips[1]); line(g, c, w); } g.globalAlpha = 1; }
      if (!shot) { if (k) { g.globalAlpha = k * a; arrow(g, N[0], N[1], TILT, b.A * .93, H / 290 * 1.25); g.globalAlpha = 1; } }
      // The freed lights come up from the road and run down the string.
      const L = min(max(q.n, 4), q.lite ? 12 : 26); if (!shot && u > .3) for (let i = 0; i < L; i++) { const c = calm ? 1 : ease(part(u, .3 + i * .009, .58 + i * .009)); if (!c) continue; const t = tips[i % 2], f = ((i >> 1) + .7) / (L / 2 + .7), e = mixn(1 - f, (1 - f) * .62, pull), x = mixn(N[0], t[0], e), y = mixn(N[1], t[1], e), sx = W * rnd(i + 40), z = H * (.022 + .012 * rnd(i)); A.halo(g, mixn(sx, x, c), mixn(H * .8, y, c), z * 3, A.LIGHT, a * .9 * min(1, c * 3)); A.disc(g, mixn(sx, x, c), mixn(H * .8, y, c), z * .62, '#fffbe0'); }
    }
    if (!shot) return; if (!calm && go <= .4) wakes();
    // The way the arrow comes home: a ring of silver round the moon.
    const ring = q.grade ? calm ? ease(part(v, .3, .7)) : ease(part(v, .3, .58)) : 0; if (ring) { g.lineCap = 'round'; for (let j = 0; j < q.grade; j++) { const R = hr * (1.22 + j * .2), s = j ? 1 : -1, a0 = PI * (j ? 0 : .75), a1 = a0 + s * TAU * (calm ? 1 : ring); g.globalAlpha = calm ? ring : 1; g.beginPath(); g.arc(hx, hy, R, a0, a1, s < 0); line(g, A.INK, 6 - j); line(g, j ? '#ffd84f' : '#ffffff', 3 - j); if (!calm && ring < 1) arrow(g, hx + cos(a1) * R, hy + sin(a1) * R, a1 + s * PI / 2, H * .16, .6); } g.globalAlpha = 1; }
    if (q.grade > 1) smile(g, q, hx, hy, hr, part(v, .38, .8));
    // The lanterns that hang from the wakes, each with room to swing.
    const cap = q.lite ? 12 : [18, 26, 32][q.grade], n = min(max(q.n, 6), cap), rows = min(3, all.length); const hung = []; for (let i = 0; hung.length < n && i < 90; i++) {
      const c = all[i % rows], t = .2 + .74 * ((i * .381966 + .1) % 1), [x, y] = curve(c, t), z = H * (.115 + .05 * rnd(i + 3)), drop = H * (.045 + .15 * rnd(i + 11)); if (x < z * .3 || x > W - z * .3 || y + drop > H * .6 || q.boss && x > W * .34 && x < W * .6 || Math.hypot(x - hx, y + drop - hy) < hr * (q.grade ? 1.62 : 1.2) || hung.some(o => Math.hypot(o[0] - x, o[1] - y - drop) < z * .98)) continue; hung.push([x, y + drop]);
      const w = calm ? ease(part(v, .2 + t * .2, .6 + t * .2)) : back(part(v, .1 + t * .13 + rnd(i) * .05, .28 + t * .13 + rnd(i) * .05)); if (w <= 0) continue; const sw = calm ? 0 : sin(q.time * 1.9 + i) * .1 + sin(v * 40 + i) * .5 * Math.exp(-v * 6), X = x + sin(sw) * drop, Y = y + cos(sw) * drop * (calm ? 1 : w); g.globalAlpha = min(1, w); g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); line(g, '#fff6de', 1.1); const k = z * (calm ? 1 : max(.1, w)), c3 = i % 5 === 3 ? 1 : i % 7 === 5 ? 2 : 0; A.halo(g, X, Y + k * .3, k * 1.1, ['#ffd84f', '#a9dcff', '#ffb0d6'][c3], .75); g.translate(X, Y); g.rotate(-sw * .8); g.drawImage(lamp(g, c3), -k * .42, -k * .19, k * .84, k * .95); g.rotate(sw * .8); g.translate(-X, -Y);
    }
    // Any light without a lantern is a bead on the thread itself.
    for (let i = hung.length; i < n; i++) { const t = .16 + .8 * ((i * .618 + .3) % 1), [x, y] = curve(all[i % rows], t); if (Math.hypot(x - hx, y - hy) < hr * 1.6) continue; g.globalAlpha = calm ? ease(part(v, .3, .7)) : part(v, .08 + t * .15, .14 + t * .15); A.halo(g, x, y, H * .05, A.LIGHT, .9); A.disc(g, x, y, H * .011, '#fffbe0'); } g.globalAlpha = 1;
    if (!calm) for (let i = all.length - 1; i >= 0; i--) { const f = fly(i); if (f >= 1 || !f) continue; const [x, y] = curve(all[i], f), [X, Y] = curve(all[i], min(1, f + .02)), k = i ? .8 : 1.9, len = H * (i ? .34 : .62); arrow(g, x, y, Math.atan2(Y - y, X - x), len, H / 290 * k); }
  },
  front(g, q) {
    const { u, v, s } = q, A = root.Art, b = bowAt(q), a = (q.calm ? 1 : part(u, .04, .16)) * q.fade * (1 - part(v, .3, .45)); if (a > 0 && root.Arms.weapon) { g.save(); g.globalAlpha = a; g.translate(b.x + .25 * s, b.y - .2 * s); g.rotate(TILT * ease(part(u, .05, .3))); const k = s * 1.1; g.scale(k, k); root.Arms.weapon(g, 1, q.time, v ? 0 : ease(part(u, .5, .97)) + .001); g.restore(); }
    if (!v || q.calm) return; const e = out(part(v, 0, .2)); if (e < 1) { A.halo(g, b.x, b.y, q.H * (.2 + .5 * e), '#dff4ff', (1 - e) * .9); g.globalAlpha = 1 - e; g.beginPath(); g.arc(b.x, b.y, q.H * .34 * e, 0, TAU); line(g, '#ffffff', 5 * (1 - e)); }
    // A little silver dust, falling.
    for (let i = 0; i < (q.lite ? 6 : 14); i++) { const w = (rnd(i + 70) + v * .9) % 1; g.globalAlpha = sin(w * PI) * part(v, .1, .25) * (1 - part(v, .75, 1)) * .9; spark(g, q.W * rnd(i + 30) + sin(q.time + i) * 6, q.H * (.1 + w * .75), 2.5 + 3 * rnd(i), i % 3 ? '#ffffff' : '#ffe58a'); } g.globalAlpha = 1;
  } };
// MOONGLASS, a thousand mirrors. The last light leaps from the courier's mirror to pane after pane, the panes fold into one,
// and then the whole sky opens like a fan into a turning kaleidoscope, with a courier running in every wedge. Nothing breaks.
const N = 10, WAY = [[.61, .16], [.1, .32], [.88, .45], [.42, .15], [.94, .15], [.25, .16]];
// The courier running, eight pictures, for the mirrors.
const runner = (g, q, phase) => { const k = ((Math.floor(phase * 8 / TAU) % 8) + 8) % 8; return sprite(g, 'run' + k + q.cols, 60, 60, c => root.Art.courier((c.translate(33, 53), c.scale(12, 12), c), { x: 0, y: 0, phase: k * TAU / 8, time: 0, cols: q.cols })); };
const hold = q => [q.x + .3 * q.s, q.y - 4.6 * q.s];
const glass = {
  sky(g, q) {
    const { W, H, u, v, calm, grade } = q, A = root.Art, { INK, CREAM } = A, cx = W * .53, cy = H * .39, M = hold(q); if (calm || v < .2) night(g, q); g.lineJoin = g.lineCap = 'round';
    if (!v || calm && v < .3) {
      const a = calm ? 1 - part(v, 0, .3) : 1, fold = calm ? 0 : part(u, .84, 1) ** 3, far = calm ? 6 : part(u, .2, .82) * 6, spots = WAY.map(([x, y], i) => { const w = calm ? 0 : sin(q.time * 1.7 + i * 2) * H * .012; return [mixn(W * x, cx, fold), mixn(H * y + w, cy, fold)]; }), at = [M, ...spots];
      g.globalAlpha = a * (calm ? ease(part(u, .25, .8)) : 1); if (far) for (const [c, w] of grade > 1 ? [['#ff9fd066', 13], ['#8ff0d088', 8], ['#ffffff', 3]] : [['#8fd0ff55', 11], ['#ffffff', 3]]) { g.beginPath(); g.moveTo(...M); for (let i = 1; i <= Math.ceil(far); i++) { const k = min(1, far - i + 1); g.lineTo(mixn(at[i - 1][0], at[i][0], k), mixn(at[i - 1][1], at[i][1], k)); } line(g, c, w); }
      spots.forEach(([x, y], i) => { const come = calm ? ease(part(u, 0, .4)) : back(part(u, .04 + i * .03, .26 + i * .03)), hot = calm ? 1 : part(far, i + .9, i + 1.25), r = H * (.1 + .02 * (i % 3)) * (1 + (calm ? 0 : .22 * sin(hot * PI))) * (calm ? 1 : max(0, come)); if (r < 1) return; g.globalAlpha = a * min(1, come); if (hot) A.halo(g, x, y, r * 2.6, grade > 1 ? PRISM[i % 5] : ICE, hot * .8);
        g.save(); g.translate(x, y); g.rotate((i % 2 ? .22 : -.2) * (1 - fold) + (calm ? 0 : sin(q.time + i) * .07)); const p = [[0, -1.25], [.72, -.72], [.72, .72], [0, 1.25], [-.72, .72], [-.72, -.72]].map(o => [o[0] * r, o[1] * r]); g.beginPath(); p.forEach(o => g.lineTo(...o)); g.closePath(); line(g, INK, 8); line(g, CREAM, 4.5); g.fillStyle = hot > .5 ? '#cfe6ff' : '#3a3690'; g.fill(); A.poly(g, [p[5], p[0], [p[3][0] - r * .3, p[3][1] - r * .26], p[4]], hot > .5 ? '#ffffff88' : '#ffffff18'); if (hot) { g.globalAlpha *= hot; g.scale(i % 2 ? -1 : 1, 1); g.drawImage(runner(g, q, calm ? 0 : q.time * 9 + i), -r * .85, -r * .95, r * 1.8, r * 1.8); } g.restore(); });
      g.globalAlpha = 1; if (!v) { if (fold) A.halo(g, cx, cy, H * .5 * fold, '#ffffff', fold); return; }
    }
    // x: how far round, in wedges, 0 to N. Every star below is one shape, so a whole sky of mirrors stays cheap.
    const open = calm ? 1 : back(part(v, 0, .17)), grow = i => calm ? 1 : max(0, back(part(v, i * .018, .15 + i * .018))), a = calm ? ease(part(v, .05, .5)) : 1, turn = calm ? 0 : .75 * out(part(v, 0, 1)) + (q.t - q.hit) * .06, sway = (i, k) => calm ? 0 : sin(q.time * .8 + i * 1.7) * k;
    const pt = (x, r, way = 1) => { const t = -PI / 2 + (x - N / 2) * TAU / N * open + turn * way; return [cx + cos(t) * r * H, cy + sin(t) * r * H, t]; };
    const star = (r1, r2, way, c, w, n = 1) => { g.beginPath(); for (let i = 0; i <= N * 2 * n; i++) { const p = pt(i / 2 / n, i % 2 ? r1 : r2, way); g.lineTo(p[0], p[1]); } if (open < 1) g.lineTo(cx, cy); g.closePath(); if (w) { line(g, INK, w + 4); line(g, CREAM, w); } g.fillStyle = c; g.fill(); };
    const petals = (off, r1, r2, r3, wide, cols) => cols.forEach((c, k) => { g.beginPath(); for (let i = k; i < N; i += cols.length) { const x = i + off; const [a, b, c, d] = [[x, r1], [x + wide * 1.8, r2], [x, r3], [x - wide * 1.8, r2]].map(o => pt(...o)); g.moveTo(a[0], a[1]); g.quadraticCurveTo(b[0], b[1], c[0], c[1]); g.quadraticCurveTo(d[0], d[1], a[0], a[1]); } g.fillStyle = c; g.fill(); line(g, CREAM, 1.5); });
    const other = grade ? -1 : 1, pr = grade > 1, R = 2.1 * ease(calm ? 1 : part(v, 0, .17)), big = grow(2); g.globalAlpha = a;
    for (const k of [0, 1]) { g.beginPath(); for (let i = k; i < N; i += 2) { const p = pt(i, R), o = pt(i + 1, R); g.moveTo(cx, cy); g.lineTo(p[0], p[1]); g.lineTo(o[0], o[1]); g.closePath(); } g.fillStyle = k ? pr ? '#5a3fae' : '#34389c' : pr ? '#2f3aa6' : '#262879'; g.fill(); line(g, '#fff6de66', 1.5); }
    // The light still running up from the courier's hand.
    const beam = calm ? 0 : 1 - ease(part(v, .1, .5)); if (beam) { g.globalAlpha = beam * .55; const dx = cy - M[1], dy = M[0] - cx, l = Math.hypot(dx, dy) || 1, z = H * .1 / l; A.poly(g, [M, [cx + dx * z, cy + dy * z], [cx - dx * z, cy - dy * z]], '#ffffff'); } g.globalAlpha = a;
    petals(0, .75 * big, (1.1 + sway(1, .06)) * big, 1.7 * big, .26, pr ? ['#ff8fc8', '#ffb13c'] : ['#5f7be0', '#7fa6f2']); petals(.5, .8 * big, (1 + sway(2, .05)) * big, 1.35 * big, .15, pr ? ['#5fe0d0'] : ['#bcd6ff']);
    star((.86 + sway(3, .03)) * big, (.7 - sway(3, .03)) * big, other, pr ? '#7a5cf0' : '#4650c4', 3);
    const lights = min(max(q.n, 6), q.lite ? 8 : 30), lit = (x, r, i, way, z) => { if (i >= lights) return; const [X, Y] = pt(x, r, way); if (X < -20 || X > W + 20 || Y < -20 || Y > H * .8) return; const k = z * H * min(1, max(0, grow(8))); if (k < 3) return; A.halo(g, X, Y + k * .1, k * 1.6, i % 4 === 3 ? '#a9dcff' : '#ffd84f', .75); g.drawImage(lamp(g, i % 4 === 3 ? 1 : i % 5 === 4 ? 2 : 0), X - k * .5, Y - k * .57, k, k * 1.13); };
    // One ring of round windows: a courier in each, every other one a reflection.
    const windows = (r, z, way, e, face, from) => { for (let i = 0; i < N; i++) { const [X, Y, t] = pt(i + .5, r * e, way), k = z * H * e; if (k < 2 || X < -k || X > W + k || Y < -k || Y > H * .66 + k) continue; const lampy = face && i % 2; if (!q.lite) A.disc(g, X, Y, k + 4, INK); A.disc(g, X, Y, k + 2.4, CREAM); A.disc(g, X, Y, k, pr ? ['#ffe08a', '#a9f2dc', '#ffc2e2', '#bfe6ff', '#d3c4ff'][i % 5] : i % 2 ? '#a9c6fb' : '#dcebff'); if (lampy) { lit(i + .5, r * e, 0, way, z * 1.35); continue; } g.save(); g.translate(X, Y); g.rotate(sin(t + PI / 2) * .35); g.scale(i % 2 ? -1 : 1, 1); g.drawImage(runner(g, q, calm ? 1 : q.time * 10 + i * .4), -k * 1.02, -k * 1.08, k * 2, k * 2); g.restore(); } };
    if (!q.lite || grade) windows(.63, .115, other, grow(3), 1);
    star((.5 + sway(4, .02)) * grow(3), .42 * grow(3), 1, pr ? '#ff9fd0' : '#8fb4f8', 2.5); star(.46 * grow(4), (.36 + sway(5, .02)) * grow(4), 1, pr ? '#3f2f9e' : '#2b2f8c', 0, 2);
    windows(.315, .078, 1, grow(4)); star(.215 * grow(5), (.15 + sway(6, .015)) * grow(5), other, pr ? '#ffd84f' : '#bcd6ff', 2);
    for (let i = 0; i < N; i++) { lit(i, .5 * grow(5), i, 1, .085); lit(i + .5, .92 * grow(5), i + N, 1, .12); lit(i, 1.24 * grow(6), i + 2 * N, 1, .13); }
    // The moon in the middle, very pleased.
    const m = H * .115 * grow(0); if (m > 2) { A.halo(g, cx, cy, m * 2.6, '#ffffff', .6); A.disc(g, cx, cy, m + 4, INK); A.disc(g, cx, cy, m + 2, CREAM); A.disc(g, cx, cy, m, SILVER); A.disc(g, cx - m * .5, cy + m * .55, m * .16, '#c3d1f6'); A.disc(g, cx + m * .5, cy - m * .55, m * .2, '#c3d1f6'); for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * m * .36, cy - m * .05, m * .17, PI, 0); line(g, INK, m * .1); A.disc(g, cx + s * m * .6, cy + m * .22, m * .11, '#ffb0d6'); } g.beginPath(); g.arc(cx, cy + m * .15, m * .3, .15, PI - .15); line(g, INK, m * .1); }
    g.globalAlpha = 1;
  },
  front(g, q) {
    const { u, v, s, calm } = q, A = root.Art, up = calm ? 1 : back(part(u, .02, .2)), a = min(1, max(0, up)) * q.fade * (1 - part(v, .5, .7)), [x, y] = hold(q);
    if (a > 0 && root.Arms.weapon) { A.halo(g, x, y, s * (3 + (calm ? 1 : 2 * part(u, .1, .25))), '#dff0ff', a * .8); g.save(); g.globalAlpha = a; g.translate(x, y + (1 - up) * 2 * s); g.scale(s * 1.15, s * 1.15); root.Arms.weapon(g, 4, calm ? 0 : q.time, 0); g.restore(); }
    if (!v || calm) return; const e = out(part(v, 0, .16)); if (e < 1) { g.globalAlpha = (1 - e) * .9; g.beginPath(); g.arc(q.W * .53, q.H * .39, q.W * .6 * e, 0, TAU); line(g, '#ffffff', 9 * (1 - e)); }
  } };
F.LOOK[1] = bow; F.LOOK[4] = glass;
})(typeof window === 'undefined' ? globalThis : window);
