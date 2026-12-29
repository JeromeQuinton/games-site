// The village that never opened its gate: Constance, who keeps the key, and Tansy, who has packed. Both tortoises. Also the wall of names and the rope that holds a house.
(function (root) {
'use strict';
const { ell, oval, wave, clamp } = root.ArtKit, { CAST, PARTS: { folk, face, mouth } } = root.ArtCast, { PROP, flame } = root.ArtBoard, M = root.ArtMove, N = '#0f1720';
const SHELL = ['#e8a85a', '#7d4630'], RIM = '#ffd79a';

// Room for a pack on the back, and for landing on it.
if (M) { M.BOX.tansy = [312, 252, 168, 202]; M.BOX.constance = [286, 200, 174, 162]; }

// ---- tortoises. The head sits on a long neck, z is how far up it is held.
const HEAD = 'M-26 1C-28 -16 -13 -25 4 -25C22 -25 33 -14 32 0C33 9 27 16 19 19C10 23 -4 23 -12 19C-21 15 -26 9 -26 1Z';
function neck(k, z, c) { k.f(`M-9 ${z + 12}C-7 ${z + 22} -8 24 -13 29H18C13 24 13 ${z + 22} 15 ${z + 12}Z`, [...c, z + 8, 32], 2.4); }
function snout(k, r, pale, firm) {
  if (k.back) return; k.d('M-20 10C-14 3 -2 5 6 1C14 5 25 3 29 9C26 15 22 18 18 18.500C10 22 -4 22 -11 18.500C-15 17 -18 14 -20 10Z', pale);
  for (const x of [2, 10]) k.d(ell(x, 4.500, 1.500, 1.200), N);
  if (r.mood !== 'calm') mouth(k, 6, 11, 5.500, r.mood); else k.l(firm ? 'M-7 10Q-5 13 0 12.500L6 13.500L12 12.500Q17 13 19 10' : 'M-6 10Q0 15.500 6 12.500Q12 15.500 18 10', N, 2.400);
}
const dome = k => { k.f('M-6 -4C-30 0 -45 -14 -43 -36C-41 -56 -24 -66 -4 -60Z', [...SHELL, -64, 0]); k.d('M-38 -40C-36 -52 -25 -60 -13 -59C-22 -54 -29 -46 -31 -36Z', '#fff0c4', .6); k.l('M-41 -28L-28 -30L-22 -46L-28 -57M-28 -30L-22 -14L-31 -7M-22 -14L-8 -12M-22 -46L-8 -48', '#6a3826', 2.600); };
// From behind, the shell is most of what there is to see.
const behind = k => { k.f('M-26 -34C-26 -56 -12 -62 1 -62C16 -62 29 -54 29 -34C29 -14 18 -4 1 -4C-15 -4 -26 -14 -26 -34Z', [...SHELL, -62, -2]); k.l('M-9 -46H12L20 -33L12 -20H-9L-17 -33ZM-9 -46L-14 -57M12 -46L18 -56M20 -33H28M12 -20L18 -9M-9 -20L-14 -9M-17 -33H-25', '#6a3826', 2.600); };
// Lying down, a tortoise rests on whatever is on its back.
const propped = (fig, up, bust) => (k, r, o) => { const q = clamp(Math.abs(r.rot || 0) / 1.42), s = q ? { ...r, y: r.y - up * q } : r; if (o.bust && bust) k.at(0, bust, 0, 1, () => fig(k, s, o)); else fig(k, s, o); };

const OLD = ['#dbe59c', '#84a35c'];
CAST.constance = propped(folk({ fur: OLD, coat: ['#d8587c', '#7e2750'], sleeve: '#d8587c', shoe: '#4a3444', scale: 1.100, tail: dome,
  body(k) { if (k.back) return; k.d('M-3 -42H13L12 -6C8 -4.500 2 -4.500 -2 -5.500Z', ['#fffaf0', '#e4d3d8', -42, -5]); k.l('M-3 -42Q-1 -24 -2 -6M13 -42Q13 -24 12 -6', '#ffb0c4', 2.600); for (const y of [-32, -22, -12]) k.d(ell(-7.500, y, 1.900), '#ffd76a'); k.l('M-17 -13L-11 -12', '#ffb0c4', 2.600); },
  head(k, r) {
    neck(k, -9, OLD); if (!k.back) k.l('M-5 13Q3 17 11 13M-6 18Q3 22 12 18', '#64803f', 1.800);
    k.f('M-17 26C-13 18 18 18 23 26L20 33L13 29L8 35L3 30L-3 35L-7 29L-14 33Z', ['#ffffff', '#d5d9ea', 20, 35], 2);
    k.at(0, -10, 0, 1, () => {
      k.f(ell(-8, -34, 11, 10), ['#ffffff', '#b9bdd2', -44, -24]); k.l('M-14 -36Q-8 -42 -3 -35Q-7 -30 -11 -34', '#9498b4', 1.800); k.l('M-22 -40L8 -31', '#ffcf5e', 2.600, 1); k.f(ell(-23, -40.500, 3.400), '#7fd0d6', 1.600);
      k.f(HEAD, [...OLD, -25, 21]); snout(k, r, '#f6f6d0', true);
      if (!k.back) { face(k, r, 9, -2); if (r.mood === 'calm' && !r.blink) for (const x of [-7, 16]) k.d(`M${x - 6} -2.500L${x - 5.500} -10H${x + 5.500}L${x + 6} -4.500Z`, '#b9cb80'); for (const x of [-7, 16]) k.l(ell(x, -1, 8.500, 8), '#ffd76a', 2.200); k.l('M1.500 -2Q4.500 -4.500 7.500 -2M-15.500 -2L-24 -6', '#ffd76a', 2.200); }
      k.f('M-26 -4C-30 -20 -14 -31 4 -30C22 -30 34 -19 31 -7C27 -14 22 -18 15 -19C10 -14 4 -17 2 -20C-3 -15 -9 -15 -12 -18C-18 -16 -23 -11 -26 -4Z', ['#ffffff', '#c3c7da', -30, -5], 2.200); k.l('M2 -20Q5 -24 4 -28M-12 -18Q-12 -23 -8 -27M15 -19Q18 -22 17 -26', '#9ca0ba', 1.600);
    });
  },
  front(k, r) { if (k.back) return behind(k); k.l('M-9 -40Q-7 -30 4 -27Q14 -30 16 -40', '#4fc4d8', 4, 1); k.at(4, -30, (r.tail || 0) * .5 - .06, .94, () => { k.l('M-6 5a6.500 6.500 0 1 0 13 0a6.500 6.500 0 1 0 -13 0', '#94a5b8', 4.600, 1); k.f('M-2.600 12H3.600V20H12V25H8.500V28H12V33.500H-2.600Z', ['#aebccb', '#56657a', 10, 34], 2.200); k.l('M-.500 14V30', '#e6eef6', 1.500); }); } }), 20, 9);

const YOUNG = ['#c4e67a', '#5fa04a'];
const button = (k, x, y, q) => { k.f(ell(x, y, q, q * .9), ['#ffee5a', '#f0a818', y - q, y + q], 2); k.d(ell(x - q * .25, y - q * .3, q * .4, q * .32), '#fffbd0'); };
CAST.tansy = propped(folk({ fur: YOUNG, coat: ['#58c0e4', '#1f6a9c'], sleeve: '#58c0e4', shoe: '#8a4a2c', scale: .940,
  tail(k, r) { if (!k.back) k.at(-12, -14, (r.tail || 0) * .22, 1, () => pack(k, r)); },
  body(k) { if (k.back) return; k.d('M-8 -28H14V-7C8 -5 -2 -5 -8 -7Z', '#2a78aa'); k.l('M-8 -28H14', '#bdeaf8', 2); k.f(ell(3, -18, 4.500), '#ffd84f', 1.500); },
  head(k, r) {
    neck(k, -4, YOUNG); k.at(0, -4, 0, 1, () => {
      k.f(HEAD, [...YOUNG, -25, 21]); snout(k, r, '#f2f8c0'); if (!k.back) { face(k, r, 9, -2); for (const [x, y] of [[-17, 1], [-14, 4], [25, 1], [22, 4]]) k.d(ell(x, y, 1.200), '#5f8a3a'); }
      k.f('M-27 -8C-30 -30 -12 -39 5 -38C23 -37 35 -26 32 -9C16 -18 -10 -18 -27 -8Z', ['#ff8f78', '#bf3450', -38, -8]); k.f('M-29 -5C-30 -10 -29 -13 -26 -14C-10 -23 16 -23 31 -14C34 -13 35 -9 34 -5C16 -15 -12 -15 -29 -5Z', ['#fff3d7', '#e8bf9a', -21, -5], 2.200); k.l('M-14 -19L-15 -13M-3 -21V-15M9 -21V-15M21 -18L22 -12', '#d99a80', 1.800);
      k.at(22, -29, .25 + (r.ear || 0), 1, () => { k.l('M-9 9Q-4 0 0 -8M-3 8Q4 2 9 -2', '#4f9a4a', 3, 1); k.f('M-8 8C-18 10 -22 4 -22 -1C-14 -2 -8 2 -8 8Z', ['#a5e06a', '#3f8a42', -2, 10], 1.600); for (const [x, y, q] of [[-9, -5, 6], [9, -4, 6], [0, -13, 6.500], [0, 1, 6.500]]) button(k, x, y, q); });
    });
  },
  front(k, r) { if (k.back) { behind(k); k.at(20, -14, 0, 1, () => pack(k, r)); } else k.l('M-12 -41Q-7 -26 -13 -10M15 -41Q19 -34 18 -28', '#8f4a2c', 5, 1); } }), 48, -14);
function pack(k, r) {
  const sway = r.tail || 0;
  k.l('M-44 -78L-58 -112M-30 -84L-24 -112', '#b9784a', 4.500, 1); k.f('M-66 -108L-52 -118L-46 -112L-60 -101Z', '#fff3d7', 2);
  k.f('M-32 -108C-34 -122 -16 -124 -14 -110L-18 -106H-29Z', ['#c9d6e4', '#66788e', -120, -104], 2);
  k.f('M-60 -82C-68 -84 -68 -102 -58 -102H-4C5 -102 5 -84 -3 -82Z', ['#b48cf0', '#5f3fa4', -102, -82]); k.l('M-46 -101V-83M-16 -101V-83', '#ffe08a', 4); k.l('M-61 -96Q-55 -92 -60 -88', '#e6d6ff', 2.200);
  k.f('M-58 -80C-72 -60 -72 -20 -60 -4C-42 3 -14 3 2 -4C12 -22 10 -62 0 -80C-18 -86 -42 -86 -58 -80Z', ['#efb060', '#94522e', -84, 2]); k.d('M-59 -70C-65 -52 -65 -30 -59 -16C-54 -32 -54 -54 -50 -72Z', '#ffe0a0', .7);
  k.f('M-61 -78C-44 -87 -14 -87 3 -78C8 -66 7 -56 2 -50C-16 -43 -42 -43 -60 -50C-66 -58 -66 -68 -61 -78Z', ['#ffca80', '#bb6c3a', -84, -46], 2.400); k.l('M-44 -80V-38M-14 -80V-38', '#7a3f28', 4); for (const x of [-44, -14]) k.f(`M${x - 5} -47H${x + 5}V-37H${x - 5}Z`, '#ffe08a', 1.800);
  k.f('M-52 -30C-40 -34 -20 -34 -8 -30L-10 -8C-22 -4 -40 -4 -51 -8Z', ['#e09a54', '#8a4a2c', -32, -6], 2.200); k.f('M-46 -31L-42 -42L-34 -38L-28 -43L-22 -31Z', ['#ffffff', '#c9d4e4', -43, -31], 1.800);
  k.at(-62, -46, -sway * 1.200 + .08, 1, () => { k.l('M0 0V8', '#fff0cc', 2.600, 1); k.f('M-9 10H9L7 25H-7Z', ['#8fe0e4', '#2f7f98', 10, 25], 2); k.l('M-9 13C-17 13 -16 22 -8 21', '#8fe0e4', 2.600, 1); k.d('M-5 12H-2L-2 22H-4Z', '#ffffff', .7); });
}

// ---- the wall of names: eleven plates, one for each who left. used lights a candle.
const PLATES = [[-50, -46], [-30, -47], [-10, -46], [10, -47], [30, -46], [50, -47], [-40, -23], [-20, -22], [0, -23], [20, -22], [40, -23]];
const STROKE = ['M-5 -1H4M-3 3H2', 'M-4 -1H5M-4 3H3', 'M-5 -1H1M-2 3H4'];
const posy = (k, x, y, c, z = 1) => k.at(x, y, 0, z, () => { k.l('M0 0Q-1 -7 1 -13M0 -2Q-5 -4 -7 -8', '#4f9a4a', 2.600, 1); for (const [a, b] of [[0, -5], [4.800, -1.500], [3, 4], [-3, 4], [-4.800, -1.500]]) k.f(ell(1 + a, -15 + b, 3.600), c, 1.300); k.d(ell(1, -15, 2.800), '#ffcf4a'); });
PROP['name-wall'] = (k, o) => {
  const t = o.t || 0, lit = !!o.used; if (!k.pass) oval(k.g, 0, 1, 76, 11, 'rgba(8,20,26,.34)');
  k.f('M-67 0L-65 -56H65L68 0C40 5 -40 5 -67 0Z', ['#c9d2c4', '#6d7f82', -58, 4]); k.l('M-66 -34H-60M60 -35H66M-66 -11H-52M52 -11H67M-52 -34V-32M-58 -11V1M-30 -11V-1M-6 -11V2M20 -11V1M44 -11V0M-42 -11H42', '#5d6f74', 2.400);
  k.f('M-72 -55C-73 -66 -68 -68 -56 -67L-24 -69L8 -67L40 -69L66 -67C73 -66 73 -56 70 -55Z', ['#eef0e0', '#8d9d98', -69, -54], 2.400); k.l('M-34 -67V-57M2 -66V-57M38 -67V-57', '#6f8184', 2.400);
  PLATES.forEach(([x, y], i) => { const w = 8.500; k.f(`M${x - w} ${y - 5}Q${x} ${y - 10} ${x + w} ${y - 5}V${y + 8}H${x - w}Z`, lit ? ['#fff4c4', '#f0b860', y - 8, y + 8] : ['#fffaf0', '#cdbfae', y - 8, y + 8], 2); k.at(x, y + 1, 0, 1, () => k.l(STROKE[i % 3], '#7a5a4c', 2)); });
  k.d('M-72 -56C-74 -68 -66 -71 -58 -68C-50 -73 -40 -70 -36 -66C-40 -58 -44 -62 -47 -57C-52 -62 -55 -52 -60 -55C-62 -46 -68 -48 -72 -56ZM44 -68C52 -73 66 -72 71 -65C74 -56 70 -50 66 -54C62 -60 58 -54 54 -60C50 -60 46 -62 44 -68Z', '#5fae4a'); k.d('M-69 -62C-64 -68 -56 -67 -50 -68C-44 -69 -42 -67 -40 -66C-50 -64 -60 -64 -69 -62ZM50 -68C58 -71 66 -69 69 -64C62 -66 56 -66 50 -68Z', '#b4e676');
  k.d('M-67 1C-72 -12 -62 -16 -57 -8C-52 -12 -46 -6 -46 2ZM34 3C36 -6 44 -8 48 -3C54 -14 66 -12 68 0Z', '#5fae4a'); k.d('M-65 -5C-64 -11 -59 -10 -57 -5C-59 -7 -62 -7 -65 -5ZM52 -4C56 -10 62 -9 64 -4C60 -7 56 -6 52 -4Z', '#b4e676');
  posy(k, -58, 4, '#ff9ac0'); posy(k, -46, 5, '#ffffff', .85); posy(k, 46, 5, '#ffe9f2', .85); posy(k, 60, 4, '#b99aff');
  if (lit) { k.light(0, -92, 62, '#ffc45a', .75); k.f('M-12 -66C-12 -72 12 -72 12 -66C8 -62 -8 -62 -12 -66Z', ['#ffd76a', '#b06a2c', -71, -63], 2); k.f('M-6 -68V-85Q0 -89 6 -85V-68Z', ['#fffdf2', '#ecd2b0', -87, -68], 2.200); k.d('M-6 -85Q-5 -76 -3 -77Q-1 -78 0 -85Z', '#ffffff'); if (k.pass) flame(k.g, 0, -85, 19, t); }
};

// ---- the rope that holds a house: ring in the ground to the house's corner post. post: false leaves the post out, so it can meet a drawn house at (42,-70). used is cut. Round a guardian it takes hit and state as well: cracked is fraying, gone is cut.
const rope = (k, d, w = 8) => { k.l(d, '#d9a860', w, 1); };
const TWIST = (() => { let d = ''; for (let i = 1; i < 11; i++) { const u = i / 11, x = -30 + 72 * u, y = -10 - 60 * u; d += `M${(x - 3.800).toFixed(1)} ${(y - 1.500).toFixed(1)}L${(x + 3.800).toFixed(1)} ${(y + 1.500).toFixed(1)}`; } return d; })();
const fray = (k, x, y, a) => k.at(x, y, a, 1, () => k.l('M0 0L10 -6M0 0L12 0M0 0L10 6', '#f4d59a', 2.600, 1));
PROP['house-rope'] = (k, o) => {
  const t = o.t || 0, cut = !!o.used || o.state === 'gone', q = cut ? 0 : Math.round(wave(t * 41) * (2 + 3 * clamp(+o.hit || 0)));
  if (o.post !== false) k.at(46, 0, cut ? 0 : .05, 1, () => { if (!k.pass) oval(k.g, 2, 1, 17, 6, 'rgba(8,20,26,.34)'); k.f('M-9 2V-88H11V2Z', ['#c98a52', '#6a3c28', -88, 2]); k.d('M-6 -84H-2V-4H-6Z', '#f0bd80', .7); k.l('M5 -60V-34M5 -22V-10', '#6a3c28', 2.200); k.f('M-13 -86H15V-95H-13Z', ['#f0bd80', '#9a5c34', -95, -86], 2.200); k.f('M-14 2L-12 -9H14L16 2Z', ['#c9d2c4', '#6d7f82', -9, 2], 2.200); });
  k.f('M-52 2C-50 -8 -12 -8 -8 2C-18 7 -42 7 -52 2Z', ['#a9b8b4', '#56696e', -7, 6]); k.d('M-46 -1C-40 -5 -26 -6 -20 -4C-28 -3 -38 -2 -46 -1Z', '#e2ebe2', .8); k.f('M-37 -1V-9H-23V-1Z', ['#7f90a2', '#3f4d5e', -9, 0], 2);
  k.at(-30, -8, cut ? -1.200 : .55, 1, () => k.l('M-8 -9a8 9 0 1 0 16 0a8 9 0 1 0 -16 0', '#8496a8', 4.600, 1));
  if (cut) { rope(k, 'M-39 -11C-48 -2 -36 8 -22 8C-8 8 -10 14 4 12'); k.l('M-41 0l6 -2M-29 5l3 5M-16 5l2 6M-5 9l4 4', '#8a5a2c', 2); fray(k, 5, 12, -.1); rope(k, 'M40 -70C30 -50 38 -24 34 -8C32 2 24 3 17 1'); k.l('M31 -52l8 -2M31 -38l8 -1M31 -24l8 0M29 -8l8 2M23 -2l2 7', '#8a5a2c', 2); fray(k, 17, 1, 3.100); }
  else { k.at(0, 0, 0, 1, () => { rope(k, `M-25 -14Q${6 + q} ${-40 + q} 42 -70`, 9); k.at(q * .5, q * .5, 0, 1, () => k.l(TWIST, '#8a5a2c', 2.200)); }); if (o.state === 'cracked') { k.d(ell(8, -43, 6, 4), '#6a3f20'); fray(k, 9, -46, -1.900); fray(k, 9, -40, .9); } k.f(ell(-24, -15, 7.500, 6.500), ['#f0c680', '#a86c34', -22, -8], 2.200); k.l('M-29 -17L-20 -12M-26 -20L-18 -16', '#8a5a2c', 2); k.l('M-21 -10Q-14 -4 -16 3', '#d9a860', 5, 1); if (k.pass) k.at(0, 0, 0, 1, () => { k.g.globalAlpha *= .55 + .45 * Math.min(1, Math.abs(q) / 2); k.l('M-6 -47Q-2 -53 5 -56M-10 -55Q-5 -62 3 -65M14 -24Q20 -27 24 -33M20 -16Q28 -20 32 -28', '#fffbe0', 3); }); }
  if (o.post !== false || cut) k.at(46, -70, 0, 1, () => { for (const y of [-5, 3]) k.l(`M-10 ${y}Q1 ${y + 5} 12 ${y}`, '#e2b268', 6.500, 1); k.l('M-6 -4l2 5M2 -2l2 5M-5 4l2 5M4 5l2 4', '#8a5a2c', 1.800); });
};

// ---- the Last Knot: what is left of an old binding, tied round a mooring post. It minds. Its sizes live here: ArtMove's tables are open, and Art.unit and Art.portrait, whose tables are not, are allowed for in heavy().
const BIG = 1.42, HEMP = ['#c98a46', '#f3c878', '#7d4c26'], ROOT = ['#75805a', '#b4c27e', '#434e3c'];
if (M) for (const id of ['last-knot', 'last-knot-calm']) { M.BIG[id] = BIG; M.TALL[id] = 118; M.BOX[id] = [390, 270, 185, 222]; }
const heavy = fig => (k, r, o) => o.bust ? k.at(2, -36, 0, .7, () => fig(k, r, o)) : o.act ? fig(k, r, o) : k.at(0, 0, 0, BIG, () => fig(k, r, o));
// A thick strand: ink, rope, a lit side and the ribs of its twist.
function strand(k, d, c, w) {
  k.l(d, c[0], w, 1); if (!k.pass || k.over) return; const g = k.g;
  g.save(); g.setLineDash([2.600, w * .5]); g.lineCap = 'butt'; k.l(d, c[2], w - 2); g.restore(); k.at(-1, -w * .2, 0, 1, () => k.l(d, c[1], w * .2));
}
const mixed = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u), curve = a => { const n = a.map(v => v.toFixed(1)); return `M${n[0]} ${n[1]}C${n[2]} ${n[3]} ${n[4]} ${n[5]} ${n[6]} ${n[7]}`; };
const tuft = (k, x, y, a, z = 1) => k.at(x, y, a, z, () => k.l('M0 0L19 -11M0 0L24 -3M0 0L23 6M0 0L15 13', '#f3d08c', 4.500, 1));
function limb(k, a) { strand(k, curve(a), HEMP, 17); const an = Math.atan2(a[7] - a[5], a[6] - a[4]); tuft(k, a[6] + Math.cos(an) * 8, a[7] + Math.sin(an) * 8, an); k.at(a[6], a[7], an, 1, () => { k.f(ell(0, 0, 14, 15), [HEMP[1], HEMP[0], -15, 15], 2.600); k.l('M-5 -12Q3 0 -5 12M5 -12Q12 0 5 12', HEMP[2], 2.800); }); }
function post(k) {
  k.f('M-23 2C-20 -30 -21 -70 -20 -106H20C21 -70 20 -30 24 2C10 7 -10 7 -23 2Z', ['#6f86a0', '#2c3a54', -106, 4]); k.d('M-15 -100H-8V-6H-17Z', '#a9c0d2', .55); k.l('M6 -96V-70M13 -34V-8M-2 -30V-14', '#26324a', 2.600);
  k.f('M-26 -104C-27 -120 27 -120 26 -104C16 -98 -16 -98 -26 -104Z', ['#e08058', '#8a3a34', -117, -99]); k.d('M-19 -106C-18 -113 -4 -114 4 -114C-6 -111 -12 -109 -14 -104Z', '#ffc79a', .8);
}
const sprig = (k, x, y, a, z = 1) => k.at(x, y, a, z, () => { k.l('M0 2Q3 -6 0 -14', '#5f8a48', 3, 1); k.f('M0 -12C-4 -22 4 -29 12 -28C13 -19 8 -11 0 -12Z', ['#b8e87a', '#4f9a4a', -28, -11], 1.800); k.f('M1 -7C-6 -14 -14 -14 -18 -9C-13 -2 -5 -2 1 -7Z', ['#a5dc6a', '#3f8a42', -14, -3], 1.800); });

// Both arms, as curves from the shoulder: at rest, wound up, come down, let go.
const ARM = { l: [[-42, -54, -74, -72, -94, -40, -84, -10], [-40, -66, -88, -84, -86, -132, -38, -132], [-38, -66, -22, -128, 66, -134, 92, -30], [-42, -34, -62, -34, -72, -10, -96, -8]], r: [[42, -54, 74, -72, 94, -40, 84, -10], [40, -66, 88, -84, 86, -134, 32, -138], [40, -58, 78, -100, 126, -72, 122, -12], [42, -34, 62, -34, 72, -10, 96, -8]] };
CAST['last-knot'] = heavy((k, r, o) => {
  const t = o.t || 0, p = clamp(o.p || 0), a = o.act || { attack: 'swing1', cast: 'cast', act: 'swing1', hit: 'hurt', down: 'fall', walk: 'run', ready: 'windup' }[o.pose] || 'idle', soft = u => 1 - (1 - clamp(u)) ** 3;
  const blow = /^swing|^shoot/.test(a), w = a === 'windup' ? soft(p) : a === 'cast' ? wave(p * Math.PI) : blow ? p < .28 ? soft(p / .2) : 0 : 0, h = blow && p >= .28 ? soft((p - .28) / .1) * (1 - clamp((p - .62) / .38) ** 2) : 0, u = a === 'hurt' ? 1 - soft(p) : 0, q = a === 'fall' ? soft(p * 1.400) : 0, dazed = a === 'stun', run = a === 'run' ? wave(t * 9) : 0, breath = wave(t * 2.400);
  const lean = -.13 * w + .17 * h - .2 * u - .2 * q + (dazed ? wave(t * 2.500) * .09 : 0) + run * .09, shake = a === 'windup' ? wave(p * 44) * 1.800 * p : 0;
  const reach = (n, d) => { const A = ARM[n]; let v = mixed(A[0], A[1], w); v = mixed(v, A[2], h); v = mixed(v, A[3], Math.max(q, dazed ? .8 : 0)); v[2] += d * breath * 2; v[5] += breath * 2; v[7] += run * d * 7 - 26 * u; v[6] += d * 10 * u; return v; };
  k.at(-7 * w + 9 * h - 10 * u + shake, -Math.abs(run) * 7, lean, 1, () => {
    for (const d of ['M-14 -4C-28 -12 -40 -2 -54 0', 'M14 -4C30 -14 40 -2 56 -1']) strand(k, d, ROOT, 11);
    if (!h) limb(k, reach('l', -1)); post(k);
    k.at(0, 24 * q, 0, 1 + .07 * w + .04 * u + .14 * q + breath * .008, () => {
      strand(k, 'M-30 -22C-72 -20 -74 -86 -30 -86', HEMP, 24); strand(k, 'M30 -86C74 -86 72 -20 30 -22', HEMP, 24);
      k.f(ell(1, -54, 47, 35), ['#3a2430', '#150f1c', -88, -20]);
      if (!k.back) {
        if (u > .1 || dazed || a === 'fall' && p > .1) { k.d(ell(2, -53, 16, 14), '#241826'); k.l(u > .1 ? 'M-7 -62L10 -53L-7 -44' : dazed ? 'M-6 -61L10 -45M10 -61L-6 -45' : 'M-10 -52Q2 -46 14 -52', '#ffe08a', 5); }
        else { const lx = 2 + 3 * h + wave(t * 1.200) * 2.200, ly = -52 + 2 * h - 3 * w; k.light(2, -53, 44, '#ffcf5a', .55); k.d(ell(2, -53, 16.500, 15.500), ['#fffbe0', '#ffc95a', -68, -38]); k.d(ell(lx + 1, ly, 6 - w, 7.500 - w), N); k.d(ell(lx + 3.500, ly - 3.500, 2.600), '#ffffff'); k.d(ell(lx - 1.500, ly + 4, 1.300), '#ffffff'); if (w < .4 && h < .2) k.d('M-20 -50C-17 -62 -4 -68 12 -72L-6 -78L-22 -70Z', '#2a1a28'); }
      }
      strand(k, 'M-50 -52C-32 -22 28 -20 52 -50', ROOT, 17); strand(k, 'M-46 -22C-22 -6 24 -6 48 -24', HEMP, 24);
      strand(k, 'M-32 -96C-44 -74 -22 -46 -42 -18', HEMP, 21); strand(k, 'M36 -96C24 -72 48 -46 34 -16', ROOT, 15);
      // the strand over the eye is its brow: up in the middle when it frets, down when it is cross
      const f = w > .4 || h > .2 ? 1 : 0; strand(k, f ? 'M-52 -76C-24 -92 -2 -64 14 -66C30 -68 42 -78 54 -76' : `M-54 -70C-34 -70 -14 ${-90 - breath} 6 -90C26 -90 38 -76 56 -80`, HEMP, 23);
      if (!k.back && !w && !h && !q && !dazed) k.f('M31 -80C25 -70 27 -62 33 -62S41 -70 31 -80Z', ['#dff8ff', '#6cc4ee', -80, -62], 2);
      sprig(k, 46, -90, .4); k.f('M-52 -84C-62 -92 -54 -102 -46 -98C-40 -106 -28 -102 -28 -92C-34 -86 -44 -84 -52 -84Z', ['#a5dc6a', '#4f8f48', -102, -84], 2);
    }, 1 - .1 * w + .07 * h - .36 * q + breath * .014);
    limb(k, reach('r', 1)); if (h) limb(k, reach('l', -1));
  });
});
// Undone: the rope has slid down round the post and settled.
CAST['last-knot-calm'] = heavy((k, r, o) => {
  const t = o.t || 0, b = wave(t * 1.500), TIER = [[0, -13, 66, 15], [-2, -30, 59, 14], [2, -47 - b, 51, 13]];
  const half = (i, front) => { const [x, y, rx, ry] = TIER[i]; strand(k, `M${x - rx} ${y.toFixed(1)}A${rx} ${ry} 0 0 ${front ? 0 : 1} ${x + rx} ${y.toFixed(1)}`, i === 1 ? ROOT : HEMP, i === 1 ? 18 : 21); };
  strand(k, 'M52 -8C78 -4 74 12 96 4', HEMP, 17); tuft(k, 100, 2, -.2, .9); for (let i = 0; i < 3; i++) half(i, false); post(k); for (let i = 0; i < 3; i++) half(i, true);
  if (!k.back) { k.f('M-17 -20C-12 -33 16 -33 22 -20C16 -8 -11 -8 -17 -20Z', ['#4a2c38', '#1c1220', -31, -10], 3); k.l('M-8 -16Q3 -30 14 -16', '#ffe08a', 4.500); k.light(2, -20, 34, '#ffd070', .4); k.d(ell(-25, -12, 6, 4), '#ff7a6a', .55); k.d(ell(31, -12, 6, 4), '#ff7a6a', .55); }
  sprig(k, -50, -34, -.3 + b * .04, 1.050); posy(k, 48, -50 - b, '#ffd1e4', 1.150); posy(k, 34, -46 - b, '#ffffff', .85);
});
})(typeof window === 'undefined' ? globalThis : window);
