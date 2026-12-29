// The six companions. Units: one board tile is 100 wide, feet at 0,0, up is negative, everyone faces right.
(function (root) {
'use strict';
const { ell, clamp, wave, bump, mix, draw, INK, LINEN, EMBER, TAU } = root.ArtKit, N = '#0f2226';
const HEROES = {};

// ---- faces
// The top lid, as heights at the outer and inner corner: -1.3 is wide open, 0 is half shut. This is what a face says from across the wood.
const LID = { focus: [-.75, -.1], grit: [-.5, .25], shout: [-.7, .05], cross: [-.9, -.35], sly: [-.15, -.3], tired: [.1, -.45], worried: [-.55, -1.3], proud: [-.6, -.45] };
const shapes = new Map(); // the eye's own oval with the lid cut across it
function lidded(x, y, rx, ry, mood, left = x < 5) {
  const L = LID[mood]; if (!L) return ell(x, y, rx, ry); const key = [x, y, rx, ry, mood].join(); let d = shapes.get(key); if (d) return d; const [o, i] = left ? L : [L[1], L[0]], n = 18; d = '';
  for (let j = 0; j < n; j++) { const a = j / n * TAU, X = Math.cos(a), Y = Math.max(Math.sin(a) * ry, (o + (i - o) * (X + 1) / 2) * ry / 1.3); d += (j ? 'L' : 'M') + (x + X * rx).toFixed(1) + ' ' + (y + Y).toFixed(1); } shapes.set(key, d += 'Z'); return d;
}
const SHUT = { laugh: 1, sleep: 1, down: 1, ow: 1 };
const eyeLine = (mood, x, y, r) => mood === 'laugh' ? `M${x - r} ${y + r * .4}Q${x} ${y - r * 1.2} ${x + r} ${y + r * .4}` : mood === 'down' ? `M${x - r * .8} ${y - r * .8}L${x + r * .8} ${y + r * .8}M${x + r * .8} ${y - r * .8}L${x - r * .8} ${y + r * .8}` : mood === 'ow' ? (x < 5 ? `M${x - r} ${y - r * .8}L${x + r} ${y}L${x - r} ${y + r * .8}` : `M${x + r} ${y - r * .8}L${x - r} ${y}L${x + r} ${y + r * .8}`) : `M${x - r} ${y}Q${x} ${y + r * .9} ${x + r} ${y}`;
function eye(k, x, y, r, mood, blink, iris) {
  if (k.back) return;
  if (blink || SHUT[mood]) { k.l(eyeLine(blink && !SHUT[mood] ? 'sleep' : mood, x, y, r), N, r * .55); return; }
  const h = mood === 'shock' || mood === 'awe' ? 1.5 : 1.3, up = mood === 'worried' || mood === 'shock' ? .1 : 0, low = LID[mood] ? .35 : 0;
  k.d(lidded(x, y, r, r * h, mood), N); if (iris) k.d(ell(x + r * .05, y + r * (.4 + low * .5), r * .66, r * (.72 - low * .5)), iris);
  k.d(ell(x + r * .3, y - r * (.45 + up - low * 1.6), r * .38, r * (.42 - low * .3)), '#ffffff'); k.d(ell(x - r * .35, y + r * .55, r * (mood === 'awe' ? .3 : .18)), '#ffffff');
}
const BROW = { cross: [-4, 3], worried: [3, -4], shy: [2, -2], happy: [-1, -1], calm: [0, 0], shock: [-3, -3], laugh: [-2, -2], down: [2, -3], focus: [-4, 3], grit: [-5, 6], shout: [-7, 4], sly: [-6, 1], tired: [5, -3], ow: [-2, 5], awe: [-5, -6], proud: [-4, -2] }, BOLD = { focus: 1, grit: 1, shout: 1, sly: 1, tired: 1, ow: 1, awe: 1, proud: 1 };
function brows(k, x1, x2, y, w, mood, col = N, fat = 1) {
  if (k.back) return;
  const a = BROW[mood]; if (!a) return; const m = y - 2 + (a[0] + a[1]) / 2;
  k.l(`M${x1 - w} ${y + a[0]}Q${x1} ${m} ${x1 + w} ${y + a[1]}M${x2 - w} ${y + a[1]}Q${x2} ${m} ${x2 + w} ${y + a[0]}`, col, (BOLD[mood] ? 3.6 : 2.6) * fat);
}
function mouth(k, x, y, w, mood, tongue = '#ff7f7a') {
  if (k.back) return;
  if (mood === 'happy' || mood === 'laugh' || mood === 'awe') { k.d(`M${x - w} ${y}Q${x} ${y + 2} ${x + w} ${y}Q${x + w * .7} ${y + w * 1.35} ${x} ${y + w * 1.35}Q${x - w * .7} ${y + w * 1.35} ${x - w} ${y}Z`, N); k.d(ell(x, y + w * .95, w * .5, w * .34), tongue); }
  else if (mood === 'shout') { k.d(`M${x - w * 1.1} ${y - 1}Q${x} ${y - 4} ${x + w * 1.2} ${y - 1}Q${x + w * 1.5} ${y + w * 1.9} ${x} ${y + w * 1.9}Q${x - w * 1.3} ${y + w * 1.9} ${x - w * 1.1} ${y - 1}Z`, N); k.d(ell(x + .5, y + w * 1.35, w * .7, w * .42), tongue); k.d(`M${x - w * .8} ${y - .6}Q${x} ${y - 2.6} ${x + w * .9} ${y - .6}L${x + w * .7} ${y + 1.6}L${x - w * .6} ${y + 1.6}Z`, '#ffffff'); }
  else if (mood === 'grit') { k.d(`M${x - w * 1.2} ${y - 1}L${x + w * 1.2} ${y - 2}L${x + w * 1.2} ${y + 5}L${x - w * 1.1} ${y + 5}Z`, N); k.d(`M${x - w} ${y + .4}L${x + w} ${y - .4}L${x + w} ${y + 3.6}L${x - w * .9} ${y + 3.6}Z`, '#ffffff'); }
  else if (mood === 'sly' || mood === 'proud') k.l(`M${x - w * .8} ${y + 3}Q${x + w * .4} ${y + 6} ${x + w * 1.4} ${y - 2}`, N, 2.8);
  else if (mood === 'tired') { k.d(ell(x, y + 4, w * .85, w * .62), N); k.d(ell(x + 1, y + 5.6, w * .5, w * .3), tongue); }
  else if (mood === 'worried' || mood === 'down') k.l(`M${x - w * .8} ${y + 3}Q${x} ${y - 2} ${x + w * .8} ${y + 3}`, N, 2.2);
  else if (mood === 'ow') k.l(`M${x - w * 1.2} ${y + 4}Q${x - w * .7} ${y - 1} ${x - w * .1} ${y + 3}Q${x + w * .5} ${y + 7} ${x + w * 1.2} ${y + 2}`, N, 2.8);
  else if (mood === 'shock') k.d(ell(x, y + 3, w * .5, w * .7), N);
  else if (mood === 'cross' || mood === 'focus') k.l(`M${x - w * .8} ${y + 2}L${x + w * .8} ${y + 1}`, N, 2.4);
  else k.l(`M${x - w} ${y}Q${x - w * .4} ${y + 4} ${x} ${y + .5}Q${x + w * .4} ${y + 4} ${x + w} ${y}`, N, 2.2);
}
// The moods that must carry across the wood. Purl, Brass and Nim draw these larger; their quiet faces stay as they were.
const STRONG = { ...BOLD, shock: 1, worried: 1 };
// Eyes, nose and mouth slide a little the way the head looks, so the face turns. x runs forward.
const facing = (k, r, fn, by = 1) => r.lx || r.ly ? k.at((r.lx || 0) * 5 * by, (r.ly || 0) * 3 * by, 0, 1, fn) : fn(), pupil = (k, r, fn) => r.lx || r.ly ? k.at((r.lx || 0) * 2.6, (r.ly || 0) * 2.4, 0, 1, fn) : fn();
const blush = (k, x1, x2, y, r, c = '#ff6f6a', a = .42) => { if (k.back) return; k.d(ell(x1, y, r, r * .66), c, a); k.d(ell(x2, y, r, r * .66), c, a); };
const stitch = (k, d, col = LINEN) => k.l(d, col, 1.6);

// ---- one body plan, posed. Returns the angles every companion's drawing uses.
function rig(o) {
  const t = o.t + (o.off || 0), p = clamp(o.p), r = { bob: wave(t * 2.4) * 1.1, sq: 1 + wave(t * 2.4) * .014, lean: 0, x: 0, y: 0, la: 0, ra: 0, ll: 0, rl: 0, head: wave(t * 1.2) * .018, hy: 0, tail: wave(t * 1.9) * .1, ear: wave(t * 1.3) * .03, rot: 0, mood: o.mood || 'calm', blink: (t * .37 + (o.off || 0)) % 1 < .035, glow: .5 + wave(t * 3.1) * .1 };
  switch (o.pose) {
    case 'walk': { const s = t * 13; r.y = -Math.abs(wave(s)) * 7; r.ll = wave(s) * .7; r.rl = -wave(s) * .7; r.la = -wave(s) * .5; r.ra = wave(s) * .35; r.lean = .1; r.tail = wave(s) * .22; r.ear = -.1 + wave(s) * .08; r.head = wave(s) * .04; break; }
    case 'ready': r.y = -6 - Math.abs(wave(t * 4.2)) * 4; r.la = -.25; r.ra = -.2; r.tail = wave(t * 4.2) * .2; if (r.mood === 'calm') r.mood = 'happy'; break;
    case 'attack': { const w = p < .3 ? p / .3 : 0, h = p < .3 ? 0 : 1 - clamp((p - .42) / .58), s = p >= .3 && p < .42 ? (p - .3) / .12 : h; r.x = -9 * w + 24 * s; r.lean = -.16 * w + .24 * s; r.ra = .9 * w - 1.5 * s; r.la = .3 * w; r.tail = -.4 * s; r.ear = -.25 * s; r.sq = 1 - .08 * w; r.ll = .4 * s; r.rl = -.4 * s; r.mood = 'cross'; r.swing = s; break; }
    case 'cast': { const u = bump(p); r.ra = -1.9 * u; r.la = -1.1 * u; r.y = -7 * u; r.head = -.1 * u; r.tail = .3 * u; r.ear = .1 * u; r.glow = .5 + u; r.cast = u; r.mood = p > .5 ? 'happy' : 'cross'; break; }
    case 'hit': { const u = 1 - p; r.x = -15 * bump(p) - 5 * u; r.lean = -.3 * u; r.la = -1.2 * u; r.ra = -1.3 * u; r.mood = 'shock'; r.head = -.15 * u; r.sq = 1 - .1 * bump(p); r.tail = .5 * u; r.ear = .3 * u; break; }
    case 'brace': r.y = 0; r.sq = .94 + wave(t * 3) * .01; r.lean = -.05; r.ra = -.55; r.la = .3; r.head = .06; r.mood = 'cross'; r.brace = 1; break;
    case 'cheer': r.y = -Math.abs(wave(t * 7)) * 17; r.la = -2.3 + wave(t * 14) * .25; r.ra = -2.3 - wave(t * 14) * .25; r.tail = wave(t * 14) * .3; r.mood = 'laugh'; r.ear = wave(t * 14) * .1; r.ll = .3; r.rl = -.3; break;
    case 'down': r.rot = -1.42; r.y = -20; r.x = 24; r.sq = 1; r.mood = 'down'; r.la = .5; r.ra = -.4; r.tail = .3; r.ear = .25; r.bob = 0; break;
    case 'sleep': r.sq = .9 + wave(t * 1.5) * .02; r.head = .2; r.hy = 7; r.mood = 'sleep'; r.lean = .05; break;
  }
  return r;
}
// Boots: two stubs, swinging from the hips.
function feet(k, r, col, sole, w = 1, gap = 11) {
  for (const [x, a] of [[-gap, r.ll], [gap, r.rl]]) k.at(x, -13, a, w, () => { k.f('M-8 -4C-8 4 -9 8 -9 11C-9 13.5 -7 14 -5 14L10 14C14 14 14 6 8 4C7 2 7 -1 7 -4Z', [col, mix(col, INK, .35), -4, 14]); k.d('M-9 11L13 11C13 13 12 14 10 14L-5 14C-7 14 -9 13.5 -9 11Z', sole); });
}
const arm = (k, x, y, a, col, hand, len = 17, w = 10) => k.at(x, y, a, 1, () => { k.l(`M0 0L0 ${len}`, col, w, 1); k.f(ell(0, len + 3, w * .62), hand); });
const wrap = (k, r, body, head) => k.at(r.x, r.y, r.rot, 1, () => k.at(0, 0, r.lean, 1, () => { body(); }, r.sq));

// ---- Sorrel: a fox with a cracked shield as big as she is, a teal scarf and a pack with a sandwich in it
const FOX = ['#ff9a3d', '#e4551f'], FOXD = '#8f2d1c';
function foxHead(k, r) {
  for (const s of [-1, 1]) k.at(s * 17, -17, s * .14 + r.ear * s, s, () => { k.f('M-11 5C-10 -12 -2 -27 9 -35C15 -22 15 -6 10 8Z', [FOXD, '#f07a2c', -34, -10]); k.d('M-4 2C-2 -9 3 -19 8 -25C11 -16 10 -5 7 4Z', '#ffd9a8'); }, 1);
  k.f('M-31 2C-34 -17 -18 -27 0 -27C19 -27 35 -17 32 2L39 9L30 12L32 19L20 19C14 25 6 27 1 27C-6 27 -14 25 -19 19L-32 19L-29 12L-38 8Z', [FOX[0], FOX[1], -27, 22]);
  k.d('M-33 13C-30 2 -18 -1 -7 5C-3 7 0 4 3 -2C6 -9 8 -9 11 -2C13 5 16 7 20 5C26 0 32 2 34 11L30 12L32 19L20 19C14 25 6 27 1 27C-6 27 -14 25 -19 19L-32 19L-29 12Z', ['#fffaf0', '#ffdcae', 0, 26]);
  k.d('M-3 -26C0 -16 4 -12 8 -10C10 -15 11 -21 10 -26Z', '#ffc06e', .75);
  facing(k, r, () => { blush(k, -19, 28, 10, 5.5); eye(k, -9, 0, 5, r.mood, r.blink, '#7a3a12'); eye(k, 20, 0, 5, r.mood, r.blink, '#7a3a12'); brows(k, -10, 21, -11, 5, r.mood, FOXD);
  k.d('M2 5C2 2 12 2 12 5C12 9 8.500 11 7 11C5 11 2 9 2 5Z', N); k.d(ell(5.2, 5, 1.7, 1.1), '#ffffff', .8); mouth(k, 7, 13.500, 5.500, r.mouth || r.mood); });
}
function shield(k, crack = 1) {
  k.f(ell(0, 0, 25, 26), ['#ffd06a', '#b8671f', -26, 26]); k.d(ell(0, 0, 20.500, 21.500), ['#3fb3a6', '#17696e', -21, 21]);
  k.d('M-20 -5C-10 -9 10 -9 20 -5L20 5C10 1 -10 1 -20 5Z', '#fff0c9'); k.d('M0 -13C5 -7 8 -3 8 2C8 8 4 11 0 11C-4 11 -8 8 -8 2C-8 -3 -5 -7 0 -13Z', ['#ffe28a', '#ff7a35', -13, 11]); k.d(ell(0, 5, 3, 4), '#fff6d8');
  if (crack) { k.l('M12 -22L7 -14L12 -9L6 -1', INK, 2.4); } k.d(ell(-10, -13, 5, 2.400), '#ffffff', .4);
  for (const [x, y] of [[0, -23.500], [0, 23.500], [-22.600, 0], [22.600, 0]]) k.d(ell(x, y, 1.900), '#7a3f16');
}
HEROES.sorrel = (k, r, o) => wrap(k, r, () => {
  k.at(-14, -20, -.15 + r.tail, 1, () => { k.f('M4 6C-14 14 -36 6 -43 -16C-47 -31 -40 -43 -32 -50C-29 -40 -21 -38 -14 -30C-6 -20 -2 -10 6 -6Z', ['#ff9a3d', '#d94c1d', -45, 10]); k.d('M-43 -16C-47 -31 -40 -43 -32 -50C-29 -40 -21 -38 -14 -30C-20 -31 -22 -24 -27 -26C-30 -20 -36 -24 -43 -16Z', ['#fffaf0', '#ffdcae', -50, -18]); });
  feet(k, r, '#7a4526', '#e9b26a');
  k.f('M-32 -44C-36 -34 -35 -20 -30 -14L-12 -14L-12 -46Z', ['#c98a4b', '#8a5228', -46, -14]); k.d('M-34 -34L-13 -34L-13 -30L-35 -30Z', '#5e3418', .6); k.f('M-31 -47L-13 -52L-12 -45L-30 -42Z', ['#fff3d7', '#f0cf94', -52, -42]); k.d('M-30 -45L-13 -49L-13 -47.500L-30 -43.500Z', '#5fbf4f');
  arm(k, -15, -38, .25 + r.la, '#f07a2c', '#5a2a1c');
  k.f('M-18 -44C-22 -28 -22 -16 -18 -10C-8 -5 10 -5 19 -10C22 -18 21 -32 17 -44Z', ['#2d8f8a', '#175a5e', -44, -6]); k.d('M-6 -44C-2 -36 8 -36 13 -44L8 -47L0 -47Z', '#fff3d7'); k.d('M-21 -19L21 -19L21 -14L-21 -14Z', '#7a3f16'); k.d('M0 -21L9 -21L9 -12L0 -12Z', EMBER); stitch(k, 'M-15 -27L-11 -27M-15 -31L-12 -31');
  k.at(3, -70 + r.hy + r.bob, r.head, 1, () => foxHead(k, r));
  k.f('M-20 -51C-10 -43 14 -42 24 -50C27 -46 26 -40 22 -38C10 -32 -10 -33 -20 -39C-24 -43 -23 -48 -20 -51Z', ['#ffcf5e', '#f08a2e', -51, -34]); k.at(-18, -42, .5 + r.tail * 1.5, 1, () => k.f('M2 -4C-8 -2 -18 2 -24 9L-15 13C-10 9 -2 6 5 6Z', ['#ffcf5e', '#e6761f', -4, 13]));
  const B = r.brace ? 1 : 0, u = o.noShield ? 0 : 1; k.at(17 + B * 5 + (r.swing || 0) * 13, -36 + B * 2, r.ra * .5, 1, () => { arm(k, 0, 0, .2 + r.ra * .5, '#f07a2c', '#5a2a1c', 9); if (u) k.at(9, 11, r.swing ? .15 : 0, 1, () => shield(k), 1 + B * .12); });
});

// ---- Moss: a round frog under a lily-pad hat, with a watering can
const FROG = ['#b4ec62', '#3f9e45'];
function frogHead(k, r) {
  for (const x of [-17, 21]) k.f(ell(x, -15, 13, 13), [FROG[0], '#57b04a', -28, 0]);
  k.f('M-36 4C-37 -12 -20 -18 2 -18C24 -18 40 -12 39 4C38 18 20 25 2 25C-16 25 -35 18 -36 4Z', [FROG[0], FROG[1], -18, 25]); k.d('M-34 9C-24 15 -12 12 2 12C16 12 28 15 37 9C34 19 18 25 2 25C-14 25 -30 19 -34 9Z', ['#fbffd6', '#d3ec9a', 9, 25]);
  for (const x of [-17, 21]) if (!r.blink && !SHUT[r.mood]) k.d(lidded(x, -16, 9.500, 9.500, r.mood), '#fffbe6'); pupil(k, r, () => { eye(k, -15, -15, 6, r.mood, r.blink, '#c98a12'); eye(k, 23, -15, 6, r.mood, r.blink, '#c98a12'); });
  if (LID[r.mood] && !r.blink) brows(k, -17, 21, -24, 8, r.mood, '#2a6a35');
  facing(k, r, () => { blush(k, -25, 30, 4, 6, '#ff7a6a', .5); k.d(ell(0, -3, 1.500, 1.900), '#2a6a35'); k.d(ell(6, -3, 1.500, 1.900), '#2a6a35');
  const m = r.mouth || r.mood; if (m === 'happy' || m === 'laugh' || m === 'awe') { k.d('M-20 6Q3 12 26 6Q20 22 3 22Q-14 22 -20 6Z', N); k.d(ell(3, 18, 9, 4), '#ff7f7a'); } else if (m === 'shout') { k.d('M-21 3Q3 -2 27 3Q28 25 3 25Q-22 25 -21 3Z', N); k.d(ell(5, 19, 12, 5), '#ff7f7a'); } else if (m === 'grit') { k.d('M-19 5Q3 2 25 5L23 14Q3 17 -17 14Z', N); k.d('M-16 7Q3 4.500 22 7L20.500 12Q3 14.500 -14.500 12Z', '#fbffd6'); } else if (m === 'tired') { k.d(ell(3, 12, 11, 6), N); k.d('M2 13Q12 9 16 14Q19 23 12 23Q6 23 2 13Z', '#ff7f7a'); }
  else if (m === 'worried' || m === 'down') k.l('M-15 13Q3 4 21 13', N, 2.600); else if (m === 'ow') k.l('M-18 12Q-11 4 -3 9Q5 15 12 9Q18 5 25 11', N, 3); else if (m === 'shock') k.d(ell(3, 11, 6, 7), N); else if (m === 'proud' || m === 'sly') k.l('M-18 7Q4 17 29 1', N, 3.200); else k.l(m === 'cross' || m === 'focus' ? 'M-16 9Q3 7 22 9' : 'M-22 5Q-14 12 3 11Q20 12 28 5', N, 2.600); }, .8);
  for (const [x, y, q] of [[-26, -4, 2.500], [-20, -7, 1.600], [33, -4, 2.200]]) k.d(ell(x, y, q), '#3f9e45', .6);
}
function lilyHat(k, r) { k.at(2, -32, -.08 + r.ear * .6, 1, () => { k.f('M-39 2C-34 -9 -18 -13 0 -13C20 -13 38 -8 41 2C36 9 20 11 8 10L4 3L-3 11C-18 11 -34 9 -39 2Z', ['#2fc48a', '#12745c', -13, 11]); k.l('M2 -2L-28 1M2 -2L-14 -10M2 -2L18 -10M2 -2L32 2', '#9ff0b8', 1.600); k.f('M-6 -9C-14 -16 -13 -24 -9 -27C-6 -24 -4 -20 -3 -17C-2 -24 1 -30 4 -32C8 -28 9 -22 9 -17C11 -21 14 -24 17 -25C20 -18 17 -11 11 -8Z', ['#fff0f6', '#ff7fb0', -32, -8]); k.d(ell(3, -11, 4, 3), '#ffd84f'); }); }
function can(k, r) { k.l('M-7 -9C-6 -22 10 -22 11 -9', '#ffcf5e', 3.500, 1); k.f('M10 -2L27 -14L30 -10L12 7Z', ['#ffcf5e', '#c97a22', -14, 7]); k.f('M24 -18L34 -10L31 -6L22 -14Z', '#ffe9a8'); k.f('M-11 -10L13 -10L15 11L-13 11Z', ['#ffd970', '#c56f22', -10, 11]); k.d('M-12 -3L14 -3L14.300 0L-12.300 0Z', '#8a4a18', .55); k.d('M-8 -8L-4 -8L-5 9L-9 9Z', '#ffffff', .35); }
HEROES.moss = (k, r, o) => wrap(k, r, () => {
  k.at(-14, -9, r.ll * .7, 1, () => k.f('M4 -9C-10 -12 -17 -2 -14 4L-20 9L4 9Z', [FROG[1], '#2a7a3c', -9, 9])); k.at(14, -9, r.rl * .7, 1, () => k.f('M-6 -9C8 -12 13 -3 11 3L22 9L-4 9Z', [FROG[1], '#2a7a3c', -9, 9]));
  arm(k, -19, -36, .5 + r.la, '#74c04a', '#a9e060', 15);
  k.f('M-22 -44C-30 -28 -27 -10 -18 -6C-8 -3 14 -3 22 -6C30 -12 30 -30 22 -44Z', [FROG[0], FROG[1], -44, -4]); k.d('M-10 -42C-15 -26 -13 -12 -7 -7L15 -7C21 -14 21 -30 17 -42Z', '#eefbb8');
  k.f('M-23 -26C-10 -20 14 -20 25 -27C28 -14 24 -7 20 -5C8 -2 -8 -2 -18 -5C-25 -10 -26 -18 -23 -26Z', ['#8a5fc7', '#533393', -26, -3], 2); k.f('M4 -18L18 -19L18 -9L5 -8Z', '#a984e0', 1.500); k.l('M9 -18C8 -24 12 -26 11 -30', '#4aa545', 2); k.d('M11 -30C6 -31 5 -35 6 -37C11 -36 12 -33 11 -30ZM11 -30C16 -31 18 -35 17 -37C12 -36 11 -33 11 -30Z', '#6fd24f'); stitch(k, 'M-17 -16L-13 -15M-16 -11L-12 -10');
  k.at(1, -65 + r.hy + r.bob, r.head, 1, () => { frogHead(k, r); lilyHat(k, r); });
  k.at(21, -36, -.35 + r.ra * .75, 1, () => { arm(k, 0, 0, 0, '#74c04a', '#a9e060', 13); k.at(4, 25, (r.cast || r.swing || 0) * .9 + .1 - r.ra * .4, 1, () => can(k, r)); });
  if (r.brace) k.l('M36 -60C44 -44 44 -24 36 -8', '#d9f7a0', 3);
});

// ---- Kit: a raccoon in a red hood, brass lantern on a long hook
const FUR = ['#a9bdd0', '#5c7391'], MASK = '#22304a';
function coonHead(k, r) {
  for (const s of [-1, 1]) k.at(s * 20, -17, s * .3 + r.ear * s, s, () => { k.f('M-11 5C-13 -8 -7 -20 2 -21C11 -20 14 -8 11 5Z', [FUR[0], FUR[1], -21, 5]); k.d('M-6 2C-7 -7 -3 -14 2 -15C7 -14 9 -7 7 2Z', '#ffc4b0'); }, 1);
  k.f('M-31 0C-33 -18 -18 -26 1 -26C20 -26 35 -18 33 0L38 8L30 11L29 17C20 24 10 26 2 26C-8 26 -19 23 -27 17L-29 11L-37 7Z', [FUR[0], FUR[1], -26, 24]);
  k.d('M-34 4C-31 -9 -18 -13 -7 -9C-1 -7 1 -2 5 -2C9 -2 11 -7 17 -9C26 -13 34 -8 35 4C31 11 22 12 14 8C9 5 1 5 -4 8C-14 13 -29 12 -34 4Z', MASK); k.d('M-28 -9C-22 -18 -11 -17 -5 -12C-13 -15 -22 -13 -28 -9ZM30 -9C25 -18 16 -17 12 -12C19 -15 26 -13 30 -9Z', '#f4fbff');
  k.d('M-22 14C-14 13 -6 8 -1 6C2 3 9 3 12 6C16 9 21 13 26 13C20 22 12 25 4 25C-7 25 -16 22 -22 14Z', ['#ffffff', '#d3dfea', 3, 25]);
  facing(k, r, () => { const shut = r.blink || SHUT[r.mood]; if (!shut) { k.d(lidded(-12, 0, 6.800, 8, r.mood), '#fff9e2'); k.d(lidded(21, 0, 6.800, 8, r.mood), '#fff9e2'); pupil(k, r, () => { eye(k, -11, .5, 4.500, r.mood, 0, '#1f8a86'); eye(k, 22, .5, 4.500, r.mood, 0, '#1f8a86'); }); } else for (const x of [-12, 21]) k.l(eyeLine(SHUT[r.mood] ? r.mood : 'sleep', x, 0, 6), '#fff9e2', 2.800);
  brows(k, -12, 21, -14, 6, r.mood === 'calm' ? 'x' : r.mood, BOLD[r.mood] ? '#f4fbff' : MASK); k.d('M0 6C0 3 11 3 11 6C11 10 7 12 5.500 12C4 12 0 10 0 6Z', N); k.d(ell(3.500, 6, 1.700, 1.100), '#ffffff', .8); mouth(k, 5.500, 14.500, 5.500, r.mouth || r.mood); if (r.mood === 'calm') k.d('M9 16L12.500 16L11 20Z', '#ffffff'); }, .8);
}
function lantern(k, r) { const G = r.glow; k.light(0, 14, 52, '#ffb24a', .34 + G * .12); k.l('M-6 3C-6 -5 6 -5 6 3', '#ffcf5e', 2.600, 1); k.f('M-8 2L8 2L11 8L-11 8Z', ['#ffe08a', '#c97a22', 2, 8]); k.f('M-9 8L9 8L10 24L-10 24Z', ['#fff6c4', '#ffb53a', 8, 24]); k.d('M0 10C5 15 5 22 0 23C-5 22 -5 15 0 10Z', '#ff7a2c'); k.d('M0 15C2.500 18 2.500 21.500 0 22.500C-2.500 21.500 -2.500 18 0 15Z', '#fffbe0'); k.l('M-5 8L-5 24M5 8L5 24', '#a55f1c', 1.500); k.f('M-11 24L11 24L9 29L-9 29Z', ['#ffd06a', '#a55f1c', 24, 29]); }
HEROES.kit = (k, r, o) => wrap(k, r, () => {
  k.at(-13, -18, r.tail, 1, () => { k.f('M5 7C-12 14 -34 8 -40 -10C-45 -26 -37 -41 -28 -44C-19 -46 -13 -37 -17 -30C-22 -22 -16 -8 5 -7Z', [FUR[0], FUR[1], -44, 9]); for (const d of ['M-28 -44C-19 -46 -13 -37 -17 -30C-24 -28 -32 -31 -37 -36C-35 -41 -31 -43 -28 -44Z', 'M-41 -24C-35 -18 -27 -16 -20 -17C-19 -14 -17 -11 -15 -9C-24 -5 -34 -7 -40 -11C-42 -16 -42 -20 -41 -24Z', 'M-31 3C-27 -2 -20 -5 -10 -6L-2 -6L-1 8C-12 11 -23 10 -31 3Z']) k.d(d, MASK); });
  feet(k, r, '#33425e', '#9fb2c6'); arm(k, -14, -38, .3 + r.la, '#7a90ac', MASK);
  k.f('M-18 -44C-23 -28 -24 -14 -20 -8C-8 -4 10 -4 20 -8C23 -18 21 -32 17 -44Z', ['#e8414f', '#8c1f45', -44, -5]); k.d('M-3 -44L10 -44L9 -7L-4 -7Z', '#ffd9a0'); k.d('M-22 -20L21 -20L21 -15L-22 -15Z', '#4a2340'); k.f('M-20 -20L-9 -20L-10 -8L-20 -9Z', ['#ffcf5e', '#c97a22', -20, -8], 1.500); k.d(ell(3, -32, 1.800), '#8c1f45'); k.d(ell(3, -26, 1.800), '#8c1f45');
  k.f('M-26 -50C-14 -42 16 -42 28 -50C28 -40 20 -35 2 -34C-16 -35 -26 -40 -26 -50Z', ['#ff5b5e', '#a82550', -50, -34]);
  k.at(2, -69 + r.hy + r.bob, r.head, 1, () => coonHead(k, r));
  k.at(17, -38, r.ra * .7, 1, () => { k.at(7, 12, (r.swing || 0) * .9 + .06, 1, () => { k.l('M0 22L0 -58C0 -70 18 -72 20 -60', '#9a5f33', 4.200, 1); k.at(20, -57, -(r.lean + r.ra * .7) - r.tail * .6, 1, () => lantern(k, r)); }); arm(k, 0, 0, -.5, '#e8414f', MASK, 11); });
});

// ---- Purl: a small cream rabbit with enormous ears, a violet robe, a knitting needle for a wand and a ball of live yarn
const BUN = ['#fffaf0', '#f0cfae'];
function bunHead(k, r) {
  k.at(-10, -19, -.14 - r.ear * 1.6 - (r.cast || 0) * .1, 1, () => { k.f('M-9 4C-15 -16 -14 -42 -4 -50C7 -46 10 -18 8 4Z', [BUN[0], BUN[1], -50, 4]); k.d('M-4 0C-9 -16 -8 -34 -3 -41C3 -36 4 -14 3 0Z', '#ff9fae'); });
  k.at(13, -19, .22 + r.ear * 1.6, 1, () => { k.f('M-8 4C-10 -12 -7 -28 1 -38C10 -44 26 -40 31 -28C24 -26 15 -26 11 -20C9 -12 9 -4 8 4Z', [BUN[0], BUN[1], -42, 4]); k.d('M-3 0C-4 -10 -2 -22 4 -31C9 -34 14 -34 18 -32C10 -29 6 -20 4 0Z', '#ff9fae'); });
  k.f('M-28 2C-30 -16 -16 -25 1 -25C19 -25 33 -16 31 2C30 17 16 25 2 25C-13 25 -27 17 -28 2Z', [BUN[0], BUN[1], -25, 25]); k.f('M-9 -24C-8 -31 0 -33 3 -29C7 -34 15 -30 13 -24C8 -20 -3 -20 -9 -24Z', '#fffaf0', 1.500);
  facing(k, r, () => { blush(k, -18, 25, 9, 6, '#ff6f8a', .5); const m = r.mood, B = STRONG[m], e = B ? 6.400 : 5.600; eye(k, -9, 0, e, m, r.blink, '#8a3fd0'); eye(k, 18, 0, e, m, r.blink, '#8a3fd0'); B ? brows(k, -10, 19, -12, 6.500, m, '#7a4527', 1.200) : brows(k, -9, 18, -11, 4.500, m, '#a9784f');
  k.d('M1.500 7C2 5 9 5 9.500 7C9 10 7 11 5.500 11C4 11 2 10 1.500 7Z', '#ff5f7e'); mouth(k, 5.500, B ? 13 : 12.500, B ? 6.200 : 4.500, r.mouth || m); if (!B || m === 'awe') k.d('M3 14.500L8 14.500L7.500 18.500L3.500 18.500Z', '#ffffff'); else if (m === 'proud' || m === 'sly') k.d('M4 17.500L9 17.500L8.500 21.500L4.500 21.500Z', '#ffffff'); });
}
const yarn = (k, r, t) => { k.light(0, 0, 34 + r.glow * 16, '#c77bff', .4 + r.glow * .14); k.f(ell(0, 0, 9.500), ['#ffd6ff', '#9a3fe0', -9, 9]); k.at(0, 0, t * 1.600, 1, () => k.l('M-8 -3Q0 -8 8 -3M-9 2Q0 -3 9 2M-6 6Q0 2 7 5', '#fff0ff', 1.700)); };
HEROES.purl = (k, r, o) => wrap(k, r, () => {
  k.f(ell(-20, -16, 8.500), ['#ffffff', '#f0cfae', -24, -8]); feet(k, r, '#f6dcbc', '#c99a6e', .95, 10); arm(k, -13, -36, .35 + r.la, '#7a45c9', '#fff3e2', 14);
  k.f('M-15 -44C-22 -28 -27 -16 -26 -9C-14 -4 14 -4 27 -9C27 -18 20 -32 15 -44Z', ['#a45cf0', '#4f249c', -44, -5]); k.d('M-26 -13C-14 -8 14 -8 27 -13L27 -9C14 -4 -14 -4 -26 -9Z', '#ffd45e'); for (const [x, y, q] of [[-13, -20, 3], [3, -17, 2.400], [15, -23, 2.800], [-6, -30, 2]]) k.d(`M${x} ${y - q}L${x + q * .35} ${y - q * .35}L${x + q} ${y}L${x + q * .35} ${y + q * .35}L${x} ${y + q}L${x - q * .35} ${y + q * .35}L${x - q} ${y}L${x - q * .35} ${y - q * .35}Z`, '#ffe9a0');
  k.at(2, -67 + r.hy + r.bob, r.head, 1, () => bunHead(k, r));
  k.f('M-19 -48C-9 -40 13 -40 23 -48C27 -43 25 -37 20 -35C9 -30 -8 -31 -17 -36C-22 -39 -22 -45 -19 -48Z', ['#ff86b8', '#c9327f', -48, -32]); k.l('M-14 -41L-11 -36M-6 -39L-4 -34M3 -38L4 -33M12 -39L12 -34M20 -42L18 -37', '#ffc0dc', 1.700);
  k.at(15, -37, r.ra * .8, 1, () => { k.at(7, 12, .5 + (r.swing || 0) * .8 - (r.cast || 0) * .2, 1, () => { k.l('M0 12L0 -30', '#ffe6b0', 3.600, 1); k.f(ell(0, 14, 3.600), '#ff5f8e'); k.at(0, -36, 0, 1 + (r.cast || 0) * .35, () => yarn(k, r, o.t)); }); arm(k, 0, 0, -.5, '#8a50d8', '#fff3e2', 11); });
});

// ---- Brass: a very large bear in a leather apron, forge goggles and a mallet, with a tiny chair in his pocket
const BEAR = ['#d08a4e', '#7e4024'];
function bearHead(k, r) {
  for (const s of [-1, 1]) k.at(s * 23, -20, s * r.ear, s, () => { k.f(ell(2, 0, 11.500), [BEAR[0], BEAR[1], -11, 11]); k.d(ell(2, 1, 6.500), '#ffc08a'); }, 1);
  k.f('M-35 2C-37 -18 -20 -28 2 -28C24 -28 40 -18 38 2C37 20 20 28 2 28C-17 28 -34 20 -35 2Z', [BEAR[0], BEAR[1], -28, 28]);
  // The goggles have a life of their own: they jump when he does, slip when he is worn out, and r.goggles (0 to 1) pulls them down over his eyes.
  const m = r.mood, B = STRONG[m], g = r.goggles || 0, set = () => k.at(0, B ? SLIP[m] || -4 : 0, m === 'tired' ? .07 : m === 'ow' ? -.1 : 0, 1, () => {
    if (k.pass) k.at(0, g * 15, 0, 1, () => k.f('M-32 -13C-14 -20 18 -20 35 -13L34 -20C18 -28 -14 -28 -31 -20Z', '#4a2a1e', 1.500)); for (const [x, to] of [[-10, -11], [15, 24]]) k.at(x + (to - x) * g, -21 + 17 * g, 0, 1 + .42 * g, () => { if (k.pass) k.f(ell(0, 0, 9.500, 8), ['#ffd970', '#b8671f', -8, 8], 2); k.d(ell(0, 0, 6.300, 5), ['#7ff0e2', '#1d7f8c', -5, 5]); k.d(ell(-2, -2, 2, 1.200), '#ffffff', .9); });
  });
  if (g < .3) set();
  facing(k, r, () => { k.d('M-16 12C-16 2 -6 -1 7 -1C20 -1 29 3 28 12C27 21 17 25 7 25C-5 25 -16 21 -16 12Z', ['#ffe6c2', '#eab07a', -1, 25]); blush(k, -24, 33, 8, 5.500); const e = B ? 5.800 : 4.700; if (g < .7) { eye(k, -10, -3, e, m, r.blink, '#5a2a12'); eye(k, 23, -3, e, m, r.blink, '#5a2a12'); B ? brows(k, -12, 25, m === 'tired' ? -9 : -12, 7.500, m, '#35150b', 1.450) : brows(k, -11, 24, -11, 5, m === 'calm' ? 'worried' : m, '#5a2a18'); }
  k.d('M-1 4C-1 0 15 0 15 4C15 9 10 12 7 12C4 12 -1 9 -1 4Z', N); k.d(ell(4, 3.500, 2.400, 1.300), '#ffffff', .8); mouth(k, 7, 15, B ? 7.200 : 6, r.mouth || m); }, .8);
  if (g >= .3) set();
  if (r.hum) k.at(-42 - 8 * wave(r.hum * 7), -14 - 34 * r.hum, .2 * wave(r.hum * 9), 1, () => { k.l('M3 4L3 -14Q9 -12 11 -6', '#fff3d7', 3.400, 1); k.f(ell(-1, 5, 5.200, 4), '#fff3d7'); }); // a note of whatever he is humming
}
const SLIP = { shock: -9, awe: -8, tired: -1, ow: -3, worried: -3 };
HEROES.brass = (k, r, o) => wrap(k, r, () => {
  feet(k, r, '#6a3720', '#3d2016', 1.25, 16); arm(k, -28, -46, .3 + r.la, BEAR[0], '#6a3720', 21, 15);
  k.f('M-29 -56C-38 -36 -36 -14 -28 -8C-10 -3 14 -3 30 -8C39 -16 39 -38 30 -56Z', [BEAR[0], BEAR[1], -56, -4]); k.f('M-19 -50C-22 -34 -24 -18 -21 -9C-8 -5 14 -5 24 -9C27 -20 24 -36 21 -50Z', ['#8a4f86', '#4b2558', -50, -6], 2); k.l('M-19 -50L-24 -58M21 -50L26 -58', '#ffcf5e', 3.600); k.f('M-8 -30L14 -30L13 -13L-7 -13Z', '#a868a2', 1.600); stitch(k, 'M-6 -16L12 -16'); k.f('M-2 -40L8 -40L8 -31L-2 -31Z', '#fff8e6', 1.500); k.l('M-2 -31L-2 -25M8 -31L8 -25', '#fff8e6', 2.200); k.d(ell(3, -36, 2), '#5aa9e0');
  k.at(3, -80 + r.hy + r.bob, r.head, 1, () => bearHead(k, r));
  k.at(30, -48, r.ra * .85, 1, () => { k.at(7, 18, .35 + (r.swing || 0) * .8, 1, () => { k.l('M0 18L0 -38', '#b87a42', 5, 1); k.f('M-19 -62C-19 -66 19 -66 19 -62L19 -38C19 -34 -19 -34 -19 -38Z', ['#ffe08a', '#b0651f', -64, -36]); k.d('M-19 -58L-12 -58L-12 -42L-19 -42ZM12 -58L19 -58L19 -42L12 -42Z', '#8a4a18', .6); k.d('M-10 -62L10 -62L10 -59L-10 -59Z', '#ffffff', .5); }); arm(k, 0, 0, -.3, BEAR[0], '#6a3720', 16, 14); });
  if (r.brace) { k.f('M34 -62C46 -56 50 -44 48 -28C46 -14 42 -8 34 -4Z', ['#ffd970', '#b0651f', -62, -4]); }
});

// ---- Nim: an egg-shaped owl in spectacles, minute book under one wing, silver bell in the other
const OWL = ['#d79be8', '#6f3f9e'];
// Ear tufts do the work of ears: 1 is bolt upright, -1 hangs. In steps, so few shapes are kept.
const TUFT = { shock: 1.2, awe: 1, shout: .6, proud: .8, focus: -.4, grit: -.8, worried: -.8, ow: -1.2, tired: -1.4 };
function owlHead(k, r) {
  const m = r.mood, B = STRONG[m], n = Math.round(clamp((TUFT[m] || 0) - r.ear * 1.7, -1.6, 1.6) * 5) / 5, ty = -36 - n * (n > 0 ? 9 : 11), out = n < 0 ? n * -7 : n * -3, s = Math.round((r.specs || 0) * 10);
  k.f(n ? `M-31 6C-34 -6 -32 -22 ${-36 - out} ${ty}C-24 -34 -15 -29 -8 -27C-2 -28 6 -28 12 -27C19 -29 28 -34 ${40 + out} ${ty}C36 -22 38 -6 35 6C32 21 18 27 2 27C-14 27 -28 21 -31 6Z` : 'M-31 6C-34 -6 -32 -22 -36 -36C-24 -34 -15 -29 -8 -27C-2 -28 6 -28 12 -27C19 -29 28 -34 40 -36C36 -22 38 -6 35 6C32 21 18 27 2 27C-14 27 -28 21 -31 6Z', [OWL[0], OWL[1], -36, 26]);
  k.d('M3 -20C-8 -28 -30 -18 -28 2C-26 18 -10 23 3 14C16 23 32 18 33 2C35 -18 13 -28 3 -20Z', ['#fff4e6', '#f3cfe6', -22, 20]); k.d('M3 -20C0 -24 -3 -27 -8 -27C-2 -28 6 -28 12 -27C8 -26 5 -24 3 -20Z', '#4b2a78');
  facing(k, r, () => { const shut = r.blink || SHUT[m];
    for (const x of [-11, 18]) { if (k.pass && !s) k.f(ell(x, -1, 12.500), '#ffcf5e', 2.200); k.d(ell(x, -1, 9.800), shut ? '#e6b9ee' : LID[m] ? '#a765c4' : '#fffdf0'); if (!shut && LID[m]) k.d(lidded(x, -1, 9.800, 9.800, m), '#fffdf0'); pupil(k, r, () => eye(k, x + 1, -.5, B && !LID[m] ? 6.800 : 6, m, r.blink, '#ff9a2e')); if (!shut && !LID[m]) k.l(`M${x - 6} -5Q${x - 3} -9 ${x + 1} -9`, '#ffffff', 1.800); }
    if (!s) k.l('M1.500 -1Q3.500 -4 5.500 -1', '#b8671f', 3);
    B ? brows(k, -13, 21, -19, 8.500, m, '#3b1c66', 1.450) : brows(k, -12, 20, -18, 6, m === 'calm' ? 'x' : m, '#4b2a78');
    const gape = GAPE[m]; if (gape && k.pass) { k.f(ell(3.500, 11 + gape[1] * .5, gape[0], gape[1]), N, 0); k.d(ell(3.500, 11 + gape[1] * 1.050, gape[0] * .62, gape[1] * .34), '#ff7f7a'); }
    if (k.pass) k.at(3.500, 4, m === 'ow' ? .3 : m === 'grit' ? -.1 : 0, gape ? 1.120 : 1, () => k.f(gape ? 'M-6 2C-4 -2 4 -2 6 2C5 7 2 10 0 11C-2 10 -5 7 -6 2Z' : 'M-5.500 2C-3.500 -1 3.500 -1 5.500 2C4.500 8 1.500 12 0 13C-1.500 12 -4.500 8 -5.500 2Z', ['#ffd84f', '#f0852a', 0, 13], 1.800));
    if (m === 'happy' || m === 'laugh') k.d('M0 12Q3.500 21 7 12Z', N); else if (m === 'grit' || m === 'focus') k.l('M-1 9.500L8 8.500', '#8a3f14', 2.200); else if (m === 'proud' || m === 'sly') k.l('M-6 14Q-2 20 3.500 18Q11 20 15 11', N, 2.600);
    if (s) { for (const [c, w] of [[INK, 5.600], ['#ffcf5e', 3]]) { for (const x of [-11, 18]) k.l(ell(x, -1 + s, 11.200), c, w); k.l(`M0 ${s - 1}Q3.500 ${s - 4} 7 ${s - 1}`, c, w); } }
    if (r.glint) for (const x of [-11, 18]) k.d(`M${x - 9 + 12 * r.glint} -9L${x - 4 + 12 * r.glint} -9L${x - 9 + 12 * r.glint} 7L${x - 13 + 12 * r.glint} 7Z`, '#ffffff', .85);
  }, .7);
}
const GAPE = { shout: [8.500, 9], awe: [5.500, 5.500], shock: [4.500, 6.500], tired: [5.500, 4] };
const wing = (k, x, a, s) => k.at(x, -44, a, s, () => { k.f('M-5 -3C8 -7 13 4 12 18C11 30 5 37 -2 39C-3 35 -4 32 -5 32C-9 20 -10 6 -5 -3Z', ['#b26fd0', '#5a2f8e', -5, 39]); k.d('M-3 16C1 20 6 20 10 16C9 26 5 32 0 34C-2 28 -3 22 -3 16Z', '#e2a8ee', .7); }, 1);
HEROES.nim = (k, r, o) => wrap(k, r, () => {
  for (const [x, a] of [[-10, r.ll], [12, r.rl]]) k.at(x, -9, a, 1, () => k.f('M-3 -5L3 -5L4 3L12 8L-9 8L-4 3Z', ['#ffd84f', '#e07a1f', -5, 8]));
  k.at(-20, -16, .3 + r.tail, 1, () => k.f('M6 -8L-16 -2L-14 4L-18 8L-10 12L8 6Z', [OWL[1], '#3f2370', -8, 12]));
  k.f('M-24 -52C-33 -34 -30 -14 -18 -7C-6 -3 10 -3 21 -7C33 -15 35 -35 27 -52Z', [OWL[0], OWL[1], -52, -4]); k.d('M-12 -48C-20 -32 -16 -14 -8 -8L14 -8C22 -14 25 -32 18 -48Z', '#ffeede'); for (const [x, y] of [[-6, -34], [4, -34], [14, -34], [-9, -25], [0, -25], [9, -25], [17, -25], [-5, -16], [4, -16], [12, -16]]) k.l(`M${x - 3.500} ${y - 2}Q${x} ${y + 3} ${x + 3.500} ${y - 2}`, '#c98ad0', 2);
  k.at(1, -70 + r.hy + r.bob, r.head * 1.500, 1, () => owlHead(k, r)); k.f('M-18 -48C-6 -42 12 -42 22 -48L22 -42C12 -36 -6 -36 -18 -42Z', ['#2f9fb0', '#1a5f78', -48, -37], 2); k.f('M-2 -42L10 -42L4 -35Z', '#ffcf5e', 1.500);
  k.at(-24, -44, .25 + r.la * .8, 1, () => { k.at(2, 26, -.25, 1, () => { k.f('M-11 -11L11 -11L11 13L-11 13Z', ['#e8584f', '#9a2a45', -11, 13]); k.d('M-8 -8L-6 -8L-6 11L-8 11Z', '#ffcf5e'); k.d('M-3 -5L8 -5L8 1L-3 1Z', LINEN); }); }); wing(k, -24, .15 + r.la * .8, 1);
  k.at(27, -44, -.25 + r.ra, 1, () => { k.at(6, 37, -(r.lean + r.ra - .25) * .75 + wave(o.t * (r.cast ? 30 : 2)) * (r.cast ? .4 : .08), 1, () => { k.light(0, 10, 26 + r.glow * 26, '#bfe6ff', .35 + r.glow * .25); k.l('M0 -8L0 0', '#8a4a18', 4, 1); k.f('M0 -2C8 -2 8 8 12 14L-12 14C-8 8 -8 -2 0 -2Z', ['#ffffff', '#7fb6dc', -2, 14]); k.f(ell(0, 16, 3.500), '#ffcf5e'); }); }); wing(k, 27, -.25 + r.ra, -1);
});
const HEADS = { sorrel: foxHead, kit: coonHead, purl: bunHead, brass: bearHead, nim: owlHead, moss: (k, r) => { frogHead(k, r); lilyHat(k, r); } };
root.ArtHeroes = { HEROES, HEADS, LID, frogHead, lilyHat, can, yarn, foxHead, rig, eye, brows, mouth, blush, feet, arm, wing, stitch, shield, lantern, OFF: { sorrel: 0, moss: 1.3, kit: 2.1, purl: 3.7, brass: 4.4, nim: 5.2 } };
})(typeof window === 'undefined' ? globalThis : window);
