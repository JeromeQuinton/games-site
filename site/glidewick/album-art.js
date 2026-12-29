// Edges for postcards, won by keeping them. Each decorates the paper after it is filled and before the picture goes on, so anything
// that strays inwards at the top is tucked behind the picture. The writing below the picture keeps its clear space: only the last
// few pixels under it, the corners, and a very faint texture are used. Always the same marks in the same places.
(function (root) {
const TAU = Math.PI * 2, CREAM = '#fff6de', LIGHT = '#ffd84f', INK = '#1c1836';
const FRAMES = [{ id: 'plain', name: 'Plain edge', cards: 0 }, { id: 'air', name: 'Airmail border', cards: 3 }, { id: 'flowers', name: 'Pressed flowers', cards: 16 }, { id: 'stars', name: 'Night sky border', cards: 34 }, { id: 'gilt', name: 'Gilded border', cards: 60 }];
const rnd = (k, n = 0) => { const v = Math.sin(k * 127.1 + n * 311.7 + 4.1) * 43758.5453; return v - Math.floor(v); };
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const at = (g, x, y, a, s, f) => { g.save(); g.translate(x, y); g.rotate(a); if (s.length) g.scale(s[0], s[1]); else g.scale(s, s); f(g); g.restore(); };
// The strip of paper round the edge, `w` wide, with softened inner corners.
const band = (g, W, H, w, r) => { g.beginPath(); g.rect(0, 0, W, H); g.roundRect(w, w, W - w * 2, H - w * 2, r); };
// Even places along the four sides, `m` in from the edge and `c` clear of the corners. f(x, y, angle, place, side)
function sides(W, H, m, c, gap, f) { [[c, m, 1, 0, W], [W - m, c, 0, 1, H], [W - c, H - m, -1, 0, W], [m, H - c, 0, -1, H]].forEach(([x, y, dx, dy, L], s) => { const n = Math.round((L - c * 2) / gap), q = (L - c * 2) / n; for (let i = 0; i <= n; i++) f(x + dx * q * i, y + dy * q * i, Math.atan2(dy, dx), i, s, n); }); }
// Each corner in turn, drawn as if it were the top left one. f(g, corner): 0 and 1 are the top, 2 and 3 the bottom.
const corners = (g, W, H, f) => [[0, 0, 1, 1], [W, 0, -1, 1], [W, H, -1, -1], [0, H, 1, -1]].forEach(([x, y, a, b], i) => at(g, x, y, 0, [a, b], g => f(g, i)));

const EDGE = {
  air(g, W, H, B, IH, dark) {
    const w = 23, p = 84; g.save(); band(g, W, H, w, 7); g.clip('evenodd'); g.fillStyle = dark ? CREAM : '#fffdf4'; g.fillRect(0, 0, W, H);
    for (let x = -H - p, i = 0; x < W + p; x += p / 2, i++) { g.fillStyle = i % 2 ? '#2b5fc4' : '#f0483f'; g.beginPath(); g.moveTo(x, H); g.lineTo(x + 25, H); g.lineTo(x + 25 + H, 0); g.lineTo(x + H, 0); g.fill(); } g.restore();
    g.strokeStyle = dark ? '#fff6de' : '#1c183640'; g.lineWidth = 2; g.beginPath(); g.roundRect(w, w, W - w * 2, H - w * 2, 7); g.stroke();
  },
  flowers(g, W, H, B, IH, dark) {
    const stem = dark ? '#5fa67c' : '#6f9a5c', shade = dark ? '#00000055' : '#4a35203a';
    // Everything lies on the paper with a thin shadow under it, a little faded, as pressed things are.
    const lay = (x, y, a, s, f) => { at(g, x + 1.6, y + 2, a, s, g => f(g, shade)); at(g, x, y, a, s, g => f(g)); };
    const leaf = (c, d) => (g, one) => { g.fillStyle = one || c; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(5, -8, 15, -7, 21, 0); g.bezierCurveTo(15, 7, 5, 8, 0, 0); g.fill(); if (one) return; g.strokeStyle = d; g.lineWidth = 1.3; g.beginPath(); g.moveTo(1, 0); g.lineTo(17, 0); for (const q of [6, 11]) { g.moveTo(q, 0); g.lineTo(q + 4, -3.6); g.moveTo(q, 0); g.lineTo(q + 4, 3.6); } g.stroke(); };
    const flower = (n, c, d, mid, long) => (g, one) => { for (let i = 0; i < n; i++) { g.save(); g.rotate(i * TAU / n); const w = long ? 2.9 : 5.4; g.fillStyle = one || c; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w * 1.5, -5, -w, -13, long ? 0 : -1.6, -12.6); if (!long) g.lineTo(0, -10.6); g.bezierCurveTo(long ? 0 : 1.6, -12.6, w, -13, w * 1.5, -5); g.lineTo(0, 0); g.fill(); if (!one) { g.strokeStyle = d; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -3); g.lineTo(0, -8.5); g.stroke(); } g.restore(); } if (!one) { disc(g, 0, 0, 3.6, d); disc(g, 0, 0, 2.7, mid); } };
    const fern = (g, one) => { g.strokeStyle = one || stem; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(22, -5, 46, 0); g.stroke(); g.fillStyle = one || stem; for (let i = 1; i < 9; i++) { const x = i * 5.2, y = -Math.sin(i / 9 * Math.PI) * 2.6, L = 9.5 - i * .8; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x - 2, y); g.quadraticCurveTo(x + 1, y + s * L * .9, x + 5, y + s * L); g.quadraticCurveTo(x + 5, y + s * L * .3, x + 1.6, y); g.fill(); } } };
    const BLOOM = [flower(5, '#e98aa8', '#b8486f', '#ffe08a'), flower(9, dark ? '#efe6f8' : '#b9a4e0', dark ? '#a78fd6' : '#7a5cb4', '#ffc94a', 1), flower(5, '#7ba6e0', '#3f68ae', '#fff1b8'), flower(6, '#f2a65a', '#c26a2a', '#8a3d20')], LEAF = [leaf('#86b36a', '#5c8a48'), leaf('#5e9c80', '#3c7460'), leaf('#c2a44e', '#927628')];
    // A thin stem wanders round each side, with a leaf on every bend and a flower on every third.
    const gap = 34, m = 14; let last = null; g.lineCap = 'round'; sides(W, H, m, 62, gap, (x, y, a, i, s, n) => { const off = (i % 2 ? 1 : -1) * 3.6, X = x - Math.sin(a) * off, Y = y + Math.cos(a) * off; if (i) { g.strokeStyle = stem; g.lineWidth = 1.8; g.beginPath(); g.moveTo(last[0], last[1]); g.bezierCurveTo(last[0] + Math.cos(a) * gap * .4, last[1] + Math.sin(a) * gap * .4, X - Math.cos(a) * gap * .4, Y - Math.sin(a) * gap * .4, X, Y); g.stroke(); } last = [X, Y]; });
    sides(W, H, m, 62, gap, (x, y, a, i, s, n) => { const off = i % 2 ? 1 : -1, k = i + s * 57, X = x - Math.sin(a) * off * 3.6, Y = y + Math.cos(a) * off * 3.6; if (i % 3 === 1) lay(X, Y, rnd(k) * 6, .72 + rnd(k, 1) * .14, BLOOM[(i / 3 | 0) % 4]); else { lay(X, Y, a - off * .5, .62 + rnd(k, 1) * .16, LEAF[k % 3]); if (i % 3 === 0) disc(g, x + Math.sin(a) * off * 5, y - Math.cos(a) * off * 5, 2.4, '#d8607a'); } });
    // A small posy in each corner. The bottom two have room to open.
    corners(g, W, H, (g, c) => { const low = c > 1, q = low ? 1 : .8; lay(18, 17, .06, q * 1.08, fern); lay(17, 18, TAU / 4 - .06, [q * 1.08, -q * 1.08], fern); lay(24, 22, -.3, q, LEAF[1]); lay(22, 24, TAU / 4 + .3, q, LEAF[0]); lay(39, 13, .5, .72, BLOOM[2]); lay(13, 39, .2, .72, BLOOM[c % 2 ? 3 : 1]); lay(20, 20, .3, low ? 1.42 : 1.16, BLOOM[c % 2 ? 1 : 0]); });
  },
  stars(g, W, H, B, IH, dark) {
    const w = 25, gold = '#ffd76a', star = (r, c) => g => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - TAU / 4, q = i % 2 ? r * .45 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); }, spark = (r, c) => g => { g.fillStyle = c; g.beginPath(); g.moveTo(0, -r); for (let i = 1; i <= 4; i++) { const a = i * TAU / 4 - TAU / 4; g.quadraticCurveTo(0, 0, Math.cos(a) * r, Math.sin(a) * r); } g.fill(); };
    // The writing sits under the faintest scatter of far stars.
    for (let i = 0; i < 46; i++) disc(g, 40 + rnd(i) * (W - 80), B + IH + 12 + rnd(i, 1) * 136, 1 + rnd(i, 2) * 1.2, dark ? '#ffd76a2a' : '#2a3a9a1c');
    const q = g.createLinearGradient(0, 0, W * .5, H); q.addColorStop(0, '#1b2a78'); q.addColorStop(.5, dark ? '#3550b4' : '#2c44a2'); q.addColorStop(1, '#1b2670'); g.fillStyle = q; band(g, W, H, w, 20); g.fill('evenodd');
    g.strokeStyle = dark ? '#ffd76a' : '#d9a02c'; g.lineWidth = 2.4; g.beginPath(); g.roundRect(w, w, W - w * 2, H - w * 2, 20); g.stroke();
    // dust, then stars in little constellations
    for (let i = 0; i < 230; i++) { const u = rnd(i, 4) * (W + H) * 2, v = 3 + rnd(i, 5) * (w - 7), [x, y] = u < W ? [u, v] : u < W + H ? [W - v, u - W] : u < W * 2 + H ? [u - W - H, H - v] : [v, u - W * 2 - H]; disc(g, x, y, .8 + rnd(i, 6) * .8, '#c9d6ffb0'); }
    let last = null; const spot = (x, y, a, i, s) => { const k = i + s * 71, off = (rnd(k) - .5) * 9; return [x - Math.sin(a) * off, y + Math.cos(a) * off]; }, mid = (i, s, n) => s % 2 === 0 && Math.abs(i - n / 2) < 3;
    g.lineWidth = 1.2; g.strokeStyle = '#ffd76a80'; sides(W, H, w / 2, 58, 37, (x, y, a, i, s, n) => { const P = spot(x, y, a, i, s); if (i && i % 5 && !mid(i, s, n) && !mid(i - 1, s, n)) { g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(P[0], P[1]); g.stroke(); } last = P; });
    sides(W, H, w / 2, 58, 37, (x, y, a, i, s, n) => { if (mid(i, s, n)) return; const k = i + s * 71, P = spot(x, y, a, i, s), r = 4.4 + rnd(k, 2) * 2.6; at(g, P[0], P[1], rnd(k, 3), 1, i % 5 === 2 ? star(r + 2.2, gold) : spark(r + 1.4, i % 2 ? '#fff3c4' : gold)); });
    // The moon from new to full and back, in the middle of the long sides, and asleep in the corners.
    const moon = (x, y, r, f) => { disc(g, x, y, r, '#4a62c4'); const s = f < 0 ? -1 : 1, e = 1 - Math.abs(f) * 2; g.fillStyle = gold; g.beginPath(); g.arc(x, y, r, -TAU / 4, TAU / 4, s < 0); g.ellipse(x, y, Math.abs(e) * r, r, 0, TAU / 4, -TAU / 4, e > 0 === s > 0); g.fill(); };
    for (const y of [w / 2, H - w / 2]) for (let i = -3; i <= 3; i++) moon(W / 2 + i * 25, y, i ? 7.2 : 9, i ? (i < 0 ? 1 : -1) * (1 - Math.abs(i) * .27) : 1);
    corners(g, W, H, (g, c) => { g.save(); g.translate(18, 18); g.rotate(.5); g.fillStyle = gold; g.beginPath(); g.arc(0, 0, 12.5, .75, TAU - .75); g.quadraticCurveTo(-6.5, 0, 12.5 * Math.cos(.75), 12.5 * Math.sin(.75)); g.fill(); g.restore(); at(g, 24.5, 23.5, .2, 1, star(4.6, '#fff3c4')); at(g, 42, 10, 0, 1, spark(5.5, '#fff3c4')); at(g, 10, 42, 0, 1, spark(5.5, '#fff3c4')); });
  },
  gilt(g, W, H, B, IH, dark) {
    const leaf = g.createLinearGradient(0, 0, W, H); for (let i = 0; i <= 12; i++) leaf.addColorStop(i / 12, ['#c98a1e', '#ffd968', '#fff3bd', '#eab43a'][i % 4]); const deep = dark ? '#6b400c' : '#8a5412';
    // One line of gold: a dark edge, the leaf itself, and light along the top of it.
    const rule = (f, w) => { g.lineCap = g.lineJoin = 'round'; for (const [c, q, d] of [[deep, w + 2.4, 0], [leaf, w, 0], ['#fffbe2', w * .26, -w * .2]]) { g.save(); g.translate(d, d); g.strokeStyle = c; g.lineWidth = q; g.beginPath(); f(g); g.stroke(); g.restore(); } };
    const solid = (f, s = 1.2) => { g.beginPath(); f(g); g.lineJoin = 'round'; g.lineWidth = s * 2; g.strokeStyle = deep; g.stroke(); g.fillStyle = leaf; g.fill(); };
    // The faintest lattice under the writing, like good paper held to the light.
    g.save(); g.beginPath(); g.rect(B, B + IH, W - B * 2, H - B - IH - 30); g.clip(); g.strokeStyle = dark ? '#ffd76a12' : '#b87a1c14'; g.lineWidth = 1.5; g.beginPath(); for (let x = -200; x < W + 200; x += 29) { g.moveTo(x, B + IH); g.lineTo(x + 174, H); g.moveTo(x + 174, B + IH); g.lineTo(x, H); } g.stroke(); g.restore();
    rule(g => g.roundRect(6, 6, W - 12, H - 12, 5), 5); rule(g => g.roundRect(23, 23, W - 46, H - 46, 5), 1.8);
    sides(W, H, 15, 150, 26, (x, y, a, i) => at(g, x, y, a, 1, () => i % 2 ? solid(g => g.arc(0, 0, 1.9, 0, TAU), .9) : solid(g => { g.moveTo(-7, 0); g.quadraticCurveTo(-1.5, -.8, 0, -3.8); g.quadraticCurveTo(1.5, -.8, 7, 0); g.quadraticCurveTo(1.5, .8, 0, 3.8); g.quadraticCurveTo(-1.5, .8, -7, 0); }, .9)));
    // Scrolls run out of each corner along both sides, from a red stone with a light in it.
    corners(g, W, H, (g, c) => {
      const low = c > 1, arm = () => { rule(g => { g.moveTo(26, 15); g.bezierCurveTo(52, 6, 62, 24, 86, 15); g.bezierCurveTo(102, 9, 112, 12, 128, 15); }, 2.2); for (const [x, y, a, s] of [[50, 13, -.75, 1], [62, 16.5, .75, .9], [92, 13.5, -.65, .85], [104, 13, .7, .7]]) at(g, x, y, a, s, () => solid(g => { g.moveTo(0, 0); g.bezierCurveTo(3, -5, 9, -4, 13, 1); g.bezierCurveTo(8, 3, 3, 3.5, 0, 0); })); solid(g => g.arc(131, 15, 3, 0, TAU)); };
      // Under the writing there is room for one more curl.
      if (low) rule(g => { g.moveTo(30, 26); g.bezierCurveTo(46, 48, 92, 46, 118, 33); g.bezierCurveTo(130, 27, 143, 33, 138, 40); g.bezierCurveTo(134, 45, 126, 42, 129, 37); }, 2.2);
      arm(); g.save(); g.transform(0, 1, 1, 0, 0, 0); arm(); g.restore();
      solid(g => { for (let i = 0; i < 16; i++) { const a = i * TAU / 16, r = i % 2 ? 13 : 17.5; g.lineTo(19 + Math.cos(a) * r, 19 + Math.sin(a) * r); } g.closePath(); }, 1.5); disc(g, 19, 19, 10.4, deep); disc(g, 19, 19, 9, '#d92f3c'); g.save(); g.translate(19, 19); if (low) g.scale(1, -1); g.fillStyle = LIGHT; g.beginPath(); g.moveTo(0, -7); g.bezierCurveTo(7, -1, 5.5, 6, 0, 6); g.bezierCurveTo(-5.5, 6, -7, -1, 0, -7); g.fill(); disc(g, 0, 2, 2.3, CREAM); g.restore();
    });
    // A pair of wings and a light, bottom centre and top centre: the couriers' badge.
    for (const y of [16, H - 16]) at(g, W / 2, y, 0, 1, () => { for (const s of [-1, 1]) at(g, 0, 0, 0, [s, 1], () => { for (const [L, d] of [[25, 6.5], [33, 1], [40, -5]]) solid(g => { g.moveTo(5, d * .5 + 1); g.quadraticCurveTo(L * .6, d - 5, L, d - 3.5); g.quadraticCurveTo(L * .7, d + 4, 5, d * .5 + 4); g.closePath(); }); }); solid(g => g.arc(0, 0, 10, 0, TAU), 1.4); disc(g, 0, 0, 7.6, '#d92f3c'); g.fillStyle = LIGHT; g.beginPath(); g.moveTo(0, -6); g.bezierCurveTo(6, -1, 4.5, 5, 0, 5); g.bezierCurveTo(-4.5, 5, -6, -1, 0, -6); g.fill(); });
  }
};
// Draws nothing at all for the plain edge, or for a name it does not know.
function frame(g, id, W, H, B, IH, dark) { if (id === 'storm' && root.SpecialArt) { g.save(); root.SpecialArt.border(g, W, H, B, IH, !!dark); g.restore(); return; } if (!Object.hasOwn(EDGE, id)) return; g.save(); EDGE[id](g, W, H, B, IH, !!dark); g.restore(); }
root.AlbumArt = { frame, FRAMES };
})(typeof window === 'undefined' ? globalThis : window);
