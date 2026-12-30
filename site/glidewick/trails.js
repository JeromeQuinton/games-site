// What streams out behind the courier, and the shapes of the lights that follow. Cosmetic only: nothing here is remembered
// from one frame to the next. Every petal, pane and firefly is worked out from where the courier has been (hist).
// Pictures are painted once into small sheets and then stamped, so a full trail costs very little each frame.
(function (root) {
const TAU = Math.PI * 2, CREAM = '#fff6de', INK = '#1c1836', LIGHT = '#ffd84f', A = () => root.Art, cl = (v, a, b) => v < a ? a : v > b ? b : v;
const TRAILS = [
  { id: 'plain', name: 'Ribbon', text: 'The colours of your scarf', cost: 0 },
  { id: 'petals', name: 'Petal fall', text: 'Blossom shaken loose as you pass', cost: 400 },
  { id: 'bubbles', name: 'Soap bubbles', text: 'They wobble, they rise, they pop', cost: 600 },
  { id: 'brush', name: 'Ink brush', text: 'One long stroke in your scarf’s colours', cost: 800 },
  { id: 'notes', name: 'Hummed tune', text: 'The song you are riding to, written down', cost: 1000 },
  { id: 'birds', name: 'Paper birds', text: 'Folded from old letters, and loyal', cost: 1200 },
  { id: 'comet', name: 'Comet tail', text: 'A long bright tail, with stars in it', cost: 1500 },
  { id: 'leaves', name: 'Leaf wake', text: 'Sunleaf’s woods, running along behind', region: 0, marks: 3 },
  { id: 'wildwood', name: 'The wood in bloom', text: 'A vine grows where you have been, and flowers', region: 0, marks: 18 },
  { id: 'panes', name: 'Glass on the wind', text: 'Coloured panes from the Pass', region: 1, marks: 3 },
  { id: 'window', name: 'The long window', text: 'A stained-glass road that comes apart in the wind', region: 1, marks: 18 },
  { id: 'cogs', name: 'Loose cogs', text: 'Nobody at Thunderworks has missed them yet', region: 2, marks: 3 },
  { id: 'engine', name: 'Storm engine', text: 'Great wheels, and the lightning that turns them', region: 2, marks: 18 },
  { id: 'fireflies', name: 'Firefly lane', text: 'They come out because it is quiet', region: 3, marks: 3 },
  { id: 'lastsong', name: 'The last song', text: 'Rings of sound under a sky of light', region: 3, marks: 18 },
  { id: 'stamps', name: 'Loose stamps', text: 'They come unstuck when you hurry', cards: 24 }
];
const LAMPS = [
  { id: 'pod', name: 'Lantern pod', text: 'Picked ripe, and lit', cost: 0 },
  { id: 'paper', name: 'Paper lantern', text: 'Folded, tied and glowing', cost: 300 },
  { id: 'jar', name: 'Candle jar', text: 'A flame that never minds the wind', cost: 450 },
  { id: 'moon', name: 'Little moon', text: 'On loan. Do not ask from whom', cost: 600 },
  { id: 'whale', name: 'Night whale', text: 'A small one, fast asleep', cost: 750 },
  { id: 'acorn', name: 'Acorn lamp', text: 'Carved in Sunleaf', region: 0, marks: 7 },
  { id: 'prism', name: 'Window lamp', text: 'Leaded glass from the Pass', region: 1, marks: 7 },
  { id: 'bulb', name: 'Thunder bulb', text: 'A little storm, kept warm', region: 2, marks: 7 },
  { id: 'glowcap', name: 'Glowcap', text: 'Grows only where it is quiet', region: 3, marks: 7 },
  { id: 'postbox', name: 'Letterbox lamp', text: 'Post goes in, light comes out', cards: 10 },
  { id: 'swallowed', name: 'Rescued light', text: 'It has seen the inside of a shadow', special: 6 },
  { id: 'king', name: 'Small king', text: 'He is happier this size', ride: 'The Hollow King' }
];
// A number from 0 to 1 that is always the same for the same place, so nothing jumps about.
const rnd = (k, n = 0) => { const v = Math.sin(k * 127.1 + n * 311.7 + 4.1) * 43758.5453; return v - Math.floor(v); };

// ---- small pictures, painted once. Each is drawn round 0,0 and fits inside `half` either way.
const PIC = {}, sheets = {}; let LIM = 1e9;
const pic = (name, half, f) => { PIC[name] = { half, f }; };
const HD = 64;
function put(g, name, x, y, sx, sy, rot, a) {
  if (a < .015) return; const p = PIC[name], big = Math.max(Math.abs(sx), Math.abs(sy)) * p.half * .72; if (x > LIM - big) x = LIM - big;
  g.save(); g.globalAlpha = a > 1 ? 1 : a; g.translate(x, y); if (rot) g.rotate(rot); g.scale(sx, sy);
  if (typeof document === 'undefined') p.f(g); else { let s = sheets[name]; if (!s) { const n = Math.ceil(p.half * 2 * HD); s = sheets[name] = document.createElement('canvas'); s.width = s.height = n; const q = s.getContext('2d'); q.translate(n / 2, n / 2); q.scale(HD, HD); q.lineJoin = q.lineCap = 'round'; p.f(q); } g.drawImage(s, -p.half, -p.half, p.half * 2, p.half * 2); }
  g.restore();
}
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const poly = (g, pts, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < pts.length; i++) i ? g.lineTo(pts[i][0], pts[i][1]) : g.moveTo(pts[i][0], pts[i][1]); g.closePath(); g.fill(); };
// Cream edge, then the colour: the cut-paper look of everything else in the game.
const cut = (g, path, col, w = .14, edge = CREAM) => { g.beginPath(); path(g); g.lineWidth = w; g.strokeStyle = edge; g.stroke(); g.fillStyle = col; g.fill(); };
const halo = (g, x, y, r, c, a) => { const T = A(); if (T && T.halo && typeof document !== 'undefined') { g.globalAlpha = 1; T.halo(g, x, y, r, c, a); } };

const petal = g => { g.moveTo(0, .56); g.bezierCurveTo(-.62, .26, -.56, -.46, -.16, -.54); g.lineTo(0, -.36); g.lineTo(.16, -.54); g.bezierCurveTo(.56, -.46, .62, .26, 0, .56); };
[['petal0', '#ff8fbb', '#ff5d95'], ['petal1', '#ffc2da', '#ff8fbb'], ['petal2', '#ff6fa3', '#d93d7c']].forEach(([n, c, d]) => pic(n, .75, g => { cut(g, petal, c); g.fillStyle = d; g.beginPath(); g.moveTo(0, .56); g.quadraticCurveTo(-.3, .1, 0, -.12); g.quadraticCurveTo(.3, .1, 0, .56); g.fill(); }));
const bloom = (n, c, d, mid) => pic(n, 1, g => { for (const pass of [0, 1]) for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * TAU / 5); g.translate(0, -.5); g.scale(.78, .78); if (!pass) { g.beginPath(); petal(g); g.lineWidth = .24; g.strokeStyle = CREAM; g.stroke(); } else { g.beginPath(); petal(g); g.fillStyle = c; g.fill(); g.fillStyle = d; g.beginPath(); g.moveTo(0, .5); g.quadraticCurveTo(-.24, .1, 0, -.1); g.quadraticCurveTo(.24, .1, 0, .5); g.fill(); } g.restore(); } disc(g, 0, 0, .2, mid); });
bloom('blossom', '#ff9cc3', '#ff5d95', CREAM); bloom('wildrose', '#ffffff', '#ffb3d0', '#ff7fae'); bloom('bluebell', '#a99bff', '#6a4dff', CREAM);
pic('bubble', 1, g => { disc(g, 0, 0, .86, 'rgba(214,240,255,.24)'); g.lineWidth = .15; g.strokeStyle = 'rgba(70,60,170,.45)'; g.beginPath(); g.arc(0, 0, .86, 0, TAU); g.stroke(); [['#5ff0ff', 2.3, 3.9], ['#ffffff', 3.7, 5], ['#ff9be0', 4.8, 6.4], ['#b59bff', 0, 1.4], ['#7dffd2', 1.2, 2.5]].forEach(([c, a, b]) => { g.strokeStyle = c; g.lineWidth = .1; g.beginPath(); g.arc(0, 0, .83, a, b); g.stroke(); }); g.strokeStyle = 'rgba(255,155,224,.5)'; g.lineWidth = .16; g.beginPath(); g.arc(0, 0, .64, .3, 1.5); g.stroke(); g.strokeStyle = 'rgba(95,240,255,.55)'; g.beginPath(); g.arc(0, 0, .64, 2.4, 3.3); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(-.36, -.42, .24, .13, -.7, 0, TAU); g.fill(); disc(g, .42, .42, .08, '#ffffff'); });
pic('popped', 1, g => { g.lineWidth = .12; for (let i = 0; i < 7; i++) { g.strokeStyle = ['#ffffff', '#8ff5ff', '#ff9be0'][i % 3]; const a = i * TAU / 7; g.beginPath(); g.moveTo(Math.cos(a) * .6, Math.sin(a) * .6); g.lineTo(Math.cos(a) * .85, Math.sin(a) * .85); g.stroke(); } });
const head = (g, x, y) => { g.save(); g.translate(x, y); g.rotate(-.38); g.beginPath(); g.ellipse(0, 0, .3, .22, 0, 0, TAU); g.restore(); };
const note = (n, col, kind) => pic(n, 1, g => { for (const [c, w] of [[CREAM, .22], [col, 0]]) { g.strokeStyle = c; g.fillStyle = c; const stem = (x, y0, y1) => { g.lineWidth = .13 + w; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); }, hd = (x, y) => { head(g, x, y); g.fill(); if (w) { g.lineWidth = w; g.stroke(); } }; if (kind) { hd(-.45, .5); hd(.38, .32); stem(-.2, .42, -.58); stem(.63, .24, -.76); g.beginPath(); g.moveTo(-.25, -.62); g.lineTo(.68, -.82); g.lineTo(.68, -.52); g.lineTo(-.25, -.32); g.closePath(); g.fill(); if (w) { g.lineWidth = w; g.stroke(); } } else { hd(-.15, .52); stem(.1, .44, -.72); g.beginPath(); g.moveTo(.04, -.76); g.quadraticCurveTo(.14, -.42, .5, -.26); g.quadraticCurveTo(.66, -.05, .46, .2); g.quadraticCurveTo(.5, -.1, .04, -.24); g.closePath(); g.fill(); if (w) { g.lineWidth = w; g.stroke(); } } } });
note('note0', '#7a4dff', 0); note('note1', '#0fa3a8', 1); note('note2', '#ff5f8a', 0); note('note3', '#2f7be8', 1);
// Paper birds, in two parts so that the wings can beat.
[['0', '#ffffff', '#bcd0f5', '#ff7d6b', '#d9503f'], ['1', '#ffffff', '#c9c2f2', '#4d8dff', '#2a5fd0'], ['2', '#ffffff', '#bfe6df', '#17b3a6', '#0b7f7c'], ['3', '#ffffff', '#dcc7f0', '#a066ff', '#7038d6']].forEach(([n, a, b, c, d]) => {
  pic('bird' + n, 1.2, g => { cut(g, g => { g.moveTo(-1.02, -.34); g.lineTo(-.3, .3); g.lineTo(.3, .3); g.lineTo(.74, -.28); g.lineTo(1.06, -.12); g.lineTo(.76, -.46); g.lineTo(.16, .02); g.lineTo(-.34, .04); g.closePath(); }, a, .12, INK); poly(g, [[-1.02, -.34], [-.3, .3], [-.34, .04]], b); poly(g, [[-.3, .3], [.3, .3], [.16, .02]], b); poly(g, [[.74, -.28], [1.06, -.12], [.76, -.46]], c); });
  pic('wing' + n, 1.3, g => { cut(g, g => { g.moveTo(-.36, .12); g.lineTo(.32, .12); g.lineTo(-.46, -1.12); g.closePath(); }, c, .12, INK); poly(g, [[-.36, .12], [0, .12], [-.46, -1.12]], d); });
});
const star = r => g => { for (let i = 0; i < 4; i++) { const a = i * TAU / 4 - TAU / 4, b = a + TAU / 8; if (!i) g.moveTo(Math.cos(a) * r, Math.sin(a) * r); g.quadraticCurveTo(Math.cos(a) * r * .22, Math.sin(a) * r * .22, Math.cos(b) * r * .26, Math.sin(b) * r * .26); g.quadraticCurveTo(Math.cos(a + TAU / 4) * r * .22, Math.sin(a + TAU / 4) * r * .22, Math.cos(a + TAU / 4) * r, Math.sin(a + TAU / 4) * r); } };
[['star0', '#ffffff', '#5fd8ff'], ['star1', '#ffffff', '#ff8fe0'], ['star2', '#ffffff', '#a58bff']].forEach(([n, c, e]) => pic(n, 1, g => { g.beginPath(); star(.8)(g); g.lineWidth = .2; g.strokeStyle = e; g.stroke(); g.fillStyle = c; g.fill(); }));
// Sunleaf
const vein = (g, c) => { g.strokeStyle = c; g.lineWidth = .08; g.beginPath(); g.moveTo(-.92, .02); g.lineTo(.6, 0); for (const x of [-.4, -.05, .28]) { g.moveTo(x, 0); g.lineTo(x + .24, -.22); g.moveTo(x, 0); g.lineTo(x + .24, .22); } g.stroke(); };
const broad = g => { g.moveTo(-.72, 0); g.bezierCurveTo(-.45, -.62, .35, -.6, .86, 0); g.bezierCurveTo(.35, .6, -.45, .62, -.72, 0); };
const oak = g => { g.moveTo(-.75, 0); g.bezierCurveTo(-.7, -.34, -.45, -.42, -.34, -.24); g.bezierCurveTo(-.3, -.66, .06, -.66, .1, -.3); g.bezierCurveTo(.24, -.62, .56, -.5, .52, -.2); g.bezierCurveTo(.98, -.24, .98, .24, .52, .2); g.bezierCurveTo(.56, .5, .24, .62, .1, .3); g.bezierCurveTo(.06, .66, -.3, .66, -.34, .24); g.bezierCurveTo(-.45, .42, -.7, .34, -.75, 0); };
[['leaf0', broad, '#35b45c', '#1d8a4c', '#b6f28a'], ['leaf1', oak, '#ff9a3c', '#dd6a24', '#ffe0a0'], ['leaf2', broad, '#9ad63c', '#62a826', '#f1ffb8'], ['leaf3', oak, '#1c9a78', '#0d7262', '#9df0c8']].forEach(([n, f, c, d, v]) => pic(n, 1.05, g => { cut(g, f, c, .16); g.save(); g.beginPath(); g.rect(-1, 0, 2, 1); g.clip(); g.beginPath(); f(g); g.fillStyle = d; g.fill(); g.restore(); vein(g, v); }));
pic('sprig', 1.05, g => { cut(g, g => { g.moveTo(0, 0); g.bezierCurveTo(.16, -.5, .7, -.56, .98, -.24); g.bezierCurveTo(.8, .16, .3, .24, 0, 0); }, '#3fc06a', .14); g.fillStyle = '#1f9457'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(.5, -.18, .98, -.24); g.bezierCurveTo(.8, .16, .3, .24, 0, 0); g.fill(); });
// Glasswind: panes with blunt corners, so nothing looks sharp
const GLASS = [['#34d6e8', '#a4f6ff'], ['#ff6fa8', '#ffc0da'], ['#8a6bff', '#cbbcff'], ['#ffab3d', '#ffe0a0'], ['#3fd99a', '#bdfadb']];
const blunt = pts => g => { const n = pts.length; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], c = pts[(i + n - 1) % n], t = .2; const p = [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t], q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); g.quadraticCurveTo(a[0], a[1], q[0], q[1]); } g.closePath(); };
const PANE = [[[-.7, -.1], [-.05, -.8], [.72, -.05], [.1, .8]], [[-.62, -.55], [.5, -.68], [.68, .42], [-.4, .66]], [[-.75, .3], [-.3, -.62], [.55, -.6], [.75, .35], [0, .7]]];
GLASS.forEach(([c, l], i) => pic('pane' + i, 1, g => { const P = PANE[i % 3], f = blunt(P); g.beginPath(); f(g); g.lineWidth = .26; g.strokeStyle = INK; g.stroke(); g.lineWidth = .14; g.strokeStyle = CREAM; g.stroke(); g.save(); g.clip(); g.fillStyle = c; g.fillRect(-1, -1, 2, 2); poly(g, [P[0], P[1], [0, 0]], l); const m = P.length; poly(g, [P[m - 1], P[m - 2], [0, 0]], GLASS[(i + 2) % 5][0]); g.globalAlpha = .8; poly(g, [[-.5, .5], [-.3, .56], [.42, -.5], [.24, -.56]], '#ffffff'); g.restore(); }));
// Thunderworks
const cog = (n, c, d, e, teeth) => pic(n, 1.1, g => { const f = g => { for (let i = 0; i < teeth; i++) { const a = i * TAU / teeth, w = TAU / teeth; for (const [r, o] of [[.74, -.3], [.98, -.2], [.98, .2], [.74, .3]]) { const X = Math.cos(a + o * w) * r, Y = Math.sin(a + o * w) * r; i || o !== -.3 ? g.lineTo(X, Y) : g.moveTo(X, Y); } } g.closePath(); }; cut(g, f, c, .16, INK); disc(g, 0, 0, .6, d); for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * TAU / 4 + .4); g.fillStyle = c; g.fillRect(-.1, -.64, .2, .64); g.restore(); } g.strokeStyle = e; g.lineWidth = .09; g.beginPath(); g.arc(0, 0, .67, 0, TAU); g.stroke(); disc(g, 0, 0, .27, e); disc(g, 0, 0, .13, INK); });
cog('cog0', '#d99a58', '#4a3a66', '#ffe6c4', 8); cog('cog1', '#46b9c4', '#1c6180', '#c9fbff', 9); cog('cog2', '#a5b2da', '#4c568c', '#f0f4ff', 8); cog('great0', '#7f6bff', '#33246f', '#c9f6ff', 12); cog('great1', '#37b6d6', '#143f6e', '#e4fdff', 12);
pic('steam', 1, g => { g.globalAlpha = .8; for (const [x, y, r] of [[-.35, .12, .42], [.2, -.14, .52], [.5, .2, .34], [0, .3, .4]]) disc(g, x, y, r, '#e9ecff'); });
// Silent Reach. The light is mint, never gold, so nobody mistakes one for a mote.
const fly = (n, c, d) => pic(n, 1.1, g => { for (const [r, l] of [[-2.35, .5], [-1.7, .56]]) { g.save(); g.translate(.2, -.14); g.rotate(r); cut(g, g => { g.moveTo(0, 0); g.quadraticCurveTo(l * .8, -.26, l, 0); g.quadraticCurveTo(l * .8, .26, 0, 0); }, 'rgba(226,240,255,.92)', .1, d); g.restore(); } cut(g, g => g.ellipse(.4, -.02, .2, .19, 0, 0, TAU), '#3a2f78', .1, '#ffffff'); cut(g, g => g.ellipse(-.18, .1, .54, .36, .16, 0, TAU), c, .16, d); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(-.3, .08, .27, .18, .16, 0, TAU); g.fill(); });
fly('fly0', '#8dffb0', '#12805c'); fly('fly1', '#8ff2ff', '#1c6fae');
// Postage stamps: a toothed edge, a coloured ground and one tiny picture. The last is the gummed back, seen as they turn over.
const teeth = g => { const X = .74, Y = .9, side = (x, y, dx, dy, n) => { const L = Math.hypot(X * 2 * dx, Y * 2 * dy), s = L / n, a = Math.atan2(dy, dx); for (let i = 0; i < n; i++) { const m = (i + .5) * s; g.lineTo(x + dx * (m - .085), y + dy * (m - .085)); g.arc(x + dx * m, y + dy * m, .085, a + Math.PI, a, true); } g.lineTo(x + dx * L, y + dy * L); }; g.moveTo(-X, -Y); side(-X, -Y, 1, 0, 5); side(X, -Y, 0, 1, 6); side(X, Y, -1, 0, 5); side(-X, Y, 0, -1, 6); g.closePath(); };
const stamp = (n, c, d, f) => pic(n, 1.05, g => { cut(g, teeth, CREAM, .1, '#1c183670'); g.fillStyle = c; g.beginPath(); g.rect(-.55, -.71, 1.1, 1.42); g.fill(); g.save(); g.beginPath(); g.rect(-.55, -.71, 1.1, 1.42); g.clip(); g.fillStyle = d; f(g); g.restore(); });
stamp('stamp0', '#ff5a4f', '#c9333f', g => { g.beginPath(); g.moveTo(-.6, .3); g.quadraticCurveTo(-.1, .05, .6, .42); g.lineTo(.6, .8); g.lineTo(-.6, .8); g.fill(); g.strokeStyle = LIGHT; g.lineWidth = .1; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .2; g.moveTo(Math.cos(a) * .36, Math.sin(a) * .36 - .12); g.lineTo(Math.cos(a) * .47, Math.sin(a) * .47 - .12); } g.stroke(); disc(g, 0, -.12, .26, LIGHT); });
stamp('stamp1', '#bff0cf', '#8ed9b0', g => { g.fillRect(-.6, .38, 1.2, .4); g.save(); g.rotate(-.95); g.scale(.66, .66); g.beginPath(); broad(g); g.fillStyle = '#1d8a4c'; g.fill(); vein(g, '#d8ffc0'); g.restore(); });
stamp('stamp2', '#5b3fc8', '#40289c', g => { g.fillRect(-.6, .42, 1.2, .4); disc(g, 0, .06, .47, '#7d62e8'); g.strokeStyle = '#8ff0b0'; g.lineWidth = .1; g.beginPath(); g.moveTo(0, -.3); g.quadraticCurveTo(.02, -.5, .22, -.54); g.stroke(); g.fillStyle = LIGHT; g.beginPath(); g.moveTo(0, -.4); g.bezierCurveTo(.5, -.1, .42, .46, 0, .46); g.bezierCurveTo(-.42, .46, -.5, -.1, 0, -.4); g.fill(); g.fillStyle = CREAM; g.beginPath(); g.ellipse(0, .16, .15, .2, 0, 0, TAU); g.fill(); });
stamp('stamp3', '#2f7be8', '#1d57b8', g => { g.beginPath(); g.moveTo(-.6, .2); g.lineTo(.6, .5); g.lineTo(.6, .8); g.lineTo(-.6, .8); g.fill(); g.fillStyle = CREAM; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - TAU / 4, r = i % 2 ? .19 : .44; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); });
pic('stampback', 1.05, g => { cut(g, teeth, '#f3dfb4', .1, '#1c183670'); g.fillStyle = '#e6c98e'; g.beginPath(); g.roundRect(-.5, -.66, 1, 1.32, .1); g.fill(); });

// ---- where the courier has been. Fixed work space, filled afresh each frame.
const PX = new Float64Array(96), PY = new Float64Array(96), PD = new Float64Array(96); let PN = 0, LEN = 0;
const SX = new Float64Array(40), SY = new Float64Array(40), SD = new Float64Array(40), NX = new Float64Array(40), NY = new Float64Array(40); let SN = 0;
const KX = new Float64Array(40), KY = new Float64Array(40), KD = new Float64Array(40), KK = new Float64Array(40); let KN = 0;
// Read the path back from the courier for up to `len` units; stop at any sudden leap.
function walk(o, len) {
  PN = 0; LEN = 0; const h = o.hist || [], lim = o.x - .1; let d = 0; for (let i = 0; i < h.length && i < 95 && d < len; i++) { let x = h[i][0], y = h[i][1]; if (x > lim) { if (PN || x > o.x + .01) { if (PN && x > PX[PN - 1] + .02) break; if (!PN && i) continue; } x = Math.min(x, lim); } if (PN) { const s = Math.hypot(x - PX[PN - 1], y - PY[PN - 1]); if (s > 4) break; if (s < .001) continue; d += s; } PX[PN] = x; PY[PN] = y; PD[PN++] = d; }
  LEN = Math.min(d, len); return PN > 1 && LEN > .3;
}
// Even steps along that path, with the direction square to it.
function sample(from, step, max) {
  SN = 0; let j = 0; for (let d = from; d <= LEN && SN < max; d += step) { while (j < PN - 2 && PD[j + 1] < d) j++; const u = cl((d - PD[j]) / (PD[j + 1] - PD[j] || 1), 0, 1); SX[SN] = PX[j] + (PX[j + 1] - PX[j]) * u; SY[SN] = PY[j] + (PY[j + 1] - PY[j]) * u; SD[SN++] = d; }
  for (let i = 0; i < SN; i++) { const a = Math.max(0, i - 1), b = Math.min(SN - 1, i + 1), dx = SX[a] - SX[b], dy = SY[a] - SY[b], l = Math.hypot(dx, dy) || 1; NX[i] = -dy / l; NY[i] = dx / l; }
  return SN > 2;
}
// Posts fixed in the world every `gap` units: things hung on them stay where they were dropped while the courier runs on.
function posts(gap, max) {
  KN = 0; let last = Infinity; for (let i = 0; i + 1 < PN && KN < max; i++) { const a = PX[i], b = PX[i + 1]; if (b >= a) continue; for (let k = Math.min(Math.floor(a / gap), last - 1); k * gap > b && KN < max; k--) { const u = (a - k * gap) / (a - b); KX[KN] = k * gap; KY[KN] = PY[i] + (PY[i + 1] - PY[i]) * u; KD[KN] = PD[i] + (PD[i + 1] - PD[i]) * u; KK[KN++] = k; last = k; } }
  return KN;
}
const born = (d, a = .5, w = 1.5) => { const u = cl((d - a) / w, 0, 1); return u * (2 - u); }, fade = d => { const u = 1 - d / (LEN + .01); return u <= 0 ? 0 : Math.min(1, u * 2.8); };
// A tapering band along the sampled path. off(i) slides it sideways, wide(i) is half its width.
function band(g, off, wide) { g.beginPath(); for (let i = 0; i < SN; i++) { const q = off(i) + wide(i), x = Math.min(LIM, SX[i] + NX[i] * q), y = SY[i] + NY[i] * q; i ? g.lineTo(x, y) : g.moveTo(x, y); } for (let i = SN - 1; i >= 0; i--) { const q = off(i) - wide(i); g.lineTo(Math.min(LIM, SX[i] + NX[i] * q), SY[i] + NY[i] * q); } g.closePath(); }
function thread(g, off, more) { if (!more) g.beginPath(); for (let i = 0; i < SN; i++) { const q = off(i), x = Math.min(LIM, SX[i] + NX[i] * q), y = SY[i] + NY[i] * q; i ? g.lineTo(x, y) : g.moveTo(x, y); } }
function along(g, stops) { const n = SN - 1, q = g.createLinearGradient(SX[0], SY[0], SX[n], SY[n]); for (const s of stops) q.addColorStop(s[0], s[1]); return q; }

const FAR = [7.5, 9.5, 12, 15], SEEN = [.64, .78, .88, .95];
const DRAW = {
  petals(g, o, lv, t, n) {
    posts([1.25, 1, .85, .72][lv] * n, 19 / n | 0); for (let i = 0; i < KN; i++) { const k = KK[i], d = KD[i], r = rnd(k), s = (.62 + r * .5) * born(d) * (.9 + lv * .07), side = (rnd(k, 1) - .5) * 2, open = o.calm ? .85 : .35 + .65 * Math.abs(Math.sin(t * (2 + r * 2) + k)), y = KY[i] + side * (.75 + d * .1) + d * .05 + (o.calm ? 0 : Math.sin(t * 1.7 + k * 2) * .18);
      if (lv > 1 && k % 4 === 0) put(g, 'blossom', KX[i], y, s * .95, s * .95, o.calm ? r * 6 : r * 6 + t * .8, SEEN[lv] * fade(d)); else put(g, 'petal' + (r * 3 | 0), KX[i], y, s * open, s, r * 6 + (o.calm ? 0 : Math.sin(t * 1.3 + k) * .9), SEEN[lv] * fade(d)); }
  },
  bubbles(g, o, lv, t, n) {
    posts([1.7, 1.35, 1.05, .85][lv] * n, 17 / n | 0); for (let i = KN - 1; i >= 0; i--) { const k = KK[i], d = KD[i], r = rnd(k), size = (.34 + r * r * .8) * (.92 + lv * .08), life = LEN * (.62 + rnd(k, 2) * .4), u = d / life; if (u > 1.08) continue; const x = KX[i], y = KY[i] + (rnd(k, 1) - .5) * 2.2 - d * d * .01 - d * .05 + (o.calm ? 0 : Math.sin(t * 2 + k) * .12);
      if (u > 1) { put(g, 'popped', x, y, size * (1 + (u - 1) * 5), size * (1 + (u - 1) * 5), k, SEEN[lv] * (1.08 - u) * 11); continue; } const w = o.calm ? 0 : Math.sin(t * 5 + k * 1.7) * .07, s = size * born(d); put(g, 'bubble', x, y, s * (1 + w), s * (1 - w), 0, Math.min(1, SEEN[lv] + .1)); }
  },
  brush(g, o, lv, t, n) {
    if (!sample(.35, LEN / 24 * n, 26)) return; const [a, b] = o.cols, W = [.4, .62, .85, 1.05][lv], L = LEN, end = i => { const u = SD[i] / L; return Math.min(1, SD[i] * .7) * (1 - u * u) * W * (.82 + .3 * Math.sin(SX[i] * .8) * Math.sin(SX[i] * .37 + 1)); }, no = i => o.calm ? 0 : Math.sin(SD[i] * .7 - t * 5) * .16 * SD[i] / L;
    g.globalAlpha = SEEN[lv] * .8; band(g, no, i => end(i) * 1 + .1 * Math.min(1, (L - SD[i]) * .6)); g.fillStyle = CREAM; g.fill(); g.globalAlpha = SEEN[lv]; band(g, no, end); g.fillStyle = a; g.fill();
    // The dry end of the stroke: hairs of the brush showing through.
    g.lineCap = 'round'; for (let j = 0; j < 5 / n; j++) { const q = [-.55, .5, -.1, .78, -.82][j], c = j % 2 ? CREAM : b; g.strokeStyle = c; g.lineWidth = W * [.3, .1, .16, .08, .07][j]; thread(g, i => no(i) + end(i) * q * (1 + SD[i] / L * .5)); g.stroke(); }
    if (lv) { posts([9, 2.4, 1.7, 1.25][lv] * n, 9 / n | 0); for (let i = 0; i < KN; i++) { const k = KK[i], d = KD[i], s = (rnd(k) < .5 ? -1 : 1), r = (.1 + rnd(k, 1) * .2) * born(d, 1) * fade(d), y = KY[i] + s * (W + .3 + rnd(k, 2) * .5); g.globalAlpha = SEEN[lv]; g.fillStyle = a; g.beginPath(); g.ellipse(KX[i], y, r * 1.7, r * .8, -s * .35, 0, TAU); g.fill(); } }
  },
  notes(g, o, lv, t, n) {
    if (!sample(.5, LEN / 22 * n, 24)) return; const G = [.24, .3, .36, .42][lv], ripple = i => Math.sin(SX[i] * .75 + (o.calm ? 0 : t * 1.5)) * .28 * Math.min(1, SD[i] * .3), lines = lv > 1 ? 2 : 1;
    g.lineCap = g.lineJoin = 'round'; const under = along(g, [[0, '#5a3fc800'], [.1, '#5a3fc8b0'], [.6, '#5a3fc880'], [1, '#5a3fc800']]), over = along(g, [[0, '#fff6de00'], [.1, '#fff6de'], [.6, '#fff6dec0'], [1, '#fff6de00']]); g.globalAlpha = SEEN[lv]; for (let j = -lines; j <= lines; j++) { thread(g, i => ripple(i) + j * G * born(SD[i], 0, 2.5)); g.strokeStyle = under; g.lineWidth = .17; g.stroke(); g.strokeStyle = over; g.lineWidth = .08; g.stroke(); }
    posts([2.3, 1.7, 1.45, 1.25][lv] * n, 12 / n | 0); for (let i = 0; i < KN; i++) { const k = KK[i], d = KD[i], r = rnd(k), s = (.8 + lv * .09) * born(d, .8), beat = o.calm ? 0 : Math.abs(Math.sin(t * 4 + k * 1.1)) * .22; put(g, 'note' + (r * 4 | 0), KX[i], KY[i] + Math.sin(KX[i] * .75 + (o.calm ? 0 : t * 1.5)) * -.28 + (rnd(k, 1) - .5) * G * 4.4 - .15 - beat, s, s, o.calm ? 0 : Math.sin(t * 4 + k * 1.1) * .13, SEEN[lv] * fade(d)); }
  },
  birds(g, o, lv, t, n) {
    const many = Math.ceil([3, 5, 7, 10][lv] / n); if (!sample(1.7, 1.45 * n, many)) return; for (let i = SN - 1; i >= 0; i--) { const d = SD[i], v = i % 2 ? 1 : -1, s = (.85 + lv * .07) * (1 - d / 40), spread = (.7 + Math.min(1, d * .12) * .75) * (lv > 1 ? 1 : .7), x = SX[i] + (o.calm ? 0 : Math.sin(t * 1.4 + i * 1.9) * .25), y = SY[i] + v * spread + (o.calm ? 0 : Math.sin(t * 2.3 + i * 1.3) * .2), rot = cl(Math.atan2(-NX[i], NY[i]), -.6, .6) * .7 - .05, flap = o.calm ? .8 : .28 + .82 * Math.sin(t * 9 - i * .9), a = SEEN[lv] * Math.min(1, (LEN - d) * .5) + .05, c = i % 4; put(g, 'bird' + c, x, y, s, s, rot, a); put(g, 'wing' + c, x, y + .02, s, s * (Math.abs(flap) < .12 ? .12 : flap), rot, a); }
  },
  comet(g, o, lv, t, n) {
    if (!sample(.2, LEN / 23 * n, 25)) return; const W = [.5, .78, 1.08, 1.4][lv], L = LEN, slim = i => { const u = SD[i] / L; return W * Math.min(1, .35 + SD[i] * .5) * Math.pow(1 - u, .8); }, wave = i => (o.calm ? 0 : Math.sin(SD[i] * .9 - t * 7) * .1 * SD[i] / L * 3), no = () => 0;
    halo(g, SX[1], SY[1], 1.6 + lv * .5, '#7fd8ff', .35 + lv * .1);
    g.globalAlpha = SEEN[lv]; band(g, wave, slim); g.fillStyle = along(g, [[0, '#3fa8ff'], [.3, '#6a5bff'], [.7, '#c04bffd0'], [1, '#ff5fc800']]); g.fill();
    band(g, wave, i => slim(i) * .58); g.fillStyle = along(g, [[0, '#d8fbff'], [.3, '#6fe6ff'], [.75, '#ff8fe8e0'], [1, '#ff8fe800']]); g.fill();
    band(g, wave, i => slim(i) * .22); g.fillStyle = along(g, [[0, '#ffffff'], [.6, '#ffffffd0'], [1, '#ffffff00']]); g.fill();
    if (lv > 1) { g.lineCap = 'round'; for (const s of n > 1 ? [1] : [1, -1]) { thread(g, i => s * Math.sin(SX[i] * .8 + (o.calm ? 0 : t)) * (slim(i) + .45) * Math.min(1, SD[i] * .25)); g.strokeStyle = s > 0 ? '#9fefff' : '#ffa6ee'; g.lineWidth = .11; g.globalAlpha = .7; g.stroke(); } }
    posts([2.4, 1.7, 1.2, .95][lv] * n, 14 / n | 0); for (let i = 0; i < KN; i++) { const k = KK[i], d = KD[i], r = rnd(k), tw = o.calm ? 1 : .72 + .28 * Math.sin(t * 6 + k * 2.4), s = (.3 + r * .42) * (.85 + lv * .1) * born(d) * tw; put(g, 'star' + (k % 3 + 3) % 3, KX[i], KY[i] + (rnd(k, 1) - .5) * 2 * (.4 + W * .8 + d * .06), s, s, 0, SEEN[lv] * fade(d) + .05); }
  },
  leaves(g, o, lv, t, n) {
    posts([1.5, 1.2, .98, .82][lv] * n, 18 / n | 0); for (let i = 0; i < KN; i++) { const k = KK[i], d = KD[i], r = rnd(k), s = (.62 + r * .42) * born(d) * (.9 + lv * .08), turn = KX[i] * .95 + (k % 2 ? Math.PI : 0) + (o.calm ? 0 : t * 1.6), y = KY[i] + Math.sin(turn) * (.35 + Math.min(1, d * .12) * (.6 + lv * .14)) + d * .03; put(g, 'leaf' + (rnd(k, 1) * 4 | 0), KX[i], y, s, s * (o.calm ? .85 : .5 + .5 * Math.abs(Math.cos(turn * 1.3 + k))), (o.calm ? 0 : Math.cos(turn) * .7) + (r - .5) * 1.6, SEEN[lv] * fade(d) + .04); }
  },
  wildwood(g, o, lv, t, n) {
    if (!sample(.4, LEN / 25 * n, 27)) return; const am = [.4, .55, .72, .85][lv], F = 1.05, sway = o.calm ? 0 : Math.sin(t * 1.6) * .08, amp = d => am * Math.min(1, d * .3), curl = s => i => s * Math.sin(SX[i] * F) * amp(SD[i]) + sway; g.lineCap = g.lineJoin = 'round'; const fading = [[0, '#fff6de00'], [.08, '#fff6de'], [.65, '#fff6de'], [1, '#fff6de00']], green = c => [[0, c + '00'], [.08, c], [.65, c], [1, c + '00']];
    g.globalAlpha = SEEN[lv] * .8; const rim = along(g, fading); for (const s of lv > 0 ? [-1, 1] : [1]) { thread(g, curl(s)); g.strokeStyle = rim; g.lineWidth = .32; g.stroke(); g.strokeStyle = along(g, green(s > 0 ? '#1f8a55' : '#7a5a34')); g.lineWidth = .17; g.stroke(); }
    posts([1.6, 1.15, .95, .82][lv] * n, 19 / n | 0); for (let i = KN - 1; i >= 0; i--) { const k = KK[i], d = KD[i], r = rnd(k), s = lv > 0 && k % 2 ? -1 : 1, v = Math.sin(KX[i] * F) * amp(d) * s, up = v > 0 ? 1 : -1, y = KY[i] + v + sway, z = born(d, .9, 3) * (.92 + lv * .1), a = SEEN[lv] * fade(d) + .04, wob = o.calm ? 0 : Math.sin(t * 2.4 + k) * .12;
      if ((k % 3 + 3) % 3 === 0 && lv > 0) { const b = born(d, 1.8, 2.6) * (.7 + r * .22) * (.88 + lv * .1); put(g, ['wildrose', 'blossom', 'bluebell'][rnd(k, 3) * 3 | 0], KX[i], y, b, b, r * 6 + wob, a); } else put(g, 'sprig', KX[i], y, z, z * up * -1, up * (1.15 + r * .4) - (up > 0 ? .1 : -.1) + wob, a); }
    if (lv > 2) for (let i = 1; i < KN; i += 3) { const k = KK[i], d = KD[i], s = .34 * born(d, 1, 3); put(g, 'petal1', KX[i] + .4, KY[i] - 1.5 - rnd(k, 4) * .6 + d * .16 + (o.calm ? 0 : Math.sin(t * 2 + k) * .2), s, s, k + (o.calm ? 0 : t), .85 * fade(d)); }
  },
  panes(g, o, lv, t, n) {
    if (sample(.6, LEN / 14 * n, 16)) { g.lineCap = 'round'; g.beginPath(); for (const s of lv > 1 && n < 2 ? [-1, 1] : [1]) thread(g, i => s * (.35 + .5 * Math.sin(SX[i] * .5 + 1)) * Math.min(1, SD[i] * .3) * (1 + lv * .15), 1); g.strokeStyle = along(g, [[0, '#ffffff00'], [.2, '#ffffff'], [.6, '#ffffffb0'], [1, '#ffffff00']]); g.lineWidth = .1; g.globalAlpha = SEEN[lv] * .8; g.stroke(); }
    posts([1.75, 1.35, 1.12, .95][lv] * n, 16 / n | 0); for (let i = 0; i < KN; i++) { const k = KK[i], d = KD[i], r = rnd(k), s = (.55 + r * .4) * born(d) * (.95 + lv * .08), flip = o.calm ? .9 : .4 + .6 * Math.abs(Math.sin(t * 1.5 + k * 1.3)), y = KY[i] + (rnd(k, 1) - .5) * (1.9 + d * .1) - d * .02 + (o.calm ? 0 : Math.sin(t * 1.8 + k) * .15); put(g, 'pane' + (rnd(k, 2) * 5 | 0), KX[i], y, s * flip, s, r * 1.4 - .7 + (o.calm ? 0 : Math.sin(t + k) * .3), SEEN[lv] * fade(d) + .04); }
  },
  window(g, o, lv, t, n) {
    const gap = 1.15 * n; posts(gap, Math.ceil(13 / n)); if (KN < 2) return; const W = [.42, .58, .74, .88][lv]; g.lineJoin = 'round';
    halo(g, KX[0], KY[0], 1.4 + lv * .5, '#ffffff', .3 + lv * .08);
    for (let i = KN - 2; i >= 0; i--) {
      // Each pane is whole near the courier, then shrinks in its lead, turns, and drifts off up the wind.
      const k = KK[i], d = (KD[i] + KD[i + 1]) / 2, loose = cl((d / LEN - .45) / .55, 0, 1), a = SEEN[lv] * (1 - loose * loose) * born(d, .2, 1); if (a < .03) continue; const w0 = W * Math.min(1, KD[i] * .55) * (1 + .22 * Math.sin(KX[i] * .9)), w1 = W * Math.min(1, KD[i + 1] * .55) * (1 + .22 * Math.sin(KX[i + 1] * .9)), sway = o.calm ? 0 : .12, y0 = KY[i] + Math.sin(KX[i] * .7 + t * 1.6 * (sway ? 1 : 0)) * sway, y1 = KY[i + 1] + Math.sin(KX[i + 1] * .7 + t * 1.6 * (sway ? 1 : 0)) * sway, xm = (KX[i] + KX[i + 1]) / 2, ym = (y0 + y1) / 2, mix = .3 + rnd(k, 5) * .4;
      const X0 = KX[i] - xm, X1 = KX[i + 1] - xm, Y0 = y0 - ym, Y1 = y1 - ym, C = GLASS[(k % 5 + 5) % 5], D = GLASS[((k * 2 + 2) % 5 + 5) % 5], E = GLASS[((k * 3 + 1) % 5 + 5) % 5];
      for (let half = 0; half < (n > 1 ? 1 : 2); half++) { const s = half ? -1 : 1, m0 = w0 * (mix * 2 - 1) * .7, m1 = w1 * ((.3 + rnd(k - 1, 5) * .4) * 2 - 1) * .7, z = 1 - loose * .35; g.save(); g.globalAlpha = a; g.translate(Math.min(xm, LIM - .6) - loose * .2, ym + s * loose * (.5 + rnd(k, half) * .9) - loose * .5); g.rotate(loose * (rnd(k, half + 2) - .5) * 2.2); g.scale(z, z);
        const e0 = n > 1 ? -w0 : m0, e1 = n > 1 ? -w1 : m1; g.beginPath(); g.moveTo(X0, Y0 + s * w0); g.lineTo(X1, Y1 + s * w1); g.lineTo(X1, Y1 + e1); g.lineTo(X0, Y0 + e0); g.closePath(); g.fillStyle = (half ? D : C)[0]; g.fill(); g.lineWidth = .2; g.strokeStyle = INK; g.stroke(); g.lineWidth = .1; g.strokeStyle = CREAM; g.stroke();
        // a paler corner, and light sliding along the whole window
        const shine = o.calm ? .35 : Math.pow(.5 + .5 * Math.sin(xm * .8 + t * 3.2), 5) * .55; g.fillStyle = (half ? E : C)[1]; g.globalAlpha = a * .75; g.beginPath(); g.moveTo(X0 - .1, Y0 + s * w0 * .88); g.lineTo(X0 * .1, (Y0 + Y1) / 2 + s * (w0 + w1) * .44); g.lineTo(X0 - .1, Y0 + e0 + s * .12); g.closePath(); g.fill(); if (shine > .06) { g.globalAlpha = a * shine; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(X0 - .06, Y0 + s * w0 * .9); g.lineTo(X1 + .06, Y1 + s * w1 * .9); g.lineTo(X1 + .06, Y1 + e1 + s * .07); g.lineTo(X0 - .06, Y0 + e0 + s * .07); g.closePath(); g.fill(); } g.restore(); }
    }
  },
  cogs(g, o, lv, t, n) {
    if (lv > 1) { posts(2.4 * n, 6); for (let i = 0; i < KN; i++) { const k = KK[i], d = KD[i], s = (.5 + d * .05) * born(d); put(g, 'steam', KX[i], KY[i] - .6 - d * .09, s, s, 0, .34 * fade(d)); } }
    posts([2, 1.6, 1.3, 1.08][lv] * n, 14 / n | 0); for (let i = 0; i < KN; i++) { const k = KK[i], d = KD[i], r = rnd(k), s = (.46 + r * .4) * born(d) * (.95 + lv * .07), hop = o.calm ? 0 : Math.abs(Math.sin(t * 3 + k * 1.7)) * .4; put(g, 'cog' + (rnd(k, 2) * 3 | 0), KX[i], KY[i] + (rnd(k, 1) - .5) * (2 + d * .08) + .2 - hop, s, s, r * 6 + (o.calm ? 0 : t * (k % 2 ? 2.6 : -2.6) / (.5 + r)), SEEN[lv] * fade(d) + .04); }
  },
  engine(g, o, lv, t, n) {
    const gap = 1.62; posts(gap, 9); const S = [.6, .72, .84, .95][lv]; halo(g, KN ? KX[0] : o.x - 1, KN ? KY[0] : o.y - 1, 1.8 + lv * .6, '#8f7bff', .3 + lv * .12);
    for (let i = KN - 1; i >= 0; i--) { const k = KK[i]; if (n > 1 && k % 2) continue; const d = KD[i], odd = k % 2 ? 1 : -1, s = S * born(d, .6, 2) * (1 - d / LEN * .25); put(g, k % 2 ? 'great1' : 'great0', KX[i], KY[i] + odd * .72 * S, s, s, (k % 2 ? TAU / 24 : 0) + (o.calm ? 0 : odd * t * 1.9), SEEN[lv] * fade(d) * .96 + .03); }
    // The bolt changes its path eight times a second but never its brightness, so it does not flash.
    if (!sample(.5, Math.max(.8, LEN / 17) * n, 19)) return; const beat = o.calm ? 3 : Math.floor(t * 8), bolt = j => i => i && i < SN - 1 ? (rnd(i + j * 40, beat % 97) - .5) * (1 + lv * .32) * Math.min(1, SD[i] * .5) : 0; g.lineCap = g.lineJoin = 'round';
    const glow = along(g, [[0, '#6a2bff'], [.65, '#4a5bffe0'], [1, '#4a5bff00']]), core = along(g, [[0, '#ffffff'], [.7, '#d8fbff'], [1, '#d8fbff00']]); for (let j = 0; j < (lv > 1 && n < 2 ? 2 : 1); j++) { thread(g, bolt(j)); g.globalAlpha = .9 * SEEN[lv]; g.strokeStyle = glow; g.lineWidth = j ? .3 : .46; g.stroke(); g.globalAlpha = SEEN[lv]; g.strokeStyle = core; g.lineWidth = j ? .11 : .2; g.stroke(); }
    if (lv > 0) for (let i = 2; i < SN - 2; i += 4 * n) { const s = (.2 + rnd(i, beat % 97) * .22) * (.8 + lv * .1); put(g, 'star' + (i % 2 ? 0 : 2), SX[i] + NX[i] * bolt(0)(i), SY[i] + NY[i] * bolt(0)(i), s, s, 0, SEEN[lv] * fade(SD[i])); }
  },
  fireflies(g, o, lv, t, n) {
    if (lv) { posts(3.6, 4 / n); g.lineWidth = .1; g.strokeStyle = '#c9f7ff'; for (let i = 0; i < KN; i++) { const d = KD[i], r = .3 + d * .2; g.globalAlpha = SEEN[lv] * fade(d) * .55 * born(d); g.beginPath(); g.ellipse(Math.min(KX[i], LIM - r * .5), KY[i], r * .5, r, 0, 0, TAU); g.stroke(); } }
    posts([1.9, 1.5, 1.22, 1][lv] * n, 13 / n | 0); for (let i = 0; i < KN; i++) { const k = KK[i], d = KD[i], r = rnd(k), w = o.calm ? 0 : t * (.8 + r * .9), x = Math.min(LIM - .7, KX[i] + Math.sin(w + k * 2.2) * .4), y = KY[i] + (rnd(k, 1) - .5) * (1.9 + lv * .35) + Math.sin(w * 1.7 + k) * .38, lit = o.calm ? .8 : .55 + .45 * Math.sin(t * 2.2 + k * 1.9), s = (.62 + r * .22) * born(d) * (.95 + lv * .08), a = SEEN[lv] * fade(d), c = r < .7; halo(g, x - .1, y, 1 + lit * .6, c ? '#5dff9a' : '#6fe9ff', a * (.35 + lit * .4)); put(g, c ? 'fly0' : 'fly1', x, y, s, s, o.calm ? 0 : Math.cos(w + k * 2.2) * .3, a + .08); }
  },
  // They leave in a neat row, as if off a sheet, then work loose and turn over and over, face and gummed back.
  stamps(g, o, lv, t, n) {
    posts([1.7, 1.35, 1.12, .95][lv] * n, 17 / n | 0); for (let i = KN - 1; i >= 0; i--) { const k = KK[i], d = KD[i], r = rnd(k), loose = cl(d * .3, 0, 1), s = (.6 + r * .2) * born(d) * (.88 + lv * .08), turn = o.calm ? r * .9 : r * 6 + t * (1.5 + rnd(k, 3) * 1.3), flat = 1 - loose + loose * (.3 + .7 * Math.cos(turn)), face = Math.abs(flat), y = KY[i] + (rnd(k, 1) - .5) * loose * (1.7 + d * .11) + d * .04 + (o.calm ? 0 : Math.sin(t * 2.1 + k * 1.9) * .2 * loose);
      put(g, flat < 0 ? 'stampback' : 'stamp' + ((k % 4 + 4) % 4), KX[i], y, s * (.16 + .84 * face), s, (r - .5) * (.3 + loose * 1.5) + (o.calm ? 0 : Math.sin(t * 1.4 + k) * .5 * loose), SEEN[lv] * fade(d) + .04); }
  },
  lastsong(g, o, lv, t, n) {
    // A curtain of cold light hung from the road the courier took.
    if (sample(.4, LEN / 23 * n, 25)) { const H = [.9, 1.5, 2.2, 2.9][lv], q = o.calm ? 0 : t; for (let j = 0; j < (n > 1 ? 1 : 2); j++) { const hang = i => H * (j ? .62 : 1) * born(SD[i], 0, 4) * Math.min(1, (LEN - SD[i]) * .28) * (.74 + .26 * Math.sin(SX[i] * (1.5 + j) + q * 1.3 + j * 2)); g.beginPath(); for (let i = 0; i < SN; i++) { const x = SX[i], y = SY[i] + .25 + Math.sin(SX[i] * .8 + q + j) * .2; i ? g.lineTo(x, y) : g.moveTo(x, y); } for (let i = SN - 1; i >= 0; i--) g.lineTo(SX[i] - .3, SY[i] - hang(i)); g.closePath(); g.fillStyle = along(g, j ? [[0, '#8dffd000'], [.12, '#8dffd0'], [.55, '#7fc8ff'], [1, '#a58bff00']] : [[0, '#6fe9ff00'], [.12, '#5fdcff'], [.5, '#8a6bff'], [1, '#ff7fe000']]); g.globalAlpha = SEEN[lv] * (j ? .8 : .72); g.fill(); }
      thread(g, i => -.05 - Math.sin(SX[i] * .8 + q) * .2 * 1); g.strokeStyle = along(g, [[0, '#ffffff00'], [.1, '#ffffff'], [.6, '#d8fff0'], [1, '#d8fff000']]); g.lineWidth = .1; g.globalAlpha = SEEN[lv]; g.lineCap = 'round'; g.stroke(); }
    // Rings of sound, standing where they were rung and opening as you leave them.
    posts([4.2, 3.2, 2.6, 2.1][lv] * n, 7 / n | 0); for (let i = KN - 1; i >= 0; i--) { const d = KD[i], a = SEEN[lv] * fade(d) * born(d); const r = .35 + d * (.16 + lv * .02), x = Math.min(KX[i], LIM - r * .42), y = KY[i]; g.beginPath(); g.ellipse(x, y, r * .42, r, 0, 0, TAU); if (lv > 1 && n < 2) { g.moveTo(x + r * .24, y); g.ellipse(x, y, r * .24, r * .58, 0, 0, TAU); } g.globalAlpha = a * .55; g.strokeStyle = '#4b3fb0'; g.lineWidth = .22; g.stroke(); g.globalAlpha = a; g.strokeStyle = KK[i] % 2 ? '#a8ffdc' : '#e2d6ff'; g.lineWidth = .11; g.stroke(); }
    posts([2.6, 2, 1.7, 1.45][lv] * n, 9 / n | 0); for (let i = 0; i < KN; i++) { const k = KK[i], d = KD[i], a = SEEN[lv] * fade(d), y = KY[i] - (.2 + rnd(k) * (lv * .5 + .6)) + (o.calm ? 0 : Math.sin(t * 1.9 + k) * .25), s = .6 * born(d) * (.95 + lv * .06); halo(g, Math.min(LIM - .6, KX[i]), y, 1.3 + (o.calm ? 0 : Math.sin(t * 2.4 + k) * .3), k % 2 ? '#5dff9a' : '#6fe9ff', a * .75); put(g, k % 2 ? 'fly0' : 'fly1', KX[i], y, s, s, 0, a); }
  }
};
function draw(g, id, o) {
  const h = o.hist || [], lv = cl(o.lv | 0, 0, 3), c = o.cols;
  // Exactly the two-colour ribbon the game has always drawn. Nothing at all until flow builds.
  if (!DRAW[id]) { if (lv > 0) { g.lineCap = 'round'; for (let i = 1; i < Math.min(h.length, 14 + lv * 10); i++) { g.globalAlpha = (1 - i / (14 + lv * 10)) * .22 * lv; g.strokeStyle = i % 2 ? c[0] : c[1]; g.lineWidth = .9 * (1 - i / 50); g.beginPath(); g.moveTo(...h[i - 1]); g.lineTo(...h[i]); g.stroke(); } g.globalAlpha = 1; } return; }
  LIM = o.x - .1; if (walk(o, FAR[lv])) { const cap = g.lineCap, join = g.lineJoin; DRAW[id](g, o, lv, o.time || 0, o.lite ? 2 : 1); g.lineCap = cap; g.lineJoin = join; } LIM = 1e9; g.globalAlpha = 1;
}

// ---- the lights. All share a dark gold edge, a gold heart and a cream flame, so every one still reads as a light you are carrying.
const EDGE = '#a94f14', WARM = '#ff9d2e';
const heart = (g, x, y, r) => { g.fillStyle = CREAM; g.beginPath(); g.moveTo(x, y - r * 1.7); g.bezierCurveTo(x + r * .3, y - r * .8, x + r, y - r * .3, x + r * .8, y + r * .35); g.bezierCurveTo(x + r * .5, y + r, x - r * .5, y + r, x - r * .8, y + r * .35); g.bezierCurveTo(x - r, y - r * .3, x - r * .1, y - r * .7, x, y - r * 1.7); g.fill(); };
pic('l-paper', 1.7, g => { g.strokeStyle = INK; g.lineWidth = .14; g.beginPath(); g.moveTo(0, -1.5); g.lineTo(0, -1.1); g.moveTo(0, 1.05); g.lineTo(0, 1.55); g.stroke(); cut(g, g => g.ellipse(0, 0, 1.18, .98, 0, 0, TAU), WARM, .22, EDGE); g.fillStyle = LIGHT; g.beginPath(); g.ellipse(0, 0, .82, .96, 0, 0, TAU); g.fill(); g.fillStyle = CREAM; g.beginPath(); g.ellipse(0, 0, .36, .92, 0, 0, TAU); g.fill(); g.strokeStyle = '#d9731fb0'; g.lineWidth = .09; for (const y of [-.5, 0, .5]) { const w = Math.sqrt(1 - y * y) * 1.12; g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y + .14, w, y); g.stroke(); } g.fillStyle = INK; g.beginPath(); g.roundRect(-.5, -1.18, 1, .28, .1); g.roundRect(-.5, .9, 1, .28, .1); g.fill(); disc(g, 0, 1.52, .13, WARM); });
pic('l-jar', 1.7, g => { g.strokeStyle = INK; g.lineWidth = .12; g.beginPath(); g.arc(0, -.95, .62, Math.PI, 0); g.stroke(); cut(g, g => g.roundRect(-.92, -.78, 1.84, 2, .5), '#ffe27a', .2, INK); g.fillStyle = '#fff1b8'; g.beginPath(); g.roundRect(-.76, -.62, 1.52, 1.68, .38); g.fill(); g.fillStyle = WARM; g.beginPath(); g.roundRect(-.42, .42, .84, .66, .1); g.fill(); g.fillStyle = EDGE; g.beginPath(); g.moveTo(0, -.68); g.bezierCurveTo(.2, -.3, .5, -.1, .42, .16); g.bezierCurveTo(.3, .52, -.3, .52, -.42, .16); g.bezierCurveTo(-.5, -.1, -.15, -.25, 0, -.68); g.fill(); g.fillStyle = LIGHT; g.beginPath(); g.ellipse(0, .1, .27, .34, 0, 0, TAU); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = .13; g.beginPath(); g.moveTo(-.58, -.3); g.lineTo(-.58, .5); g.stroke(); g.fillStyle = '#c9671d'; g.beginPath(); g.roundRect(-.74, -1.08, 1.48, .38, .12); g.fill(); g.strokeStyle = INK; g.lineWidth = .1; g.stroke(); });
pic('l-moon', 1.7, g => { const f = g => { g.arc(0, 0, 1.2, .95, 5.35); g.bezierCurveTo(-.25, -.75, -.25, .75, .7, .98); }; cut(g, f, LIGHT, .26, EDGE); g.save(); g.beginPath(); f(g); g.clip(); disc(g, -.32, -.05, .92, CREAM); g.restore(); g.fillStyle = '#ffc93f'; g.beginPath(); g.arc(-.72, .3, .17, 0, TAU); g.arc(-.45, -.62, .12, 0, TAU); g.fill(); g.strokeStyle = EDGE; g.lineWidth = .1; g.beginPath(); g.arc(-.62, -.12, .16, .3, 2.8); g.stroke(); g.save(); g.translate(.62, 0); g.beginPath(); star(.52)(g); g.lineWidth = .16; g.strokeStyle = EDGE; g.stroke(); g.fillStyle = CREAM; g.fill(); g.restore(); });
pic('l-whale', 1.9, g => { const body = g => { g.moveTo(1.3, .1); g.bezierCurveTo(1.25, -1, -.15, -1.12, -.72, -.22); g.bezierCurveTo(-.95, .06, -1.1, -.05, -1.18, -.25); g.bezierCurveTo(-1.7, -.35, -1.72, -.78, -1.5, -.95); g.bezierCurveTo(-1.3, -.9, -1.16, -.8, -1.08, -.62); g.bezierCurveTo(-.95, -.85, -.78, -.95, -.52, -.9); g.bezierCurveTo(-.48, -.55, -.62, -.36, -.8, -.24); g.bezierCurveTo(-.9, .9, .1, 1.02, .6, .92); g.bezierCurveTo(1.08, .82, 1.3, .55, 1.3, .1); }; cut(g, body, LIGHT, .24, EDGE); g.save(); g.beginPath(); body(g); g.clip(); g.fillStyle = WARM; g.fillRect(-2, -1.2, 2.2, .62); g.fillStyle = CREAM; g.beginPath(); g.ellipse(.55, .82, 1.1, .6, -.1, 0, TAU); g.fill(); g.restore(); g.strokeStyle = EDGE; g.lineWidth = .11; g.beginPath(); g.arc(.72, -.08, .17, .2, 2.9); g.stroke(); g.fillStyle = WARM; g.beginPath(); g.moveTo(.1, .4); g.quadraticCurveTo(-.2, 1, -.62, 1.02); g.quadraticCurveTo(-.5, .5, -.2, .3); g.fill(); g.strokeStyle = CREAM; g.lineWidth = .14; g.beginPath(); g.moveTo(.35, -.95); g.quadraticCurveTo(.3, -1.4, 0, -1.45); g.moveTo(.35, -.95); g.quadraticCurveTo(.42, -1.4, .72, -1.42); g.stroke(); });
pic('l-acorn', 1.7, g => { cut(g, g => { g.moveTo(-.92, -.3); g.bezierCurveTo(-.95, .6, -.4, 1, 0, 1.38); g.bezierCurveTo(.4, 1, .95, .6, .92, -.3); g.closePath(); }, LIGHT, .22, EDGE); heart(g, 0, .42, .46); cut(g, g => { g.moveTo(-1.12, -.22); g.bezierCurveTo(-1.1, -1.22, 1.1, -1.22, 1.12, -.22); g.quadraticCurveTo(0, .1, -1.12, -.22); }, '#9a5a2c', .16, INK); g.strokeStyle = '#e0a05a'; g.lineWidth = .1; g.beginPath(); for (const x of [-.55, 0, .55]) { g.moveTo(x - .22, -.66); g.lineTo(x, -.42); g.lineTo(x + .22, -.66); } g.stroke(); g.strokeStyle = INK; g.lineWidth = .2; g.beginPath(); g.moveTo(0, -.96); g.quadraticCurveTo(0, -1.3, .2, -1.45); g.stroke(); g.fillStyle = '#4fc77a'; g.beginPath(); g.moveTo(.1, -1.2); g.quadraticCurveTo(.6, -1.7, 1.2, -1.3); g.quadraticCurveTo(.7, -.95, .1, -1.2); g.fill(); });
pic('l-prism', 1.7, g => { g.strokeStyle = INK; g.lineWidth = .14; g.beginPath(); g.arc(0, -1.28, .2, 0, TAU); g.stroke(); const P = [[0, -1.12], [.98, -.5], [.8, .82], [0, 1.22], [-.8, .82], [-.98, -.5]]; poly(g, P, LIGHT); poly(g, [P[0], P[1], [0, -.3]], '#ff7fb0'); poly(g, [P[0], P[5], [0, -.3]], '#5fdcee'); poly(g, [P[2], P[3], [0, .6]], '#4fd6a0'); poly(g, [P[4], P[3], [0, .6]], '#9a7dff'); poly(g, [[0, -.78], [.6, .1], [0, .92], [-.6, .1]], CREAM); g.strokeStyle = INK; g.lineWidth = .17; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.stroke(); g.strokeStyle = EDGE; g.lineWidth = .09; g.beginPath(); g.moveTo(0, -.78); g.lineTo(.6, .1); g.lineTo(0, .92); g.lineTo(-.6, .1); g.closePath(); g.stroke(); });
pic('l-bulb', 1.7, g => { cut(g, g => { g.arc(0, -.38, 1.02, 2.2, .94); g.bezierCurveTo(.46, .62, .42, .7, .42, .82); g.lineTo(-.42, .82); g.bezierCurveTo(-.42, .7, -.46, .62, -.6, .44); }, '#ffe887', .2, INK); disc(g, 0, -.38, .72, CREAM); g.strokeStyle = WARM; g.lineWidth = .26; g.lineJoin = 'round'; g.beginPath(); g.moveTo(.2, -.96); g.lineTo(-.22, -.34); g.lineTo(.22, -.34); g.lineTo(-.14, .3); g.stroke(); g.fillStyle = '#6fb6d8'; g.strokeStyle = INK; g.lineWidth = .12; g.beginPath(); g.roundRect(-.48, .74, .96, .6, .12); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-.46, 1.04); g.lineTo(.46, .98); g.stroke(); });
pic('l-glowcap', 1.7, g => { cut(g, g => { g.moveTo(-.34, 0); g.quadraticCurveTo(-.24, .7, -.5, 1.22); g.quadraticCurveTo(0, 1.42, .5, 1.22); g.quadraticCurveTo(.24, .7, .34, 0); g.closePath(); }, CREAM, .18, EDGE); cut(g, g => { g.moveTo(-1.28, .1); g.bezierCurveTo(-1.2, -1.55, 1.2, -1.55, 1.28, .1); g.quadraticCurveTo(0, .46, -1.28, .1); }, LIGHT, .22, EDGE); g.fillStyle = CREAM; g.beginPath(); g.ellipse(-.1, .1, .82, .17, 0, 0, TAU); g.fill(); g.fillStyle = WARM; for (const [x, y, r] of [[-.62, -.42, .2], [.05, -.76, .24], [.68, -.38, .19]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } g.strokeStyle = '#fffdf0'; g.lineWidth = .12; g.beginPath(); g.arc(0, .05, 1, 3.7, 4.3); g.stroke(); });
pic('l-swallowed', 1.7, g => { const P = []; for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - TAU / 4, r = i % 2 ? .62 : 1.12; P.push([.2 + Math.cos(a) * r, .1 + Math.sin(a) * r]); } const f = g => { P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); }; g.lineJoin = 'round'; const c = g => { g.arc(0, 0, 1.42, .95, 5.1); g.bezierCurveTo(-.75, -1.05, -1.15, .75, .826, 1.155); g.closePath(); }; cut(g, c, '#3a2386', .24, CREAM); g.strokeStyle = '#7d5cff'; g.lineWidth = .13; g.beginPath(); g.arc(0, 0, 1.3, 1.5, 4.5); g.stroke(); cut(g, f, LIGHT, .3, EDGE); g.save(); g.beginPath(); f(g); g.clip(); disc(g, .2, .1, .62, '#ffe98a'); g.restore(); heart(g, .2, .2, .36); });
pic('l-king', 1.7, g => { const b = g => { g.moveTo(-1.08, .5); g.bezierCurveTo(-1.12, -1, 1.12, -1, 1.08, .5); g.bezierCurveTo(1.05, 1.42, -1.05, 1.42, -1.08, .5); g.closePath(); }; cut(g, b, '#3a2386', .24, CREAM); g.strokeStyle = '#7d5cff'; g.lineWidth = .14; g.beginPath(); g.arc(0, .28, .86, .5, 2.6); g.stroke(); for (const s of [-1, 1]) { g.fillStyle = CREAM; g.beginPath(); g.ellipse(s * .4, .14, .27, .34, 0, 0, TAU); g.fill(); disc(g, s * .4 + .06, .2, .14, INK); disc(g, s * .72, .56, .14, '#ff8ccc'); } g.strokeStyle = CREAM; g.lineWidth = .12; g.lineCap = 'round'; g.beginPath(); g.arc(0, .5, .22, .3, Math.PI - .3); g.stroke(); g.lineCap = 'butt'; cut(g, g => { g.moveTo(-.76, -.5); g.lineTo(-.92, -1.42); g.lineTo(-.38, -.98); g.lineTo(0, -1.62); g.lineTo(.38, -.98); g.lineTo(.92, -1.42); g.lineTo(.76, -.5); g.quadraticCurveTo(0, -.28, -.76, -.5); g.closePath(); }, LIGHT, .22, EDGE); disc(g, 0, -.78, .15, '#ff8ccc'); });
pic('l-postbox', 1.7, g => { g.strokeStyle = INK; g.lineWidth = .14; g.beginPath(); g.arc(0, -1.34, .22, 0, TAU); g.stroke(); cut(g, g => g.roundRect(-.98, 1, 1.96, .42, .14), '#ff5a4f', .2, EDGE); cut(g, g => g.roundRect(-.82, -.62, 1.64, 1.72, .12), LIGHT, .22, EDGE); g.fillStyle = WARM; g.beginPath(); g.rect(-.71, .92, 1.42, .1); g.fill(); g.fillStyle = WARM; g.beginPath(); g.ellipse(0, .42, .54, .5, 0, 0, TAU); g.fill(); heart(g, 0, .52, .36); cut(g, g => { g.moveTo(-1.06, -.5); g.bezierCurveTo(-1.02, -1.42, 1.02, -1.42, 1.06, -.5); g.closePath(); }, '#ff5a4f', .2, EDGE); g.strokeStyle = '#ffb3a0'; g.lineWidth = .11; g.beginPath(); g.moveTo(-.7, -.74); g.quadraticCurveTo(-.52, -.98, -.2, -1.04); g.stroke(); cut(g, g => g.roundRect(-.52, -.38, 1.04, .26, .1), CREAM, .2, INK); });
// part: 0 the whole light, 1 only its glow, 2 only the lamp. A trail goes between the two, so that six glows cannot wash it out.
function lamp(g, id, x, y, r, time, part = 0) {
  if (part === 1) { if (A()) A().halo(g, x, y, r * 4.2, LIGHT, .75); return; }
  if (!PIC['l-' + id]) { if (A()) A().pod(g, x, y, r, time, part ? .3 : 1); return; } const was = LIM; LIM = 1e9; const o = g.globalAlpha; if (A() && typeof document !== 'undefined') A().halo(g, x, y, r * 4.2, LIGHT, part ? .25 : .8);
  put(g, 'l-' + id, x, y, r, r, Math.sin(time * 2 + x) * (id === 'whale' ? .1 : .15), o); g.globalAlpha = o; LIM = was;
}

// ---- shop pictures. Square buttons get a bold little arrangement; anything wide gets the real thing.
const ICON = { petals: ['petal2', 'blossom', 'petal0'], leaves: ['leaf1', 'leaf0', 'leaf2'], panes: ['pane1', 'pane0', 'pane3'], cogs: ['cog1', 'cog0', 'cog2'], bubbles: ['bubble', 'bubble', 'bubble'], fireflies: ['fly1', 'fly0', 'fly0'], stamps: ['stamp1', 'stamp2', 'stamp0'] };
const demo = Array.from({ length: 90 }, () => [0, 0]), SCARF = ['#ff4b4b', '#ffd84f'];
function show(canvas, kind, id, time = 0, cols) {
  const g = canvas.getContext('2d'), W = canvas.width, H = canvas.height, m = Math.min(W, H), c = cols || SCARF; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.globalAlpha = 1; g.save(); g.translate(W / 2, H / 2);
  if (kind === 'lamp') { g.scale(m / 3.6, m / 3.6); halo(g, 0, 0, 1.8, LIGHT, .8); lamp(g, id, 0, id === 'pod' ? .1 : 0, id === 'pod' ? 1.05 : id === 'whale' ? .88 : 1, time, 2); g.restore(); return; }
  const square = W < H * 1.7; if (square && (ICON[id] || id === 'birds')) { const s = m / 4, w = Math.sin(time * 1.6) * .12; g.scale(s, s); if (id === 'birds') { for (const [c, x, y, k] of [[3, -1.2, -1, .58], [2, -1, 1.15, .72], [0, .4, .1, 1.3]]) { put(g, 'bird' + c, x, y, k, k, -.12 + w, 1); put(g, 'wing' + c, x, y + .02, k, k * (.85 + w), -.12 + w, 1); } g.restore(); return; }
    const [a, b, d] = ICON[id], fly = id === 'fireflies', big = fly ? 1.35 : 1.12; if (fly) { halo(g, .4, -.1, 1.6, '#5dff9a', .9); halo(g, -1.05, .95, .95, '#6fe9ff', .9); } put(g, a, -1.05, .95, big * .58, big * .58, -.5 - w, 1); put(g, d, -1.15, -.85, big * .42, big * .42, .8 + w, 1); put(g, b, .45, -.2, big, big, .1 + w, 1); g.restore(); return; }
  // A short swoop up to the right, drawn at full flow and running off the left edge.
  const u = H / (id === 'plain' ? 3.4 : square ? 5.4 : 5), wide = W / u, span = Math.min(wide + 3.5, 15) * (id === 'plain' ? 1.6 : 1); g.scale(u, u); for (let i = 0; i < 90; i++) { const x = wide / 2 + .2 - i / 89 * span; demo[i][0] = x; demo[i][1] = .15 - Math.sin(x * (square ? .75 : .62) + .3) * (square ? .7 : .4); } draw(g, id, { hist: demo, lv: 3, time, cols: c, x: wide / 2 + .5, y: 1, lite: false, calm: false }); g.restore();
}
root.Trails = { TRAILS, LAMPS, draw, lamp, show };
})(globalThis);
