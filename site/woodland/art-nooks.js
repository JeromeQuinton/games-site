// The eight places to rest in the Deep Wood (nooks.js), as Art.prop 'nook' with o.nook. 100 units = one square, feet at 0,0.
// still: kept as one picture. live(k, t, u): what moves, drawn each frame; u is the seconds since somebody touched it, or -1.
(function (root) {
'use strict';
const K = root.ArtKit, { INK, TAU, mix, ell: E, clamp } = K, sin = Math.sin, cos = Math.cos, n1 = v => Math.round(v * 10) / 10, N = {};
const R = (x, y, w, h) => `M${n1(x)} ${n1(y)}h${n1(w)}v${n1(h)}h${n1(-w)}Z`, WOOD = (a, b) => ['#c98a52', '#7a4a34', a, b], GOLD = (a, b) => ['#ffe08a', '#b8762a', a, b], STONE = (a, b) => ['#b9c4cc', '#64748a', a, b], GREEN = (a, b) => ['#a6dc6a', '#3f8f4e', a, b];
const shade = (k, x, rx, y = 2) => k.d(E(x, y, rx, 11), 'rgba(6,16,24,.36)'), up = (u, a, b) => u < 0 ? 0 : clamp((u - a) / (b - a)), pop = (u, a, b, c, d) => u < 0 ? 0 : Math.min(up(u, a, b), 1 - up(u, c, d)); // rises from a to b, sinks from c to d
const eye = (k, x, y, r = 4) => { k.d(E(x, y, r), INK); k.d(E(x + r * .3, y - r * .35, r * .35), '#ffffff'); }, shut = (k, x, y, w = 6) => k.l(`M${x - w} ${y}q${w} ${w * .8} ${w * 2} 0`, INK, 3), blush = (k, x, y, r = 5) => k.d(E(x, y, r, r * .6), '#ff9d8a', .7);
const toad = (k, x, y, s, cap) => k.at(x, y, 0, s, () => { k.f('M-9 0C-7 -14 -8 -24 -6 -34H6C8 -24 7 -14 9 0Z', ['#fff7e2', '#d8bfa2', -34, 0]); k.f('M-34 -32C-32 -60 32 -60 34 -32C20 -26 -20 -26 -34 -32Z', cap); k.d(E(-14, -44, 5, 4), '#fff3d7', .9); k.d(E(6, -48, 6, 4), '#fff3d7', .9); k.d(E(20, -38, 4, 3), '#fff3d7', .9); });
const reed = (k, x, y, h, c = '#7cc060') => { k.l(`M${x} ${y}Q${x + 3} ${y - h * .6} ${x - 2} ${y - h}`, c, 6); k.f(E(x - 2, y - h - 9, 5, 13), ['#b87848', '#7a4630', y - h - 22, y - h + 4], 2); };

// A small round pond with a mole on a stool.
N.pond = { box: [330, 210, 165, 160],
  still(k) {
    k.f('M-150 6C-156 -34 -96 -48 -10 -48C84 -48 152 -36 150 2C148 38 76 44 0 44C-82 44 -146 38 -150 6Z', ['#8a6a4a', '#574236', -48, 44]); k.f('M-134 2C-138 -26 -88 -36 -8 -36C78 -36 134 -26 132 2C130 26 70 32 0 32C-74 32 -130 26 -134 2Z', ['#6fd0e0', '#2c6f9c', -36, 32], 2.4);
    k.d(E(40, -18, 44, 5), '#e6fbff', .5); k.d(E(-20, 20, 52, 5), '#1d5280', .4); for (const [x, y, s] of [[92, 10, 1], [66, 18, .7]]) k.at(x, y, 0, s, () => { k.f('M-22 0A22 9 0 1 0 22 0L4 -2L16 -7A22 9 0 0 0 -22 0Z', GREEN(-9, 9), 2); }); k.f(E(92, 2, 7, 5), '#ffb4cf', 2);
    reed(k, 122, -14, 66); reed(k, 136, -8, 48); reed(k, 110, -24, 44);
    k.f('M-128 -20L-122 -46H-78L-72 -20L-82 -20L-86 -38H-114L-118 -20Z', WOOD(-46, -20)); k.f(R(-130, -52, 60, 10), ['#e8b071', '#a86f42', -52, -42]);
    k.f('M-62 -22V-46H-34V-22Z', ['#c0ccd4', '#7488a0', -46, -22]); k.l('M-60 -46C-60 -62 -36 -62 -36 -46', '#7488a0', 4); // the bucket, empty
  },
  live(k, t, u) {
    const nod = sin(t * 1.3) * 1.5, dip = pop(u, 0, .12, .2, .5) * 12, b = sin(t * 2.2) * 2 + dip, fish = pop(u, .35, .7, 1.9, 2.4);
    k.at(-100, -50, 0, 1, () => { // the mole
      k.f('M-26 2C-30 -40 -24 -62 0 -64C24 -62 30 -40 26 2Z', ['#9088b4', '#544b78', -64, 2]); k.f('M-24 4C-26 -14 -22 -26 -20 -28H20C22 -26 26 -14 24 4Z', ['#7fae5a', '#44703c', -28, 4], 2.4); k.l('M-16 -28L-12 -46M16 -28L12 -46', '#44703c', 5); k.f('M2 0H26C32 6 32 14 28 16H4Z', ['#7fae5a', '#38602f', 0, 16], 2.4);
      k.at(0, -62, nod * .02, 1, () => { k.f('M-24 -2C-28 -30 -10 -42 4 -42C24 -42 32 -26 40 -16C42 -8 34 -2 22 0C8 4 -14 6 -24 -2Z', ['#a096c6', '#5e5486', -42, 4]); k.f(E(41, -15, 7, 6), '#ff9fb0', 2.4); if (fish > .3) { eye(k, 15, -21, 4.5); } else shut(k, 15, -21, 5); blush(k, 20, -9); k.f('M-28 -32C-22 -58 20 -60 26 -36C10 -44 -12 -42 -28 -32Z', ['#ffd98a', '#c88a3c', -58, -32]); k.l('M-34 -30C-14 -44 14 -46 34 -34', '#8a5a34', 6); });
      k.l(`M14 -20L30 -26L${92 + nod} ${-66 + dip * .4}`, '#8a5a34', 5); k.f(E(28, -25, 8, 7), '#ff9fb0', 2.2); });
    k.l(`M${-8 + nod} ${-116 + dip * .4}Q${8} -60 12 ${-20 + b}`, '#fff3d7', 2.2, 0); for (const q of [0, .5]) { const w = (t * .4 + q) % 1; if (k.pass) { k.g.globalAlpha = (1 - w) * .7; k.l(`M${12 - 10 - w * 26} ${-6}a${10 + w * 26} ${3 + w * 8} 0 1 0 ${20 + w * 52} 0a${10 + w * 26} ${3 + w * 8} 0 1 0 ${-20 - w * 52} 0`, '#e6fbff', 2.4, 0); k.g.globalAlpha = 1; } }
    k.f(E(12, -14 + b, 7, 9), ['#ff7a5a', '#c43a3a', -24 + b, -4 + b], 2); k.d(R(5, -13 + b, 14, 4), '#fff3d7');
    if (fish > .02) { k.g.save(); k.g.beginPath(); k.g.rect(20, -90, 70, 88); k.g.clip(); k.at(52, 26 - fish * 46, .05, 1, () => { k.f('M-24 20C-28 -12 -14 -32 2 -32C20 -32 30 -12 24 20Z', ['#ffb45a', '#d0603a', -32, 20]); eye(k, -8, -14, 5.4); eye(k, 12, -14, 5.4); k.l('M-4 2Q2 -2 8 2', INK, 3); }); k.g.restore(); k.d(E(52, 0, 28, 6), '#e6fbff', .6 * fish); }
  } };

// A hollow tree with a fire's worth of kettle in it, and a dormouse in a teacup.
N.kettle = { box: [300, 240, 150, 224],
  still(k) {
    shade(k, 0, 124); k.f('M-118 2C-96 -8 -92 -40 -90 -84C-90 -140 -104 -168 -96 -206C-60 -190 -40 -218 -8 -200C24 -216 52 -188 88 -208C100 -166 84 -132 88 -84C90 -42 96 -10 122 2C70 12 -70 12 -118 2Z', ['#9a6a48', '#5a3a34', -210, 8]);
    k.l('M-74 -186C-66 -140 -76 -90 -78 -30M70 -184C62 -140 72 -80 76 -26M-100 -2C-84 -10 -80 -24 -80 -36M102 -4C86 -12 82 -26 82 -40', '#4a2e2c', 4);
    k.f('M-58 -2C-64 -60 -62 -150 0 -154C62 -150 64 -60 58 -2C30 6 -30 6 -58 -2Z', ['#3a2230', '#1e1420', -154, 0]); k.d('M-46 -4C-50 -50 -40 -96 0 -98C40 -96 50 -50 46 -4C20 2 -20 2 -46 -4Z', '#7a3a2a', .5);
    k.l('M0 -152V-118', '#8a93a0', 4); for (const [x, c] of [[-26, '#6a4030'], [0, '#80503a'], [26, '#6a4030']]) k.f(E(x, -8, 17, 8), c, 2.2);
    k.at(-104, -122, 0, .5, () => toad(k, 0, 0, 1, ['#ff9a5a', '#c4502c', -60, -28])); k.at(-108, -90, 0, .36, () => toad(k, 0, 0, 1, ['#ffb45a', '#d0702c', -60, -28]));
    k.f(E(96, 0, 38, 9), ['#fff7e2', '#d8bfa2', -9, 9]); k.l('M128 -30C146 -34 146 -10 124 -12', '#f0dcb8', 7);
  },
  live(k, t, u) {
    const lift = pop(u, 0, .2, 1.1, 1.5), turn = up(u, .5, 1.1), f = i => 14 + sin(t * 7 + i * 2) * 5; k.light(0, -40, 110, '#ff9a3a', .5 + sin(t * 5) * .05);
    for (const [i, x] of [[0, -18], [1, 2], [2, 19]]) k.d(`M${x - 9} -10Q${x - 8} ${-20 - f(i)} ${x} ${-26 - f(i)}Q${x + 8} ${-20 - f(i)} ${x + 9} -10Z`, i === 1 ? '#ffd257' : '#ff8a3c');
    k.at(0, -118, sin(t * 1.1) * .03, 1, () => { k.l('M-24 32C-28 -2 28 -2 24 32', '#5f6c80', 5); k.f('M22 44C38 42 40 28 50 20L58 26C50 40 46 58 26 60Z', ['#d9825a', '#93452f', 20, 60]); k.f('M-30 66C-42 40 -30 26 0 26C30 26 42 40 30 66C10 72 -10 72 -30 66Z', ['#ee9a6a', '#93452f', 26, 70]); k.d('M-26 56C-30 42 -24 34 -14 32C-20 40 -20 50 -18 58Z', '#ffd9b8', .7);
      k.at(0, 26 - lift * 22, lift * .3, 1, () => { k.f('M-20 2C-18 -8 18 -8 20 2Z', ['#ee9a6a', '#a8523a', -8, 2]); k.f(E(0, -10, 5), GOLD(-15, -5), 2); }); });
    if (k.pass) for (let i = 0; i < 3 + lift * 4; i++) { const w = (t * .5 + i * .29) % 1; k.d(E(50 + sin(w * 5 + i) * 8 - lift * 40 * (i & 1), -104 - w * 60, 5 + w * 11), '#fff7ea', (1 - w) * .4); }
    k.at(96, -4, 0, 1, () => { const br = sin(t * 1.6) * 1.2, s = turn > .5 ? -1 : 1; k.g.save(); k.g.scale(s, 1); k.f(`M-22 -28C-24 ${-52 - br} -6 ${-60 - br} 6 ${-56 - br}C22 -52 26 -40 24 -28Z`, ['#f0b070', '#b8703c', -60, -28]); k.f(E(-12, -52 - br, 7), '#f0b070', 2.2); shut(k, 4, -42, 5); blush(k, 12, -36); k.f(E(20, -40, 3.4), '#ff9fb0', 1.6); k.l('M-18 -32C-34 -34 -34 -52 -26 -56', '#d08a4c', 7); k.g.restore(); k.f('M-30 -34H30C30 -12 20 0 0 0C-20 0 -30 -12 -30 -34Z', ['#8fd0e8', '#4a86b8', -34, 0]); k.d('M-22 -24H22V-18H-22Z', '#fff3d7', .9); });
    if (k.pass) { const w = (t * .35) % 1; k.g.globalAlpha = (1 - w) * .9; k.l(`M${112 + w * 10} ${-66 - w * 24}h9l-9 10h9`, '#fff3d7', 3.4); k.g.globalAlpha = 1; }
  } };

// A pillar box in the middle of nowhere, with a wren in the slot.
N.post = { box: [230, 240, 115, 212],
  still(k) {
    shade(k, 0, 62); k.f(R(-48, -14, 96, 14), ['#3c4458', '#20263a', -14, 0]); k.f('M-42 -12V-146H42V-12Z', ['#f0604a', '#a02838', -146, -12]); k.d('M-34 -14V-144H-22V-14Z', '#ffb09a', .55); k.f('M-50 -142C-48 -176 48 -176 50 -142C30 -136 -30 -136 -50 -142Z', ['#ff7a5e', '#b43040', -170, -138]); k.f(E(0, -168, 9, 6), '#ff7a5e', 2.2);
    k.f(R(-32, -138, 64, 34), ['#6a3a3a', '#2a1a28', -138, -104], 2.4); k.f(R(-20, -92, 40, 34), '#fff3d7', 2.4); k.l('M-13 -84H13M-13 -76H8M-13 -68H11', '#8a7a78', 3); k.l('M-40 -48H40', '#7c1c30', 3); k.f(E(26, -36, 4), GOLD(-40, -32), 2);
    for (const [x, y, c] of [[-60, 4, '#d9a441'], [58, 6, '#c4702c'], [74, -4, '#a6c65a'], [-76, -6, '#c4702c'], [-44, 10, '#a6c65a']]) k.at(x, y, x * .02, 1, () => { k.f('M-12 0C-8 -9 6 -9 13 0C6 8 -8 8 -12 0Z', c, 2); k.l('M-9 0H9', '#5f3a2c', 2); });
    k.f('M-34 -8C-50 -24 -46 -44 -56 -58C-40 -52 -30 -34 -30 -10Z', GREEN(-58, -8), 2.2);
  },
  live(k, t, u) {
    const peek = sin(t * .9) * 3, hide = pop(u, .35, .5, .85, 1), back = up(u, 1, 1.9), going = u < 0 ? 0 : 1 - up(u, .1, .45);
    k.g.save(); k.g.beginPath(); k.g.rect(-60, -170, 120, 65); k.g.clip(); k.at(peek, -104 + hide * 44, 0, 1.4, () => { for (const [a, b] of [[-20, -.4], [-13, .3], [14, -.2], [20, .4]]) k.l(`M${a} 0l${b * 14} -9`, '#d9b45a', 4); k.f('M-17 4C-20 -14 -12 -23 0 -23C12 -23 20 -14 17 4Z', ['#eeb07a', '#a8683c', -23, 4]); k.d('M-10 4C-10 -6 10 -6 10 4Z', '#ffe9c8'); eye(k, -6, -12, 3); eye(k, 6, -12, 3); k.f('M-3 -8L0 -1L3 -8Z', '#ffc24a', 1.8); }); k.g.restore();
    if (u >= 0 && (going > 0 || back > 0)) { const x = back ? back * 62 : -64 * going, y = back ? -114 - sin(back * Math.PI) * 26 + back * 92 : -114 + 8 * going; k.at(x, y, back * 5 + going, 1, () => { k.f('M-15 0C-10 -12 8 -12 16 0C8 11 -10 11 -15 0Z', GREEN(-11, 11), 2.2); k.l('M-11 0H11', '#2f6b3c', 2); if (back) { k.f(R(-6, -6, 11, 11), '#ff7a6a', 1.8); } }); }
  } };

// A spider knitting on a low branch, and what she has knitted so far.
N.knitting = { box: [330, 260, 165, 242],
  still(k) {
    shade(k, -92, 56); k.f('M-124 2C-110 -30 -118 -90 -128 -150C-132 -190 -112 -212 -90 -204C-66 -210 -62 -178 -66 -160C-40 -166 20 -176 76 -168L78 -154C20 -158 -30 -146 -64 -134C-66 -80 -68 -30 -52 2C-76 10 -104 10 -124 2Z', ['#9a6a48', '#583a34', -210, 6]);
    k.l('M-106 -180C-98 -130 -100 -70 -102 -20M-84 -120C-86 -80 -84 -50 -80 -24', '#4a2e2c', 4); k.f(E(76, -161, 9, 8), '#d9ac7c', 2.2); k.f('M-96 -204C-112 -224 -80 -232 -70 -212C-52 -226 -36 -204 -60 -194C-74 -190 -88 -196 -96 -204Z', GREEN(-228, -190));
    const roll = ['#ff8a6a', '#ffd27a', '#7fc8b0', '#8fa8e8']; for (let i = 0; i < 4; i++) { const y = 2 - i * 15, w = 74 - i * 8; k.f(`M${-6 - i * 3} ${y - 15}H${w + 20}C${w + 34} ${y - 15} ${w + 34} ${y} ${w + 20} ${y}H${-6 - i * 3}C${-20 - i * 3} ${y} ${-20 - i * 3} ${y - 15} ${-6 - i * 3} ${y - 15}Z`, [roll[i], mix(roll[i], '#3a2448', .4), y - 15, y]); k.l(`M${4} ${y - 5}H${w + 10}`, mix(roll[i], '#ffffff', .4), 2.4); }
  },
  live(k, t, u) {
    const c = u < 0 ? t * 5 : t * 5 + Math.min(u, 2.4) * 9, sway = sin(t * .8) * 3, pull = pop(u, 0, .3, 2, 2.6), cols = ['#8fa8e8', '#ff8a6a', '#ffd27a', '#7fc8b0'];
    k.l(`M20 -160V${-128 + sway * .4}`, '#eef6fa', 2.4, 0); // the strip coming off the needles
    for (let i = 0; i < 6; i++) { const y = -84 + i * 9; k.f(`M${2 + sin(i * .7 + t) * 2} ${y}h30v10h-30Z`, cols[i >> 1 & 3], 1.8); }
    k.at(20, -104 + sway * .4, 0, 1, () => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.l(`M${s * 14} ${-6 + i * 5}Q${s * (34 + i * 3)} ${-24 + i * 14 + sin(t * 1.5 + i) * 2} ${s * (38 - i * 5)} ${2 + i * 9}`, '#4a3a68', 5); for (const s of [-1, 1]) { k.l(`M${s * 11} 6Q${s * 22} 14 ${s * 9} ${20 + sin(c + s) * 3}`, '#4a3a68', 5); k.l(`M${s * 20} ${8 + sin(c + s) * 5}L${s * -9} ${26 - sin(c + s) * 3}`, '#ffe08a', 3.6); }
      k.f(E(0, -8, 22, 20), ['#8a74b8', '#4a3a68', -28, 12]); k.f('M-20 -16C-18 -36 18 -36 20 -16C8 -22 -8 -22 -20 -16Z', ['#ff9fb8', '#c0507a', -34, -16], 2.2); eye(k, -7, -8, 4.4); eye(k, 7, -8, 4.4); k.l('M-13 -9a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M1 -9a6 6 0 1 0 12 0a6 6 0 1 0 -12 0', '#ffe08a', 2, 0); k.l('M-4 3Q0 6 4 3', '#fff3d7', 2.6, 0); });
    const x = 118 + sin(u * 6) * pull * 5, y = -14 - pull * 34; k.l(`M22 -82Q70 ${-40 - pull * 46} ${x - 10} ${y - 6}`, '#7fc8b0', 3); k.at(x, y, u < 0 ? 0 : Math.min(u, 2.6) * 3, 1, () => { k.f(E(0, 0, 18), ['#a6e4cc', '#4f9c86', -18, 18]); k.l('M-14 -6Q0 -16 14 -4M-16 4Q0 -8 15 6M-8 14Q4 2 12 12', '#3f8672', 2.6); });
  } };

// A well with a tiled roof, a bucket and a bat.
N.well = { box: [250, 240, 125, 222],
  still(k) {
    shade(k, 0, 92); for (const s of [-1, 1]) k.f(R(s * 56 - 6, -140, 12, 100), WOOD(-140, -40)); k.f(R(-64, -116, 128, 9), WOOD(-116, -107), 2.2); k.f(E(-68, -111, 7), GOLD(-118, -104), 2);
    k.f('M-92 -134L-52 -200H52L92 -134C60 -124 -60 -124 -92 -134Z', ['#c4607a', '#6f2f58', -200, -128]); for (let j = 0; j < 3; j++) for (let i = -3 + j * .5; i <= 3 - j * .5; i++) k.l(`M${n1(i * 24 - 11)} ${-146 - j * 19}q11 9 22 0`, '#ffb0b8', 3); k.f(R(-56, -206, 112, 10), WOOD(-206, -196));
    k.f('M-76 -56C-76 -70 76 -70 76 -56L70 -4C40 10 -40 10 -70 -4Z', STONE(-66, 4)); for (const [x, y, w, c] of [[-62, -42, 24, '#c6d0d8'], [-14, -27, 34, '#c2ccd6'], [30, -45, 20, '#8fa0b4'], [-46, -22, 22, '#8596ac'], [34, -24, 26, '#c6d0d8']]) k.f(`M${x + 3} ${y}h${w - 6}q4 0 4 4v8q0 4 -4 4h${6 - w}q-4 0 -4 -4v-8q0 -4 4 -4Z`, c, 1.6); k.l('M-72 -36C-40 -26 40 -26 72 -36M-70 -16C-40 -6 40 -6 70 -16M-40 -48V-32M4 -46V-28M44 -48V-32M-20 -28V-10M26 -28V-10', '#4a5870', 3.4);
    k.f(E(0, -58, 74, 15), ['#d4dde2', '#8292a4', -73, -43]); k.f(E(0, -57, 56, 9), ['#0c1022', '#2f6f96', -66, -48], 2.4); k.d(E(2, -52, 34, 3), '#8fe4f0', .55); k.f('M66 -30C84 -34 88 -14 100 -2C82 4 70 0 62 -6Z', GREEN(-34, 2), 2.2); k.f('M-75 -58C-66 -70 -40 -70 -34 -62C-36 -52 -42 -56 -45 -46C-50 -52 -54 -52 -57 -36C-62 -48 -70 -40 -75 -58Z', GREEN(-68, -38), 2.2); k.f(R(-56, -140, 112, 8), WOOD(-140, -132), 2);
  },
  live(k, t, u) {
    const b = sin(t * 1.4) * .06; k.at(0, -110, b, 1, () => { k.l('M0 0V26', '#e8c48a', 3.4); k.f('M-14 26H14L11 48H-11Z', WOOD(26, 48)); k.l('M-13 34H13', '#5f6c80', 3); });
    const wake = pop(u, 1.2, 1.5, 2.6, 3); k.at(-36, -132, sin(t * 1.1) * .05, 1.4, () => { k.f('M-10 0C-18 14 -14 32 0 36C14 32 18 14 10 0Z', ['#a48ad0', '#5f4a8c', 0, 36]); k.l('M0 6V28', '#4a3872', 2.2); k.at(0, 36, 0, 1, () => { k.f('M-9 5L-14 20L-2 11ZM9 5L14 20L2 11Z', '#ffa8c0', 2); k.f(E(0, 4, 11, 10), ['#c4aee8', '#7a64a8', -6, 14], 2.2); blush(k, -7, 0, 2.6); blush(k, 7, 0, 2.6); if (wake > .4) { eye(k, -4, 4, 2.6); eye(k, 4, 4, 2.6); } else { shut(k, -4, 4, 2.6); shut(k, 4, 4, 2.6); } }); });
    if (u >= 0 && k.pass) for (const [at, dir] of [[0, 1], [1, 0]]) for (let i = 0; i < 3; i++) { const w = clamp((u - at - i * .16) / .9); if (w > 0 && w < 1) { const q = dir ? w : 1 - w, r = 14 + (1 - q) * 34; k.g.globalAlpha = sin(w * Math.PI) * .9; k.l(dir ? `M${-r} ${-116 + q * 56}a${r} ${r * .24} 0 0 0 ${r * 2} 0` : `M${-60 + q * 22} ${-60 - w * 60}a${60 - q * 22} 15 0 0 1 ${120 - q * 44} 0`, dir ? '#fff3d7' : '#8fe4f0', 4, 0); k.g.globalAlpha = 1; } }
    if (u > 1) k.light(0, -60, 70, '#6fd0f0', pop(u, 1, 1.3, 2, 2.8) * .8);
  } };

// One lamp post, no road. The moths go round.
N['post-lamp'] = { box: [240, 250, 120, 232],
  still(k) {
    shade(k, 0, 54); k.f('M-46 4C-28 -4 -20 -14 -16 -30H16C20 -14 30 -4 48 4C34 8 26 2 16 4C6 10 -8 10 -16 4C-26 2 -34 10 -46 4Z', ['#4f6a68', '#24393e', -30, 8]); k.f('M-9 -28L-7 -164H7L9 -28Z', ['#5f8480', '#2c4a4c', -164, -28]); for (const y of [-60, -118]) k.f(R(-13, y, 26, 9), ['#7fa8a0', '#3a5f60', y, y + 9], 2.2);
    k.f(R(-34, -152, 68, 7), ['#7fa8a0', '#3a5f60', -152, -145], 2.2); k.f(E(-36, -148, 6), '#7fa8a0', 2.2); k.f('M-20 -168L-28 -206H28L20 -168Z', ['#33505a', '#1c2f3a', -206, -168]); k.f('M-34 -206C-24 -224 24 -224 34 -206Z', ['#7fa8a0', '#3a5f60', -222, -206]); k.f(E(0, -224, 5), GOLD(-229, -219), 2);
    k.f('M9 -34C24 -44 22 -60 34 -66C32 -48 26 -34 10 -28Z', GREEN(-66, -28), 2.2); k.f('M-9 -90C-22 -94 -24 -106 -34 -108C-30 -94 -22 -84 -9 -84Z', GREEN(-108, -84), 2.2);
  },
  live(k, t, u) {
    const cols = ['#ffd257', '#8fe4f0', '#ff9fc8', '#b8f08a', '#ffd257'], q = u < 0 ? 0 : Math.min(4, u / .7), a = cols[Math.floor(q)], c = mix(a, cols[Math.min(4, Math.floor(q) + 1)], q % 1), tug = pop(u, 0, .12, .2, .4) * 10, glow = mix(a, cols[Math.min(4, Math.floor(q) + 1)], Math.round(q % 1 * 5) / 5); k.light(0, -186, 150, glow, .75); k.light(0, -10, 110, glow, .3); // in steps: every new colour of light is kept as a picture
   
    k.d('M-16 -171L-22 -202H22L16 -171Z', c); k.d(E(0, -186, 9, 12), '#fffbe8'); k.l('M0 -206V-168', '#24393e', 3, 0); k.l(`M34 -146V${-112 + tug}`, '#e8c48a', 3); k.f(E(34, -108 + tug, 5, 6), GOLD(-114 + tug, -102 + tug), 2);
    const fast = u < 0 ? 0 : Math.min(u, 3) * 2.6; for (let i = 0; i < 5; i++) { const w = t * (1.1 + i * .06) + fast + i * TAU / 5, r = 52 + sin(t * .9 + i * 2) * 9, f = Math.abs(sin(t * 14 + i)) * .7 + .3; k.at(n1(cos(w) * r), n1(-186 + sin(w) * r * .42), cos(w) * .4, .8 + (i % 3) * .14, () => { k.f(`M0 0C${-16 * f} -16 ${-20 * f} 2 0 5C${20 * f} 2 ${16 * f} -16 0 0Z`, i & 1 ? '#fff3d7' : '#e4c8f0', 2); k.l('M0 -3V7', '#6a5078', 3.4); }); }
  } };

// A bucket with the moon in it, and a crew.
N.moon = { box: [250, 200, 125, 178],
  still(k) {
    shade(k, 0, 86); k.l('M-70 -96C-86 -166 86 -166 70 -96', '#8a93a0', 7); k.f(R(-13, -158, 26, 11), WOOD(-158, -147), 2.2);
    k.f('M-74 -96L-56 -4C-30 8 30 8 56 -4L74 -96Z', ['#b8c6d4', '#5a6c88', -96, 4]); k.l('M-70 -72C-40 -60 40 -60 70 -72M-62 -28C-36 -18 36 -18 62 -28', '#44546e', 6); k.d('M-58 -80L-46 -12L-34 -8L-42 -76Z', '#f0f6fa', .55); k.f(E(0, -96, 74, 27), ['#d4dfe8', '#8092aa', -123, -69]); k.f(E(0, -95, 65, 23), ['#24306c', '#141c48', -118, -72], 2.4);
    for (const [x, y] of [[-40, -98], [44, -92], [30, -108], [-26, -106], [-44, -88]]) k.d(E(x, y, 1.8), '#fff3d7');
    toad(k, -88, 4, .5, ['#8fa8e8', '#4a5cb0', -60, -28]); toad(k, 92, 6, .62, ['#b89af0', '#6a4ab0', -60, -28]);
  },
  live(k, t, u) {
    const br = pop(u, .05, .3, .9, 2), tip = pop(u, 0, .15, .3, .7), w = sin(t * 1.4) * 2; k.light(0, -96, 90, '#fff0b8', .3);
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .5, q = br * 13, r = 40 - br * 8; k.at(n1(-14 + br * 8 + cos(a) * q * 1.2), n1(-95 + sin(a) * q * .5 + sin(t * 9 + i) * br * 3), 0, 1, () => { k.d(br < .02 ? E(0, 0, 40, 15) : `M0 0L${n1(cos(a - .8) * r)} ${n1(sin(a - .8) * 15)}A40 15 0 0 1 ${n1(cos(a + .8) * r)} ${n1(sin(a + .8) * 15)}Z`, '#fff3c0'); }); } if (br < .3) { k.d(E(-34, -99, 7, 3), '#e8d088', 1 - br * 3); k.d(E(-18, -88, 9, 3), '#e8d088', 1 - br * 3); }
    k.at(n1(24 + sin(t * .5) * 9), -92 + w + tip * -10, sin(t * 1.4) * .06 + br * sin(t * 12) * .16, 1.25, () => { for (const [x, c] of [[-9, '#ff7a6a'], [11, '#7fc8b0']]) { k.f(E(x, -13, 8, 10), [c, mix(c, '#2a1a3a', .5), -23, -3], 2.2); k.f(E(x, -26, 7), '#ffd9a8', 2); k.d(E(x - 2.6, -26, 1.5), INK); k.d(E(x + 2.8, -26, 1.5), INK); k.f(R(x - 6, -36, 12, 6), '#fff3d7', 1.8); } const o = sin(t * 2.2) * 5; k.l(`M-2 -8L-26 ${6 + o * .4}M4 -8L28 ${6 - o * .4}`, '#d9ac7c', 3.4); k.f('M-27 -9C-20 9 20 9 27 -9C14 -3 -14 -3 -27 -9Z', ['#c98a52', '#7a4a34', -9, 6], 2.2); });
    if (tip > .1 && k.pass) for (const [x, y] of [[-70, -112], [78, -108], [60, -124]]) k.d(E(x * (1 + tip * .1), y - tip * 16, 4, 6), '#8fd0f0', tip);
  } };

// Three crickets on toadstools, and a music stand.
N.crickets = { box: [330, 200, 165, 178],
  still(k) {
    shade(k, 0, 140); toad(k, -100, 2, 1.25, ['#ff8a6a', '#b83a4a', -60, -28]); toad(k, -8, -8, 1.55, ['#ffb45a', '#c8662c', -60, -28]); toad(k, 88, 2, 1.2, ['#b89af0', '#6a4ab0', -60, -28]);
    k.l('M140 0V-62M126 4L140 -8L154 4', '#8a5a34', 5); k.at(140, -72, -.1, 1, () => { k.f('M-22 12L-17 -20H17L22 12Z', WOOD(-20, 12)); k.f(R(-14, -18, 28, 24), '#fff7e2', 2); k.l('M-9 -11H9M-9 -4H9', '#6a5078', 2.2); k.d(E(-4, -11, 2.6), INK); k.d(E(5, -5, 2.6), INK); });
    k.f(E(-146, -4, 10, 6), '#7cc060', 2); k.f(E(40, 6, 12, 5), '#7cc060', 2);
  },
  live(k, t, u) {
    const play = pop(u, .5, .7, 3.2, 3.5), bow = pop(u, 3.4, 3.8, 4.5, 5), seat = [[-100, -66, 1, '#8fd060'], [-8, -90, 1.15, '#6cc0a0'], [88, -62, 1, '#c8d860']];
    seat.forEach(([x, y, s, c], i) => k.at(x, y - Math.abs(sin(t * 7 + i)) * play * 5, bow * .45 + sin(t * 1.4 + i) * .02, s, () => { const d = mix(c, '#1c3a34', .5), saw = play ? sin(t * 14 + i) * 7 : sin(t * 1.2 + i * 2) * 1.5; k.l('M-12 0L-28 -24L-22 2M8 0L22 -18L24 2', d, 4.4); k.f('M-15 0C-20 -22 -12 -38 0 -38C12 -38 20 -22 15 0Z', [c, d, -38, 0], 2.4); k.d('M-7 -2C-9 -18 -5 -28 0 -28C5 -28 9 -18 7 -2Z', '#fff3d7', .75);
      k.f(E(0, -46, 14, 12), [c, d, -58, -34], 2.4); play > .3 || bow > .3 ? (shut(k, -5, -46, 3.4), shut(k, 6, -46, 3.4)) : (eye(k, -5, -47, 3.2), eye(k, 6, -47, 3.2)); k.l(`M-6 -57Q-14 -74 ${-20 + saw * .3} -72M6 -57Q14 -74 ${20 + saw * .3} -72`, d, 3);
      if (i === 1) { k.f('M8 -8C2 -20 14 -26 18 -18C28 -22 32 -8 22 -4C18 2 10 0 8 -8Z', ['#d98a4a', '#8a4a2c', -26, 0], 2); k.l('M20 -18L32 -34', '#8a4a2c', 4); k.l(`M${2 + saw} -22L${34 + saw} -6`, '#fff3d7', 3); } else if (i === 0) { k.l(`M10 -26L${28 + saw * .3} -22`, '#ffe08a', 5); k.l(`M10 -26L14 -34`, d, 4); } else { k.f(E(18, -10, 14, 12), ['#ff9a7a', '#b84a4a', -22, 2], 2.2); k.d(E(18, -13, 10, 6), '#fff3d7'); k.l(`M4 -24L${14} ${-18 + saw * .5}`, '#ffe08a', 4); } }));
    if (play && k.pass) for (let i = 0; i < 5; i++) { const w = (t * .7 + i * .2) % 1, x = [-104, -60, -10, 40, 84][i] + sin(w * 6 + i) * 9; k.g.globalAlpha = sin(w * Math.PI) * play; k.at(x, -120 - w * 44, .1, .8, () => { k.d(E(0, 0, 7, 5), ['#ffd257', '#8fe4f0', '#ff9fc8'][i % 3]); k.l('M6 -1V-22L14 -17', ['#ffd257', '#8fe4f0', '#ff9fc8'][i % 3], 3.4, 0); }); k.g.globalAlpha = 1; }
  } };

const pics = new Map();
function still(id, d) { const key = id + d; let c = pics.get(key); if (!c) { if (pics.size > 3) pics.clear(); const [w, h, l, t] = N[id].box; c = K.canvas(w * d, h * d); const g = c.getContext('2d'); g.scale(d, d); g.translate(l, t); K.draw(g, k => N[id].still(k)); pics.set(key, c); } return c; }
// x, y are its feet and s the width of a square, as for every prop. u: seconds since it was touched, or -1.
function nook(g, id, x, y, s, t = 0, u = -1) { const q = N[id]; if (!q) return false; const [w, h, l, up] = q.box, m = g.getTransform(), d = Math.min(3, Math.max(.5, Math.ceil(Math.hypot(m.a, m.b) * s / 25) / 4)); g.drawImage(still(id, d), x - l * s / 100, y - up * s / 100, w * s / 100, h * s / 100); g.save(); g.translate(x, y); g.scale(s / 100, s / 100); K.draw(g, k => q.live(k, t, u), null, 6); g.restore(); }
// To fit a square of side q, for the Guide.
function small(g, q, id) { const b = N[id] && N[id].box; if (!b) return; const z = q / Math.max(b[0], b[1]) * .96; nook(g, id, q / 2 + (b[2] - b[0] / 2) * z, q / 2 + (b[3] - b[1] / 2) * z, z * 100); }
root.ArtNooks = { N, nook, small };
const prop0 = root.Art.prop; root.Art.prop = (g, type, x, y, s, o) => type === 'nook' ? nook(g, o && o.nook, x, y, s, o.t, o.used ? o.since : -1) : prop0(g, type, x, y, s, o);
})(typeof window === 'undefined' ? globalThis : window);
