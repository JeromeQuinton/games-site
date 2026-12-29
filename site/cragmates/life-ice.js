// The Frozen Summit in the Whiteout and in the Long Night. Whiteout: a marked path over the ridge to a mountain hut, and one more pennant goes up after every wave. Long Night: a winter camp with a small herd, and one more snow house lights up after every wave.
(function (root) {
const V = root.Life, { mix } = root.Carved, { ease, dice, TAU, ridge } = V;
const bump = (X, at, w) => Math.exp(-(((X - at) / w) ** 2));

// ---------- Whiteout ----------
const slope = X => -5 - 13 * bump(X, 330, 70) - 8 * bump(X, 60, 60) - 1.2 * Math.sin(X * .05), crest = X => -14 - 9 * bump(X, 120, 40) - 13 * bump(X, 372, 46) - 8 * bump(X, 10, 30) - 3 * Math.abs(Math.sin(X * .06)) - 2 * Math.abs(Math.sin(X * .15));
const POLES = [12, 48, 84, 118, 152, 186, 214, 254, 284, 306], LODGE = 334, ROPE = [[50, -21], [330, -28]];
const white = L => ({ crest: mix(L.p.dim, L.p.sky[2], .5), cap: mix(L.p.lit, L.p.mid, .35), snow: mix(L.p.mid, L.p.dim, .32), wall: mix(L.p.cliff, L.p.deep, .2), ink: mix(L.p.dim, L.p.deep, .5), flag: mix('#c8607a', L.p.dim, .42), flag2: mix('#3f9c9a', L.p.dim, .3) });
const cable = u => [ROPE[0][0] + (ROPE[1][0] - ROPE[0][0]) * u, ROPE[0][1] + (ROPE[1][1] - ROPE[0][1]) * u + 26 * u * (1 - u)];
function lodge(c, x, y, w, k, lamp) { const h = w * .42; c.fillStyle = k.wall; c.fillRect(x - w / 2, y - h, w, h + 2); c.fillStyle = k.cap; c.beginPath(); c.moveTo(x - w * .66, y - h + .6); c.lineTo(x - w * .1, y - h - w * .46); c.lineTo(x + w * .66, y - h + .6); c.fill(); c.fillStyle = lamp || k.ink; c.fillRect(x - w * .28, y - h * .78, w * .16, w * .18); c.fillRect(x + w * .12, y - h * .78, w * .16, w * .18); }
function pennant(c, L, x, y, h, l, k, i) { const f = Math.sin(L.t * 5 + i * 1.7) * L.on, g = (V.shiver(L, x, 1) + f * .5) * 1.2; c.fillStyle = i % 2 ? k.flag2 : k.flag; c.beginPath(); c.moveTo(x, y - h); c.quadraticCurveTo(x + l * .5, y - h + g, x + l, y - h + 1.8 - g); c.quadraticCurveTo(x + l * .5, y - h + 2.6 + g, x, y - h + 3.6); c.fill(); }
// Snow that slides off the crest under a slam and hangs in the air.
function slide(c, L, k) { const s = L.startle; if (s > 3.4) return; const was = c.globalAlpha; c.fillStyle = k.cap; for (let i = 0; i < 12; i++) { const v = (s - dice(i + 5) * .5) / 2.8; if (v <= 0 || v >= 1) continue; const X = L.from + (dice(i) - .5) * 150, y = crest(X) + v * 12; c.globalAlpha = was * .55 * Math.min(1, v * 6) * (1 - v); c.beginPath(); c.arc(X + (dice(i + 9) - .5) * 16 * v, y, 2 + v * 5, 0, TAU); c.fill(); } c.globalAlpha = was; }
V.LANDS[4] = {
  far(c, L) {
    const k = white(L), n = Math.round(L.lit * POLES.length); ridge(c, X => crest(X) - 1.4, k.cap); ridge(c, crest, k.crest); ridge(c, X => slope(X) - 1, k.cap); ridge(c, slope, k.snow);
    c.strokeStyle = k.ink + '90'; c.lineWidth = .5; c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(...cable(i / 20)); c.stroke(); c.lineWidth = 1; c.beginPath(); for (const [x, y] of ROPE) { c.moveTo(x, y - .5); c.lineTo(x, slope(x) + 1); } for (const x of POLES) { c.moveTo(x, slope(x) + 1); c.lineTo(x, slope(x) - 9); } c.stroke();
    lodge(c, LODGE + 8, slope(LODGE + 8) + 1, 15, k, n > 8 && L.p.glow); lodge(c, 32, slope(32) + 1, 9, k, n > 4 && L.p.glow);
  },
  stir(c, L) { const k = white(L), n = Math.round(L.lit * POLES.length); POLES.forEach((x, i) => { if (i < n) pennant(c, L, x, slope(x), 9, 6.5, k, i); }); },
  fly(c, L) {
    const k = white(L), was = c.globalAlpha, v = L.t / 26 % 2, u = v < 1 ? v : 2 - v, e = ease(u), [x, y] = cable(e), a = Math.sin(L.t * 1.6) * .05 + V.shiver(L, x, .14);
    // the cable car, over and back
    c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = c.fillStyle = k.wall; c.lineWidth = .6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 2.6); c.stroke(); c.fillRect(-3, 2.4, 6, 4.2); c.fillStyle = k.cap; c.fillRect(-3.4, 2, 6.8, .9); c.fillRect(-2.2, 3.6, 4.4, 1.2); c.restore();
    slide(c, L, k); c.strokeStyle = k.ink; c.lineWidth = 1; c.lineCap = 'round'; V.flock(c, L, { n: 5, y: -36, z: 2.8, r: 18, beat: 8, seed: 1 }); V.folk(c, L, [18, 44, 70, 268, 296, 318, 360].map(X => [X, slope(X)]), k.ink);
    // skiers down both slopes for a tower saved, each leaving a line in the snow
    if (L.won < 60) for (let i = 0; i < 6; i++) { const q = ease((L.won - .3 - i * .55) / 4.2); if (!q) continue; const [A, B] = i % 2 ? [66, 176] : [318, 206], at = w => { const X = A + (B - A) * w; return [X, slope(X) + 1.2 + Math.sin(w * 16 + i) * 1.5 * (1 - w) + i * .4]; }; c.strokeStyle = k.cap; c.lineWidth = .7; c.beginPath(); for (let j = 0; j <= 12; j++) c.lineTo(...at(q * j / 12)); c.stroke(); const [X, Y] = at(q), d = Math.sign(B - A) * (1 - q); c.fillStyle = c.strokeStyle = k.ink; c.beginPath(); c.moveTo(X - 1, Y); c.lineTo(X + 1, Y); c.lineTo(X + 1 + d, Y - 4); c.lineTo(X - .6 + d, Y - 4); c.fill(); c.beginPath(); c.arc(X + .3 + d, Y - 5, 1.1, 0, TAU); c.fill(); c.beginPath(); c.moveTo(X - 2.4, Y + .2); c.lineTo(X + 2.4, Y + .2); c.stroke(); } c.globalAlpha = was;
  },
  pane(c, L, o) { const k = white(L), d = o.n % 2 ? 1 : -1; V.vale(c, o, k.crest, k.snow); if (o.n % 3 !== 1) lodge(c, d * 7, -11, 10, k, o.n < L.lit * 8 && L.p.glow); if (o.n < Math.round(L.lit * 10)) { c.strokeStyle = k.ink; c.lineWidth = 1; c.beginPath(); c.moveTo(-d * 9, -9); c.lineTo(-d * 9, -21); c.stroke(); } },
  peek(c, L, o) { if (o.n < Math.round(L.lit * 10)) pennant(c, { ...L, from: L.from - o.x }, o.n % 2 ? -9 : 9, -9, 12, 7, white(L), o.n); }
};

// ---------- The Long Night ----------
const plain = X => -6 - 4.5 * bump(X, 200, 46) - 4 * Math.sin(X * .013 + 1.2) - 1.2 * Math.sin(X * .045), range = X => -13 - 10 * Math.abs(Math.sin(X * .019 + .6)) ** 1.6 - 4 * Math.abs(Math.sin(X * .051 + 1));
const DOMES = [[36, 11], [58, 9], [84, 12], [112, 9], [284, 11], [306, 9], [334, 12], [360, 9], [386, 11], [10, 9]], TURN = [2, 6, 0, 4, 8, 1, 7, 3, 5, 9], FIRS = [[128, 12], [138, 9], [262, 10], [270, 13], [322, 9], [72, 9]], HERD = [[166, 1], [180, -1], [196, 1], [214, 1], [232, -1]], FIRE = 200;
const polar = L => ({ range: mix(L.p.dim, L.p.sky[2], .3), cap: mix(L.p.mid, L.p.lit, .25), snow: mix(L.p.dim, L.p.mid, .5), dome: mix(L.p.mid, L.p.lit, .45), tree: mix(L.p.tree, L.p.dim, .3), ink: mix(L.p.dim, L.p.deep, .5) });
function dome(c, x, y, w, k, lamp) { const r = w * .5; if (lamp && w > 8) { c.fillStyle = lamp + '18'; for (const q of [1.45, 1.22]) { c.beginPath(); c.arc(x, y - r * .3, r * q, 0, TAU); c.fill(); } } c.fillStyle = lamp ? mix(k.dome, lamp, .16) : k.dome; c.beginPath(); c.ellipse(x, y + 1, r, r * .95, 0, Math.PI, 0); c.fill(); c.strokeStyle = k.ink + '38'; c.lineWidth = .5; c.beginPath(); c.moveTo(x - r * .86, y - r * .4); c.lineTo(x + r * .86, y - r * .4); c.moveTo(x - r * .1, y - r * .4); c.lineTo(x - r * .1, y - r * .9); c.stroke(); c.fillStyle = lamp || k.ink; c.beginPath(); c.ellipse(x + r * .3, y + 1, r * .24, r * .5, 0, Math.PI, 0); c.fill(); }
function fir(c, x, y, h, a) { const at = (d, u) => [x + d * h + a * u * u * h, y + 1 - u * h]; c.moveTo(...at(0, 1)); for (const [d, u] of [[.13, .62], [.07, .62], [.21, .34], [.1, .34], [.28, .06], [-.28, .06], [-.1, .34], [-.21, .34], [-.07, .62], [-.13, .62]]) c.lineTo(...at(d, u)); c.closePath(); }
// One of the herd: grazing, looking up when a slam lands, and trotting off a little way before it settles.
function deer(c, x, y, d, step, up) { c.beginPath(); c.ellipse(x, y - 4.2, 2.9, 1.3, 0, 0, TAU); c.fill(); c.lineWidth = .7; c.beginPath(); for (const [q, s] of [[-2.1, 0], [-1.5, 2], [1.5, 1], [2.1, 3]]) { c.moveTo(x + q, y - 3.6); c.lineTo(x + q + Math.sin(step + s * 1.6) * 1.1, y); } const hx = x + d * (4.2 - up * .3), hy = y - 3.2 - up * 4; c.moveTo(x + d * 2.2, y - 4.6); c.lineTo(hx, hy); c.stroke(); c.beginPath(); c.ellipse(hx + d * .7, hy + .2, 1.2, .7, d * .5, 0, TAU); c.fill(); c.lineWidth = .5; c.beginPath(); c.moveTo(hx, hy - .4); c.quadraticCurveTo(hx - d * 1.8, hy - 1.6, hx - d * .8, hy - 3.6); c.moveTo(hx - d * 1.1, hy - 1.8); c.lineTo(hx - d * 2.3, hy - 2.7); c.stroke(); }
V.LANDS[5] = {
  far(c, L) { const k = polar(L), n = Math.round(L.lit * DOMES.length); ridge(c, X => range(X) - 1.2, k.cap); ridge(c, range, k.range); ridge(c, X => plain(X) - .9, k.cap); ridge(c, plain, k.snow); DOMES.forEach(([x, w], i) => dome(c, x, plain(x) + .5, w, k, TURN.indexOf(i) < n && L.p.glow)); },
  stir(c, L) {
    const k = polar(L); c.fillStyle = k.tree; c.beginPath(); for (const [x, h] of FIRS) fir(c, x, plain(x), h, Math.sin(L.t * .9 + x) * .035 * L.on + V.shiver(L, x, .12)); c.fill(); c.fillStyle = c.strokeStyle = k.ink; c.lineCap = 'round';
    const s = L.startle, run = s < 9 ? ease(s / 1.6) * (1 - ease((s - 4) / 5)) * L.on : 0, away = Math.sign(FIRE - L.from) || 1; HERD.forEach(([X, d], i) => { const walk = Math.sin(L.t * .16 + i * 2) * 6 * L.on, x = X + walk + run * away * (20 + i % 3 * 6), moving = s < 1.6 || s > 4 && s < 9, way = run > .02 ? (s < 3 ? away : -away) : d; deer(c, x, plain(x) + 2.5 + i % 2, way, moving ? s * 14 * L.on : walk * 1.6, Math.max(run, L.on * ease((Math.sin(L.t * .37 + i * 1.9) - .3) * 2))); });
  },
  fly(c, L) {
    const k = polar(L), was = c.globalAlpha; for (const [x, w, s] of [[84, 12, .1], [334, 12, .5]]) V.smoke(c, L, x, plain(x) - w * .5, 20, k.cap, .15, s, .4);
    // geese go over in a line now and then
    const v = L.t % 34 / 17; if (v < 1) { c.strokeStyle = k.cap; c.lineWidth = 1; c.lineCap = 'round'; c.beginPath(); for (let i = -3; i < 4; i++) V.bird(c, 450 - v * 520 + Math.abs(i) * 7, -33 - Math.sin(v * 3) * 5 + i * 2.2, 2.7, Math.sin(L.t * 7 + i)); c.stroke(); }
    V.folk(c, L, [48, 71, 98, 295, 320, 348, 373].map(X => [X, plain(X)]), k.ink, L.p.glow);
    // sparks go up from the camp for a tower saved
    if (L.won < 12) { c.fillStyle = L.p.glow; for (let i = 0; i < 26; i++) { const q = (L.won - dice(i) * 6) / 3.6; if (q <= 0 || q >= 1) continue; const X = i % 2 ? 100 : 296; c.globalAlpha = was * Math.min(1, q * 8) * (1 - q); c.fillRect(X + (dice(i + 9) - .5) * 34 * q + Math.sin(q * 9 + i) * 2, plain(X) - 2 - q * (26 + dice(i + 4) * 22), 1.3, 1.3); } c.globalAlpha = was; }
  },
  pane(c, L, o) { const k = polar(L); V.vale(c, o, k.range, k.snow); if (o.n % 3 !== 1) dome(c, o.n % 2 ? -7 : 7, -10.5, 8, k, o.n < L.lit * 9 && L.p.glow); },
  peek(c, L, o) { const x = o.n % 2 ? 11 : -11; c.fillStyle = polar(L).tree; c.beginPath(); fir(c, x, -9, 14 + o.n % 3 * 2, Math.sin(L.t * .9 + o.x) * .035 * L.on + V.shiver({ ...L, from: L.from - o.x }, x, .12)); c.fill(); }
};
})(globalThis);
