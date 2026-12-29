// Far landmarks for the Thunderworks and the Silent Reach. Pictures only; how they are placed and coloured is told in vistas.js.
// Anything that moves also has a quiet painted twin or a finished place to stand, so the picture is whole when the moving part is left out.
(function (root) {
const A = root.Art, { add } = root.Vistas, TAU = Math.PI * 2, { sin, cos, PI } = Math, CREAM = '#fff6de', { mix, disc, poly, halo, leaf } = A;
const fill = (g, c, f) => { g.fillStyle = c; g.beginPath(); f(g); g.fill(); };
const line = (g, c, w, f) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); f(g); g.stroke(); };
// Pieces that are added to the path being drawn: a round, an upright oval, a box with round corners, a window with a round top.
const dot = (g, x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); };
const oval = (g, x, y, a, b, q = 0) => { g.moveTo(x + a * cos(q), y + a * sin(q)); g.ellipse(x, y, a, b, q, 0, TAU); };
const box = (g, x, y, w, h, r) => { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const arch = (g, x, y, w, h) => { g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h + w / 2); g.arc(x, y - h + w / 2, w / 2, PI, 0); g.lineTo(x + w / 2, y); g.closePath(); };
const warm = P => mix(P.glow, P.mist, .3);
// Lit windows: a soft bloom behind, then the panes. Each is [x, y of the sill, width, height].
const panes = (g, P, list, a = .4) => { for (const [x, y, w, h] of list) halo(g, x, y - h / 2, h * 1.5, P.glow, a); fill(g, warm(P), () => { for (const q of list) arch(g, ...q); }); };
// A small island with a soft round underside; its top is h above the foot.
function isle(g, P, w, h, x = 0) {
  fill(g, P.col, () => { g.moveTo(x - w, -h); g.quadraticCurveTo(x - w * .92, -h * .3, x - w * .6, -h * .25); g.quadraticCurveTo(x - w * .45, h * .3, x - w * .16, 0); g.quadraticCurveTo(x + w * .1, h * .5, x + w * .34, -h * .05); g.quadraticCurveTo(x + w * .6, h * .1, x + w * .72, -h * .4); g.quadraticCurveTo(x + w * .95, -h * .4, x + w, -h); });
  fill(g, P.lit, () => oval(g, x, -h, w, 5)); fill(g, P.dim, () => oval(g, x - w * .16, -h - 1, w * .74, 2.6));
}
// Round bushes in a row: [x, y, r].
const bushes = (g, P, list) => { fill(g, P.col, () => { for (const q of list) dot(g, ...q); }); fill(g, P.lit, () => { for (const [x, y, r] of list) dot(g, x - r * .22, y - r * .26, r * .62); }); };
// Cannon Row, the start: a giant bandstand with two brass horns that breathe out soft steam
add({ road: 'boom', at: 6, par: .17, base: .87, w: 316, h: 186, paint(g, P) {
  const brass = mix(P.dim, P.glow, .34), pale = mix(brass, CREAM, .55), dark = mix(P.col, P.deep, .5), frame = mix(P.col, P.deep, .4), silk = mix(P.dim, CREAM, .42);
  isle(g, P, 132, 20); bushes(g, P, [[-112, -24, 9], [-99, -25, 7], [104, -25, 8], [117, -23, 6]]);
  for (const s of [-1, 1]) { line(g, frame, 11, () => { g.moveTo(s * 70, -34); g.bezierCurveTo(s * 104, -20, s * 116, -60, s * 106, -84); }); line(g, P.dim, 4, () => { g.moveTo(s * 70 - 2, -36); g.bezierCurveTo(s * 104 - 3, -23, s * 116 - 3, -60, s * 106 - 3, -84); });
    g.save(); g.translate(s * 107, -84); g.rotate(s * .42); fill(g, brass, () => { g.moveTo(-6, 4); g.bezierCurveTo(-8, -30, -20, -44, -38, -54); g.lineTo(38, -54); g.bezierCurveTo(20, -44, 8, -30, 6, 4); }); fill(g, mix(brass, P.col, .4), () => { g.moveTo(2, 4); g.bezierCurveTo(4, -30, 10, -44, 14, -54); g.lineTo(38, -54); g.bezierCurveTo(20, -44, 8, -30, 6, 4); });
    fill(g, pale, () => oval(g, 0, -54, 39, 12)); fill(g, P.col, () => oval(g, 0, -53, 31, 8)); fill(g, dark, () => oval(g, 0, -51.5, 20, 4.6)); g.restore(); }
  fill(g, frame, () => box(g, -84, -30, 168, 14, 4)); fill(g, P.lit, () => box(g, -84, -30, 168, 4, 2)); fill(g, frame, () => box(g, -74, -40, 148, 12, 4)); fill(g, P.dim, () => box(g, -74, -40, 148, 3.6, 1.8));
  fill(g, dark, () => g.rect(-62, -96, 124, 57)); halo(g, 0, -62, 66, P.glow, .75); fill(g, mix(P.dim, P.glow, .3), () => { arch(g, 0, -40, 56, 52); arch(g, -45, -40, 22, 44); arch(g, 45, -40, 22, 44); });
  // the band: one big drum and four small round players
  fill(g, P.col, () => { dot(g, 0, -57, 16); for (const x of [-46, -27, 27, 46]) { dot(g, x, -57, 4.4); box(g, x - 5, -53, 10, 13, 4); } }); fill(g, pale, () => dot(g, 0, -57, 12.4)); fill(g, brass, () => { dot(g, 0, -57, 4); oval(g, -20, -53, 7, 2.6, -.5); oval(g, 20, -53, 7, 2.6, .5); });
  fill(g, P.lit, () => { for (const x of [-68, -34, 34, 68]) g.rect(x - 4, -96, 8, 56); }); fill(g, P.dim, () => { for (const x of [-68, -34, 34, 68]) { g.rect(x - 4, -96, 3, 56); box(g, x - 6, -43, 12, 4, 1.5); } });
  // the roof: striped like a sweet tent, with a round lantern on top
  const roof = (a, b) => { g.moveTo(a * 86, -98); g.bezierCurveTo(a * 64, -110, a * 30, -118, a * 16, -140); g.lineTo(b * 16, -140); g.bezierCurveTo(b * 30, -118, b * 64, -110, b * 86, -98); g.closePath(); };
  fill(g, frame, () => roof(-1, 1)); fill(g, silk, () => { roof(-1, -.62); roof(-.24, .1); roof(.45, .74); });
  fill(g, frame, () => { for (let i = 0; i < 9; i++) { g.moveTo(-86 + i * 19.1, -99); g.arc(-76.4 + i * 19.1, -98, 9.55, PI, 0, true); } }); fill(g, silk, () => { for (let i = 0; i < 9; i += 2) { g.moveTo(-86 + i * 19.1, -99); g.arc(-76.4 + i * 19.1, -98, 9.55, PI, 0, true); } });
  fill(g, brass, () => box(g, -89, -102, 178, 5, 2.5)); fill(g, P.col, () => box(g, -15, -154, 30, 15, 3)); panes(g, P, [[-8, -141, 5, 10], [0, -141, 5, 10], [8, -141, 5, 10]]); fill(g, P.lit, () => { g.moveTo(-19, -153); g.quadraticCurveTo(-15, -170, 0, -173); g.quadraticCurveTo(15, -170, 19, -153); }); fill(g, P.dim, () => { g.moveTo(-19, -153); g.quadraticCurveTo(-15, -170, 0, -173); g.quadraticCurveTo(-8, -164, -7, -153); }); line(g, P.lit, 2, () => { g.moveTo(0, -172); g.lineTo(0, -185); });
}, move(g, P, t) {
  // steam from the horns, in two tones
  for (const s of [-1, 1]) { g.fillStyle = s < 0 ? P.dim : P.lit; g.globalAlpha = .62; g.beginPath(); for (let i = 0; i < 4; i++) { const k = (t * .11 + i / 4 + (s > 0 ? .12 : 0)) % 1; dot(g, s * (131 + k * 14 + sin(k * 6 + i) * 3), -136 - k * 40, 10 * sin(k * PI)); } g.fill(); }
  g.globalAlpha = 1; g.fillStyle = P.dim; g.beginPath(); g.moveTo(0, -185); g.quadraticCurveTo(9, -187 + sin(t * 1.6) * 2, 20, -181 + sin(t * 1.6 - 1) * 2.4); g.quadraticCurveTo(9, -180 + sin(t * 1.6) * 2, 0, -177); g.fill();
  g.globalAlpha = .55 + sin(t * 1.1) * .25; g.fillStyle = CREAM; g.beginPath(); for (let i = 0; i < 9; i++) dot(g, -76.4 + i * 19.1, -99.5, 1.7); g.fill(); g.globalAlpha = 1;
} });
// Cannon Row, the long flight: the airship dock of the post, with a slow wheel whose cabins stay level
add({ road: 'boom', at: 734, par: .06, base: .75, w: 330, h: 194, paint(g, P) {
  const cream = mix(P.dim, CREAM, .45), frame = mix(P.col, P.deep, .35), X = -62, Y = -106, R = 72;
  isle(g, P, 150, 22); bushes(g, P, [[-136, -26, 8], [-124, -27, 6], [138, -26, 8]]);
  // the wheel's far side is one pale round, with faint spokes
  g.globalAlpha = .34; disc(g, X, Y, R, P.dim); g.globalAlpha = .5; line(g, P.lit, 1.4, () => { for (let i = 0; i < 10; i++) { g.moveTo(X, Y); g.lineTo(X + cos(i * TAU / 10 + .2) * R, Y + sin(i * TAU / 10 + .2) * R); } }); g.globalAlpha = 1;
  line(g, frame, 6, () => dot(g, X, Y, R)); line(g, P.dim, 1.8, () => dot(g, X - .6, Y - .6, R)); line(g, P.lit, 1.6, () => dot(g, X, Y, R - 9));
  line(g, frame, 8, () => { g.moveTo(X - 40, -24); g.lineTo(X, Y); g.lineTo(X + 40, -24); }); line(g, P.lit, 2.4, () => { g.moveTo(X - 42, -24); g.lineTo(X - 2, Y); g.moveTo(X + 37, -26); g.lineTo(X, Y + 6); }); line(g, P.col, 4, () => { g.moveTo(X - 23, -56); g.lineTo(X + 23, -56); });
  fill(g, P.col, () => box(g, X - 34, -38, 68, 17, 4)); fill(g, P.dim, () => box(g, X - 38, -42, 76, 6, 3)); panes(g, P, [[X - 20, -22, 7, 11], [X, -22, 9, 13], [X + 20, -22, 7, 11]]);
  // the dock: a round-roofed hall and a tower with a landing balcony
  fill(g, P.col, () => { arch(g, 62, -20, 64, 52); g.rect(98, -98, 30, 78); }); fill(g, P.lit, () => { g.rect(98, -98, 9, 78); g.moveTo(24, -40); g.arc(62, -40, 38, PI, 0); g.closePath(); }); fill(g, P.dim, () => { g.moveTo(24, -40); g.arc(62, -40, 38, PI, PI * 1.42); g.quadraticCurveTo(40, -62, 38, -40); g.closePath(); box(g, 90, -76, 46, 5, 2.5); });
  halo(g, 62, -30, 30, P.glow, .45); fill(g, warm(P), () => { arch(g, 62, -20, 20, 16); arch(g, 42, -22, 8, 12); arch(g, 82, -22, 8, 12); }); fill(g, P.col, () => g.rect(61, -38, 2, 18)); panes(g, P, [[113, -28, 9, 14], [113, -52, 9, 14], [113, -80, 9, 12]]);
  fill(g, P.lit, () => { g.moveTo(92, -97); g.quadraticCurveTo(98, -116, 113, -121); g.quadraticCurveTo(128, -116, 134, -97); }); fill(g, P.dim, () => { g.moveTo(92, -97); g.quadraticCurveTo(98, -116, 113, -121); g.quadraticCurveTo(105, -110, 106, -97); }); line(g, P.col, 2.6, () => { g.moveTo(113, -120); g.lineTo(113, -148); });
  // the post's own airship, moored nose to the mast, with an envelope on its side
  line(g, P.lit, 1.2, () => { g.moveTo(74, -132); g.quadraticCurveTo(78, -108, 98, -76); }); fill(g, P.col, () => { box(g, 38, -139, 36, 11, 5); g.moveTo(14, -160); g.quadraticCurveTo(2, -182, -2, -180); g.quadraticCurveTo(-2, -160, 6, -156); g.quadraticCurveTo(-2, -144, 0, -136); g.quadraticCurveTo(10, -140, 18, -150); });
  fill(g, P.dim, () => oval(g, 58, -158, 54, 22)); fill(g, frame, () => { g.moveTo(5, -156); g.quadraticCurveTo(58, -140, 112, -157); g.ellipse(58, -158, 54, 22, 0, 0, PI); }); fill(g, cream, () => oval(g, 54, -171, 36, 6, -.03)); panes(g, P, [[46, -131, 5, 5], [56, -131, 5, 5], [66, -131, 5, 5]], .3);
  fill(g, cream, () => box(g, 44, -166, 28, 18, 2.5)); line(g, P.col, 1.8, () => { g.moveTo(46, -164); g.lineTo(58, -155); g.lineTo(70, -164); });
}, move(g, P, t) {
  const X = -62, Y = -106, R = 72, a = t * .13, each = f => { for (let i = 0; i < 10; i++) { const q = a + i * TAU / 10; f(X + cos(q) * R, Y + sin(q) * R); } };
  g.strokeStyle = P.dim; g.lineWidth = 1.8; g.beginPath(); each((x, y) => { g.moveTo(X, Y); g.lineTo(x, y); }); g.stroke();
  g.fillStyle = mix(P.col, P.deep, .35); g.beginPath(); dot(g, X, Y, 9); each((x, y) => box(g, x - 8, y + 2, 16, 13, 5)); g.fill();
  g.fillStyle = mix(P.dim, CREAM, .45); g.beginPath(); dot(g, X, Y, 4.5); each((x, y) => { g.moveTo(x - 9.5, y + 5); g.quadraticCurveTo(x, y - 8, x + 9.5, y + 5); g.closePath(); }); g.fill();
  g.fillStyle = warm(P); g.beginPath(); each((x, y) => g.rect(x - 5, y + 6.5, 10, 4)); g.fill();
} });
// Thunderhead: the weather-makers' observatory, with turning wind cups and small new clouds from its pipes
add({ road: 'storm', at: 926, par: .16, base: -.2, least: .92, w: 300, h: 192, paint(g, P) {
  const pale = mix(P.dim, P.mist, .5);
  isle(g, P, 138, 20); bushes(g, P, [[-126, -24, 8], [126, -24, 8], [114, -25, 6]]);
  // three bent pipes at the left, wide at the mouth
  for (const [x, h, r] of [[-108, 62, 8], [-86, 88, 9], [-62, 70, 8]]) { line(g, P.col, r * 1.5, () => { g.moveTo(x, -20); g.lineTo(x, -h); }); line(g, P.lit, 3, () => { g.moveTo(x - r * .4, -20); g.lineTo(x - r * .4, -h); }); fill(g, P.lit, () => { g.moveTo(x - r * .75, -h + 8); g.quadraticCurveTo(x - r * .8, -h - 4, x - r * 1.6, -h - 9); g.lineTo(x + r * 1.6, -h - 9); g.quadraticCurveTo(x + r * .8, -h - 4, x + r * .75, -h + 8); }); fill(g, pale, () => oval(g, x, -h - 9, r * 1.6, 3)); g.globalAlpha = .7; fill(g, pale, () => { dot(g, x - 4, -h - 15, r * .7); dot(g, x + 5, -h - 17, r * .85); }); g.globalAlpha = 1; }
  // the round house in two storeys under a great dome
  fill(g, P.col, () => { box(g, -72, -62, 146, 44, 5); box(g, -50, -100, 102, 42, 4); }); fill(g, P.lit, () => { box(g, -72, -62, 36, 44, 5); box(g, -50, -100, 26, 42, 4); }); fill(g, P.dim, () => { box(g, -78, -66, 158, 7, 3.5); box(g, -58, -105, 118, 7, 3.5); });
  fill(g, P.lit, () => { g.moveTo(-52, -105); g.arc(1, -105, 53, PI, 0); g.closePath(); }); fill(g, P.dim, () => { g.moveTo(-52, -105); g.arc(1, -105, 53, PI, PI * 1.45); g.quadraticCurveTo(-28, -140, -28, -105); g.closePath(); }); fill(g, P.col, () => { g.moveTo(54, -105); g.arc(1, -105, 53, 0, -.9, true); g.quadraticCurveTo(38, -128, 38, -105); g.closePath(); });
  // the open slit, warm inside, and the long glass
  halo(g, 12, -132, 34, P.glow, .5); fill(g, warm(P), () => { g.moveTo(-6, -106); g.quadraticCurveTo(-6, -142, 6, -157.6); g.lineTo(21, -154); g.quadraticCurveTo(26, -136, 24, -106); }); g.save(); g.translate(9, -124); g.rotate(.62); fill(g, P.col, () => { box(g, -8, -30, 16, 44, 3); box(g, -11, -50, 22, 26, 3); }); fill(g, P.lit, () => { g.rect(-6, -28, 4, 38); g.rect(-9, -48, 5, 22); }); fill(g, pale, () => oval(g, 0, -50, 11, 3.6)); g.restore();
  halo(g, 0, -40, 90, P.glow, .22); panes(g, P, [[-54, -30, 11, 20], [-30, -30, 11, 20], [32, -30, 11, 20], [56, -30, 11, 20], [-34, -72, 9, 16], [-12, -72, 9, 16], [12, -72, 9, 16], [36, -72, 9, 16]], .3); fill(g, P.deep, () => arch(g, 1, -19, 18, 28)); fill(g, warm(P), () => arch(g, 1, -19, 12, 23));
  // the wind mast, with a still pair of small cups under the turning ones
  fill(g, P.col, () => box(g, 88, -78, 24, 60, 4)); fill(g, P.lit, () => box(g, 88, -78, 8, 60, 3)); fill(g, P.dim, () => { g.moveTo(83, -76); g.quadraticCurveTo(88, -92, 100, -95); g.quadraticCurveTo(112, -92, 117, -76); }); panes(g, P, [[101, -54, 8, 13], [101, -30, 8, 13]], .3);
  line(g, P.col, 4, () => { g.moveTo(100, -92); g.lineTo(100, -158); }); line(g, P.lit, 2, () => { g.moveTo(82, -122); g.lineTo(118, -122); }); fill(g, P.lit, () => { for (const x of [82, 118]) { g.moveTo(x, -129); g.arc(x, -122, 7, -PI / 2, PI / 2, x > 100); } }); disc(g, 100, -160, 5, P.dim);
}, move(g, P, t) {
  const a = t * .7, pale = mix(P.dim, P.mist, .5);
  g.strokeStyle = P.lit; g.lineWidth = 2.4; g.beginPath(); for (let i = 0; i < 3; i++) { const q = a + i * TAU / 3; g.moveTo(100, -160); g.lineTo(100 + cos(q) * 32, -160 + sin(q) * 7); } g.stroke();
  // each cup is a half round from the side, and shows its pale open mouth when it comes by facing us
  for (const s of [0, 1]) { g.fillStyle = s ? pale : P.lit; g.beginPath(); for (let i = 0; i < 3; i++) { const q = a + i * TAU / 3, x = 100 + cos(q) * 33, y = -160 + sin(q) * 7, c = cos(q), d = sin(q); if (s) { if (c > .1) oval(g, x, y, 7 * c, 7); } else { oval(g, x, y, 9 * Math.abs(c), 9); g.moveTo(x, y - 9); g.ellipse(x, y, 9, 9, 0, -PI / 2, PI / 2, d > 0); } } g.fill(); }
  g.fillStyle = pale; g.globalAlpha = .55; g.beginPath(); for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) { const k = (t * .06 + i / 2 + j * .31) % 1, x = [-108, -86, -62][j] - k * 16, y = -[84, 110, 92][j] - k * 52, r = 11 * sin(k * PI); dot(g, x, y, r); dot(g, x + r * 1.05, y + r * .25, r * .7); dot(g, x - r * 1.05, y + r * .3, r * .62); } g.fill(); g.globalAlpha = 1;
} });
// Chime Bridge, the stepping stones: a hall of organ pipes with three great bells swaying in its doors
add({ road: 'chime', at: 62, par: .16, base: .92, w: 316, h: 192, paint(g, P) {
  isle(g, P, 150, 20); bushes(g, P, [[-140, -24, 7], [140, -24, 7]]);
  // pipes, tallest in the middle and lifting again at the ends
  for (let i = -8; i <= 8; i++) { const n = Math.abs(i), h = [188, 178, 166, 152, 138, 126, 118, 124, 134][n], x = i * 15.4, c = i % 2 ? P.col : mix(P.col, P.lit, .45); fill(g, c, () => arch(g, x, -60, 14.6, h - 60)); fill(g, i % 2 ? P.lit : P.dim, () => arch(g, x - 3.4, -60, 3.6, h - 66)); if (n < 4) fill(g, P.deep, () => { const y = -h + 40 + n * 2; g.moveTo(x - 4, y); g.quadraticCurveTo(x, y - 9, x + 4, y); g.closePath(); }); }
  line(g, P.dim, 4, () => { g.moveTo(-131, -100); g.quadraticCurveTo(0, -128, 131, -100); }); 
  // the front of the hall
  fill(g, P.col, () => box(g, -138, -88, 276, 70, 7)); fill(g, P.lit, () => { box(g, -143, -92, 286, 7, 3.5); g.rect(-138, -84, 12, 62); g.rect(-50, -84, 6, 62); g.rect(44, -84, 6, 62); }); 
  fill(g, P.deep, () => { arch(g, 0, -24, 66, 60); arch(g, -88, -24, 54, 50); arch(g, 88, -24, 54, 50); }); for (const x of [-88, 0, 88]) halo(g, x, -34, 42, P.glow, .5); line(g, P.dim, 2.6, () => { for (const [x, w, h] of [[0, 66, 60], [-88, 54, 50], [88, 54, 50]]) { g.moveTo(x - w / 2, -24); g.lineTo(x - w / 2, -24 - h + w / 2); g.arc(x, -24 - h + w / 2, w / 2, PI, 0); g.lineTo(x + w / 2, -24); } });
  fill(g, P.dim, () => box(g, -146, -25, 292, 6, 3)); fill(g, mix(P.deep, P.col, .5), () => { for (const [x, y, s] of BELLS) bell(g, x, y, s, 0); });
}, move(g, P, t) {
  const a = i => sin(t * .9 + i * 1.3) * .2, pale = mix(P.dim, P.mist, .4);
  g.fillStyle = P.dim; g.beginPath(); BELLS.forEach(([x, y, s], i) => bell(g, x, y, s, a(i))); g.fill();
  g.strokeStyle = pale; g.lineWidth = 3; g.beginPath(); BELLS.forEach(([x, y, s], i) => { const q = a(i), c = cos(q), n = sin(q), at = (u, v) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s]; g.moveTo(...at(-13, 28)); g.lineTo(...at(13, 28)); }); g.stroke();
  g.fillStyle = warm(P); g.globalAlpha = .4 + sin(t * .8) * .2; g.beginPath(); for (let i = -3; i <= 3; i++) { const n = Math.abs(i), y = -[188, 178, 166, 152][n] + 40 + n * 2; g.moveTo(i * 15.4 - 3, y - .6); g.quadraticCurveTo(i * 15.4, y - 7, i * 15.4 + 3, y - .6); g.closePath(); } g.fill(); g.globalAlpha = 1;
} });
const BELLS = [[-88, -72, .95], [0, -82, 1.2], [88, -72, .95]];
// One bell in the path being drawn, hung from x, y and turned by q, with its clapper.
function bell(g, x, y, s, q) { const c = cos(q) * s, n = sin(q) * s, X = (u, v) => x + u * c - v * n, Y = (u, v) => y + u * n + v * c, to = (a, b, d, e, u, v) => g.bezierCurveTo(X(a, b), Y(a, b), X(d, e), Y(d, e), X(u, v), Y(u, v)); g.moveTo(X(-3, 0), Y(-3, 0)); g.lineTo(X(-3, 7), Y(-3, 7)); to(-13, 9, -9, 24, -17, 34); g.lineTo(X(17, 34), Y(17, 34)); to(9, 24, 13, 9, 3, 7); g.lineTo(X(3, 0), Y(3, 0)); g.closePath(); dot(g, X(0, 37), Y(0, 37), 4.6 * s); }
// Chime Bridge, the last flight: a giant music box with its lid open and a dancer turning before the mirror
add({ road: 'chime', at: 730, par: .13, base: .85, w: 250, h: 192, paint(g, P) {
  const pale = mix(P.dim, P.mist, .6), cream = mix(P.mist, CREAM, .5);
  isle(g, P, 116, 18); bushes(g, P, [[-106, -22, 7], [104, -22, 8]]);
  // the lid stands open behind, lined and with a round mirror
  fill(g, P.col, () => { g.moveTo(-80, -78); g.lineTo(-92, -150); g.quadraticCurveTo(-92, -190, -50, -190); g.lineTo(50, -190); g.quadraticCurveTo(92, -190, 92, -150); g.lineTo(80, -78); }); fill(g, P.lit, () => { g.moveTo(-72, -78); g.lineTo(-83, -148); g.quadraticCurveTo(-83, -181, -48, -181); g.lineTo(48, -181); g.quadraticCurveTo(83, -181, 83, -148); g.lineTo(72, -78); });
  g.save(); g.beginPath(); g.moveTo(-72, -78); g.lineTo(-83, -148); g.quadraticCurveTo(-83, -181, -48, -181); g.lineTo(48, -181); g.quadraticCurveTo(83, -181, 83, -148); g.lineTo(72, -78); g.clip(); line(g, mix(P.lit, P.dim, .6), 1.4, () => { for (let i = -5; i <= 5; i++) { g.moveTo(i * 14 - 20, -80); g.lineTo(i * 14 + 20, -180); g.moveTo(i * 14 + 20, -80); g.lineTo(i * 14 - 20, -180); } }); g.restore();
  fill(g, P.col, () => oval(g, 0, -131, 51, 46)); fill(g, pale, () => oval(g, 0, -131, 46, 41)); halo(g, 0, -128, 56, P.glow, .4); g.globalAlpha = .6; line(g, cream, 4, () => { g.moveTo(-34, -146); g.quadraticCurveTo(-28, -160, -16, -164); }); g.globalAlpha = 1;
  // the box itself, with an inlaid flower and a drawer
  fill(g, P.deep, () => oval(g, 0, -82, 84, 9)); halo(g, 0, -86, 60, P.glow, .5); fill(g, P.col, () => box(g, -88, -80, 176, 62, 8)); fill(g, P.lit, () => { box(g, -88, -80, 26, 62, 8); }); fill(g, P.dim, () => { box(g, -93, -84, 186, 9, 4.5); box(g, -93, -26, 186, 8, 4); });
  line(g, P.lit, 2.4, () => box(g, -52, -68, 104, 36, 9)); for (let i = 0; i < 8; i++) leaf(g, 0, -50, 15, 4.6, i * PI / 4, P.dim, pale); disc(g, 0, -50, 4, cream); for (const s of [-1, 1]) { leaf(g, s * 20, -50, 22, 5, s > 0 ? -.35 : PI + .35, P.lit); leaf(g, s * 20, -50, 22, 5, s > 0 ? .35 : PI - .35, P.lit); }
  fill(g, P.col, () => { box(g, -84, -20, 18, 8, 3); box(g, 66, -20, 18, 8, 3); }); disc(g, 92, -52, 7, P.dim);
  // the dancer on her small turning stand
  const c = mix(P.col, P.deep, .45); fill(g, P.dim, () => { oval(g, 0, -88, 24, 5); g.rect(-24, -88, 48, 4); }); fill(g, P.lit, () => oval(g, 0, -85, 24, 4)); line(g, c, 3, () => { g.moveTo(0, -89); g.lineTo(0, -114); g.moveTo(1, -112); g.quadraticCurveTo(10, -104, 1, -99); });
  line(g, c, 3, () => { g.moveTo(-5, -138); g.bezierCurveTo(-20, -148, -14, -166, -2, -167); g.moveTo(5, -138); g.bezierCurveTo(20, -148, 14, -166, 2, -167); }); fill(g, c, () => { dot(g, 0, -149, 6); dot(g, 0, -157, 3.2); g.moveTo(-6, -140); g.quadraticCurveTo(-4, -130, -5, -124); g.lineTo(5, -124); g.quadraticCurveTo(4, -130, 6, -140); g.closePath(); });
  fill(g, c, () => { g.moveTo(-5, -126); g.quadraticCurveTo(-18, -122, -28, -111); for (let i = 0; i < 6; i++) g.quadraticCurveTo(-23.3 + i * 9.33, -104, -18.7 + i * 9.33, -110); g.quadraticCurveTo(18, -122, 5, -126); });
}, move(g, P, t) {
  const a = t * .55, pale = mix(P.dim, P.mist, .6);
  // folds slide round the skirt as it turns
  g.strokeStyle = P.lit; g.lineWidth = 1.7; g.beginPath(); for (let i = 0; i < 9; i++) { const q = a + i * TAU / 9; if (sin(q) < .12) continue; const x = cos(q); g.moveTo(x * 5, -125); g.quadraticCurveTo(x * 15, -121, x * 25, -110.5); } g.stroke();
  // four paper birds circle, going behind and coming round in front
  g.fillStyle = P.col; g.beginPath(); for (let i = 0; i < 4; i++) { const q = a + i * TAU / 4, d = sin(q), x = cos(q) * 62, y = -118 + d * 11 + sin(t * .8 + i) * 2, k = (1 + d * .28) * (d > 0 ? -1 : 1), f = 5 + sin(t * 2 + i) * 2; if (d < 0 && Math.abs(x) < 30) continue; g.moveTo(x + 9 * k, y); g.quadraticCurveTo(x + 2 * k, y - 3, x - k, y - 2); g.quadraticCurveTo(x - 4 * k, y - f - 3, x - 9 * k, y - f - 2); g.quadraticCurveTo(x - 5 * k, y, x - 11 * k, y + 3); g.quadraticCurveTo(x, y + 5, x + 9 * k, y); } g.fill();
  const y = sin(a * 1.4) * 17; g.strokeStyle = P.dim; g.lineWidth = 4; g.beginPath(); g.moveTo(92, -52); g.lineTo(100, -52); g.lineTo(104, -52 + y); g.lineTo(112, -52 + y); g.stroke(); g.fillStyle = pale; g.beginPath(); box(g, 107, -56.5 + y, 12, 9, 4); g.fill();
} });
// The Deep Quiet: a hill that is a sleeping fox, with a small lit town along its back; it breathes
add({ road: 'deep', at: 80, par: .13, base: .87, w: 330, h: 168, paint(g, P) {
  const body = mix(P.dim, P.mist, .15), top = mix(P.mist, CREAM, .22), pale = mix(P.mist, CREAM, .5), face = mix(P.mist, CREAM, .1);
  halo(g, 0, -70, 160, P.mist, .35); fill(g, P.col, () => { g.moveTo(-160, 0); g.quadraticCurveTo(-120, -20, 0, -20); g.quadraticCurveTo(120, -20, 160, 0); });
  // the town on the ridge, set behind the back's edge
  const homes = [[-84, 88, 15, 20], [-66, 100, 17, 26], [-46, 108, 15, 20], [-24, 113, 19, 30], [-3, 114, 15, 20], [17, 112, 17, 26], [38, 106, 14, 18]]; for (const [x, y, w, h] of homes) { fill(g, P.col, () => g.rect(x - w / 2, -y - h, w, h + 14)); fill(g, top, () => { g.moveTo(x - w / 2 - 3, -y - h + 1); g.quadraticCurveTo(x - 2, -y - h - 6, x, -y - h - 14); g.quadraticCurveTo(x + 2, -y - h - 6, x + w / 2 + 3, -y - h + 1); }); }
  panes(g, P, homes.map(([x, y, w, h]) => [x, -y - h + 13, 5.6, 8]), .5); bushes(g, P, [[-100, -84, 8], [-108, -76, 6], [54, -101, 8], [64, -95, 6]]);
  // back and flank
  fill(g, body, () => { g.moveTo(-138, -8); g.bezierCurveTo(-142, -84, -70, -116, -6, -115); g.bezierCurveTo(60, -114, 96, -84, 120, -40); g.quadraticCurveTo(140, -8, 118, -3); g.lineTo(-120, -3); }); g.globalAlpha = .75; line(g, top, 6, () => { g.moveTo(-133, -34); g.bezierCurveTo(-122, -88, -62, -112, -6, -111.5); g.bezierCurveTo(34, -111, 62, -98, 80, -80); }); g.globalAlpha = 1;
  flank(g, P, 0);
  // the head on its paws, two round ears, a shut eye
  fill(g, body, () => { g.moveTo(58, -66); g.bezierCurveTo(58, -92, 66, -106, 73, -106); g.bezierCurveTo(82, -106, 92, -90, 94, -74); g.moveTo(98, -74); g.bezierCurveTo(104, -92, 114, -103, 121, -101); g.bezierCurveTo(129, -98, 130, -78, 126, -60); }); fill(g, P.col, () => { g.moveTo(66, -72); g.bezierCurveTo(67, -86, 70, -96, 74, -96); g.bezierCurveTo(79, -96, 84, -86, 86, -76); g.moveTo(106, -74); g.bezierCurveTo(110, -86, 115, -93, 119, -92); g.bezierCurveTo(123, -90, 123, -78, 120, -66); });
  fill(g, face, () => { g.moveTo(54, -50); g.bezierCurveTo(56, -80, 90, -84, 108, -78); g.bezierCurveTo(132, -72, 138, -48, 128, -34); g.bezierCurveTo(116, -18, 70, -12, 42, -20); g.bezierCurveTo(32, -24, 38, -34, 54, -50); });
  fill(g, pale, () => { g.moveTo(42, -20); g.bezierCurveTo(32, -24, 38, -33, 50, -44); g.bezierCurveTo(62, -36, 84, -34, 102, -40); g.bezierCurveTo(118, -44, 130, -44, 132, -42); g.bezierCurveTo(128, -20, 72, -11, 42, -20); }); fill(g, P.deep, () => oval(g, 41, -27, 6, 4.4, -.4)); line(g, P.deep, 2.8, () => { g.moveTo(70, -48); g.quadraticCurveTo(78, -41, 87, -48); g.moveTo(112, -52); g.quadraticCurveTo(118, -47, 123, -53); });
  // the tail wraps round in front, pale at the tip
  fill(g, mix(P.dim, P.lit, .3), () => { g.moveTo(-146, -4); g.bezierCurveTo(-156, -48, -112, -54, -76, -36); g.bezierCurveTo(-40, -20, 0, -36, 34, -20); g.bezierCurveTo(44, -10, 20, 4, -20, 4); g.lineTo(-140, 4); }); fill(g, pale, () => { g.moveTo(-4, -26.6); g.bezierCurveTo(10, -28, 24, -25, 34, -20); g.bezierCurveTo(44, -10, 20, 4, -14, 4); g.quadraticCurveTo(0, -4, -10, -10); g.quadraticCurveTo(4, -16, -4, -26.6); });
  line(g, P.mist, 3, () => { g.moveTo(-138, -20); g.bezierCurveTo(-130, -46, -100, -42, -74, -30); g.quadraticCurveTo(-50, -19, -26, -21); });
}, move(g, P, t) {
  const b = .5 + .5 * sin(t * .75); flank(g, P, b * 3.4);
  // lamps on the path over its side glow and dim with each breath
  g.fillStyle = warm(P); g.globalAlpha = .3 + b * .6; g.beginPath(); for (let i = 0; i < 9; i++) { const k = i / 8; dot(g, -92 + k * 128, -62 - sin(k * 3.4 + .5) * 20 + sin(k * 9) * 5 - b * 2.4, 2.3); } g.fill();
  g.fillStyle = P.dim; g.beginPath(); for (let i = 0; i < 2; i++) { const k = (t * .119 + i / 2) % 1; g.globalAlpha = .5; dot(g, 28 - k * 26, -34 - k * 26, 6 * sin(k * PI)); dot(g, 20 - k * 28, -32 - k * 27, 4 * sin(k * PI)); } g.fill(); g.globalAlpha = 1;
} });
// The fox's side: painted once at rest, and drawn again a little fuller as it breathes in.
function flank(g, P, b) { g.fillStyle = mix(P.dim, P.lit, .55); g.beginPath(); g.moveTo(-122, -47); g.bezierCurveTo(-118, -66 - b, -66, -96 - b, -10, -96 - b); g.bezierCurveTo(26, -95 - b, 50, -80 - b, 56, -58); g.bezierCurveTo(40, -44, 34, -30, 34, -20); g.bezierCurveTo(0, -36, -40, -20, -76, -36); g.bezierCurveTo(-94, -45, -110, -49, -122, -47); g.fill(); }
// Firefly Drift: a giant lantern jar with a garden and a cottage inside, and fireflies going round
add({ road: 'drift', at: 656, par: .13, base: .83, w: 250, h: 192, paint(g, P) {
  const pale = mix(P.dim, P.mist, .6), cream = mix(P.mist, CREAM, .5), jar = d => { g.moveTo(-50 + d, -18 - d); g.quadraticCurveTo(-66 + d, -18 - d, -66 + d, -34); g.lineTo(-66 + d, -116); g.bezierCurveTo(-66 + d, -138, -44 + d, -136, -44 + d, -150); g.lineTo(44 - d, -150); g.bezierCurveTo(44 - d, -136, 66 - d, -138, 66 - d, -116); g.lineTo(66 - d, -34); g.quadraticCurveTo(66 - d, -18 - d, 50 - d, -18 - d); g.closePath(); };
  isle(g, P, 116, 18); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) leaf(g, s * (78 + i * 5), -17, 46 - i * 8, 8, s > 0 ? -1.25 + i * .32 : PI + 1.25 - i * .32, i % 2 ? P.col : P.lit, i % 2 ? P.lit : P.dim);
  halo(g, 0, -84, 112, P.mist, .55); line(g, mix(P.col, P.deep, .5), 4.4, () => { g.moveTo(-50, -156); g.bezierCurveTo(-62, -200, 62, -200, 50, -156); });
  g.globalAlpha = .9; fill(g, mix(P.dim, P.mist, .35), () => jar(0)); g.globalAlpha = 1; g.save(); g.beginPath(); jar(3); g.clip(); halo(g, 0, -66, 96, P.glow, .5); halo(g, 0, -60, 60, cream, .55);
  // the garden inside
  fill(g, P.lit, () => { g.moveTo(-70, -36); g.quadraticCurveTo(-34, -62, 0, -46); g.quadraticCurveTo(34, -34, 70, -52); g.lineTo(70, 0); g.lineTo(-70, 0); }); for (const [x, y, h, w] of [[-44, -48, 34, 15], [46, -44, 44, 17]]) { line(g, P.col, 4.4, () => { g.moveTo(x, y); g.lineTo(x, y - h); }); fill(g, P.col, () => { g.moveTo(x - w, y - h + 2); g.quadraticCurveTo(x, y - h - w * 1.7, x + w, y - h + 2); g.closePath(); }); fill(g, P.lit, () => { g.moveTo(x - w, y - h + 2); g.quadraticCurveTo(x - w * .5, y - h - w * .9, x, y - h - w * .84); g.quadraticCurveTo(x - 5, y - h - 4, x - 3, y - h + 2); }); }
  fill(g, P.col, () => g.rect(-15, -70, 32, 30)); fill(g, P.deep, () => { g.moveTo(-22, -68); g.quadraticCurveTo(-10, -76, 1, -92); g.quadraticCurveTo(12, -76, 24, -68); g.closePath(); }); fill(g, P.col, () => { g.rect(10, -92, 6, 14); g.moveTo(-70, -26); g.quadraticCurveTo(-20, -46, 20, -34); g.quadraticCurveTo(50, -26, 70, -38); g.lineTo(70, 0); g.lineTo(-70, 0); }); panes(g, P, [[-6, -48, 8, 12], [9, -48, 8, 12]], .6); for (let i = 0; i < 9; i++) leaf(g, -52 + i * 13, -26 + (i % 3) * 3, 13 + i % 2 * 5, 3, -PI / 2 + (i % 3 - 1) * .3, i % 2 ? P.lit : P.dim); g.restore();
  // glass edge and shine, the lid and its bands
  line(g, mix(P.col, P.deep, .5), 5, () => jar(0)); line(g, cream, 2, () => jar(1.6)); g.globalAlpha = .7; line(g, cream, 6, () => { g.moveTo(-54, -108); g.lineTo(-54, -58); g.moveTo(-54, -44); g.lineTo(-54, -42); }); g.globalAlpha = .45; line(g, cream, 3, () => { g.moveTo(55, -112); g.lineTo(55, -86); }); g.globalAlpha = 1;
  fill(g, mix(P.col, P.deep, .5), () => { box(g, -52, -164, 104, 17, 5); g.moveTo(-42, -163); g.quadraticCurveTo(-34, -178, 0, -179); g.quadraticCurveTo(34, -178, 42, -163); }); fill(g, P.lit, () => { box(g, -52, -164, 104, 5, 2.5); g.moveTo(-42, -164); g.quadraticCurveTo(-34, -178, 0, -179); g.quadraticCurveTo(-14, -174, -16, -164); }); fill(g, P.dim, () => { box(g, -52, -164, 30, 5, 2.5); for (let i = 0; i < 8; i++) box(g, -46 + i * 12.4, -156, 5, 7, 2); });
  // a ladder up to the rim, for whoever feeds them
  line(g, P.col, 2.6, () => { g.moveTo(94, -18); g.lineTo(62, -148); g.moveTo(106, -18); g.lineTo(72, -146); for (let i = 1; i < 10; i++) { const k = i / 10; g.moveTo(94 - 32 * k, -18 - 130 * k); g.lineTo(106 - 34 * k, -18 - 128 * k); } });
  g.globalAlpha = .7; fill(g, cream, () => { const r = A.rnd(7); for (let i = 0; i < 12; i++) dot(g, (r() - .5) * 96, -86 - r() * 48, 1 + r()); }); g.globalAlpha = 1;
}, move(g, P, t) {
  // one ring of small lights: a wide soft one under each bright one
  for (const s of [0, 1]) { g.fillStyle = s ? mix(P.mist, CREAM, .7) : mix(P.mist, P.glow, .3); g.globalAlpha = s ? 1 : .4; g.beginPath(); for (let i = 0; i < 14; i++) { const q = t * (.3 + i % 3 * .05) + i * 2.4, d = sin(q), x = cos(q) * (30 + i % 4 * 7), y = -100 + d * (9 + i % 3 * 5) - (i % 5 - 2) * 9 + sin(t * .7 + i) * 2; dot(g, x, y, (s ? 1.9 : 5) * (1 + d * .3)); } g.fill(); } g.globalAlpha = 1;
} });
// The Pale Orchard: the oldest tree, a house in its trunk, a ladder, a swing, and petals that take their time
add({ road: 'pale', at: 646, par: .12, base: .87, w: 330, h: 196, paint(g, P) {
  const pale = mix(P.mist, CREAM, .3), blush = mix(P.dim, P.mist, .55), wood = mix(P.col, P.deep, .55), crown = (c, list) => fill(g, c, () => { for (const q of list) dot(g, ...q); });
  isle(g, P, 128, 20); bushes(g, P, [[-116, -24, 8], [-104, -25, 6], [112, -24, 9]]);
  crown(P.col, [[-112, -108, 26], [-78, -128, 34], [-30, -148, 36], [24, -152, 36], [72, -134, 36], [114, -108, 27], [-48, -108, 28], [52, -106, 30], [0, -118, 30]]);
  // trunk, roots and boughs
  fill(g, wood, () => { g.moveTo(-52, -18); g.quadraticCurveTo(-24, -26, -22, -58); g.quadraticCurveTo(-24, -84, -76, -106); g.lineTo(-70, -114); g.quadraticCurveTo(-26, -100, -10, -84); g.lineTo(-8, -122); g.lineTo(8, -122); g.quadraticCurveTo(8, -98, 14, -86); g.quadraticCurveTo(36, -100, 78, -112); g.lineTo(84, -104); g.quadraticCurveTo(28, -84, 26, -56); g.quadraticCurveTo(26, -28, 56, -18); }); fill(g, P.col, () => { g.moveTo(-52, -18); g.quadraticCurveTo(-24, -26, -22, -58); g.quadraticCurveTo(-24, -84, -76, -106); g.lineTo(-72, -110); g.quadraticCurveTo(-12, -88, -10, -58); g.quadraticCurveTo(-10, -30, -30, -18); });
  halo(g, 4, -40, 36, P.glow, .4); fill(g, P.deep, () => { arch(g, 4, -19, 19, 27); dot(g, 4, -64, 7.4); }); fill(g, warm(P), () => { arch(g, 4, -19, 14, 23); dot(g, 4, -64, 5); }); line(g, P.deep, 1.4, () => { g.moveTo(4, -70); g.lineTo(4, -58); g.moveTo(-2, -64); g.lineTo(10, -64); });
  // the crown in lighter and lighter rounds
  crown(P.lit, [[-114, -112, 23], [-82, -132, 31], [-34, -153, 34], [22, -157, 34], [70, -139, 32], [111, -113, 23], [-52, -118, 22], [50, -116, 24], [4, -134, 28]]); crown(blush, [[-118, -117, 17], [-94, -136, 22], [-68, -146, 22], [-42, -162, 23], [-14, -164, 22], [14, -170, 22], [40, -160, 22], [64, -147, 23], [90, -132, 18], [108, -119, 14], [-40, -140, 16], [28, -140, 17], [-6, -144, 18]]);
  crown(pale, [[-104, -142, 9], [-92, -149, 11], [-79, -152, 8], [-52, -171, 10], [-38, -176, 11], [-24, -172, 8], [4, -181, 10], [18, -183, 11], [31, -177, 8], [56, -160, 9], [69, -161, 10], [81, -153, 7], [-126, -122, 7], [102, -127, 7]]);
  { const r = A.rnd(23); fill(g, pale, () => { for (let i = 0; i < 46; i++) { const x = (r() - .5) * 236, y = -112 - (1 - (x / 130) ** 2) * 30 + (r() - .5) * 44; for (let j = 0; j < 4; j++) dot(g, x + cos(j * 1.57) * 1.7, y + sin(j * 1.57) * 1.7, 1.6); } }); }
  // the ladder to a small look-out hut
  line(g, wood, 2.6, () => { g.moveTo(-88, -20); g.lineTo(-68, -92); g.moveTo(-76, -20); g.lineTo(-58, -92); for (let i = 1; i < 8; i++) { const k = i / 8; g.moveTo(-88 + 20 * k, -20 - 72 * k); g.lineTo(-76 + 18 * k, -20 - 72 * k); } }); fill(g, wood, () => { box(g, -84, -95, 44, 5, 2.5); g.rect(-76, -114, 26, 20); }); fill(g, P.lit, () => { g.moveTo(-83, -112); g.quadraticCurveTo(-70, -118, -63, -130); g.quadraticCurveTo(-56, -118, -43, -112); }); panes(g, P, [[-68, -98, 6, 10], [-57, -98, 6, 10]], .5);
  fill(g, pale, () => { const r = A.rnd(5); for (let i = 0; i < 26; i++) oval(g, (r() - .5) * 210, -21 - r() * 4, 2.6, 1.2); });
  line(g, P.col, 1.4, () => { g.moveTo(74, -108); g.lineTo(74, -40); g.moveTo(92, -106); g.lineTo(92, -40); });
}, move(g, P, t) {
  const a = sin(t * .8) * .16, x = 83 + sin(a) * 66, y = -108 + cos(a) * 66; g.strokeStyle = P.deep; g.lineWidth = 1.6; g.beginPath(); g.moveTo(74, -108); g.lineTo(x - 9, y); g.moveTo(92, -106); g.lineTo(x + 9, y); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(x - 12, y); g.lineTo(x + 12, y); g.stroke();
  for (const s of [0, 1]) { g.fillStyle = s ? mix(P.mist, CREAM, .3) : P.lit; g.beginPath(); for (let i = s; i < 22; i += 2) { const k = (t * .045 + i * .387) % 1, r = sin(k * PI); oval(g, -130 + i * 12.4 - k * 26 + sin(t * .9 + i) * 7, -112 + k * 100, 4 * Math.min(1, r * 3), 2.2 * Math.min(1, r * 3), sin(t * .7 + i * 2)); } g.fill(); }
} });
})(window);
