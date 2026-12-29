// Pinchpaw, the coin thief, in the carved look. Type 'c'. Its sack is drawn as full as Pinch.full says (0 to 1), so set that just before drawing one.
(function (root) {
const C = root.Carved, S = root.Scene, { solid, hew, lump, egg, slab, part, set, hollow, mix, shine, INK } = C, { teeth, limb, LAYER } = root.Beasts, T = () => C.t;
const FUR = '#c98f5c', DARK = '#4a3540', CREAM = '#ffecc0', SACK = '#ffca62', Pinch = root.Pinch = { full: 0 }; let seen = -1;
const line = (w, c, ...L) => { const t = T(); t.strokeStyle = c; t.lineWidth = w; t.lineCap = t.lineJoin = 'round'; for (const [a, b, q] of L) { t.beginPath(); t.moveTo(...a); t.quadraticCurveTo(...(q || a), ...b); t.stroke(); } };
const coin = (x, y, r) => { shine(x, y, r * 1.8, '#ffd23f', '77'); solid(egg(x, y, r, r), '#ffc81e', 'metal', { ink: 2.4 }); T().strokeStyle = '#9a5c00'; T().lineWidth = r * .2; T().beginPath(); T().arc(x, y, r * .6, 0, C.TAU); T().stroke(); };
// a sack hanging from its tied neck at 0,0. Three are painted, limp to bulging, and each is stretched a little to meet the next.
const sack = (name, l, w, h, coins, more) => part(name, [-l - 2, -19, l + w + 4, h + 22], () => {
  for (const [x, y, r] of coins) coin(x, y, r);
  solid(hew([[-6, -7], [-1, -4.6], [6, -8], [4, 1], [-4, 1]], 1.6), mix(SACK, '#ffffff', .25), 'clay', { ink: 2.4 });
  solid(hew([[-3, 0], [4, 0], [w * .84, h * .26], [w, h * .66], [w * .72, h], [-l * .6, h], [-l, h * .66], [-l * .75, h * .26]], w * .4), SACK, 'clay', { ink: 2.8 });
  line(1.2, '#7a4a1c99', [[1, 3], [w * .1, h * .4], [-1, h * .2]], [[3, 3], [w * .62, h * .36], [w * .5, h * .14]]); more(w, h); solid(slab(-5, -2.4, 10, 4.6, 1.6), '#c23f2e', 'clay', { ink: 2 });
});
const patch = (x, y, s) => { solid(hew([[x - s, y - s * .8], [x + s, y - s], [x + s * .9, y + s], [x - s * .9, y + s * .8]], 1), '#b9783a', 'clay', { ink: 1.5 }); line(1, INK, [[x - s * 1.5, y], [x - s * .6, y]], [[x + s * .6, y], [x + s * 1.5, y]]); };
const rip = (x, y, r) => { hollow(egg(x, y, r * 1.3, r * 1.15)); coin(x + r * .1, y, r * .85); };
const BAGS = [sack('pinch-limp', 6, 8, 20, [[1, -9, 4]], () => {}), sack('pinch-half', 13, 13, 27, [[-3.6, -10, 4.2], [3.6, -10.5, 4.6]], (w, h) => patch(w * .4, h * .66, 3.2)), sack('pinch-fat', 20, 18, 32, [[-6, -8.6, 4.4], [7, -8.6, 4.8], [.6, -13, 5]], (w, h) => { rip(w * .46, h * .5, 5.2); patch(w * .2, h * .86, 2.6); })];
const TAIL = part('pinch-tail', [-32, -26, 40, 34], () => { [[-2, 0, 4.6], [-8.6, 1, 5.6], [-15, -1, 6.5], [-20.4, -5.8, 6.8], [-22.6, -12.6, 6], [-21.6, -18.8, 4.4]].forEach(([x, y, r], i) => solid(lump(x, y, r, r, 8, .05), i % 2 ? DARK : '#ecc79c', 'stone', { ink: 2.6, cracks: 0 })); });
const ARM = limb('pinch-arm', '#6b4a48', 12, '#fff0d0', 4);
const FORM = part('pinch-body', [-18, -14, 36, 38], () => { solid(hew([[-10, -9], [10, -9], [14, 8], [9, 20], [-9, 20], [-14, 8]], 6), FUR, 'stone', { cracks: 1 }); solid(hew([[-6, -3], [6, -3], [8, 9], [4, 17], [-4, 17], [-8, 9]], 5), CREAM, 'clay', { ink: 1.5 }); });
const HEAD = part('pinch-head', [-22, -36, 44, 38], nap => {
  for (const d of [-1, 1]) { solid(hew([[d * 3, -20], [d * 7, -32], [d * 14, -31], [d * 14, -17]], 4), FUR, 'stone', { cracks: 0 }); solid(hew([[d * 7, -21], [d * 8.6, -28], [d * 12, -27.6], [d * 11.8, -20]], 2), '#3a2a30', 'clay', { ink: 0 }); }
  const s = hew([[-8, -25], [8, -25], [14, -18], [18, -8], [9, -2], [0, 1], [-9, -2], [-18, -8], [-14, -18]], 4.5), t = T(); solid(s, CREAM, 'clay');
  t.save(); t.clip(s.p); solid(hew([[-13, -29], [13, -29], [10, -21.6], [3, -20], [0, -12], [-3, -20], [-10, -21.6]], 2), FUR, 'clay', { ink: 1.2 }); t.restore();
  solid(hew([[-3, -16], [-11, -18.6], [-17, -9.6], [-11, -7], [-4, -8.6], [0, -11], [4, -8.6], [11, -7], [17, -9.6], [11, -18.6], [3, -16]], 3), '#2e2430', 'clay', { ink: 1.2, edge: .7 });
  teeth(0, -2.2, 5.6, 4.6, 4); solid(hew([[-3, -8.8], [3, -8.8], [0, -5]], 1.2), '#3a2226', 'metal', { ink: 1.4 });
  if (nap === 'nap') return LAYER.nap(7.4, -13, 3.4, '#ffe2a0');
  for (const d of [-1, 1]) { const x = d * 7.4, e = hew([[x - d * 4.2, -11.4], [x - d * 3.4, -14.6], [x + d * 4.2, -16.4], [x + d * 3.8, -10.8], [x, -9.4]], 2); shine(x, -13, 6.4, '#ffe23d', '66'); t.fillStyle = '#ffe23d'; t.fill(e.p); t.fillStyle = '#fffbd0'; t.beginPath(); t.ellipse(x - 1, -13.6, 1.9, 1.5, 0, 0, C.TAU); t.fill(); t.fillStyle = '#2a0c14'; t.beginPath(); t.ellipse(x - d * .4, -12.8, 1, 2.9, 0, 0, C.TAU); t.fill(); }   // sly slits, with a small glow so the mask stays black
});
const REACH = [[-1, 9, -5, -.72, 0], [-1, 9, 14, .6, 2], [1, 9, 14, .6, 2]], was = S.critter;
S.critter = (c, k, s, aim, p) => {
  if (k !== 'c') return was(c, k, s, aim, p); C.scale(c);
  const f = Math.max(0, Math.min(1, +Pinch.full || 0)), n = f < .3 ? 0 : f < .7 ? 1 : 2, z = [1 + f * .9, .84 + (f - .3) * .7, .86 + (f - .7) * .6][n], b = Math.sin(s), arm = (d, x, y, a) => { c.save(); c.scale(d, 1); set(c, ARM, x, y, a); c.restore(); };
  if (p) {   // climbing: the sack swings behind as it creeps along, and one arm never lets go of it
    const M = root.Gait; M.on(c, p); set(c, TAIL, -6, 15, Math.sin(s * .25) * .16 - p.swing * 1.6); set(c, BAGS[n], 17, -11, p.swing * -1.8, 0, 0, z, z); M.off(c);
    for (const [d, x, y, a, o] of REACH) M.put(c, ARM, p, o ? 1 : 0, d, x, y, a);
    M.on(c, p); set(c, FORM); arm(1, 8, -4, -.75 - p.swing * .4); set(c, HEAD, -1.5, -1, p.swing * .7, 0, 0); return M.off(c);
  }
  set(c, TAIL, -6, 15, Math.sin(s * .5) * .2); set(c, BAGS[n], 17, -11 + b * .6, b * .07, 0, 0, z, z * (1 - b * .03));
  for (const [d, x, y, a, o] of REACH) { const p = Math.sin(s + o + (d > 0 ? 0 : Math.PI)); arm(d, x, y + p * 2.2, a + p * .16); }
  set(c, FORM); arm(1, 8, -4 + b * .6, -.75 + b * .06); set(c, HEAD, -1.5 + b * .4, -1 + b * .5, 0, 0, 0, 1, 1, aim === 'nap' ? 'nap' : '');
  if (C.painted !== seen) { BAGS.forEach(p => set(c, p, 0, 0, 0, 0, 0, 0, 0)); seen = C.painted; }   // something new was painted, so have every sack ready too: filling up never paints mid-fight
};
})(globalThis);
