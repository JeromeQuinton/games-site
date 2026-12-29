// Pictures of the powers that aren't on a rope: Flood and Stone Song, for the card that says one has arrived. The Wrecking Stone draws its own in wreck.js. Loads after wreck.js and carved.js.
(function (root) {
let parts = null;
function make() {
  const C = root.Carved, { solid, hew, slab, egg, lump, moss, part } = C, arc = (x, y, r, a, b) => Array.from({ length: 9 }, (_, i) => { const q = a + (b - a) * i / 8; return [x + Math.cos(q) * r, y + Math.sin(q) * r]; });
  const curve = (d, b) => ({ p: new Path2D(d), b });
  return {
    // A carved trough at the top of the tower, tipping out a great curl of water.
    flood: part('power-flood', [-38, -38, 76, 76], () => {
      solid(curve('M-31 31 C-34 8 -25 -20 2 -26 C22 -30 35 -15 30 0 C27 9 15 10 12 2 C10 -4 15 -8 19 -6 C16 -15 3 -13 -1 -1 C-5 13 9 22 32 21 L32 31 Z', [-34, -30, 69, 61]), '#2f8fe8', 'leaf', { ink: 3.4 });
      solid(curve('M-24 29 C-27 9 -19 -12 1 -19 C-10 -7 -14 12 -3 29 Z', [-27, -19, 28, 48]), '#7cc8ff', 'leaf', { ink: 0 });
      for (const [x, y, r] of [[-20, -19, 5], [-10, -27, 6], [3, -31, 6.5], [16, -29, 6], [27, -21, 5.5], [33, -10, 4.5]]) solid(egg(x, y, r, r * .85), '#eefaff', 'leaf', { ink: 2.2 });
      solid(lump(-23, 30, 12, 7, 8, .08), '#a29aa6', 'stone', { ink: 3 }); solid(lump(3, 32, 15, 6.5, 9, .08), '#8f8ba0', 'stone', { ink: 3 }); solid(lump(27, 30, 9, 7, 8, .08), '#a29aa6', 'stone', { ink: 3 }); moss(-23, 26, 13, 5);
    }),
    // A standing stone with its mouth wide open, and the sound going out on both sides.
    song: part('power-song', [-40, -40, 80, 80], () => {
      for (const s of [-1, 1]) for (const [r, w] of [[29, 3.4], [37, 2.6]]) C.rune('#ffb52e', w, arc(0, 0, r, s > 0 ? -.62 : Math.PI - .62, s > 0 ? .62 : Math.PI + .62));
      solid(hew([[-19, 33], [-22, -10], [-12, -31], [9, -33], [21, -14], [20, 33]], 7), '#a29aa6', 'stone', { cracks: 3, ink: 3.4 });
      for (const s of [-1, 1]) { solid(hew([[s * 3, -14], [s * 15, -19], [s * 16, -13], [s * 5, -8]], 1.5), '#6d6880', 'stone', { ink: 1.8, cracks: 0 }); C.rune('#ffe08a', 2, arc(s * 9, -3, 4, Math.PI, Math.PI * 2)); }
      solid(egg(0, 14, 9.5, 11), '#3a2430', 'clay', { ink: 2.6 }); solid(egg(0, 20, 5.5, 4), '#ff8a4a', 'leaf', { ink: 0 }); moss(-5, -28, 24, 8); solid(slab(-25, 28, 50, 8, 3), '#8f8ba0', 'stone', { ink: 3, cracks: 1 });
    }) };
}
root.PowerLook = { has: id => id === 'flood' || id === 'song', icon(x, id, X, Y, z) { const C = root.Carved; parts = parts || make(); C.scale(x); x.save(); x.translate(X, Y); x.scale(z, z); C.set(x, parts[id]); x.restore(); } };
})(globalThis);
