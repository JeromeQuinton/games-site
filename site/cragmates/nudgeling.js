// The Nudgeling, who shoves bare stones along and finds it hilarious, in the carved look. Type 'q'. Set Nudge just before drawing one: pose is 'climb', 'push', 'laugh' or 'fright', dir is 1 for right and -1 for left, and u (0 to 1) is how hard it is pushing.
(function (root) {
const C = root.Carved, S = root.Scene, { solid, hew, egg, part, set, hollow, mix, shine, INK, TAU } = C, { LAYER } = root.Beasts, T = () => C.t;
const HIDE = '#16bdb0', MITT = '#ffc21f', DEEP = '#0c4350', CREAM = '#c9f5dc', Nudge = root.Nudge = { pose: 'climb', dir: 1, u: 0 }; let seen = -1;
const line = (w, c, ...L) => { const t = T(); t.strokeStyle = c; t.lineWidth = w; t.lineCap = t.lineJoin = 'round'; for (const [a, q, b] of L) { t.beginPath(); t.moveTo(...a); t.quadraticCurveTo(...q, ...b); t.stroke(); } };
const dot = (x, y, a, b, c) => { const t = T(); t.fillStyle = c; t.beginPath(); t.ellipse(x, y, a, b, 0, 0, TAU); t.fill(); };
const eye = (x, y, r, px = 0, py = 0, p = .42) => { shine(x, y, r * 2.1, '#fff2a0', '88'); dot(x, y, r + 1.1, r * 1.1 + 1.1, INK); dot(x, y, r, r * 1.1, '#fffbe2'); dot(x + px, y + py, r * p, r * p * 1.25, '#2a0c14'); dot(x + px - r * .16, y + py - r * .24, r * .15, r * .15, '#ffffff'); };
const brow = (...p) => solid(hew(p, 1.2), DEEP, 'clay', { ink: 1.6, edge: .7 });
// a mouth with a pink tongue and two square teeth, a gap between them
const mouth = (pts, r, tongue, teeth) => { const s = hew(pts, r), t = T(); hollow(s); t.save(); t.clip(s.p); if (tongue) dot(...tongue, '#ff6f7d'); t.fillStyle = '#fffaf0'; for (const [x, y, w, h] of teeth) { t.beginPath(); t.roundRect(x, y, w, h, .8); t.fill(); } t.restore(); };
const FACE = {
  '': () => { eye(-5.4, -10, 4, .5, .8); solid(hew([[-10.4, -11], [-10, -15], [-1, -15], [-.6, -11.4]], 1.6), mix(HIDE, '#ffffff', .12), 'clay', { ink: 1.4, edge: .6 }); eye(5.8, -11, 4.9, .3, .6); brow([-10.8, -15.6], [-1, -13.8], [-1.2, -16.4], [-9.8, -18.2]); brow([1.6, -19.6], [6, -22.6], [11.6, -19.6], [11, -22.4], [6, -25.4], [1.4, -22.2]); mouth([[-8, -2.6], [2, -1.4], [11.4, -6], [9, 2], [2, 5], [-4, 3]], 2.4, [3, 5, 4.6, 2.6], [[-3, -3, 3.4, 4.8], [2.8, -3, 3.8, 5.2]]); },
  push: () => { eye(7.6, -10, 4.8, 2, .2); line(2.6, INK, [[-6.4, -13], [-3, -11.6], [-.6, -9.8]], [[-.6, -9.8], [-3, -9], [-6.4, -7.4]]); brow([-9, -14.6], [.4, -12.6], [1, -15.4], [-8, -17.6]); brow([3, -15.6], [13, -19], [12.4, -21.6], [2.6, -18.6]); mouth([[-2, -3], [12.6, -4], [12, 2.4], [-1, 2.4]], 2, 0, [[1, -4, 4, 7], [7, -4, 4.2, 7]]); solid(hew([[5, .4], [11, .2], [12, 7], [8.6, 9.6], [5.4, 7]], 2.6), '#ff6f7d', 'clay', { ink: 1.8 }); line(.9, '#b0304a', [[8, 1.6], [8.3, 4], [8.6, 6.4]]); },
  laugh: () => { for (const d of [-1, 1]) line(2.8, INK, [[d * 6 - 4, -9.4], [d * 6, -15.6], [d * 6 + 4, -9.4]]); brow([-10, -17], [-2.6, -18.6], [-3, -21], [-9.6, -19.8]); brow([2.6, -18.6], [10, -17], [9.6, -19.8], [3, -21]); mouth([[-10.6, -6], [10.6, -6], [8.6, 4], [0, 9], [-8.6, 4]], 3.4, [0, 7, 6, 4.4], [[-5.2, -7, 4, 5.4], [1.4, -7, 4.2, 5.4]]); for (const d of [-1, 1]) solid(egg(d * 12.4, -8, 1.7, 2.4, d * -.5), '#8fe6ff', 'clay', { ink: 1.2, edge: .5 }); },
  fright: () => { eye(-6, -9.6, 5.6, 0, 0, .22); eye(6, -9.6, 5.6, 0, 0, .22); brow([-11, -18.4], [-3, -20.6], [-3, -23], [-10.6, -21]); brow([3, -20.6], [11, -18.4], [10.6, -21], [3, -23]); mouth([[-4, 0], [4, 0], [5, 7.6], [-5, 7.6]], 3.2, [0, 8, 3, 2], [[-3, -1, 2.4, 3], [.8, -1, 2.6, 3]]); },
  nap: () => { LAYER.nap(5.8, -9.4, 3.8, INK); brow([-9.6, -14.4], [-2.6, -14.4], [-2.8, -16.8], [-9, -16.6]); brow([2.6, -14.8], [9.6, -14.8], [9, -17], [2.8, -17.2]); mouth([[-1, -1.6], [5, -2], [4.6, 2.6], [0, 2.6]], 2, 0, [[1, -2.4, 2.6, 3]]); }
};
const BODY = part('nudge-body', [-20, -28, 40, 54], pose => { solid(hew([[-8, -23], [8, -23], [12, -12], [13, -2], [18.5, 9], [14, 21], [-14, 21], [-18.5, 9], [-13, -2], [-12, -12]], 7), HIDE, 'stone', { cracks: 0 }); solid(hew([[-8, 6], [8, 6], [12, 12], [8, 18.6], [-8, 18.6], [-12, 12]], 4.5), CREAM, 'clay', { ink: 1.2 }); line(1.3, DEEP, [[-1.4, 14], [0, 15.6], [1.4, 14]]); FACE[pose](); });
const TUFT = part('nudge-tuft', [-14, -20, 34, 24], up => { for (const p of up ? [[[-5, 2], [-9, -15], [-1, -5]], [[-3, 2], [0, -20], [3, 2]], [[1, -5], [9, -15], [5, 2]]] : [[[-5, 3], [-6, -6], [-13, -9], [-11, -13], [-2, -11], [2, 2]], [[-3, 3], [-2, -11], [5, -16], [13, -12], [15, -5], [8, -8], [4, 3]]]) solid(hew(p, up ? 1 : 2.4), MITT, 'clay', { ink: 2.4 }); });
// the right arm, shoulder at 0,0: an open shovel of a hand, or one bent flat against what it shoves
const fingers = L => { for (const [x, y, a, b, turn] of L) solid(egg(x, y, a, b, turn), MITT, 'clay', { ink: 2.4, edge: .9 }); };
const sleeve = l => solid(hew([[-3, -3.8], [l * .5, -2.8], [l, -3.2], [l, 3.2], [l * .5, 3], [-3, 4]], 2.4), mix(HIDE, '#0a4a60', .16), 'clay', { ink: 2.4, edge: .8 });
const ARM = part('nudge-arm', [-5, -13, 34, 26], back => { sleeve(9); fingers([[9.6, -7.4, 4, 2.6, -1.1], [19, -5.6, 4.6, 2.8, -.35], [20.4, 0, 4.8, 2.8, 0], [19, 5.6, 4.6, 2.8, .35]]); solid(hew([[7, -5], [11, -8], [18, -7.6], [19, 0], [18, 7.6], [11, 7], [7, 4]], 3), MITT, 'clay', { ink: 0 }); if (!back) solid(egg(13.6, 0, 3.6, 4.4), '#fff0a8', 'clay', { ink: 0, edge: .6 }); });
const SHOVE = part('nudge-shove', [-5, -16, 38, 32], () => { sleeve(20); fingers([[17.6, 7.4, 4.4, 2.6, 2.3]]); solid(hew([[18, -5], [20.4, -11.6], [26.6, -12], [27, 11], [21, 11], [17.6, 5]], 3), MITT, 'clay', { ink: 2.6 }); solid(hew([[23.8, -9.6], [26.8, -9.8], [27, 8.8], [23.8, 8.8]], 1.4), '#fff0a8', 'clay', { ink: 0, edge: .5 }); });
const FOOT = part('nudge-foot', [-4, -7, 20, 15], () => { fingers([[10.6, -3, 3.4, 2.4, -.3], [11.4, 1, 3.4, 2.4, 0], [10, 4.4, 3.2, 2.2, .4]]); solid(egg(5, .6, 6.4, 4.8), MITT, 'clay', { ink: 0 }); });
const PAINT = [[BODY, ...Object.keys(FACE)], [TUFT, '', 'up'], [ARM, '', 'back'], [SHOVE, ''], [FOOT, '']], was = S.critter;
S.critter = (c, k, s, aim, p) => {
  if (k !== 'q') return was(c, k, s, aim, p); C.scale(c);
  const pose = aim === 'nap' ? 'nap' : FACE[Nudge.pose] ? Nudge.pose : '', b = Math.sin(s), put = (d, p, x, y, a, z = 1, tag) => { c.save(); c.scale(d, 1); set(c, p, x, y, a, 0, 0, z, 1, tag); c.restore(); };
  if (pose === 'push') {
    const u = Math.max(0, Math.min(1, +Nudge.u || 0)), j = Math.sin(s * 7) * (.25 + u * 1.1), x = 1 + u * 3, z = 1 + u * .14; c.save(); if (Nudge.dir < 0) c.scale(-1, 1);
    put(-1, FOOT, 10, 17, .5); put(1, FOOT, 3, 20, .5); set(c, SHOVE, x + 9, -10 + j * .4, -.14, 0, 0, z, 1); set(c, TUFT, x + 5, -21 + j * .3, -.5 - u * .3 + j * .08); set(c, BODY, x + j * .5, 0, .2 + u * .08, 0, 18, 1, 1, 'push'); set(c, SHOVE, x + 5, 12 - j * .4, .02, 0, 0, z, 1); c.restore();
  } else if (pose === 'laugh') {
    const h = Math.abs(Math.sin(s * 2)) * 1.6; for (const d of [-1, 1]) put(d, FOOT, 10, 18, .4); set(c, TUFT, 0, -21 - h, b * .16); set(c, BODY, 0, -h, b * .06, 0, 18, 1, 1, 'laugh'); for (const d of [-1, 1]) put(d, ARM, 18.5, -1 - h * .6, 2.12, .86, 'back');
  } else if (pose === 'fright') {
    for (const d of [-1, 1]) { put(d, FOOT, 10, 17, .5 + d * b * .3); put(d, ARM, 11, -6, -1.05 + d * b * .16); } set(c, TUFT, 0, -21, b * .05, 0, 0, 1, 1, 'up'); set(c, BODY, 0, 0, 0, 0, 0, 1, 1, 'fright');
  } else if (p) {
    const M = root.Gait; for (let d = -1; d < 2; d += 2) { M.put(c, FOOT, p, 1, d, 11, 16, .35, 8); M.put(c, ARM, p, 0, d, 10, -3, -.62, 14); }
    M.on(c, p); set(c, TUFT, 0, -21, p.swing * -2.2); set(c, BODY, 0, 0, 0, 0, 0, 1, 1, pose); M.off(c);
  } else {
    for (const d of [-1, 1]) { const p = d * b; put(d, FOOT, 11, 16 - p * 2, .35 - p * .16); put(d, ARM, 10, -3 + p * 2.4, -.62 + p * .16); } set(c, TUFT, 0, -21 + b * .4, b * .1); set(c, BODY, 0, b * .4, 0, 0, 0, 1, 1, pose);
  }
  if (C.painted !== seen) { for (const [p, ...tags] of PAINT) for (const tag of tags) C.picture(p, C.res, tag); seen = C.painted; }   // something new was painted, so have every pose ready too: a shove never paints mid-fight
};
})(globalThis);
