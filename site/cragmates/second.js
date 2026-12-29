// The bosses' second forms, met on Heroic 2 and 3, in the carved look. Drawn as types B2, Y2, Z2 and W2. Loads after every other file that paints parts.
// Stonegaze's second form: pale marble split down the middle by a seam of gold. Each half has its own head, its own half of the crown and its own stare.
(function (root) {
const C = root.Carved, { solid, moss, rune, hew, lump, egg, part, set, look, hollow, shine, coil, drip, TAU } = C, { teeth, limb } = root.Beasts, T = () => C.t;
const PALE = '#ffeeae', SLATE = '#3d4a5a', GOLD = '#ffc93c', flip = (d, L) => L.map(([x, y]) => [d * x, y]);
const ARM = limb('2Barm', PALE, 17, '#ffc93c', 8.4);
const BODY = part('2Bbody', [-36, -24, 72, 66], () => {
  solid(hew([[-29, -14], [-14, -18], [0, -5], [14, -18], [29, -14], [31, 8], [24, 32], [0, 38], [-24, 32], [-31, 8]], 8), PALE, 'stone', { cracks: 4 });
  for (const d of [-1, 1]) { solid(hew(flip(d, [[3, 13], [20, 10], [20, 25], [4, 33]]), 5), SLATE, 'stone', { cracks: 1 }); rune('#ffe27a', 1.2, coil(d * 11.6, 20.5, 5.4, d > 0 ? 2 : 1.1, d)); }
  teeth(0, 4, 20, 9, 8); rune(GOLD, 1.8, [[0, -6], [2, -3], [-1, 0]], [[0, 10], [-2, 16], [2, 22], [-1, 28], [0, 37]]);
  moss(-24, -5, 15, 8); drip(-28, -2, 10); moss(24, 0, 13, 7);
});
// one head for each side, leaning away from the other
const HEAD = [-1, 1].map(d => part('2Bhead' + d, [d > 0 ? 0 : -46, -66, 46, 60], () => {
  solid(hew(flip(d, [[30, -30], [38, -31], [40, -40], [36, -49], [45, -42], [46, -29], [40, -19], [30, -18]]), 3), SLATE, 'stone', { cracks: 0 });
  solid(hew(flip(d, [[10, -34], [13, -41], [9, -46], [14, -51], [13, -63], [22, -48], [33, -56], [31, -34]]), 1.6), GOLD, 'metal', { ink: 2.8 }); look([[d * 21, -41.5, 2.6]], '#ff4f6e');
  solid(hew(flip(d, [[7, -30], [15, -38], [30, -37], [37, -27], [34, -13], [21, -7], [9, -12]]), 7), PALE, 'stone', { cracks: 2 });
}));
const EYE = [-1, 1].map(d => part('2Beye' + d, [d > 0 ? -9 : -53, -52, 62, 58], aim => {
  const x = d * 21, t = T(), y = -23;
  if (aim === 'nap') { for (const [c, w, o] of [['#ffffff90', 1.3, 1], [SLATE, 2.8, 0]]) { t.strokeStyle = c; t.lineWidth = w; t.lineCap = 'round'; t.beginPath(); t.arc(x, y - 3 + o, 8, .25, Math.PI - .25); t.stroke(); } return; }
  hollow(egg(x, y, 11.4, 11));   shine(x + d * 5, y, 21, aim ? '#ff3f6e' : '#ffe23d');   // small enough to leave the gap between the heads dark
  for (const [c, r, o] of aim ? [['#ff3f6e', 9.4, 0], ['#ff9db4', 6.4, 2]] : [['#ffe23d', 9.4, 0], ['#fffbd8', 5.8, 2.4]]) { t.fillStyle = c; t.beginPath(); t.arc(x + d * o, y, r, 0, TAU); t.fill(); }
  t.fillStyle = aim ? '#fff' : '#1a1418'; t.beginPath(); t.ellipse(x + d * 3.8, y, 2.5, 7.2, 0, 0, TAU); t.fill();
  solid(hew(flip(d, [[36, -36], [9, -28], [9, -33], [33, -41]]), 1.5), SLATE, 'stone', { ink: 2, cracks: 0 });
}));
const REACH = [[22, 4, -.2], [20, 26, .85]];
(root.Second = root.Second || {}).B = (c, s, aim, p) => {
  C.scale(c); const tag = aim === 'nap' ? 'nap' : aim ? 'aim' : '';
  const M = root.Gait; REACH.forEach(([x, y, a], i) => { for (const d of [-1, 1]) { if (p) { M.put(c, ARM, p, i, d, x, y, a); continue; } const q = Math.sin(s + i * 2 + (d > 0 ? 0 : Math.PI)); c.save(); c.scale(d, 1); set(c, ARM, x, y + q * 2.2, a + q * .16); c.restore(); } });
  if (p) M.on(c, p); set(c, BODY); [-1, 1].forEach((d, i) => { const a = p ? p.late * d * .04 : Math.sin(s * .5 + i * 2) * .035; set(c, HEAD[i], 0, 0, a, d * 18, -10); set(c, EYE[i], 0, 0, a, d * 18, -10, 1, 1, tag); }); if (p) M.off(c);
};
})(globalThis);
// Brumble's second form: twice the cold. Glacier white with a dark teal face, two tiers of ice for a mane and two more for a beard.
(function (root) {
const C = root.Carved, { solid, hew, part, set, egg, hollow, moss, shine } = C, { spike, teeth, limb, LAYER } = root.Beasts, T = () => C.t;
const PALE = '#e4f8fa', TEAL = '#0c5f70', ICE = '#12b4c4', SNOW = ['#4f9aa6', '#a9dfe2', '#e8fbfa', '#ffffff'];
// a shard of ice with one bright face, so that it reads as cut rather than flat
const shard = (x, y, len, w, a, col) => { spike(x, y, len, w, a, col); const t = T(), q = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v]; t.fillStyle = '#ffffff66'; t.beginPath(); t.moveTo(...q(0, -w * .7)); t.lineTo(...q(len * .9, 0)); t.lineTo(...q(0, 0)); t.fill(); };
const both = f => { f(-1); f(1); }, out = (d, a) => d > 0 ? a : Math.PI - a;
const snowy = (pts, r, cracks) => { const s = hew(pts, r), t = T(); solid(s, PALE, 'stone', { cracks }); t.save(); t.clip(s.p); t.fillStyle = '#e2fdff66'; t.fillRect(...s.b); t.restore(); };   // keeps the white cold and clean
const BACK = part('2Yback', [-46, -64, 92, 80], () => { shard(0, -20, 26, 8, -1.571, ICE); both(d => { for (const [x, y, l, w, a] of [[24, -13, 27, 10, -.5], [18, -20, 33, 9, -1.02], [9, -22, 41, 9.5, -1.36]]) shard(d * x, y, l, w, out(d, a), ICE); }); });
const FRONT = part('2Yfront', [-46, -50, 92, 60], () => { both(d => { for (const [x, y, l, w, a] of [[25, -11, 18, 8, -.3], [18, -17, 22, 8.5, -.84], [8, -20, 21, 7.5, -1.25]]) shard(d * x, y, l, w, out(d, a), '#f4fffe'); }); });
const FORM = part('2Yform', [-38, -30, 76, 68], () => {
  snowy([[-31, -20], [0, -27], [31, -20], [37, -4], [27, 22], [11, 34], [-11, 34], [-27, 22], [-37, -4]], 8, 2);
  both(d => { for (const [x, y] of [[30, 7]]) solid(hew([[d * (x - 7), y - 5], [d * (x + 3), y - 4], [d * (x - 3), y + 9]], 1), '#a6e6ea', 'clay', { ink: 1.4 }); });
  solid(hew([[-24, -15], [0, -23], [24, -15], [21, 6], [10, 13], [-10, 13], [-21, 6]], 7), TEAL, 'stone', { cracks: 0 });
  both(d => moss(d * 23, -16, 17, 9, { c: SNOW })); moss(0, -21, 14, 6, { c: SNOW });
});
const beard = (name, y, list, col) => part(name, [-24, y - 6, 48, 40], () => { for (const [x, l, w] of list) both(d => { if (x || d > 0) shard(d * x, y, l, w, 1.571 - d * x * .012, col); }); });
const LOW = beard('2Ylow', 13, [[13.4, 21, 6.8], [0, 29, 8]], '#0c93aa'), HIGH = beard('2Yhigh', 9, [[19, 11, 5], [6.6, 14, 6.4]], '#f4fffe');
const FACE = part('2Yface', [-27, -30, 54, 46], m => {
  const t = T(), aim = m === 'aim'; if (aim) shine(0, 5, 20, '#8ffcff'); teeth(0, 4, 15, 9, 6);
  if (m === 'nap') return LAYER.nap(10, -9, 5.4, '#d8fbff');
  both(d => { const x = d * 10, dot = (c, u, v, a, b) => { t.fillStyle = c; t.beginPath(); t.ellipse(x + u, -9 + v, a, b, 0, 0, C.TAU); t.fill(); }; hollow(egg(x, -9, 7.4, 7.2)); shine(x, -9, aim ? 15 : 9, aim ? '#ff3f6e' : '#ffe23d', '99'); dot(aim ? '#ff4f78' : '#ffe23d', 0, 0, 6.2, 6.2); dot('#ffffff', -.8, -1, 3.4, 3.6); dot('#2a0c14', -d * .9, -.6, 1.6, 4.4);
    solid(hew([[d * 21, -21], [d * 4, -13], [d * 4, -18], [d * 19, -27]], 1), '#f4fffe', 'stone', { ink: 1.8, cracks: 0 }); });
});
const PAW = limb('2Ypaw', TEAL, 19, '#f4fffe', 9);
(root.Second = root.Second || {}).Y = (c, s, aim, p) => {
  C.scale(c); const M = root.Gait, b = p ? p.late : Math.sin(s), k = 1 + b * .02;
  if (p) M.on(c, p); set(c, BACK, 0, 0, 0, 0, 0, k, k); if (p) M.off(c);
  [[27, 4, -.25], [21, 25, .85]].forEach(([x, y, a], i) => both(d => { if (p) return M.put(c, PAW, p, i, d, x, y, a); const q = Math.sin(s + i * 2 + (d > 0 ? 0 : Math.PI)); c.save(); c.scale(d, 1); set(c, PAW, x, y + q * 2.2, a + q * .16); c.restore(); }));
  if (p) M.on(c, p); set(c, FRONT, 0, 0, 0, 0, 0, 2 - k, 2 - k); set(c, FORM); set(c, LOW, 0, 0, b * .05, 0, 10); set(c, HIGH, 0, 0, b * -.04, 0, 8);
  set(c, FACE, 0, 0, 0, 0, 0, 1, 1, aim === 'nap' ? 'nap' : aim ? 'aim' : ''); if (p) M.off(c);
};
})(globalThis);
// Grumblepot's second form: the lid is bolted down, the pot has become a boiler, and it is about to go off.
(function (root) {
const C = root.Carved, { solid, hew, egg, slab, part, set, shine, hollow, INK, TAU } = C, { spike, teeth, glare, limb, LAYER } = root.Beasts, T = () => C.t;
const IRON = '#66707f', DEEP = '#2c313c', BRASS = '#ffc23a', FIRE = '#ff8a2a';
const line = (w, c, ...L) => { const t = T(); t.strokeStyle = c; t.lineWidth = w; t.lineCap = t.lineJoin = 'round'; for (const p of L) { t.beginPath(); p.forEach((q, i) => i ? t.lineTo(...q) : t.moveTo(...q)); t.stroke(); } };
const brass = s => { solid(s, '#ffcb45', 'clay', { edge: .6 }); const [x, y, w, h] = s.b, t = T(), G = t.createLinearGradient(x, 0, x + w, 0); for (const [k, c] of [[0, '#a85c0044'], [.2, '#fff6c000'], [.3, '#fff6c0dd'], [.42, '#fff6c000'], [.72, '#8a4a0000'], [1, '#a85c0088']]) G.addColorStop(k, c); t.save(); t.clip(s.p); t.fillStyle = '#ffc93c88'; t.fillRect(x, y, w, h * .62); t.fillStyle = '#ffb52e55'; t.fillRect(x, y, w, h); t.fillStyle = G; t.fillRect(x, y, w, h); t.restore(); };
const rivets = (y, ...X) => { for (const x of X) { T().fillStyle = '#6b3a08'; T().beginPath(); T().arc(x, y, 1.7, 0, TAU); T().fill(); T().fillStyle = '#fff3c4'; T().beginPath(); T().arc(x - .4, y - .5, .9, 0, TAU); T().fill(); } };
const pipe = p => { line(10.4, INK, p); line(7.2, '#b8700f', p); line(4.6, BRASS, p.map(([x, y]) => [x - .8, y - .6])); line(1.3, '#fff3c4', p.map(([x, y]) => [x - 1.7, y - 1.4])); };
const ARM = limb('2Zarm', '#8a93a0', 18, BRASS, 8);
// flames under the vents, hung from 0,0 so that they can stretch
const tongue = (x, y, l, w) => { for (const [c, k, q] of [['#8a1f08', 1, 1.6], ['#ff6a14', 1, 0], ['#ffb52e', .74, -1], ['#fff6b8', .46, -2]]) { const t = T(), W = w + q, L = l * k + q; t.fillStyle = c; t.beginPath(); t.moveTo(x - W, y); t.quadraticCurveTo(x - W, y + L * .45, x, y + L); t.quadraticCurveTo(x + W, y + L * .45, x + W, y); t.fill(); } };
const FLAME = part('2Zflame', [-40, -24, 80, 46], () => { shine(0, 4, 20, FIRE, 'cc'); for (const d of [-1, 1]) { tongue(d * 31, -17, 15, 4.6); tongue(d * 13, -3, 13, 5.6); } tongue(0, -3, 19, 7); });
const PUFF = part('2Zpuff', [-10, -10, 20, 20], () => { const t = T(); for (const [c, q] of [[INK, 1.5], ['#e9dcd2', 0], ['#fffaf0', -1.3]]) for (const [x, y, r] of [[-3.6, 1.4, 4.2], [3, 1.8, 4.6], [0, -2.8, 4.6]]) { t.fillStyle = c; t.beginPath(); t.arc(x + q * .3, y + q * .4, r + q, 0, TAU); t.fill(); } });
const FORM = part('2Zbody', [-38, -48, 76, 82], () => {
  for (const d of [-1, 1]) { pipe([[d * 16, -30], [d * 27, -30], [d * 31, -26], [d * 31, 5]]); brass(hew([[d * 31 - 4, 3], [d * 31 + 4, 3], [d * 31 + 6.4, 14], [d * 31 - 6.4, 14]], 1.5)); }
  brass(hew([[-15, 18], [15, 18], [23, 30], [-23, 30]], 2));
  for (const x of [-12, 0, 12]) { hollow(hew([[x * .9 - 3.6, 23], [x * .9 + 3.6, 23], [x * 1.1 + 4.4, 28.4], [x * 1.1 - 4.4, 28.4]], 1.2)); T().fillStyle = '#ffdf70'; T().fillRect(x * 1.05 - 2.6, 24.6, 5.2, 2.8); shine(x * 1.05, 26, 6.5, '#ff9a2e', 'dd'); }
  solid(hew([[-12, -45], [12, -45], [22, -34], [24, -4], [22, 21], [-22, 21], [-24, -4], [-22, -34]], 9), IRON, 'stone', { cracks: 2 });
  shine(0, 9, 20, FIRE, '88');
  brass(hew([[-23, -32.5], [23, -32.5], [24, -26], [-24, -26]], 1.6)); brass(hew([[-24, 14.4], [24, 14.4], [23, 21], [-23, 21]], 1.6));
  for (const y of [-29.2, 17.7]) rivets(y, -18, -9, 0, 9, 18);
  hollow(hew([[-16, -1], [16, -1], [13, 11.6], [-13, 11.6]], 4)); shine(0, 11, 13, FIRE, 'ff');
  for (const [x, l] of [[-8, 8], [0, 11], [8, 8]]) { spike(x, 11, l, 4.6, -1.571, '#ff7a2e'); spike(x, 11, l * .6, 2.6, -1.571, '#ffe27a'); }
  for (const x of [-9.6, -3.2, 3.2, 9.6]) { line(3.8, INK, [[x, -.4], [x * .92, 11]]); line(1.8, '#d5dae2', [[x, -.4], [x * .92, 11]]); }
});
const VALVE = part('2Zvalve', [-18, -64, 36, 26], () => {
  brass(hew([[-17, -40], [-12, -48], [12, -48], [17, -40]], 3));
  solid(slab(-4.6, -56, 9.2, 9, 1), DEEP, 'metal', { edge: 1 });
  solid(slab(-10, -61, 20, 6.4, 2.6), '#ff4a2e', 'clay', { edge: .9 });
});
const EYES = part('2Zeyes', [-26, -30, 52, 32], m => { if (m === 'nap') return LAYER.nap(10.4, -13, 5.4, '#ffe2a0'); glare(10.4, -12, 5.8, m ? '#ff3f6e' : '#ffbe2e', { brow: DEEP }); });
const REACH = [[29, -10, -.62, 0], [21, 20, .6, 2]];
(root.Second = root.Second || {}).Z = (c, s, aim, p) => {
  C.scale(c); const M = root.Gait, nap = aim === 'nap', b = Math.abs(Math.sin(s * .7)); if (p) M.on(c, p);
  if (!nap) set(c, FLAME, 0, 30, 0, 0, -17, 1, aim ? 1.06 + Math.sin(s * 3) * .06 : .9 + Math.sin(s * 2.3) * .08);
  if (!nap) for (const d of [-1, 1]) { const k = ((s * .16 + (d > 0 ? .5 : 0)) % 1 + 1) % 1, z = Math.sin(k * Math.PI) * .95; set(c, PUFF, d * (11 + k * 13), -49 - k * 8, 0, 0, 0, z, z); }   // steam escaping from under the valve
  if (p) M.off(c); for (const d of [-1, 1]) for (const [x, y, a, o] of REACH) { if (p) { M.put(c, ARM, p, o ? 1 : 0, d, x, y, a); continue; } c.save(); c.scale(d, 1); const q = Math.sin(s + o + (d > 0 ? 0 : Math.PI)); set(c, ARM, x, y + q * 2.4, a + q * .16); c.restore(); }
  if (p) M.on(c, p); set(c, FORM); set(c, VALVE, 0, -b * 4 * (nap ? .3 : 1), Math.sin(s * .7) * .05, 0, -41); set(c, EYES, 0, 0, 0, 0, 0, 1, 1, nap ? 'nap' : aim ? 'aim' : ''); if (p) M.off(c);
};
})(globalThis);
// Loomlegs, second form: a masked acrobat, slim, long-limbed and striped, with a scarf streaming behind.
(function (root) {
const C = root.Carved, { solid, hew, lump, egg, part, set, shine, INK, TAU } = C, { teeth, LAYER } = root.Beasts, T = () => C.t;
const GOLD = '#ffc21f', PALE = '#ffe27a', PLUM = '#5b2a86', PINK = '#ff4f94';
const line = (w, c, pts) => { const t = T(); t.strokeStyle = c; t.lineWidth = w; t.lineCap = t.lineJoin = 'round'; t.beginPath(); pts.forEach((p, i) => i ? t.lineTo(...p) : t.moveTo(...p)); t.stroke(); };
// wool wound round and round, clipped to its shape
const wool = (s, x, y, rx, ry, col) => { const t = T(); solid(s, col, 'leaf', { edge: 1.8 }); t.save(); t.clip(s.p); shine(x + rx * .2, y + ry * .25, rx * 1.5, '#ffd22e', 'ff'); for (let i = 0; i < 22; i++) { const a = i * .9, q = i % 3; t.strokeStyle = i % 2 ? '#ffffff77' : '#d0700048'; t.lineWidth = 1.2; t.beginPath(); t.ellipse(x + Math.cos(a) * rx * .3, y + Math.sin(a) * ry * .3, rx * (.5 + q * .16), ry * (.25 + q * .12), a, 0, Math.PI); t.stroke(); } t.restore(); };
// a long stocking leg, drawn for the right side with its hip at 0,0: bent at the knee, striped all the way, with a pink slipper
const leg = (name, bx, knee, foot, toe) => part(name, bx, () => {
  const at = u => u < .5 ? [knee[0] * u * 2, knee[1] * u * 2] : [knee[0] + (foot[0] - knee[0]) * (u * 2 - 1), knee[1] + (foot[1] - knee[1]) * (u * 2 - 1)], n = 7;
  line(11, INK, [[0, 0], knee, foot]);
  for (let i = 0; i < n; i++) { const a = at(i / n), b = at((i + 1) / n), d = Math.hypot(b[0] - a[0], b[1] - a[1]), w = 4 - i * .12, u = -(b[1] - a[1]) / d * w, v = (b[0] - a[0]) / d * w; solid(hew([[a[0] + u, a[1] + v], [b[0] + u, b[1] + v], [b[0] - u, b[1] - v], [a[0] - u, a[1] - v]], .4), i % 2 ? PLUM : '#fff0b8', 'leaf', { ink: 0, edge: 1 }); }
  solid(egg(...knee, 4.4, 4.4), GOLD, 'leaf', { ink: 1.6 }); solid(egg(foot[0] + Math.cos(toe) * 2, foot[1] + Math.sin(toe) * 2, 6, 4.2, toe), PINK, 'clay', { ink: 2.4 });
});
const UP = leg('2Wup', [-8, -54, 48, 62], [27, -12], [31, -44], -1.2), MID = leg('2Wmid', [-8, -20, 56, 38], [22, -11], [38, 4], .6), LOW = leg('2Wlow', [-8, -8, 38, 54], [16, 7], [14, 33], 1.4);
const tail = (name, l, w, col) => part(name, [-6, -w - 6, l + 12, w * 2 + 14], () => { const s = hew([[-2, -3], [l * .35, -w], [l * .7, -w * .3], [l, -w * .9], [l * .93, w * .1], [l, w], [l * .68, w * .9], [l * .33, w * .4], [-2, 3]], 6); solid(s, col, 'leaf', { ink: 2.6, edge: 1.6 }); const t = T(); t.save(); t.clip(s.p); shine(l * .62, 1, l * .6, col, 'dd'); for (const x of [.76, .88]) line(2.4, '#fff0c0', [[l * x, -w * 1.2], [l * x - 1, w * 1.2]]); t.restore(); });
const LONG = tail('2Wlong', 45, 9, PINK), SHORT = tail('2Wshort', 34, 7, '#d92f78');
const BODY = part('2Wbody', [-18, -14, 36, 56], () => {
  const s = hew([[-6, -10], [6, -10], [6, 1], [12, 12], [14, 24], [8, 35], [0, 38], [-8, 35], [-14, 24], [-12, 12], [-6, 1]], 6); wool(s, 0, 21, 14, 17, GOLD);
});
const HEAD = part('2Whead', [-24, -66, 48, 72], () => {
  for (const d of [-1, 1]) { const L = [[d * 6, -27], [d * 9, -42], [d * 17, -54]]; line(5, INK, L); line(2.4, PALE, L); solid(egg(d * 17.6, -56, 4, 4), PINK, 'metal', { ink: 2 }); }
  wool(lump(0, -15, 19, 15, 14, .03), 0, -15, 19, 15, GOLD);
  solid(hew([[0, -22], [-9, -27], [-21, -23], [-19, -12], [-8, -7], [0, -11], [8, -7], [19, -12], [21, -23], [9, -27]], 4), PLUM, 'clay', { ink: 1.8, edge: 1.2 });
  teeth(0, -4.4, 7, 4.8, 4); solid(hew([[-12, 0], [0, 3], [12, 0], [11, 6], [0, 9], [-11, 6]], 2.4), PINK, 'leaf', { ink: 2.4 });
});
const EYES = part('2Weyes', [-24, -32, 48, 32], m => {
  if (m === 'nap') return LAYER.nap(9.6, -17, 5.4, '#ffe27a');
  for (const d of [-1, 1]) { const x = d * 9.6, t = T(); shine(x, -17, m ? 14 : 9.5, m ? '#ff3f6e' : '#ffe23d', '99'); solid(egg(x, -17, 7.4, 7.4), m ? '#ff4f7a' : '#fff07a', 'clay', { ink: 2.2, edge: .9 }); shine(x + 1, -16, 6.4, m ? '#ff5f86' : '#fff27a', 'ee'); t.strokeStyle = m ? '#8a0c34' : '#a86a00'; t.lineWidth = 1.1; t.beginPath(); t.arc(x, -17, 4.8, 0, TAU); t.stroke(); t.fillStyle = INK; for (const [u, v] of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) { t.beginPath(); t.arc(x + u, -17 + v, 1.1, 0, TAU); t.fill(); } }
});
const REACH = [[LOW, 5, 9, 0, 0, 14, 33], [MID, 5, 6, .42, 2, 38, 4], [MID, 6, 0, -.2, 4, 38, 4], [UP, 6, -3, 0, 6, 31, -44]];   // the last two are where its foot is
(root.Second = root.Second || {}).W = (c, s, aim, p) => {
  C.scale(c); const M = root.Gait, b = p ? p.late : Math.sin(s), f = Math.sin(s * .8 + 1);
  for (const [leg, x, y, a, o, fx, fy] of REACH) for (const d of [-1, 1]) { if (p) { M.put(c, leg, p, 3 - o / 2, d, x, y, a, fx, fy); continue; } const q = Math.sin(s + o + (d > 0 ? 0 : Math.PI)); c.save(); c.scale(d, 1); set(c, leg, x, y + q * 1.6, a + q * .09); c.restore(); }
  if (p) M.on(c, p); set(c, SHORT, 6, 4, .78 + f * .12); set(c, LONG, 6, 3, .3 - f * .12);
  set(c, BODY, 0, 0, b * .1, 0, -6); set(c, HEAD, 0, 0, b * -.04, 0, 0); set(c, EYES, 0, 0, b * -.04, 0, 0, 1, 1, aim === 'nap' ? 'nap' : aim ? 'aim' : ''); if (p) M.off(c);
};
})(globalThis);
(root => { const S = root.Scene, was = S.critter; S.critter = (c, k, s, aim, p) => { const own = k[1] === '2' && root.Second[k[0]]; return own ? own(c, s, aim, p) : was(c, k, s, aim, p); }; })(globalThis);
