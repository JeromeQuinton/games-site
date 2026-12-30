// Mossback's great escape: she flops her chin on the end of the island like a tired dog, a petal lands on her nose, and her whole garden goes up in one gigantic sneeze.
// Every place and face is worked out from the second it is, so it looks the same at any frame rate and can be cut short at any moment. Units are measured from the finish line.
(function (root) {
const A = root.Art, { leaf, disc, folk, CREAM, INK } = A, TAU = Math.PI * 2, BLUE = '#2f6f8f', DEEP = '#1f4d6b', PALE = '#bfe8e0', RIM = '#8fd3d8', SPOT = '#4a93ad', GREEN = '#5aa84a', LIME = '#7fd06a', PINK = '#ff6fa5', COLS = [PINK, '#ff9d3c', '#ffd84f', '#ffffff', '#ff8ac0', LIME];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = u => (u = clamp(u), u * u * (3 - 2 * u)), out = u => 1 - Math.pow(1 - clamp(u), 3), mix = (a, b, u) => a + (b - a) * u, frac = v => v - Math.floor(v), h = (i, k) => frac(Math.sin(i * 12.99 + k * 78.23) * 43758.55);
// Keys: second, value, second, value... with a soft step between each two.
const at = (t, ...k) => { if (t <= k[0]) return k[1]; for (let i = 2; i < k.length; i += 2) if (t < k[i]) return mix(k[i - 1], k[i + 1], ease((t - k[i - 2]) / (k[i] - k[i - 2]))); return k[k.length - 1]; };
const pop = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.pow(1 - u, 2) * Math.cos(u * 9), ring = (u, f = 15, d = 5) => u < 0 ? 0 : Math.sin(u * f) * Math.exp(-u * d), hump = (t, a, b) => t <= a || t >= b ? 0 : Math.sin((t - a) / (b - a) * Math.PI);

// ---- the acting. One line for each thing she does; everything below is drawn from these numbers.
// up: how far below her place the back (b) and the head (y) still are. fill: breath held, 0 to 1. kick: the sneeze itself. wide, lid, shut, happy: her eyes. px, py: where she looks. cross: at her own nose.
const LAND = .95, BANG = 2.6;
function clean(t) {
  const q = t - BANG, sniff = [1.55, 1.82, 2.09].reduce((s, a, i) => s + [.26, .32, .42][i] * ease((t - a) / .13), 0) - .07 * (hump(t, 1.68, 1.84) + hump(t, 1.95, 2.11)), fill = q < 0 ? sniff : Math.max(0, 1 - q / .07), kick = q < 0 ? 0 : clamp(q / .07) * (1 - ease((q - .3) / .3));
  return { t, land: LAND, bang: BANG, soft: 1, up: d => 17 * (1 - out((t - d) / .62)), y: t < .68 ? at(t, .12, 24, .54, -4.4, .68, -4.4) : -4.4 * (1 - Math.pow(clamp((t - .68) / (LAND - .68)), 2)), fill, kick, thump: ring(t - LAND, 17, 5.5), back: hump(t, 3, 3.42), settle: ring(t - 3.42, 16, 7) * .5, pant: at(t, .9, 0, 1, 1, 1.38, 1, 1.5, 0), breath: at(t, 4.2, 0, 4.55, 1, 4.68, 1, 5.05, -.35, 5.4, 0),
    open: at(t, .2, .1, .5, .55, .9, .3, LAND, .12, 1.04, .4, 1.36, .4, 1.46, .06, 2.1, .06, 2.24, .3, 2.54, .34) * (q < 0 ? 1 : 0) + kick + (q > 0 ? at(t, 3.1, .34, 3.9, .26, 4.1, 0) : 0), smile: at(t, .9, .3, 1.4, .3, 1.5, 0, 3.9, 0, 4.2, 1),
    lid: at(t, .8, 0, LAND, .62, 1.12, .36, 1.4, .3, 1.46, 0, 2.05, .1, 2.2, .5) * (q < 0 ? 1 : 0) + hump(t, 3.36, 3.5) + hump(t, 3.56, 3.7) + at(t, 4.15, 0, 4.3, .3, 5, .3, 5.2, 0), shut: t > 2.24 && t < 3.08, happy: t > 4.6 && t < 5.2, wide: at(t, 1.4, 0, 1.47, .5, 1.6, 0, 3.08, 0, 3.1, 1, 3.95, .7, 4.1, 0, 5.2, 0, 5.28, .8), cross: at(t, 1.4, 0, 1.47, 1, 2.6, 1, 2.61, 0, 5.2, 0, 5.24, 1),
    px: at(t, .7, -.2, 1.05, -1, 3.1, -.1, 3.7, -.1, 3.8, .5, 4.02, .5, 4.14, -1), py: at(t, .7, -.4, 1.05, .45, 3.1, 0, 3.7, 0, 3.8, -1, 4.02, -1, 4.14, .4), brow: at(t, .3, 1, .8, 1, LAND, -.2, 1.4, -.1, 1.47, 1, 2.1, 1.2, 2.3, 1.7, 2.59, 1.9, 2.61, -1, 3.05, -.6, 3.1, 1.6, 3.9, 1.3, 4.2, .2, 5.2, .2, 5.26, 1.3), nose: t < BANG ? at(t, 1.3, 0, 1.44, 1) * 1 : t > 5 ? 1 : 0, bald: q > .05, edge: q > .28 ? -99 : mix(41, -11, clamp((q - .05) / .22)), grow: 4.15, shy: 0 };
}
function bumped(t) {
  const q = t - 1.6, fill = q < 0 ? .3 * ease((t - 1.05) / .16) + .3 * ease((t - 1.32) / .14) : Math.max(0, .6 - q / .1), kick = q < 0 ? 0 : clamp(q / .06) * .32 * (1 - ease((q - .1) / .2));
  return { t, land: .8, bang: 1.6, soft: .5, up: d => 17 * (1 - out((t - d) / .6)), y: t < .55 ? at(t, .1, 24, .46, -3.4, .55, -3.4) : -3.4 * (1 - Math.pow(clamp((t - .55) / .25), 2)), fill, kick, thump: ring(t - .8, 17, 6) * .6, back: 0, settle: 0, pant: at(t, .7, 0, .82, 1, .98, 1, 1.05, 0), breath: at(t, 2.3, 0, 2.6, .5, 3, 0),
    open: at(t, .2, .1, .4, .4, .8, .16, .95, .3, 1.06, .05, 1.5, .16) * (q < 0 ? 1 : 0) + kick, smile: at(t, .8, .3, 1, 0, 1.9, 0, 2.2, .5), lid: at(t, .7, 0, .8, .5, 1, .2, 1.05, 0) + hump(t, 1.9, 2.04) + at(t, 2.1, 0, 2.3, .2), shut: t > 1.46 && t < 1.8, happy: false, wide: at(t, 1.8, 0, 1.82, .6, 2.1, 0), cross: at(t, .98, 0, 1.04, 1, 1.6, 1, 1.61, 0),
    px: at(t, .6, -.2, .8, -1, 1.9, -.9, 2.1, .9, 2.55, .9, 2.68, -1), py: at(t, .6, -.4, .8, .45, 1.9, .3, 2.1, .5, 2.55, .5, 2.68, .3), brow: at(t, .5, 1, .8, 0, 1.04, 1, 1.5, 1.5, 1.61, -.4, 1.82, 1.2), nose: at(t, .9, 0, 1.02, 1) * (q < 0 ? 1 : 0), bald: false, grow: 99, shy: at(t, 1.85, 0, 2.2, 1) };
}
// Calm motion: the same story told slowly, with no jolt, no rush of petals and no wash of light.
function quiet(t, all) {
  const B = all ? 2.7 : 1.9, N = all ? 1.2 : 1.1, q = t - B, fill = .5 * ease((t - B + 1.1) / .9) * (1 - ease(q / .5)), kick = .3 * ease(q / .25) * (1 - ease((q - .35) / .6));
  return { t, land: 9, bang: B, soft: 0, up: () => 17 * (1 - ease(t / 1.3)), y: 22 * (1 - ease(t / 1.35)), fill, kick, thump: 0, back: 0, settle: 0, pant: 0, breath: all ? at(t, 4, 0, 4.6, .6, 5.3, 0) : 0, open: .05 + fill * .3 + kick, smile: at(t, 0, .4, B - 1, .4, B - .6, 0, B + .8, 0, B + 1.3, 1), lid: at(t, 0, .2, 1.2, .3, 1.6, .1, B - .5, .3, B - .1, 1, B + .5, 1, B + .9, .2), shut: false, happy: all && t > 4.7, wide: 0, cross: at(t, N + .2, 0, N + .45, 1, B - .1, 1, B + .4, 0),
    px: -.9, py: .4, brow: at(t, 0, .3, B - .3, 1.2, B + .4, .2), nose: ease((t - N) / .4) * (q < 0 ? 1 : 0), bald: false, grow: 99, shy: 0 };
}
const act = E => E.calm ? quiet(E.t, E.clean) : E.clean ? clean(E.t) : bumped(E.t);

// ---- small drawings, painted once and used again: a flower and three trees, as in the chase.
const kept = {}, sprite = (key, w, hh, k, f) => { if (kept[key]) return kept[key]; const c = A.canvas(w * k, hh * k), g = c.getContext('2d'); g.scale(k, k); g.lineCap = g.lineJoin = 'round'; f(g); return kept[key] = c; };
const flower = c => sprite('f' + c, 4, 4, 32, g => { g.translate(2, 2); for (let i = 0; i < 6; i++) leaf(g, 0, 0, 1.9, .95, i * TAU / 6, c, '#ffffff66'); disc(g, 0, 0, .52, CREAM); });
const tree = (c, n) => sprite('t' + c, 9, 11, 26, g => { g.translate(4.5, 10.5); g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(.5, -n * .4, 0, -n); g.stroke(); const B = [[-1.8, .5, 2.1], [1.6, .6, 1.9], [0, -.8, 2.4]]; for (const [a, b, r] of B) disc(g, a, b - n, r + .32, INK); for (const [a, b, r] of B) disc(g, a, b - n, r, c); disc(g, .5, -1.5 - n, .95, '#ffffff44'); disc(g, -1.6, .1 - n, .55, '#ffffff33'); });
const TREES = [['#6fc25a', 5.6], ['#4fa94f', 7], ['#7fd06a', 5]];
const stamp = (g, im, x, y, r, a, w = 4, hh = 4, ox = .5, oy = .5) => { g.save(); g.translate(x, y); g.rotate(a); g.drawImage(im, -w * r * ox, -hh * r * oy, w * r, hh * r); g.restore(); };
// A petal added to the path being drawn, so all of one colour are filled together.
const petal = (g, x, y, l, w, a) => { const c = Math.cos(a) * l, s = Math.sin(a) * l, nx = -s / l * w, ny = c / l * w, m = .5; g.moveTo(x, y); g.quadraticCurveTo(x + c * m + nx, y + s * m + ny, x + c, y + s); g.quadraticCurveTo(x + c * m - nx, y + s * m - ny, x, y); };
// The eight are painted one a frame while the camera eases out, so none of it is felt.
const warm = () => { const n = Object.keys(kept).length; if (n < 5) flower([PINK, '#ff9d3c', '#ffd84f', '#ffffff', '#ff8ac0'][n]); else if (n < 8) tree(...TREES[n - 5]); };
const PLANTS = [[-9.5, 1, 1, .8], [-6.6, 0, 0, .62], [-3.6, 1, 2, 1], [-.6, 0, 1, .74], [2.5, 1, 0, 1.1], [5, 0, 2, .84], [7.6, 1, 1, 1], [10, 0, 1, .82], [12.5, 1, 4, 1.15], [14.8, 0, 0, .8], [16.9, 1, 2, .9], [31, 1, 0, 1], [34, 0, 1, .66], [37.4, 1, 1, .9]]; // how far along, flower or tree, which, how big

// ---- where her back is at x: a great hill behind the village, that heaves, swells and wobbles.
const crest = (P, x) => { const f = Math.pow(Math.max(0, Math.sin(clamp((x + 17) / 62) * Math.PI)), .72), d = Math.abs(x - 24), u = P.t - P.land - d * .016, v = P.t - P.bang - d * .008; return 9 - 16.4 * f * (1 + P.fill * .15 + P.breath * .03) + P.up(Math.abs(x - 6) * .009) + f * P.soft * (ring(u, 15, 4.5) * 1.1 - ring(v, 17, 4) * 1.5); };
const HX = E => Math.min(25, 3.2 + .65 * (19 + 6) * (E.R - E.L) / (E.B - E.T) - 8.4);

function back(g, E, P, G) {
  const y0 = G(10), x0 = Math.max(-17, E.L - 1), x1 = Math.min(45, E.R + 1), T = E.time, Y = x => y0 + crest(P, x), n = 30, wag = Math.sin(T * (P.smile > .5 ? 9 : 5)) * (P.fill > .5 ? .1 : 1);
  // Tail and far wing first: they are the ends of her, seen over the hill of her own back.
  const ty = Y(-13) + 1, lift = P.up(.25) * .3;
  for (const [w, c] of [[2.9, INK], [2, BLUE]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-9, ty + 1); g.bezierCurveTo(-15, ty + 1, -17.5, ty - 3 + lift, -15.5 + wag * .9, ty - 7.5 + lift); g.stroke(); }
  { const x = -15.5 + wag * .9, y = ty - 7.4 + lift; for (const [k, c] of [[.45, INK], [0, SPOT]]) { g.fillStyle = c; g.beginPath(); for (const s of [-1, 1]) petal(g, x - s * k * .4, y + k, 4.4 + k * 2, 2.1 + k * 1.6, -Math.PI / 2 + s * .75 + wag * .22); g.fill(); } }
  if (E.R > 33) { const f = Math.sin(T * 2.2) * .8 - P.kick * 5 + P.fill * 2, by = Y(35) + 5; for (const [k, c] of [[.45, INK], [0, DEEP]]) { g.fillStyle = c; g.beginPath(); g.moveTo(30 - k, by); g.bezierCurveTo(33 - k, by - 8 - k, 37, by - 11 - f - k, 46 + k, by - 13 - f - k); g.bezierCurveTo(43 + k, by - 7, 44 + k, by - 2, 42 + k, by + 4); g.fill(); } g.strokeStyle = '#3a7891'; g.lineWidth = .32; g.beginPath(); for (let i = 0; i < 4; i++) { g.moveTo(33 + i * 2.3, by - .5); g.quadraticCurveTo(36 + i * 1.6, by - 6 - f * .5, 43.4 - i * .2, by - 11.2 - f + i * 3); } g.stroke(); }
  // The garden grows out from behind the top of her back.
  const edge = P.edge == null ? 99 : P.edge, off = clamp((P.t - P.bang) / .26); if (edge > -12) for (const [px, fl, c, s] of PLANTS) { if (px > edge || px < x0 - 3 || px > x1 + 3) continue; const y = Y(px) + .5 - (P.kick > 0 && E.clean ? off * off * (E.calm ? 0 : 9) : 0), lag = P.t - P.land - Math.abs(px - 24) * .016, a = Math.sin(T * 2 + px) * .05 + P.soft * ring(lag - .08, 13, 3.6) * .4 + P.fill * .2 * (1 + .25 * Math.sin(P.t * 34 + px) * (P.t < P.bang - .28 ? 1 : 0)) - P.kick * .8, k = s * .86 * (1 + P.fill * .1);
    if (fl) { const l = 3.1 * k, tx = px + Math.sin(a) * l, yy = y - Math.cos(a) * l; g.strokeStyle = INK; g.lineWidth = .5; g.beginPath(); g.moveTo(px, y); g.quadraticCurveTo(px, y - l * .6, tx, yy); g.stroke(); stamp(g, flower(COLS[c]), tx, yy, 1.02 * k, T * .5 + px); }
    else stamp(g, tree(...TREES[c]), px, y, k, a, 9, 11, .5, 10.5 / 11); }
  const hill = dy => { g.beginPath(); g.moveTo(x0, y0 + 12); for (let i = 0; i <= n; i++) { const x = mix(x0, x1, i / n); g.lineTo(x, Y(x) + dy); } g.lineTo(x1, y0 + 12); g.closePath(); };
  g.fillStyle = INK; hill(-.45); g.fill(); g.fillStyle = BLUE; hill(0); g.fill(); g.fillStyle = '#275c7b'; hill(9.5); g.fill();
  // Lit from above: a band of moss, or the bare patch where it was.
  const band = (a, b, d, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 14; i++) { const x = mix(a, b, i / 14); i ? g.lineTo(x, Y(x)) : g.moveTo(x, Y(x)); } for (let i = 14; i >= 0; i--) { const x = mix(a, b, i / 14), u = i / 14; g.lineTo(x, Y(x) + d * Math.pow(Math.sin(u * Math.PI), .6) * (1 + (i % 2) * .22)); } g.closePath(); g.fill(); };
  if (P.bald) { band(-8, 40, 2.4, SPOT); band(-4, 36, 1.1, RIM); g.fillStyle = DEEP; g.beginPath(); for (const [px] of PLANTS) { const y = Y(px) + 1; g.moveTo(px + .55, y); g.ellipse(px, y, .55, .28, 0, 0, TAU); } g.fill(); }
  if (edge > -9) { band(-11, Math.min(41, edge), 2.6, GREEN); band(-10, Math.min(40, edge), 1.5, LIME); }
  g.globalAlpha = .55; g.fillStyle = SPOT; g.beginPath(); for (const [x, d, r] of [[-7, 4.6, .7], [-4, 6.2, 1], [0, 4.6, 1.2], [4.6, 5.2, .8], [7, 4, .6], [10.8, 4.4, 1.3], [13, 5.8, .7], [16.4, 4.2, .9], [19, 6, 1.4], [35, 5, 1.2], [38, 7, .9]]) { const y = Y(x) + d; g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill(); g.globalAlpha = 1;
  // A gleam on the bald place.
  { const u = (P.t - 3.72) / .42; if (P.bald && u > 0 && u < 1) { const x = 9.5 + u * 1.5, y = Y(x) + .2, r = 2.8 * Math.sin(u * Math.PI); g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + u * .6, q = i % 2 ? r * .2 : i % 4 ? r * .7 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); } }
  // New shoots, one after another.
  if (P.t > P.grow) [[-2, 0], [2.6, 1], [6.8, 0], [11.2, 1], [14.6, 0], [17, 0]].forEach(([x, b], i) => { if (E.lite && i % 2) return; const u = pop((P.t - P.grow - .13 * i) / .42); if (u) shoot(g, x, Y(x) + .3, 1.5 * u, b && P.t > P.grow + .7 ? pop((P.t - P.grow - .7 - i * .05) / .3) : 0, Math.sin(T * 3 + i) * .1); });
}
function shoot(g, x, y, s, bud, a) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.strokeStyle = INK; g.lineWidth = .42; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -.9); g.stroke(); for (const [k, c] of [[.16, INK], [0, LIME]]) { g.fillStyle = c; g.beginPath(); petal(g, k * .6, -.8 + k, 1.25 + k * 1.6, .62 + k, -.6); petal(g, -k * .6, -.8 + k, 1.25 + k * 1.6, .62 + k, Math.PI + .6); g.fill(); } g.restore(); if (bud) stamp(g, flower(PINK), x + Math.sin(a) * 1.8 * s, y - 1.7 * s, .5 * bud, a); }

// ---- her head, chin down on the end of the island, looking back at you. Its own units: 0, 0 is where the chin rests.
function head(g, E, P, G, hx) {
  const T = E.time, k = P.kick, f = P.fill, tremble = P.t > P.bang - .26 && P.t < P.bang && P.soft ? Math.sin(P.t * 90) * .07 * f : 0, pant = P.pant * Math.sin(P.t * 21), size = E.clean ? .86 : .76;
  g.save(); g.translate(hx + f * 1.5 - k * 3.2 + tremble, G(22) + .1 + P.y - f * .9 + k * .5 - P.back * 1.5 - P.breath * .55 + pant * .1); g.rotate(f * .2 - k * .17 + P.y * -.012 + P.back * .06 + P.shy * .07);
  const sq = P.thump * .16 + P.settle * .1; g.scale(size * (1 + sq + f * .07 + k * .12), size * (1 - sq + f * .1 - k * .03 + P.breath * .02 + pant * .012));
  const jaw = P.open * 5.6, ch = f * .9, m = P.open;
  const skull = q => { g.beginPath(); g.moveTo(-9 - q - ch * .4, -3.4); g.bezierCurveTo(-10 - q, -7.4, -8 - q, -11.6 - q, -2.6, -12.9 - q); g.bezierCurveTo(2.6, -14 - q, 8.6 + q, -12.4 - q, 11 + q, -8); g.bezierCurveTo(13.4 + q, -3, 12.6 + q, 2.6 + q, 8.6, 4.4 + q + jaw * .2); g.bezierCurveTo(5.4, 5.6 + q + jaw * .5, 2.8, 4.6 + q + jaw, 1.2, 1 + q + jaw); g.bezierCurveTo(-1, .6 + q + jaw, -4, .7 + q + jaw, -6, .5 + q + jaw * .8); g.bezierCurveTo(-8.4 - q, .2 + q + jaw * .4, -9 - q, -1.4, -9 - q - ch * .4, -3.4); g.closePath(); };
  g.fillStyle = INK; skull(.45); g.fill(); g.fillStyle = BLUE; skull(0); g.fill(); g.save(); g.clip();
  // Moss on her brow, a pale chin with its long folds, freckles.
  if (!P.bald) { g.fillStyle = GREEN; g.beginPath(); g.ellipse(2.6, -13.6, 8.6, 2.7, .1, 0, TAU); g.fill(); g.fillStyle = LIME; g.beginPath(); g.ellipse(2.6, -14.3, 8.4, 2.5, .1, 0, TAU); g.fill(); } else { g.fillStyle = SPOT; g.beginPath(); g.ellipse(2.6, -13.4, 7.6, 1.9, .1, 0, TAU); g.fill(); g.fillStyle = RIM; g.beginPath(); g.ellipse(1.4, -12.6, 2.6, .42, -.02, 0, TAU); g.fill(); }
  g.fillStyle = PALE; g.beginPath(); g.moveTo(-10.5, -2.6); g.bezierCurveTo(-5, -1.2, 3, -.4, 9.6, -4.4); g.quadraticCurveTo(12.5, 4, 6, 14); g.lineTo(-11, 12); g.closePath(); g.fill();
  g.strokeStyle = '#8cc6c6'; g.lineWidth = .32; g.beginPath(); for (let i = 0; i < 5; i++) { g.moveTo(-8.6 + i * .5, -.6 + i * .62 + jaw * .5); g.bezierCurveTo(-3, .4 + i * .7 + jaw * .8, 4, 1 + i * .9 + jaw * .6, 10 - i * .6, -2.4 + i * 1.5); } g.stroke();
  g.globalAlpha = .55; g.fillStyle = SPOT; g.beginPath(); for (const [x, y, r] of [[7.6, -9.4, 1.1], [9.6, -6.8, .7], [6.8, -5, .5], [-8, -7, .55], [-.6, -11, .6]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill(); g.globalAlpha = 1;
  // Blushing cheeks, brighter when she is bashful.
  g.fillStyle = '#ff9db5'; g.globalAlpha = .4 + P.shy * .5 + (P.happy ? .3 : 0); g.beginPath(); g.ellipse(6.6 + ch * .3, -4.9, 1.7 + ch * .6, 1, -.2, 0, TAU); g.moveTo(-6.4, -5.2); g.ellipse(-7.6, -5.2, 1.2, .8, 0, 0, TAU); g.fill(); g.globalAlpha = 1; g.restore();
  // Mouth.
  const o = clamp(f * .75 * clamp(m * 5) + (P.t > P.bang ? P.wide * .9 : 0)), L = -8.2 + o * 1.7, R = 7.2 - m * .6 - o * 5.6, ly = -2.9 + o * .3, ry = -4 + o * 1.2; g.strokeStyle = g.fillStyle = INK; g.lineWidth = .5;
  if (m > .03) { g.beginPath(); g.moveTo(L, ly); g.bezierCurveTo(-5 - o, ly + .9 - m * 1.6 - o * 2, 3 - o * 1.6, ly + 1.2 - m * 1.6 - o * 2, R, ry); g.bezierCurveTo(R - .4 + o * .3, ry + m * 8, 1.6 - o, ly + 1 + m * 8.8, -3, ly + .8 + m * 8.4); g.bezierCurveTo(-7.4, ly + .6 + m * 7, L - .2, ly + m * 3, L, ly); g.closePath(); g.fill(); g.stroke(); if (m > .1) { const w = clamp(m * 2) * 3.6; g.fillStyle = '#ff7a8f'; g.beginPath(); g.ellipse(-1.8 - P.pant * 1.2, ly + .9 + m * 6.6 + pant * .15, w, m * 1.5 + P.pant * .5, .05, 0, TAU); g.fill(); if (m > .6) { g.beginPath(); g.ellipse(-.6, ly + 1.1 - m * .5, .55, 1.3 * m, Math.sin(P.t * 60) * .3, 0, TAU); g.fill(); } } }
  else { const s = P.smile; g.beginPath(); g.moveTo(L, ly - s * .5); g.bezierCurveTo(-4, ly + 1.2 + s * .8, 3, ly + 1.7 + s * .9, R + s * .3, ry - s * .7); g.stroke(); g.beginPath(); g.moveTo(R - .7 + s * .3, ry - 1 - s * .7); g.quadraticCurveTo(R + .7 + s * .3, ry - .4 - s * .7, R + .5 + s * .3, ry + .8 - s * .7); g.stroke(); }
  // Nose: two nostrils that flare with every sniff.
  const n = 1 + f * .75 + Math.max(0, k) * .4 + Math.max(0, -P.breath) * 1.2, wr = P.shut ? .5 : 0; g.fillStyle = INK; g.beginPath(); g.ellipse(-5.6, -5.2 - f * .3, .42 * n, .62 * n, .5, 0, TAU); g.moveTo(-2, -5); g.ellipse(-2.6, -5 - f * .3, .5 * n, .68 * n, -.4, 0, TAU); g.fill();
  if (wr) { g.lineWidth = .3; g.beginPath(); for (const d of [0, .9]) { g.moveTo(-5, -7.4 - d); g.quadraticCurveTo(-3.9, -7.9 - d, -2.8, -7.3 - d); } g.stroke(); }
  eye(g, P, -6, -8.8, 1.72, -1); eye(g, P, 2.3, -8.2, 2.25, 1);
  if (P.nose > .5 && P.nose <= 1) { const b = P.t > 5 ? P.t - 5.2 : P.t - P.bang + 1.18, j = b > 0 ? ring(b, 20, 7) * .4 : 0; if (P.t < 5 || P.t > 5.2) stamp(g, flower(PINK), -4, -6.7 - Math.abs(j), .66, .3 + j); }
  // Petals that came down on her own head, and the first shoot there.
  if (P.bald) { for (const [c, S] of [[PINK, [[-1.4, -13.1, .1], [4.4, -13.2, 3.4], [7.4, -12, .7]]], ['#ffd84f', [[1.6, -13.5, 2.9], [9.4, -10.4, 1.1]]]]) { g.fillStyle = c; g.beginPath(); S.forEach(([x, y, a], i) => { if (P.t > 3.6 + i * .22 + (c === PINK ? 0 : .12)) petal(g, x, y, 1.3, .7, a); }); g.fill(); } const u = pop((P.t - P.grow - .1) / .42); if (u) shoot(g, .4, -13.2, 1.7 * u, pop((P.t - P.grow - .62) / .3), Math.sin(T * 3) * .1); }
  g.restore();
}
function eye(g, P, x, y, r, s) {
  const b = P.brow; g.save(); g.translate(x, y); g.strokeStyle = INK; g.lineWidth = .55;
  if (P.shut) { g.lineWidth = .7; g.beginPath(); g.moveTo(-s * r * .8, -r * .75); g.lineTo(s * r * .75 * -1 + s * r * 1.5, 0); g.lineTo(-s * r * .8, r * .7); g.stroke(); }
  else if (P.happy || P.lid > .8) { g.lineWidth = .65; g.beginPath(); g.arc(0, -r * .35, r * .95, .25, Math.PI - .25); g.stroke(); }
  else { const w = 1 + P.wide * .16, R = r * w, l = clamp(P.lid), cx = P.cross, px = mix(P.px * .36, s * -.52, cx) * R, py = mix(P.py * .36, .42, cx) * R, pr = R * mix(.5, .3, P.wide * (1 - cx * .5)); disc(g, 0, 0, R + .32, INK); disc(g, 0, 0, R, CREAM); disc(g, px, py, pr, INK); disc(g, px + pr * .34, py - pr * .36, pr * .33, '#ffffff');
    if (l > .02) { g.save(); g.rotate(s * .26 * (1 - P.open * .3)); const yy = -R + l * 2 * R, a = Math.asin(clamp(yy / R, -1, 1)); g.fillStyle = '#28617f'; g.beginPath(); g.arc(0, 0, R + .05, Math.PI - a, TAU + a); g.closePath(); g.fill(); const w = Math.cos(a) * (R + .15); g.beginPath(); g.moveTo(-w, yy); g.quadraticCurveTo(0, yy + .3, w, yy); g.stroke(); g.restore(); } }
  const by = -r * 1.32 - b * .55 - P.wide * .5; g.lineWidth = .6; g.beginPath(); g.moveTo(-r * .95, by + (s < 0 ? .5 : -b * .25)); g.quadraticCurveTo(0, by - .75, r * .95, by + (s < 0 ? -b * .25 : .5)); g.stroke(); g.restore();
}

// ---- the village in the draught
// Three neighbours who hold on to the finish poles: pulled one way by the sniffs, blown the other by the sneeze.
function holders(g, E, P, G) {
  const T = E.time, w = E.clean && P.soft ? P.fill - (P.t > P.bang ? 1.15 * at(P.t, P.bang, 0, P.bang + .1, 1, 3.15, 1, 3.5, 0) : 0) : 0, a = clamp(Math.abs(w) * 1.5), s = Math.sign(w) || 1;
  [[-2, 0, 0, 2.6], [-2, 1, 2, 2.6], [4, 0, 1, 3.4]].forEach(([x, link, k, hh], i) => { const u = pop((P.t - .12 - i * .12) / .3); if (!u || i && E.lite || x > 0 && !E.clean) return; const y = G(x) + .1, e = ease(a), jump = Math.max(0, P.thump) * 2.2, fl = Math.sin(P.t * 30 + i * 1.4 + link) * .13 * e, reach = 1.75 + link * 1.75, gx = x + (x > 0 ? 1.1 : -1.1 - link * 1.3), gy = y - jump, ax = x + s * reach, ay = y - hh + Math.sin(P.t * 26 + i) * .16 * (1 + link * 2) - link * .1; g.save(); g.translate(mix(gx, ax, e), mix(gy, ay, e)); g.rotate((-s * Math.PI / 2 + fl) * e); g.scale(u * .95, u * .95); folk(g, 0, 0, k, T + i, 1); g.restore(); });
}
// Long grass that leans in with each sniff and is blasted flat by the sneeze.
function grass(g, E, P, G) {
  const lean = P.fill * .9 * (P.soft ? 1 : .4) - (P.t > P.bang ? P.soft * 1.45 * at(P.t, P.bang, 0, P.bang + .08, 1, 3.1, 1, 3.6, 0) - ring(P.t - 3.6, 9, 3) * .4 : 0) + ring(P.t - P.land, 14, 4) * .4 * P.soft, up = ease(P.t / .5), n = E.lite ? 26 : 54, x0 = Math.max(-14, E.L); g.strokeStyle = '#fff08a'; g.lineWidth = .2; g.beginPath();
  for (let i = 0; i < n; i++) { const x = mix(x0, 25, (i + h(i, 1) * .8) / n), y = G(x) + .1, l = (.7 + h(i, 2) * .8) * up, a = lean + Math.sin(P.t * 20 + x) * .08 * Math.abs(lean) + (h(i, 3) - .5) * .5; g.moveTo(x, y); g.quadraticCurveTo(x, y - l * .6, x + Math.sin(a) * l, y - Math.max(.1, Math.cos(a)) * l); } g.stroke();
}
// The tops of the things that petals can lie on: the finish arch, the tent and the camp's awning.
const top = (G, x) => { const y = G(5.5); if (x > -3 && x < 5) return G(0) - 6 - 1.6 * Math.sin((x + 3) / 8 * Math.PI); if (x > 7.4 && x < 11.1) return y - 5 + Math.abs(x - 9.25) * 1.75; if (x > 11.9 && x < 18.8) return y - 5.15 - .95 * Math.sin((x - 11.9) / 6.9 * Math.PI); return G(x); };
function snow(g, E, P, G) {
  const s0 = P.bang + .35, n = E.calm ? (E.lite ? 14 : 44) : E.clean ? (E.lite ? 16 : 72) : 0; if (P.t < s0 || !n) return; const u = ease((P.t - s0 - .5) / 1.7);
  // A quilt of blossom that thickens on the roofs and the road.
  if (u) for (const [c, k] of [['#ff8ac0', 1], ['#ffc4de', .5]]) { g.fillStyle = c; g.beginPath(); for (const [a, b] of [[-2.9, 4.9], [7.6, 10.9], [12, 18.7], [Math.max(-14, E.L), 20]]) { const road = b === 20, m = road ? 40 : 14; g.moveTo(a, (road ? G(a) : top(G, a)) + .12); for (let i = 0; i <= m; i++) { const x = mix(a, b, i / m), y = road ? G(x) : top(G, x); g.lineTo(x, y + .1 - u * k * (road ? .7 : .95) * (.75 + .5 * Math.abs(Math.sin(x * 2.1))) * Math.min(1, Math.sin(i / m * Math.PI) * 5)); } for (let i = m; i >= 0; i--) { const x = mix(a, b, i / m); g.lineTo(x, (road ? G(x) : top(G, x)) + .14); } } g.fill(); }
  for (let c = 0; c < 4; c++) { g.fillStyle = COLS[[0, 2, 3, 4][c]]; g.beginPath(); for (let i = c; i < n; i += 4) { const x = i % 5 < 3 ? mix(-2.8, 18.6, h(i, 5)) : mix(Math.max(-14, E.L), 21, h(i, 6)), roof = i % 5 < 3, y = (roof ? top(G, x) : G(x)) - .05 - h(i, 7) * .22, land = s0 + .45 + h(i, 8) * 1.75, d = land - P.t, l = .95 + h(i, 9) * .5; if (d <= 0) { petal(g, x - l * .5, y, l, .42, (h(i, 4) - .5) * .9); continue; } const yy = y - d * (E.calm ? 5 : 7.5); if (yy < E.T - 1) continue; petal(g, x + Math.sin(d * 4 + i) * 1.2 * Math.min(1, d * 1.5) + d * 1.4, yy, l, .3 + .3 * Math.abs(Math.sin(d * 5 + i)), d * 4 + i); } g.fill(); }
}

// ---- the sneeze
const heart = (hx, G) => [hx - 5, G(20) - 3.4];
// Behind everything: the sky takes the colour of the blossom, with broad beams from her nose.
function wash(g, E, P, G, hx) {
  if (!E.clean || !P.soft) return; const q = P.t - P.bang; if (q > -.35 && q < 0) { g.globalAlpha = .3 * ease((q + .35) / .15); g.fillStyle = INK; g.fillRect(E.L, E.T, E.R - E.L, E.B - E.T); } if (q > 0 && q < 2.4) { const [x, y] = heart(hx, G), a = ease(q / .1) * (1 - ease((q - .5) / 1.9)); g.globalAlpha = a * .75; g.fillStyle = '#ff8ac0'; g.fillRect(E.L, E.T, E.R - E.L, E.B - E.T); g.globalAlpha = a * .7; g.fillStyle = '#ffd84f'; g.beginPath(); for (let i = 0; i < 14; i++) { const b = i * TAU / 14 + q * .25; g.moveTo(x, y); g.lineTo(x + Math.cos(b - .11) * 70, y + Math.sin(b - .11) * 70); g.lineTo(x + Math.cos(b + .11) * 70, y + Math.sin(b + .11) * 70); } g.fill(); } g.globalAlpha = 1;
}
// One huge flower opening out of the sneeze, petal behind petal, until it has gone past the edges of the screen and left her bare.
function bloom(g, E, P, G, hx) {
  const q = P.t - P.bang, [x, y] = heart(hx, G), far = 66, hole = far * Math.pow(clamp((q - .26) / .42), 1.6); if (q < .09 || q > .72) return;
  [[PINK, 0, 11], ['#ff9d3c', .045, 9], ['#ffd84f', .09, 8], ['#fff6de', .135, 7]].forEach(([c, d, n], i) => { const R = far * Math.pow(clamp((q - .09 - d) / .42), 1.25), r0 = hole * (1 + i * .02); if (R <= r0 + .1) return; const tw = i * .5 + q * (i % 2 ? .9 : -.7); g.fillStyle = c; g.beginPath(); for (let k = 0; k < n; k++) { const a = tw + k * TAU / n, b = a + TAU / n, r = R * .72; if (!k) g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.bezierCurveTo(x + Math.cos(a + .06) * R * 1.22, y + Math.sin(a + .06) * R * 1.22, x + Math.cos(b - .06) * R * 1.22, y + Math.sin(b - .06) * R * 1.22, x + Math.cos(b) * r, y + Math.sin(b) * r); } g.closePath(); if (r0 > .2) { g.moveTo(x + r0, y); g.arc(x, y, r0, 0, TAU, true); } g.fill(); });
}
// The garden itself, coming at you: every petal, flower and tree starts on her back and grows as it passes the camera.
function storm(g, E, P, G, hx) {
  const q = P.t - P.bang; if (q < 0 || q > 1.5) return; const [nx, ny] = heart(hx, G), mx = (E.L + E.R) / 2, my = (E.T + E.B) / 2, W = E.R - E.L, n = E.lite ? 30 : 114;
  const way = (i, z) => { const mouth = i % 3 === 0, x0 = mouth ? nx : mix(-10, 36, h(i, 11)), y0 = mouth ? ny : G(10) - 8.5, a = Math.PI + (h(i, 12) - .5) * (mouth ? 2.6 : 3.8), d = W * (.45 + h(i, 13) * .6), e = z * z * .75 + z * .25; return [x0 + (mx + Math.cos(a) * d - x0) * e, y0 + (my + Math.sin(a) * d * .62 - y0) * e - Math.sin(z * Math.PI) * 2.5]; };
  for (let c = 0; c < 6; c++) { g.fillStyle = COLS[c]; g.beginPath(); for (let i = c; i < n; i += 6) { const z = (q - h(i, 14) * .62) / (.5 + h(i, 15) * .3); if (z <= 0 || z >= 1) continue; const [x, y] = way(i, z), s = .7 + 3.2 * z * z; if (x < E.L - s || x > E.R + s || y < E.T - s || y > E.B + s) continue; petal(g, x, y, 1.5 * s, .75 * s, i + q * (5 + h(i, 16) * 6)); } g.fill(); }
  const m = E.lite ? 6 : 24; for (let i = 0; i < m; i++) { const z = (q - i / m * .55) / .62; if (z <= 0 || z >= 1) continue; const [x, y] = way(i % 5 === 4 ? i * 3 + 1 : i * 7 + 2, z), s = .8 + 2.3 * z * z; if (i % 5 === 4) stamp(g, tree(...TREES[i % 3]), x, y, .7 * s, i + q * 7, 9, 11); else stamp(g, flower(COLS[[0, 1, 2, 4][i % 4]]), x, y, .8 * s, i + q * 5); }
}
// A small sneeze: a dozen petals and a puff.
function tiny(g, E, P, G, hx) {
  const q = P.t - P.bang; if (q < 0 || q > 3) return; const [x, y] = heart(hx, G), n = E.calm && E.clean ? 0 : 12, slow = E.calm ? .55 : 1; for (let c = 0; c < 3; c++) { g.fillStyle = COLS[c]; g.beginPath(); for (let i = c; i < n; i += 3) { const u = q * slow - i * .012, a = 2.35 + h(i, 21) * .75, v = 13 + h(i, 22) * 15; if (u <= 0) continue; const k = (1 - Math.exp(-u * 2.6)) / 2.6, px = x + Math.cos(a) * v * k * 1.3, py = Math.min(G(px), y - Math.sin(a) * v * k + u * u * 2.2); petal(g, px, py, 1.6, .55 + .25 * Math.sin(u * 7 + i), py >= G(px) ? .2 : i + u * 4); } g.fill(); }
  if (q < .6 * (2 - slow)) { g.fillStyle = CREAM; g.globalAlpha = .7 * (1 - q / (.6 * (2 - slow))); g.beginPath(); for (let i = 0; i < 5; i++) { const px = x - 1 - q * (4 + i * 2.2) * slow, py = y + (i % 2 ? .7 : -.6) * (1 + q * 2), r = .5 + q * 1.6; g.moveTo(px + r, py); g.arc(px, py, r, 0, TAU); } g.fill(); g.globalAlpha = 1; }
}
// A few petals drifting down close to the camera, after the rush.
function near(g, E, P, hx) { const q = P.t - P.bang - (E.calm ? .5 : .75); if (q < 0) return; for (let c = 0; c < 3; c++) { g.fillStyle = COLS[[0, 2, 4][c]]; g.beginPath(); for (let i = c; i < (E.lite ? 3 : 15); i += 3) { const y = E.T - 3 - h(i, 31) * 13 + q * (E.calm ? 4.5 : 8 + i % 3), x = mix(E.L, hx - 5, (i + h(i, 32)) / 15) - q * 1.5 + Math.sin(q * 2.2 + i) * 1.6; if (y < E.T - 3 || y > E.B + 3) continue; petal(g, x, y, 2.5, .55 + .6 * Math.abs(Math.sin(q * 2.6 + i)), i + Math.sin(q * 2 + i) * 1.2); } g.fill(); } }
// Air: dust when her chin lands, streaks drawn up her nose by each sniff, and the long breath out.
function draught(g, E, P, G, hx) {
  const d = P.t - P.land; if (d > 0 && d < .75 && P.soft) { g.fillStyle = CREAM; g.globalAlpha = .75 * (1 - d / .75); g.beginPath(); for (let i = 0; i < 12; i++) { const x = hx - 7.6 - out(d / .7) * (1.5 + i * .85), y = G(17) - .3 - Math.sin(d * 3) * (i % 3) * .9, r = (.6 + (i % 4) * .28) * (.6 + d); g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill(); }
  if (P.soft && P.fill > 0 && P.t < P.bang) for (const a of E.clean ? [1.55, 1.82, 2.09] : [1.05, 1.32]) { const u = (P.t - a) / .24; if (u <= 0 || u >= 1) continue; g.strokeStyle = CREAM; g.globalAlpha = .8 * Math.sin(u * Math.PI); g.lineWidth = .24; g.beginPath(); for (let i = 0; i < 9; i++) { const y = G(12) - 1.5 - i * 1.15, x = mix(hx - 24 + i % 3 * 3, hx - 7, ease(u)), ny = G(20) - 6.4, k = (x - hx + 24) / 18, k2 = k + .22; const yy = v => mix(y, ny, clamp(v) * clamp(v)); g.moveTo(x, yy(k)); g.quadraticCurveTo(x + 1.5, yy(k + .1), x + 3 * (1 - k * .6), yy(k2)); } g.stroke(); }
  const b = P.t - 4.72; if (E.clean && P.soft && b > 0 && b < .95) { g.fillStyle = CREAM; g.globalAlpha = .6 * (1 - b / .95); g.beginPath(); for (let i = 0; i < 8; i++) { const u = out(b * 1.2 - i * .03), x = hx - 9 - u * (4 + i * 1.6), y = G(18) - 4 + u * 2.4 - (i % 3) * .7, r = .4 + u * (.7 + i % 3 * .25); g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill(); } g.globalAlpha = 1;
}
// The petal that starts it all, and the one that comes down on the courier at the end.
function lone(g, E, P, G, hx) {
  const s = E.clean ? .86 : .76, nx = hx - 4 * s, ny = G(22) - 6.4 * s, a = P.t - (P.bang - (E.clean ? P.soft ? 1.2 : 1.3 : .6)), d = -a, v = P.soft ? 9 : 4; if (d > 0 && d < .5) stamp(g, flower(PINK), nx + Math.sin(d * 5) * 1.8, ny - d * v, .57, d * 3);
  if (!E.clean || !P.soft) return; const e = 5.2 - P.t; if (e > 0 && e < 1.2) stamp(g, flower(PINK), nx + Math.sin(e * 5) * 1.8, ny - e * 9, .57, e * 3);
  const c = 4 - P.t, x = 3.2, y = G(3.2) - 3.05; if (c < 1) stamp(g, flower('#ffd84f'), x + (c > 0 ? Math.sin(c * 6) * 1.5 : 0), y - Math.max(0, c) * 9 - (c < 0 ? Math.abs(ring(-c, 14, 7)) * .4 : 0), .42, c > 0 ? c * 4 : .2 + ring(-c, 12, 5) * .3);
}

root.Escape.add('mossback', {
  len: [3, 5.5], view: E => { warm(); return 6 * ease((E.t + .6) / .6); },
  hop: E => { const t = E.t - (E.clean ? LAND : .8); return t > 0 && t < .3 ? Math.sin(t / .3 * Math.PI) * (E.clean ? .75 : .4) : 0; },
  cues: E => E.calm ? E.clean ? [[0, 'escape-moss-rise'], [1.7, 'escape-moss-sniff'], [2.7, 'escape-moss-puff'], [4.6, 'escape-moss-sigh']] : [[0, 'escape-moss-rise'], [1.9, 'escape-moss-puff']]
    : E.clean ? [[0, 'escape-moss-rise', .08, 0], [LAND, 'escape-moss-flop', .4, 30], [1.55, 'escape-moss-sniff', 0, 6], [1.82, 'escape-moss-sniff', 0, 8], [2.09, 'escape-moss-sniff', 0, 10], [BANG, 'escape-moss-sneeze', .5, 40], [4.68, 'escape-moss-sigh', 0, 0]]
    : [[0, 'escape-moss-rise', .05, 0], [.8, 'escape-moss-flop', .2, 16], [1.05, 'escape-moss-sniff', 0, 5], [1.32, 'escape-moss-sniff', 0, 5], [1.6, 'escape-moss-puff', .05, 8]],
  draw(g, E, layer) {
    const P = act(E), G = E.G, hx = HX(E);
    if (layer === 'far') { wash(g, E, P, G, hx); back(g, E, P, G); }
    if (layer === 'mid') { grass(g, E, P, G); snow(g, E, P, G); holders(g, E, P, G); head(g, E, P, G, hx); draught(g, E, P, G, hx); }
    if (layer === 'front') { lone(g, E, P, G, hx); if (E.clean && P.soft) { bloom(g, E, P, G, hx); storm(g, E, P, G, hx); } else tiny(g, E, P, G, hx); if (E.clean) near(g, E, P, hx); }
  } });
})(typeof window === 'undefined' ? globalThis : window);
