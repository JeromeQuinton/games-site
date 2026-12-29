// Kettle Peak at the Simmer, the Rolling Boil and the Eruption. Steam and fire are dangers on this wall, so the life here keeps to roofs, wings and small steady lights.
// Simmer: a market on the terraces opens one more awning after every wave. Rolling Boil: a smiths' town, one more window glows. Eruption: a chain of beacons, one more is lit.
(function (root) {
const V = root.Life, { mix } = root.Carved, { ease, dice, TAU, ridge } = V;

// ---------- Simmer ----------
const STEP = [[-80, -6], [26, -11], [92, -7], [150, -4], [206, -7], [262, -10], [306, -15], [352, -10], [396, -6], [480, -6]];
const terrace = X => { let y = STEP[0][1]; for (const [x, h] of STEP) { const u = ease((X - x + 6) / 6); y += (h - y) * u; } return y; }, rise = X => -14 - 6 * Math.sin(X * .015 + 2.4) - 3 * Math.sin(X * .043);
const STALLS = [[14, 9], [40, 10], [58, 8], [106, 9], [128, 8], [180, 8], [222, 9], [244, 8], [282, 9], [322, 11], [340, 8], [374, 9]], OPEN = [1, 9, 3, 6, 0, 11, 8, 5, 2, 10, 4, 7], PALMS = [[76, 14], [84, 11], [142, 10], [196, 9], [298, 12], [362, 13], [390, 11]];
const warm = L => ({ rise: mix(L.p.dim, L.p.sky[2], .55), step: mix(L.p.cliff, L.p.sky[2], .25), edge: mix(L.p.mid, L.p.cliff, .35), wall: mix(L.p.mid, L.p.cliff, .2), roof: mix(L.p.cliff, L.p.deep, .3), palm: mix(L.p.grass, L.p.deep, .42), ink: mix(L.p.dim, L.p.deep, .45), cloth: mix(L.p.grass, L.p.dim, .25), cloth2: mix('#e0563e', L.p.dim, .25), pale: mix(L.p.lit, L.p.mid, .3) });
function stall(c, x, y, w, k, open, i, lamp) { const h = w * .62; c.fillStyle = k.wall; c.fillRect(x - w / 2, y - h, w, h + 2); c.fillStyle = k.roof; c.fillRect(x - w * .56, y - h - 1, w * 1.12, 1.4); c.fillStyle = lamp || k.roof; c.fillRect(x - w * .28, y - h * .5, w * .2, h * .5); c.fillRect(x + w * .1, y - h * .5, w * .2, h * .5); if (open) for (let j = 0; j < 5; j++) { c.fillStyle = j % 2 ? k.pale : i % 2 ? k.cloth : k.cloth2; const a = x - w * .5 + j * w * .2, d = (j - 2) * .5; c.beginPath(); c.moveTo(a, y - h * .84); c.lineTo(a + w * .2, y - h * .84); c.lineTo(a + w * .2 + d + .4, y - h * .4); c.lineTo(a + d - .2, y - h * .4); c.fill(); } }
function palm(c, x, y, h, a, k) { const X = x + (a * 1.2 + .08) * h, Y = y - h; c.strokeStyle = k.roof; c.lineWidth = 1.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + 1); c.quadraticCurveTo(x - h * .02, y - h * .5, X, Y); c.stroke(); c.fillStyle = k.palm; c.beginPath(); for (const q of [-1, -.55, .05, .6, 1]) { const ex = X + q * h * .46 + a * 3, ey = Y - h * .2 * (1 - q * q) + Math.abs(q) * h * .12; c.moveTo(X, Y); c.quadraticCurveTo(X + q * h * .25, Y - h * .3, ex, ey); c.quadraticCurveTo(X + q * h * .22, Y - h * .1, X, Y); } c.fill(); }
const breeze = (L, x) => (Math.sin(L.t * 1 + x * .05) * .06 + Math.sin(L.t * 2.1 + x) * .015) * L.on + V.shiver(L, x);
V.LANDS[6] = {
  far(c, L) { const k = warm(L), n = Math.round(L.lit * STALLS.length); ridge(c, rise, k.rise); ridge(c, X => terrace(X) - .8, k.edge); ridge(c, terrace, k.step); STALLS.forEach(([x, w], i) => stall(c, x, terrace(x) + .6, w, k, OPEN.indexOf(i) < n, i, L.u > .5 && OPEN.indexOf(i) < n && L.p.glow)); },
  stir(c, L) { const k = warm(L); for (const [x, h] of PALMS) palm(c, x, terrace(x), h, breeze(L, x), k); },
  fly(c, L) {
    const k = warm(L), was = c.globalAlpha; c.strokeStyle = k.ink; c.lineWidth = 1.2; c.lineCap = 'round'; V.flock(c, L, { n: 5, y: -35, z: 3.8, r: 26, beat: 4.5, seed: 3 }); V.folk(c, L, [26, 50, 116, 212, 234, 294, 331, 382].map(X => [X, terrace(X)]), k.ink);
    // ribbons run out from the roofs for a tower saved
    if (L.won < 60) for (let i = 0; i < 7; i++) { const [x, w] = STALLS[[1, 3, 5, 7, 8, 9, 11][i]], u = ease((L.won - i * .2) / 1.6); if (!u) continue; const y = terrace(x) - w * .7, l = 20 * u; c.strokeStyle = k.ink; c.lineWidth = .6; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 7); c.stroke(); c.strokeStyle = i % 2 ? k.cloth : k.cloth2; c.lineWidth = 1.5; c.beginPath(); for (let j = 0; j <= 8; j++) { const v = j / 8; c.lineTo(x + v * l, y - 6.6 + Math.sin(L.t * 4 - v * 6 + i) * 1.8 * v); } c.stroke(); } c.globalAlpha = was;
  },
  pane(c, L, o) { const k = warm(L), on = o.n < L.lit * 9; V.vale(c, o, k.rise, k.step); if (o.n % 3 !== 1) stall(c, o.n % 2 ? -7 : 7, -11, 10, k, on, o.n, on && L.u > .5 && L.p.glow); },
  peek(c, L, o) { const x = o.n % 2 ? 10 : -11; palm(c, x, -9, 15 + o.n % 3 * 2, breeze({ ...L, from: L.from - o.x }, x), warm(L)); }
};

// ---------- Rolling Boil ----------
const yard = X => -5 - 3 * Math.sin(X * .016 + .3) - 1.5 * Math.sin(X * .047 + 1), scar = X => -13 - 7 * Math.sin(X * .014 + 4) - 3 * Math.abs(Math.sin(X * .06));
const SHOPS = [[10, 13, 9], [34, 11, 0], [54, 14, 12], [82, 11, 0], [104, 13, 8], [190, 11, 0], [212, 13, 10], [240, 11, 0], [276, 14, 12], [300, 11, 0], [322, 13, 9], [366, 14, 11], [390, 11, 0]], GLOW = [2, 8, 11, 4, 6, 0, 10, 1, 9, 5, 12, 3, 7], WHEELS = [[133, 8], [346, 7]];
const smith = L => ({ scar: mix(L.p.dim, L.p.sky[2], .38), yard: mix(L.p.dim, L.p.cliff, .35), wall: mix(L.p.cliff, L.p.dim, .4), roof: mix(L.p.dim, L.p.deep, .5), smoke: mix(L.p.mid, L.p.dim, .35), lamp: mix(L.p.glow, L.p.sky[2], .25) });
function shop(c, x, y, w, tall, k, lamp) { const h = w * .44; c.fillStyle = k.wall; c.fillRect(x - w / 2, y - h, w, h + 2); c.fillStyle = k.roof; if (tall) c.fillRect(x + w * .22, y - h - tall * .8, w * .16, tall); c.beginPath(); c.moveTo(x - w * .56, y - h); for (let i = 0; i < 3; i++) { c.lineTo(x - w * .56 + w * .37 * i, y - h - w * .24); c.lineTo(x - w * .56 + w * .37 * (i + 1), y - h); } c.fill(); if (lamp) { c.fillStyle = lamp + '30'; c.beginPath(); c.arc(x - w * .1, y - h * .5, w * .42, 0, TAU); c.fill(); } c.fillStyle = lamp || k.roof; for (const d of [-.34, -.1, .14]) c.fillRect(x + w * d, y - h * .7, w * .13, h * .42); }
const top = ([x, w, tall]) => [x + w * .3, yard(x) - w * .44 - tall * .8];
// A water wheel, eight paddles, turning slowly.
function wheel(c, x, y, r, a, k) { c.strokeStyle = k.roof; c.lineWidth = 1; c.beginPath(); c.arc(x, y, r * .82, 0, TAU); for (let i = 0; i < 4; i++) { const q = a + i * TAU / 8, X = Math.cos(q) * r, Y = Math.sin(q) * r; c.moveTo(x - X, y - Y); c.lineTo(x + X, y + Y); } c.stroke(); }
V.LANDS[7] = {
  far(c, L) { const k = smith(L), n = Math.round(L.lit * SHOPS.length); ridge(c, scar, k.scar); ridge(c, yard, k.yard); SHOPS.forEach(([x, w, t], i) => shop(c, x, yard(x) + .8, w, t, k, GLOW.indexOf(i) < n && k.lamp)); },
  stir(c, L) { const k = smith(L); for (const [x, r] of WHEELS) wheel(c, x, yard(x) - r * .2, r, V.turn(L, L.t * .35, TAU / 8) + V.shiver(L, x, .2), k); },
  fly(c, L) {
    const k = smith(L), was = c.globalAlpha, s = L.startle, STACKS = SHOPS.filter(q => q[2]); STACKS.forEach((q, i) => { if (i % 2 === 0) V.smoke(c, L, ...top(q), 20, k.smoke, .3, i * .23, .5); });
    // a slam knocks one round puff out of every chimney
    if (s < 2.4) { c.fillStyle = k.smoke; STACKS.forEach((q, i) => { const [x, y] = top(q), v = (s - Math.abs(x - L.from) / 400) / 1.7; if (v <= 0 || v >= 1) return; c.globalAlpha = was * .6 * (1 - v); c.beginPath(); for (const d of [-1, 0, 1]) { const r = 1.2 + v * 3, X = x + d * r * .8 + v * 3; c.moveTo(X + r, y - 3 - v * 13); c.arc(X, y - 3 - v * 13 + Math.abs(d), r, 0, TAU); } c.fill(); }); c.globalAlpha = was; }
    c.strokeStyle = k.roof; c.lineWidth = 1.1; c.lineCap = 'round'; V.flock(c, L, { n: 5, y: -36, z: 2.9, r: 20, beat: 7, seed: 4 }); V.folk(c, L, [22, 68, 94, 166, 200, 228, 262, 288, 378].map(X => [X, yard(X)]), k.roof, k.lamp);
    // the smiths let the forges roar for a tower saved: sparks from every chimney
    if (L.won < 12) { c.fillStyle = L.p.glow; for (let i = 0; i < 42; i++) { const v = (L.won - dice(i) * 7) / 2.2; if (v <= 0 || v >= 1) continue; const [x, y] = top(STACKS[i % STACKS.length]); c.globalAlpha = was * Math.min(1, v * 8) * (1 - v); c.fillRect(x + (dice(i + 9) - .5) * 26 * v, y - 26 * v + 18 * v * v, 1.2, 1.2); } c.globalAlpha = was; }
  },
  // through a window only a far chimney: lit workshops in an arch looked like something with eyes
  pane(c, L, o) { const k = smith(L); V.vale(c, o, k.scar, k.yard); if (o.n % 3 !== 1) { const x = o.n % 2 ? -6 : 6; c.fillStyle = k.wall; c.beginPath(); c.moveTo(x - 2.4, -9); c.lineTo(x - 1.5, -26); c.lineTo(x + 1.5, -26); c.lineTo(x + 2.4, -9); c.fill(); c.fillRect(x - 2.1, -26.6, 4.2, 1.4); c.fillRect(x + 2, -14, 8, 5); } }
};

// ---------- Eruption ----------
const crag = X => -7 - 8 * Math.abs(Math.sin(X * .0155 + .5)) ** 1.4 - 2.2 * Math.abs(Math.sin(X * .07)), cone = X => -15 - 9 * Math.abs(Math.sin(X * .011 + 2)) - 3 * Math.abs(Math.sin(X * .037 + 1));
const TOWERS = [[72, 14], [30, 12], [108, 11], [146, 9], [184, 8], [222, 9], [256, 10], [292, 12], [336, 14], [380, 12]], SCRUB = [[52, 8], [92, 7], [166, 6], [240, 7], [312, 8], [358, 8]];
const fierce = L => ({ cone: mix(L.p.dim, L.p.sky[2], .4), crag: mix(L.p.dim, L.p.cliff, .3), wall: mix(L.p.cliff, L.p.mid, .15), roof: mix(L.p.dim, L.p.deep, .55), scrub: mix(L.p.grass, L.p.dim, .6), lamp: mix(L.p.glow, L.p.sky[2], .3) });
function beacon(c, x, y, h, k, lamp) { const w = h * .2; c.fillStyle = k.wall; c.beginPath(); c.moveTo(x - w * 1.3, y + 2); c.lineTo(x - w * .8, y - h * .8); c.lineTo(x + w * .8, y - h * .8); c.lineTo(x + w * 1.3, y + 2); c.fill(); c.fillStyle = k.roof; c.fillRect(x - w * 1.3, y - h * .84, w * 2.6, h * .09); c.fillRect(x - w * .22, y - h * .45, w * .44, h * .14); if (lamp) { c.fillStyle = lamp + '26'; c.beginPath(); c.arc(x, y - h, h * .3, 0, TAU); c.fill(); } }
function flame(c, L, x, y, h, i, big = 1) { const z = h * .13 * (1 + Math.sin(L.t * 7 + i * 2) * .1 * L.on) * big, a = (Math.sin(L.t * 5 + i) * .3) * L.on; c.moveTo(x - z * .7, y); c.quadraticCurveTo(x - z, y - z, x + a * z, y - z * 2.1); c.quadraticCurveTo(x + z, y - z, x + z * .7, y); }
function scrub(c, x, y, h, a) { for (const d of [-.8, -.3, .3, .8]) { const X = x + (d * .6 + a * 1.5) * h, Y = y - h * (1 - Math.abs(d) * .4); c.moveTo(x - 1, y + 1); c.quadraticCurveTo(x + d * h * .1, y - h * .5, X, Y); c.quadraticCurveTo(x + d * h * .4, y - h * .3, x + 1, y + 1); } }
V.LANDS[8] = {
  far(c, L) { const k = fierce(L), n = Math.round(L.lit * TOWERS.length); ridge(c, cone, k.cone); ridge(c, crag, k.crag); TOWERS.forEach(([x, h], i) => beacon(c, x, crag(x) + .8, h, k, i < n && k.lamp)); },
  stir(c, L) { const k = fierce(L), n = Math.round(L.lit * TOWERS.length); c.fillStyle = k.scrub; c.beginPath(); for (const [x, h] of SCRUB) scrub(c, x, crag(x), h, breeze(L, x)); c.fill(); c.fillStyle = k.lamp; c.beginPath(); TOWERS.forEach(([x, h], i) => { if (i < n) flame(c, L, x, crag(x) + .8 - h * .84, h, i); }); c.fill(); },
  fly(c, L) {
    const k = fierce(L), was = c.globalAlpha; c.strokeStyle = k.roof; c.lineWidth = 1.2; c.lineCap = 'round'; V.flock(c, L, { n: 7, y: -36, z: 2.6, r: 20, beat: 13, seed: 5 }); V.folk(c, L, [18, 44, 86, 122, 270, 304, 324, 350, 392].map(X => [X, crag(X)]), k.roof, k.lamp);
    // a line of torches comes over the hill for a tower saved
    if (L.won < 60) for (let i = 0; i < 18; i++) { const v = L.won * 9 - i * 9, side = i % 2, x = side ? 420 - v : -20 + v, X = side ? Math.max(214 + i * 4, x) : Math.min(186 - i * 4, x); if (v < 0) continue; const y = crag(X) - 1.6 - Math.abs(Math.sin(L.t * 4 + i)) * .5; c.globalAlpha = was; c.fillStyle = k.lamp + '40'; c.beginPath(); c.arc(X, y - 3, 2.4, 0, TAU); c.fill(); c.fillStyle = k.lamp; c.fillRect(X - .6, y - 4, 1.2, 1.8); c.fillStyle = k.roof; c.fillRect(X - .4, y - 2.2, .8, 3.4); } c.globalAlpha = was;
  },
  pane(c, L, o) { const k = fierce(L), on = o.n < L.lit * 9; V.vale(c, o, k.cone, k.crag); if (o.n % 3 !== 1) { const x = o.n % 2 ? -7 : 7; beacon(c, x, -11, 12, k); if (on) { c.fillStyle = k.lamp; c.fillRect(x - .5, -16.4, 1, 1.7); } } },
  peek(c, L, o) { const x = o.n % 2 ? 10 : -10; c.fillStyle = fierce(L).scrub; c.beginPath(); scrub(c, x, -9, 10, breeze({ ...L, from: L.from - o.x }, x)); c.fill(); }
};
})(globalThis);
