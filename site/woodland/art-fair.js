// The Friday fair and what goes with it: a bun thrower, straw skittles, a giant cheese, a bell, bunting, a finish ribbon, a stall, scarf icons and a photograph frame.
(function (root) {
'use strict';
const { TAU, INK, LINEN, EMBER, P, ell, disc, oval, halo, clamp, ease, wave, bump, draw, mix } = root.ArtKit, AB = root.ArtBoard, { PROP, star } = AB, { CAST, PARTS: { earR, mouth, face } } = root.ArtCast, M = root.ArtMove, { SCARF } = root.ArtGear, N = '#0f1720', lite = () => root.Art.lite | 0;
const WOOD = ['#c98a50', '#7a4a2a'], RED = '#e8505a', CREAM = '#fff3d7';

const bun = (k, x, y, z = 1, a = 0) => k.at(x, y, a, z, () => { k.f('M-13 5C-17 -14 17 -14 13 5C9 10 -9 10 -13 5Z', ['#ffcf7a', '#c9742c', -10, 8], 2.2); k.l('M-8 -4L7 1M7 -5L-7 1', '#fff6e0', 3); k.d(ell(-6, -5, 3.5, 1.8), '#ffffff', .55); });
const paper = (k, x, y, z = 1, t = 0, lit = 1) => k.at(x, y, wave(t * 1.8 + x) * .07, z, () => { if (lit) k.light(0, 11, 34, '#ffb84a', .55); k.l('M0 -3V3', '#7a4a2a', 2); k.f('M-7 3H7C15 8 15 18 7 22H-7C-15 18 -15 8 -7 3Z', ['#ffe9a0', '#ff9a3c', 3, 22], 2); k.l('M-3 4C-7 9 -7 16 -3 21M3 4C7 9 7 16 3 21', '#d9702a', 1.5); k.f('M-7 1H7V5H-7ZM-6 20H6V24H-6Z', '#a5432f', 1.4); });

// ---- the bun thrower: a hedgehog with a tray, a floury apron and an excellent arm
M.FINE['bun-baker'] = { windup: 8, shoot: 10 }; M.BOX['bun-baker'] = [280, 210, 135, 160]; M.TALL['bun-baker'] = 92;
CAST['bun-baker'] = (k, r, o) => {
  // fair.js holds the wind-up at a fifth of the way, so the whole pose is there by then
  const p = o.p || 0, act = o.act, cast = act === 'shoot' || act === 'cast' || /^swing/.test(act), up = act === 'windup' ? ease(clamp(p / .2)) : 0, wind = act === 'windup' ? up : cast ? 1 - clamp(p / .3) : 0, let_go = cast ? bump(clamp((p - .18) / .6)) : 0;
  const A = act === 'cheer' ? -2.6 + wave(o.t * 14) * .3 : act === 'windup' ? -.5 - 3.2 * up : cast ? p < .3 ? -3.7 + 3.2 * ease(p / .3) : -.5 + .1 * p : -.75 + wave(o.t * 2.4) * .06, held = !cast || p < .22 || p > .85;
  k.at(r.x * .4, act === 'cheer' ? r.y : act === 'run' ? r.y * .7 : 0, r.rot, 1, () => k.at(0, 0, -.24 * wind + .3 * let_go + (act === 'run' ? .1 : 0), 1, () => {
    for (const [x, a] of [[-9, r.ll], [10, r.rl - .5 * wind]]) k.at(x + (x > 0 ? 7 * wind : 0), -10 - (x > 0 ? 7 * wind : 0), a, 1, () => k.f('M-6 -4H5L6 4C12 4 13 10 9 10H-6Z', ['#8a5a3a', '#54301f', -4, 10], 2));
    // the coat of spines
    let d = 'M-8 -4'; const n = 11; for (let i = 0; i <= n; i++) { const a = 1.75 + i / n * 3.3, R = 1 + (i % 2 ? .02 : 0), x = Math.cos(a) * 37 * R, y = -44 + Math.sin(a) * 41 * R, b = a + 1.65 / n, tx = Math.cos(b) * 50, ty = -44 + Math.sin(b) * 53; d += `L${x.toFixed(1)} ${y.toFixed(1)}` + (i < n ? `L${tx.toFixed(1)} ${ty.toFixed(1)}` : ''); }
    k.f(d + 'L18 -60L14 -6Z', ['#a5795a', '#4d3230', -94, 0]); if (k.pass && !k.back) k.l('M-28 -30l-9 3M-31 -46l-10 -2M-27 -62l-9 -6M-17 -76l-5 -9M-22 -20l-8 6', '#dcb48a', 3);
    if (k.back) k.l('M-20 -22l-6 7M-6 -30l-5 8M10 -26l-5 8M-18 -46l-7 6M-2 -52l-6 8M14 -48l-6 8M-10 -68l-6 7M6 -72l-5 8', '#dcb48a', 3.2);
    else { k.f('M-15 -40C-20 -26 -19 -12 -15 -5C-4 0 14 0 21 -6C26 -18 24 -30 18 -40Z', ['#fffdf4', '#d9d3dc', -40, 0], 2.2); k.l('M-17 -22H23', '#ff8f6a', 4.5); k.f('M-4 -17H13V-7H-3Z', '#ffd6a8', 1.6); }
    k.at(3, -57 + r.bob, r.head + .06 * let_go, 1, () => { if (k.back) return; k.f(ell(-13, -14, 8), ['#e8b98a', '#a5694a', -22, -6]); k.d(ell(-13, -13, 4.5), '#ffb3a0');
      k.f('M-18 0C-20 -20 0 -26 15 -20C24 -16 27 -8 34 -3C40 -2 41 5 35 7C26 16 8 20 -4 17C-14 14 -18 8 -18 0Z', ['#ffe6c4', '#dba878', -22, 18]); k.f(ell(36, 1, 5.5, 5), N, 1.2); k.d(ell(37.5, -.8, 1.8, 1.2), '#ffffff', .9); const wink = up > .5; if (wink) k.l('M8 -4Q13 -9 18 -4', N, 3.2); else { k.d(ell(12, -4, 4.2, 5.5), N); k.d(ell(13.5, -6, 1.6), '#ffffff'); } k.l('M9 -14Q14 -17 19 -13', '#7a4a34', 2.6); k.d(ell(4, 6, 5, 3.4), '#ff8a78', .6); k.l(act === 'windup' ? 'M19 9Q23 12 27 8' : 'M15 9Q22 15 28 8', N, 2.6);
      k.f('M-22 -13C-14 -32 12 -34 21 -17C8 -20 -8 -18 -22 -13Z', [RED, '#a02a4a', -32, -13], 2.2); for (const [x, y] of [[-9, -20], [1, -24], [11, -21]]) k.d(ell(x, y, 2.2), '#fff3d7'); k.f('M-20 -14L-31 -12L-24 -6ZM-20 -14L-30 -21L-21 -21Z', RED, 1.8); });
    // the tray of buns, held at the hip
    k.at(-3, -20, .04 - .12 * wind, 1, () => { if (k.back) return; for (const [x, y] of [[-13, -7], [3, -8], [18, -7], [-5, -15], [11, -16]]) bun(k, x, y, .8); k.f('M-28 -5H33L29 5H-24Z', [...WOOD, -5, 5], 2.2); k.l('M-20 0H24', '#f0c080', 2); k.f(ell(26, 0, 6), '#e8b98a', 2); });
    if (up > .5) k.light(-14, -76, 42, '#ffd062', .8); k.at(14, -35, A, 1 + .22 * wind, () => { k.l('M0 0L2 21', '#fffdf4', 10, 1); k.f(ell(2, 25, 6.5), '#e8b98a', 2); if (held) bun(k, 3, 35 + 4 * wind, 1.05 + .35 * wind, -A); });
  }, r.sq));
};
// ---- a skittle: straw tied in the shape of one, with a painted face that expects the worst
M.FINE.skittle = { hurt: 12, fall: 9, fly: 13 }; M.BOX.skittle = [250, 280, 125, 215]; M.TALL.skittle = 92;
CAST.skittle = (k, r, o) => {
  const p = o.p || 0, act = o.act, fly = act === 'fly', wob = act === 'hurt' ? Math.cos(p * 19) * (1 - p) ** 1.3 * -.42 : act === 'stun' ? wave(o.t * 5) * .24 : act === 'windup' ? wave(p * 30) * .1 : wave(o.t * 2.4) * .025, down = act === 'fall' ? clamp(p * 1.7) ** 2 : 0, land = clamp((p - .78) / .22);
  const body = () => { const tuft = (x, y, a, z) => k.at(x, y, a, z, () => k.f('M-8 2L-13 -13L-5 -8L-2 -18L3 -8L9 -15L8 2Z', ['#ffe99a', '#dc9a2c', -18, 2], 2));
    k.f('M-20 0C-30 -18 -26 -38 -14 -50C-9 -56 -12 -62 -14 -70C-14 -88 16 -88 16 -70C14 -62 11 -56 16 -50C28 -38 32 -18 22 0C10 5 -8 5 -20 0Z', ['#ffe08a', '#c98630', -86, 2]); k.l('M-14 -6C-20 -20 -17 -34 -8 -46M-2 -2C-6 -18 -5 -32 0 -48M11 -4C16 -20 14 -34 7 -46', '#a8702a', 2); k.l('M-7 -10C-12 -20 -10 -32 -4 -42M6 -8C9 -20 8 -30 4 -42', '#fff0b0', 2);
    k.f('M-17 -54C-8 -49 10 -49 19 -54L17 -45C9 -41 -7 -41 -15 -45Z', [RED, '#a82a48', -54, -42], 2); k.f('M15 -50L27 -57L25 -47L29 -39L15 -45Z', RED, 1.8); k.f('M-25 -12C-10 -5 12 -5 27 -12L25 -4C12 2 -10 2 -23 -4Z', ['#5fb8d8', '#2f6f9f', -12, 0], 2); tuft(1, -84, 0, .8);
    if (k.back) return; if (fly || act === 'fall') { for (const x of [-5, 9]) { k.f(ell(x, -72, 5, 6), '#ffffff', 1.6); k.d(ell(x + .5, -72, 1.8), N); } k.f(ell(3, -61, 4.5, 3.4), '#6a2a2a', 1.4); } else if (act === 'hurt' || act === 'windup' || act === 'stun') { for (const x of [-5, 9]) k.d(ell(x, -71, 2.6, 4.2), N); k.l('M-10 -79L-3 -81M14 -79L7 -81', N, 2.4); k.l('M-3 -61Q0 -64 3 -61T9 -61', N, 2.6); } else if (act === 'cheer') { k.l('M-9 -70Q-5 -76 -1 -70M6 -70Q10 -76 14 -70', N, 2.8); k.d('M-3 -65H9C9 -58 -3 -58 -3 -65Z', N); } else { for (const x of [-5, 9]) { k.d(ell(x, -71, 2.8, 4), N); k.d(ell(x + .8, -72.5, 1.1), '#ffffff'); } k.l('M-1 -62H8', N, 2.6); } k.d(ell(-10, -65, 3, 2), '#ff7a5a', .7); k.d(ell(13, -65, 2.6, 2), '#ff7a5a', .7); };
  if (fly) k.at(0, -118 * bump(clamp(p / .82)) - 10 * bump(land) - 14 * clamp(p * 4), 1.57 + (p < .82 ? (p / .82) * TAU * 1.5 - 1.57 * (1 - p / .82) : TAU * 1.5) , 1, () => k.at(0, 42, 0, 1, body));
  else if (act === 'fall') k.at(20 * down, -14 * down, 1.57 * down + (p > .6 ? bump((p - .6) / .4) * -.14 : 0), 1, body);
  else k.at(0, act === 'cheer' ? r.y * .8 : 0, wob, 1, body);
};
// ---- things for the high street at dusk. A square is 100 units; feet, or the middle of the bottom edge, at 0,0.
const HOLES = [[-24, -20, 9], [14, -32, 7], [30, 4, 8], [-6, 6, 6], [-34, 12, 5], [8, 30, 10], [-20, 34, 6], [36, -20, 4], [-4, -40, 5]];
PROP.cheese = (k, o) => { const a = o.spin || 0, h = clamp(o.hit || 0), R = 55; if (!k.pass) oval(k.g, 0, 1, 52, 11, 'rgba(8,20,26,.3)');
  k.at(0, 0, 0, 1 + h * .12, () => k.at(0, -R, 0, 1, () => {
    k.f(ell(-9, 0, R - 3, R), ['#d9502f', '#8f2438', -R, R]); k.at(0, 0, a, 1, () => { k.f(ell(0, 0, R), ['#f06a3c', '#c23a34', -R, R]); k.f(ell(0, 0, R - 8), '#ffd257', 2); k.d(ell(0, 0, R - 14), '#ffe07a'); for (const [x, y, q] of HOLES) { k.d(ell(x, y, q), '#d9942a'); k.d(ell(x + q * .15, y + q * .22, q * .75), '#f0b23c'); } k.f(`M0 0L${R - 6} -13C${R - 2} 0 ${R - 3} 8 ${R - 7} 15Z`, '#a52c36', 2.4); k.d(`M5 1L${R - 9} -7C${R - 6} 0 ${R - 7} 6 ${R - 10} 10Z`, '#7a2030'); });
    k.d('M-38 -26C-30 -40 -16 -47 -2 -48C-14 -42 -26 -32 -32 -20Z', '#ffffff', .5); if (h && k.pass) { k.d(ell(0, 0, R), '#ffffff', h * .55); } }), 1 - h * .1); };
PROP['fair-bell'] = (k, o) => { const t = o.t || 0, u = o.rung === true ? 1 : clamp(o.rung || 0), a = wave(t * 17) * .55 * u + wave(t * 1.6) * .03;
  k.f('M-34 1L-28 -9H28L34 1Z', [...WOOD, -9, 1], 2.4); for (const x of [-24, 24]) k.f(`M${x - 5} -6V-108H${x + 5}V-6Z`, [...WOOD, -108, -4], 2.2); k.l('M-24 -34L-10 -9M24 -34L10 -9', '#a86a3c', 5, 1); k.f('M-40 -102L0 -128L40 -102L36 -94L0 -116L-36 -94Z', [RED, '#982a48', -128, -94], 2.4); k.f('M-30 -100H30V-92H-30Z', '#e8b06a', 2); k.f(ell(0, -127, 5), '#ffd35a', 1.8);
  if (u && k.pass) halo(k.g, 0, -74, 70, '#ffe08a', u * .7, true);
  k.at(0, -92, a, 1, () => { k.at(0, 40, -a * .7, 1, () => { k.l('M0 0C3 10 -3 18 0 30', '#fff0cc', 3.5, 1); k.f('M-5 28H5L7 42H-7Z', RED, 1.8); }); k.f(ell(0, 40, 6.5), '#a86a24', 2); k.f('M-22 37C-17 28 -17 6 -8 3C-6 -2 6 -2 8 3C17 6 17 28 22 37C10 43 -10 43 -22 37Z', ['#fff0a0', '#d9922c', 0, 40]); k.d('M-12 32C-9 22 -9 12 -4 6C-7 16 -6 26 -7 34Z', '#ffffff', .75); k.l('M-19 31C-8 36 8 36 19 31', '#a86a24', 2.4); });
  if (u > .05 && k.pass) for (const s of [-1, 1]) k.l(`M${s * 40} -84Q${s * 47} -68 ${s * 40} -52M${s * 52} -92Q${s * 63} -68 ${s * 52} -44`, '#fff3b0', 4 * u); };
// Flags on a string. w is how many squares it spans, posts false leaves the poles out, lamps false the lanterns.
const FLAG = [RED, '#ffd35a', '#5fc0b8', '#fff3d7', '#b07ae0', '#ff9a4a'];
PROP.bunting = (k, o) => { const W = (o.w || 4) * 100, t = o.t || 0, H = -(o.h || 1.7) * 100, posts = o.posts !== false, sag = 16 + W * .06, n = Math.max(3, Math.round(W / 34)), y = u => H + 6 + sag * 4 * u * (1 - u), L = -W / 2;
  if (posts) for (const s of [-1, 1]) { k.f(`M${s * W / 2 - 5} 2V${H}H${s * W / 2 + 5}V2Z`, [...WOOD, H, 0], 2.2); k.f(ell(s * W / 2, H - 4, 7), '#ffd35a', 2); }
  k.l(`M${L} ${H + 6}Q0 ${H + 6 + sag * 2} ${W / 2} ${H + 6}`, '#fff0cc', 3, 1);
  for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = L + u * W; if (o.lamps !== false && i % 4 === 2) continue; k.at(x, y(u), (u - .5) * -.5 * sag / 30 * .5 + wave(t * 3 + i * .9) * .13, 1, () => { k.f('M-12 0H12L0 27Z', FLAG[i % 6], 2); if (i % 2) k.l('M-7 6H7', '#ffffff', 2.4); }); }
  if (o.lamps !== false) for (let i = 2; i < n; i += 4) { const u = (i + .5) / n; paper(k, L + u * W, y(u) + 3, 1.05, t); } };
// A chequered ribbon between two posts. The racers run sideways, so it goes from the far side of the lane to the near side; w is the width of the lane in squares. across true turns it to run left to right.
PROP.finish = (k, o) => { const t = o.t || 0, W = (o.w || 2) * 100, q = o.torn === true ? 1 : clamp(o.torn || 0), A = o.across ? [-W / 2, 0] : [0, -W * .46], B = o.across ? [W / 2, 0] : [0, W * .46], top = -62;
  const post = ([x, y]) => k.at(x, y, 0, 1, () => { if (!k.pass) oval(k.g, 0, 1, 14, 5, 'rgba(8,20,26,.3)'); k.f('M-6 2V-92H6V2Z', ['#fff6e0', '#c9b79a', -92, 0], 2.2); k.d('M-6 -76L6 -84V-72L-6 -64ZM-6 -50L6 -58V-46L-6 -38ZM-6 -24L6 -32V-20L-6 -12Z', RED); k.f(ell(0, -96, 8), ['#ffe78a', '#d9922c', -104, -88], 2); k.at(5, -88, 0, 1, () => k.f(`M0 0Q12 ${-4 + wave(t * 5) * 3} 26 ${2 + wave(t * 5 + 1) * 3}L20 9L27 ${16 + wave(t * 5 + 1) * 3}Q12 ${12 + wave(t * 5) * 3} 0 18Z`, FLAG[y < 0 || x < 0 ? 2 : 4], 1.8)); });
  // the ribbon in pieces, from a to b, each a small tile
  const strip = (from, dir, len, loose) => { const n = Math.max(3, Math.round(len / 15)), hh = 20; let x = from[0], y = from[1] + top; const T = []; for (let i = 0; i <= n; i++) { T.push([x, y]); const u = i / n, s = len / n, fall = loose * Math.min(1, u * 1.7 + .1), wv = wave(t * 9 + i * .8) * loose; x += dir[0] * s * (1 - fall * .55) + loose * 9 * u * (.6 + wv * .3); y += dir[1] * s * (1 - fall * .75) + fall * s * .85 + (loose ? wv * 2.5 : 0); }
    const up = T.map(v => v[0].toFixed(1) + ' ' + v[1].toFixed(1)), sx = o.across ? 0 : 19, sy = o.across ? hh : 9, lo = T.map(v => (v[0] + sx).toFixed(1) + ' ' + (v[1] + sy).toFixed(1)).reverse(), end = loose ? 'L' + (T[n][0] + sx / 2 + (o.across ? 6 : 0)).toFixed(1) + ' ' + (T[n][1] + sy / 2 + (o.across ? 0 : 7)).toFixed(1) : ''; k.f('M' + up.join('L') + end + 'L' + lo.join('L') + 'Z', '#fffaf0', 2.2); if (k.pass) for (let i = 0; i < n; i++) for (const j of [0, 1]) if ((i + j) % 2) { const a = T[i], b = T[i + 1], X = j * sx / 2, Y = j * sy / 2; k.d(`M${a[0] + X} ${a[1] + Y}L${b[0] + X} ${b[1] + Y}l${sx / 2} ${sy / 2}L${a[0] + X + sx / 2} ${a[1] + Y + sy / 2}Z`, '#26364a'); } };
  // Going straight away from us a ribbon would be a line, so the far post stands a little to the right.
  const lean = o.across ? 0 : 34; if (!o.across) { A[0] = lean / 2; B[0] = -lean / 2; } const D = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / D, (B[1] - A[1]) / D]; post(A);
  if (!q) strip(A, u, D, 0); else { strip(A, u, D * .5, ease(q)); strip(B, [-u[0], -u[1]], D * .5, ease(q)); }
  post(B); if (q > 0 && q < 1 && k.pass && lite() < 2) for (let i = 0; i < 12; i++) { const a = i * 2.4; k.at(Math.cos(a) * 80 * ease(q), top - 10 - bump(q) * 50 + Math.sin(a) * 40 * q + q * q * 50, a + t * 8, 1, () => k.d('M-5 -3H5V3H-5Z', FLAG[i % 6], 1 - q * q)); } };
const GOODS = { buns: k => { for (const [x, y] of [[-46, 0], [-20, 0], [6, 0], [-33, -11], [-7, -11], [-20, -21]]) bun(k, x, y, .95); for (const x of [30, 48]) { k.f(`M${x - 8} 6L${x - 10} -10H${x + 10}L${x + 8} 6Z`, '#5fb8c4', 2); k.l(`M${x - 4} -14Q${x - 7} -20 ${x - 3} -26M${x + 4} -14Q${x + 1} -20 ${x + 5} -26`, '#ffffff', 2.4); } },
  scarves: k => { Object.values(SCARF).forEach((c, i) => k.at(-48 + i * 19, -16, 0, 1, () => { k.f('M-8 -8H8L7 22L0 18L-7 22Z', [c[0], c[1], -8, 22], 2); k.l('M-7 12H7', c[2], 3); })); }, 
  games: k => { for (const [x, c] of [[-46, '#ffd35a'], [-24, '#b07ae0'], [44, '#5fc0b8']]) { k.f(ell(x, -7, 11), [c, mix(c, INK, .35), -18, 4], 2); for (const s of [-1, 1]) k.f(ell(x + s * 8, -19, 5), c, 1.8); k.d(ell(x - 3.5, -8, 1.8), N); k.d(ell(x + 3.5, -8, 1.8), N); } for (const [x, y] of [[-2, 0], [22, 0], [10, -16]]) { k.f(`M${x - 9} 6V-9H${x + 9}V6Z`, ['#e8eef4', '#8a9ab0', -9, 6], 2); k.l(`M${x - 8} -3H${x + 8}`, RED, 4); } } };
PROP.stall = (k, o) => { const t = o.t || 0, c = o.col || RED; if (!k.pass) oval(k.g, 0, 2, 82, 12, 'rgba(8,20,26,.3)'); for (const x of [-66, 66]) k.f(`M${x - 4} 0V-122H${x + 4}V0Z`, [...WOOD, -122, 0], 2); k.f('M-62 -118H62V-40H-62Z', ['#5a3448', '#38243c', -118, -40], 2); if (k.pass) { halo(k.g, 0, -84, 80, '#ffb84a', .55, true); }
  k.at(0, -52, 0, 1, () => (GOODS[o.goods] || GOODS.buns)(k)); k.f('M-74 -48H74V-38H-74Z', ['#ffd9a0', '#b87a48', -48, -38], 2.2); k.f('M-70 -38H70L66 0H-66Z', [...WOOD, -38, 0], 2.4); k.l('M-68 -25H68M-67 -12H67', '#e8b07a', 2.4); k.f('M-24 -34H24V-8H-24Z', CREAM, 2); if (o.goods === 'scarves') { k.f('M-15 -28C-6 -22 6 -22 15 -28C18 -22 12 -18 8 -18L10 -11L2 -12L1 -18C-8 -18 -18 -22 -15 -28Z', '#5fa0e0', 1.6); } else if (o.goods === 'games') { k.at(0, -21, 0, .11, () => { if (k.pass) star(k.g, 0, 0, 100, '#ffb02f'); }); } else bun(k, 0, -20, .95);
  k.f('M-70 -120L-62 -144H62L70 -120L80 -108H-80Z', [CREAM, '#e6cfa8', -144, -108]); if (k.pass) for (let x = -64; x < 70; x += 32) k.d(`M${x * .86 - 7} -144H${x * .86 + 7}L${x + 8} -108H${x - 8}Z`, c); for (let i = 0; i < 10; i++) k.f(`M${-80 + i * 16} -109h16v5a8 9 0 0 1 -16 0Z`, i % 2 ? c : CREAM, 1.8); for (const x of [-56, 56]) paper(k, x, -97, .95, t); k.f('M-3 -144V-162H1V-144Z', '#8a5636', 1.6); k.f(`M1 -162Q12 ${-166 + wave(t * 4) * 3} 24 ${-160 + wave(t * 4 + 1) * 3}L18 -154L24 ${-147 + wave(t * 4 + 1) * 3}Q12 -152 1 -148Z`, '#ffd35a', 1.8); };

// ---- a scarf as an icon, centred on x,y and s across
const icon0 = root.Art.icon; root.Art.icon = (g, name, x, y, s, col) => { const n = typeof name === 'string' && name.startsWith('scarf-') ? name.slice(6) : null, c = n && SCARF[n]; if (!c) return icon0(g, name, x, y, s, col); const [a, b, d] = c, st = n === 'stripe'; g.save(); g.translate(x, y); g.scale(s / 84, s / 84);
  draw(g, k => { const mark = y => { if (n === 'moss') k.d(`M0 ${y - 7}C8 ${y - 1} 6 ${y + 6} 0 ${y + 8}C-6 ${y + 6} -8 ${y - 1} 0 ${y - 7}Z`, d); if (n === 'ember') k.d(`M0 ${y - 8}C7 ${y - 1} 5 ${y + 6} 0 ${y + 7}C-5 ${y + 6} -7 ${y - 1} 0 ${y - 8}Z`, d); if (n === 'sky') k.d(ell(0, y, 7, 4.5), d); if (n === 'plum') { k.d(ell(-3, y - 4, 3), d); k.d(ell(3, y + 4, 3), d); } if (n === 'gold' && k.pass) star(k.g, 0, y, 8, d); };
    for (const [r, l] of [[-.1, 38], [.36, 34]]) k.at(-13, -2, r, 1, () => { k.f(`M-8 -4C-9 12 -10 ${l - 10} -11 ${l}L10 ${l - 2}C10 ${l - 12} 9 10 8 -4Z`, [a, b, 0, l]); if (st) for (const y of [8, 18, 28]) k.l(`M-9 ${y}H9`, d, 5.5); else { k.l(`M-10 ${l - 6}H9`, d, 3.5); mark(l - 18); } for (const q of [-7, 0, 7]) k.l(`M${q} ${l - 1}V${l + 4}`, a, 3, 1); });
    k.f('M-33 -24C-34 -40 34 -40 33 -24C34 -4 14 4 0 4C-16 4 -34 -6 -33 -24Z', [a, b, -36, 4]); k.f('M-24 -23C-22 -32 22 -32 24 -23C20 -14 -20 -14 -24 -23Z', mix(b, INK, .45), 2.2); if (st) k.l('M-27 -14L-21 -5M-11 -13L-9 2M5 -13L5 3M20 -16L17 -2', d, 5.5); else k.l('M-27 -10C-14 1 14 1 27 -10', d, 3); k.f(ell(-13, -1, 10, 9), [a, b, -10, 8], 2.4); }, null, 7); g.restore(); return true; };

// ---- a photograph pegged on a string. Give the picture as o.img and it hangs and sways with the card; without one the card is drawn round what is already there, flat.
const fx0 = root.Art.fx; root.Art.fx = (g, kind, x, y, s, k, o = {}) => { if (kind !== 'photo') return fx0(g, kind, x, y, s, k, o);
  const w = o.w || 240, h = o.h || 160, u = clamp(k === undefined ? 1 : k), t = o.t || 0, e = Math.max(8, Math.min(w, h) * .06), foot = e * 2.6, z = e / 12, top = -h / 2 - e, still = !o.img; if (u <= 0) return; const drop = still ? 0 : (1 - ease(clamp(u * 1.6))) * -(h + 80), a = still ? 0 : -.022 + wave(t * 1.3) * .008 + wave(u * 16) * (1 - u) * .16;
  g.save(); g.translate(x, y); g.globalAlpha *= clamp(u * 4); const sx = w * .5 + e + 34 * z; g.lineCap = 'round'; for (const [c, q] of [[INK, 6], ['#e8c890', 3]]) { g.strokeStyle = c; g.lineWidth = q * z; g.beginPath(); g.moveTo(-sx, top - 16 * z); g.quadraticCurveTo(0, top + 4 * z, sx, top - 16 * z); g.stroke(); }
  g.translate(0, top - 6 * z + drop); g.rotate(a); g.translate(0, -top + 6 * z); const card = new Path2D; card.roundRect(-w / 2 - e, top, w + e * 2, h + e + foot, 3 * z); const hole = new Path2D(card); hole.rect(-w / 2, -h / 2, w, h);
  if (o.img) { g.fillStyle = 'rgba(8,18,24,.35)'; g.save(); g.translate(4 * z, 7 * z); g.fill(card); g.restore(); g.drawImage(o.img, -w / 2, -h / 2, w, h); }
  g.lineJoin = 'round'; const q = g.createLinearGradient(0, top, 0, h / 2 + foot); q.addColorStop(0, '#fffaf0'); q.addColorStop(1, '#f0dfc0'); g.fillStyle = q; g.fill(hole, 'evenodd'); g.strokeStyle = INK; g.lineWidth = 3 * z; g.stroke(card); g.strokeStyle = 'rgba(90,60,40,.45)'; g.lineWidth = 1.6 * z; g.strokeRect(-w / 2, -h / 2, w, h); g.fillStyle = '#e6cfa6'; const cx = w / 2 + e, cy = h / 2 + foot; g.beginPath(); g.moveTo(cx - 16 * z, cy); g.lineTo(cx, cy - 16 * z); g.lineTo(cx - 13 * z, cy - 13 * z); g.closePath(); g.fill(); g.lineWidth = 2 * z; g.strokeStyle = INK; g.stroke();
  g.translate(0, top - 3 * z); g.rotate(.06); g.scale(z, z); draw(g, k => { k.f('M-6 -20H6L7 16H2L0 4L-2 16H-7Z', ['#f0bd80', '#a8683c', -20, 16], 2); k.l('M-7 -5H7', '#8a9ab0', 3.4); k.l('M-3 -16V-9', '#ffe0b0', 2); }, null, 5); g.restore(); };
// ---- the neighbours who come to watch, and the flags on strings. Looks only: they read the fair and never change it, nothing can bump into them or aim at them, and they take no numbers from the rules.
// Every figure is a handful of kept pictures, so a neighbour costs one drawImage. play.js hands over events with see(), asks near() who is in view, and draws each in its turn with Art.fairgoer.
const { rig, arm } = root.ArtHeroes;
const HATS = {
  boater(k, [a, b]) { k.f(ell(2, -16, 35, 7), ['#ffe9a8', '#d9a23c', -23, -9], 2.2); k.f('M-18 -17V-35C-8 -39 12 -39 22 -35V-17C12 -13 -8 -13 -18 -17Z', ['#fff0b8', '#dca84a', -38, -14], 2.2); k.f('M-18 -25C-8 -21 12 -21 22 -25V-17C12 -13 -8 -13 -18 -17Z', [a, b, -25, -13], 1.6); },
  bobble(k, [a, b]) { k.f('M-26 -11C-29 -46 33 -46 30 -11Z', [a, b, -40, -10], 2.2); k.l('M-14 -14C-16 -26 -10 -34 -4 -38M2 -14V-38M18 -14C20 -26 14 -34 8 -38', '#ffffff', 2.4); k.f('M-29 -16C-10 -23 14 -23 33 -16V-7C14 -14 -10 -14 -29 -7Z', '#fff6e2', 2); k.f(ell(2, -42, 9), '#fff6e2', 2.2); },
  kerchief(k, [a, b]) { k.f('M-29 -4C-31 -36 33 -38 32 -5C20 -20 -14 -21 -29 -4Z', [a, b, -34, -6], 2.2); for (const [x, y] of [[-14, -20], [0, -26], [16, -22], [-22, -12], [25, -13]]) k.d(ell(x, y, 2.6), '#fff3d7'); k.f('M-27 -8L-41 -2L-34 6ZM-27 -8L-39 -18L-28 -18Z', a, 1.8); },
  flat(k, [a, b]) { k.f('M-29 -11C-33 -35 22 -42 33 -17L45 -12C40 -8 34 -8 28 -9C10 -16 -10 -15 -29 -11Z', [a, b, -38, -8], 2.2); k.l('M-20 -20C-6 -28 14 -29 28 -20', b, 2.4); k.d(ell(0, -33, 4, 2.6), b); },
  posies(k) { k.l('M-27 -13C-14 -25 18 -25 31 -13', '#4f9a4a', 6, 1); [[-23, -17, '#ff8fb0'], [-11, -23, '#fff3d7'], [2, -26, '#ffd35a'], [15, -23, '#c78cf0'], [27, -17, '#ff8fb0']].forEach(([x, y, c]) => { k.f(ell(x, y, 7), c, 1.8); k.d(ell(x, y, 2.8), c === '#ffd35a' ? '#d9702a' : '#ffb02f'); }); },
  crown(k) { k.f('M-24 -10L-30 -36L-13 -25L3 -44L18 -25L35 -36L30 -10C14 -16 -8 -16 -24 -10Z', ['#ffe78a', '#e09a2c', -42, -10], 2.2); for (const [x, y, c] of [[-13, -18, RED], [3, -21, '#5fc0b8'], [20, -18, RED]]) k.d(ell(x, y, 3.4), c); },
  feather(k, [a, b]) { k.f('M-24 -13C-20 -34 0 -46 20 -40C26 -32 30 -22 31 -13Z', [a, b, -42, -13], 2.2); k.f(ell(3, -13, 35, 6), b, 2.2); k.f('M-14 -20C-34 -30 -36 -48 -30 -58C-18 -50 -8 -36 -8 -20Z', ['#fff6e2', '#ff9a4a', -56, -20], 1.8); },
};
const TEAL = ['#5fc0b8', '#22707a'], PLUM = ['#c78cf0', '#6a35a5'], ROSE = ['#ff8f9a', '#a8324e'], LEAF = ['#9ad06a', '#3f7f3c'], SKY = ['#7fc4f0', '#2f6aa8'], GOLD = ['#ffd35a', '#c98a2c'];
// Four neighbourly shapes the game already has, in other coats: the colours each is drawn in, and how to change them. null leaves a piece out.
const COAT = {
  miller: { z: 1.12, paw: '#f4f4f4', own: '#6f9fe0', as: (c, hat) => ({ '#6f9fe0#34569a': c, '#6f9fe0': c[0], ...hat && { '#fff8e6#d3bfa0': null } }) },
  worker: { z: 1, paw: '#8a86a4', own: '#ffbe4a', as: (c, hat) => ({ '#ffbe4a#c96a24': c, '#ffbe4a': c[0], ...hat && { '#fff8e6#d3bfa0': null } }) },
  baker: { z: 1, paw: '#f3c48a', own: '#ffffff', as: (c, hat) => ({ '#ffffff#c9d4e4': c, 'l#ffffff': c[0], ...hat && { '#ffffff#dfe4ee': null } }) },
  passenger: { z: 1, paw: '#e8bd8f', own: '#4fbf9a', as: c => ({ '#4fbf9a#1f6f66': c, '#4fbf9a': c[0], '#e09a5a#8a4a24': null, '#5a3418': null }) },
  apprentice: { z: .9, paw: '#c98a6a', own: '#ff8a5a', as: (c, hat) => ({ '#ff8a5a#a83a4a': c, '#ff8a5a': c[0], ...hat && { '#ffcf5e': null, '#9ff0ff': null, '#4a2a1e': null } }) },
};
// Where each stands. The cheese folk stand among the trees below the lane, at the very end of where anybody can walk; the rest keep a square and more clear of every ring, bell, stall and gap.
const FOLK = [
  { x: 5.4, y: 8, at: 'skittles', fig: 'miller', coat: PLUM, hat: 'boater', trim: PLUM }, { x: 4.1, y: 7.1, at: 'skittles', fig: 'apprentice', coat: LEAF, hat: 'bobble', trim: ROSE, wool: 'stripe', s: 50 },
  { x: 14.7, y: 5.4, at: 'skittles', fig: 'baker', coat: TEAL, hat: 'kerchief', trim: ROSE }, { x: 15.8, y: 6.1, at: 'skittles', fig: 'duckling', s: 62 },
  { x: 19.4, y: 5.7, at: 'buns', fig: 'worker', coat: SKY, hat: 'flat', trim: ['#c98a5a', '#6a4030'], wool: 'ember' }, { x: 18.5, y: 6.9, at: 'buns', fig: 'passenger', coat: ROSE, hat: 'posies' },
  { x: 32.4, y: 5, at: 'buns', fig: 'miller' }, { x: 33.6, y: 5.9, at: 'buns', fig: 'apprentice', coat: GOLD, hat: 'feather', trim: TEAL },
  { x: 13.2, y: 16.78, at: 'cheese', fig: 'passenger', coat: SKY, hat: 'crown', wool: 'plum' }, { x: 14.4, y: 16.82, at: 'cheese', fig: 'worker', coat: LEAF, hat: 'bobble', trim: TEAL },
  { x: 34.4, y: 16.82, at: 'cheese', fig: 'baker', wool: 'moss' }, { x: 35.7, y: 16.78, at: 'cheese', fig: 'miller', coat: ROSE, hat: 'feather', trim: GOLD, wool: 'gold' },
];
const LINES = [{ x: 17, y: 3.35, w: 6, h: 2.25 }, { x: 37.5, y: 4.35, w: 6, h: 2.25 }, { x: 26, y: 2.9, w: 6, h: 2.25 }, { x: 17, y: 12.56, w: 6, h: 1.5 }, { x: 28.5, y: 12.56, w: 6, h: 1.5 }, { x: 40, y: 12.56, w: 6, h: 1.5 }];
const POSE = ['idle', 'blink', 'up0', 'up1', 'up2', 'wince', 'clap0', 'clap1'], SWAY = 6, ROOM = [150, 178, 74, 164]; // width, height, and where the feet are
// The pen, handing over other colours than it is asked for.
const dyed = (k, m, fn) => { const P0 = Object.getPrototypeOf(k); for (const n of ['f', 'd', 'l']) k[n] = (d, c, ...a) => { const key = Array.isArray(c) ? c[0] + c[1] : c, v = m[n + key] !== undefined ? m[n + key] : m[key]; if (v === null) return; P0[n].call(k, d, v === undefined ? c : Array.isArray(c) && Array.isArray(v) ? [...v, ...c.slice(2)] : v, ...a); }; try { fn(); } finally { delete k.f; delete k.d; delete k.l; } };
function person(k, o, pose) {
  const up = pose.startsWith('up') ? +pose[2] : -1, B = COAT[o.fig], r = rig({ pose: 'idle', p: 0, t: 0, off: 0, mood: up >= 0 ? 'laugh' : pose === 'wince' ? 'shock' : pose.startsWith('clap') ? 'happy' : 'calm' }); r.blink = pose === 'blink'; r.bob = r.head = r.lean = 0; r.sq = up === 0 ? .95 : up === 2 ? 1.04 : 1;
  if (up >= 0) { r.y = [0, -9, -17][up]; r.ll = up * .16; r.rl = -up * .16; } if (pose === 'wince') { r.lean = -.13; r.head = -.1; r.hy = 3; r.sq = .96; } if (pose === 'clap1') r.head = .05;
  if (!B) { CAST[o.fig](k, r, { t: up >= 0 ? up * .11 : .4, act: up >= 0 || pose === 'clap1' ? 'cheer' : 'idle', p: 0, type: o.fig }); return; }
  // When the arms are doing something, their own two are left out and drawn again in front.
  const raise = up >= 0 ? [2.5 + up * .12, -2.5 - up * .12] : pose === 'wince' ? [-2.8, 2.86] : pose === 'clap0' ? [-1.86, 1.9] : pose === 'clap1' ? [1.85, -1.85] : null, sleeve = o.coat ? o.coat[0] : B.own;
  dyed(k, { ...o.coat && B.as(o.coat, o.hat), ...raise && { ['l' + B.own]: null, [B.paw]: null } }, () => CAST[o.fig](k, r, { t: 0, pose: 'idle', p: 0, type: o.fig }));
  k.at(r.x, r.y, 0, 1, () => k.at(0, 0, r.lean, 1, () => {
    if (o.wool) { const [a, b, c] = SCARF[o.wool]; k.at(-9, -36, .16 - (up > 0 ? .5 : 0), 1, () => { k.f('M-6 0L6 0L8 22L-7 23Z', [a, b, 0, 22], 1.8); k.l('M-7 16H7', c, 3); }); k.f('M-19 -44C-8 -36 14 -36 23 -44C28 -40 27 -33 22 -31C8 -25 -8 -25 -18 -31C-23 -34 -23 -40 -19 -44Z', [a, b, -44, -26], 2); }
    if (o.hat) k.at(2, -62 + r.hy, r.head, 1, () => HATS[o.hat](k, o.trim || ROSE));
    if (raise) { arm(k, -17, -36, raise[0], sleeve, B.paw, 15); arm(k, 18, -35, raise[1], sleeve, B.paw, 15); }
  }, r.sq * B.z));
}
// What the crowd of one fair remembers: how each feels, where they have stepped to, and their pictures. It goes when the fair does.
const states = new WeakMap(); let last = null;
function crowd(W) { let S = states.get(W); if (!S) { S = { t: 0, d: 0, flags: 0, pics: new Map, todo: [], folk: FOLK.map((f, i) => ({ ...f, i, bx: f.x, by: f.y, r: 0, face: f.at === 'skittles' && f.x > 10 || f.at === 'buns' && f.x > 26 ? -1 : 1, off: i * 2.399 % 1 })), lines: LINES.map((l, i) => ({ ...l, i, line: true })) }; states.set(W, S); } return last = S; }
function keep(S, key, w, h, d, fn) { const c = root.ArtKit.canvas(w * d, h * d), g = c.getContext('2d'); g.scale(d, d); fn(g); S.pics.set(key, c); return c; }
const makePerson = (S, o, n) => keep(S, o.i + POSE[n], ROOM[0], ROOM[1], S.d, g => { g.translate(ROOM[2], ROOM[3]); oval(g, 0, 1, o.fig === 'duckling' ? 17 : 30, o.fig === 'duckling' ? 5 : 9, 'rgba(6,16,24,.36)'); draw(g, k => person(k, o, POSE[n]), null, 9); });
const makeLine = (S, h, n) => keep(S, 'line' + h + n, 640, 290, S.d * .93, g => { g.translate(320, 274); draw(g, k => PROP.bunting(k, { w: 6, h, t: n / SWAY * TAU / 3, lamps: h > 2 })); });
// An event from the rules, after play.js has shown it.
const LIKE = { fairgo: ['up', .7], cheesehome: ['up', 1.9], bunback: ['up', .55], bunhit: ['wince', .8] };
function see(e, W) {
  if (!/^(fair|cheese|bun)/.test(e.k)) return; const S = crowd(W), F = W.fair; let how = LIKE[e.k]; if (e.k === 'fairpoint') { if (!(e.n > 0)) return; how = ['up', e.n > 2 ? 1.5 : .95]; } else if (e.k === 'cheesehit' && F && F.game === 'cheese') how = ['up', .5]; else if (e.k === 'fairend') how = !e.won ? ['wince', .9, 'clap', 1.6] : e.best ? ['up', 2.4, 'clap', 1.6] : ['clap', 2.8]; if (!how) return;
  for (const o of S.folk) { if (F && F.game && o.at !== F.game || o.x > 0 && e.x != null && abs(o.x - e.x) > 14) continue; if (e.k === 'cheesehit' && abs(o.x - e.x) > 5) continue; const wait = o.off * .22; if (o.act && o.act.how === how[0] && o.act.to > S.t) o.act.to = Math.max(o.act.to, S.t + wait + how[1]); else o.act = { how: how[0], from: S.t + wait, to: S.t + wait + how[1] }; o.act.then = how[2]; o.act.more = how[3]; }
}
const abs = Math.abs, away = (x, y, c, r) => Math.hypot(x - c.x, y - c.y) >= r;
// Who is in view, looking the right way and stepping aside for anybody who walks up to them.
function near(W, inV, t) {
  const S = crowd(W), F = W.fair, dt = clamp(t - S.t, 0, .1), few = lite() > 1, L = W.units.find(u => u.id === W.lead), G = root.Fair, out = []; S.t = t; if (!F || !L) return out;
  for (const o of S.folk) { if (few && o.i % 2 && o.i !== 9 || !inV(o)) continue; let bx = o.bx, by = o.by; const verge = o.by > 12;
    for (const h of W.units) if (h.side === 'hero') { const dx = bx - h.x, dy = by - h.y; if (abs(dx) < 1.05 && dy > -.5 && dy < 1.5) { for (const q of dx < 0 ? [-1.15, 1.15] : [1.15, -1.15]) { const x = h.x + q, y = verge ? by : by - .2; if (verge ? x > 4 && x < 41 : away(x, y, G.RING, G.RING.r + .9) && away(x, y, G.GREEN, G.GREEN.r + .7)) { bx = x; by = y; break; } } } }
    const k = Math.min(1, dt * 5); o.x += (bx - o.x) * k; o.y += (by - o.y) * k; const at = F.game === 'skittles' ? G.RING : F.game === 'cheese' ? F.cheese : abs(L.x - o.x) < 9 || F.game ? L : null, dx = at ? at.x - o.x : 0; if (abs(dx) > .5) o.face = dx < 0 ? -1 : 1; else if (!at) o.face = wave(t * .5 + o.i * 2.4) < 0 ? -1 : 1; out.push(o); }
  for (const l of S.lines) if (inV(l, 4)) out.push(l); for (const o of out) { let hid = false; for (const h of W.units) if (h.side === 'hero' && h.y < o.y && o.y - h.y < (o.line ? o.h + .1 : 1.25) && abs(h.x - o.x) < (o.line ? o.w / 2 + .4 : .75)) hid = true; o.a = (o.a ?? 1) + ((hid ? .4 : 1) - (o.a ?? 1)) * Math.min(1, dt * 8); }
  return out;
}
function fairgoer(g, o, t, calm) {
  const S = last; if (!S) return; const need = g.getTransform().a * .56; if (!S.d || need > S.d * 1.2) { S.d = clamp(Math.ceil(need * 8) / 8, .25, 2); S.pics.clear(); S.todo = []; for (const h of [2.25, 1.5]) for (let n = 0; n < SWAY; n++) S.todo.push(['line', h, n]); for (const n of [2, 3, 4, 5, 6, 7, 1]) for (const q of S.folk) S.todo.push(['who', q, n]); }
  if (S.made !== t && S.todo.length) { S.made = t; const [w, a, n] = S.todo.shift(); if (w === 'line') S.pics.has('line' + a + n) || makeLine(S, a, n); else S.pics.has(a.i + POSE[n]) || makePerson(S, a, n); } // one new picture a frame, so nothing stutters
  const X = o.x * 52, Y = o.y * 48; if (o.a < 1) g.globalAlpha = o.a;
  if (o.line) { const n = calm || lite() > 1 ? 0 : Math.floor(t * 3 / TAU * SWAY + o.i * 2) % SWAY, c = S.pics.get('line' + o.h + n) || S.pics.get('line' + o.h + 0) || makeLine(S, o.h, 0), z = .52; g.drawImage(c, X - 320 * z, Y - 274 * z, 640 * z, 290 * z); }
  else { let n = 0, q = o.act; if (q && t >= q.to) { if (q.then) q = o.act = { how: q.then, from: q.to, to: q.to + q.more }; else q = o.act = null; }
    if (q && t >= q.from) { const u = t - q.from; n = q.how === 'wince' ? 5 : q.how === 'clap' ? calm ? 6 : 6 + (Math.floor(u * 7) & 1) : calm ? 2 : [2, 3, 4, 3][Math.floor(u * 9) & 3]; } else if ((t * .31 + o.off) % 1 < .045) n = 1;
    const c = S.pics.get(o.i + POSE[n]) || S.pics.get(o.i + POSE[0]) || makePerson(S, o, 0), z = (o.s || 56) / 100, sq = calm || n > 1 ? 1 : 1 + wave(t * 2.4 + o.i * 1.7) * .012, w = ROOM[0] * z; if (o.face < 0) { g.save(); g.translate(X, Y); g.scale(-1, sq); g.drawImage(c, -ROOM[2] * z, -ROOM[3] * z, w, ROOM[1] * z); g.restore(); } else g.drawImage(c, X - ROOM[2] * z, Y - ROOM[3] * z * sq, w, ROOM[1] * z * sq); }
  g.globalAlpha = 1;
}
root.Art.fairgoer = fairgoer;
root.ArtFair = { FLAG, GOODS, SCARVES: Object.keys(SCARF), FOLK, LINES, POSE, HATS, person, see, near };
})(typeof window === 'undefined' ? globalThis : window);

// ---- New Year's Eve: lanterns let go into the sky, and a small quiet firework of seeds, sparks and lantern light. Looks only. Every call leaves the canvas as it found it. Lanterns and the pod are kept pictures; a burst is a few strokes and dots, one path for each colour.
(function (root) {
'use strict';
const { TAU, INK, ell: E, canvas, clamp, disc, oval, draw } = root.ArtKit, wave = Math.sin, lite = () => root.Art.lite | 0;
const roll = (i, n = 1) => { const v = wave(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
const kept = new Map(), DPR = 2;
// Drawn once and laid from then on. box: [w, h, ox, oy] in units.
function keep(name, box, light, paint, q = DPR) { let c = kept.get(name); if (c) return c; c = canvas(box[0] * q, box[1] * q); const g = c.getContext('2d'); g.scale(q, q); g.translate(box[2], box[3]); g.lineJoin = g.lineCap = 'round'; if (light) soft(g, light[0], light[1], light[2], light[3], light[4]); draw(g, paint, null, 6); kept.set(name, c); return c; }
function soft(g, x, y, r, col, a) { const n = parseInt(col.slice(1), 16), q = v => `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${v})`, z = g.createRadialGradient(x, y, 0, x, y, r); z.addColorStop(0, q(a)); z.addColorStop(.35, q(a * .55)); z.addColorStop(1, q(0)); g.fillStyle = z; g.fillRect(x - r, y - r, r * 2, r * 2); }

// ---- lanterns: a paper one, a poppy, an acorn, a pumpkin, and a very small house with its feet tucked up
const BOX = [140, 160, 70, 84], flame = k => { k.d('M0 24C-9 24 -11 12 0 -2C11 12 9 24 0 24Z', '#fffbe0'); };
const KIND = [
  k => { k.f('M-24 -30C-34 -8 -30 16 -17 28H17C30 16 34 -8 24 -30C12 -36 -12 -36 -24 -30Z', ['#ffe9a0', '#ff9a42', -34, 28]); k.l('M-28 -14C-10 -8 10 -8 28 -14M-28 6C-10 12 10 12 28 6', '#d9702f', 2.6); k.f('M-17 26H17L14 34H-14Z', '#8a4a34', 2); flame(k); },
  k => { k.f('M-20 28C-42 10 -40 -22 -28 -38C-20 -30 -16 -26 -12 -20C-8 -34 -4 -40 0 -44C4 -40 8 -34 12 -20C16 -26 20 -30 28 -38C40 -22 42 10 20 28Z', ['#ffb0a0', '#e2436a', -44, 28]); k.l('M-12 -20C-16 0 -14 14 -10 26M12 -20C16 0 14 14 10 26', '#a8284f', 2.6); k.f('M-20 26C-10 34 10 34 20 26L14 36H-14Z', ['#a6dc6a', '#3f8f4e', 24, 36], 2); flame(k); },
  k => { k.f('M-26 -10C-30 14 -14 30 0 40C14 30 30 14 26 -10Z', ['#d6fff0', '#4fc0b4', -10, 40]); k.f('M-32 -8C-34 -28 -14 -38 0 -38C14 -38 34 -28 32 -8C20 -2 -20 -2 -32 -8Z', ['#c98a52', '#7a4a34', -38, -4]); k.l('M0 -38V-48M-20 -26L-8 -8M0 -34V-6M20 -26L8 -8', '#5a3428', 3); flame(k); },
  k => { k.f(E(-16, 4, 22, 27), ['#ffc25a', '#e0702a', -24, 32]); k.f(E(16, 4, 22, 27), ['#ffc25a', '#e0702a', -24, 32]); k.f(E(0, 4, 20, 30), ['#ffdc80', '#ef8a34', -26, 34], 2); k.f('M-5 -24C-6 -36 2 -42 10 -42L12 -35C6 -34 5 -30 6 -24Z', ['#a6dc6a', '#3f8f4e', -42, -24], 2); k.d('M-13 0L-6 -8L-3 2ZM13 0L6 -8L3 2ZM-12 12Q0 22 12 12Q0 16 -12 12Z', '#fff6c8'); },
  k => { for (const s of [-1, 1]) k.f(E(s * 12, 34, 9, 5), '#8a4a34', 2); k.f('M-24 -8H24V30H-24Z', ['#fff0c8', '#f0a860', -8, 30]); k.f('M-34 -6L0 -42L34 -6Z', ['#c78cf0', '#6a35a5', -42, -6]); k.f('M12 -36H21V-20L12 -28Z', '#e07a5a', 2); k.f('M-14 4H-2V18H-14ZM4 4H16V18H4Z', '#fffbe0', 2.2); }
];
const GLOW = ['#ffb84a', '#ff7f8a', '#7ff0dc', '#ffa03a', '#ffc46a'];
// One lantern. x, y is its middle; s its height in px, light not counted.
function lantern(g, kind, x, y, s, t = 0) { kind = (kind | 0) % 5; const far = s < 24, c = keep('l' + kind + far, BOX, [0, 2, 68, GLOW[kind], .75], KIND[kind], far ? .75 : DPR), z = s / 80, a = wave(t * 1.3 + kind * 2 + x * .01) * .08; g.save(); g.translate(x, y); g.rotate(a); g.drawImage(c, -BOX[2] * z, -BOX[3] * z, BOX[0] * z, BOX[1] * z); g.restore(); }

// ---- the firework. It grows in a pot: tap the seed-head and up it goes.
const POD = [150, 200, 75, 182];
function pod(g, x, y, s, t = 0, o = {}) { // s is its height in px, feet at x, y
  const c = keep('pod', POD, null, k => { k.pass || oval(k.g, 0, 0, 44, 9, 'rgba(6,16,24,.4)'); k.l('M0 -44C-6 -70 6 -90 0 -122', '#4f9a4e', 8, true); k.f('M-2 -66C-26 -60 -40 -74 -46 -90C-24 -94 -8 -84 -2 -66Z', ['#c4f07a', '#4f9a4e', -94, -62]); k.f('M3 -80C22 -78 36 -88 42 -104C22 -108 8 -98 3 -80Z', ['#c4f07a', '#4f9a4e', -108, -78]); k.f('M-34 -46H34L26 0H-26Z', ['#7fc4e8', '#3a6aa8', -46, 0]); k.f('M-40 -58H40V-44H-40Z', ['#a8e0f4', '#4f86c0', -58, -44]); k.d('M-22 -30L-14 -38L-6 -30L2 -38L10 -30L18 -38L24 -31V-25L18 -31L10 -23L2 -31L-6 -23L-14 -31L-22 -23Z', '#fff3d7'); k.f(E(0, -138, 25, 24), ['#ffe9a0', '#e08a3a', -162, -114]); k.l('M-14 -148L-8 -128M0 -158V-120M14 -148L8 -128', '#a8582a', 3); k.f('M-14 -160L-8 -172L-2 -162L4 -174L9 -161L16 -168L17 -154C6 -162 -6 -162 -16 -152Z', ['#fff3d7', '#f0b45a', -174, -152], 2); }), z = s / 174;
  g.save(); g.translate(x, y); g.scale(z, z); const u = o.lit ? .5 + wave(t * 2.6) * .5 : 0; if (o.lit) { g.rotate(wave(t * 1.7) * .02); soft(g, 0, -142, 62, '#ffd27a', .4 + u * .25); } g.drawImage(c, -POD[2], -POD[3], POD[0], POD[1]); if (o.lit) for (let i = 0; i < 3; i++) { const v = (t * .5 + i / 3) % 1; g.globalAlpha = 1 - v; disc(g, wave(i * 4 + t) * 12, -166 - v * 30, 3.4 - v * 2, '#fff3b0'); } g.restore();
}
const path = (x0, y0, x1, y1, k) => { const u = 1 - (1 - k) ** 2; return [x0 + (x1 - x0) * u + wave(k * 9) * 5 * (1 - k), y0 + (y1 - y0) * u]; };
function rise(g, x0, y0, x1, y1, k) { if (k <= 0 || k >= 1) return; g.save(); g.fillStyle = '#ffe9a0'; for (let i = 7; i > 0; i--) { const q = k - i * .028; if (q <= 0) continue; const [x, y] = path(x0, y0, x1, y1, q); g.globalAlpha = (1 - i / 8) * .7; g.beginPath(); g.arc(x + wave(i * 5 + k * 20) * 2, y, 3.4 - i * .35, 0, TAU); g.fill(); } g.globalAlpha = 1; const [x, y] = path(x0, y0, x1, y1, k); soft(g, x, y, 18, '#ffe08a', .8); disc(g, x, y, 4.4, INK); disc(g, x, y, 3, '#fffbe0'); g.restore(); }

const DOTS = (g, list, col) => { g.fillStyle = col; g.beginPath(); for (const [x, y, r] of list) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill(); };
// Every burst opens quickly, hangs, then sinks and goes out. No flash: the light swells and fades.
const BURST = {
  // a dandelion clock: every seed on its own parachute
  dandelion(g, r, u, sink, n, seed, z) { const a = new Path2D, b = new Path2D, tips = [], m = Math.round(40 * n); for (let i = 0; i < m; i++) { const ring = i % 3, w = i * 2.39996 + seed, q = r * (.3 + ring * .32 + roll(i, 3) * .1) * u, x = Math.cos(w) * q + wave(sink * 5 + i) * r * .07 * sink, y = wave(w) * q + sink * r * (.28 + roll(i, 4) * .3), c = Math.cos(w), s = wave(w), l = r * .11, X = x + c * l, Y = y + s * l, f = r * .085; a.moveTo(x, y); a.lineTo(X, Y); for (const e of [-.8, -.27, .27, .8]) { b.moveTo(X, Y); b.lineTo(X + Math.cos(w + e) * f, Y + wave(w + e) * f); } tips.push([x, y, z * 1.5]); } g.strokeStyle = '#ffd98a'; g.lineWidth = z; g.stroke(a); g.strokeStyle = '#ffffff'; g.lineWidth = z * 1.3; g.stroke(b); DOTS(g, tips, '#ffb04a'); },
  // a poppy, opened petal by petal out of sparks
  poppy(g, r, u, sink, n, seed, z) { const out = [], mid = [], eye = [], m = Math.round(60 * n); for (let i = 0; i < m; i++) { const w = i / m * TAU, p = .62 + .38 * Math.abs(wave(w * 2.5 + seed)) ** .6, q = r * p * u, y = sink * r * (.2 + roll(i, 2) * .25); out.push([Math.cos(w) * q, wave(w) * q + y, z * (2.1 + (i % 3) * .5)]); if (i % 2) mid.push([Math.cos(w) * q * .66, wave(w) * q * .66 + y * .9, z * 1.9]); if (i % 4 === 0) eye.push([Math.cos(w) * r * .2 * u, wave(w) * r * .2 * u + y * .8, z * 1.7]); } DOTS(g, out, '#ff6f7a'); DOTS(g, mid, '#ffb08a'); DOTS(g, eye, '#fff3b0'); },
  // a dozen tiny lanterns let out on threads
  lantern(g, r, u, sink, n, seed, z, t) { const a = new Path2D, m = Math.round(14 * n), at = []; for (let i = 0; i < m; i++) { const w = i / m * TAU + seed, q = r * (i & 1 ? .95 : .6) * u; at.push([Math.cos(w) * q, wave(w) * q + sink * r * .3 + wave(t * 2 + i) * 2 * z]); if (sink < .5) { a.moveTo(0, sink * r * .15); a.lineTo(...at[i]); } } const A = g.globalAlpha; g.strokeStyle = '#ffd98a'; g.lineWidth = z * .8; g.globalAlpha = A * .55 * Math.max(0, 1 - sink * 2); g.stroke(a); at.forEach(([x, y], i) => { g.globalAlpha = A * clamp((1 - sink) * 3 - roll(i, 6)); lantern(g, i, x, y, r * .19 + z * 2); }); g.globalAlpha = A; },
  // ferns uncurling
  fern(g, r, u, sink, n, seed, z) { const a = new Path2D, dots = [], m = Math.max(5, Math.round(9 * n)); for (let i = 0; i < m; i++) { let w = i / m * TAU + seed, x = 0, y = sink * r * .2; a.moveTo(x, y); for (let j = 1; j <= 9; j++) { const v = Math.min(1, u * 10 - j + 1); if (v <= 0) break; w += .06 + j * j * .0085; x += Math.cos(w) * r * .115 * v; y += wave(w) * r * .115 * v + sink * j * r * .006; a.lineTo(x, y); if (j > 1) for (const e of [-1, 1]) dots.push([x + Math.cos(w + e * 1.4) * r * .06 * (1.25 - j * .1), y + wave(w + e * 1.4) * r * .06 * (1.25 - j * .1), z * (1.9 - j * .1)]); } } g.strokeStyle = '#7fe08a'; g.lineWidth = z * 1.5; g.stroke(a); DOTS(g, dots, '#d8ffa0'); },
  // a golden willow: long strands that arch over and hang
  willow(g, r, u, sink, n, seed, z) { const m = Math.max(8, Math.round(15 * n)), a = new Path2D, b = new Path2D, tips = []; for (let i = 0; i < m; i++) { const w = -Math.PI / 2 + (i + .5 - m / 2) / m * 4.4 + wave(i * 3 + seed) * .06, q = r * (i & 1 ? .95 : .68) * u, x = Math.cos(w) * q, y = wave(w) * q * .85, hang = r * (.18 + u * .22 + sink * .5) * (.75 + roll(i, 7) * .4), p = i & 1 ? a : b; p.moveTo(0, 0); p.quadraticCurveTo(x * .75, y - r * .16 * u, x, y + hang * .3); p.quadraticCurveTo(x * 1.06, y + hang * .6, x * 1.05, y + hang); tips.push([x * 1.05, y + hang, z * 2]); } g.lineWidth = z * 1.7; g.strokeStyle = '#ffcf6a'; g.stroke(a); g.strokeStyle = '#ffa04a'; g.stroke(b); DOTS(g, tips, '#fff3b0'); },
  // now and then, somebody familiar
  fox(g, r, u, sink, n, seed, z) { const o = [], w = [], e = [], s = r / 50 * u, run = (list, pts, step, R) => { for (let i = 0; i < pts.length - 1; i++) { const [x, y] = pts[i], [X, Y] = pts[i + 1], c = Math.max(2, Math.round(Math.hypot(X - x, Y - y) / step * (.45 + n * .55))); for (let j = 0; j < c; j++) { const v = j / c, px = x + (X - x) * v; list.push([px * s, (y + (Y - y) * v) * s + sink * r * (.12 + roll(i * 9 + j, 4) * .12), z * R]); } } }; run(o, [[0, 40], [-20, 26], [-38, 8], [-42, -12], [-40, -46], [-18, -28], [0, -30], [18, -28], [40, -46], [42, -12], [38, 8], [20, 26], [0, 40]], 5.6, 2.3); run(w, [[-36, 8], [-20, 6], [-8, 22], [0, 28], [8, 22], [20, 6], [36, 8]], 6, 1.8); run(w, [[-34, -24], [-33, -36], [-23, -27]], 6, 1.6); run(w, [[34, -24], [33, -36], [23, -27]], 6, 1.6); for (const q of [-1, 1]) for (let i = 0; i < 5; i++) e.push([(q * 17 + (i - 2) * 3.4) * s, (-6 - wave(i / 4 * Math.PI) * 5) * s + sink * r * .16, z * 1.9]); e.push([0, 34 * s + sink * r * .16, z * 3.4]); DOTS(g, o, '#ff9440'); DOTS(g, w, '#fff3d7'); DOTS(g, e, '#ffe27a'); }
};
const LIGHT = { dandelion: '#ffe2a0', poppy: '#ff8f8a', lantern: '#ffb84a', fern: '#9cf0a0', willow: '#ffc25a', fox: '#ffa050' };
function burst(g, kind, x, y, r, k, o = {}) {
  if (k <= 0 || k >= 1) return; const f = BURST[kind] || BURST.dandelion, L = lite(), u = o.calm ? 1 : 1 - (1 - clamp(k / .42)) ** 3, sink = o.calm ? 0 : clamp((k - .34) / .66) ** 1.6, A = g.globalAlpha, a = o.calm ? wave(k * Math.PI) : Math.min(1, k * 9) * clamp((1 - k) / .38);
  g.save(); g.translate(x, y); g.lineCap = 'round'; g.globalAlpha = A * a; if (L < 2) soft(g, 0, 0, r * 1.35, LIGHT[kind] || LIGHT.dandelion, .3); f(g, r, u, sink, L > 1 ? .4 : L ? .65 : 1, (o.seed || 0) * 1.7, Math.max(1, r / 62), o.calm ? 0 : k * 3); g.restore();
}
// What a burst throws on roofs and faces: lay it over them, under the burst.
function glow(g, x, y, r, k, col = '#ffd27a') { if (k <= 0 || k >= 1 || lite() > 1) return; g.save(); g.globalCompositeOperation = 'lighter'; soft(g, x, y, r, col, .22 * wave(Math.min(1, k * 1.15) * Math.PI)); g.restore(); }

root.ArtNight = { lantern, pod, rise, burst, glow, KINDS: 5, BURSTS: Object.keys(BURST) };
})(typeof window === 'undefined' ? globalThis : window);
