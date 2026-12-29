// The Forgotten Temple at Dawn and at Midnight. Dawn: orchards and windmills, and a mill takes up its work after every other wave. Midnight: a lake with fishing boats, and one more lights its lamp after every wave.
(function (root) {
const V = root.Life, { mix } = root.Carved, { ease, dice, TAU, ridge } = V;
const sway = (L, x) => (Math.sin(L.t * 1.1 + x * .05) * .05 + Math.sin(L.t * 2.3 + x) * .015) * L.on + V.shiver(L, x);
function cottage(c, x, y, w, wall, roof, lamp) { const h = w * .5; c.fillStyle = wall; c.fillRect(x - w / 2, y - h, w, h + 2); c.fillStyle = roof; c.beginPath(); c.moveTo(x - w * .64, y - h); c.lineTo(x, y - h - w * .5); c.lineTo(x + w * .64, y - h); c.fill(); if (lamp) { c.fillStyle = lamp; c.fillRect(x - w * .1, y - h * .8, w * .2, w * .24); } }

// ---------- Dawn ----------
const hill = X => -8 - 4 * Math.sin(X * .0145 + 4.4) - 1.5 * Math.sin(X * .05), back = X => -15 - 5 * Math.sin(X * .016 + 1.2) - 2 * Math.sin(X * .055);
const MILLS = [[70, 13], [294, 14], [118, 10], [348, 11], [18, 11]], BARNS = [[92, 9], [226, 9], [322, 10], [386, 8]];
const FRUIT = [[34, 8], [44, 9], [54, 8], [140, 7], [150, 8], [200, 8], [210, 9], [246, 8], [256, 9], [266, 8], [372, 8]];
const dawn = L => ({ back: mix(L.p.far, L.p.sky[2], .45), hill: mix(L.p.grass, L.p.far, .5), row: mix(L.p.grass, L.p.sky[2], .3), wall: mix(L.p.lit, L.p.cliff, .35), roof: mix(L.p.cliff, L.p.dim, .3), tree: mix(L.p.grass, L.p.deep, .3), bloom: mix('#ff9fb4', L.p.lit, .35), ink: mix(L.p.dim, L.p.deep, .4) });
const since = []; let last = 0;
function orchard(c, L, x, y, h, k) { const a = sway(L, x); c.save(); c.translate(x, y + 1); c.transform(1, 0, -a, 1, 0, 0); c.fillStyle = k.tree; c.fillRect(-.6, -h * .5, 1.2, h * .5); c.beginPath(); c.arc(0, -h * .68, h * .36, 0, TAU); c.fill(); c.fillStyle = k.bloom; c.beginPath(); for (let i = 0; i < 5; i++) { const X = Math.cos(i * 2.4 + x) * h * .21, Y = -h * .68 + Math.sin(i * 2.4 + x) * h * .21; c.moveTo(X + .9, Y); c.arc(X, Y, .9, 0, TAU); } c.fill(); c.restore(); }
function mill(c, x, y, h, k) { c.fillStyle = k.wall; c.beginPath(); c.moveTo(x - h * .24, y + 1); c.lineTo(x - h * .15, y - h * .8); c.lineTo(x + h * .15, y - h * .8); c.lineTo(x + h * .24, y + 1); c.fill(); c.fillStyle = k.roof; c.beginPath(); c.moveTo(x - h * .21, y - h * .78); c.lineTo(x, y - h * 1.08); c.lineTo(x + h * .21, y - h * .78); c.fill(); c.fillRect(x - h * .05, y - h * .2, h * .1, h * .2 + 1); }
function sails(c, x, y, r, a, k) { c.save(); c.translate(x, y); c.rotate(a + .5); c.strokeStyle = k.roof; c.lineWidth = .7; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(0, 0); c.lineTo(Math.cos(i * TAU / 4) * r, Math.sin(i * TAU / 4) * r); } c.stroke(); c.fillStyle = k.wall; for (let i = 0; i < 4; i++) { c.fillRect(r * .22, .2, r * .74, r * .2); c.rotate(TAU / 4); } c.restore(); }
function petals(c, L, s, spread, n, k) { c.fillStyle = k.bloom; c.beginPath(); for (let i = 0; i < n; i++) { const v = (s - dice(i + 50) * spread) / (2.6 + dice(i) * 1.6); if (v <= 0 || v >= 1) continue; const [X, h] = FRUIT[i % FRUIT.length], x = X + v * (22 + dice(i + 7) * 40) + Math.sin(v * 9 + i) * 3, y = hill(X) - h * .7 - Math.sin(v * Math.PI) * (9 + dice(i + 3) * 16), z = 1.2 * Math.min(1, v * 8, (1 - v) * 5); c.moveTo(x + z, y); c.ellipse(x, y, z, z * .6, v * 9 + i, 0, TAU); } c.fill(); }
V.LANDS[0] = {
  far(c, L) { const k = dawn(L); ridge(c, back, k.back); ridge(c, hill, k.hill); c.strokeStyle = k.row; c.lineWidth = .8; c.beginPath(); for (const a of [160, 270]) for (let i = 0; i < 6; i++) { c.moveTo(a + i * 5, hill(a + i * 5) + 1); c.lineTo(a - 8 + i * 7, 2); } c.stroke(); BARNS.forEach(([x, w]) => cottage(c, x, hill(x) + 1, w, k.wall, k.roof)); MILLS.forEach(([x, h]) => mill(c, x, hill(x) + 1, h, k)); },
  stir(c, L) {
    const k = dawn(L), n = Math.round(L.lit * MILLS.length); if (L.on) { if (L.t < last) since.length = 0; last = L.t; }
    MILLS.forEach(([x, h], i) => { if (L.on && i < n && since[i] === undefined) since[i] = L.t; const s = L.on && since[i] !== undefined ? L.t - since[i] : 0, a = s * .8 - Math.min(s, 2) * .4; sails(c, x, hill(x) + 1 - h * .84, h * .62, V.turn(L, a, TAU / 4) + V.shiver(L, x, .2), k); });
    for (const [x, h] of FRUIT) orchard(c, L, x, hill(x), h, k);
  },
  fly(c, L) {
    const k = dawn(L); c.strokeStyle = k.ink; c.lineWidth = 1; c.lineCap = 'round'; V.flock(c, L, { n: 6, y: -36, z: 2.7, r: 22, beat: 11 });
    if (L.startle < 5) petals(c, L, L.startle, .5, 16, k); V.folk(c, L, [[82, hill(82)], [104, hill(104)], [215, hill(215)], [236, hill(236)], [310, hill(310)], [334, hill(334)]], k.ink); if (L.won < 12) petals(c, L, L.won, 7, 60, k);
  },
  pane(c, L, o) { const k = dawn(L); V.vale(c, o, k.back, k.hill); if (o.n % 3 !== 1) cottage(c, o.n % 2 ? -8 : 7, -11, 8, k.wall, k.roof); },
  peek(c, L, o) { orchard(c, { ...L, from: L.from - o.x }, o.n % 2 ? 10 : -10, -10, 12 + o.n % 3 * 2, dawn(L)); }
};

// ---------- Midnight ----------
const shore = X => -15 - 4 * Math.sin(X * .019 + .4) - 1.8 * Math.sin(X * .063 + 2), WATER = -9.5;
const bank = X => 3 - 15 * Math.exp(-(((X + 10) / 62) ** 2)) - 14 * Math.exp(-(((X - 412) / 66) ** 2));
const HUTS = [[12, 10], [34, 8], [366, 8], [390, 10]], BOATS = [[86, 1.5, 9], [276, 3, 10], [180, .6, 7], [322, 1.2, 8], [128, 4, 11], [232, .3, 6], [204, 4.6, 11], [106, .2, 6], [300, .2, 6], [156, 2.4, 8]];
const night = L => ({ shore: mix(L.p.dim, L.p.sky[2], .45), water: mix(L.p.sky[2], L.p.dim, .35), shine: mix(L.p.sky[3], L.p.sky[2], .35), bank: mix(L.p.dim, L.p.far, .35), wall: mix(L.p.cliff, L.p.dim, .3), roof: mix(L.p.dim, L.p.deep, .45), ink: mix(L.p.dim, L.p.deep, .5) });
function boat(c, L, i, k, lamp) { const [X, d, w] = BOATS[i], x = X + Math.sin(L.t * .12 + i * 2) * 7 * L.on, y = WATER + 2.2 + d + Math.sin(L.t * 1.3 + i) * .3 * L.on, a = Math.sin(L.t * .9 + i * 1.7) * .03 * L.on + V.shiver(L, X, .12);
  if (lamp) { c.fillStyle = lamp + '58'; c.fillRect(x + w * .34 - .8, y + 1, 1.6, 4.5); } c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = c.strokeStyle = k.ink; c.beginPath(); c.moveTo(-w * .6, -w * .16); c.quadraticCurveTo(0, w * .06, w * .6, -w * .2); c.quadraticCurveTo(w * .4, w * .2, 0, w * .2); c.quadraticCurveTo(-w * .4, w * .2, -w * .6, -w * .16); c.fill(); c.fillRect(-w * .16, -w * .42, w * .14, w * .4); c.lineWidth = .6; c.beginPath(); c.moveTo(w * .34, 0); c.lineTo(w * .34, -w * .5); c.stroke(); if (lamp) { c.fillStyle = lamp + '40'; c.beginPath(); c.arc(w * .34, -w * .54, 3, 0, TAU); c.fill(); c.fillStyle = lamp; c.fillRect(w * .34 - .8, -w * .54 - 1, 1.6, 2); } c.restore(); }
function reed(c, x, y, h, a) { for (const d of [-1.6, 0, 1.6]) { c.moveTo(x + d, y); c.quadraticCurveTo(x + d, y - h * .6, x + d + (a * 1.4 + d * .06) * h, y - h * (1 - Math.abs(d) * .12)); } }
V.LANDS[2] = {
  far(c, L) { const k = night(L), n = Math.round(L.lit * 4); ridge(c, shore, k.shore); ridge(c, () => WATER, k.water); c.fillStyle = k.shine; c.globalAlpha = .55; for (let i = 0; i < 26; i++) c.fillRect(dice(i) * 470 - 40, WATER + .8 + dice(i + 40) * 8, 6 + dice(i + 80) * 16, .6); c.globalAlpha = 1; ridge(c, bank, k.bank); HUTS.forEach(([x, w], i) => cottage(c, x, bank(x) + 1.5, w, k.wall, k.roof, i < n && L.p.glow)); },
  stir(c, L) { const k = night(L), n = Math.round(L.lit * BOATS.length); for (const i of [7, 8, 5, 2, 3, 0, 9, 1, 4, 6]) boat(c, L, i, k, i < n && L.p.glow); },
  fly(c, L) {
    const k = night(L), was = c.globalAlpha, s = L.startle; c.lineCap = 'round';
    if (s < 3) { c.strokeStyle = k.shine; c.lineWidth = .7; for (const d of [0, .5, 1]) { const v = (s - d) / 2; if (v <= 0 || v >= 1) continue; c.globalAlpha = was * (1 - v) * .8; c.beginPath(); c.ellipse(L.from, WATER + 5, 8 + v * 60, 1 + v * 4, 0, Math.PI, TAU); c.stroke(); } c.globalAlpha = was; }
    c.strokeStyle = k.ink; c.lineWidth = 1.1; V.flock(c, L, { n: 5, y: -34, z: 3.2, r: 26, beat: 6, seed: 2 }); V.folk(c, L, [[4, bank(4)], [24, bank(24)], [46, bank(46)], [356, bank(356)], [378, bank(378)], [400, bank(400)]], k.ink, L.p.glow);
    // little lights set down on the water for a tower saved
    if (L.won < 40) for (let i = 0; i < 16; i++) { const v = ease((L.won - i * .16) / 5); if (!v) continue; const x = (i % 2 ? 342 : 58) + (i % 2 ? -1 : 1) * v * (14 + dice(i + 4) * 130), y = WATER + 1.5 + dice(i + 14) * 7 + Math.sin(L.t * 1.6 + i) * .3; c.globalAlpha = was * Math.min(1, v * 5); c.fillStyle = L.p.glow + '48'; c.beginPath(); c.ellipse(x, y, 3, 1.6, 0, 0, TAU); c.fill(); c.fillStyle = L.p.glow; c.fillRect(x - .7, y - 1.3, 1.4, 1.5); } c.globalAlpha = was;
  },
  pane(c, L, o) { const k = night(L); V.vale(c, o, k.shore, k.water); c.fillStyle = k.shine; for (let i = 0; i < 4; i++) c.fillRect(dice(o.n + i) * 34 - 20, -9 + i * 2, 7, .7); if (o.n % 3 !== 1) { const L2 = { ...L, t: 0, on: 0 }, s = o.n % 2 ? -1 : 1; c.save(); c.translate(s * 5 - BOATS[4][0], -8 - WATER); boat(c, L2, 4, k); c.restore(); } },
  peek(c, L, o) { const k = night(L), d = o.n % 2 ? 1 : -1; c.strokeStyle = k.ink; c.lineWidth = 1.1; c.lineCap = 'round'; c.beginPath(); reed(c, d * 14, 0, 17, sway({ ...L, from: L.from - o.x }, d * 14)); c.stroke(); }
};
})(globalThis);
