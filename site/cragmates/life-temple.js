// The Forgotten Temple at Dusk: a village on the next hill. A lamp is lit there after every wave, so the last wave has a whole street behind it.
(function (root) {
const V = root.Life, { mix } = root.Carved, { ease, dice, TAU, ridge } = V;
const hill = X => -9 - 5 * Math.sin(X * .0125 + .5) - 2 * Math.sin(X * .05 + 1), back = X => -17 - 6 * Math.sin(X * .017 + 3.6) - 2.5 * Math.sin(X * .061);
const HOMES = [[30, 9], [47, 7], [88, 10], [103, 8], [121, 9], [166, 8], [240, 8], [262, 10], [279, 7], [318, 9], [335, 11], [372, 8]], LIT = [6, 3, 10, 1, 7, 4, 0, 9, 2, 11, 5, 8];
const TREES = [[8, 13], [66, 11], [146, 14], [188, 11], [218, 13], [299, 12], [355, 13], [394, 12]], FLUES = [[88, 10, .1], [262, 10, .45], [335, 11, .8]];
const hue = L => ({ back: mix(L.p.far, L.p.sky[2], .5), hill: mix(L.p.far, L.p.dim, .35), tree: mix(L.p.dim, L.p.far, .2), wall: mix(L.p.far, L.p.dim, .75), roof: mix(L.p.dim, L.p.deep, .3) });
function home(c, x, y, w, k, lamp, z = 1) { const h = w * .62; c.fillStyle = k.wall; c.fillRect(x - w / 2, y - h, w, h + 3); c.fillStyle = k.roof; c.beginPath(); c.moveTo(x - w * .66, y - h); c.lineTo(x - w * .3, y - h - w * .5); c.lineTo(x + w * .3, y - h - w * .5); c.lineTo(x + w * .66, y - h); c.fill(); c.fillRect(x + w * .16, y - h - w * .72, w * .16, w * .4); if (lamp) { c.fillStyle = lamp + '40'; c.beginPath(); c.arc(x, y - h * .5, w * .55, 0, TAU); c.fill(); c.fillStyle = lamp; c.fillRect(x - w * .26, y - h * .72, w * .17, w * .26); c.fillRect(x + w * .1, y - h * .72, w * .17, w * .26); } }
function tree(c, x, y, h, lean, col) { c.fillStyle = col; c.save(); c.translate(x, y + 1); c.transform(1, 0, -lean, 1, 0, 0); c.fillRect(-.7, -h * .5, 1.4, h * .5); c.beginPath(); c.ellipse(0, -h * .68, h * .27, h * .36, 0, 0, TAU); c.fill(); c.restore(); }
const gale = (L, x) => L.startle < 1.6 ? Math.sin(L.startle * 13) * .16 * (1 - L.startle / 1.6) * Math.sign(x - L.from || 1) : 0;
const sway = (L, x) => (Math.sin(L.t * 1.1 + x * .05) * .05 + Math.sin(L.t * 2.3 + x) * .015) * L.on + gale(L, x) * L.on;
V.LANDS[1] = {
  far(c, L) { const k = hue(L), n = Math.round(L.lit * HOMES.length); ridge(c, back, k.back); ridge(c, hill, k.hill); HOMES.forEach(([x, w], i) => home(c, x, hill(x) + 1, w, k, LIT.indexOf(i) < n && L.p.glow)); },
  stir(c, L) { const k = hue(L); for (const [x, h] of TREES) tree(c, x, hill(x), h, sway(L, x), k.tree); },
  fly(c, L) {
    const smoke = mix(L.p.mid, L.p.lit, .4); for (const [x, w, s] of FLUES) V.smoke(c, L, x + w * .24, hill(x) - w * 1.3, 26, smoke, .22, s, .6);
    // swallows wheel over the roofs; a slam sends them up and away from it, and they drift back
    const s = L.startle, out = s < 5 ? ease(s * 2.4) * (1 - ease((s - 1.6) / 3.4)) : 0, cx = 200 + Math.sin(L.t * .13) * 130, cy = -40 + Math.sin(L.t * .21) * 6, side = Math.sign(cx - L.from) || 1; c.strokeStyle = mix(L.p.dim, L.p.deep, .45); c.lineWidth = 1.1; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < 7; i++) { const q = L.t * (.62 + dice(i) * .16) + i * .75, r = 26 + dice(i + 9) * 16, x = cx + Math.cos(q) * r * 1.5 + out * (side * 90 + (dice(i + 20) - .5) * 150), y = cy + Math.sin(q) * r * .28 - out * (10 + dice(i + 30) * 16); V.bird(c, x, y, 3.1, Math.sin(L.t * (out > .05 ? 22 : 9) + i * 2)); } c.stroke();
    V.folk(c, L, [[74, hill(74)], [112, hill(112)], [134, hill(134)], [205, hill(205)], [251, hill(251)], [290, hill(290)], [326, hill(326)]], hue(L).roof, L.p.glow);
    if (L.won < 9) for (let i = 0; i < 9; i++) { const v = (L.won - i * .28) / 6; if (v <= 0 || v >= 1) continue; c.globalAlpha = L.on * Math.min(1, v * 6) * (1 - v); const x = 40 + i * 41 + Math.sin(v * 5 + i) * 8, y = -12 - v * 52; c.fillStyle = L.p.glow + '50'; c.beginPath(); c.arc(x, y, 4.6, 0, TAU); c.fill(); c.fillStyle = L.p.glow; c.fillRect(x - 1.6, y - 2, 3.2, 4); }   // paper lanterns for a tower saved
  },
  // through a window: the same hills from lower down, a few roofs, one tree
  pane(c, L, o) { const k = hue(L), n = Math.round(L.lit * 9); c.fillStyle = k.back; c.beginPath(); c.moveTo(-23, 0); c.quadraticCurveTo(-8, -30 - o.n % 3 * 3, 23, -17); c.lineTo(23, 0); c.fill(); c.fillStyle = k.hill; c.beginPath(); c.moveTo(-23, -10); c.quadraticCurveTo(4, -17, 23, -9); c.lineTo(23, 0); c.lineTo(-23, 0); c.fill(); home(c, o.n % 2 ? -8 : 7, -12, 8, k, o.n < n && L.p.glow); if (o.n % 3 === 0) home(c, o.n % 2 ? 3 : -4, -12.5, 6, k, o.n + 3 < n && L.p.glow); },
  peek(c, L, o) { tree(c, o.n % 2 ? 11 : -11, -11, 14 + o.n % 3 * 2, sway(L, o.x), hue(L).tree); }
};
})(globalThis);
