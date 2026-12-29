// The village remembers: sixteen small keepsakes, four to a village, one for each story chapter, giant or special ride that is over.
// The villages are full from house to house, so most signs stand on a little shelf of their own at the front, below people's feet.
// paint() draws one sign with its foot at (0, 0), in village units. draw() finds the places and lays the shelves.
(function (root) {
const TAU = Math.PI * 2, { sin, cos } = Math, BRASS = '#ffb52e', WOOD = '#a85a2a', DARK = '#6e3820', PLANK = '#d8823a', RED = '#e8304a';
let g, A, CREAM, INK, LIGHT, halo, disc;
const ready = () => { if (A !== root.Art) { A = root.Art; ({ CREAM, INK, LIGHT, disc } = A); halo = (...a) => A.halo(g, ...a); disc = (...a) => A.disc(g, ...a); } return A; };

// ---- small tools. Every outline is written as a path string and kept once made. fill() can have an edge, and so can line().
const made = {}, P = d => made[d] || (made[d] = new Path2D(d));
const fill = (d, c, edge, w = .26) => { if (edge) { g.strokeStyle = edge; g.lineWidth = w; g.stroke(P(d)); } g.fillStyle = c; g.fill(P(d)); };
const line = (d, c, w, edge) => { if (edge) line(d, edge, w + .22); g.strokeStyle = c; g.lineWidth = w; g.stroke(P(d)); };
const box = (x, y, w, h, c, edge, e) => fill(`M${x} ${y}h${w}v${h}h${-w}Z`, c, edge, e);
const at = (x, y, turn, f) => { g.save(); g.translate(x, y); g.rotate(turn); f(); g.restore(); };
const inside = (d, f) => { g.save(); g.clip(P(d)); f(); g.restore(); };
const flower = (x, y, r, c, mid = LIGHT) => { for (let i = 0; i < 5; i++) disc(x + cos(i * 1.257 - 1.57) * r * .62, y + sin(i * 1.257 - 1.57) * r * .62, r * .5, c); disc(x, y, r * .36, mid); };
const star = (x, y, r, c) => { g.save(); g.translate(x, y); g.scale(r, r); fill('M0-1L.25-.25L1 0L.25 .25L0 1L-.25 .25L-1 0L-.25-.25Z', c); g.restore(); };
// A lantern with a roof and a foot; (x, y) is the middle of its glass.
const lantern = (x, y, s, glass, cap) => { g.save(); g.translate(x, y); g.scale(s, s); fill('M-.5-.6L.5-.6L.36 .6L-.36 .6Z', glass, CREAM); disc(0, .08, .24, '#fffbe2'); fill('M-.72-.56L.72-.56L.2-1.05L-.2-1.05Z', cap, CREAM, .2); box(-.42, .56, .84, .2, cap, CREAM, .16); g.restore(); };

const SIGNS = {
  // ---- Sunleaf
  first: { zone: 0, x: -10.4, down: 3.85, wide: 1.4, paint(t) {
    halo(0, -2.75, 2.6 + sin(t * 3) * .05, '#ff9a2e', .75); halo(0, -2.75, 1.5, LIGHT, .8); line('M0 0V-2.1', DARK, .28, CREAM); line('M-.4-1.98H.4', DARK, .18, CREAM); lantern(0, -2.65, .82, '#ffc23a', DARK); disc(0, -3.6, .13, CREAM);
    for (const [x, r, c] of [[-.45, .32, '#2f9a52'], [.42, .34, '#2f9a52'], [0, .36, '#6cc24a'], [-.25, .2, '#a5e05a']]) disc(x, -r * .6, r, c); fill('M0-.85L.6-.7L.4-.4Z', '#3fae5c'); flower(.3, -1.42, .3, '#ff6f91'); flower(.62, -1.05, .28, CREAM);
  } },
  moss: { zone: 0, x: -5, down: 3.4, wide: 2, paint(t) {
    const w = sin(t * 1.1) * .07; fill('M-1.6 .1Q-1.5-1.05-.2-1.05Q1.5-1.05 1.6 .1Z', '#2f6f8f', CREAM, .24);
    for (const [x, y, r, c] of [[-.95, -.75, .5, '#1fa38f'], [.95, -.72, .48, '#1fa38f'], [0, -.95, .56, '#1fa38f'], [-.5, -1.05, .36, '#5fdcae'], [.55, -1, .32, '#5fdcae'], [-1.1, -.95, .2, '#a9f5c8']]) disc(x, y, r, c);
    at(.1, -1.1, w, () => { line('M-.1 .2C-.5-1 .1-1.9 .75-1.75C1.45-1.55 1.2-.7 .65-.85C.3-1 .55-1.35 .75-1.2', '#7dffb0', .24, '#14506a'); fill('M-.28-.65Q-.6-1.2-1.1-1.15Q-.9-.6-.28-.65Z', '#7dffb0'); }); at(-.75, -1, w, () => { line('M0 0L-.2-.8', '#14806e', .16); flower(-.2, -.95, .46, '#ff8ccc'); });
  } },
  // These hang in the air, so they are measured from the middle of the line: a roof at one end, the great tree at the other.
  whale: { zone: 0, x: -3.35, y: -4.35, paint(t) {
    line('M-3 .1Q0 .85 2.9 0', CREAM, .13);
    [-1.25, -.25, .75, 1.75].forEach((x, i) => at(x, [.38, .45, .42, .28][i], sin(t * 1.7 + i * .9) * .16, () => { line('M0 0V.3', CREAM, .1); fill('M0 .15Q-.62 .5-.5 .85Q0 1.13 .5 .85Q.62 .5 0 .15Z', ['#ff7d6b', LIGHT, '#5fd8e8', '#ff8ccc'][i], CREAM, .2); line('M-.22 .82L0 .35L.22 .82M0 .35V.9', '#7a3a78', .08); }));
  } },
  'a-first': { zone: 0, x: 5.6, down: 4, wide: 1.7, paint(t) {
    line('M-.7-.9L-1.05 0M.7-.9L1.05 0', WOOD, .24, CREAM); for (const [r, c] of [[1.36, CREAM], [1.22, '#e0a83c'], [.86, CREAM], [.6, '#ff5d5d'], [.24, CREAM]]) disc(0, -1.55, r, c);
    halo(-1.2, -2.45, 1.4 + sin(t * 2) * .12, '#bfe4ff', .9); line('M0-1.55L-1.5-2.6M-1.2-2.75L-1.15-2.35L-1.55-2.25M-1.55-3L-1.5-2.6L-1.9-2.5', '#eefaff', .19, '#3a57c4');
  } },

  // ---- Highglass
  far: { zone: 1, x: 9.6, y: 3.9, wide: 1.4, paint(t) {
    line('M0 0V-1.2', DARK, .3, CREAM); at(0, -1.4, sin(t * .6) * .04 - .16, () => { fill('M-1.25-.16Q.5-.22 1.2-.85V.85Q.5 .22-1.25 .16Z', BRASS, CREAM); fill('M-1.2 .02L.5 .05L1.15 .65V.8L.4 .27L-1.2 .14Z', '#d8782a'); fill('M1.22-.88C1.6-.6 1.6 .6 1.22 .88C.85 .6 .85-.6 1.22-.88Z', '#7a2f52', CREAM); box(-1.5, -.27, .32, .54, '#ff5d6e', CREAM, .16); });
  } },
  // Clear glass, so the mountain shows through; the rings of growth say it is a scale, and the light in it is a rainbow.
  isin: { zone: 1, x: 1, y: -.3, wide: 1.9, paint(t, calm) {
    const d = 'M0-3.3C.5-2.8 1.3-2.5 1.3-1.5C1.3-.8 1.2-.3 1.05 0H-1.05C-1.2-.3-1.3-.8-1.3-1.5C-1.3-2.5-.5-2.8 0-3.3Z', k = calm ? 0 : sin(t * .5) * .35;
    halo(0, -1.6, 2.6, '#8ff5ff', .5); fill(d, '#9fe4ff88'); inside(d, () => { ['#ff8fb4', '#ffd46b', '#8ff5c0', '#8fd0ff', '#b79bff'].forEach((c, i) => at(0, -2.15 + i * .24 + k, -.5, () => box(-2, 0, 4, .25, c + 'dd'))); line('M-.95 0Q-1-1 0-1.5Q1-1 .95 0M-.5 0Q-.5-.55 0-.8Q.5-.55 .5 0', '#ffffffcc', .13); });
    line(d, CREAM, .24); line('M-.95-1.2Q-1-2.1-.4-2.5', '#fff', .16); for (const x of [-1.1, 1.1]) { disc(x, -.18, .4, CREAM); disc(x, -.18, .3, '#8a94d8'); }
  } },
  slip: { zone: 1, x: -4, y: 3.5, wide: 1.4, paint(t) {
    const d = 'M0-.6C-.7-.8-.95-1.2-.85-1.7L-.6-1.6L-.85-2.1C-.75-2.8-.3-3.5 .5-3.9C1-3.1 1.1-2.4 .85-1.8L.6-1.85L.7-1.4C.5-1 .3-.75 0-.6Z';
    at(0, 0, .2 + sin(t * 1.2) * .035, () => { fill(d, '#137c92', CREAM, .28); inside(d, () => { fill('M0 0L.4-4H2V0Z', '#38c6bf'); fill('M-2-2.7L.2-2.4L2-2.95V-4H-2Z', '#ffc042'); fill('M-2-2.4L.2-2.05L2-2.6V-2.95L.2-2.4L-2-2.75Z', '#ff6b5c'); }); line('M0 0Q-.1-1.8 .4-3.5', CREAM, .14); }); fill('M-.9 .1Q0-.65 .9 .1Z', '#fff');
  } },
  'a-glass': { zone: 1, x: 5, y: 3.4, wide: 2.1, paint(t) {
    line('M-.5-.1V-1.2', BRASS, .24, INK); fill('M-1.15 0Q-.5-.55 .15 0Z', BRASS, INK, .2); for (const [r, c] of [[1.13, INK], [1, '#ffcf5a'], [.78, '#5f9fe0']]) disc(-.5, -1.95, r, c); disc(-.55, -1.95, .55, '#fffbe2'); disc(-.28, -1.95, .42, '#5f9fe0'); star(-1.05, -2.6, .45 + sin(t * 2.2) * .12, '#fff');
    for (const [x, y, c] of [[.75, -.4, '#ff6fb0'], [1.6, -.4, '#ffd23f'], [1.18, -1.12, '#4fe0c8']]) { disc(x, y, .5, INK); disc(x, y, .41, c); disc(x - .13, y - .14, .12, '#fff'); }
  } },

  // ---- Cinderwick
  half: { zone: 2, x: -9.6, y: 3, wide: 2.6, paint(t) {
    const f = sin(t * 7) * .06; halo(.45, -2.1, 2.2 + f, LIGHT, .85); line('M2.2 0V-2M1.25 0V-.75H2.2', WOOD, .22, CREAM); line('M2.2-1.4V-2', PLANK, .26); box(1.1, -1.12, .9, .32, '#22c7c9', CREAM, .16);
    line('M-1.45 0V-.95M.4 0V-.95', WOOD, .22, CREAM); box(-1.85, -1.22, 2.7, .3, PLANK, CREAM, .22); fill('M-1.55-2.05H-.05Q-.05-1.25-.4-1.25H-1.2Q-1.55-1.25-1.55-2.05Z', '#e8283c', CREAM, .2); disc(-1.68, -1.85, .16, CREAM); disc(.08, -1.85, .16, CREAM); fill('M-1.7-2.08Q-.8-2.85 .1-2.08Z', '#ff6a5a', CREAM, .18); disc(-.8, -2.6, .19, CREAM);
    box(.33, -1.85, .28, .6, CREAM); at(.47, -1.85, f, () => { fill('M0-.75Q.38-.15 0 0Q-.38-.15 0-.75Z', '#ff9a2e'); fill('M0-.42Q.2-.08 0 0Q-.2-.08 0-.42Z', '#fff6c8'); });
  } },
  // A glove cut out of brass: every part once for the edge, then once more for the metal.
  hand: { zone: 2, x: 6.4, y: 5.3, wide: 2.3, paint(t) {
    line('M-1.9 0V-1.9M1.9 0V-1.9', DARK, .2, CREAM); line('M0 0V-.8', DARK, .3, CREAM); for (const [e, c] of [[.22, CREAM], [0, BRASS]]) { line('M-.46-1.5L-.55-2.35M-.17-1.5L-.2-2.7M.14-1.5L.17-2.72M.42-1.5L.52-2.42M.35-1.2L.98-1.72', c, .31 + e); line('M-.35-1.45H.32V-1.05H-.35Z', c, .5 + e); }
    box(-.62, -.88, 1.24, .32, '#c9562a', CREAM, .16); disc(0, -1.3, .2, '#c9562a'); line('M-1.9-1.85Q-1-.5 0-.72Q1-.5 1.9-1.85', CREAM, .1); [[-1.55, -1.36, .5], [-.98, -.88, .4], [.98, -.88, -.4], [1.55, -1.36, -.5]].forEach(([x, y, a], i) => at(x, y, a + sin(t * 1.6) * .08, () => fill('M-.28 0H.28L0 .72Z', ['#ff5d7e', '#5ff0d8', LIGHT, '#ff5d7e'][i])));
  } },
  'a-gather': { zone: 2, x: 10.8, y: 4.8, wide: 1.7, paint(t) {
    line('M-1.2 0L-.95-2.5M1.2 0L.95-2.5', DARK, .24, CREAM); line('M-1.3-2.55H1.3', DARK, .28, CREAM);
    at(0, -2.4, sin(t * 1.5) * .1, () => { disc(0, 1.72, .2, CREAM); fill('M-.74 1.6Q-.48 1.25-.46 .75Q-.4 .15 0 .15Q.4 .15 .46 .75Q.48 1.25 .74 1.6Z', '#d9822f', CREAM, .2); line('M-.2 .5L-.26 1.2', '#ffd9a0', .15); line('M-.5 1.36H.5', '#8a4a1c', .12); }); halo(.8, -.62, 1.2, '#7df9ff', .9); star(.8, -.62, .55 + sin(t * 5) * .08, '#e9ffff');
  } },
  'a-eater': { zone: 2, x: -5.2, y: 4.3, wide: 1.1, paint(t) {
    line('M0 0V-2.5', DARK, .26, CREAM); line('M-.95-2H.95', DARK, .2, CREAM); [[-.95, -1.3], [.95, -1.3], [0, -2.95]].forEach(([x, y], i) => { halo(x, y, 2 + sin(t * 2.6 + i * 2) * .12, i > 1 ? '#ffe08a' : BRASS); lantern(x, y, .72, '#ffe14f', '#c92f52'); });
  } },

  // ---- Candlemere
  sat: { zone: 3, x: -.9, y: 3.3, wide: 3.1, paint(t) {
    const pad = (x, s, c, lit) => { g.save(); g.translate(x, 0); g.scale(s, s); fill('M-.86-.06Q0 .06 .86-.06Q1.12-.55 .86-1.02Q0-1.2-.86-1.02Q-1.12-.55-.86-.06Z', c, CREAM, .2 / s); line('M-.72-.93Q0-1.06 .72-.93', lit, .1); for (const [a, b] of [[-.9, -.05], [.9, -.05], [-.9, -1.04], [.9, -1.04]]) disc(a, b, .15 / s, CREAM); g.restore(); };
    halo(-.72, -.75, 1.8, LIGHT, .9); pad(-1.98, .8, '#ff7d6b', '#ffc0a8'); disc(-1.98, -.46, .13, CREAM); pad(1.2, 1.5, '#1d2470', '#4a5ac8'); [[.35, -1.12, .26], [1.75, -1.2, .22], [1.15, -.75, .4], [2.05, -.5, .22], [.4, -.42, .18]].forEach(([x, y, r], i) => star(x, y, r * (1 + sin(t * 1.6 + i * 2) * .2), i % 2 ? '#bfe4ff' : '#fff3b0')); lantern(-.74, -.55, .6, LIGHT, WOOD);
  } },
  // One antler, stood on its end, with the wreath hung over it.
  hollow: { zone: 3, x: 4.8, y: 3.5, wide: 1.5, paint(t) {
    line('M-.5 0C-.9-1.2-.3-2.1 1-2.95M-.62-1.1Q-1.2-1.5-1.25-2.3M-.3-1.8Q-.55-2.3-.4-3M.15-2.35Q.8-2.1 1.35-2.25', '#f7e3b2', .3, INK);
    at(-.1, -.82, sin(t * 1.3) * .04, () => { for (const [w, c] of [[.5, INK], [.3, '#3fae6c']]) line('M.55 0A.55 .55 0 1 1-.55 0A.55 .55 0 1 1 .55 0', c, w); for (let i = 0; i < 5; i++) flower(cos(i * 1.257 + .3) * .57, sin(i * 1.257 + .3) * .57, .3, ['#ff6fae', CREAM, '#ffc93f', '#ff6fae', CREAM][i], i === 2 ? '#ff6fae' : LIGHT); });
  } },
  symphony: { zone: 3, x: 10.2, y: 3.5, wide: 1.6, paint(t) {
    line('M-.25-.5Q-.4-1.3-.1-2.1M-.27-1.25Q.4-1.7 1.05-1.68', '#eef0ff', .24, INK); const B = [[-.7, -2.3, .46], [.42, -2.42, .48], [-.12, -2.75, .5]]; for (const [x, y, r] of B) disc(x, y, r + .11, INK); for (const [x, y, r] of B) { disc(x, y, r, '#ff9ccb'); disc(x - .1, y - .13, r * .5, '#ffe0ee'); }
    fill('M-.8-.62H.35L.2 0H-.65Z', '#7ed0c0', INK, .22); line('M-.8-.6H.35', CREAM, .16); at(1.05, -1.65, sin(t * 1.4) * .08, () => { halo(0, .62, 1.4, '#ff9a2e', .9); line('M0 0V.3', INK, .1); disc(0, .67, .5, INK); disc(0, .67, .41, '#ff9a3c'); line('M-.34 .57H.34M-.32 .8H.32', '#fff0b8', .1); });
  } },
  next: { zone: 3, x: -8.6, y: 3.5, wide: 1.6, paint(t) {
    line('M0 0V-1.4', WOOD, .36, CREAM); box(-1.2, -2.45, 2.4, 1.15, WOOD, CREAM, .2); fill('M-.95-2.25L-.2-2.2L-.25-1.45L-1-1.5Z', CREAM); fill('M.1-2.2L.9-2.25L.95-1.6L.12-1.55Z', '#ffe08a'); line('M-.75-2H-.42M-.75-1.72H-.42', '#7a4fc0', .1); disc(.52, -1.9, .19, RED); fill('M-1.5-2.4H1.5L0-3.15Z', '#5a3aa6', CREAM, .2);
    // A courier's scarf, red with an orange stripe, knotted round the post.
    const w = sin(t * 2.6) * .07; for (const [d, a] of [['M0 0Q.6-.1 1.15 .45', w], ['M0 0Q.8-.4 1.65 0', -w]]) at(.1, -.75, a, () => { line(d, RED, .4, CREAM); line(d, '#ff9a2e', .13); }); line('M-.18-.8H.18', RED, .46, CREAM); line('M-.3-.8H.3', '#ff9a2e', .13);
  } }
};

// ---- the ground of Sunleaf, as its own drawing has it. The other shelves hang at a height of their own.
const ground = x => -cos(x / 13) * 2.2 + 1.2 + sin(x * .9) * .16;
// A shelf to stand on: turf, a snowy ledge, a row of bricks, or a small landing stage on the lake.
function shelf(zone, w) {
  const m = w - .1, e = w - .4; if (zone === 3) { line(`M${-e} .2V1.1M${e} .2V1.1`, INK, .3); box(-w, 0, w * 2, .42, '#8a5ad0', INK, .22); return line(`M${-m} .04H${m}`, '#efe6ff', .16); }
  if (zone === 2) { line(`M${-m} .45H${m}`, '#5a2c48', .6); line(`M${-m} .22H${m}`, '#e0622f', .42); return line(`M${-m} 0H${m}`, '#ffd98a', .2); }
  const c = zone ? ['#5563cc', '#dfe6ff', '#fff'] : ['#46458c', '#23a07c', '#8ff0a0']; fill(`M${-w} .1H${w}L${w * .5} .95L${-w * .1} 1.25L${-w * .7} .8Z`, c[0]); line(`M${-w} .15H${w}`, c[1], .5); line(`M${-w} -.02H${w}`, c[2], .2);
}
const show = (o, q, time, calm) => { const was = g; g = q; ready(); g.save(); g.lineCap = g.lineJoin = 'round'; o.sign(calm ? 0 : time, calm); g.restore(); g = was; };
for (const id in SIGNS) { const o = SIGNS[id]; o.sign = o.paint; o.paint = (q, time, calm) => show(o, q, time, calm); }
// W, H and time are the numbers the village itself was given. ids holds the memories that are true; one it does not know is passed over.
function draw(q, zone, W, H, time, ids, calm) {
  if (!ids || !ids.length || !ready()) return; const s = Math.min(W, H * 1.5) / 30; g = q; g.save(); g.translate(W / 2, H - s * (zone === 1 ? 5 : 5.2)); g.scale(s, s); g.lineCap = g.lineJoin = 'round';
  for (const id in SIGNS) { const o = SIGNS[id]; if (o.zone === zone && ids.includes(id)) at(o.x, o.down ? ground(o.x) + o.down : o.y, 0, () => { if (o.wide) shelf(zone, o.wide); o.sign(calm ? 0 : time, calm); }); }
  g.restore(); g = null;
}
root.RememberArt = { SIGNS, draw };
})(globalThis);
