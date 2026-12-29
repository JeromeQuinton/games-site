// Far landmarks for the bright roads: one large thing worth looking at in each plain stretch. Shapes only, in the road's own far colours; the light always falls from the left.
(function (root) {
const A = root.Art, { add } = root.Vistas, TAU = Math.PI * 2, { mix, disc, poly, halo } = A, S = Math.sin;
// Shared pieces. pale and warm are the only touches lighter than the road's own colours. Each piece leaves the pen as it found it, apart from its colours.
const pale = P => mix(P.mist, '#fff6de', P.night ? .22 : .55), warm = P => mix(P.glow, '#fff6de', .35), shade = P => mix(P.col, P.deep, .55);
const line = (g, c, w, f) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); f(); g.stroke(); };
const fill = (g, c, f) => { g.fillStyle = c; g.beginPath(); f(); g.fill(); };
// A closed shape with every corner rounded off.
const soft = (g, p, c) => fill(g, c, () => { const n = p.length, m = i => [(p[i % n][0] + p[(i + 1) % n][0]) / 2, (p[i % n][1] + p[(i + 1) % n][1]) / 2]; g.moveTo(...m(0)); for (let i = 1; i <= n; i++) g.quadraticCurveTo(...p[i % n], ...m(i)); });
// Many discs in one path: x, y, r, x, y, r ...
const dots = (g, a, c, dx = 0, dy = 0, k = 1) => fill(g, c, () => { for (let i = 0; i < a.length; i += 3) { const r = a[i + 2]; g.moveTo(a[i] + dx * r + r * k, a[i + 1] + dy * r); g.arc(a[i] + dx * r, a[i + 1] + dy * r, r * k, 0, TAU); } });
const puffs = (g, a, dark, mid, light) => { dots(g, a, dark); dots(g, a, mid, -.1, -.1, .88); const big = Math.max(...a.filter((v, i) => i % 3 === 2)) * .8; if (light) dots(g, a.filter((v, i) => a[i - i % 3 + 2] >= big), light, -.3, -.32, .46); };
const hill = (g, x, y, w, h, c) => fill(g, c, () => { g.moveTo(x - w, y); g.bezierCurveTo(x - w * .6, y - h * 1.33, x + w * .6, y - h * 1.33, x + w, y); g.closePath(); });
// Lit windows with round tops, all in one path: x, y of the foot, width, height ...
const panes = (g, a, c) => fill(g, c, () => { for (let i = 0; i < a.length; i += 4) { const [x, y, w, h] = [a[i], a[i + 1], a[i + 2] / 2, a[i + 3]]; g.moveTo(x - w, y); g.lineTo(x - w, y - h + w); g.arc(x, y - h + w, w, Math.PI, 0); g.lineTo(x + w, y); g.closePath(); } });
// A bank of cloud under something, lumpy above and nearly flat below.
const bank = (g, P, w, a) => { fill(g, P.mist, () => g.ellipse(0, -3, w, 9, 0, 0, TAU)); dots(g, a, P.mist); };
// A floating island: a rounded green, a lit rim, and soft lobes hanging under it.
function isle(g, P, x, y, w, d, seed) {
  const r = A.rnd(seed), low = [], n = 7; for (let i = 0; i < n; i++) { const u = 1 - i * 2 / (n - 1); low.push([x + u * w * .8, y + d * (1 - u * u * .8) * (.62 + r() * .5)]); }
  soft(g, [[x - w * 1.04, y], [x - w * .5, y - 15], [x + w * .5, y - 15], [x + w * 1.04, y], ...low], P.col);
  soft(g, [[x + w * 1.02, y], [x + w * .3, y + 6], [x + w * .1, y + d * .8], ...low.slice(0, 4)], shade(P));
  soft(g, [[x - w * 1.04, y], [x - w * .5, y - 15], [x + w * .5, y - 15], [x + w * 1.04, y], [x + w * .4, y + 5], [x - w * .4, y + 6]], P.lit);
}
function tree(g, P, x, y, s, light) { line(g, P.deep, 2.6 * s, () => { g.moveTo(x, y); g.lineTo(x, y - 12 * s); }); puffs(g, [x, y - 20 * s, 9 * s, x - 7 * s, y - 14 * s, 6 * s, x + 7 * s, y - 14 * s, 6 * s], shade(P), light || P.col, P.lit); }
// A cottage: two tones of wall, a soft roof with wide eaves, a lit window.
function hut(g, P, x, y, w, h, roof = P.deep) {
  g.fillStyle = P.lit; g.fillRect(x - w / 2, y - h, w, h); g.fillStyle = P.col; g.fillRect(x + w * .12, y - h, w * .38, h);
  fill(g, roof, () => { g.moveTo(x - w * .72, y - h + 1); g.quadraticCurveTo(x - w * .2, y - h - w * .28, x, y - h - w * .72); g.quadraticCurveTo(x + w * .2, y - h - w * .28, x + w * .72, y - h + 1); g.quadraticCurveTo(x, y - h + 4, x - w * .72, y - h + 1); });
  panes(g, [x - w * .16, y - h * .2, w * .26, h * .58], warm(P));
}

// First Light: a giant old tree with a village in its boughs, a rope lift and a long swing.
add({ road: 'light', at: 78, par: .14, base: .93, w: 290, h: 192,
  paint(g, P) {
    const D = shade(P), bark = mix(P.deep, P.col, .25), W = warm(P);
    isle(g, P, 0, -34, 118, 40, 5);
    puffs(g, [-60, -134, 30, -6, -156, 34, 46, -142, 32, 88, -118, 24, -98, -116, 24], P.col, P.dim);
    fill(g, bark, () => { g.moveTo(-46, -38); g.quadraticCurveTo(-18, -46, -17, -84); g.quadraticCurveTo(-20, -104, -62, -122); g.lineTo(-56, -128); g.quadraticCurveTo(-18, -116, -6, -106); g.lineTo(-4, -140); g.lineTo(6, -140); g.lineTo(10, -106); g.quadraticCurveTo(26, -112, 60, -128); g.lineTo(66, -120); g.quadraticCurveTo(24, -102, 20, -80); g.quadraticCurveTo(20, -48, 50, -38); g.quadraticCurveTo(24, -42, 14, -34); g.quadraticCurveTo(0, -42, -12, -33); g.quadraticCurveTo(-26, -42, -46, -38); });
    fill(g, P.col, () => { g.moveTo(-40, -39); g.quadraticCurveTo(-15, -48, -14, -84); g.quadraticCurveTo(-14, -98, -30, -108); g.quadraticCurveTo(-8, -100, -5, -86); g.quadraticCurveTo(-6, -54, -18, -40); g.quadraticCurveTo(-28, -42, -40, -39); });
    puffs(g, [-122, -104, 17, -100, -118, 24, -66, -136, 28, -36, -128, 18], D, P.col, P.lit);
    puffs(g, [122, -100, 17, 98, -114, 24, 64, -134, 27, 36, -126, 17], D, P.col, P.lit);
    puffs(g, [-30, -152, 24, 2, -160, 28, 34, -152, 22, 4, -138, 20], D, P.col, P.lit);
    line(g, bark, 1.2, () => { g.moveTo(-62, -82); g.quadraticCurveTo(-34, -66, -8, -74); g.moveTo(8, -74); g.quadraticCurveTo(38, -70, 66, -88); g.moveTo(-62, -89); g.quadraticCurveTo(-34, -73, -8, -81); g.moveTo(8, -81); g.quadraticCurveTo(38, -77, 66, -95); for (let i = 1; i < 6; i++) { g.moveTo(-62 + i * 9, -82 + S(i / 6 * 3.1) * 9 + i); g.lineTo(-62 + i * 9, -89 + S(i / 6 * 3.1) * 9 + i); } });
    line(g, bark, 2, () => { g.moveTo(-72, -80); g.lineTo(-74, -112); g.moveTo(74, -86); g.lineTo(76, -112); });
    for (const [x, y, w, h] of [[-74, -80, 27, 17], [76, -86, 25, 16], [0, -72, 30, 19]]) { fill(g, bark, () => { g.moveTo(x - w * .7, y); g.lineTo(x + w * .7, y); g.quadraticCurveTo(x, y + 12, x - w * .7, y); }); halo(g, x - w * .16, y - h * .5, w, P.glow, .3); hut(g, P, x, y, w, h, bark); }
    panes(g, [0, -40, 11, 17], W); hut(g, P, -78, -42, 18, 12); hut(g, P, 74, -42, 20, 13); tree(g, P, 98, -38, .8); tree(g, P, -100, -38, .7);
    line(g, bark, .9, () => { g.moveTo(-74, -98); g.quadraticCurveTo(-36, -86, 0, -100); g.quadraticCurveTo(38, -86, 76, -102); }); dots(g, [-54, -93.5, 2, -36, -92, 2, -18, -94, 2, 18, -94, 2, 38, -93, 2, 57, -96, 2], W);
  },
  move(g, P, t) {
    const a = S(t * .9) * .28, x = -112 + S(a) * 48, y = -96 + Math.cos(a) * 48, l = -58 + S(t * .35) * 18;
    line(g, P.deep, 1, () => { g.moveTo(-114, -96); g.lineTo(x - 5, y); g.moveTo(-108, -96); g.lineTo(x + 5, y); g.moveTo(108, -98); g.lineTo(108, l - 9); g.lineTo(102, l); g.moveTo(108, l - 9); g.lineTo(114, l); });
    fill(g, P.deep, () => { g.rect(x - 7, y - 1, 14, 3); g.moveTo(101, l); g.lineTo(115, l); g.lineTo(113, l + 9); g.lineTo(103, l + 9); g.closePath(); g.moveTo(x + 3, y - 8); g.arc(x, y - 8, 3, 0, TAU); g.rect(x - 2, y - 6, 4, 6); });
  } });

// First Light: a snail as big as a hill, fast asleep on the clouds, with a cottage and its smoke on top of the shell.
add({ road: 'light', at: 184, par: .2, base: .9, w: 300, h: 190,
  paint(g, P) {
    const D = shade(P), W = warm(P), skin = mix(P.lit, P.col, .2), under = mix(P.col, P.mist, .15), X = -14, Y = -78, R = 62;
    line(g, skin, 5, () => { g.moveTo(112, -44); g.quadraticCurveTo(112, -66, 126, -74); g.moveTo(100, -46); g.quadraticCurveTo(94, -66, 104, -80); }); dots(g, [127, -75, 5, 105, -81, 5], P.col);
    soft(g, [[-146, -2], [-120, -14], [-70, -34], [20, -40], [66, -34], [84, -52], [112, -56], [134, -40], [136, -14], [120, 0], [0, 4]], skin);
    soft(g, [[-146, -2], [-90, -12], [0, -16], [80, -14], [118, -18], [136, -14], [122, 1], [0, 5]], under);
    disc(g, X, Y, R, D); disc(g, X - 5, Y - 4, R - 6, P.col);
    fill(g, P.lit, () => { g.arc(X - 4, Y - 4, R - 7, 2.7, 5.3); g.quadraticCurveTo(X - 26, Y - 30, X - 53, Y + 19); });
    // The whorl, wide at the lip and narrow in the middle, with a paler edge inside it.
    const whorl = (c, w, o) => { for (let i = 0; i < 30; i++) line(g, c, w * (1 - i / 38), () => { for (let j = 0; j < 3; j++) { const q = (i + j * .6) / 30, a = .75 - q * 11.6, r = (R - 9) * (1 - q * .93) - o; g[j ? 'lineTo' : 'moveTo'](X + 2 + Math.cos(a) * r, Y + 1 + S(a) * r); } }); };
    whorl(P.deep, 7, 0); whorl(mix(P.lit, P.mist, .4), 2.4, 4.6);
    line(g, P.deep, 2.2, () => { g.arc(108, -36, 7, .35, 2.8); g.moveTo(126, -21); g.quadraticCurveTo(122, -16, 114, -18); }); g.globalAlpha = .5; disc(g, 98, -24, 5, mix(P.col, P.mist, .1)); g.globalAlpha = 1;
    // On the shell: the cottage, a garden, and round windows cut into the whorl.
    halo(g, X + 2, Y - R - 10, 32, P.glow, .35); g.fillStyle = P.deep; g.fillRect(X + 13, Y - R - 36, 6, 18); hut(g, P, X + 2, Y - R + 4, 36, 21); g.fillStyle = P.deep; g.fillRect(X + 9, Y - R + 4 - 11, 7, 11);
    tree(g, P, X - 32, Y - R + 13, 1.05); tree(g, P, X + 38, Y - R + 17, .85); tree(g, P, X - 47, Y - R + 26, .7);
    panes(g, [X - 41, Y + 12, 9, 13, X + 45, Y + 6, 9, 13, X + 20, Y + 50, 10, 15], W); line(g, P.deep, 1.2, () => { g.moveTo(X + 27, Y + 50); g.quadraticCurveTo(X + 44, Y + 60, X + 50, Y + 76); });
    hill(g, -118, 0, 34, 10, P.mist); hill(g, 40, 2, 50, 11, P.mist);
  },
  move(g, P, t) {
    g.globalAlpha = .55; fill(g, P.mist, () => { for (let i = 0; i < 5; i++) { const u = (t * .09 + i / 5) % 1, x = 2 + S(u * 7 + i) * 4 + u * 20, y = -178 - u * 26, r = 2.4 + 5.5 * S(u * 3.1); g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } }); g.globalAlpha = 1;
    const s = S(t * 1.2) * 1.6; line(g, P.deep, .8, () => { g.moveTo(6, -148); g.quadraticCurveTo(16, -141, 23, -144); }); fill(g, pale(P), () => { for (let i = 0; i < 3; i++) { const x = 8 + i * 5; g.moveTo(x, -146 + i); g.lineTo(x + 3.6, -145.4 + i); g.lineTo(x + 3.6 + s, -139 + i); g.lineTo(x + s, -139.6 + i); g.closePath(); } });
  } });

// High Bough: great balloons moored at a harbour built on a cloud.
function balloon(g, P, x, y, r, a, b, c) {
  const env = k => { g.moveTo(x, y - r); g.bezierCurveTo(x + r * 1.3 * k, y - r, x + r * 1.28 * k, y + r * .3, x + r * .24 * k, y + r * 1.25); g.lineTo(x - r * .24 * k, y + r * 1.25); g.bezierCurveTo(x - r * 1.28 * k, y + r * .3, x - r * 1.3 * k, y - r, x, y - r); };
  line(g, P.deep, 1, () => { for (const q of [-1, 1]) { g.moveTo(x + q * r * .22, y + r * 1.2); g.lineTo(x + q * r * .16, y + r * 1.62); } });
  fill(g, a, () => env(1)); fill(g, b, () => env(.72)); fill(g, a, () => env(.4)); fill(g, b, () => env(.13));
  g.save(); g.beginPath(); env(1); g.clip(); g.globalAlpha = .5; fill(g, c, () => { g.arc(x + r * .1, y - r * .1, r * 1.8, 0, TAU); g.arc(x - r * .34, y - r * .2, r * 1.12, 0, TAU, true); }); g.globalAlpha = .55; disc(g, x - r * .42, y - r * .4, r * .2, pale(P)); g.restore();
  soft(g, [[x - r * .24, y + r * 1.56], [x + r * .24, y + r * 1.56], [x + r * .2, y + r * 1.95], [x - r * .2, y + r * 1.95]], P.deep);
}
add({ road: 'bough', at: 421, par: .17, base: .83, w: 326, h: 192,
  paint(g, P) {
    const W = warm(P), D = P.deep, c = mix(pale(P), P.lit, .2), m = mix(P.col, P.deep, .35);
    balloon(g, P, 40, -160, 17, P.lit, P.dim, P.col); balloon(g, P, -72, -166, 13, P.lit, P.dim, P.col);
    line(g, D, 1, () => { g.moveTo(-108, -28); g.quadraticCurveTo(-112, -34, -104, -42); g.moveTo(-14, -30); g.quadraticCurveTo(-32, -38, -22, -48); g.moveTo(112, -28); g.quadraticCurveTo(116, -40, 98, -52); });
    puffs(g, [-132, -12, 15, -108, -14, 21, -74, -17, 22, -38, -15, 22, 0, -17, 24, 40, -15, 22, 76, -17, 22, 110, -14, 21, 136, -12, 14], P.dim, mix(P.mist, P.dim, .25));
    balloon(g, P, -106, -100, 31, m, c, D); balloon(g, P, 96, -114, 35, P.col, c, D); balloon(g, P, -20, -126, 44, D, c, D);
    // The harbour: a long pier on posts, the harbour house with its lamp room, sacks and a bollard at each rope.
    line(g, D, 3, () => { for (const x of [-116, -92, -62, -34, -6, 22, 50, 78, 106, 124]) { g.moveTo(x, -26); g.lineTo(x, -4); } }); line(g, m, 5, () => { g.moveTo(-124, -26); g.quadraticCurveTo(0, -31, 132, -26); }); line(g, P.lit, 1.6, () => { g.moveTo(-124, -28); g.quadraticCurveTo(0, -33, 132, -28); });
    hut(g, P, 34, -29, 30, 22, m); halo(g, 56, -66, 24, P.glow, .5); g.fillStyle = P.lit; g.fillRect(50, -58, 12, 29); g.fillStyle = P.col; g.fillRect(57, -58, 5, 29); g.fillStyle = W; g.fillRect(51, -67, 10, 9); fill(g, m, () => { g.moveTo(47, -66); g.quadraticCurveTo(56, -84, 65, -66); }); panes(g, [55, -36, 5, 8, 55, -48, 4, 6], W);
    dots(g, [-80, -32, 5, -72, -32, 5, -76, -38, 5, 84, -32, 4.5, 91, -32, 4.5], m); dots(g, [-108, -31, 2.5, -14, -33, 2.5, 112, -31, 2.5], D);
    bank(g, P, 142, [-118, -6, 12, -98, -8, 14, -52, -7, 14, -34, -5, 11, 16, -6, 12, 34, -8, 15, 80, -6, 12, 100, -8, 14, 120, -5, 11]);
  },
  move(g, P, t) {
    const y = -64 + S(t * .4) * 8, x = -66 + S(t * .23) * 3, r = 9;
    fill(g, P.col, () => { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI, true); g.quadraticCurveTo(x - r, y + 7, x - 2.5, y + 11); g.lineTo(x - 2.5, y + 16); g.lineTo(x + 2.5, y + 16); g.lineTo(x + 2.5, y + 11); g.quadraticCurveTo(x + r, y + 7, x + r, y); });
  } });

// Crosswind: the kite-flyers' tower, with long-tailed kites pulling away from its top deck.
const KITES = [[26, -158, 34, -30, 1.25, 0], [26, -158, 96, -2, 1, 2], [18, -116, 48, 30, .8, 4]];
add({ road: 'wind', at: 448, par: .15, base: .88, w: 330, h: 192,
  paint(g, P) {
    const W = warm(P), D = P.deep, c = pale(P), X = -96;
    isle(g, P, X, -26, 92, 30, 8);
    const floor = (y, w, h, v) => { fill(g, P.lit, () => { g.moveTo(X - w, y); g.lineTo(X - v, y - h); g.lineTo(X + v, y - h); g.lineTo(X + w, y); }); fill(g, P.col, () => { g.moveTo(X + w * .2, y); g.lineTo(X + v * .2, y - h); g.lineTo(X + v, y - h); g.lineTo(X + w, y); }); };
    const eave = (y, w, h) => { fill(g, D, () => { g.moveTo(X - w, y - 3); g.quadraticCurveTo(X - w * .55, y - 3, X - w * .42, y - h); g.lineTo(X + w * .42, y - h); g.quadraticCurveTo(X + w * .55, y - 3, X + w, y - 3); g.quadraticCurveTo(X + w * .9, y + 4, X, y + 3); g.quadraticCurveTo(X - w * .9, y + 4, X - w, y - 3); }); fill(g, shade(P), () => { g.moveTo(X - w, y - 3); g.quadraticCurveTo(X - w * .55, y - 3, X - w * .42, y - h); g.lineTo(X - w * .1, y - h); g.quadraticCurveTo(X - w * .2, y, X - w * .3, y + 2); g.quadraticCurveTo(X - w * .85, y + 3, X - w, y - 3); }); };
    floor(-34, 34, 34, 29); floor(-74, 26, 28, 22); floor(-108, 20, 24, 17); eave(-66, 47, 13); eave(-100, 38, 12);
    fill(g, D, () => { g.moveTo(X - 28, -134); g.lineTo(X + 28, -134); g.quadraticCurveTo(X, -120, X - 28, -134); }); line(g, D, 2, () => { for (const x of [-25, -13, 13, 25]) { g.moveTo(X + x, -134); g.lineTo(X + x, -158); } g.moveTo(X - 26, -142); g.lineTo(X + 26, -142); });
    disc(g, X, -147, 10, P.col); disc(g, X, -147, 6, P.lit); line(g, D, 1.6, () => { for (let i = 0; i < 3; i++) { const a = i * 1.047 + .3; g.moveTo(X - Math.cos(a) * 10, -147 - S(a) * 10); g.lineTo(X + Math.cos(a) * 10, -147 + S(a) * 10); } });
    eave(-159, 36, 14); fill(g, D, () => { g.moveTo(X - 13, -172); g.quadraticCurveTo(X - 3, -176, X, -190); g.quadraticCurveTo(X + 3, -176, X + 13, -172); });
    panes(g, [X - 14, -46, 8, 13, X, -46, 8, 13, X + 14, -46, 8, 13, X - 9, -82, 7, 11, X + 6, -82, 7, 11, X, -114, 7, 10], W); panes(g, [X, -33, 13, 0], D);
    // Finished kites hung out along a line, and a low workshop where they are made.
    hut(g, P, X + 62, -31, 34, 17); hut(g, P, X - 60, -31, 24, 13); tree(g, P, X - 80, -28, .8);
    line(g, D, 1, () => { g.moveTo(X - 45, -68); g.quadraticCurveTo(X - 66, -52, X - 82, -46); g.moveTo(X + 45, -68); g.quadraticCurveTo(X + 58, -58, X + 72, -54); });
    [[-55, -60], [-66, -53], [55, -61]].forEach(([x, y], i) => soft(g, [[X + x - 5, y], [X + x, y - 1], [X + x + 5, y], [X + x, y + 14]], i % 2 ? P.col : c));
  },
  move(g, P, t) {
    const at = KITES.map(([a, b, x, dy, s, o]) => [a, b, x + S(t * .45 + o) * 6, -140 + dy + S(t * .7 + o) * 6, s, o]);
    line(g, P.col, .9, () => { for (const [a, b, x, y] of at) { g.moveTo(a - 96, b + 2); g.quadraticCurveTo((a - 96 + x) / 2, (b + y) / 2 + 12, x, y); } });
    line(g, pale(P), 2, () => { for (const [, , x, y, s, o] of at) { g.moveTo(x + 13 * s, y + 13 * s); for (let i = 1; i < 10; i++) g.lineTo(x + (13 + i * 6) * s, y + (13 + i * 3 + S(i * .85 - t * 1.6 + o) * 3.6) * s); } });
    // Nose up and to the left; the far half darker, the near half pale.
    for (const k of [0, 1]) fill(g, k ? pale(P) : P.deep, () => { for (const [, , x, y, s] of at) { g.moveTo(x - 13 * s, y - 13 * s); if (k) g.quadraticCurveTo(x + 4 * s, y - 15 * s, x + 11 * s, y - 11 * s); else g.quadraticCurveTo(x - 15 * s, y + 4 * s, x - 11 * s, y + 11 * s); g.quadraticCurveTo(x + (k ? 14 : 4) * s, y + (k ? 4 : 14) * s, x + 14 * s, y + 14 * s); g.closePath(); } });
  } });

// Crosswind: a tall ship under full sail on the cloud sea, stern windows lit.
add({ road: 'wind', at: 554, par: .14, base: .88, w: 310, h: 192,
  paint(g, P) {
    const W = warm(P), D = P.deep, c = mix(pale(P), P.lit, .3), m = shade(P), sailShade = mix(P.lit, P.col, .35);
    line(g, D, 3.4, () => { g.moveTo(-66, -40); g.lineTo(-68, -146); g.moveTo(4, -40); g.lineTo(2, -184); g.moveTo(66, -40); g.lineTo(64, -158); g.moveTo(106, -48); g.lineTo(150, -66); });
    line(g, m, .8, () => { g.moveTo(148, -65); g.lineTo(64, -156); g.lineTo(2, -182); g.lineTo(-68, -144); g.lineTo(-120, -66); });
    // A square sail, full of wind: narrow at the yard, wide and scooped at the foot.
    const sail = (x, y, w, h) => { const f = k => { g.moveTo(x - w * .8 * k, y); g.lineTo(x + w * .8 * k, y); g.quadraticCurveTo(x + w * 1.28 * k, y + h * .55, x + w * k, y + h); g.quadraticCurveTo(x, y + h * .74, x - w * k, y + h); g.quadraticCurveTo(x - w * .72 * k, y + h * .5, x - w * .8 * k, y); }; fill(g, sailShade, () => f(1)); g.save(); g.beginPath(); f(1); g.clip(); fill(g, c, () => g.ellipse(x - w * .35, y + h * .3, w * 1.02, h * .86, 0, 0, TAU)); g.restore(); line(g, D, 2.4, () => { g.moveTo(x - w * .92, y); g.lineTo(x + w * .92, y); }); };
    fill(g, sailShade, () => { g.moveTo(146, -66); g.quadraticCurveTo(100, -92, 76, -144); g.quadraticCurveTo(88, -92, 90, -60); g.quadraticCurveTo(118, -56, 146, -66); }); fill(g, c, () => { g.moveTo(118, -60); g.quadraticCurveTo(94, -86, 76, -136); g.quadraticCurveTo(86, -92, 88, -60); g.quadraticCurveTo(100, -57, 118, -60); });
    sail(-66, -140, 19, 34); sail(-66, -101, 25, 44); sail(66, -152, 19, 36); sail(66, -111, 25, 50); sail(3, -176, 19, 32); sail(3, -139, 27, 38); sail(3, -96, 33, 46);
    fill(g, m, () => { g.moveTo(-122, -72); g.lineTo(-74, -66); g.quadraticCurveTo(-68, -46, -50, -45); g.quadraticCurveTo(40, -40, 116, -54); g.quadraticCurveTo(108, -14, 78, 4); g.lineTo(-92, 4); g.quadraticCurveTo(-116, -20, -122, -72); });
    fill(g, P.col, () => { g.moveTo(-122, -72); g.lineTo(-74, -66); g.quadraticCurveTo(-68, -46, -50, -45); g.quadraticCurveTo(40, -40, 116, -54); g.quadraticCurveTo(112, -42, 106, -34); g.quadraticCurveTo(20, -20, -118, -40); });
    line(g, c, 2.6, () => { g.moveTo(-122, -73); g.lineTo(-74, -67); g.quadraticCurveTo(-68, -47, -50, -46); g.quadraticCurveTo(40, -41, 116, -55); }); line(g, P.lit, 2, () => { g.moveTo(-116, -39); g.quadraticCurveTo(20, -19, 107, -33); });
    halo(g, -98, -52, 30, P.glow, .45); panes(g, [-108, -46, 8, 13, -96, -45, 8, 13, -84, -44, 8, 13], W); dots(g, [-52, -33, 3, -30, -31, 3, -8, -30, 3, 14, -30, 3, 36, -31, 3, 58, -33, 3], W);
    line(g, D, 1.6, () => { g.moveTo(-119, -72); g.lineTo(-121, -84); }); panes(g, [-121, -83, 7, 10], W);
    bank(g, P, 136, [-112, -7, 13, -92, -11, 18, -70, -7, 13, -26, -6, 12, -8, -9, 15, 12, -6, 11, 56, -7, 13, 78, -12, 19, 100, -8, 14]);
  },
  move(g, P, t) {
    fill(g, P.deep, () => { for (const [x, y, l] of [[2, -184, 30], [-68, -146, 24], [64, -158, 24]]) { g.moveTo(x, y); for (let i = 1; i < 6; i++) g.lineTo(x + l * i / 5, y + 1 + i * .5 + S(i * 1.1 - t * 2) * i * .55); for (let i = 5; i >= 0; i--) g.lineTo(x + l * i / 5, y + 7 - i * .5 + S(i * 1.1 - t * 2) * i * .55); } });
    g.globalAlpha = .8; fill(g, P.mist, () => { for (let i = 0; i < 5; i++) { const u = (t * .12 + i / 5) % 1, x = 112 - u * 60, y = -4 - S(u * 3.1) * 11, r = 9 * S(u * 3.1); g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } }); g.globalAlpha = 1;
  } });

// The Long Glass: the glassblowers' lighthouse beside its bottle kiln, its soft beam turning slowly.
add({ road: 'glass', at: 24, par: .16, base: .93, w: 260, h: 192,
  paint(g, P) {
    const W = warm(P), D = P.deep, c = pale(P), m = shade(P), X = -36;
    isle(g, P, 0, -32, 112, 38, 12);
    const at = y => 25 - (y + 34) * -.105, ring = (a, b, col, side) => fill(g, col, () => { g.moveTo(X - at(a) * (side ? -.25 : 1), a); g.lineTo(X - at(b) * (side ? -.25 : 1), b); g.lineTo(X + at(b), b); g.lineTo(X + at(a), a); });
    for (let i = 0; i < 5; i++) { const a = -36 - i * 20, b = a - 20; ring(a, b, i % 2 ? c : P.col); ring(a, b, i % 2 ? P.lit : m, 1); }
    fill(g, D, () => { g.moveTo(X - 21, -140); g.lineTo(X + 21, -140); g.quadraticCurveTo(X + 16, -130, X, -130); g.quadraticCurveTo(X - 16, -130, X - 21, -140); }); line(g, D, 1.4, () => { g.moveTo(X - 20, -147); g.lineTo(X + 20, -147); for (let x = -20; x < 21; x += 8) { g.moveTo(X + x, -140); g.lineTo(X + x, -147); } });
    halo(g, X, -152, 47, P.glow, .55); g.fillStyle = W; g.fillRect(X - 11, -164, 22, 24); disc(g, X, -152, 6.5, '#fff6de'); line(g, D, 1.8, () => { for (const x of [-11, 0, 11]) { g.moveTo(X + x, -140); g.lineTo(X + x, -164); } });
    fill(g, D, () => { g.moveTo(X - 16, -163); g.quadraticCurveTo(X - 14, -181, X, -183); g.quadraticCurveTo(X + 14, -181, X + 16, -163); }); fill(g, P.col, () => { g.moveTo(X - 13, -165); g.quadraticCurveTo(X - 11, -178, X - 2, -181); g.quadraticCurveTo(X - 5, -172, X - 5, -165); }); disc(g, X, -186, 3.4, D);
    // The kiln, shaped like a bottle, with its fire in the doorway.
    const kiln = k => { g.moveTo(58 - 31 * k, -34); g.bezierCurveTo(58 - 35 * k, -74, 58 - 12 * k, -72, 58 - 9 * k, -104); g.lineTo(58 + 9 * k, -104); g.bezierCurveTo(58 + 12 * k, -72, 58 + 35 * k, -74, 58 + 31 * k, -34); };
    fill(g, m, () => kiln(1)); g.save(); g.beginPath(); kiln(1); g.clip(); g.fillStyle = P.col; g.fillRect(20, -110, 44, 80); fill(g, P.lit, () => { g.moveTo(26, -34); g.bezierCurveTo(22, -74, 48, -72, 49, -104); g.lineTo(55, -104); g.bezierCurveTo(54, -70, 38, -74, 40, -34); }); g.restore();
    line(g, D, 3.4, () => { g.moveTo(48, -104); g.lineTo(68, -104); }); line(g, D, 1.6, () => { g.moveTo(27, -56); g.quadraticCurveTo(58, -50, 89, -56); }); halo(g, 58, -42, 26, P.glow, .5); panes(g, [58, -35, 17, 19], W); panes(g, [48, -72, 5, 8, 67, -72, 5, 8], W);
    hut(g, P, 8, -36, 25, 15); hut(g, P, -82, -34, 22, 13); panes(g, [X - 6, -36, 11, 17, X - 5, -66, 6, 10, X - 3, -106, 5, 9], W);
    // Glass floats hung on a net line between the two.
    line(g, D, 1, () => { g.moveTo(X + 16, -128); g.quadraticCurveTo(12, -88, 48, -102); }); [[-8, -113, 5], [5, -101, 6.5], [20, -95, 5.5], [34, -94, 4.5]].forEach(([x, y, r]) => { disc(g, x, y + r, r, P.lit); disc(g, x - r * .25, y + r * .75, r * .5, c); });
  },
  move(g, P, t) {
    const X = -36, Y = -153, a = t * .32, k = Math.cos(a), up = S(a) * 7; g.fillStyle = mix(P.glow, '#fff6de', .7); g.globalAlpha = .08;
    for (const l of [200, 172, 144, 116, 88]) { g.beginPath(); for (const q of [-1, 1]) { const e = X + q * l * k, w = (5 + l * .13); g.moveTo(X, Y - 4); g.lineTo(e, Y - w + up * q); g.quadraticCurveTo(e + q * k * w * .7, Y + up * q, e, Y + w + up * q); g.lineTo(X, Y + 4); } g.fill(); } g.globalAlpha = .5;
    fill(g, P.mist, () => { for (let i = 0; i < 4; i++) { const u = (t * .08 + i / 4) % 1, x = 58 + u * 18 + S(u * 6 + i) * 3, y = -108 - u * 34, r = 2.5 + 5.5 * S(u * 3.1); g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } }); g.globalAlpha = 1;
  } });

// The Long Glass: a palace of glass domes with a whole garden growing inside, and a stream running off its island.
add({ road: 'glass', at: 412, par: .2, base: .93, w: 320, h: 186,
  paint(g, P) {
    const W = warm(P), D = P.deep, c = pale(P), m = shade(P), y0 = -52, glass = mix(P.lit, c, .35);
    isle(g, P, 0, -38, 146, 44, 21);
    const palm = (x, h, s) => { line(g, m, 3 * s, () => { g.moveTo(x, y0); g.quadraticCurveTo(x + 5 * s, y0 - h * .5, x, y0 - h); }); for (let i = 0; i < 7; i++) A.leaf(g, x, y0 - h, 25 * s - Math.abs(i - 3) * 2, 4.4 * s, -Math.PI + i * .524 + (i > 3 ? .22 : i < 3 ? -.22 : 0), i % 2 ? P.col : m); };
    const dome = (x, w, h, ribs, grow) => {
      const shape = k => { g.moveTo(x - w * k, y0); g.bezierCurveTo(x - w * 1.08 * k, y0 - h * .72, x - w * .56 * k, y0 - h, x, y0 - h); g.bezierCurveTo(x + w * .56 * k, y0 - h, x + w * 1.08 * k, y0 - h * .72, x + w * k, y0); };
      fill(g, glass, () => shape(1)); g.save(); g.beginPath(); shape(1); g.clip(); g.fillStyle = mix(glass, P.col, .3); g.fillRect(x + w * .3, y0 - h, w, h); halo(g, x, y0, w * .9, P.glow, .4); grow(); g.globalAlpha = .34; fill(g, '#fff6de', () => { g.ellipse(x - w * .2, y0 - h * .3, w * .72, h * .64, 0, 2.7, 4.6); g.ellipse(x - w * .02, y0 - h * .22, w * .7, h * .56, 0, 4.4, 2.9, true); }); g.restore();
      line(g, D, 1.5, () => { for (let i = 1; i < ribs; i++) { const k = i / ribs; g.moveTo(x - w * k, y0); g.bezierCurveTo(x - w * 1.08 * k, y0 - h * .72, x - w * .56 * k, y0 - h, x, y0 - h); g.bezierCurveTo(x + w * .56 * k, y0 - h, x + w * 1.08 * k, y0 - h * .72, x + w * k, y0); } for (const q of [.36, .7]) { const v = w * (q < .5 ? .93 : .74); g.moveTo(x - v, y0 - h * q); g.quadraticCurveTo(x, y0 - h * q - 7, x + v, y0 - h * q); } });
      line(g, D, 2.2, () => shape(1)); fill(g, D, () => { g.moveTo(x - w * .16, y0 - h + 2); g.quadraticCurveTo(x - w * .12, y0 - h - w * .1, x, y0 - h - w * .3); g.quadraticCurveTo(x + w * .12, y0 - h - w * .1, x + w * .16, y0 - h + 2); });
      g.fillStyle = P.lit; g.fillRect(x - w - 2, y0, w * 2 + 4, 13); g.fillStyle = P.col; g.fillRect(x + w * .3, y0, w * .7 + 2, 13); line(g, D, 2.4, () => { g.moveTo(x - w - 3, y0); g.lineTo(x + w + 3, y0); });
    };
    dome(-100, 36, 54, 3, () => { palm(-106, 26, .8); puffs(g, [-84, y0 - 6, 10, -122, y0 - 4, 9], m, P.col); });
    dome(100, 36, 54, 3, () => { puffs(g, [92, y0 - 26, 12, 104, y0 - 30, 11, 112, y0 - 22, 9], m, P.col); line(g, m, 3, () => { g.moveTo(102, y0); g.lineTo(102, y0 - 20); }); puffs(g, [78, y0 - 4, 9, 124, y0 - 4, 8], m, P.col); });
    dome(0, 66, 106, 4, () => { palm(-28, 50, 1.05); palm(22, 70, 1.25); puffs(g, [-52, y0 - 6, 14, -8, y0 - 6, 13, 46, y0 - 8, 16, 14, y0 - 2, 11], m, P.col, P.lit); });
    panes(g, [0, y0 + 14, 17, 24], D); panes(g, [0, y0 + 14, 12, 20, -46, y0 + 11, 7, 8, -32, y0 + 11, 7, 8, 32, y0 + 11, 7, 8, 46, y0 + 11, 7, 8, -112, y0 + 11, 6, 7, -88, y0 + 11, 6, 7, 88, y0 + 11, 6, 7, 112, y0 + 11, 6, 7], W);
    fill(g, c, () => { g.moveTo(56, -38); g.quadraticCurveTo(66, -36, 66, -28); g.lineTo(65, 4); g.lineTo(80, 4); g.lineTo(78, -30); g.quadraticCurveTo(76, -40, 62, -41); });
    tree(g, P, -136, -40, .8); tree(g, P, 138, -40, .7); tree(g, P, -64, -38, .55);
  },
  move(g, P, t) {
    line(g, P.lit, 1.6, () => { for (let i = 0; i < 6; i++) { const u = (t * .3 + i / 6) % 1; g.moveTo(68 + i % 3 * 4, -28 + u * 26); g.lineTo(68 + i % 3 * 4, -22 + u * 26); } });
    line(g, P.deep, 1.8, () => { for (let i = 0; i < 4; i++) { const a = t * .22 + i * .5, x = Math.cos(a) * 104, y = -146 + S(a) * 17 + i % 2 * 5, w = 5 + S(a) * 1.4, f = S(t * 2.2 + i * 1.7) * 2.2; g.moveTo(x - w, y - f); g.quadraticCurveTo(x - w * .4, y - 2.5, x, y); g.quadraticCurveTo(x + w * .4, y - 2.5, x + w, y - f); } });
  } });

// Last Light Tower itself: a round hall of arches, a tall shaft, and an observatory dome with its great glass looking out. s is its size, x, y the middle of its foot.
function observatory(g, P, x, y, s) {
  const W = warm(P), D = P.deep, c = pale(P), m = shade(P), R = (a, b, w, h, q) => { g.fillStyle = q; g.fillRect(a, b, w, h); }; g.save(); g.translate(x, y); g.scale(s, s);
  for (const q of [-1, 1]) { R(q * 46 - 9, -60, 18, 60, q < 0 ? P.col : m); R(q * 46 - 9, -60, 6, 60, q < 0 ? P.lit : P.col); fill(g, D, () => { g.moveTo(q * 46 - 13, -59); g.quadraticCurveTo(q * 46 - 9, -76, q * 46, -80); g.quadraticCurveTo(q * 46 + 9, -76, q * 46 + 13, -59); }); }
  R(-38, -38, 76, 38, P.col); R(-38, -38, 24, 38, P.lit); R(16, -38, 22, 38, m); fill(g, D, () => { g.moveTo(-43, -37); g.quadraticCurveTo(-24, -50, -20, -56); g.lineTo(20, -56); g.quadraticCurveTo(24, -50, 43, -37); });
  fill(g, P.col, () => { g.moveTo(-22, -52); g.quadraticCurveTo(-16, -90, -16, -128); g.lineTo(16, -128); g.quadraticCurveTo(16, -90, 22, -52); }); fill(g, P.lit, () => { g.moveTo(-22, -52); g.quadraticCurveTo(-16, -90, -16, -128); g.lineTo(-6, -128); g.quadraticCurveTo(-6, -90, -9, -52); }); fill(g, m, () => { g.moveTo(9, -52); g.quadraticCurveTo(6, -90, 6, -128); g.lineTo(16, -128); g.quadraticCurveTo(16, -90, 22, -52); });
  fill(g, D, () => { g.moveTo(-30, -136); g.lineTo(30, -136); g.quadraticCurveTo(22, -122, 0, -121); g.quadraticCurveTo(-22, -122, -30, -136); }); line(g, D, 1.4, () => { g.moveTo(-29, -143); g.lineTo(29, -143); for (let i = -4; i < 5; i++) { g.moveTo(i * 7.2, -136); g.lineTo(i * 7.2, -143); } });
  // The great glass, poking up out of the open dome.
  g.save(); g.translate(6, -152); g.rotate(-.62); R(0, -6, 38, 12, m); R(0, -6, 38, 4.5, P.lit); R(34, -8, 9, 16, D); g.restore();
  fill(g, P.col, () => { g.moveTo(-24, -140); g.arc(0, -146, 24, Math.PI, 0); g.lineTo(24, -140); }); fill(g, P.lit, () => { g.moveTo(-24, -140); g.arc(0, -146, 24, Math.PI, 4.45); g.quadraticCurveTo(-13, -160, -11, -140); }); fill(g, m, () => { g.moveTo(24, -140); g.arc(0, -146, 24, 0, -.75, true); g.quadraticCurveTo(14, -154, 13, -140); }); line(g, D, 2.4, () => { g.moveTo(-26, -140); g.lineTo(26, -140); });
  halo(g, -4, -174, 27, P.glow, .7); R(-8, -178, 9, 9, W); fill(g, D, () => { g.moveTo(-11, -177); g.quadraticCurveTo(-4, -183, -3.5, -190); g.quadraticCurveTo(-3, -183, 4, -177); }); R(-10, -170, 13, 3, D);
  panes(g, [-26, -4, 10, 22, -11, -4, 10, 22, 4, -4, 10, 22, 19, -4, 10, 22, -46, -38, 5, 11, 46, -38, 5, 11, -2, -68, 7, 13, 0, -96, 6, 11], W); g.restore();
}
// Last Light Tower, far off: small and hazy on its round hill, with a lamplit town climbing up to it.
add({ road: 'tower', at: 348, par: .14, base: .93, w: 250, h: 200,
  paint(g, P) {
    const Q = Object.assign({}, P, { col: mix(P.col, P.mist, .12), deep: mix(P.deep, P.mist, .16) }), m = shade(Q);
    hill(g, 34, 0, 92, 62, Q.dim); hill(g, 0, 0, 120, 78, Q.col); fill(g, m, () => { g.moveTo(12, -78); g.bezierCurveTo(56, -74, 90, -34, 120, 0); g.lineTo(30, 0); g.quadraticCurveTo(46, -44, 12, -78); });
    line(g, Q.lit, 4, () => { g.moveTo(-70, -4); g.bezierCurveTo(-10, -14, 70, -16, 62, -32); g.bezierCurveTo(52, -46, -46, -34, -44, -50); g.bezierCurveTo(-40, -62, 4, -56, 6, -76); });
    observatory(g, Q, 4, -74, .62);
    for (const [x, y, w] of [[-74, -30, 17], [-52, -16, 20], [-26, -28, 18], [-88, -10, 18], [2, -22, 19], [30, -34, 17], [54, -14, 20], [78, -18, 16], [-34, -56, 13], [42, -56, 14]]) hut(g, Q, x, y, w, w * .66);
    tree(g, Q, -62, -44, .7); tree(g, Q, 60, -44, .75); tree(g, Q, 20, -12, .7); tree(g, Q, -104, -6, .8); tree(g, Q, 98, -8, .8);
  },
  move(g, P, t) {
    halo(g, 1.5, -180, 26, P.glow, .4 + S(t * .8) * .2);
    line(g, P.deep, 1.6, () => { for (let i = 0; i < 3; i++) { const a = t * .2 + i * .6, x = 6 + Math.cos(a) * 66, y = -128 + S(a) * 14, f = S(t * 2 + i * 2) * 2; g.moveTo(x - 5, y - f); g.quadraticCurveTo(x - 2, y - 2.5, x, y); g.quadraticCurveTo(x + 2, y - 2.5, x + 5, y - f); } });
  } });

// Last Light Tower, near: the whole height of it, and the long bridge of arches where a little lamplit tram goes over.
const deck = x => -46 - 10 * S((x + 165) / 210 * 3.14);
add({ road: 'tower', at: 606, par: .17, base: .9, w: 330, h: 226,
  paint(g, far) {
    const P = Object.assign({}, far, { col: mix(far.col, far.mist, .16), deep: mix(far.deep, far.mist, .1), lit: mix(far.lit, far.mist, .1) });
    const D = P.deep, m = shade(P), W = warm(P);
    fill(g, P.col, () => { g.moveTo(-165, 0); for (let x = -165; x <= 60; x += 9) g.lineTo(x, deck(Math.min(45, x))); g.lineTo(60, 0); for (let i = 5; i >= 0; i--) { const a = -160 + i * 36, b = a + 27, y = deck(a + 13) + 23; g.lineTo(b, 0); g.lineTo(b, y); g.arc((a + b) / 2, y, 13.5, 0, Math.PI, true); g.lineTo(a, 0); } g.closePath(); });
    fill(g, m, () => { for (let i = 0; i < 6; i++) { const a = -160 + i * 36 + 27; g.rect(a + 4.5, deck(a) + 16, 4.5, 60); } }); line(g, P.lit, 3, () => { for (let x = -165; x <= 40; x += 9) g[x > -165 ? 'lineTo' : 'moveTo'](x, deck(x)); });
    line(g, D, 1.6, () => { for (let i = 0; i < 6; i++) { const x = -146 + i * 36; g.moveTo(x, deck(x)); g.lineTo(x, deck(x) - 13); } }); for (let i = 0; i < 6; i++) { const x = -146 + i * 36; halo(g, x, deck(x) - 14, 9, P.glow, .5); panes(g, [x, deck(x) - 11, 4, 6], W); }
    hill(g, 88, 4, 76, 44, P.col); fill(g, m, () => { g.moveTo(92, -40); g.bezierCurveTo(130, -40, 150, -14, 164, 4); g.lineTo(96, 4); g.quadraticCurveTo(116, -22, 92, -40); });
    observatory(g, P, 82, -26, .97); hut(g, P, 140, -12, 18, 12); tree(g, P, 154, -5, .8); tree(g, P, 28, -16, .8);
  },
  move(g, P, t) {
    halo(g, 78.5, -195, 38, P.glow, .4 + S(t * .8) * .2);
    const x = -60 + S(t * .16) * 72, y = deck(x) - 2; fill(g, P.deep, () => { for (const q of [-9, 9]) { g.moveTo(x + q - 8, y); g.lineTo(x + q - 8, y - 9); g.quadraticCurveTo(x + q, y - 14, x + q + 8, y - 9); g.lineTo(x + q + 8, y); g.closePath(); } }); fill(g, warm(P), () => { for (const q of [-13, -7, 5, 11]) g.rect(x + q, y - 8, 4, 4); });
  } });
})(window);
