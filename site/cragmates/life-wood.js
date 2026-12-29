// Webwood at the Loom: a village up among the far trunks. One more round window is lit after every wave, so by nightfall the whole wood is at home.
// Threads and nets are dangers in this land, so every rope here is short, thick, sagging and the colour of bark.
(function (root) {
const V = root.Life, { mix } = root.Carved, { ease, dice, TAU, ridge } = V;
const back = X => -8.5 - 2.5 * Math.sin(X * .021 + 2) - 1.2 * Math.sin(X * .09) - Math.abs(Math.sin(X * .16)) * 2, floor = X => -2.5 - 1.2 * Math.sin(X * .017 + .8) - Math.abs(Math.sin(X * .11 + 1)) * 1.6;
const TRUNKS = [[-40, 13], [24, 15], [108, 11], [218, 14], [296, 11], [374, 15], [442, 12]];   // the gap after the third is kept for the moon
const HOMES = [[24, -18, 17], [108, -21, 14], [218, -18, 17], [296, -22, 14], [374, -18, 17]], LIT = [5, 2, 8, 1, 6, 9, 3, 0, 7, 4];   // where each house's floor is, how wide it is, and the order the windows are lit in: a house, then the hollow at the foot of its trunk
const BRIDGES = [[-34, -15, 15, -17, 5], [33, -17, 101, -21, 8], [115, -21, 209, -18, 10], [227, -18, 289, -22, 7], [303, -22, 365, -17, 8], [383, -17, 436, -15, 5]];   // from, to, sag
const POTS = [[120, -18, 4.5, .4], [240, -13.5, 4, .6], [308, -18.5, 4.5, .8]], FERNS = [[6, 9], [84, 10], [156, 9], [236, 10], [314, 9], [392, 10]];
const hue = L => ({ back: mix(L.p.tree, L.p.sky[2], .55), trunk: mix(L.p.tree, L.p.sky[2], .34), floor: mix(L.p.tree, L.p.sky[2], .16), wall: mix(L.p.cliff, L.p.sky[2], .3), roof: mix(L.p.tree, L.p.deep, .1), rope: mix(L.p.cliff, L.p.tree, .55), fern: mix(L.p.tree, L.p.sky[2], .24), leaf: mix(L.p.dim, L.p.mid, .45), leaf2: mix(L.p.tree, L.p.mid, .2) });
function lamp(c, x, y, r, glow) { c.fillStyle = glow + '38'; c.beginPath(); c.arc(x, y, r * 3, 0, TAU); c.fill(); c.fillStyle = glow; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
// A round hut on a deck, with a shaggy leaf roof. "a" says if its window is lit, "b" the one at the foot of the trunk.
function hut(c, x, y, w, k, glow, a, b) { const h = w * .5; c.fillStyle = k.roof; c.fillRect(x - w * .72, y, w * 1.44, 1.6); c.beginPath(); c.moveTo(x - w * .5, y + 1); c.lineTo(x - w * .2, y + w * .36); c.lineTo(x + w * .2, y + w * .36); c.lineTo(x + w * .5, y + 1); c.fill();
  c.fillStyle = k.wall; c.fillRect(x - w * .42, y - h, w * .84, h); c.fillStyle = k.roof; c.beginPath(); c.moveTo(x - w * .64, y - h + 1.4); c.quadraticCurveTo(x - w * .2, y - h - w * .16, x, y - h - w * .58); c.quadraticCurveTo(x + w * .2, y - h - w * .16, x + w * .64, y - h + 1.4); for (let i = 3; i > -4; i--) c.quadraticCurveTo(x + (i + .5) * w * .18, y - h + 3, x + (i - .2) * w * .18, y - h + 1.2); c.fill();
  for (const [X, Y, on] of [[x - w * .14, y - h * .46, a], [x + w * .1, -7.4, b]]) if (on) lamp(c, X, Y, 1, glow); else if (on === false) { c.fillStyle = k.roof; c.beginPath(); c.arc(X, Y, 1, 0, TAU); c.fill(); } }   // never two side by side, which would be eyes
const jolt = (L, x, z = 1) => L.startle < 2.6 ? Math.sin(L.startle * 8 - Math.abs(x - L.from) * .012) * z * (1 - L.startle / 2.6) ** 1.5 * (Math.sign(x - L.from) || 1) : 0;
const sway = (L, x) => (Math.sin(L.t * .9 + x * .05) * .07 + Math.sin(L.t * 1.9 + x) * .02 + jolt(L, x, .3)) * L.on;
// The lowest point of a bridge as it swings, and any point along its deck.
const dip = (L, [a, , b, , s]) => { const m = (a + b) / 2; return [m + (Math.sin(L.t * .7 + a) * 1 + jolt(L, m, 5)) * L.on, s * 2 + (Math.sin(L.t * 1.1 + a) * .5 + jolt(L, m + 40, 3)) * L.on]; };
const along = (L, B, u) => { const [m, s] = dip(L, B), v = 1 - u; return [v * v * B[0] + 2 * u * v * m + u * u * B[2], v * v * B[1] + 2 * u * v * ((B[1] + B[3]) / 2 + s) + u * u * B[3]]; };
// Broad blades that point up in a fan. Thin ones that droop would look like legs.
function fern(c, x, y, h, lean) { for (const d of [-.95, -.5, 0, .5, .95]) { const q = d + lean * 2, l = h * (1.1 - Math.abs(d) * .3), X = x + q * l * .75, Y = y - l * (1 - Math.abs(d) * .25), b = l * .2; c.moveTo(x - 1, y); c.quadraticCurveTo(x + q * l * .15 - b, y - l * .6, X, Y); c.quadraticCurveTo(x + q * l * .5 + b, y - l * .4, x + 1, y); } }
// A small basket of leaves on a short rope.
function basket(c, x, y, l, lean, k, z = 1) { const X = x + lean * l, Y = y + l; c.strokeStyle = k.rope; c.lineWidth = 1.1 * z; c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke(); c.fillStyle = k.fern; c.beginPath(); c.ellipse(X, Y, 3 * z, 1.8 * z, lean, 0, TAU); c.fill(); c.fillStyle = k.rope; c.beginPath(); c.arc(X, Y, 2.3 * z, lean, Math.PI + lean); c.fill(); }
const leaf = (c, x, y, a, r) => { c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.ellipse(x, y, r, r * .45, a, 0, TAU); };
V.LANDS[9] = {
  high: 54, sill: 38,
  far(c, L) {
    const k = hue(L), n = Math.round(L.lit * 10), lit = i => LIT.indexOf(i) < n; ridge(c, back, k.back);
    const G = c.createLinearGradient(0, -53, 0, -24); G.addColorStop(0, k.trunk + '00'); G.addColorStop(1, k.trunk); c.fillStyle = G;   // the trunks go up into haze
    for (const [x, w] of TRUNKS) { c.beginPath(); c.moveTo(x - w * .42, -60); c.quadraticCurveTo(x - w * .4, -14, x - w, 6); c.lineTo(x + w, 6); c.quadraticCurveTo(x + w * .4, -14, x + w * .42, -60); c.fill(); }
    ridge(c, floor, k.floor); HOMES.forEach(([x, y, w], i) => hut(c, x, y, w, k, L.p.glow, lit(i * 2), lit(i * 2 + 1)));
  },
  stir(c, L) {
    const k = hue(L); c.lineCap = 'round'; c.strokeStyle = k.rope; c.lineWidth = 2; c.beginPath(); for (const B of BRIDGES) { const [m, s] = dip(L, B); c.moveTo(B[0], B[1] + .8); c.quadraticCurveTo(m, (B[1] + B[3]) / 2 + s, B[2], B[3] + .8); } c.stroke();
    c.lineWidth = 1; c.beginPath(); for (const B of BRIDGES) { const [m, s] = dip(L, B); c.moveTo(B[0], B[1] - 4.4); c.quadraticCurveTo(m, (B[1] + B[3]) / 2 + s - 4.4, B[2], B[3] - 4.4); for (let i = 1; i < 6; i++) { const [x, y] = along(L, B, i / 6); c.moveTo(x, y); c.lineTo(x, y - 4.4); } } c.stroke();
    for (const [x, y, l, s] of POTS) basket(c, x, y, l, sway(L, x + s), k);
    basket(c, 206, -17, 6 - Math.cos(L.t * .35) * 3 * L.on, sway(L, 206) * .5, k, 1.1);   // one on a pulley, up and down all day
    c.fillStyle = k.fern; c.beginPath(); for (const [x, h] of FERNS) fern(c, x, floor(x) + 2, h, sway(L, x)); c.fill();
  },
  fly(c, L) {
    const k = hue(L), s = L.startle, was = c.globalAlpha;
    // a few leaves are always coming down; a slam shakes a flurry loose, thickest above it
    c.fillStyle = k.leaf; c.beginPath(); for (let i = 0; i < 8; i++) { const v = (L.t * (.045 + dice(i) * .02) + dice(i + 5)) % 1, y = -62 + v * 60; leaf(c, (dice(i + 11) * 430 + L.t * 1.5) % 430 - 15 + Math.sin(v * 14 + i) * 6, y, Math.sin(v * 14 + i + 1) * .9, 1.7 * Math.min(1, v * 6, (1 - v) * 6)); } c.fill();
    if (s < 4.5) { c.fillStyle = k.leaf2; c.beginPath(); for (let i = 0; i < 18; i++) { const v = s / (2.6 + dice(i + 40) * 1.9); if (v < 1) leaf(c, L.from + (dice(i + 60) - .5) * 260 + Math.sin(v * 9 + i) * 7, -58 + dice(i + 80) * 26 + v * 44, Math.sin(v * 11 + i) * 1.2, 2 * Math.min(1, v * 8, (1 - v) * 4)); } c.fill(); }
    // and small moths go up from the ferns, circle, and settle again
    if (s < 5) { c.globalAlpha = was * Math.min(1, s * 3, (5 - s) * .8) * .8; c.fillStyle = mix(L.p.mid, L.p.lit, .5); c.beginPath(); for (let i = 0; i < 7; i++) { const [X] = FERNS[i % 6], up = ease(s / 1.8) * (1 - ease((s - 3) / 2) * .6), x = X + Math.sin(s * 1.9 + i * 2) * 9 * up, y = floor(X) - 5 - up * (18 + dice(i + 3) * 20) + Math.sin(s * 5 + i) * 1.5, f = .7 + Math.abs(Math.sin(s * 15 + i)) * 1.8; c.moveTo(x, y + 1); c.lineTo(x - f, y - 1.3); c.lineTo(x, y); c.lineTo(x + f, y - 1.3); } c.fill(); c.globalAlpha = was; }
    if (L.cheer < 5) V.folk(c, L, [[1, .34], [1, .62], [2, .24], [2, .72], [3, .4], [4, .42]].map(([b, u]) => along(L, BRIDGES[b], u)), k.roof, L.p.glow);
    // glowing seeds rise for a wood set free
    if (L.won < 10) for (let i = 0; i < 8; i++) { const v = (L.won - dice(i) * 2.6) / 6.5; if (v <= 0 || v >= 1) continue; const x = 26 + i * 50 + Math.sin(v * 6 + i) * 7, y = floor(x) - 4 - v * 56; c.globalAlpha = was * Math.min(1, v * 6) * (1 - v); lamp(c, x, y, 1.4, L.p.glow); }
    c.globalAlpha = was;
  },
  // through a window: one far trunk, now and then a hut on it, and a fern. Nothing hangs here: a hook in a window looked like a trap
  pane(c, L, o) {
    const k = hue(L), d = o.n % 2 ? 1 : -1, x = -d * 8, n = Math.round(L.lit * 10); c.fillStyle = k.back; c.beginPath(); c.moveTo(-23, 0); c.lineTo(-23, -12 - o.n % 3 * 2); c.quadraticCurveTo(-10, -22, 2, -14); c.quadraticCurveTo(12, -20, 23, -13); c.lineTo(23, 0); c.fill();
    const G = c.createLinearGradient(0, -37, 0, -16); G.addColorStop(0, k.trunk + '00'); G.addColorStop(1, k.trunk); c.fillStyle = G; c.beginPath(); c.moveTo(x - 4, -50); c.quadraticCurveTo(x - 4, -12, x - 9, 0); c.lineTo(x + 9, 0); c.quadraticCurveTo(x + 4, -12, x + 4, -50); c.fill();
    c.fillStyle = k.floor; c.beginPath(); c.moveTo(-23, 0); c.lineTo(-23, -5); c.quadraticCurveTo(0, -10, 23, -4); c.lineTo(23, 0); c.fill();
    if (o.n % 3 !== 1) hut(c, x, -14, 12, k, L.p.glow, o.n % 10 < n, undefined);
  },
  peek(c, L, o) { const k = hue(L), d = o.n % 2 ? 1 : -1, a = sway(L, o.x + o.y); c.fillStyle = k.fern; c.beginPath(); fern(c, d * 9, -4, 10, a); c.fill(); }
};
})(globalThis);
