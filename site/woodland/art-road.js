// The five surprises on the road: a polite bramble knight, three ducklings, a fallen star, a runaway pie cart and a very fine hat.
(function (root) {
'use strict';
const { TAU, INK, P, ell, disc, oval, halo, clamp, ease, wave, bump } = root.ArtKit, AB = root.ArtBoard, { CAST, PARTS: { hollow } } = root.ArtCast, { PROP } = AB, M = root.ArtMove, { WEAPON, OFF } = root.ArtGear, H = root.ArtHeroes, N = '#0f1720', mixr = (a, b, u) => a + (b - a) * u, lite = () => root.Art.lite | 0;

// ---- acts of their own: a bow comes up again by the end, a kneel stays down.
Object.assign(M.COUNT, { bow: 9, kneel: 6 }); Object.assign(M.OLD, { bow: 'idle', kneel: 'idle' });
M.BIG.knight = 1.16; M.TALL.knight = 106; M.BOX.knight = [320, 250, 170, 180];
M.TALL.duckling = 38; M.BOX.duckling = [100, 84, 48, 66];

const leaf = (k, x, y, a, z, c = ['#a8dc62', '#4f9440']) => k.at(x, y, a, z, () => { k.f('M0 0C-9 -7 -8 -19 0 -27C8 -19 9 -7 0 0Z', [c[0], c[1], -27, 0], 2); k.l('M0 -3V-20', '#2f6a35', 1.8); });
const prick = (k, x, y, a, z = 1) => k.at(x, y, a, z, () => k.f('M-4 1L0 -13L4 1Z', '#ffe2c0', 1.6));
const berry = (k, x, y, z = 1) => k.at(x, y, 0, z, () => { k.f(ell(0, 0, 10.5, 9.5), '#3d2168', 2); if (!k.pass) return; for (const [a, b] of [[-5, -3], [1, -5], [6, -1], [-3, 3], [3, 3]]) { k.d(ell(a, b, 3.6), '#6f43a8'); k.d(ell(a - 1, b - 1.2, 1.2), '#e4ccff'); } });
CAST.knight = (k, r, o) => {
  const p = o.p || 0, bow = o.act === 'bow' ? ease(clamp(p * 3)) * (1 - ease(clamp((p - .72) / .28))) : 0, kn = o.act === 'kneel' ? ease(clamp(p * 1.4)) : 0, cheer = o.act === 'cheer';
  const arm = mixr(mixr(r.arm, 1.5, bow), -1.15, kn), wep = mixr(mixr(r.wep, 2.3, bow), Math.PI, kn), la = mixr(mixr(cheer ? r.la : -.5 + r.la * .8, -1.05, bow), -1.2, kn);
  k.at(r.x, r.y, r.rot, 1, () => k.at(0, 0, r.lean * .8, 1, () => {
    // legs: two bramble canes in little boots
    if (kn) { k.l(`M-10 -24L${-14 - kn * 8} ${-9 + kn * 3}`, '#6a9a48', 9, 1); k.f(`M${-34 - kn * 6} -8H${-14}V2H${-34 - kn * 6}Z`, ['#8a94a8', '#4b5468', -8, 2], 2); k.l('M10 -22L20 -15L19 -5', '#6a9a48', 9, 1); k.f('M10 -8H24C32 -7 33 2 28 2H10Z', ['#c4ccd8', '#6d778c', -8, 2], 2); }
    else for (const [x, a] of [[-11, r.ll], [11, r.rl]]) k.at(x, -22, a * .7, 1, () => { k.l('M0 0V14', '#6a9a48', 9, 1); k.f('M-8 11H7C15 12 16 22 11 22H-8Z', ['#c4ccd8', '#6d778c', 11, 22], 2); });
    k.at(0, -20 + kn * 7, bow * .62 + kn * .1, 1, () => {
      k.at(-10, -34, r.cape * .6 + .12 - bow * .5, 1, () => { k.f('M-6 -4C-24 6 -28 22 -24 32L-16 28L-14 42L-4 35L4 44L8 32L16 34C18 18 14 4 10 -4Z', ['#ff9a4a', '#c2402f', -4, 44]); k.l('M0 0L-6 34M-2 12L-17 20M-2 18L9 26', '#7f2420', 2); });
      k.at(-15, -30, la, 1, () => { k.l('M0 0L3 17', '#6a9a48', 8, 1); prick(k, -3, 9, -1.4, .7); k.at(4, 19, 0, 1, () => { if (bow > .3 || kn > .3 || cheer) k.f(ell(0, 0, 6), '#f4f0e4', 2); else { k.f(ell(0, 0, 14.5), ['#ff8fa8', '#c23d64', -14, 14]); k.l(ell(0, 0, 10), '#8f2448', 2); for (const [a, b] of [[-3.5, -3.5], [3.5, -3.5], [-3.5, 3.5], [3.5, 3.5]]) k.d(ell(a, b, 1.8), '#4a1428'); k.l('M-3.500 -3.500L3.500 3.500M3.500 -3.500L-3.500 3.500', '#ffe2c0', 1.6); } }); });
      k.f('M-19 2C-27 -10 -24 -28 -13 -36H13C24 -28 27 -10 19 2C8 9 -8 9 -19 2Z', ['#7fb552', '#35663a', -36, 6]); k.l('M-21 -8C-8 -20 8 2 21 -12M-19 -24C-6 -12 8 -34 20 -22', '#a9d877', 4); for (const [x, y, a] of [[-24, -14, -1.5], [23, -18, 1.4], [-20, -27, -1.1]]) prick(k, x, y, a, .8);
      if (!k.back) { k.f('M-9 -30L10 -30L8 -7L0 0L-8 -7Z', ['#fff6dc', '#e2c48a', -30, 0], 2); k.f('M0 -8C-9 -15 -7 -23 0 -19C7 -23 9 -15 0 -8Z', '#e0485a', 1.4); }
      k.f('M-20 -1H20V5H-20Z', '#7a4a2a', 1.8);
      berry(k, -17, -34); berry(k, 17, -34, 1.05);
      k.at(1, -36, r.head + bow * .25 + kn * .3 + (cheer ? wave(o.t * 7) * .08 : 0), 1, () => { k.f('M-19 -6C-21 -28 23 -28 21 -6C15 4 -13 4 -19 -6Z', ['#5f8f48', '#274f35', -26, 2]); hollow(k, -5, -9, 5, 6.5, '#ffd97a', r); hollow(k, 11, -9, 5, 6.5, '#ffd97a', r);
        if (!k.back) k.f('M3 0C-3 -7 -12 -5 -18 3C-10 4 -4 5 3 2C10 5 17 4 25 3C18 -5 9 -7 3 0Z', '#f0c884', 1.8); // the moustache
        k.at(-1, -10, -.06, 1, () => {
        k.f('M-22 -16L-16 -46C-12 -55 16 -55 19 -46L25 -16C12 -10 -10 -10 -22 -16Z', ['#f4f8fc', '#8494aa', -54, -12]); if (k.pass) for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) k.d(ell(-13 + x * 7.2 + (y % 2) * 1.6, -44 + y * 7, 1.9), '#66768f'); k.d('M-15 -45C-12 -51 -6 -52 -4 -52L-9 -16L-17 -18Z', '#ffffff', .55); k.f('M-26 -18C-10 -11 14 -11 29 -18L28 -11C14 -5 -10 -5 -25 -11Z', ['#ffe39a', '#c98a34', -18, -5], 2);
        k.at(1, -53, r.cape * .3 - .1, 1, () => { k.l('M0 0C-4 -14 -20 -14 -26 -5M0 0C-2 -20 -18 -24 -29 -18M0 0C2 -12 -8 -20 -17 -27', '#ef4f5f', 4.5, 1); k.f(ell(0, 0, 4.5), '#ffd35a', 1.6); }); }); });
      k.at(17, -29, arm - bow * .62, 1, () => { k.l('M0 0V16', '#6a9a48', 8, 1); prick(k, 3, 7, 1.4, .7); k.at(0, 18, wep - arm, 1, () => { k.f('M-4.500 0L-3 -44C-2 -56 3 -62 7 -66C6 -54 5 -46 5 0Z', ['#fff2dc', '#e0708a', -66, 0], 2); k.l('M1 -6L2 -48', '#ffffff', 2); prick(k, 5, -24, 1, .7); k.f('M-13 -3C-5 -9 7 -9 14 -3C7 4 -6 4 -13 -3Z', ['#ffe39a', '#c98a34', -8, 3], 2); k.f(ell(0, 4, 6.500), '#f4f0e4', 2); }); });
    });
  }, r.sq));
};
CAST.duckling = (k, r, o) => { const run = o.act === 'run', s = run ? wave(o.t * 9) : 0, up = o.act === 'cheer' ? Math.abs(wave(o.t * 7)) * 9 : run ? Math.abs(s) * 2.5 : 0, flap = o.act === 'cheer' ? wave(o.t * 14) * .7 + .6 : run ? .25 + s * .15 : 0;
  k.at(0, r.rot ? -6 : 0, r.rot + s * .1, 1, () => { for (const [x, q] of [[-4, 1], [5, -1]]) k.at(x, -6, s * q * .7, 1, () => { k.l('M0 0V4', '#e87a24', 3); k.f('M-3 4H6L4 7H-3Z', '#ff9a3a', 1.2); });
    k.at(0, -up, 0, 1, () => { k.f('M-18 -17C-14 -22 -12 -18 -8 -18C0 -21 11 -18 12 -11C11 -3 -10 -2 -14 -9Z', ['#ffe768', '#eba52c', -20, -3], 1.6); k.at(-3, -13, -flap, 1, () => k.f('M4 -3C-4 -5 -11 -1 -13 4C-6 6 3 5 4 -3Z', '#ffd040', 1.4));
      k.at(7, -25 + wave(o.t * 2.4) * .7, run ? .08 : 0, 1, () => { k.l('M-2 -10C-4 -15 0 -17 2 -16', '#ffd040', 2.6); k.f(ell(0, 0, 11.5, 10.5), ['#fff08a', '#f6bd3c', -11, 10], 1.6); if (k.back) return; k.f(o.act === 'cheer' ? 'M8 -3L18 -5L12 1L17 5L8 4Z' : 'M8 -2C14 -4 18 -1 19 1C15 4 11 4 8 3Z', ['#ffa53a', '#e8641f', -4, 5], 1.3); k.d(ell(4, -3, 2.4, 3), N); k.d(ell(4.8, -4.2, .9), '#ffffff'); k.d(ell(0, 3, 2.6, 1.7), '#ff9a6a', .7); }); }); }); };

// ---- things. A square is 100 units, feet at 0,0.
const pts = (R, q, n = 5, a0 = -Math.PI / 2) => Array.from({ length: n * 2 }, (_, i) => { const a = a0 + i * Math.PI / n, r = i % 2 ? q : R; return [Math.cos(a) * r, Math.sin(a) * r]; }), round = L => { let d = ''; const n = L.length; for (let i = 0; i < n; i++) { const [x, y] = L[i], a = L[(i + n - 1) % n], b = L[(i + 1) % n], c = i % 2 ? .1 : .26, s = [x + (a[0] - x) * c, y + (a[1] - y) * c], e = [x + (b[0] - x) * c, y + (b[1] - y) * c]; d += `${i ? 'L' : 'M'}${s[0].toFixed(1)} ${s[1].toFixed(1)}Q${x.toFixed(1)} ${y.toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)}`; } return d + 'Z'; };
const STAR = round(pts(56, 29)), INNER = round(pts(40, 21));
PROP.star = (k, o) => {
  const t = o.t || 0, q = o.open ? 1 : clamp(o.k || 0), beat = q >= 1 ? .5 + .5 * wave(t * 4) : 0;
  const face = () => { if (o.open) return; if (q < 1) { k.l('M-16 -5Q-10 0 -4 -5M6 -5Q12 0 18 -5', N, 3.4); k.l('M-3 8Q1 11 5 8', N, 3); } else { for (const x of [-10, 12]) { k.d(ell(x, -5, 4.2, 5.6), N); k.d(ell(x + 1.4, -7, 1.6), '#ffffff'); } k.l('M-6 7Q1 15 9 7', N, 3.2); } for (const x of [-20, 22]) k.d(ell(x, 5, 5, 3), '#ff8a7a', .3 + q * .4); };
  const body = () => { k.f(STAR, ['#a9b6d6', '#55608c', -56, 50]); k.d(INNER, '#bcc8e4', .45);
    if (q > 0 && k.pass) { const g = k.g; g.save(); g.beginPath(); const y = 50 - q * 108; g.moveTo(-80, 80); g.lineTo(-80, y); for (let x = -80; x <= 80; x += 16) g.lineTo(x, y + (q < 1 ? wave(t * 3 + x * .08) * 3 : 0)); g.lineTo(80, 80); g.closePath(); g.clip(); k.d(STAR, ['#fff3a0', '#ff9f38', -56, 50]); k.d(INNER, '#fff8cc', .55 + beat * .3); g.restore(); } k.d('M-14 -30L-3 -45L1 -30L-6 -20Z', '#ffffff', .6); };
  if (k.pass && q > 0) halo(k.g, 0, -58, 70 + q * 50, '#ffd35a', q * (.5 + beat * .2), true);
  k.f('M-46 1C-44 -10 -28 -13 -18 -11L18 -12C32 -13 46 -8 47 1C26 8 -24 8 -46 1Z', ['#8a6048', '#4a3030', -13, 6], 2);
  if (o.open) { // opened out flat like a flower, with its light standing up in the middle
    k.at(0, -20, .1, 1.25, () => { k.f(STAR, ['#ffe27a', '#f08a30', -56, 50]); k.d(INNER, '#fffbe0', .9); }, .62);
    if (k.pass) { const g = k.g, R = g.createRadialGradient(0, -30, 8, 0, -30, 104); R.addColorStop(0, 'rgba(255,250,200,.9)'); R.addColorStop(1, 'rgba(255,230,120,0)'); g.fillStyle = R; if (lite() < 2) for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .34 + wave(t + i) * .04; g.beginPath(); g.moveTo(0, -24); g.lineTo(Math.cos(a - .1) * 108, -24 + Math.sin(a - .1) * 108); g.lineTo(Math.cos(a + .1) * 108, -24 + Math.sin(a + .1) * 108); g.fill(); } }
    k.at(0, -56 + wave(t * 2) * 4, 0, 1, () => { k.f(ell(0, 0, 15), ['#ffffff', '#ffe58a', -15, 15], 2); k.d(ell(-4, -5, 4, 3), '#ffffff'); }); if (lite() < 1) for (let i = 0; i < 6; i++) { const u = (t * .6 + i / 6) % 1; k.at(wave(i * 5) * 34, -30 - u * 74, t + i, bump(u), () => k.d('M0 -8L2 -2L8 0L2 2L0 8L-2 2L-8 0L-2 -2Z', '#fff6c0')); }
  } else k.at(0, -54, .2 + (q >= 1 ? wave(t * 14) * .02 * beat : 0), 1, () => { body(); face(); });
  k.f('M-50 3C-48 -9 -34 -13 -26 -6C-18 -15 -4 -13 0 -5C8 -14 24 -14 28 -5C38 -11 50 -5 51 3C28 10 -28 10 -50 3Z', ['#a87a58', '#5a3a30', -14, 8], 2); k.l('M-32 0l8 -3M14 1l9 -4', '#d0a078', 2.4);
};
const pie = (k, x, y, c, z = 1) => k.at(x, y, 0, z, () => { k.f('M-19 -2C-16 -17 16 -17 19 -2Z', ['#ffd98a', '#d9863a', -14, 0], 2); k.d(ell(0, -8, 5, 2.4), c); k.l('M-10 -7l3 -3M10 -7l-3 -3', '#a85a24', 2); k.f('M-22 -4H22L16 7H-16Z', ['#e8eef4', '#8b9aac', -4, 7], 2); });
PROP['pie-cart'] = (k, o) => {
  const t = o.t || 0, go = !o.stopped, a = o.roll || 0, j = go ? wave(a * 3) * 2 : 0, L = lite(); if (!k.pass) oval(k.g, 0, 2, 82, 12, 'rgba(8,20,26,.3)');
  k.at(0, 0, 0, o.face === -1 ? -1 : 1, () => {
    if (go && k.pass && L < 2) k.l(`M-96 -${64 + j}h-26M-92 -38h-38M-96 -16h-20`, '#ffffff', 5);
    const wheel = x => k.at(x, -21, a, 1, () => { k.f(ell(0, 0, 21), ['#c98a50', '#7a4a2a', -21, 21]); k.f(ell(0, 0, 14), '#4a2c20', 1.6); k.l('M-14 0H14M0 -14V14M-10 -10L10 10M10 -10L-10 10', '#e8b87a', 4); k.f(ell(0, 0, 5.5), '#ffd35a', 1.6); });
    k.l('M-66 -46L-90 -58', '#b9783f', 7, 1); k.f(ell(-91, -59, 5), '#ffd35a', 1.8);
    k.at(0, j, go ? wave(a * 2) * .025 : 0, 1, () => {
      for (const x of [-60, 60]) k.l(`M${x} -48V-92`, '#b9783f', 6, 1);
      for (const [x, c] of [[-38, '#b8324a'], [0, '#7a3fa0'], [38, '#e8663a']]) pie(k, x, -53 + (go ? wave(a * 3 + x) * 2.5 : 0), c, .92);
      k.f('M-72 -48H72L64 -22H-64Z', ['#e86a5a', '#a02f42', -48, -22]); k.l('M-68 -36H68', '#ffe0a0', 4); k.f('M-14 -41H14V-26H-14Z', '#fff3d7', 1.8); k.l('M-7 -31C-7 -39 7 -39 7 -31Z', '#c4602f', 2.6);
      k.f('M-70 -84L-62 -100H62L70 -84Z', ['#fff6e0', '#e6cfa8', -100, -84]); if (k.pass) for (let x = -52; x < 60; x += 28) k.d(`M${x - 8} -100H${x + 6}L${x + 7} -84H${x - 10}Z`, '#5fb8c4'); let d = 'M-70 -85'; for (let i = 0; i < 5; i++) d += 'c2 13 26 13 28 0'; k.f(d + 'Z', '#fff6e0', 2);
      // a mouse, white with flour
      k.at(go ? -6 : 0, -100 - (go ? Math.abs(wave(a * 3)) * 4 : 0), go ? -.12 : 0, 1, () => { k.l(go ? 'M-14 -5C-30 -8 -30 -22 -42 -20' : 'M-14 -5C-28 -4 -30 -16 -22 -20', '#ffb0b0', 4, 1);
        k.f('M-15 1C-19 -18 -8 -26 2 -26C13 -26 19 -16 16 1Z', ['#ffffff', '#cfc4c8', -26, 1]); if (go) { for (const s of [-1, 1]) k.at(s * 13, -19, s * .5 + wave(t * 26 + s) * .18, 1, () => { k.l('M0 0V-21', '#f4ecec', 6, 1); k.f(ell(0, -23, 4.5), '#ffc4c0', 1.5); }); } else for (const s of [-1, 1]) { k.l(`M${s * 13} -17L${s * 20} -9L${s * 10} -5`, '#f4ecec', 6, 1); k.f(ell(s * 10, -5, 4), '#ffc4c0', 1.5); }
        k.at(3, -34, go ? wave(t * 22) * .05 : -.12, 1, () => { for (const s of [-13, 12]) { k.f(ell(s, -13, 9.5), '#f4ecec'); k.d(ell(s, -13, 5.5), '#ffb0b0'); } k.f('M-17 0C-18 -16 14 -20 18 -4L26 4C20 11 -12 14 -17 0Z', ['#ffffff', '#d8ced2', -16, 11]); k.f(ell(26, 3, 3.4), '#ff8a90', 1.4);
          if (go) { for (const x of [-3, 12]) { k.f(ell(x, -4, 6.4, 7.4), '#ffffff', 1.8); k.d(ell(x + 1, -3, 2.1), N); } k.f(ell(9, 8, 4.5, 4), '#7a2438', 1.6); } else { k.l('M-7 -3Q-3 -8 1 -3M8 -3Q12 -8 16 -3', N, 3); k.l('M3 5Q9 11 16 5', N, 2.8); } k.f('M-12 -15C-20 -28 -4 -33 2 -28C8 -34 22 -28 15 -15C6 -12 -4 -12 -12 -15Z', ['#ffffff', '#d9d0e0', -32, -13], 2); }); });
    });
    wheel(-42); wheel(42);
    if (!go && k.pass && L < 2) for (let i = 0; i < (L ? 2 : 4); i++) { const u = (t * .45 + i / 4) % 1, x = -44 + i * 29; k.d(ell(x + wave(u * 6 + i) * 6, -66 - u * 34, 5 + u * 8), '#ffffff', bump(u) * .6); }
  }, 1);
};
PROP.hat = (k, o) => { const t = o.t || 0, sway = wave(t * 2) * .05;
  k.f('M-28 3C-24 -6 -25 -17 -25 -24H25C25 -15 26 -5 33 3C18 9 -16 9 -28 3Z', ['#9a7050', '#4f3530', -24, 6]); k.f(ell(0, -24, 25, 8), '#e8c08a', 2); k.l(ell(0, -24, 14, 4), '#a87a4a', 2);
  k.at(0, -30, sway * .4, 1, () => {
    k.at(-16, -44, -.35 + sway, 1, () => { for (const [a, c, z] of [[-.75, '#3fc8b8', .9], [-.35, '#5f8ff0', 1.05], [.05, '#ff7fb0', 1]]) k.at(0, 0, a, z, () => { k.f('M0 0C-14 -20 -13 -44 0 -56C13 -44 12 -20 0 0Z', [c, '#2f4a90', -56, 0], 2); k.f(ell(0, -40, 7, 9), '#ffd35a', 1.6); k.d(ell(0, -39, 3.6, 5), '#3a2068'); }); });
    k.f('M-46 -2C-40 -14 40 -14 48 -3C50 8 -44 10 -46 -2Z', ['#a45fe0', '#4d2590', -12, 7]); k.f('M-25 -6C-23 -26 -30 -44 -27 -56C-10 -63 14 -62 29 -55C31 -42 24 -24 27 -6C12 0 -12 0 -25 -6Z', ['#b878f0', '#5a2ca0', -60, -2]); k.d('M-20 -52C-14 -56 -8 -57 -4 -57C-8 -40 -8 -22 -6 -6C-12 -6 -17 -7 -20 -8C-18 -24 -23 -38 -20 -52Z', '#ffffff', .25);
    k.f('M-26 -19C-10 -13 12 -13 27 -19L28 -7C12 -1 -12 -1 -26 -7Z', ['#ffe07a', '#e0902f', -19, -2], 2); k.f('M12 -12L2 -20V-3ZM12 -12L23 -21V-3Z', '#ff6a7a', 1.8); k.f(ell(12, -12, 4.5), '#ffd35a', 1.6);
    k.f('M-22 -57C-20 -68 22 -68 24 -56C14 -50 -12 -50 -22 -57Z', ['#d9a25a', '#7f5030', -66, -52], 2); for (const [x, c] of [[-8, '#9fe8e8'], [5, '#fff3d7'], [16, '#ffc0d0']]) k.f(ell(x, -65, 6, 8), c, 1.8); k.l('M-20 -58L-6 -54L6 -58L20 -54', '#f0c884', 2.4);
    k.at(27, -46, 0, 1, () => { k.l('M0 6L9 -10', '#c98a50', 4, 1); k.at(9, -11, t * 2.2, .9, () => { for (let i = 0; i < 4; i++) k.at(0, 0, i * TAU / 4, 1, () => k.f('M0 0L-6 -17H6Z', i % 2 ? '#ff7a6a' : '#fff3d7', 1.8)); k.f(ell(0, 0, 3.6), '#ffd35a', 1.4); }); });
  });
  if (k.pass && lite() < 1) for (let i = 0; i < 3; i++) { const u = (t * .7 + i / 3) % 1; k.at([-38, 34, 6][i], [-54, -82, -108][i], 0, bump(u), () => k.d('M0 -9L2 -2L9 0L2 2L0 9L-2 2L-9 0L-2 -2Z', '#fffbe0')); }
};
// ---- the six keepsakes: one weapon for each hero, from their own quest. Only theirs, whatever the rarity colour says.
Object.assign(OFF, {
  'front-door'(k, s, h, q, r) { k.light(0, 3, 46, '#ffb84a', .55); k.f(ell(0, 0, 26), ['#ffe39a', '#a8642c', -26, 26]); k.f(ell(0, 0, 21), ['#e5574a', '#8f2436', -21, 21], 2); k.l('M-7 -19V19M7 -19V19', '#6f1a2a', 2); for (const x of [-13, 13]) k.f(`M${x - 4} -11H${x + 4}V-3H${x - 4}Z`, '#b83840', 1.4);
    k.f('M-11 4H11V11H-11Z', '#ffd35a', 2); k.d('M-8 6H8V9H-8Z', '#fffbe0'); k.f(ell(0, -10, 4), '#ffe39a', 1.8); k.l('M-6 -9C-7 1 7 1 6 -9', '#ffd35a', 3.6, 1); k.f(ell(18, 1, 2.6), '#ffe39a', 1.4); k.d(ell(-13, -14, 6, 3), '#ffffff', .5); }
});
Object.assign(WEAPON, {
  'counting-hook'(k, s, h, q, r) { k.l('M0 28V-46C0 -61 21 -63 22 -50', '#d99a58', 6.5, 1); k.f('M-5 24H5V32H-5Z', '#ffd35a', 1.8); for (let y = -36; y < 20; y += 14) if (y !== -8) k.l(`M-3 ${y}V${y + 8}M0 ${y}V${y + 8}M3 ${y}V${y + 8}M-5 ${y + 7}L5 ${y + 1}`, '#5a2c18', 1.5); k.f('M-6 -11H6V-4H-6Z', '#e8414f', 1.8);
    k.at(-3, -7, -(r.world || 0) + wave((r.t || 0) * 3) * .12, 1, () => { k.l('M0 0V8', '#ffd35a', 2.4, 1); k.l(ell(0, 13, 5), '#ffd98a', 3.4, 1); k.l('M0 18V33M0 32H7M0 26H6', '#ffd98a', 3.6, 1); }); k.at(22, -48, -(r.world || 0), 1.15, () => H.lantern(k, r)); },
  'pond-staff'(k, s, h, q, r) { const t = r.t || 0; for (const [d, w] of [['M-4 38C-5 10 0 -12 -4 -36', 4.5], ['M4 38C6 12 -1 -10 4 -36', 4.5]]) k.l(d, '#b9d46a', w, 1); k.f('M-8 -4H8V3H-8ZM-7 22H7V28H-7Z', '#ffcf5e', 1.8); k.l('M-6 -32C-20 -34 -22 -52 -16 -62M6 -32C20 -34 22 -52 16 -62', '#6fa348', 4, 1); k.light(0, -57, 56, '#5ff0c0', .75);
    k.f(ell(0, -57, 21), ['#dffcff', '#7fd8e0', -78, -36]); k.d('M-18 -60C-10 -64 8 -56 18 -60C20 -46 10 -39 0 -39C-10 -39 -20 -46 -18 -60Z', ['#6ff0b8', '#1f8f8a', -62, -39]); k.d(ell(-2, -59, 9, 3), '#2f8f4a'); for (const a of [-.8, 0, .8]) k.at(-2, -60, a, 1, () => k.d('M0 0C-4 -3 -3 -8 0 -11C3 -8 4 -3 0 0Z', '#ffb0d8')); const u = (t * .5) % 1; k.d(ell(8, -44 - u * 13, 2.6), '#eafff6', .9); k.d(ell(-9, -67, 5, 3), '#ffffff', .85); k.f('M-9 -83H9V-75H-9Z', ['#e0a866', '#9a6238', -83, -75], 1.8); },
  'sneeze-wand'(k, s, h, q, r) { const t = r.t || 0; k.l('M0 14V-34', '#ffd9f0', 5.5, 1); k.l('M0 -26V8', '#e86ab0', 2); k.light(6, -52, 44, '#ffd86a', .7);
    k.at(4, -51, .12 + wave(t * 9) * .03, 1.12, () => { k.f('M22 0C20 -8 15 -12 8 -13C4 -20 -8 -26 -18 -25C-14 -20 -11 -16 -10 -12C-18 -14 -27 -11 -31 -5C-24 -4 -18 -1 -14 3C-21 6 -25 13 -24 19C-17 15 -9 14 -2 15C8 17 20 12 22 0Z', ['#fff6b0', '#ffb02f', -25, 18]); k.l('M1 -7L7 -3L1 0M12 -7L8 -3L13 -1', INK, 2.4); k.f(ell(15, 6, 4, 4.6), '#8a2c50', 1.5); k.d(ell(1, 6, 3.4, 2.2), '#ff8a7a', .8); }); for (const [x, y, z] of [[34, -46, 3], [40, -54, 2.2], [36, -60, 2.4]]) k.f(ell(x + wave(t * 6 + y) * 2, y, z), '#bff0ff', 1);
    k.at(0, -20, r.cape * .3, 1, () => { k.f('M-6 -5C2 -8 6 -4 5 2L-6 3Z', '#ff5b6a', 1.8); k.f('M-4 -1C-14 0 -20 6 -27 4L-22 12L-27 19C-16 20 -8 12 1 4Z', ['#ff7a84', '#d02f50', 0, 20], 2); for (const [x, y] of [[-12, 6], [-19, 9], [-13, 13], [-5, 4]]) k.d(ell(x, y, 1.8), '#ffffff'); }); },
  'chair-leg'(k, s, h) { k.f('M-5 18C-9 8 -3 6 -4 0C-9 -6 -9 -12 -4 -16C-5 -24 -6 -32 -6 -42H6C6 -32 5 -24 4 -16C9 -12 9 -6 4 0C3 6 9 8 5 18Z', ['#e8a865', '#8f5230', -42, 18]); k.l('M-6 -8H6M-5 -20H5M-6 -28H6', '#6a3720', 2.2); k.f(ell(0, 20, 6, 4), '#ffd35a', 1.8); k.light(-22, -60, 30, '#ffe08a', .6);
    k.f('M-22 -76C-10 -82 10 -82 20 -76C16 -68 16 -52 20 -44C10 -38 -10 -38 -22 -44C-17 -52 -17 -68 -22 -76Z', ['#d9924e', '#7a4226', -80, -40]); k.l('M-7 -79C-4 -66 -4 -54 -7 -41M6 -79C3 -66 3 -54 6 -41', '#5f3020', 2.4); k.f('M-20 -78H-29C-35 -72 -35 -48 -29 -42H-20C-17 -52 -17 -68 -20 -78Z', ['#fff0a8', '#c98a2a', -78, -42]); k.d('M-30 -72C-27 -74 -25 -74 -23 -73C-25 -66 -25 -62 -25 -58H-31C-32 -64 -31 -68 -30 -72Z', '#ffffff', .8); k.f('M18 -79H29C36 -72 36 -48 29 -41H18C15 -52 15 -68 18 -79Z', ['#7fc48a', '#2f7a5a', -79, -41]); k.l('M23 -73V-47', '#c4f0c0', 1.8); },
  'small-print'(k, s, h, q, r) { const t = r.t || 0, w = wave(t * 2.4) * 3; k.light(0, -54, 42, '#a77bff', .55); k.f('M0 12C-6 -10 -20 -34 -14 -66C-11 -80 -2 -90 10 -96C16 -76 18 -40 5 -12L3 12Z', ['#ffffff', '#93a6cc', -96, 12]); k.l('M2 8C0 -24 -2 -56 8 -88', '#5f7098', 2.6); k.l('M-14 -48L-2 -40M-15 -60L-3 -52M-9 -74L2 -66M15 -52L2 -42M14 -66L2 -56', '#c4d0ea', 2.2); k.d('M8 -92C14 -76 15 -60 12 -44C10 -60 8 -76 8 -92Z', '#b48aff', .7);
    k.f('M-3.500 10H6L2 28Z', ['#ffe39a', '#c98a34', 10, 28], 1.8); k.d(ell(2, 27, 2.4), '#7a3fd8'); // the ribbon of writing
    const R = `M2 28C${20 + w} 34 ${26} 14 ${38 + w} 18C${52} 22 ${50 - w} 2 ${64 + w} 4`; k.l(R, '#fff6de', 9, 1); if (k.pass) { const g = k.g; g.save(); g.setLineDash([3, 2, 5, 2, 2, 3]); g.lineWidth = 1.7; g.strokeStyle = '#6a35c0'; g.translate(0, -1.6); g.stroke(new Path2D(R)); g.translate(0, 3.6); g.stroke(new Path2D(R)); g.restore(); } }
});
// the names the bag uses for them
OFF['heir-sorrel'] = OFF['front-door'];
for (const [h, l] of Object.entries({ kit: 'counting-hook', moss: 'pond-staff', purl: 'sneeze-wand', brass: 'chair-leg', nim: 'small-print' })) WEAPON['heir-' + h] = WEAPON[l];
root.ArtRoad = { STAR };
// ---- a cottage that has come along for the walk. It stands about on short root legs like the others do, and shifts its weight. Nothing bumps into it.
// Three neighbours whose names say what they have with them. The picture is asked for by kind alone, so the name is looked up from where they stand.
const WITH = {
  'The miller, on a pumpkin': [0, 40, k => { k.f('M-52 -22C-58 -52 -34 -60 0 -56C34 -60 58 -52 52 -22C48 2 24 4 0 2C-24 4 -48 2 -52 -22Z', ['#ffb347', '#c9592a', -58, 2]); k.l('M-28 -53C-42 -36 -40 -14 -28 -1M28 -53C42 -36 40 -14 28 -1M-8 -55C-15 -36 -14 -14 -8 1M8 -55C15 -36 14 -14 8 1', '#b8481f', 3); k.d('M-42 -40C-38 -50 -28 -52 -24 -50C-32 -44 -36 -36 -37 -28C-42 -30 -43 -36 -42 -40Z', '#ffe0a0', .8); k.f('M44 -46C50 -62 68 -60 72 -52C64 -44 54 -42 44 -46Z', ['#8fd06a', '#3f8a44', -60, -42], 2); }],
  'The ferrywoman, with a cart': [70, 0, k => { k.l('M-30 -26L-58 -34', '#8a5636', 5, 1); k.f('M-40 -34C-36 -62 -14 -56 -6 -66C10 -72 24 -58 32 -58C44 -52 46 -42 46 -34Z', ['#ffe48a', '#d9a03a', -68, -34]); k.l('M-28 -40L-34 -56M-12 -42L-8 -62M6 -40L12 -62M24 -40L36 -56M-20 -36L-26 -48M16 -38L24 -50', '#b87f28', 2.6); k.f('M-42 -36H46L40 -12H-36Z', ['#d99a5a', '#8a5030', -36, -12], 2.4); k.l('M-39 -24H43', '#6a3c28', 2.6); k.f(ell(2, -11, 15), '#7a4a2e', 2.4); k.f(ell(2, -11, 10), '#e0b078', 1.8); k.l('M2 -21V-1M-8 -11H12', '#7a4a2e', 2.8); }],
  'Millrace Rescue School': [-50, 0, k => { k.l('M12 2V-88', '#9a5f33', 5, 1); k.f('M-13 -86H37V-54H-13Z', ['#fff6e2', '#e0c9a2', -86, -54], 2.2); k.l('M-6 -76Q2 -82 10 -76T28 -76M-6 -66Q2 -72 10 -66T28 -66', '#3f8fc0', 3); k.at(-8, -21, .1, 1, () => { k.f(ell(0, 0, 21), '#fffaf0', 2.2); for (const a of [.4, 1.97, 3.54, 5.11]) k.d(`M0 0L${(Math.cos(a) * 21).toFixed(1)} ${(Math.sin(a) * 21).toFixed(1)}A21 21 0 0 1 ${(Math.cos(a + .75) * 21).toFixed(1)} ${(Math.sin(a + .75) * 21).toFixed(1)}Z`, '#e8505a'); k.f(ell(0, 0, 10), '#54707a', 2.2); }); }],
};
const kits = new Map(); function company(g, type, x, y, size, o) {
  const W = /^(miller|ferrywoman|apprentice)$/.test(type) && root.Play && root.Play.W, t = W && W.things.find(t => t.kind === 'friend' && Math.abs(t.x * 52 - x) < 1 && Math.abs(t.y * 48 - y) < 1), w = t && WITH[t.name]; if (!w) return actor0(g, type, x, y, size, o);
  const z = size / 100, d = Math.min(3, Math.ceil(g.getTransform().a * z * 4) / 4), key = t.name + d; let c = kits.get(key); if (!c) { c = root.ArtKit.canvas(170 * d, 120 * d); const q = c.getContext('2d'); q.scale(d, d); q.translate(85, 108); oval(q, 0, 1, 50, 9, 'rgba(6,16,24,.36)'); root.ArtKit.draw(q, w[2]); kits.set(key, c); }
  g.drawImage(c, x + (w[0] - 85) * z, y - 108 * z, 170 * z, 120 * z); return actor0(g, type, x, y - w[1] * z, size, w[1] ? { ...o, face: o.face } : o); }
let veil = 1; const actor0 = root.Art.actor; root.Art.actor = (g, type, x, y, size, o = {}) => { if (type !== 'cottage') return company(g, type, x, y, size, o);
  const W = root.Play && root.Play.W, l = W && W.units.find(u => u.id === W.lead), hid = l && l.y * 48 < y && y - l.y * 48 < 110 && Math.abs(l.x * 52 - x) < 62; veil += ((hid ? .42 : 1) - veil) * .12; g.save(); g.globalAlpha *= veil; // see through it when you are round the back
  const t = o.t || 0, calm = root.Game && root.Game.calm, s = size * 2.42, z = size / 100, w = calm ? 0 : wave(t * 1.7), up = 15; oval(g, x, y + 3, s * .44, 11, '#00000040'); g.lineCap = g.lineJoin = 'round';
  for (let i = 0; i < 4; i++) { const tap = !calm && i === 3 ? Math.max(0, wave(t * 5)) * 6 * clamp(wave(t * .8) * 3) : 0, lx = x + (i - 1.5) * s * .19, fx = lx + (i < 2 ? -3 : 3); for (const [c, q] of [[INK, 15], ['#8a5f3c', 9]]) { g.strokeStyle = c; g.lineWidth = q; g.beginPath(); g.moveTo(lx, y - up - 8); g.lineTo(fx, y + 1); g.lineTo(fx + 6, y + 1 - tap); g.stroke(); } }
  g.save(); g.translate(x, y - up - Math.abs(w) * 1.5); g.rotate(w * .012); root.Art.building(g, 'cottage', 'personal', 0, 0, s, { t, lit: 1 }); g.restore(); g.restore(); };
})(typeof window === 'undefined' ? globalThis : window);
