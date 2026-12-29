// The Frozen Summit in the Morning: a hamlet under the peaks, either side of the pass where the sun goes down. A chimney starts to smoke after every wave, and from the middle of the run the windows come on.
(function (root) {
const V = root.Life, { mix } = root.Carved, { ease, dice, TAU, ridge } = V;
const bump = (X, at, w) => Math.exp(-(((X - at) / w) ** 2)), hill = X => -7 - 5 * bump(X, 62, 62) - 10 * bump(X, 318, 72) - 3 * bump(X, 420, 40) - .5 * Math.sin(X * .09);
const PEAKS = [[-124, -12], [-92, -23], [-60, -14], [-34, -27], [-8, -15], [22, -29], [50, -19], [66, -24], [104, -11], [122, -15], [150, -7], [184, -6], [204, -11], [212, -10], [229, -20], [243, -14], [262, -25], [280, -20], [304, -31], [340, -18], [364, -26], [392, -16], [424, -28], [460, -14], [492, -24], [524, -12]];
const HOMES = [[14, 9], [30, 7], [76, 9], [106, 8], [142, 7], [242, 8], [286, 9], [302, 7], [354, 9], [380, 8]], FIRST = [2, 6, 0, 8, 3, 5, 9, 1, 7, 4], DUSK = [6, 0, 3, 8, 2, 7, 5, 1, 9, 4], CHURCH = 91;
const PINES = [[2, 12], [42, 13], [49, 10], [64, 11], [172, 9], [217, 9], [226, 12], [256, 10], [271, 13], [317, 12], [324, 9], [368, 12], [394, 13]];
const LINE = [106, 142], CROWD = [22, 68, 99, 113, 250, 278, 294, 361];
const hue = L => ({ peak: mix(L.p.dim, L.p.sky[2], .5), face: mix(L.p.lit, L.p.dim, .28), snow: mix(L.p.mid, L.p.dim, .3), cap: mix(L.p.lit, L.p.mid, .3), wall: mix(L.p.dim, L.p.cliff, .6), tree: mix(L.p.tree, L.p.dim, .45), ink: mix(L.p.dim, L.p.deep, .4) });
const count = (u, n) => Math.max(0, Math.round(u * n)), chimney = ([x, w]) => [x + w * .25, hill(x) - w * 1.12];
// Peaks with the side towards the sun in light.
function range(c, k) {
  c.fillStyle = k.peak; c.beginPath(); c.moveTo(-124, 90); for (const [x, y] of PEAKS) c.lineTo(x, y); c.lineTo(524, 90); c.fill();
  c.fillStyle = k.face; c.beginPath(); for (let i = 1; i < PEAKS.length - 1; i++) { const [x, y] = PEAKS[i], a = PEAKS[i - 1], b = PEAKS[i + 1]; if (y > a[1] || y > b[1]) continue; const [e, f] = x < 165 ? b : a, d = Math.sign(e - x); c.moveTo(x, y); c.lineTo(e, f); c.lineTo(x + (e - x) * .62, y + (f - y) * .95 + 2); c.lineTo(x + (e - x) * .42, y + (f - y) * .62); c.lineTo(x + d * 1.5, y + (f - y) * .8); } c.fill();
}
// A chalet under a thick roof of snow.
function home(c, x, y, w, k, lamp) {
  const h = w * .5; c.fillStyle = k.wall; c.fillRect(x + w * .17, y - h - w * .62, w * .17, w * .5); c.fillRect(x - w * .42, y - h, w * .84, h + 2); c.beginPath(); c.moveTo(x - w * .42, y - h); c.lineTo(x, y - h - w * .46); c.lineTo(x + w * .42, y - h); c.fill();
  c.fillStyle = k.cap; c.beginPath(); c.moveTo(x - w * .66, y - h + w * .1); c.lineTo(x, y - h - w * .56); c.lineTo(x + w * .66, y - h + w * .1); c.lineTo(x + w * .5, y - h + w * .14); c.lineTo(x, y - h - w * .3); c.lineTo(x - w * .5, y - h + w * .14); c.fill();
  if (lamp) { c.fillStyle = lamp + '38'; c.beginPath(); c.arc(x, y - h * .5, w * .5, 0, TAU); c.fill(); } c.fillStyle = lamp || k.ink + '70'; c.fillRect(x - w * .25, y - h * .82, w * .17, w * .22); c.fillRect(x + w * .09, y - h * .82, w * .17, w * .22);
}
function church(c, x, y, k, lamp) {
  c.fillStyle = k.wall; c.fillRect(x - 2.2, y - 11, 4.4, 13); for (const [d, col] of [[-3.2, k.ink + 'b0'], [3.2, k.cap]]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - d * .12, y - 10.4); c.lineTo(x, y - 18.5); c.lineTo(x + d, y - 10.4); c.fill(); } c.fillStyle = lamp || k.ink + '70'; c.fillRect(x - .7, y - 8.6, 1.4, 2.4);
}
// Pines share one path, and so does the snow on them: "load" is how much of it they still carry.
function pine(c, x, y, h, lean, load) {
  const at = (dx, up) => [x + dx * h + lean * up * up * h, y + 1 - up * h];
  if (load === undefined) { c.moveTo(...at(0, 1)); for (const s of [1, -1]) { const e = [[.13, .66], [.07, .66], [.2, .38], [.11, .38], [.27, .1], [.04, .1], [.04, -.05]]; if (s < 0) e.reverse(); for (const [dx, up] of e) c.lineTo(...at(dx * s, up)); } c.closePath(); return; }
  if (load > .02) for (const [w, up] of [[.13, .66], [.2, .38], [.27, .1]]) { c.moveTo(...at(-w, up)); c.lineTo(...at(-w * .3, up + .3 * load)); c.lineTo(...at(w * .25, up + .22 * load)); c.lineTo(...at(-w * .2, up + .1)); c.closePath(); }
}
const since = (L, x) => L.startle - Math.abs(x - L.from) / 420, load = (L, x) => { const s = since(L, x); return s < 0 ? 1 : s < 14 ? Math.max(1 - ease(s * 3), ease((s - 5) / 9)) : 1; };
const sway = (L, x) => { const s = since(L, x); return L.on * (Math.sin(L.t * .9 + x * .05) * .035 + Math.sin(L.t * 2.1 + x) * .012 + (s > 0 && s < 1.5 ? Math.sin(s * 15) * .13 * (1 - s / 1.5) : 0)); };
// Snow shaken out of the pines hangs a moment and sinks.
function shed(c, L, x, y, h) { const s = since(L, x); if (s <= 0 || s > 1.7) return; const v = s / 1.7; for (const d of [-1, 0, 1]) { const X = x + d * h * (.14 + .22 * ease(v * 1.6)), Y = y - h * .62 + h * .75 * v * v + d, r = h * (d ? .15 : .2) * (.6 + v) * (1 - v * v); c.moveTo(X + r, Y); c.arc(X, Y, r, 0, TAU); } }
let lean = 0;
V.LANDS[3] = {
  high: 33, sill: 32,
  far(c, L) {
    const k = hue(L), on = count((L.lit - .35) / .65, HOMES.length), lamp = i => DUSK.indexOf(i) < on && L.p.glow; range(c, k); ridge(c, X => hill(X) - 1.1, k.cap); ridge(c, hill, k.snow);
    church(c, CHURCH, hill(CHURCH) + 1, k, on > 1 && L.p.glow); HOMES.forEach(([x, w], i) => home(c, x, hill(x) + 1, w, k, lamp(i)));
    c.strokeStyle = k.ink + 'a0'; c.lineWidth = .5; c.beginPath(); const [a, b] = LINE, y = hill(a) - 5.5, Y = hill(b) - 5; c.moveTo(a + 3, y); c.quadraticCurveTo((a + b) / 2, y + 3.5, b - 3, Y); c.stroke();
  },
  stir(c, L) { const k = hue(L); c.fillStyle = k.tree; c.beginPath(); for (const [x, h] of PINES) pine(c, x, hill(x), h, sway(L, x)); c.fill(); c.fillStyle = k.cap; c.beginPath(); for (const [x, h] of PINES) pine(c, x, hill(x), h, sway(L, x), load(L, x)); c.fill(); },
  fly(c, L) {
    const k = hue(L), on = L.on, n = count(L.lit, HOMES.length); lean += (L.wind * .8 - lean) * .03;
    // breakfast fires: straight up in the cold air, leaning for a while after a gust
    c.fillStyle = mix(L.p.lit, L.p.dim, .75 * (1 - L.u)); const at = (q, v) => { const [x, y] = chimney(HOMES[q]); return [x + Math.sin(v * 7 - L.t * .8 + q * 2) * 2.2 * v + (.1 + lean) * 26 * v * v, y - v * (18 + dice(q + 5) * 9)]; };
    for (const top of [1, .78, .56, .34]) { c.globalAlpha = on * .2; c.beginPath(); for (let j = 0; j < n; j++) for (let i = 0; i <= 16; i++) { const v = (i < 9 ? i : 16 - i) / 8 * top, [x, y] = at(FIRST[j], v), r = (.6 + v * 2.2) * Math.min(1, (top - v) * 5 + .15), X = i < 9 ? x - r : x + r; if (i) c.lineTo(X, y); else c.moveTo(X, y); } c.fill(); }
    // a sledge now and then, down from the shoulder to the pass
    const ride = L.t % 19 / 4.6; if (ride < 1) { const v = ride * ride * .6 + ride * .4, x = 268 - v * 66, y = hill(x) + 2.2; c.globalAlpha = on * Math.min(1, ride * 8, (1 - ride) * 8); c.fillStyle = k.ink; c.beginPath(); c.moveTo(x - 2.4, y - 1.3); c.lineTo(x + 2, y - .6); c.lineTo(x + 2, y); c.lineTo(x - 1.8, y); c.moveTo(x - .7, y - .8); c.lineTo(x + .1, y - 2.6); c.lineTo(x + 1.2, y - 2.3); c.lineTo(x + 1.4, y - .8); c.rect(x, y - 3.6, 1.2, 1.2); c.fill(); c.fillStyle = k.cap; c.beginPath(); c.arc(x + 3.6, y - .6, 1.1, 0, TAU); c.arc(x + 5.6, y - .9, .7, 0, TAU); c.fill(); }
    if (L.startle < 3) { c.globalAlpha = on * .7; c.fillStyle = k.cap; c.beginPath(); for (const [x, h] of PINES) shed(c, L, x, hill(x), h); c.fill(); }
    // snow finches on the line between two roofs; a slam puts them up, and now and then they go by themselves
    const own = L.t % 31 - 12, s = Math.min(L.startle, own > 0 ? own : 99); c.globalAlpha = on; c.strokeStyle = c.fillStyle = k.ink; c.lineWidth = .9; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < 6; i++) { const u = .16 + i * .13 + dice(i) * .04, a = LINE[0] + 3, w = LINE[1] - LINE[0] - 6, px = a + w * u, py = hill(LINE[0]) - 5.5 + 7 * u * (1 - u) + 2.2 * u * u, q = s - dice(i + 3) * .35, up = q > 0 && q < 6.5 ? ease(q * 1.6) * (1 - ease((q - 3.4 - dice(i)) / 2)) : 0;
      if (up < .02) { c.moveTo(px - .9, py - .5); c.lineTo(px + .6, py - 1.1); continue; } const g = q * 1.7 + i * .5; V.bird(c, px + up * (Math.sin(g) * 34 + 16 + i * 3), py - up * (17 + Math.sin(g * 1.3) * 6 + dice(i + 8) * 9), 2.4, Math.sin(L.t * 24 + i * 2)); } c.stroke();
    const spots = CROWD.map(x => [x, hill(x) + 1]); c.globalAlpha = on; V.folk(c, L, spots, k.ink);
    const T = L.cheer; if (T < 5) { c.globalAlpha = on * Math.min(1, T * 2, (5 - T) * 1.5); c.lineWidth = 1.3; [mix(L.p.sky[3], L.p.cliff, .35 * (1 - L.u)), mix(L.p.sky[0], L.p.lit, .25)].forEach((col, j) => { c.strokeStyle = col; c.beginPath(); spots.forEach(([x, y], n) => { if (n % 2 !== j) return; const X = x + 2.4 + Math.sin(T * 9 + n * 2) * .5, Y = y - Math.abs(Math.sin(T * 6 + n * 1.3)) * 1.8 - 7, f = Math.sin(T * 11 + n); c.moveTo(X, Y); c.quadraticCurveTo(X + 2.5, Y - 2 - f, X + 5, Y + f * 1.4); }); c.stroke(); }); }
    if (L.won < 90) party(c, L, k);
  },
  // through a window: one peak, a snowfield, and in some a chalet
  pane(c, L, o) {
    const k = hue(L), s = o.n % 2 ? 1 : -1, t = s * (2 + o.n % 3 * 4), top = -27 - o.n % 3 * 1.5; c.fillStyle = k.peak; c.beginPath(); c.moveTo(-23, 0); c.lineTo(-23, -17); c.lineTo(t - 12, -19); c.lineTo(t, top); c.lineTo(t + 13, -17); c.lineTo(23, -20); c.lineTo(23, 0); c.fill(); c.fillStyle = k.face; c.beginPath(); c.moveTo(t, top); c.lineTo(t + 13, -17); c.lineTo(t + 6, -18); c.lineTo(t + 4, -21); c.lineTo(t + 1, -18); c.fill();
    for (const [d, col] of [[1.2, k.cap], [0, k.snow]]) { c.fillStyle = col; c.beginPath(); c.moveTo(-23, -11 - d); c.quadraticCurveTo(0, -11 - s * 4 - d, 23, -11 - d); c.lineTo(23, 0); c.lineTo(-23, 0); c.fill(); } if (o.n % 3 !== 1) home(c, -s * 7, -11.5, 9, k, o.n < count((L.lit - .35) / .65, 9) && L.p.glow);
  },
  peek(c, L, o) { const k = hue(L), x = o.n % 2 ? 10 : -10, h = 15 + o.n % 3 * 2, X = o.x + x, b = sway(L, X); c.fillStyle = k.tree; c.beginPath(); pine(c, x, -10, h, b); c.fill(); c.fillStyle = k.cap; c.beginPath(); pine(c, x, -10, h, b, load(L, X)); if (L.on > .5 && since(L, X) < 1.7) shed(c, { ...L, startle: L.startle, from: L.from - o.x }, x, -10, h); c.fill(); }
};
// The tower is saved: flags go up from roof to roof, and kites over the pass.
function party(c, L, k) {
  const T = L.won, cols = [mix(L.p.glow, L.p.lit, .25), mix(L.p.sky[0], L.p.lit, .35), mix(L.p.sky[1], L.p.lit, .15)], up = ease(T / 1.4); c.globalAlpha = L.on * up;
  const runs = [[30, 76], [91, 142], [242, 286], [302, 354]].map(([a, b]) => [a, hill(a) - (a === CHURCH ? 16 : 10), b, hill(b) - 10]); c.strokeStyle = k.ink; c.lineWidth = .4; c.beginPath(); for (const [a, y, b, Y] of runs) { c.moveTo(a, y); c.quadraticCurveTo((a + b) / 2, (y + Y) / 2 + 8, b, Y); } c.stroke();
  cols.forEach((col, j) => { c.fillStyle = col; c.beginPath(); for (const [a, y, b, Y] of runs) for (let i = j; i < 8; i += 3) { const v = (i + .8) / 8.6, x = a + (b - a) * v, z = y + (Y - y) * v + 8 * v * (1 - v) * 2 * .5 + 8 * v * (1 - v), f = Math.sin(L.t * 3 + x) * .5; c.moveTo(x - 1.3, z); c.lineTo(x + 1.3, z); c.lineTo(x + f, z + 3); } c.fill(); });
  for (let i = 0; i < 4; i++) { const v = ease((T - .3 - i * .35) / 3); if (!v) continue; const [a, dx, h] = [[68, 22, 30], [113, 30, 38], [250, -26, 36], [294, 24, 24]][i], y0 = hill(a) - 6, x = a + v * (dx + Math.sin(L.t * .7 + i * 2) * 5), y = y0 - v * (h * .8 + Math.sin(L.t * .9 + i) * 3), t = Math.sin(L.t * 2 + i) * 1.5; c.globalAlpha = L.on * v;
    c.strokeStyle = k.ink + '80'; c.lineWidth = .4; c.beginPath(); c.moveTo(a, y0); c.quadraticCurveTo(a + dx * .7 * v, y0, x, y); c.stroke(); c.strokeStyle = c.fillStyle = cols[i % 3]; c.lineWidth = .8; c.beginPath(); c.moveTo(x, y + 4); c.quadraticCurveTo(x - 2 + t, y + 6, x + t, y + 9); c.stroke(); c.beginPath(); c.moveTo(x, y - 4); c.lineTo(x + 2.8, y - .8); c.lineTo(x, y + 4); c.lineTo(x - 2.8, y - .8); c.fill(); }
}
})(globalThis);
