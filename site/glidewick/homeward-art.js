// Homeward, the fifth village: the one that was forgotten. Shapes only; no image files.
// HomewardArt.draw(g, x, y, w, parts, time, o) the village; letter(g, x, y, w, t) an old envelope; rise(g, W, H, t, calm) the ending; done() lets go of the kept pictures.
// The village is drawn 30 units wide with 0, 0 at the middle of the island's top. It reaches from about -12 (the tower) to 11 (the rock).
(function (root) {
const TAU = Math.PI * 2, { sin, cos, PI, min, max, abs, ceil, round, hypot } = Math, CREAM = '#fff6de', INK = '#1c1836', LIGHT = '#ffd84f', WARM = '#ffb52e';
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), ease = u => (u = clamp(u), u * u * (3 - 2 * u)), lerp = (a, b, t) => a + (b - a) * t;
const rnd = seed => () => (seed = (seed * 16807 + 11) % 2147483647) / 2147483647;
const mix = (a, b, t) => { const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const canvas = (w, h) => { const c = root.document.createElement('canvas'); c.width = max(1, ceil(w)); c.height = max(1, ceil(h)); return c; };
const disc = (g, x, y, r, c) => { if (c) g.fillStyle = c; g.beginPath(); g.arc(x, y, max(0, r), 0, TAU); g.fill(); };
const oval = (g, x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
const poly = (g, pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); };
const line = (g, pts, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
const at = (g, x, y, s, f) => { g.save(); g.translate(x, y); g.scale(s, s); f(g); g.restore(); };
const glows = {}, glow = col => { if (glows[col]) return glows[col]; const c = canvas(128, 128), g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, col + 'ff'); q.addColorStop(.25, col + '88'); q.addColorStop(1, col + '00'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return glows[col] = c; };
const halo = (g, x, y, r, col, a = 1, k = 1) => { const o = g.globalAlpha; if (a <= 0) return; g.globalAlpha = o * a; g.drawImage(glow(col), x - r, y - r * k, r * 2, r * 2 * k); g.globalAlpha = o; };
// Canvas picture made once and drawn many times.
const fade = (g, c, a, ...b) => { if (a <= 0) return; const o = g.globalAlpha; g.globalAlpha = o * a; g.drawImage(c, ...b); g.globalAlpha = o; };

// ---- the ground, with an empty doorstep waiting for every house
const RX = 14, RY = 4.1, HX = 10.1, HY = 2.55;
// The ring, back to front: where on the ring, which way its door looks, wall, roof, lean, height.
const HOMES = [[-68, -62, '#f2b8a0', '#7a4fc0', .05, 2.7, .3], [-112, -118, '#f2cf63', '#c23b5e', -.06, 3, -.4], [-33, -38, '#7ed0c0', '#ff7a3c', -.04, 2.5, .5], [-147, -142, '#ff9b6b', '#2b6f8c', .05, 2.6, -.2], [6, 26, '#ffd9a0', '#c23b5e', .06, 2.5, .4], [174, 154, '#b99af2', '#ff7a3c', -.05, 2.7, -.5], [47, 50, '#ff9b6b', '#1f8a78', -.03, 2.5, .2], [133, 130, '#7ed0c0', '#a83a78', .05, 2.4, -.5], [90, 82, '#ffe0a0', '#e2553f', -.035, 2.65, .5]]
  .map(([a, d, col, roof, lean, h, tip], i) => { a *= PI / 180; d *= PI / 180; const s = 1 + sin(a) * .07, right = cos(d) >= 0, front = sin(d) > 0, F = 3 * abs(sin(d)), S = 2.6 * abs(cos(d)), fd = 3 * abs(cos(d)) * .27, sd = 2.6 * abs(sin(d)) * .27;
    // The wall with the door (or, behind, the plain back of it) and the side wall meet at the corner nearest to us.
    const doorR = right === front, [R, rd, L, ld] = doorR ? [F, fd, S, sd] : [S, sd, F, fd], m = (L - R) / 2; return { i, a, x: cos(a) * HX, y: sin(a) * HY + .15, s, right, front, R, rd, L, ld, m, doorR, col, roof, lean, h, tip, out: right ? 1 : -1 }; });
const FOLK = [['#ff8a4a', '#fff0b8'], ['#4fc77a', '#2b3a8c'], ['#c77dff', '#ffd23f'], ['#4ab8ff', '#ff6f91'], ['#ffd23f', '#7a3f1d']];
const PEOPLE = [[-3, 2, .84, 1], [183, 0, .9, -1], [22, 3, .95, 1], [157, 4, .92, -1], [33, 1, .7, 1], [66, 0, .98, 1], [74, 4, .66, 1], [111, 2, 1, -1], [120, 3, .7, -1], [146, 1, .98, -1]].map(([a, k, s, d]) => ({ x: cos(a * PI / 180) * 12.9, y: sin(a * PI / 180) * 3.65 + .12, k, s, d }));
const ROPE = [1.5, RY - .1];

function tree(g, x, y, s, c, d) { at(g, x, y, s, () => { line(g, [[0, 0], [.1, -1.7]], '#7a3f1d', .36); disc(g, 0, -2.6, 1.32, CREAM); disc(g, -.75, -2.1, .95, CREAM); disc(g, .8, -2.05, .9, CREAM); disc(g, -.75, -2.1, .78, d); disc(g, .8, -2.05, .73, d); disc(g, 0, -2.6, 1.14, c); disc(g, -.3, -2.95, .5, mix(c, '#ffffff', .35)); }); }
function ground(g) {
  const low = [[14, .6], [13.5, 3.6], [11.2, 5.2], [9.9, 7], [6.4, 7.9], [4.6, 9.7], [2.2, 9.1], [.4, 11.2], [-2.6, 9.4], [-4.6, 9.9], [-7.4, 7.5], [-10.6, 6.3], [-12, 4.2], [-14, .6]];
  poly(g, [[-RX, 0], [RX, 0], ...low], '#43204f');
  // Broad flat faces of rock, lit from the left.
  poly(g, [[-14, .6], [-12, 4.2], [-10.6, 6.3], [-7.6, 3]], '#7d3f70'); poly(g, [[-7.6, 3], [-10.6, 6.3], [-7.4, 7.5], [-4.6, 9.9], [-2.6, 4]], '#63305f'); poly(g, [[-2.6, 4], [-4.6, 9.9], [-2.6, 9.4], [.4, 11.2], [.9, 4]], '#512859'); poly(g, [[5, 4], [4.6, 9.7], [6.4, 7.9], [9.9, 7], [9.4, 3]], '#51265a');
  // Earth, then grass hanging over it in soft tongues.
  g.fillStyle = '#9a4a5c'; g.beginPath(); g.ellipse(0, 1.15, RX, RY, 0, 0, PI); g.lineTo(-RX, 0); g.lineTo(RX, 0); g.fill();
  g.fillStyle = '#6d9a3c'; g.beginPath(); g.moveTo(-RX, 0); for (let i = 0, n = 26; i <= n; i++) { const a = PI - PI * i / n, b = PI - PI * (i - .5) / n, h = [.55, 1.35, .7, 1.1, .5, 1.6, .8][i % 7]; if (i) g.quadraticCurveTo(cos(b) * RX, sin(b) * RY + h * 1.25 + .1, cos(a) * RX, sin(a) * RY + .32); else g.lineTo(-RX, .3); } g.lineTo(RX, 0); g.fill();
  oval(g, 0, 0, RX, RY, '#eef59a'); oval(g, 0, .13, RX - .35, RY - .27, '#a5c750'); oval(g, 0, .1, HX + 2, HY + .74, '#ffe6b4'); oval(g, 0, .02, HX - 1.1, HY - .42, '#8fb848'); oval(g, -.5, -.22, HX - 2.6, HY - .95, '#a5c750');
  for (const [i, a] of [78, 100, 60, 121, 30, 150, 12, 168].entries()) oval(g, cos(a * PI / 180) * 11.2, sin(a * PI / 180) * 2.95 + .1, .5, .15, i % 2 ? '#f2c78c' : '#fff6de');
  for (const h of HOMES) { oval(g, h.x, h.y - .15, 1.6, .5, '#e9bd80'); oval(g, h.x + cos(h.a) * 1.4, h.y + sin(h.a) * .75, .85, .26, CREAM); }
  tree(g, -3.5, .25, .8, '#ff8f7a', '#d9566e'); tree(g, 3.9, .1, .7, '#ffb84f', '#e2863a');
  for (const [x, y, c] of [[-1.6, .9, '#ff6f91'], [-5.4, .6, CREAM], [2.4, .9, '#c77dff'], [5.6, .4, CREAM], [-12.5, .9, '#ff6f91'], [12.3, 1.1, CREAM], [-7.4, 3, CREAM], [8.6, 2.75, '#ff6f91']]) { disc(g, x, y, .24, c); disc(g, x, y, .09, WARM); }
  line(g, [[ROPE[0] - .35, ROPE[1] - .2], [ROPE[0] - .3, ROPE[1] - 1]], '#7a3f1d', .26); line(g, [[ROPE[0] + .35, ROPE[1] - .2], [ROPE[0] + .3, ROPE[1] - 1]], '#7a3f1d', .26); line(g, [[ROPE[0] - .6, ROPE[1] - .95], [ROPE[0] + .6, ROPE[1] - 1.02]], '#7a3f1d', .26);
}

// ---- cloud. solid: something is standing on it, so its top is a floor
const PUFF = (r => Array.from({ length: 13 }, (_, i) => { const a = PI * (i + .5) / 13; return [cos(a) * 12.4, sin(a) * 3.3 + .6, 1.5 + r() * 1 + sin(a) * .5]; }))(rnd(31));
function cloud(g) {
  for (const [dy, k, c] of [[2, .88, '#d9a5cf'], [1, .96, '#f3c6d6'], [0, 1, '#ffe6dc']]) { g.fillStyle = c; for (const [x, y, r] of PUFF) { g.beginPath(); g.arc(x * k, y + dy, r, 0, TAU); g.fill(); } oval(g, 0, .6 + dy, 13 * k, 3.6, c); }
  for (const [x, y, r] of [[-9.5, -1.6, 1.7], [-6, -2.5, 1.5], [-1.4, -2.9, 1.7], [3.4, -2.8, 1.5], [7.4, -2.1, 1.7], [10.6, -1, 1.5]]) disc(g, x, y, r, '#ffe6dc');
  oval(g, 0, .15, 12.9, 3.35, '#fff6ea'); oval(g, 1, .5, 9, 2, '#ffeee2');
}
function smudge(g) { halo(g, 0, .6, 15, '#fff1ea', .75, .36); halo(g, -5, 0, 8, '#ffe0e6', .6, .45); halo(g, 5.4, 1.2, 8.5, '#fff1ea', .6, .4); g.globalAlpha *= .5; for (const [x, y, r] of [[-7.4, 1, 1.5], [-4.6, .2, 2.2], [-1.2, -.5, 2.7], [2.6, 0, 2.3], [5.6, .8, 1.7]]) disc(g, x, y, r, '#fff6ea'); g.beginPath(); g.roundRect(-9, .6, 16.4, 1.9, .95); g.fill(); }
const wisp = (g, x, y, s) => at(g, x, y, s, () => { g.fillStyle = '#ffe6dc'; for (const [a, b, r] of [[-1.7, 0, .7], [-.5, -.45, 1.1], [.9, -.2, .85]]) disc(g, a, b, r); g.beginPath(); g.roundRect(-3, -.1, 6.2, .85, .42); g.fill(); });

// ---- a house. Every front door faces outwards, so the near ones look at you and the far ones show their backs
const into = (g, h) => { g.translate(h.x, h.y); g.scale(h.s, h.s); g.transform(1, 0, h.lean, 1, 0, 0); g.translate(h.m, 0); };
// A wall's own flat space: 0 to its length across, up is minus.
const wall = (g, h, right, len) => right ? g.transform(h.R / len, -h.rd / len, 0, 1, 0, 0) : g.transform(h.L / len, h.ld / len, 0, 1, -h.L, -h.ld);
const arch = (g, x, w, h) => { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, -h + w / 2); g.arc(x + w / 2, -h + w / 2, w / 2, PI, 0); g.lineTo(x + w, 0); g.closePath(); };
function house(g, h) {
  g.save(); into(g, h); const { L, R, ld, rd, col, roof, tip } = h, T = h.h, e = .48, ax = (R - L) / 2 + tip, ay = -T - 2.75 - (ld + rd) / 2;
  const body = q => { g.beginPath(); g.moveTo(-L - q, -ld + q * .4); g.lineTo(0, q * .6); g.lineTo(R + q, -rd + q * .4); g.lineTo(R + q, -rd - T); g.lineTo(-L - q, -ld - T); g.closePath(); }; g.fillStyle = CREAM; body(.17); g.fill();
  const dim = mix(col, '#7a3a6a', .3), lw = h.doorR ? dim : col, rw = h.doorR ? col : dim; poly(g, [[-L, -ld], [0, 0], [0, -T], [-L, -ld - T]], lw); poly(g, [[0, 0], [R, -rd], [R, -rd - T], [0, -T]], rw);
  // Chimney, behind the roof.
  { const c = -h.out * .95 + (R - L) / 2; g.fillStyle = CREAM; g.fillRect(c - .42, ay + .75, .84, 1.7); g.fillStyle = '#a8505a'; g.fillRect(c - .28, ay + .9, .56, 1.6); }
  const l = [-L - e, -ld - T + .22], r = [R + e, -rd - T + .22], c = [0, -T + .42], hat = () => { g.beginPath(); g.moveTo(...l); g.quadraticCurveTo(lerp(l[0], ax, .72), lerp(l[1], ay, .36), ax, ay); g.quadraticCurveTo(lerp(r[0], ax, .72), lerp(r[1], ay, .36), ...r); g.lineTo(...c); g.closePath(); };
  hat(); g.strokeStyle = CREAM; g.lineWidth = .44; g.lineJoin = 'round'; g.stroke(); g.fillStyle = roof; g.fill();
  if (L > .5 && R > .5) { g.fillStyle = mix(roof, h.right ? INK : '#ffffff', h.right ? .24 : .18); g.beginPath(); g.moveTo(...l); g.quadraticCurveTo(lerp(l[0], ax, .72), lerp(l[1], ay, .36), ax, ay); g.quadraticCurveTo(ax * .5, lerp(c[1], ay, .4), ...c); g.closePath(); g.fill(); }
  if (h.front) { g.save(); wall(g, h, h.doorR, 3); arch(g, .75, 1.3, 2.05); g.fillStyle = CREAM; g.fill(); arch(g, .92, .96, 1.88); g.fillStyle = INK; g.fill(); g.restore(); if (h.i === 6 || h.i === 7) { g.save(); wall(g, h, !h.doorR, 2.6); disc(g, 1.3, -1.45, .62, CREAM); disc(g, 1.3, -1.45, .47, '#4a5078'); g.restore(); } }
  else if (h.i < 2) { g.save(); wall(g, h, h.doorR, 3); disc(g, 1.5, -T * .63, .6, CREAM); disc(g, 1.5, -T * .63, .45, '#4a5078'); g.restore(); }
  g.restore();
}
// The lamp at the door and the light inside. on: 0 to 1.
function shine(g, h, on) {
  if (on <= 0) return; const o = g.globalAlpha; g.save(); into(g, h); g.globalAlpha = o * on; const T = h.h, p = (x, y) => h.doorR ? [h.R * x / 3, y - h.rd * x / 3] : [-h.L + h.L * x / 3, y - h.ld + h.ld * x / 3], pane = (x, y) => { disc(g, x, y, .47, LIGHT); line(g, [[x - .42, y], [x + .42, y]], INK, .1); line(g, [[x, y - .42], [x, y + .42]], INK, .1); };
  if (h.front) {
    const [dx, dy] = p(1.4, 0); halo(g, dx + h.out * .25, dy + .35, 2, WARM, .6, .42); g.save(); wall(g, h, h.doorR, 3); arch(g, .92, .96, 1.88); g.fillStyle = '#ffc24f'; g.fill(); arch(g, 1.12, .56, 1.5); g.fillStyle = '#ffe9a0'; g.fill(); g.restore();
    if (h.i === 6 || h.i === 7) { g.save(); wall(g, h, !h.doorR, 2.6); pane(1.3, -1.45); g.restore(); }
    const [x, y] = p(h.doorR ? 2.62 : .38, -T * .68), X = x + h.out * .22; halo(g, X, y, 2.3, LIGHT, .62); line(g, [[X, y - .5], [X, y]], INK, .13); disc(g, X, y, .4, CREAM); disc(g, X, y, .26, LIGHT);
  } else { if (h.i < 2) { g.save(); wall(g, h, h.doorR, 3); pane(1.5, -T * .63); g.restore(); } const X = h.right ? h.R + .35 : -h.L - .35, Y = -1.9; halo(g, X, Y, 2.3, LIGHT, .6); if (h.i < 2) { disc(g, X, Y, .36, CREAM); disc(g, X, Y, .23, LIGHT); } }
  g.restore();
}

// ---- the bell in its little tower
const BELL = [.32, -9.55];
function tower(g) {
  g.save(); g.transform(1, 0, -.035, 1, 0, 0); poly(g, [[-1.45, .3], [-1.12, -7.8], [1.12, -7.8], [1.45, .3]], CREAM); poly(g, [[-1.24, .1], [-.95, -7.8], [.95, -7.8], [1.24, .1]], '#e88a6a'); poly(g, [[.25, .2], [.2, -7.8], [.95, -7.8], [1.24, .1]], '#c9647a'); for (const y of [-5.9, -3.9]) { g.fillStyle = CREAM; g.beginPath(); g.roundRect(-.38, y - .6, .76, 1.15, .38); g.fill(); g.fillStyle = LIGHT; g.beginPath(); g.roundRect(-.24, y - .46, .48, .88, .24); g.fill(); }
  g.fillStyle = CREAM; g.beginPath(); g.roundRect(-1.75, -8.2, 3.5, .7, .25); g.fill(); g.fillStyle = '#7a3f1d'; g.fillRect(-1.4, -10.7, .34, 2.6); g.fillRect(1.06, -10.7, .34, 2.6); g.fillStyle = '#5a2a5c'; g.fillRect(-1.06, -10.6, 2.12, 2.4);
  const hat = () => { g.beginPath(); g.moveTo(-2.05, -10.45); g.quadraticCurveTo(-.5, -11.2, .5, -13); g.quadraticCurveTo(.75, -11.3, 2.05, -10.45); g.closePath(); }; hat(); g.strokeStyle = CREAM; g.lineWidth = .44; g.lineJoin = 'round'; g.stroke(); g.fillStyle = '#2b6f8c'; g.fill(); disc(g, .5, -13.1, .3, LIGHT); g.restore();
}
function bell(g, time) { g.save(); g.translate(BELL[0], -10.35); g.rotate(sin(time * 2.6) * .26); disc(g, 0, 1.52, .24, CREAM); g.fillStyle = LIGHT; g.beginPath(); g.moveTo(-.78, 1.42); g.quadraticCurveTo(-.5, 1.1, -.48, .6); g.quadraticCurveTo(-.42, .05, 0, .05); g.quadraticCurveTo(.42, .05, .48, .6); g.quadraticCurveTo(.5, 1.1, .78, 1.42); g.closePath(); g.fill(); line(g, [[-.2, .45], [-.24, .95]], '#fff6c0', .16); g.restore(); }
function song(g, time, a = 1) {
  const o = g.globalAlpha, [x, y] = BELL; bell(g, time); if (a <= 0) return; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const u = (time * .3 + i / 3) % 1, r = 1.9 + u * 5.2; g.globalAlpha = o * a * sin(u * PI) * .8; g.strokeStyle = CREAM; g.lineWidth = .3 - u * .12; for (const d of [0, PI]) { g.beginPath(); g.arc(x, y, r, d - .62, d + .62); g.stroke(); } }
  for (let i = 0; i < 3; i++) { const u = (time * .16 + i / 3 + .1) % 1, d = i === 1 ? -1 : 1, X = x + d * (2.3 + (i > 1 ? 2.1 : 0) + u * 2.6 + sin(u * 7 + i) * .5), Y = y + 1.5 - u * 5.2, k = .95; g.globalAlpha = o * a * min(1, sin(u * PI) * 1.6); for (const [c, w] of [[INK, .3], [i % 2 ? '#ffb3c6' : LIGHT, 0]]) { oval(g, X, Y, .52 * k + w * .5, .38 * k + w * .5, c, -.35); line(g, [[X + .42 * k, Y - .1], [X + .42 * k, Y - 1.75 * k], [X + 1.05 * k, Y - 1.35 * k]], c, .2 + w); } } g.globalAlpha = o;
}

// ---- people: the villagers of the other places, each with a lamp held up
function person(g, p, time, up, lit, shineOnly) {
  const [a, b] = FOLK[p.k], d = p.d, q = time * 1.9 + p.x, sway = sin(q) * .16 * up, bob = abs(sin(time * 1.6 + p.x)) * .1 * up; g.save(); g.translate(p.x, p.y - bob); g.scale(p.s, p.s);
  const lx = d * (1.02 + sway * .5), ly = lerp(-.55, -2.05, up) + sway * d * .3, wave = -.95 - up * .55; if (shineOnly) { halo(g, lx, ly - .1, 2.1 + sin(time * 3 + p.x) * .1, LIGHT, .9 * lit); g.restore(); return; } line(g, [[d * .4, -.8], [lx, ly]], CREAM, .42); line(g, [[-d * .4, -.75], [-d * (.95 + sin(q * 1.7) * .14 * up), wave]], CREAM, .42);
  oval(g, 0, -.76, .78, .95, CREAM); g.beginPath(); g.moveTo(-.74, -1.1); g.lineTo(.74, -1.1); g.lineTo(d * -.24, -2.4); g.closePath(); g.fill(); oval(g, 0, -.72, .6, .77, a); poly(g, [[-.62, -1.17], [.62, -1.17], [d * -.24, -2.16]], b); disc(g, -.2, -.88, .12, INK); disc(g, .22, -.88, .12, INK);
  line(g, [[d * .4, -.8], [lx, ly]], a, .2); line(g, [[-d * .4, -.75], [-d * (.95 + sin(q * 1.7) * .14 * up), wave]], a, .2); disc(g, lx, ly - .1, .4, CREAM); disc(g, lx, ly - .1, .27, lit > .5 ? LIGHT : '#8a6a78'); g.restore();
}
const lantern = (g, x, y, s, time) => { halo(g, x, y, 4.6 * s + sin(time * 2) * .12 * s, WARM, .55); halo(g, x, y, 2.5 * s, LIGHT, .9); g.strokeStyle = INK; g.lineWidth = .16 * s; g.beginPath(); g.arc(x, y - .95 * s, .34 * s, 0, TAU); g.stroke(); g.fillStyle = CREAM; g.beginPath(); g.roundRect(x - .68 * s, y - .82 * s, 1.36 * s, 1.7 * s, .5 * s); g.fill(); g.fillStyle = LIGHT; g.beginPath(); g.roundRect(x - .46 * s, y - .56 * s, .92 * s, 1.2 * s, .36 * s); g.fill(); g.fillStyle = '#7a3f1d'; g.beginPath(); g.roundRect(x - .76 * s, y - .94 * s, 1.52 * s, .32 * s, .14 * s); g.roundRect(x - .7 * s, y + .68 * s, 1.4 * s, .3 * s, .14 * s); g.fill(); };

// ---- the still picture of any mixture of parts. Sizes go in steps of an eighth, so a camera that zooms does not make a new one each frame
const BOX = [17, 14.5, 34, 28], kept = new Map(), MAX = 14; let made = 0;
function picture(px, P, C, B, S, lights) {
  const key = [px, P, C, B, S, lights].join(); let c = kept.get(key); if (c) { kept.delete(key); kept.set(key, c); return c; }
  const u = px / 30, W = BOX[2] * u, H = BOX[3] * u; c = canvas(W, H); made++; const g = c.getContext('2d'), set = q => { q.setTransform(u, 0, 0, u, BOX[0] * u, BOX[1] * u); return q; }; set(g); let spare;
  // A part that is only half here is painted whole on a spare sheet and then laid down pale, so nothing shows through itself.
  const part = (a, f) => { if (a <= 0) return; if (a >= 1) { g.save(); f(g); g.restore(); return; } spare = spare || canvas(W, H); const q = spare.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.clearRect(0, 0, spare.width, spare.height); f(set(q)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.drawImage(spare, 0, 0); g.restore(); };
  part(1 - max(C, P), smudge); part(C * (1 - P), cloud); part(P, q => { ground(q); wisp(q, -10.4, 7.6, 1.15); wisp(q, 9.8, 8.6, .95); });
  const homes = (from, to) => part(B, q => { for (const h of HOMES.slice(from, to)) { house(q, h); if (lights) shine(q, h, 1); } }); homes(0, 4); part(S, tower); homes(4, 9);
  kept.set(key, c); if (spare) spare.width = 1; while (kept.size > MAX || (kept.size > 2 && [...kept.values()].reduce((a, c) => a + c.width * c.height, 0) > 6e6)) { const [k, o] = kept.entries().next().value; o.width = 1; kept.delete(k); } return c;
}
const step = v => round(clamp(v || 0) * 12) / 12, scale = g => { const m = g.getTransform(); return hypot(m.a, m.b) || 1; }, size = px => clamp(round(2 ** (ceil(Math.log2(max(16, px)) * 6 - .02) / 6)), 16, 2400);

function draw(g, x, y, w, parts, time, o) {
  const p = parts || {}, q = o || {}, faint = q.faint === undefined ? 1 : clamp(q.faint), lit = q.lit === undefined ? 1 : clamp(q.lit), P = step(p.place), B = step(p.buildings), S = step(p.song), N = clamp(p.people || 0), up = q.lift === undefined ? 1 : q.lift; if (faint <= 0 || !(w > 0)) return; time = time || 0;
  g.save(); g.globalAlpha *= faint; g.globalCompositeOperation = 'source-over'; g.setLineDash([]); g.translate(x, y); g.scale(w / 30, w / 30); const a = g.globalAlpha, c = picture(size(30 * (q.at || scale(g))), P, step(max(p.people || 0, B, S)), B, S, lit >= 1); g.imageSmoothingEnabled = true; g.drawImage(c, -BOX[0], -BOX[1], BOX[2], BOX[3]);
  if (B && lit > 0 && lit < 1) { g.globalAlpha = a * B; for (const h of HOMES) shine(g, h, clamp(lit * 10.5 - ORDER[h.i])); }
  if (q.rope) { g.globalAlpha = a * max(P, .5); const s = sin(time * .7) * .5; line(g, [ROPE, [ROPE[0] + s * .4, ROPE[1] + 11], [ROPE[0] + s, ROPE[1] + 22]], CREAM, .34); line(g, [ROPE, [ROPE[0] + s * .4, ROPE[1] + 11], [ROPE[0] + s, ROPE[1] + 22]], '#a8683a', .16); lantern(g, ROPE[0] + s, ROPE[1] + 23.2, 1.1, time); }
  if (S) { g.globalAlpha = a * S; song(g, time, q.sing === undefined ? 1 : q.sing); }
  if (N) { g.globalAlpha = a * N; for (const glow of [true, false]) for (const h of PEOPLE) person(g, h, time, up, clamp(lit * 2), glow); }
  g.restore();
}
// The order the windows light in: once round the ring, beginning at the door nearest to you.
const ORDER = (() => { const by = HOMES.map(h => [h.i, ((PI / 2 - h.a) % TAU + TAU) % TAU]).sort((a, b) => a[1] - b[1]), r = []; by.forEach(([i], n) => { r[i] = n; }); return r; })();

// ---- a letter for a place nobody could find: tied with string, and the name rubbed out
function letter(g, x, y, w, t) {
  t = t || 0; g.save(); g.translate(x, y + sin(t * 2.3) * w * .05); g.rotate(sin(t * 1.9) * .13 - .08); g.transform(1, sin(t * 3.1) * .05, 0, 1 - abs(sin(t * 1.4)) * .06, 0, 0); g.scale(w / 10, w / 10); g.lineJoin = 'round';
  const tail = (d, l) => { g.beginPath(); g.moveTo(-2.1, .2); g.quadraticCurveTo(-2.1 + d * 1.2, 1.6, -2.1 + d * (1.1 + sin(t * 4 + d) * .4), l + sin(t * 3.4 + d) * .3); g.stroke(); };
  g.beginPath(); g.roundRect(-5, -3.3, 10, 6.6, .7); g.strokeStyle = INK; g.lineWidth = 1.1; g.stroke(); g.fillStyle = '#e6c07f'; g.fill(); g.fillStyle = '#f6dca6'; g.beginPath(); g.moveTo(-5, -2.7); g.quadraticCurveTo(-5, -3.3, -4.4, -3.3); g.lineTo(4.4, -3.3); g.quadraticCurveTo(5, -3.3, 5, -2.7); g.lineTo(5, -1.5); g.lineTo(-5, 1.9); g.fill();
  // The name: a pale rubbed place, and all that is left of the line under it.
  oval(g, 1.75, -.1, 2.35, 1.15, '#fffdf4', -.06); oval(g, 2.3, .15, 1.5, .7, '#ffffff', .1); line(g, [[.2, 2], [2.3, 1.95]], '#b98a5a', .34);
  g.fillStyle = '#ff7f8f'; g.beginPath(); g.roundRect(3, -2.75, 1.4, 1.3, .2); g.fill();
  for (const [c, q] of [['#6e3520', .8], ['#c9753c', .42]]) { g.strokeStyle = c; g.lineWidth = q; g.lineCap = 'butt'; g.beginPath(); g.moveTo(-2.1, -3.3); g.lineTo(-2.1, 3.3); g.moveTo(-5, .2); g.lineTo(-.7, .2); g.stroke(); g.lineCap = 'round'; tail(-1, 2.9); tail(1, 3.1); g.beginPath(); g.ellipse(-2.8, -.3, .72, .4, .5, 0, TAU); g.moveTo(-.7, -.3); g.ellipse(-1.4, -.3, .72, .4, -.5, 0, TAU); g.stroke(); }
  disc(g, -2.1, .15, .42, '#c9753c'); g.restore();
}

// ---- the ending
const RISE = 9, NAME = 'HOMEWARD', FONT = "'Bowlby One', sans-serif"; let R = null, key = '';
// The other four, far off: the colour of its light, and a shape of its own.
const FAR = [['#7dff9a', 0], ['#a8f0ff', 1], ['#ff9a3c', 2], ['#c79bff', 3]];
function speck(g, k) { // 10 across, ground at 0
  const c = '#5b2d78', l = ['#4f9a78', '#8fb8e8', '#a8506a', '#8a5cc0'][k]; poly(g, [[-5, 0], [5, 0], [3.2, 2], [1, 3], [-.4, 4.6], [-2, 2.8], [-4, 1.8]], c); g.fillStyle = l; g.beginPath(); g.roundRect(-5.1, -.35, 10.2, .7, .35); g.fill(); g.fillStyle = c;
  if (k === 0) { g.fillRect(-1.2, -2.6, .7, 2.6); for (const [x, y, r] of [[-.9, -3.7, 1.7], [-2.3, -2.9, 1.1], [.5, -2.9, 1.1]]) disc(g, x, y, r, l); poly(g, [[2, 0], [2, -1.3], [1.5, -1.3], [2.9, -2.9], [4.2, -1.3], [3.7, -1.3], [3.7, 0]], c); }
  if (k === 1) { poly(g, [[-4, 0], [-1.6, -2.2], [1.6, -2.2], [4, 0]], l); g.fillStyle = c; g.beginPath(); g.arc(0, -2.4, 1.6, PI, 0); g.fill(); line(g, [[.1, -3], [1.8, -5]], c, .6); }
  if (k === 2) { g.fillRect(-3.4, -3.6, 1.2, 3.6); g.fillRect(-1.4, -4.8, 1.2, 4.8); poly(g, [[.4, 0], [.4, -2], [2, -3.2], [3.8, -2], [3.8, 0]], c); for (const [x, y, r] of [[-.6, -5.7, .6], [.2, -6.5, .8]]) disc(g, x, y, r, '#d98a90'); }
  if (k === 3) { for (const x of [-3.2, 2.8]) poly(g, [[x - 1, 0], [x - 1, -1.4], [x - 1.5, -1.4], [x, -3], [x + 1.5, -1.4], [x + 1, -1.4], [x + 1, 0]], c); poly(g, [[-1, 0], [-.6, -3.2], [-1.3, -3.2], [0, -5], [1.3, -3.2], [.6, -3.2], [1, 0]], l); }
}
function make(W, H, dpr) {
  const k = min(dpr, 2), sheet = (w, h, f, s = k) => { const c = canvas(w * s, h * s), g = c.getContext('2d'); g.scale(s, s); f(g); return c; };
  // Name above, village in the middle, bridge below. Everything is measured from what is left between them.
  const px = min(H * .145, W * .083), top = H * .045 + px * 1.18, u = min((H * .925 - top) / 25.2, W * .6 / 30), cy = top + 13.9 * u + max(0, H * .9 - top - 25.2 * u) * .4, r = rnd(4), rx = W / 2 + ROPE[0] * u, ry = cy + ROPE[1] * u;
  const sky = sheet(W, H, g => { const q = g.createLinearGradient(0, 0, 0, H); [['#1a1250', 0], ['#47268f', .26], ['#a63f9c', .52], ['#f4707c', .74], ['#ffbd70', .95]].forEach(c => q.addColorStop(c[1], c[0])); g.fillStyle = q; g.fillRect(0, 0, W, H); for (let i = 0; i < 110; i++) { g.globalAlpha = .25 + r() * .6; disc(g, r() * W, r() * r() * H * .55, (.5 + r() * r() * 1.3) * max(1, H / 500), '#ffffff'); } g.globalAlpha = 1; halo(g, W * .5, H * .86, W * .5, '#ffd890', .55, .4); });
  const bank = (h, col, rim, seed, m) => { const n = round(m * max(1, W / H / 1.5)); return sheet(W * 1.12, h, g => { const q = rnd(seed), b = Array.from({ length: n }, (_, i) => [(i + q() * .7) * W * 1.12 / (n - 1), h * (.46 + q() * .14), h * (.24 + q() * .16)]); for (const [c, d] of [[rim, 0], [col, h * .06]]) { g.fillStyle = c; for (const [x, y, R] of b) { g.beginPath(); g.arc(x, y + d, R, 0, TAU); g.fill(); } g.fillRect(0, h * .62 + d, W * 1.12, h); } }, min(k, 1.5)); };
  const banks = [bank(H * .42, '#ee7f92', '#ffb8a0', 21, 11), bank(H * .4, '#cf5f94', '#ff9f98', 22, 12), bank(H * .34, '#7d3a8d', '#e0689c', 23, 12)];
  // The cloud that hides the village: three pieces that draw apart.
  const m = 38 * u, mh = 30 * u, piece = l => sheet(m, mh, g => { for (const [c, d, z] of [['#d784b8', 1, 1], ['#ffb9b4', .4, .98], ['#ffdccb', -.3, .9]]) { g.fillStyle = c; for (const [x, y, s] of l) { g.beginPath(); g.arc(m / 2 + x * u, mh * .54 + (y + d) * u, s * z * u, 0, TAU); g.fill(); } } }, min(k, 1.5));
  const puffs = [piece([[-14, 3.4, 2.8], [-11.4, .4, 3.6], [-9.6, 4.6, 3.6], [-7.6, -3.4, 4], [-5.4, 2.4, 5], [-3.4, -7.6, 3.9], [-1.4, -2.6, 4.8], [-1.6, 4.4, 4]]), piece([[14.4, 3.8, 2.5], [12.2, 1, 3.5], [9.4, 4.8, 3.6], [8.4, -2.6, 3.9], [5.6, 2.2, 5], [4.2, -6.4, 3.8], [.6, -9.4, 3.6], [1.6, -3, 5], [1.4, 4.2, 4]]), piece([[-10.8, 6.4, 2.6], [-6.6, 7, 3.2], [-2.2, 7.4, 3.5], [2.6, 7.2, 3.4], [7, 7.1, 3], [11, 6.5, 2.4]])];
  // The old bridge: a rope rail, tired planks seen a little from above, and the lines that hold them up.
  const bh = H * .3, d = H / 100, sag = x => cos((x / W - .5) * PI) * 4 * d, bridge = sheet(W, bh, g => { const q = rnd(12), Y = 13 * d, run = (y, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); for (let x = -5; x <= W + 9; x += 8) g.lineTo(x, y + sag(x)); g.stroke(); }, gap = 26 * d, n = ceil(W / gap / 2) + 1, post = i => W / 2 + (i + .5) * gap;
    for (let i = -n; i < n; i++) { const x = post(i), y = Y + sag(x), X = x + gap; line(g, [[x, y + 1 * d], [x + (i & 1 ? .6 : -.4) * d, y - 7.4 * d]], '#2a1546', 1.7 * d); disc(g, x + (i & 1 ? .6 : -.4) * d, y - 7.8 * d, 1.3 * d, '#8a3f7e'); for (const [c, w] of [['#2a1546', 1.1], ['#c9708a', .4]]) { g.strokeStyle = c; g.lineWidth = w * d; g.beginPath(); g.moveTo(x, y - 6.6 * d); g.quadraticCurveTo((x + X) / 2, y - 2.6 * d, X, Y + sag(X) - 6.6 * d); g.stroke(); } g.strokeStyle = '#2a1546'; g.lineWidth = .9 * d; g.beginPath(); g.moveTo(x, y + 6 * d); g.quadraticCurveTo((x + X) / 2, y + 15 * d, X, Y + sag(X) + 6 * d); g.stroke(); line(g, [[(x + X) / 2, y + 5 * d], [(x + X) / 2, y + 10.4 * d]], '#2a1546', .7 * d); }
    run(Y + 5.6 * d, '#2a1546', 2.6 * d); for (let x = -8 * d, i = 0; x < W + 8 * d; i++) { const w = (5 + q() * 2.4) * d, y = Y + sag(x) + (q() - .5) * .8 * d, l = (x - W / 2) * .012, z = i % 11 === 6 ? .6 : 1; poly(g, [[x + .35 * d - l * .4, y], [x + w - .35 * d - l * .4, y + .2 * d], [x + w - .2 * d + l * .4, y + 5 * d * z], [x + .2 * d + l * .4, y + 5 * d * z]], ['#a8506e', '#8f4270', '#bb6272', '#9a4870'][i * 5 % 4]); g.fillStyle = '#5a2458'; g.fillRect(x + .2 * d + l * .4, y + 5 * d * z, w - .4 * d, 1.3 * d); x += w; } });
  const fs = max(5, min(H * .0155, W * .0095)), inner = min(.205, .5 - (17 * u + 5 * fs) / W), spots = FAR.map((_, i) => { const near = i === 1 || i === 2, X = near ? inner : W / H < 1.6 ? .19 : .1; return [i < 2 ? X : 1 - X, near ? .62 : W / H < 1.6 ? .32 : .4]; }), far = FAR.map(([c, i]) => sheet(12 * fs, 13 * fs, g => { g.translate(6 * fs, 7.6 * fs); g.scale(fs, fs); speck(g, i); }));
  return { W, H, dpr, px, u, cy, rx, ry, sky, banks, puffs, m, mh, bridge, bh, d, sag, far, spots, fs, name: null, font: '' };
}
// The name, one small picture a letter, set along a shallow arch over the tower.
function name(p) {
  const px = p.px, k = min(p.dpr, 3), f = `${px}px ${FONT}`, m = canvas(1, 1).getContext('2d'); m.font = f; const gap = px * .035, ws = [...NAME].map((_, i) => m.measureText(NAME.slice(0, i + 1)).width - m.measureText(NAME.slice(0, i)).width), all = ws.reduce((a, b) => a + b) + gap * 7, w0 = px * .3; let x = p.W / 2 - all / 2;
  p.name = [...NAME].map((s, i) => { const w = ws[i] + w0 * 2, mk = () => { const c = canvas(w * k, px * 1.6 * k), g = c.getContext('2d'); g.scale(k, k); g.translate(w0, px * 1.12); g.font = f; return [c, g]; }, [back, h] = mk(), [c, g] = mk(); h.lineJoin = 'round'; h.strokeStyle = h.fillStyle = INK; h.lineWidth = px * .15; for (const d of [px * .09, px * .045, 0]) { h.strokeText(s, 0, d); h.fillText(s, 0, d); } const q = g.createLinearGradient(0, -px * .75, 0, 0); q.addColorStop(0, '#ffffff'); q.addColorStop(.4, CREAM); q.addColorStop(.72, '#ffe08a'); q.addColorStop(1, '#ffb24d'); g.fillStyle = q; g.fillText(s, 0, 0); const cx = x + ws[i] / 2, v = (cx - p.W / 2) / (all / 2); x += ws[i] + gap; return { back, c, w, x: cx, y: p.H * .045 + px * .85 + v * v * px * .2, r: v * .055 }; }); p.all = all;
}
function rise(g, W, H, t, calm) {
  if (!(W > 0) || !(H > 0)) return; t = calm ? RISE : clamp(t || 0, 0, RISE); g.save(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.setLineDash([]);
  const s = scale(g), now = [W, H, s].join(), D = root.document, font = String(!!(D.fonts && D.fonts.check("20px 'Bowlby One'", NAME))); if (now !== key || !R) { R = make(W, H, s); key = now; } const p = R; if (p.font !== font) { name(p); p.font = font; }
  // Everything that sways slows down and rests before the last picture, which then stays.
  const T = t < 7 ? t : 7 + (1 - (1 - (t - 7) / 2) ** 2), cam = ease(t / 5), up = ease((t - 2.1) / 3.6), part = ease((t - 2.3) / 3.2), warm = ease(t / 4.2), { cy, d } = p, z = lerp(.52, 1, cam), u = p.u * z, vy = lerp(H * .3, cy, cam) + (1 - up) * 5 * u, deck = H * lerp(.8, .885, cam), lampY = deck - H * .015, m = p.m * z, mh = p.mh * z, hx = W / 2 + ROPE[0] * u, rx = p.rx + sin(T * .8) * d * .8 * (1 - ease((t - 7) / 2) * .6), by = i => H * [.6, .72, .84][i] - (1 - cam) * H * [.06, .07, .05][i];
  g.beginPath(); g.rect(0, 0, W, H); g.clip(); g.drawImage(p.sky, 0, 0, W, H); halo(g, W / 2, vy - 2 * u, lerp(12, 25, warm) * u, '#ffc27a', lerp(.35, .8, warm), .8);
  FAR.forEach(([c], i) => { const [x, y] = p.spots[i], X = x * W, Y = y * H + (1 - cam) * H * .05, S = p.fs, on = ease((t - 5.5 - i * .3) / .8), b = on * (.72 + .28 * cos((T - 5.5 - i * .3) * 3.2) * (1 - ease((t - 7.4) / 1.4))); g.drawImage(p.far[i], X - 6 * S, Y - 7.6 * S, 12 * S, 13 * S); if (on) { halo(g, X, Y - 1.4 * S, 9 * S, c, .85 * b); g.globalAlpha = on; halo(g, X, Y - 1.4 * S, 2.6 * S, c, 1); disc(g, X, Y - 1.4 * S, .5 * S, '#ffffff'); g.globalAlpha = 1; } });
  g.drawImage(p.banks[0], -W * .06 + sin(T * .12) * W * .03, by(0), W * 1.12, H * .42);
  // The rope, and the village at the top of it.
  const seen = ease((t - 2) / 1.8), top = vy + ROPE[1] * u, rope = () => { for (const [c, w] of [[INK, 1.05], ['#f2c98a', .5]]) { g.strokeStyle = c; g.lineWidth = w * max(d, 1.6); g.beginPath(); g.moveTo(hx, top); g.quadraticCurveTo(lerp(hx, rx, .3), lerp(top, lampY, .6), rx, lampY - 3.4 * d); g.stroke(); } };
  if (seen > 0) { const lit = clamp((t - 4.1) / 2.2), v = { people: 1, buildings: 1, place: 1, song: 1 }; g.globalAlpha = seen; draw(g, W / 2, vy, 30 * u, v, T, { at: p.u * s, sing: ease((t - 5) / 1.2), lit: min(lit, .9999), lift: ease((t - 5.2) / 1.2) }); g.globalAlpha = 1; }
  g.drawImage(p.banks[1], -W * .06 + sin(T * .17 + 2) * W * .04, by(1), W * 1.12, H * .4);
  rope();
  if (part < 1) { const a = 1 - ease((part - .35) / .65), x = W / 2 - m / 2, y = vy - mh * .54, q = part; fade(g, p.puffs[0], a, x - q * 14 * u, y - q * 2 * u, m, mh); fade(g, p.puffs[1], a, x + q * 14 * u, y - q * 1.4 * u, m, mh); fade(g, p.puffs[2], a, x, y + q * 8 * u, m, mh); halo(g, W / 2, vy - u, 15 * u, '#fff0bd', .5 * warm * a, .8); }
  g.drawImage(p.banks[2], -W * .06 + sin(T * .22 + 4) * W * .045, by(2), W * 1.12, H * .34);
  // Letters, climbing round the rope and into the light.
  for (let i = 0; i < 8; i++) { const q = (t + 1.7 - i * .52) / 2.7; if (q <= 0 || q >= 1) continue; const k = q * (1.4 - .4 * q), a = q * 7 + i * 3.5, e = H * lerp(.115, .042, k); g.globalAlpha = min(1, q * 6, (1 - q) * 4); letter(g, lerp(rx, hx, k) + sin(a) * H * lerp(.24, .1, k), lerp(deck - H * .02, vy + 3 * u, k), e, t * 1.3 + i); } g.globalAlpha = 1;
  g.drawImage(p.bridge, 0, deck - 13 * d + sin(T * .9) * d * .25, W, p.bh); halo(g, rx, deck + p.sag(rx) + 1.2 * d, 17 * d, WARM, .75, .3); lantern(g, rx, lampY, 2.9 * d, T);
  if (t > 6.5) for (const k of [0, 1, 2]) p.name.forEach((l, i) => { const a = ease((t - 6.5 - i * .22) / .7); if (!a) return; if (!k) { halo(g, l.x, l.y - p.px * .35, p.px * 1.25, WARM, .4 * a); return; } g.save(); g.globalAlpha = a; g.translate(l.x, l.y + (1 - a) * p.px * .35); g.rotate(l.r); g.drawImage(k > 1 ? l.c : l.back, -l.w / 2, -p.px * 1.12, l.w, p.px * 1.6); g.restore(); });
  g.restore();
}
root.HomewardArt = { draw, letter, RISE, rise, done() { R = null; key = ''; for (const c of kept.values()) c.width = 1; kept.clear(); }, stats: () => ({ kept: kept.size, made }) };
})(typeof window === 'undefined' ? globalThis : window);
