// What makes a champion look like one: a carved gold crest behind it, a gold plinth under it with a jewel in its own colour, and a slow glow. Drawing only: the rule is CHAMPION in core.js.
// Each piece is painted once and then moved about as a picture. Loads after second.js, so no other part is numbered differently.
(function (root) {
const C = root.Carved, { solid, hew, slab, shine, part, set, TAU } = C, GOLD = '#ffc93c', DEEP = '#e09a1c';
// A jewel for each mate, in the colour people know it by.
const JEWEL = ['#ff9a2e', '#3fe08a', '#4fd8ff', '#ff6fa8', '#35c9b4', '#ff4a2a', '#ff7a4a', '#ff4f5e', '#3f7dff', '#8a5cff', '#5f74ff'];
const Y = -31, at = (a, r) => [Math.cos(a) * r, Y + Math.sin(a) * r];
// The crest stands behind the mate and is open in the middle, so the mate is as clear as it was. Nine rays fan out over the top.
const crest = part('champCrest', [-52, -86, 104, 88], () => {
  const t = C.t; for (let i = 0; i < 9; i++) { const a = -Math.PI * 1.02 + i * Math.PI * 1.04 / 8, big = i % 2 === 0, w = big ? .19 : .13, R = big ? 53 : 45; solid(hew([at(a - w, 33), at(a - w * .55, 39), at(a, R), at(a + w * .55, 39), at(a + w, 33)], .8), big ? GOLD : '#fff0a8', 'metal', { ink: 2.2, edge: 1 }); }
  // the ring itself: dark edge, gold band, a bright line inside and small notches cut into it
  for (const [c, w] of [['#241a1c', 11], [DEEP, 7.4], [GOLD, 5]]) { t.strokeStyle = c; t.lineWidth = w; t.beginPath(); t.arc(0, Y, 34, 0, TAU); t.stroke(); }
  t.strokeStyle = '#8a5200aa'; t.lineWidth = 1.2; for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; t.beginPath(); t.moveTo(...at(a, 32)); t.lineTo(...at(a, 36)); t.stroke(); }
  t.strokeStyle = '#fffbe0'; t.lineWidth = 1.5; t.beginPath(); t.arc(-.5, Y - .7, 36.2, Math.PI * .95, Math.PI * 1.75); t.stroke();
});
const plinth = part('champPlinth', [-30, -4, 60, 17], tag => {
  solid(hew([[-22, -3], [22, -3], [27, 4], [27, 10], [-27, 10], [-27, 4]], 1.6), GOLD, 'metal', { ink: 3 }); solid(slab(-26, 5.4, 52, 4.4, 1), DEEP, 'metal', { ink: 1.2 });
  const c = JEWEL[+tag] || GOLD; solid(hew([[0, -3.4], [7, 3], [0, 9.6], [-7, 3]], .6), c, 'leaf', { ink: 2.2, edge: 1.1 }); shine(-1.6, 1, 3.4, '#ffffff', 'ee');
});
root.Champion = {
  JEWEL, size: 1.13,
  // Behind the mate. "beat" is how hard it is working right now, from 0 to 1. Calm screen: the light stays still.
  back(x, X, Y, z, now, beat, calm) { root.Fx.light(x, X, Y - 32 * z, (calm ? 74 : 74 + Math.sin(now / 950) * 9) * z, '#ffc93c', calm ? .62 : .62 + Math.sin(now / 950) * .2); this.crest(x, X, Y, z * (calm ? 1 : 1 + beat * .05)); },
  crest(x, X, Y, z) { C.scale(x); x.save(); x.translate(X, Y); x.scale(z, z); set(x, crest); x.restore(); },
  foot(x, X, Y, z, kind) { C.scale(x); x.save(); x.translate(X, Y); x.scale(z, z); set(x, plinth, 0, 0, 0, 0, 0, 1, 1, String(kind)); x.restore(); },
  warm(x, kind) { this.crest(x, 0, 0, 1); this.foot(x, 0, 0, 1, kind); }
};
})(globalThis);
