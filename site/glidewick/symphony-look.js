// The look of the Pale Orchard. Where you are is what you hear, so everything here is worked out from the beat: nothing is remembered from one picture to the next.
// Bare silver trees wait on the islands. A tap on its beat wakes the ones ahead of it, and at the great return all of them wake.
(function (root) {
const A = root.Art; if (!A) return;
const { halo, disc, leaf, poly, mix, rnd, canvas, CREAM, INK, LIGHT } = A, { sin, cos, PI, min, max, abs, floor, round, hypot, exp } = Math, TAU = PI * 2;
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, sm = v => (v = cl(v), v * v * (3 - 2 * v)), lerp = (a, b, k) => a + (b - a) * k, hash = i => { const v = sin(i * 127.1 + 11.7) * 43758.5453; return v - floor(v); };
const L = { calm: false }, Y = () => root.Symphony;

// ---- colours: one set for each chord. sky from top to low, the light in the air, and blossom lit, plain and shaded
const TONE = {
  0: { sky: ['#161a4e', '#343f8c', '#7d64a6', '#d798b4'], air: '#f3a9d0', bloom: ['#ffe6f0', '#efb0ca', '#9c6a9c'] },
  2: { sky: ['#13204f', '#2c4e92', '#6f7bb6', '#e0a99e'], air: '#ffc9a6', bloom: ['#fff1e4', '#efc0b2', '#a07a96'] },
  4: { sky: ['#1e1750', '#49378f', '#9a5c9c', '#e58fa4'], air: '#ff9cc0', bloom: ['#ffdcea', '#ec98bd', '#9a5e98'] },
  5: { sky: ['#161d52', '#36509a', '#7a83bf', '#cfa3c8'], air: '#cdb2ff', bloom: ['#f3e9ff', '#cbb4ea', '#8172b4'] },
  6: { sky: ['#0f2450', '#235d8f', '#6493b4', '#d9b0b8'], air: '#a6dcff', bloom: ['#eef7ff', '#b6d0ee', '#7089b8'] }
};
const DUSK = [0, .24, .43, .62], KEYS = [0, 2, 4, 5, 6], NIGHT = ['#080a26', '#10143c', '#1f2458', '#34356e'];
A.special[212] = { name: 'orchard', sky: TONE[0].sky, sun: [.74, .25, 44, '#eef0ff'], far: ['#6a5f9e', '#463f7e', '#2b2a5c'], mist: '#a996c8', grass: '#5fa3a8', lip: '#f6fbff', soil: '#3a3d78', deep: '#20224f', leaf: ['#8fa6cf', '#c6d2ee', '#4c7a98'], bloom: '#ffb3d1', style: 'isles', stars: 1 };

// ---- what the music is doing at beat b
// Two chords and how far the second has come in: it takes a quarter of a beat. After the last note all of it warms slowly.
const chords = b => { const Q = Y(), h = max(0, floor(b / 2)) * 2, a = Q.chord(max(0, h - 1)), c = Q.chord(h); if (b >= 157) return [Q.chord(157), 2, sm((b - 157) / 4)]; return [a, c, a === c ? 1 : sm((b - h) * (L.calm ? .7 : 4))]; };
const tone = c => TONE[c] || TONE[0], air = ([a, c, k]) => mix(tone(a).air, tone(c).air, k);
// The drum, once a beat: a quick soft rise and a long fall. Half beats are left alone, so nothing large ever moves more than twice a second.
const lift = b => { const Q = Y(), n = floor(b), u = b - n, one = q => max(Q.drum(q), Q.drum(q + .5) * .6), now = one(n), was = one(n - 1); return L.calm ? .3 * now : lerp(was * .16, now, sm(u / .14)) * exp(-1.8 * max(0, u - .14)); };
const tuneAt = b => { const Q = Y(), q = b * 2 - .5, i = floor(q), at = k => Q.melody(k / 2 + .01); return lerp((at(i - 1) + at(i) * 2 + at(i + 1)) / 4, (at(i) + at(i + 1) * 2 + at(i + 2)) / 4, sm(q - i)); };
const between = (list, b, even) => { let i = 0; while (i < list.length - 1 && b >= list[i + 1][0]) i++; const p = list[i], n = list[i + 1]; const u = n && (b - p[0]) / (n[0] - p[0]); return n ? lerp(p[1], n[1], even ? cl(u) : sm(u)) : p[1]; };
// How dark the night is, how high the ribbon of light stands, and how many paper lanterns are up.
const gloom = b => between([[0, .5], [14, .4], [18, .26], [32, .16], [62, .16], [66, .1], [94, .1], [98, 0], [125.4, 0], [129.4, .9], [131.4, .9], [137.2, 0]], b, 1);
const glow = b => between([[0, .25], [16, .4], [32, .7], [64, .6], [96, 1], [126, .9], [128.6, 0], [131.8, 0], [133.4, 1]], b);
const aloft = b => between([[60, 0], [70, .3], [94, .35], [100, 1], [126.5, .9], [128.5, 0], [132, 0], [136, 1]], b);
// After the line the tune still has a moment to run, so the beat is counted on from there.
const beatNow = (S, C) => { const e = C && C.sym && C.sym.ended; return S.mode === 'done' && e != null && e >= 0 ? Y().END + e * Y().BPM / 60 : Y().beatOf(S); };

// ---- the orchard: where each tree stands and which tap wakes it. Fixed for a road, so it is worked out once
const farms = new WeakMap(); function farm(C) {
  let F = farms.get(C); if (F) return F; const Q = Y(), taps = C.items.filter(o => o.t === 'beat').sort((a, b) => a.x - b.x), trees = [], r = rnd(77), busy = x => taps.some(o => abs(o.x - x) < 1.5);
  for (const p of C.pieces) if (p.main) for (let x = p.x0 + 1.5 + r() * .8, n = 0; x < p.x1 - 1.1; x += 4.6 + r() * 2.6, n++) { let q = x; if (busy(q)) q += taps.some(o => o.x < q && abs(o.x - q) < 1.5) ? 1.4 : -1.4; if (q > p.x1 - .9) continue; const tap = taps.filter(o => o.x < q).pop(); trees.push({ x: q, y: A.yAt(p, q) + .2, p, k: r() * 3 | 0, f: r() < .5 ? -1 : 1, s: .74 + r() * .3 + (n % 3 === 1 ? .16 : 0), o: tap ? tap.id : -1, tx: tap ? tap.x : 0, seed: trees.length, wait: q > Q.at(131) && q < Q.at(134), lamp: r() < .42 }); }
  const path = C.path || []; F = { taps, trees, road: x => { if (!path.length) return 0; const i = cl(round((x - path[0][0]) / (Q.V / 60)), 0, path.length - 1); return path[i][1]; }, all: Q.at(132) }; farms.set(C, F); return F;
}
// 0 bare, 1 in full flower. The ones across the silence wait for the great return. It opens a little later the further it is from the tap, so the waking runs down the row.
function flower(t, S, F, b) { const U = Y().U, any = b >= 132 ? cl((b - 132 - max(0, t.x - F.all) / U * .16) / .8) : 0; if (any >= 1) return 1; const d = (S.x - t.tx) / U - (t.x - t.tx) / U * .34; return max(any, t.o >= 0 && S.got[t.o] && !t.wait ? cl(d / .8) : 0); }
const spring = u => u >= 1 ? 1 : u <= 0 ? 0 : 1 + 1.9 * (u - 1) ** 3 + .9 * (u - 1) ** 2;

// ---- pictures painted once on small sheets
const sheets = {}, sheet = (key, w, h, paint) => sheets[key] || (sheets[key] = (() => { const c = canvas(w, h); paint(c.getContext('2d')); return c; })());
const strip = (key, cols, stops) => sheet('s' + key, 4, 128, g => { const q = g.createLinearGradient(0, 0, 0, 128); cols.forEach((c, i) => q.addColorStop(stops ? stops[i] : i / (cols.length - 1), c)); g.fillStyle = q; g.fillRect(0, 0, 4, 128); });
const PX = 32; // how fine a tree sheet is: points to a unit
// The bones of a tree, the same every time for the same k: limbs as [x0, y0, bend x, bend y, x1, y1, width], and where blossom sits.
const bones = {}; function bone(k) {
  if (bones[k]) return bones[k]; const r = rnd(k * 313 + 41), limbs = [], tips = [], grow = (x, y, a, len, w, n) => { const bend = (r() - .5) * .7, x1 = x + cos(a) * len, y1 = y + sin(a) * len; limbs.push([x, y, x + cos(a + bend) * len * .55, y + sin(a + bend) * len * .55, x1, y1, w]); if (n < 3) tips.push([x1, y1, 1.02 - (2 - n) * .12 + r() * .3]); if (!n) return; const m = n > 2 ? 3 : 2; for (let i = 0; i < m; i++) { const t = m === 3 ? i - 1 : i - .5; grow(x1, y1, a + t * (n > 2 ? .82 : .95) + (r() - .5) * .3 - (a + PI / 2) * .12, len * (.66 + r() * .16), w * .62, n - 1); } };
  const lean = [-.1, .14, .02][k]; grow(0, 0, -PI / 2 + lean, 3.1, .62, 3); const box = (list, o) => [min(...list.map(q => q[0])) - o, min(...list.map(q => q[1])) - o, max(...list.map(q => q[0])) + o, max(...list.map(q => q[1])) + o], all = box(limbs.map(q => [q[4], q[5]]).concat([[0, 0]]), .5); return bones[k] = { limbs, tips, all, top: box(tips, 1.95) };
}
const limb = (g, [x, y, bx, by, x1, y1, w], k, o = 0) => { g.lineWidth = w * k; g.beginPath(); g.moveTo(x + o, y); g.quadraticCurveTo(bx + o, by, x1 + o * .6, y1); g.stroke(); };
const stand = (key, b, paint) => { const c = sheet(key, (b[2] - b[0]) * PX, (b[3] - b[1]) * PX, g => { g.scale(PX, PX); g.translate(-b[0], -b[1]); g.lineCap = 'round'; paint(g); }); c.box = b; return c; };
// Sets one down with its foot at the origin. q opens it out from the middle of the crown.
const stamp = (g, im, s, q = 1) => { const b = im.box; g.drawImage(im, b[0] * s * q, (-5.4 + (b[1] + 5.4) * q) * s, (b[2] - b[0]) * s * q, (b[3] - b[1]) * s * q); };
const trunk = (k, lit) => stand('t' + k + lit, bone(k).all, g => { const { limbs } = bone(k), [edge, body, side] = lit ? ['#8fa0dc', '#f2f5ff', '#ffffff'] : ['#4a5190', '#98a2cc', '#ccd4ee'];
  const foot = c => { g.fillStyle = c; g.beginPath(); g.moveTo(-.95, .1); g.quadraticCurveTo(-.3, -.2, -.24, -1.3); g.lineTo(.26, -1.3); g.quadraticCurveTo(.34, -.2, .9, .1); g.fill(); };
  g.strokeStyle = edge; for (const q of limbs) limb(g, q, 1.25); foot(edge); g.strokeStyle = body; for (const q of limbs) limb(g, q, .92, .05); g.strokeStyle = side; for (const q of limbs) if (q[6] > .2) limb(g, q, .3, q[6] * .2); g.strokeStyle = edge; g.lineWidth = .07; g.beginPath(); for (let i = 0; i < 5; i++) { const y = -.7 - i * .55; g.moveTo(-.2 + (i % 2) * .16, y); g.lineTo(.02 + (i % 2) * .14, y - .03); } g.stroke(); });
// Buds on a bare tree: a few pale points, so bare is pretty too.
const buds = k => stand('u' + k, bone(k).all, g => { const r = rnd(k + 5); for (const [x, y] of bone(k).tips) for (let i = 0; i < 2; i++) disc(g, x + (r() - .5) * .5, y + (r() - .5) * .5, .09 + r() * .07, i ? '#dfe6ff' : '#b9a7d6'); });
const crown = (k, c) => stand('b' + k + c, bone(k).top, g => { const r = rnd(k * 71 + 9), [hi, md, lo] = tone(c).bloom, puffs = []; for (const [x, y, q] of bone(k).tips) for (let i = 0; i < 5; i++) puffs.push([x + (r() - .5) * 1.7, y + (r() - .5) * 1.25, q * (.36 + r() * .4)]);
  const lay = (dx, dy, m, col, a) => { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); for (const [x, y, q] of puffs) { g.moveTo(x + dx + q * m, y + dy); g.arc(x + dx, y + dy, q * m, 0, TAU); } g.fill(); }, low = mix(lo, '#3a3478', .3);
  lay(-.05, .2, 1, low, .9); lay(0, 0, .95, mix(lo, md, .22), 1); lay(.16, -.2, .66, mix(md, lo, .36), 1);
  // Then all of it in single flowers, the pale ones where the moon reaches, and a few loose at the edge.
  g.globalAlpha = 1; for (let pass = 0; pass < 2; pass++) for (const [x, y, q] of puffs) for (let i = 0; i < 6; i++) { const a = r() * TAU, d = q * Math.sqrt(r()) * (pass ? .85 : 1.22), X = x + cos(a) * d + pass * .1, Z = y + sin(a) * d - pass * .14, up = cl(.42 - sin(a) * d / q * .4 + cos(a) * .22 + (r() - .5) * .3), s = .075 + r() * .07; g.fillStyle = pass ? mix(md, hi, up) : mix(lo, md, up); g.beginPath(); for (let n = 0; n < 5; n++) { const w = a + n * TAU / 5, e = X + cos(w) * s, f = Z + sin(w) * s; g.moveTo(e + s * .8, f); g.arc(e, f, s * .8, 0, TAU); } g.fill(); if (pass && i === 0) disc(g, X, Z, s * .5, mix(lo, '#a8456e', .35)); }
});
// Petals, seen a little from the side.
const petal = n => sheet('p' + n, 32, 32, g => { const c = [['#ffe9f2', '#f0a9c6'], ['#f6efff', '#c3addf'], ['#fff2e6', '#eebda6'], ['#ffffff', '#b9d0ee']][n]; g.translate(16, 16); g.fillStyle = c[1]; g.beginPath(); g.moveTo(-13, 1); g.bezierCurveTo(-6, -11, 8, -11, 13, -3); g.lineTo(10, 0); g.lineTo(13, 4); g.bezierCurveTo(6, 11, -6, 9, -13, 1); g.fill(); g.fillStyle = c[0]; g.beginPath(); g.moveTo(-12, 0); g.bezierCurveTo(-5, -9, 7, -9, 11, -3); g.lineTo(9, 0); g.bezierCurveTo(2, 3, -6, 3, -12, 0); g.fill(); });
const flake = (g, n, x, y, r, turn, flat, a) => { g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(turn); g.scale(1, flat); g.drawImage(petal(n & 3), -r, -r, r * 2, r * 2); g.restore(); };
const MOON = 256, moon = () => sheet('moon', MOON, MOON, g => { const R = MOON / 2; g.fillStyle = '#e6e8fb'; g.beginPath(); g.arc(R, R, R - 2, 0, TAU); g.fill(); g.clip(); for (const [x, y, q] of [[.34, .36, .17], [.56, .26, .1], [.46, .6, .2], [.7, .52, .11], [.3, .72, .09], [.72, .76, .08]]) { disc(g, x * MOON, y * MOON, q * MOON, '#d3d5f1'); disc(g, (x + .012) * MOON, (y + .014) * MOON, q * .86 * MOON, '#dadcf5'); } g.globalAlpha = .5; g.fillStyle = '#a9aee0'; g.beginPath(); g.arc(R, R, R, 0, TAU); g.arc(R + R * .2, R - R * .16, R * 1.0, 0, TAU, true); g.fill('evenodd'); });
// The far orchard: three rows of hills, bare on one sheet and the blossom alone on another.
const HW = 1300, HH = 420, HILL = [['#6f6fae', '#8a80b8', '#b3a2d6'], ['#4d4f92', '#6a68a8', '#a98fc6'], ['#31346f', '#4a4c8a', '#9a7ab4']];
const hillY = (n, x) => { const u = x / HW * TAU; return [150, 190, 236][n] + sin(u * 2 + n * 2.1) * [34, 30, 24][n] + sin(u * 3 + n) * [16, 20, 16][n] + sin(u * 7 + n * 3) * 5; };
const hill = (n, live) => sheet('h' + n + live, HW, HH, g => { const r = rnd(n * 57 + 3), [col, lit, bl] = HILL[n], size = [.42, .66, 1][n], all = []; for (let x = 6; x < HW; x += (15 + r() * 20) * size + 6) if (r() < .86) all.push([x, r(), r()]);
  const wrap = (x, w, f) => { for (const o of [-HW, 0, HW]) if (x + o > -w && x + o < HW + w) { g.save(); g.translate(x + o, 0); f(); g.restore(); } };
  if (!live) { g.fillStyle = col; g.beginPath(); g.moveTo(0, HH); for (let x = 0; x <= HW; x += 10) g.lineTo(x, hillY(n, x)); g.lineTo(HW, HH); g.fill(); g.strokeStyle = lit; g.lineWidth = 2.5; g.beginPath(); for (let x = 0; x <= HW; x += 10) g.lineTo(x, hillY(n, x) + 1); g.stroke(); const m = g.createLinearGradient(0, [170, 220, 270][n], 0, HH); m.addColorStop(0, '#a996c800'); m.addColorStop(1, ['#a996c8ff', '#8c80bcff', '#6a62a4ff'][n]); g.globalCompositeOperation = 'source-atop'; g.fillStyle = m; g.fillRect(0, 0, HW, HH); g.globalCompositeOperation = 'source-over'; }
  for (const [x, a, c] of all) { const h = (34 + a * 26) * size, y = hillY(n, x) + 3; wrap(x, 60, () => { g.lineCap = 'round'; if (!live) { g.strokeStyle = mix(lit, '#dfe4ff', .34); g.lineWidth = 3.4 * size; g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(c * 6 - 3, y - h * .3, 0, y - h * .5); g.stroke(); g.lineWidth = 1.5 * size; g.beginPath(); for (let i = 0; i < 7; i++) { const q = -PI / 2 + (i - 3) * .36; g.moveTo(0, y - h * .44); g.quadraticCurveTo(cos(q) * h * .22, y - h * .5 + sin(q) * h * .3, cos(q) * h * .46, y - h * .5 + sin(q) * h * .5); } g.stroke(); } else { const w = h * .4; for (const [dx, dy, q, k] of [[-.6, .1, .62, 0], [.62, .05, .6, 0], [0, -.3, .8, 0], [-.2, .2, .66, 0], [.2, -.42, .5, .4], [.66, -.12, .34, .4], [-.42, -.16, .34, .28]]) disc(g, dx * w, y - h * .78 + dy * w, q * w, mix(bl, k ? '#ffe9f4' : col, k || [.24, .2, .16][n])); } }); }
});
const stars = (W, H) => sheet('stars' + round(W) + 'x' + round(H), W * 2, H * 1.3, g => { const r = rnd(12); g.scale(2, 2); for (let i = 0; i < 170; i++) { const q = r(); g.globalAlpha = .25 + r() * .75; disc(g, r() * W, r() ** 1.3 * H * .64, .35 + q * q * q * 1.1, ['#ffffff', '#dfe6ff', '#ffe6f0'][i % 3]); } });
// Dark edges that draw the eye to the road.
const edge = () => sheet('edge', 160, 80, g => { g.scale(1, .5); const q = g.createRadialGradient(72, 88, 50, 80, 80, 128); q.addColorStop(0, '#0a0c2c00'); q.addColorStop(1, '#0a0c2cff'); g.fillStyle = q; g.fillRect(0, 0, 160, 160); });
const paperLamp = () => sheet('lamp', 48, 64, g => { g.scale(48 / 6, 48 / 6); g.translate(3, 3.6); g.fillStyle = '#7a4a78'; g.fillRect(-.9, -2.3, 1.8, 4.7); g.fillStyle = '#e79a9e'; g.beginPath(); g.moveTo(-1, -2); g.quadraticCurveTo(-2.5, 0, -1, 2); g.lineTo(1, 2); g.quadraticCurveTo(2.5, 0, 1, -2); g.fill(); g.fillStyle = '#ffd0b4'; g.beginPath(); g.ellipse(0, .2, 1, 1.6, 0, 0, TAU); g.fill(); g.strokeStyle = '#b86a86'; g.lineWidth = .16; g.beginPath(); for (const y of [-1, 0, 1]) { g.moveTo(-1.6, y); g.quadraticCurveTo(0, y + .4, 1.6, y); } g.stroke(); });
// One new sheet a picture while the ride begins, so none of them is painted in the middle of a leap.
const queue = []; for (const k of [0, 1, 2]) { queue.push(() => trunk(k, 0), () => trunk(k, 1), () => buds(k)); for (const c of KEYS) queue.push(() => crown(k, c)); } for (let i = 0; i < 4; i++) queue.push(() => petal(i));

// ---- the sky, painted whole here. The common backdrop is stepped over for this one road, and only its camera is kept
let cam = { x: 0, lift: 0 }, page = null; const plain = A.backdrop; let here = false;
A.backdrop = function (g, theme, W, H, camx, prog, t, zoom, up = 0) { here = theme === 212; if (!here) return plain.apply(this, arguments); cam = { x: camx, lift: up }; if (g !== page) { still(g, W, H, 0, .1); hills(g, W, H, camx, up, prog, 0, .1); } };
// Everything that stands still in the sky, kept as three finished pictures: the chord before, this one and the next. They are painted again only as the dark deepens or lifts.
const domes = []; let turn = 0; function dome(W, H, z, c, d, near) {
  const w = round(W * z), h = round(H * z), at = round(d * 24), fits = q => q.w === w && q.h === h && q.c === c; let q = domes.find(q => fits(q) && q.d === at) || near && domes.find(q => fits(q) && abs(q.d - at) < 3); if (q) { q.t = ++turn; return q.im; }
  q = domes.find(fits); if (!q) { if (domes.length < 3) domes.push(q = { im: canvas(w, h), t: 0 }); else q = domes.reduce((a, b) => a.t < b.t ? a : b); if (q.im.width !== w || q.im.height !== h) { q.im.width = w; q.im.height = h; } } Object.assign(q, { w, h, c, d: at, t: ++turn }); d = at / 24;
  const g = q.im.getContext('2d', { alpha: false }), st = stars(W, H); g.setTransform(w / W, 0, 0, h / H, 0, 0); g.globalAlpha = 1; g.drawImage(strip(c, tone(c).sky, DUSK), 0, 0, W, H); if (d) { g.globalAlpha = d; g.drawImage(strip('n', NIGHT), 0, 0, W, H); } g.globalAlpha = .3 + d * .7; g.drawImage(st, 0, 0, W, H * .65); g.globalAlpha = .3 + d * .2; g.drawImage(edge(), 0, 0, W, H); g.globalAlpha = 1; return q.im;
}
const still = (g, W, H, c, d, near) => g.drawImage(dome(W, H, g.getTransform().a, c, d, near), 0, 0, W, H);
// A ribbon of light that carries the tune: as high as the note, sliding by as it is played. One soft curtain, painted once, is cut in slices and each slice leaned to meet the next.
const VW = 768, VH = 128, veil = c => sheet('v' + c, VW + 16, VH, g => { const k = tone(c).air, q = g.createLinearGradient(0, 0, 0, VH); for (const [u, a] of [[0, '00'], [.35, '1c'], [.7, '5c'], [.9, 'b0'], [.95, 'a0'], [1, '00']]) q.addColorStop(u, (u > .8 ? mix(k, '#ffffff', .3) : k) + a); g.fillStyle = q; for (let x = 0; x < VW + 16; x++) { const u = x / VW * TAU, ray = .5 + .2 * sin(u * 5) + .16 * sin(u * 13 + 1) + .14 * sin(u * 31 + 2); g.setTransform(1, 0, 0, .55 + ray * .45, 0, VH * (.45 - ray * .45)); g.globalAlpha = .55 + .45 * ray; g.fillRect(x, 0, 1, VH); } });
function ribbon(g, W, H, b, [a, c, k], al, time) {
  if (al < .02) return; const n = 40, now = .35, span = 13, w = Math.ceil(W / n), h = H * .27, sw = VW / 60, roll = ((time * 5 + b * 14) % VW + VW) % VW, Z = x => { const q = b + (x / W - now) * span; return H * (.42 - (q < 0 ? 0 : tuneAt(q)) * .2) + sin(x / W * 6 + time * .3) * H * .02; };
  let y = Z(0); g.save(); for (let i = 0; i < n; i++) { const x = i * w, y1 = Z(x + w), sx = (roll + i * sw) % VW; g.save(); g.transform(1, (y1 - y) / w, 0, 1, x, y); for (const [q, e] of a === c ? [[c, 1]] : [[a, 1 - k], [c, k]]) if (e > .01) { g.globalAlpha = al * e * .6; g.drawImage(veil(q), sx, 0, sw, VH, 0, -h, w, h); } g.restore(); y = y1; } g.restore();
  halo(g, W * now, Z(W * now) - H * .02, H * .06, '#ffffff', al * .4);
}
// The hills as they are now, blossom and dark mixed in, at the size of the screen. Only the part of each row that can show is kept, and one row at most is painted afresh in a picture.
const rows = [{}, {}, {}], SHOW = [[62, 316], [92, 362], [128, HH]]; function row(n, u, z, wake, dim, free) {
  const q = rows[n], key = [u, z, wake, dim].join(), [y0, y1] = SHOW[n], w = round(HW * u * z), h = round((y1 - y0) * u * z), fits = q.im && q.im.width === w && q.im.height === h; if (q.key === key || fits && !free.n) return q.im; free.n--; if (!q.im) q.im = canvas(w, h); if (!fits) { q.im.width = w; q.im.height = h; } q.key = key; const g = q.im.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'copy'; g.globalAlpha = 1; g.drawImage(hill(n, 0), 0, y0, HW, y1 - y0, 0, 0, w, h); g.globalCompositeOperation = 'source-over';
  if (wake) { g.globalAlpha = wake; g.drawImage(hill(n, 1), 0, y0, HW, y1 - y0, 0, 0, w, h); } if (dim) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = dim * [.86, .8, .74][n]; g.fillStyle = '#0c0f34'; g.fillRect(0, 0, w, h); } return q.im;
}
function hills(g, W, H, camx, up, wake, high, dim) {
  const u = max(H / 560, W / 1500), z = g.getTransform().a, free = { n: 1 }, snap = v => round(v * z) / z; wake = round(wake * 28) / 28; dim = round(dim * 16) / 16;
  for (let n = 0; n < 3; n++) { const im = row(n, u, z, wake, dim, free), w = im.width / z, h = im.height / z, y = snap(H * [.36, .42, .5][n] + SHOW[n][0] * u + up * [.5, 1.1, 2.2][n] * u * 2 - high * H * [.03, .018, .006][n]); let x = -snap(((camx * [.9, 2.2, 4.6][n] * u * 2) % w + w) % w); for (; x < W; x += w) g.drawImage(im, x, y, w, h); }
}
function moonlight(g, X, Z, R, col, a) { halo(g, X, Z, R * 5, col, .3 * a); halo(g, X, Z, R * 2.3, '#dfe4ff', .5 * a); g.drawImage(moon(), X - R, Z - R, R * 2, R * 2); }
function sky(g, W, H, time, S, C) {
  if (queue.length) queue.shift()(); const F = farm(C), b = beatNow(S, C), ch = chords(b), [a, c, k] = ch, d = gloom(b), col = air(ch), m = b < 0 ? 0 : tuneAt(b); g.save();
  page = g; still(g, W, H, k < 1 ? a : c, d, k < 1); if (k > 0 && k < 1) { g.globalAlpha = k; still(g, W, H, c, d); g.globalAlpha = 1; }
  { const h = floor(b / 2) * 2, n = Y().chord(h + 2); if (b - h > 1 && b - h < 1.9 && n !== c) dome(W, H, g.getTransform().a, n, gloom(h + 2), 1); }
  for (let i = 0; i < 9; i++) { const q = .5 + .5 * sin(time * (.7 + hash(i) * .8) + i * 2); halo(g, hash(i + 40) * W, hash(i + 60) * H * .42, H * .016 * (1 + q), '#ffffff', (.2 + d * .6) * q); }
  moonlight(g, W * .73, H * .235, H * .092, col, 1 - d * .25); ribbon(g, W, H, b, ch, glow(b) * (L.calm ? .7 : 1), time);
  // Paper lanterns let go somewhere beyond the hills.
  const up = aloft(b); if (up > .01) for (let i = 0; i < 13; i++) { const q = (hash(i + 7) + time * (.012 + hash(i) * .01)) % 1, z = .5 + hash(i + 3) * .8, x = ((hash(i + 21) * 1.3 * W - cam.x * 1.6 * z + sin(time * .4 + i) * 8) % (W * 1.2) + W * 1.2) % (W * 1.2) - W * .1, y = H * (.72 - q * .8), r = H * .017 * z, e = up * sin(q * PI) * .8; if (e < .02) continue; halo(g, x, y, r * 4, '#ffb59a', e * .5); g.globalAlpha = e; g.drawImage(paperLamp(), x - r, y - r * 1.33, r * 2, r * 2.67); g.globalAlpha = 1; }
  let n = 0; for (const o of F.taps) if (S.got[o.id]) n++; const wake = max(n / max(1, F.taps.length) * .95, b >= 132 ? sm((b - 132) / 2) : 0); hills(g, W, H, cam.x, cam.lift, wake, m * (1 - d), d);
  g.restore();
}

// ---- in the world
// What can be seen, worked out from how the page is turned and scaled.
function seen(g) { const m = g.getTransform(), W = g.canvas.width, H = g.canvas.height, D = m.a * m.d - m.b * m.c, inv = (x, y) => [((x - m.e) * m.d - (y - m.f) * m.c) / D, ((y - m.f) * m.a - (x - m.e) * m.b) / D], q = [inv(0, 0), inv(W, 0), inv(0, H), inv(W, H)], xs = q.map(p => p[0]), ys = q.map(p => p[1]); return [min(...xs), max(...xs), min(...ys), max(...ys)]; }
function tree(g, t, u, ch, beat, dim, time) {
  const [a, c, k] = ch, s = t.s, sway = sin(time * .9 + t.x) * .012 + (u > 0 && u < 1 ? sin(u * 9) * .03 * (1 - u) : 0), put = (im, q) => stamp(g, im, s, q);
  g.save(); g.translate(t.x, t.y); g.transform(t.f, 0, sway, 1, 0, 0); g.globalAlpha = dim; put(trunk(t.k, 0)); if (beat > .02) { g.globalAlpha = dim * beat * .75; put(trunk(t.k, 1)); }
  if (u < 1) { g.globalAlpha = dim * (1 - u) * .9; put(buds(t.k)); } if (u > 0) { const q = L.calm ? 1 : .35 + .65 * spring(u), e = dim * cl(u * 4) * .96; if (k < 1) { g.globalAlpha = e; put(crown(t.k, a), q); } if (k > 0) { g.globalAlpha = e * k; put(crown(t.k, c), q); } }
  g.restore();
}
function behind(g, S, C, time) {
  const F = farm(C), b = beatNow(S, C), ch = chords(b), col = air(ch), p = lift(b), d = gloom(b), [x0, x1, y0, y1] = seen(g), dim = 1 - d * .42; g.save();
  for (const t of F.trees) { if (t.x < x0 - 7 || t.x > x1 + 7 || t.y < y0 - 1 || t.y > y1 + 14) continue; const u = flower(t, S, F, b), s = t.s;
    // The light of the drum: it starts at the roots and is gone before the next.
    const e = p * (.5 + .5 * u); if (u > 0) halo(g, t.x, t.y - 5.8 * s, 5.4 * s, col, (.12 + .36 * e) * dim); if (p > .04) halo(g, t.x, t.y - .5, 2.4 * s, '#dfe8ff', .55 * p);
    tree(g, t, u, ch, p, dim, time);
    if (t.lamp) { const X = t.x + 1.9 * s * t.f, Z = t.y - 4.5 * s, w = sin(time * 1.1 + t.x) * .1, r = .42; g.strokeStyle = '#6a6fa6'; g.lineWidth = .06; g.globalAlpha = dim; g.beginPath(); g.moveTo(X, Z - 1.1); g.lineTo(X + w, Z); g.stroke(); g.globalAlpha = 1; halo(g, X + w, Z + .5, 1.7, '#ffab8f', .3 + .3 * p); g.globalAlpha = .86; g.drawImage(paperLamp(), X + w - r, Z, r * 2, r * 2.67); g.globalAlpha = 1; }
    // Petals thrown as it opens.
    if (u > 0 && u < 1 && !L.calm) for (let i = 0; i < 9; i++) { const q = i / 9 * TAU + t.seed, v = (1 - (1 - u) ** 2) * (3 + 2.6 * hash(i + t.seed)); flake(g, i, t.x + cos(q) * v * s, t.y - 6 * s + sin(q) * v * .8 * s + u * u * 1.5, .3, q + u * 4, .7, (1 - u) * .9); } }
  drift(g, S, C, F, b, time, [x0, x1, y0, y1], d); g.restore();
}
// Petals on the wind: each half beat lets some go, more when the cymbals shine, and they live about three seconds.
function drift(g, S, C, F, b, time, [x0, x1, y0, y1], d) {
  const Q = Y(), last = floor(b * 2), high = y1 - y0; for (let e = max(0, last - 12); e <= last; e++) { const be = e / 2, still = be >= 127 && be < 132, sh = Q.shine(be); let n = still ? (e % 2 ? 0 : 1) : round(1 + sh * sh * 15 * (L.calm ? .4 : 1) + (be >= 96 ? 1 : 0)); if (e >= 264 && e < 268) n = L.calm ? 5 : 16; const T = (b - be) / 2, life = 3; if (T > life) continue;
    for (let i = 0; i < n; i++) { const h = e * 31 + i * 7, x = Q.at(be) + (hash(h) - .22) * high * 2.7 - T * (1.4 + hash(h + 1) * 1.6) + sin(T * 2 + h) * .5, y = F.road(Q.at(be) + 6) - 1.5 - hash(h + 2) * high * .56 + T * (1 + hash(h + 3)) * (still ? .9 : 1.5) + cos(T * 2.3 + h) * .3; if (x < x0 - 1 || x > x1 + 1 || y < y0 - 1 || y > y1 + 1) continue; flake(g, h, x, y, .19 + hash(h + 4) * .15, T * (1 + hash(h + 5) * 2) + h, .45 + .5 * abs(sin(T * 2.2 + h)), min(1, T * 4, (life - T) * 1.5) * (.72 - d * .12)); } }
}
// Fallen petals under the trees in flower, and the great settling after the last note.
function front(g, S, C, time) {
  const F = farm(C), b = beatNow(S, C), [x0, x1, y0, y1] = seen(g); g.save();
  for (const t of F.trees) { if (t.x < x0 - 4 || t.x > x1 + 4) continue; const u = flower(t, S, F, b); if (u < 1) continue; const at = b >= 132 ? 1 : cl(((S.x - t.tx) / Y().U - 1.4) / 2); for (let i = 0; i < 7; i++) { if (i / 7 > at) break; const x = t.x + (hash(t.seed * 9 + i) - .5) * 5.6; if (x < t.p.x0 + .3 || x > t.p.x1 - .3) continue; flake(g, i + t.seed, x, A.yAt(t.p, x) + .5 + hash(i + t.seed) * .5, .2, i * 2, .5, .62); } }
  if (b >= 156) { const T = (b - 156) / 2, p = C.pieces.filter(q => q.main).pop(), n = 150, a = x0; const X0 = floor(x0 / 2) * 2, wide = x1 - x0 + 4, high = y1 - y0; for (let i = 0; i < n; i++) { const wait = hash(i + 300) * 5 * (L.calm ? 1 : .8), t = T - wait + 1.2; if (t < 0) continue; const x = ((hash(i) * wide - t * .5 + sin(t * 1.3 + i) * .7 - X0) % wide + wide) % wide + X0, rest = x > p.x0 + .3 && x < p.x1 - .3 ? A.yAt(p, x) + .3 + hash(i + 9) * .7 : 1e9, y = min(rest, y0 - 1 - (1 - hash(i + 50)) * high * .3 + t * (2.6 + hash(i + 70) * 1.4) + (T < 1 ? 0 : 0)), down = y >= rest; if (y > y1 + 1) continue; const near = !down && hypot(x - S.x, y - S.y + 1.4) < 2.3; flake(g, i, x, y, .2 + hash(i + 80) * .16, down ? i : t * 1.6 + i, down ? .5 : .4 + .6 * abs(sin(t * 2 + i)), cl(t * 2) * (near ? .2 : .85)); } }
  g.restore();
}
// A last breath of dark round the edges, only while everything is still.
function light(g, W, H, S, C) { const b = beatNow(S, C), d = b > 120 ? gloom(b) : 0; if (d < .02) return; g.save(); g.globalAlpha = d * .5; g.drawImage(edge(), 0, 0, W, H); g.restore(); }

// Nearest the eye: dark grass and a low branch or two along the foot of the screen, in place of the common hedge, and a few large soft petals.
const hedge = () => sheet('hedge', 1500, 200, g => { const r = rnd(8), col = '#1a1c48', rim = '#33386f'; g.lineCap = 'round'; for (const X of [120, 470, 800, 1230]) { g.fillStyle = col; g.beginPath(); g.ellipse(X, 226, 150, 60, 0, 0, TAU); g.fill(); for (let i = 0; i < 15; i++) { const k = i - 7; leaf(g, X + k * 15, 196, 78 + r() * 62 - abs(k) * 6, 6, -PI / 2 + k * .06 + (r() - .5) * .3, i % 3 ? col : rim); } for (let i = 0; i < 4; i++) { const x = X - 60 + i * 38 + r() * 14, h = 70 + r() * 50; g.strokeStyle = rim; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, 196); g.quadraticCurveTo(x + 4, 196 - h * .5, x + 12, 196 - h); g.stroke(); for (let n = 0; n < 5; n++) disc(g, x + 12 + cos(n * TAU / 5) * 6, 196 - h + sin(n * TAU / 5) * 6, 5, '#6a5f96'); disc(g, x + 12, 196 - h, 3, '#a58fb8'); } } });
if (root.Feel && root.Feel.front) { const common = root.Feel.front; root.Feel.front = function (g, W, H, c, s, prog, time, dt, S, calm) { if (!here) return common.apply(this, arguments); const im = hedge(), k = cl(H / 390, .8, 1.8) * .42, w = round(im.width * k), h = im.height * k, y = H - h * .72 + cl(c.lift * 9 + max(0, (c.h || 18) - 20) * 9, 0, h); if (y < H - 4) { let x = -round(((c.x * s * (calm ? 1 : 1.35)) % w + w) % w); for (; x < W; x += w) g.drawImage(im, x, y, w, h); } if (calm) return;
  for (let i = 0; i < 7; i++) { const z = 1.2 + hash(i) * .8, x = ((hash(i + 5) * W * 1.4 - c.x * s * z + sin(time + i) * 14) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * .2, y = ((hash(i + 11) + time * (.05 + hash(i + 2) * .04)) % 1.1) * H, off = abs(y / H - .52); flake(g, i, x, y, H * .021 * z, time * (.6 + hash(i)) + i, .4 + .5 * abs(sin(time * 1.3 + i)), cl((off - .2) * 2.2, 0, .55)); } }; }

// ---- plants and far shapes the shared painting asks for. This road's number falls among another region's, so for this road alone its plants are swapped
const GROW = [
  (g, t, r) => { for (let i = 0; i < 9; i++) leaf(g, (i - 4) * .3, .2, 1.7 + r() * 1.6, .16, -PI / 2 + (i - 4) * .13, i % 3 ? '#5f8bb0' : '#8fb4cf'); },
  (g, t, r) => { g.lineCap = 'round'; for (let i = 0; i < 5; i++) { const x = (i - 2) * .5, h = 2 + r() * 1.5; g.strokeStyle = '#5a83ab'; g.lineWidth = .1; g.beginPath(); g.moveTo(x * .5, .1); g.quadraticCurveTo(x * .5, -h * .6, x, -h); g.stroke(); for (let n = 0; n < 4; n++) disc(g, x + (n % 2 ? .13 : -.13), -h + n * .3, .15, n % 2 ? '#a9b6e6' : '#cdb6e2'); } },
  (g, t, r) => { for (let i = 0; i < 7; i++) leaf(g, (i - 3) * .26, .1, 1 + r() * .9, .13, -PI / 2 + (i - 3) * .2, i % 2 ? '#74a9b8' : '#a4cdd4'); },
  (g, t, r) => { for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .7, h = .8 + r() * .8; g.strokeStyle = '#6fa0b4'; g.lineWidth = .1; g.beginPath(); g.moveTo(x * .6, .1); g.lineTo(x, -h); g.stroke(); for (let n = 0; n < 5; n++) disc(g, x + cos(n * TAU / 5) * .17, -h + sin(n * TAU / 5) * .17, .14, '#d9dcf6'); disc(g, x, -h, .09, '#d08fb0'); } },
  (g, t, r) => { for (let i = 0; i < 6; i++) leaf(g, (i - 2.5) * .2, .2, 2.4 + r() * 1.2, .2, -PI / 2 + (i - 2.5) * .26, i % 2 ? '#547ea6' : '#7ea6c6'); }
];
{ const R = A.REG[212 % 100 / 6 | 0]; if (R && R.plants) R.plants = R.plants.map((old, k) => (g, t, r) => (t && t.name === 'orchard' ? GROW[k % 5] : old)(g, t, r)); }

// ---- the things you use
const at5 = (g, x, y, r, a, f) => { for (let i = 0; i < 5; i++) f(x + cos(a + i * TAU / 5) * r, y + sin(a + i * TAU / 5) * r, a + i * TAU / 5); };
const lampArt = () => sheet('tap', 144, 144, g => { g.scale(48, 48); g.translate(1.5, 1.5); g.lineCap = 'round'; const oval = o => { g.beginPath(); g.ellipse(0, 0, .74 + o, .68 + o, 0, 0, TAU); g.fill(); }; g.fillStyle = INK; oval(.17); g.fillRect(-.42, -1, .84, .34); g.fillRect(-.42, .66, .84, .3); g.fillStyle = '#ff9f2e'; oval(0); g.fillStyle = LIGHT; g.beginPath(); g.ellipse(.02, 0, .58, .62, 0, 0, TAU); g.fill(); g.fillStyle = '#fff3b8'; g.beginPath(); g.ellipse(.04, .02, .36, .48, 0, 0, TAU); g.fill(); g.strokeStyle = '#e8862a'; g.lineWidth = .06; g.beginPath(); for (const y of [-.3, 0, .3]) { const w = .7 * Math.sqrt(1 - y * y * 2); g.moveTo(-w, y); g.quadraticCurveTo(0, y + .1, w, y); } g.stroke(); g.fillStyle = '#ff7f9f'; g.fillRect(-.28, -.88, .56, .17); g.fillRect(-.28, .7, .56, .15); });
const noteArt = () => sheet('note', 96, 96, g => { g.scale(24, 24); g.translate(2, 2); at5(g, 0, 0, .5, -PI / 2, (x, y) => disc(g, x, y, .5, INK)); at5(g, 0, 0, .5, -PI / 2, (x, y) => disc(g, x, y, .37, LIGHT)); disc(g, 0, 0, .42, '#ffb52e'); disc(g, 0, 0, .27, CREAM); });
// A bell flower that opens upward and throws.
const bellArt = big => sheet('bell' + big, 280, 260, g => { g.scale(40, 40); g.translate(3.5, 2.2); const [hi, md, lo, stem] = big ? ['#ffffff', '#dbe2ff', '#93a0de', '#6f7cc0'] : ['#ffe6f0', '#ff9dc2', '#d0508c', '#4f9a9a'];
  const cup = () => { g.beginPath(); g.moveTo(-1.75, -.3); g.bezierCurveTo(-1.55, 1.1, -1.25, 2.35, 0, 2.55); g.bezierCurveTo(1.25, 2.35, 1.55, 1.1, 1.75, -.3); g.closePath(); }, tips = [[-2.3, .1, .95], [-1.3, .66, 1.1], [0, .9, 1.25], [1.3, .66, 1.1], [2.3, .1, .95]], lip = o => { for (const [x, y, w] of tips) { const b = x * .62; g.beginPath(); g.moveTo(b - w * .62 - o, -.42 - o); g.quadraticCurveTo(x - w * .52 - o, y * .7, x, y + o * 1.2); g.quadraticCurveTo(x + w * .52 + o, y * .7, b + w * .62 + o, -.42 - o); g.closePath(); g.fill(); } }, back = o => { g.beginPath(); g.ellipse(0, -.42, 1.95 + o, .52 + o, 0, 0, TAU); g.fill(); };
  g.lineCap = g.lineJoin = 'round'; for (const [c, w] of [[INK, .56], [stem, .28]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(0, 2.4); g.quadraticCurveTo(.1, 3, -.35, 3.6); g.stroke(); } for (const a of [.5, 2.5]) { leaf(g, 0, 2.95, 1.75, .56, a, INK); leaf(g, .02, 2.95, 1.5, .36, a, stem, mix(stem, '#ffffff', .3)); }
  cup(); g.strokeStyle = INK; g.lineWidth = .4; g.stroke(); g.fillStyle = INK; lip(.2); back(.2); cup(); g.fillStyle = md; g.fill(); g.save(); g.clip(); g.fillStyle = lo; g.beginPath(); g.moveTo(-3, -1); g.lineTo(-.9, -1); g.quadraticCurveTo(-1, 1.6, .6, 3); g.lineTo(-3, 3); g.fill(); g.globalAlpha = .55; g.strokeStyle = lo; g.lineWidth = .1; g.beginPath(); for (const x of [-.3, .55, 1.2]) { g.moveTo(x, 0); g.quadraticCurveTo(x * .95, 1.6, x * .3, 2.6); } g.stroke(); g.globalAlpha = 1; g.restore();
  g.fillStyle = mix(md, hi, .62); lip(0); g.fillStyle = hi; back(0); g.fillStyle = mix(lo, '#4a2468', .35); g.beginPath(); g.ellipse(0, -.4, 1.5, .34, 0, 0, TAU); g.fill(); g.fillStyle = LIGHT; g.beginPath(); g.ellipse(0, -.34, 1.05, .2, 0, 0, TAU); g.fill(); g.strokeStyle = md; g.lineWidth = .07; g.beginPath(); for (const [x, y] of tips) { g.moveTo(x * .62, -.1); g.lineTo(x * .84, y * .72); } g.stroke(); });
const draws = {
  flower(g, o, S, t, time) {
    const b = Y().beatOf(S), k = o.big ? 1.75 : 1, u = o.hit ? (time - o.hit) * 2.4 : 9, sq = u < 1 ? (1 - u) * cos(u * 9) : 0, d = o.beat - b, bob = sin(time * 1.6 + o.x) * .1, w = 7 * k; g.save(); g.translate(o.x, o.y + bob + max(0, sq) * .5); halo(g, 0, .6, (3.6 + (d > 0 && d < 1 ? (1 - d) * .9 : 0)) * k, o.big ? '#dfe5ff' : '#ff9dc2', o.big ? .7 : .5); g.scale(1 + sq * .22, 1 - sq * .3); g.drawImage(bellArt(o.big ? 1 : 0), -w / 2, -2.2 * k + (k - 1) * .6, w, w * 13 / 14); g.restore();
    // Before: two small arrows upward. After: the sound of it, as rings.
    if (u < 2.4) { const e = o.big ? 3 : 2; g.strokeStyle = o.big ? '#eef1ff' : '#ffd3e3'; for (let i = 0; i < e; i++) { const q = (u - i * .3) / (o.big ? 2.2 : 1.3); if (q <= 0 || q >= 1) continue; g.globalAlpha = (1 - q) * .7; g.lineWidth = .2 * (1 - q) + .04; g.beginPath(); g.ellipse(o.x, o.y - .3, (2 + q * 4.4) * k, (.7 + q * 1.7) * k, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1; }
    else if (d > 0 && d < 8) { g.lineCap = g.lineJoin = 'round'; for (const [c, l] of [[INK, .4], [CREAM, .2]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); for (let i = 0; i < 2; i++) { const y = o.y - 1.6 * k - i * .7 - .18 * (1 + sin(time * 4)); g.moveTo(o.x - .55, y); g.lineTo(o.x, y - .5); g.lineTo(o.x + .55, y); } g.stroke(); } }
  },
  // Where to tap: a lit lantern flower on the road. A ring closes on it, and touches it on the beat.
  beat(g, o, S, t, time, got, C) {
    const d = (o.x - S.x) / Y().U; if (d > 9 || d < -3) return; const y = o.y - 1.02, X = o.x, r = .72; g.save(); g.lineCap = 'round';
    if (got) { const u = cl(-d / .7), q = spring(cl(u * 2.4 + .2)), R = .62 * q; halo(g, X, y, 3.2 + lift(Y().beatOf(S)) * .8, '#ffc2da', .75); at5(g, X, y, R, -PI / 2 + u * .6, (x, z) => disc(g, x, z, .56 * q + .1, INK)); at5(g, X, y, R, -PI / 2 + u * .6, (x, z) => disc(g, x, z, .56 * q, '#ffe3ee')); disc(g, X, y, .36, LIGHT); if (u < 1) { g.globalAlpha = 1 - u; g.strokeStyle = '#ffe3ee'; g.lineWidth = .24 * (1 - u) + .03; g.beginPath(); g.arc(X, y, 1 + u * 2.6, 0, TAU); g.stroke(); } g.restore(); return; }
    const on = d > -.12 ? 1 : max(.7, 1 + d), hot = d < 1.8 && d > 0 ? 1 - d / 1.8 : 0; halo(g, X, y, 2.7 + hot * 1.2, LIGHT, on * (.65 + hot * .35)); g.globalAlpha = .4 + .6 * on;
    g.strokeStyle = INK; g.lineWidth = .3; g.beginPath(); g.moveTo(X, y + .8); g.lineTo(X, o.y); g.stroke(); g.globalAlpha = on; g.drawImage(lampArt(), X - 1.5, y - 1.5, 3, 3); if (hot) { g.globalAlpha = hot; disc(g, X, y, r * (.3 + hot * .3), '#ffffff'); }
    // Only the next one has its ring, so there is never a question which.
    const first = C && farm(C).taps.find(q => !S.got[q.id] && q.x > S.x - .5); if (d > -.09 && d < 1.8 && (!first || first === o)) { const R = r + .24 + max(0, d) * 2.4; g.globalAlpha = min(1, hot * 3 + (d <= 0 ? 1 : 0)); g.strokeStyle = INK; g.lineWidth = .44; g.beginPath(); g.arc(X, y, R, 0, TAU); g.stroke(); g.strokeStyle = hot > .86 ? '#ffffff' : LIGHT; g.lineWidth = .2 + hot * .08; g.stroke(); } g.restore();
  },
  mote(g, o, S, t, time, got) { if (got) { const u = (S.x - o.x) / 4; if (u < 0 || u > 1) return; g.save(); g.globalAlpha = (1 - u) * .8; g.strokeStyle = LIGHT; g.lineWidth = .14 * (1 - u) + .02; g.beginPath(); g.arc(o.x, o.y - u * .6, .5 + u * 1.1, 0, TAU); g.stroke(); g.restore(); return; } const y = o.y + sin(time * 2.4 + o.x) * .08, r = .96; halo(g, o.x, y, 1.4, LIGHT, .38); g.drawImage(noteArt(), o.x - r, y - r, r * 2, r * 2); },
  hoop(g, o, S, t, time, got) {
    const u = got ? cl((S.x - o.x) / 5) : 0; if (u >= 1) return; const k = 1 + u * .5; g.save(); g.translate(o.x, o.y); g.globalAlpha = 1 - u; if (!got) halo(g, 0, 0, 3.2, LIGHT, .28); else halo(g, 0, 0, 3.6 + u * 2, LIGHT, .6 * (1 - u)); g.scale(k, k); const ring = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(0, 0, .92, 2.1, 0, 0, TAU); g.stroke(); }; ring(.56, INK); ring(.36, '#ffb52e'); ring(.2, got ? '#ffffff' : LIGHT); g.strokeStyle = '#fffbe6'; g.lineCap = 'round'; g.lineWidth = .13; g.beginPath(); g.ellipse(0, 0, .92, 2.1, 0, -1.9, -.7); g.stroke();
    // A sprig of blossom tied on top.
    at5(g, 0, -2.15, .24, -PI / 2, (x, y) => disc(g, x, y, .26, INK)); at5(g, 0, -2.15, .24, -PI / 2, (x, y) => disc(g, x, y, .2, '#ffd3e3')); disc(g, 0, -2.15, .13, LIGHT); g.restore();
  },
  // The net: five lines of music slung from island to island. They dip where the courier lands and shine from there.
  stave(g, o, S, t, time) {
    const Q = Y(), [vx0, vx1] = seen(g), a = o.x0 - .2, z = o.x1 + .2; if (z < vx0 || a > vx1) return; const on = S.carry && S.carry.t === 'stave' && S.carry.i === o.id ? S.carry : null, u = on ? cl((S.x - on.x0) / (on.x1 - on.x0)) : 0, dip = on ? max(0, S.y - Q.sag(o, S.x)) + (1 - u) * .5 : 0, wide = z - a, x0 = max(a, vx0 - 1.5), x1 = min(z, vx1 + 1.5), sg = x => (Q.sag(o, x - 2) + Q.sag(o, x - 1) + Q.sag(o, x) + Q.sag(o, x + 1) + Q.sag(o, x + 2)) / 5;
    const at = (x, i) => { const e = sin(PI * cl((x - a) / wide)); return sg(x) + .12 + i * .34 * (.62 + .38 * e) + sin(time * 1.3 + x * .5 + i * .5) * .05 * e + (on ? dip * exp(-(((x - S.x) / 2.6) ** 2)) + sin(x * 2.4 - time * 24 + i) * .07 * exp(-abs(x - S.x) / 5) * (1 - u) : 0); };
    // The shine spreads out from where the courier touched and fades at both ends.
    g.save(); g.lineCap = g.lineJoin = 'round'; const step = on ? .5 : .9, pass = (w, c, al) => { g.strokeStyle = c; g.lineWidth = w; g.globalAlpha = al; g.beginPath(); for (let i = 0; i < 5; i++) { g.moveTo(x0, at(x0, i)); for (let x = x0 + step; x < x1; x += step) g.lineTo(x, at(x, i)); g.lineTo(x1, at(x1, i)); } g.stroke(); };
    pass(.09, '#c3cdf6', on ? .5 : .34); if (on) { const f = 1 - u * u, X = lerp(on.x0, S.x, .6), R = 4 + u * 7, shine = c => { const q = g.createLinearGradient(X - R, 0, X + R, 0); q.addColorStop(0, c + '00'); q.addColorStop(.5, c + 'ff'); q.addColorStop(1, c + '00'); return q; }; halo(g, X, at(X, 2), 5, '#ffe9b0', .5 * f); pass(.36, shine(LIGHT), .26 * f); pass(.17, shine('#fffbe6'), .95 * f); } g.restore();
  }
};

// ---- the front page: the oldest tree in flower, the moon behind it, and the stave running away under the words
function cover(g, W, H, time = 0, save) {
  const u = H / 24, s0 = cam; g.save(); g.globalAlpha = 1; g.drawImage(strip(4, tone(4).sky, DUSK), 0, 0, W, H); g.globalAlpha = .45; g.drawImage(strip('n', NIGHT), 0, 0, W, H); g.globalAlpha = .8; g.drawImage(stars(W, H), 0, 0, W, H * .65); g.globalAlpha = 1;
  moonlight(g, W * .285, H * .36, H * .27, '#ff9cc0', 1.1); ribbon(g, W, H, 99 + (time * .25) % 12, [5, 5, 1], .7, time); hills(g, W, H, 20 + time * .15, 8, 1, .3, .25);
  // Shade for the words.
  g.globalAlpha = 1; const q = g.createLinearGradient(W * .34, 0, W * .7, 0); q.addColorStop(0, '#0d103500'); q.addColorStop(1, '#0d1035a6'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) { const e = (hash(i + 7) + time * .012) % 1, x = W * (.03 + hash(i + 30) * .9), y = H * (.8 - e * .8), r = H * (.014 + hash(i) * .012); halo(g, x, y, r * 4, '#ffb59a', sin(e * PI) * .5); g.globalAlpha = sin(e * PI) * .85; g.drawImage(paperLamp(), x - r, y - r * 1.33, r * 2, r * 2.67); g.globalAlpha = 1; }
  g.translate(W * .02, H * .83); g.scale(u, u); const ew = W * .4 / u, top = x => -sin(cl(x / ew) * PI) * .9 + .2, R = r => rnd(r);
  const rows = [[ew * .1, .82, 1, 5, 1], [ew * .88, .7, 2, 5, -1], [ew * .47, 1.5, 0, 4, 1]]; g.lineCap = 'round';
  g.strokeStyle = '#d8defa'; for (let i = 0; i < 5; i++) { g.globalAlpha = .34; g.lineWidth = .07; g.beginPath(); const B = W / u; for (let j = 0; j <= 40; j++) { const x = ew * .9 + (B - ew * .9) * j / 40, y = 1.5 + i * .5 + sin(j / 40 * PI) * 1.7 + sin(j * .35 + time * .6 + i * .4) * .1; j ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } g.globalAlpha = 1;
  for (const [x, s, k, c, f] of rows) { halo(g, x, top(x) - 5.6 * s, 7 * s, tone(c).air, .35); g.save(); g.translate(x, top(x) + .3); g.transform(f, 0, sin(time * .7 + x) * .01, 1, 0, 0); stamp(g, trunk(k, 0), s); g.globalAlpha = .4; stamp(g, trunk(k, 1), s); g.globalAlpha = 1; stamp(g, crown(k, c), s); g.restore(); }
  // The island.
  const line = () => { for (let j = 0; j <= 30; j++) { const x = -3 + (ew + 3) * j / 30; j ? g.lineTo(x, top(x)) : g.moveTo(x, top(x)); } }; g.beginPath(); line(); g.quadraticCurveTo(ew + .6, 2, ew - 2, 3.4); g.quadraticCurveTo(ew * .7, 5.4, ew * .5, 8); g.lineTo(-3, 9); g.closePath(); g.fillStyle = '#20224f'; g.fill(); g.save(); g.clip(); g.translate(0, 1.2); g.strokeStyle = '#3a3d78'; g.lineWidth = 2.4; g.beginPath(); line(); g.stroke(); g.translate(0, -.8); g.strokeStyle = '#5fa3a8'; g.lineWidth = .9; g.beginPath(); line(); g.stroke(); g.restore(); g.strokeStyle = '#f6fbff'; g.lineWidth = .2; g.beginPath(); line(); g.stroke();
  const r = R(5); for (let i = 0; i < 26; i++) { const x = r() * ew; leaf(g, x, top(x) + .1, .5 + r() * .8, .1, -PI / 2 + (r() - .5) * .7, i % 2 ? '#a4cdd4' : '#e6f3fa'); } for (let i = 0; i < 16; i++) { const x = ew * (.12 + r() * .7); flake(g, i, x, top(x) + .5 + r() * .5, .22, i, .5, .8); }
  const X = ew * .7, Z = top(X), cols = save && save.cols || ['#ff5a4f', '#ffb52e'], tail = []; for (let i = 0; i < 12; i++) tail.push([X - .2 - i * .34, Z - 1.85 - i * .06 + sin(time * 5 - i * .7) * .02 * i]); halo(g, X, Z - 1.2, 3, '#ffe3b0', .4); A.ribbon(g, tail, cols); A.courier(g, { x: X, y: Z, phase: 1.1 + time * 9, time, cols, pose: { quick: .5, lean: .14, air: 0, flash: 0, way: null } });
  g.restore(); for (let i = 0; i < 34; i++) { const t = time * (.03 + hash(i) * .03) + hash(i + 90), y = (t % 1) * H, x = ((hash(i + 14) * W * (i % 3 ? .55 : 1) - time * 6 * hash(i + 4) + sin(time + i) * 8) % W + W) % W; flake(g, i, x, y, H * (.008 + hash(i + 2) * .01), time * (.5 + hash(i)) + i, .4 + .5 * abs(sin(time * 1.2 + i)), x > W * .44 ? .4 : .85); }
  g.globalAlpha = .4; g.drawImage(edge(), 0, 0, W, H); g.globalAlpha = 1; cam = s0;
}
root.SymphonyLook = Object.assign(L, { draws, sky, behind, front, light, cover });
})(globalThis);
