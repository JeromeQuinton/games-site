// The two warm finishing blows: Thunderbell (the sky rings) and Starfire (the night garden).
// Pure drawing: the same q always gives the same picture. Big soft or fiddly things are painted once, by size, and kept.
(function (root) {
if (!root.document || !root.Finisher) return;
const A = root.Art, R = root.Arms, { disc, halo, CREAM, INK, LIGHT } = A, TAU = Math.PI * 2, { sin, cos, min, max, floor, abs, hypot, exp } = Math;
const cl = (v, a = 0, b = 1) => max(a, min(b, v)), part = (v, a, b) => cl((v - a) / (b - a)), mixn = (a, b, t) => a + (b - a) * t;
const soft = x => x * x * (3 - 2 * x), out = x => 1 - (1 - x) ** 3, back = (x, k = 1.7) => 1 + (k + 1) * (x - 1) ** 3 + k * (x - 1) ** 2;
const chance = i => { const v = sin(i * 127.1 + 11.7) * 43758.5453; return v - floor(v); };
// Painted once for each size: draw(c) works in points, with 0, 0 at the picture's middle.
let kept = {}, count = 0;
function pic(g, key, w, h, draw) { const m = g.getTransform(), d = Math.round(min(2, max(1, hypot(m.a, m.b))) * 8) / 8, k = `${key}|${w | 0}|${h | 0}|${d}`; if (kept[k]) return kept[k]; if (count++ > 90) { kept = {}; count = 1; } const c = document.createElement('canvas'), W = c.width = Math.ceil(w * d), H = c.height = Math.ceil(h * d), t = c.getContext('2d'); t.translate(W / 2, H / 2); t.scale(d, d); draw(t); return kept[k] = c; }
const put = (g, c, x, y, w, h, a = 1, r = 0) => { if (a <= .01) return; g.save(); g.globalAlpha *= a; g.translate(x, y); if (r) g.rotate(r); g.drawImage(c, -w / 2, -h / 2, w, h); g.restore(); };
// A whole sky from top to bottom, stretched from a strip.
const sheet = (g, q, name, stops, a) => { if (a <= .01) return; const c = pic(g, name, 4, 256, t => { const f = t.createLinearGradient(0, -128, 0, 128); stops.forEach(([p, col]) => f.addColorStop(p, col)); t.fillStyle = f; t.fillRect(-4, -130, 8, 260); }); g.save(); g.globalAlpha *= a; g.drawImage(c, 0, 0, q.W, q.H); g.restore(); };
const podPic = (g, r) => pic(g, 'pod', r * 9, r * 9, t => A.pod(t, 0, 0, r, 0));
const stars = (g, q, a) => { if (a <= .01) return; g.save(); g.globalAlpha = a; g.fillStyle = CREAM; g.beginPath(); for (let i = 0; i < (q.lite ? 18 : 40); i++) { const x = chance(i) * q.W, y = chance(i + 90) * q.H * .6, r = .6 + chance(i + 50) * .9; g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill(); g.restore(); };
// The weapon itself, lifted overhead, lit as the blow gathers, put away in the afterglow.
function lifted(g, q, k, col) { const up = q.calm ? 1 : back(part(q.u, 0, .3)), a = part(q.u, 0, .12) * (1 - part(q.v, .5, .75)); if (a <= .01) return; const x = q.x + .5 * q.s, y = q.y - (2.4 + 2.2 * up) * q.s; g.save(); g.globalAlpha = a; halo(g, x, y, (3 + q.u * 3) * q.s, col, .55); g.translate(x, y); g.scale(q.s * 1.25, q.s * 1.25); R.weapon(g, k, q.calm ? 0 : q.time); g.restore(); }

// ---- Thunderbell: the sky rings.
// Cloud gathers, a colossal bell is drawn back out of it, and swings. On the hit the night is pushed away in great bands of colour, one ring of sound after another, and the freed lights fall upwards and come to rest on the rings like beads.
// Better weapons are answered by lesser bells whose rings cross the great one, and by a still, golden tree of lightning with a light at every tip.
const BANDS = [[2.35, '#34207c'], [1.72, '#5a2a9e'], [1.32, '#8d36b4'], [1.0, '#cf4fae'], [.74, '#ff8290'], [.52, '#ffc25e']];
const shapeOf = g => { g.beginPath(); g.moveTo(0, -1.56); g.bezierCurveTo(.36, -1.56, .55, -1.36, .57, -1.02); g.bezierCurveTo(.6, -.6, .66, -.34, 1, -.02); g.quadraticCurveTo(0, .24, -1, -.02); g.bezierCurveTo(-.66, -.34, -.6, -.6, -.57, -1.02); g.bezierCurveTo(-.55, -1.36, -.36, -1.56, 0, -1.56); g.closePath(); };
// A bell with a mouth two wide. Its body is painted once.
function bellPic(g, r) {
  return pic(g, 'bell', r * 2.5, r * 2.5, t => {
    t.scale(r, r); t.translate(0, .72); t.lineJoin = t.lineCap = 'round';
    for (const [w, c] of [[.2, INK], [.12, CREAM]]) { t.strokeStyle = c; t.lineWidth = w + .1; t.beginPath(); t.arc(0, -1.62, .15, 0, TAU); t.stroke(); shapeOf(t); t.lineWidth = w; t.stroke(); } t.strokeStyle = '#f0a52e'; t.lineWidth = .1; t.beginPath(); t.arc(0, -1.62, .15, 0, TAU); t.stroke();
    shapeOf(t); t.save(); t.clip(); t.fillStyle = '#7a3fd0'; t.fillRect(-1.1, -1.7, 2.2, 2);
    const slice = (a, b, c) => { t.fillStyle = c; t.beginPath(); t.moveTo(a * .7, -1.6); t.quadraticCurveTo(a * .8, -.6, a * 1.3, .2); t.lineTo(b * 1.3, .2); t.quadraticCurveTo(b * .8, -.6, b * .7, -1.6); t.fill(); };
    slice(.28, 1.2, '#5527a6'); slice(.56, 1.4, '#3d1b84'); slice(-.62, -.3, '#b27cff'); slice(-.56, -.46, '#ead4ff');
    const belt = (y, h, c, d) => { t.strokeStyle = c; t.lineWidth = h; t.beginPath(); t.moveTo(-1.1, y - d); t.quadraticCurveTo(0, y + d, 1.1, y - d); t.stroke(); };
    belt(-1.2, .13, INK, .05); belt(-1.2, .08, LIGHT, .05); belt(-.36, .24, INK, .09); belt(-.36, .18, LIGHT, .09); belt(-.3, .05, '#f0a52e', .09); belt(-.03, .2, '#f0a52e', .11); belt(-.07, .08, '#fff0b0', .11);
    for (let i = -3; i <= 3; i++) disc(t, i * .2, -.36 + .008 * (9 - i * i) - .04, .045, INK); t.restore();
    A.poly(t, [[.14, -1.12], [-.25, -.74], [-.03, -.74], [-.15, -.5], [.27, -.86], [.05, -.86]].map(p => [p[0] * 1.15, p[1] * 1.05 + .06]), INK); A.poly(t, [[.1, -1.06], [-.18, -.765], [.015, -.765], [-.07, -.6], [.2, -.84], [.02, -.84]].map(p => [p[0] * 1.15, p[1] * 1.05 + .06]), LIGHT);
  });
}
// x, y: the middle of the mouth when it hangs still. turn: the swing. beat: where the clapper is, -1 to 1.
function bell(g, x, y, r, turn, beat, a, glow) {
  if (a <= .01) return; g.save(); g.globalAlpha *= a; g.translate(x, y - 1.8 * r); g.rotate(turn); g.translate(0, 1.8 * r);
  for (const [w, c] of [[.1, INK], [.05, LIGHT]]) { g.strokeStyle = c; g.lineWidth = w * r; g.beginPath(); g.moveTo(0, -1.7 * r); g.lineTo(0, -5 * r); g.stroke(); }
  g.save(); g.scale(r, r); g.lineCap = 'round'; g.fillStyle = INK; g.beginPath(); g.ellipse(0, .0, 1.03, .17, 0, 0, TAU); g.fill(); g.restore();
  g.drawImage(bellPic(g, r), -1.25 * r, -(1.25 + .72) * r, 2.5 * r, 2.5 * r);
  g.save(); g.scale(r, r); const cx = beat * .5, cy = .2 - abs(beat) * .05; g.fillStyle = '#2a1259'; g.beginPath(); g.ellipse(0, .015, .84, .1, 0, 0, TAU); g.fill(); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = .15; g.beginPath(); g.moveTo(cx * .7, 0); g.lineTo(cx, cy); g.stroke(); disc(g, cx, cy, .19, CREAM); disc(g, cx, cy, .155, '#f0a52e'); disc(g, cx - .04, cy - .05, .07, '#fff0b0'); g.restore();
  if (glow > .02) halo(g, beat * .5 * r, .15 * r, r * (.6 + glow * .7), '#fff3b0', glow); g.restore();
}
// The swing: a breath in, a hold, the blow, and the sway that follows.
const swing = (q, late = 0) => { if (q.calm) return 0; if (!q.v || q.t < q.hit + late) { const u = q.u - (late ? .04 : 0); if (q.t >= q.hit) return -.2; return u < .72 ? mixn(-.12, .52, soft(part(u, .1, .56))) + .07 * soft(part(u, .56, .72)) : mixn(.59, -.2, part(u, .72, 1) ** 2.3); } const w = q.t - q.hit - late; return -.3 * exp(-1.5 * w) * cos(3.4 * w - .84); };
const clap = (q, late = 0) => { const w = q.t - q.hit - late; return q.calm ? 0 : w < 0 ? cl(-swing(q, late) * 1.1, -.6, .5) + .3 * part(q.u, .8, 1) : -exp(-1.2 * w) * cos(4.4 * w); };
// One flat bank of storm cloud with a lit rim; k chooses its shape.
const cloudPic = (g, w, k, body, rim) => pic(g, 'cloud' + k + body, w, w * .42, t => { const n = 9, puff = (o, c) => { t.fillStyle = c; t.beginPath(); for (let i = 0; i < n; i++) { const p = i / (n - 1) * 2 - 1, r = w * (.055 + .062 * (1 - p * p) + .02 * chance(i + k * 7)), X = p * w * .41, Y = w * (.02 + .06 * (1 - p * p) * (chance(i * 3 + k) - .2)); t.moveTo(X + r, Y + o); t.arc(X, Y + o, r, 0, TAU); } for (const e of [-1, 1]) for (const [b, r] of [[-.06, .07], [-.15, .08]]) { t.moveTo(e * w * .38 + w * r, b * w + o); t.arc(e * w * .38, b * w + o, w * r, 0, TAU); } t.fill(); t.fillRect(-w * .4, -w * .21, w * .8, w * .24 + o); }; puff(0, rim); puff(-w * .013, body); });
// Golden lightning, grown once from the same seed: [depth, start 0-1, points]. In screen heights, from the great bell.
const TREE = (() => { const limbs = [], tips = []; let seed = 5; const rnd = () => chance(seed++);
  const grow = (s, x, y, a, len, wide, d, t) => { const p = [[x, y, wide]], n = d ? 4 : 8, kids = []; for (let i = 0; i < n; i++) { const z = a + (i % 2 ? .62 : -.5) * (.7 + rnd() * .5) - (d ? 0 : i * .035), L = len / n * (.8 + rnd() * .4), w = wide * (1 - (i + 1) / n * .85); x += s * cos(z) * L; y += sin(z) * L; p.push([x, y, w]); if (d < 2 && i < n - 1 && (d ? i === 1 && x * s > .4 : i % 2)) kids.push([s, x, y, a - .8 - rnd() * .35, len * (d ? .6 : .3), w * .7, d + 1, t + (i + 1) / n * .4]); } limbs.push([d, t, p]); tips.push([x, y, t + .4]); kids.forEach(k => grow(...k)); };
  for (const s of [-1, 1]) { grow(s, s * .12, 0, -.02, 1.42, .022, 0, 0); grow(s, s * .12, -.16, -.2, .95, .015, 0, .06); } tips.sort((a, b) => abs(a[0]) - abs(b[0])); return { limbs, tips }; })();
function tree(g, H, cx, cy, grown, deep) {
  g.beginPath(); for (const [e, t, p] of TREE.limbs) { const n = p.length - 1, u = part(grown, t, t + .4) * n; if (e > deep || !u) continue; const q = []; for (let i = 0; i <= n && u > i - 1; i++) { const k = i ? min(1, u - i + 1) : 1, b = p[i], a = p[i - 1] || b; q.push([cx + mixn(a[0], b[0], k) * H, cy + mixn(a[1], b[1], k) * H, b[2] * H * .75]); } q.forEach((b, i) => i ? g.lineTo(b[0], b[1] - b[2]) : g.moveTo(b[0], b[1] - b[2])); for (let i = q.length; i--;) g.lineTo(q[i][0] + q[i][2] * .4, q[i][1] + q[i][2]); g.closePath(); }
  g.lineJoin = 'round'; for (const [w, c] of [[4.6, '#4a1a78'], [2, LIGHT]]) { g.strokeStyle = c; g.lineWidth = w; g.stroke(); } g.fillStyle = '#fffbe0'; g.fill();
}
const unit = q => min(q.H, q.W * .4), bells = q => { const { H, W } = q, U = unit(q); return [[.58 * W, .53 * H, .335 * U, 0], [.13 * W, .36 * H, .16 * U, .22], [.93 * W, .33 * H, .14 * U, .38]].slice(0, q.grade ? 3 : 1); };
root.Finisher.LOOK[3] = {
  sky(g, q) {
    const { W, H, t, u, v, calm, lite, grade } = q, B = bells(q), [cx, my, r] = B[0], U = unit(q), Z = U * (grade > 1 ? .8 : 1), cy = my - .13 * U, w = t - q.hit, slow = soft(part(v, 0, .45));
    sheet(g, q, 'storm', [[0, '#0d0928'], [.45, '#1d1450'], [.8, '#3a2470'], [1, '#5b3484']], q.fade); stars(g, q, q.fade * .5 * (1 - part(v, 0, .1)));
    // The great rings: the outermost runs ahead, each settles a little late and breathes.
    if (v > 0) for (let i = 0; i < BANDS.length; i++) { const [z, c] = BANDS[i], k = calm ? 1 : back(part(w, i * .02, .42 + i * .09), 1.1), p = z * Z * k * (calm ? 1 : 1 + .012 * sin(q.time * 2.4 - i)); if (p <= 0) continue; g.globalAlpha = calm ? slow : 1; disc(g, cx, cy, p, c); g.strokeStyle = CREAM; g.lineWidth = i ? 1.6 : 2.5; g.globalAlpha *= .55; g.beginPath(); g.arc(cx, cy, p, 0, TAU); g.stroke(); } g.globalAlpha = 1;
    if (v > 0 && !calm) for (let i = 0; i < 3; i++) { const p = (w - .5 - i * .27) / .8 % 1; if (p < 0) continue; g.globalAlpha = .55 * (1 - p) * part(p, 0, .1); g.strokeStyle = CREAM; g.lineWidth = 3 * (1 - p) + .6; g.beginPath(); g.arc(cx, cy, U * (.4 + p * 1.6), 0, TAU); g.stroke(); } g.globalAlpha = 1;
    // Lesser bells answer, and their rings cross.
    for (let i = 1; i < B.length; i++) { const [x, y, z, late] = B[i], a = w - late; for (let k = 0; k < (lite || grade > 1 ? 3 : 5); k++) { const p = calm ? 1 : out(part(a, k * .07, .8 + k * .12)); if (a <= 0 || !p) continue; g.globalAlpha = (calm ? slow : 1) * (.75 - k * .11); g.strokeStyle = k % 2 ? '#ffb6d8' : '#ffe9a0'; g.lineWidth = 3.4 - k * .4; g.beginPath(); g.arc(x, y - z * .5, z * (1.35 + k * .62) * p, 0, TAU); g.stroke(); } } g.globalAlpha = 1;
    if (grade > 1 && v > 0) { g.globalAlpha = calm ? slow : 1; tree(g, U, cx, cy, calm ? 1 : part(w, .12, .8), lite ? 1 : 2); g.globalAlpha = 1; }
    // Behind the bell: cloud, blown open by the blow.
    const gather = calm ? 1 : out(part(u, 0, .5)), blown = calm ? slow * .5 : out(part(w, 0, .9)), cloud = (k, x, y, size, lit) => { const d = x < cx ? -1 : 1, X = x + d * ((1 - gather) * W * .5 + blown * W * (grade ? .6 : .3)) + (calm ? 0 : sin(q.time * .6 + k) * 4), Y = y - blown * H * .09, a = q.fade; put(g, cloudPic(g, size, k, '#2a1c5e', '#7d5cd6'), X, Y, size, size * .42, blown < .97 ? a : 0); if (blown) put(g, cloudPic(g, size, k, '#6b35a8', '#ffc98a'), X, Y, size, size * .42, a * blown); };
    cloud(1, cx - W * .2, H * .13, W * .46); cloud(2, cx + W * .22, H * .11, W * .44);
    for (let i = B.length - 1; i >= 0; i--) { const [x, y, z, late] = B[i], a = calm ? soft(part(u, .1, .8)) : 1, drop = calm ? 0 : (1 - back(part(u, .06 + i * .08, .5 + i * .08), 1)) * -1.3 * H; bell(g, x, y + drop, z, swing(q, late), clap(q, late), a, calm ? .5 * slow : w > late ? .95 * exp(-2.4 * (w - late)) : 0); }
    cloud(3, cx - W * .06, H * -.03, W * .4); if (!lite) cloud(4, cx + W * .1, H * -.04, W * .36);
    // The freed lights rain upwards and come to rest on the rings, or on the tips of the tree.
    if (v > 0) { const n = min(q.n, lite ? 14 : 30), P = podPic(g, H * .021), size = H * .19, spots = grade > 1 ? TREE.tips.map(p => [cx + p[0] * U, cy + p[1] * U]).filter(p => p[0] > 9 && p[0] < W - 9 && p[1] > 9 && p[1] < H * .56) : [];
      for (const row of [0, .5, .25]) for (let k = 0; k < 4 && spots.length < n; k++) for (const z of [.74, 1, 1.32, 1.72]) for (const s of [-1, 1]) { const y = H * (.07 + (k + row) * .125), x = cx + s * Math.sqrt(max(0, (z * Z) ** 2 - (y - cy) ** 2)); if (x > 9 && x < W - 9) spots.push([x, y]); }
      for (let i = 0; i < min(n, spots.length); i++) { const [x, y] = spots[i], p = calm ? 1 : part(w, .14 + i * .035, .8 + i * .035), Y = mixn(H * .85, y, back(p, .9)) + (calm ? 0 : sin(q.time * 1.8 + i) * 1.5), a = calm ? slow : part(p, 0, .15), tail = (1 - p) * H * .5; if (a <= 0) continue; if (tail > 2) { g.globalAlpha = .8; g.fillStyle = '#fff0a8'; g.beginPath(); g.moveTo(x - H * .012, Y); g.lineTo(x + H * .012, Y); g.lineTo(x, Y + tail); g.fill(); g.globalAlpha = 1; } put(g, P, x, Y, size, size, a); } }
  },
  front(g, q) {
    lifted(g, q, 3, '#d9a6ff'); const w = q.t - q.hit; if (q.calm || w <= 0 || w > .7) return; const [cx, my] = bells(q)[0], p = w / .7; g.globalAlpha = (1 - p) * .95; g.strokeStyle = '#fff3b0'; g.lineWidth = 9 * (1 - p) + 1; g.beginPath(); g.arc(cx, my - .13 * unit(q), out(p) * q.W * .75, 0, TAU); g.stroke();
  }
};
// ---- Starfire: the night garden.
// The lantern opens and a stem of light climbs out of it, leaf by leaf, to a great closed bud. The bud draws in, and on the hit it opens: petal upon petal of flame, as wide as the sky, and the night turns to early morning.
// Then its outer petals loosen and drift up as paper lanterns, one for each shadow. Better weapons open a whole garden along the horizon, and a second crown inside the great one.
const CROWN = [[15, 1, .3, '#b3205f', '#e2386a'], [14, .84, .27, '#e8413f', '#ff7a4a'], [12, .6, .25, '#ff7a2e', '#ffab45'], [10, .42, .22, '#ffb52e', '#ffe07a'], [8, .26, .17, '#ffe07a', '#fffbe0']], SECOND = [[9, .5, .2, '#ff5c9e', '#ffb3cf'], [7, .33, .17, '#fff6de', '#ffd0dd']];
const MIXED = [['#ff5c8a', '#ffb0b8'], ['#ff8a3c', '#ffd07a'], ['#c65cff', '#eab8ff'], ['#ffc33a', '#fff0a0']];
// One petal, its foot at the middle of the left edge, pointing right.
const petalPic = (g, L, w, a, b, name) => pic(g, `petal${name}${a}`, L * 1.1, w * 2.1, t => { t.translate(-L * .55, 0); const leaf = (m, n, k) => { t.beginPath(); t.moveTo(L * m, 0); t.bezierCurveTo(L * mixn(m, n, .3), -w * 1.15 * k, L * mixn(m, n, .75), -w * 1.2 * k, L * n, 0); t.bezierCurveTo(L * mixn(m, n, .75), w * 1.2 * k, L * mixn(m, n, .3), w * 1.15 * k, L * m, 0); t.closePath(); }; const e = max(1, min(2.4, L * .02)); t.lineJoin = 'round'; leaf(.02, .97, 1); t.strokeStyle = INK; t.lineWidth = e * 2.6; t.stroke(); t.strokeStyle = CREAM; t.lineWidth = e * 1.4; t.stroke(); t.fillStyle = a; t.fill(); leaf(.1, .84, .66); t.fillStyle = b; t.fill(); leaf(.2, .62, .26); t.fillStyle = '#fffbe0'; t.globalAlpha = .75; t.fill(); });
// open(layer, petal) tells how far each petal has come out, 0 to 1 and a little over.
function flower(g, x, y, r, rows, open, turn, name, slip) { for (let l = 0; l < rows.length; l++) { const [n, far, wide, a, b] = rows[l], L = r * far, w = r * wide * .5, P = petalPic(g, L, w, a, b, name); for (let i = 0; i < n; i++) { const o = open(l, i); if (o <= .02) continue; const z = i / n * TAU + l * .21 + turn * (l % 2 ? -1 : 1); g.save(); g.translate(x, y); g.rotate(z); g.drawImage(P, slip && !l ? slip(i) : 0, -w * 1.05 * min(1, .35 + o * .65), L * 1.1 * o, w * 2.1 * min(1, .35 + o * .65)); g.restore(); } } }
const heart = (g, x, y, r) => { disc(g, x, y, r * 1.18, CREAM); disc(g, x, y, r, '#ff9a2e'); g.fillStyle = '#fff3b0'; g.beginPath(); for (let i = 0; i < 13; i++) { const d = i ? r * (i < 6 ? .36 : .72) : 0, a = i < 6 ? i * TAU / 5 : i * TAU / 7, X = x + cos(a) * d, Y = y + sin(a) * d; g.moveTo(X + r * .13, Y); g.arc(X, Y, r * .13, 0, TAU); } g.fill(); };
// A flower that has finished opening, heart and all, as one picture.
const whole = (g, r, rows, name, core) => pic(g, 'whole' + name, r * 2.24, r * 2.24, t => { flower(t, 0, 0, r, rows, () => 1, 0, name); if (core) heart(t, 0, 0, core); });
// A paper lantern: ribs, two caps, a tassel and a warm middle.
const lampPic = (g, r, k) => pic(g, 'lamp' + k, r * 7, r * 7, t => { halo(t, 0, 0, r * 3.4, '#ffb13c', .8); const [a, b] = [['#ff6a4a', '#ffb06a'], ['#ff9a2e', '#ffe08a'], ['#e23f78', '#ff9ab0']][k]; t.strokeStyle = INK; t.lineWidth = r * .2; t.beginPath(); t.moveTo(0, r * .9); t.lineTo(0, r * 1.6); t.stroke(); t.beginPath(); t.ellipse(0, 0, r, r * 1.05, 0, 0, TAU); t.lineWidth = r * .5; t.stroke(); t.strokeStyle = CREAM; t.lineWidth = r * .28; t.stroke(); t.fillStyle = a; t.fill(); t.fillStyle = b; t.beginPath(); t.ellipse(0, 0, r * .62, r * .98, 0, 0, TAU); t.fill(); t.fillStyle = '#fffbe0'; t.beginPath(); t.ellipse(0, 0, r * .28, r * .86, 0, 0, TAU); t.fill(); t.fillStyle = INK; t.fillRect(-r * .5, -r * 1.2, r, r * .26); t.fillRect(-r * .5, r * .94, r, r * .26); });
// Where the stem runs, 0 at the lantern to 1 at the flower.
const vine = (q, cx, cy) => { const x0 = q.x + .5 * q.s, y0 = q.y - 5 * q.s; return p => { const a = (1 - p) ** 2, b = 2 * p * (1 - p), c = p * p; return [a * x0 + b * (x0 + (cx - x0) * .1) + c * cx, a * y0 + b * (cy - q.H * .02) + c * cy]; }; };
function stem(g, at, to, wide, leaves, sway) { if (to <= .01) return; const n = 18, pts = []; for (let i = 0; i <= n; i++) pts.push(at(to * i / n)); g.lineCap = g.lineJoin = 'round'; for (const [w, c] of [[wide + 4, INK], [wide + 2, CREAM], [wide, '#2fae7a']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); }
  for (let i = 0; i < leaves; i++) { const p = .16 + i * .6 / leaves, k = back(part(to, p, p + .25)); if (k <= 0) continue; const [x, y] = at(p), [X, Y] = at(p + .02), z = Math.atan2(Y - y, X - x) + (i % 2 ? .9 : -.9) + sway, L = wide * 5.5 * k; g.save(); g.translate(x, y); g.rotate(z); const P = petalPic(g, wide * 5.5, wide * 1.3, '#2fae7a', '#8ff0a8', 'leaf'); g.drawImage(P, 0, -wide * 1.365 * k, L * 1.1, wide * 2.73 * k); g.restore(); } }
// The garden along the horizon: across, height, size, when it opens.
const GARDEN = [[.92, .46, .14, .25], [.05, .47, .13, .36], [.83, .6, .1, .48], [.2, .48, .11, .6], [.985, .6, .1, .72], [.125, .56, .09, .84], [.77, .68, .08, .94], [.29, .55, .075, 1.04]];
root.Finisher.LOOK[2] = {
  sky(g, q) {
    const { W, H, t, u, v, calm, lite, grade } = q, U = min(H, W * .4), cx = W * .56, cy = H * .36, r = U * .54, w = t - q.hit, slow = soft(part(v, 0, .45)), idle = calm ? 0 : q.time, day = calm ? slow : out(part(w, 0, .5));
    if (day < 1) { sheet(g, q, 'night', [[0, '#0b0a26'], [.5, '#1a1650'], [1, '#43286e']], q.fade); stars(g, q, q.fade * .6 * (1 - day)); }
    // Early morning, with the flower's own light in it: one picture.
    if (day > 0) put(g, pic(g, 'morning', W, H, c => { const f = c.createLinearGradient(0, -H / 2, 0, H / 2); [[0, '#2c1a70'], [.28, '#6a2a94'], [.55, '#c9448f'], [.78, '#ff7d6e'], [1, '#ffc27a']].forEach(p => f.addColorStop(...p)); c.fillStyle = f; c.fillRect(-W, -H, W * 2, H * 2); halo(c, W * .06, -H * .14, r * 2.6, '#ff5c9a', .9); halo(c, W * .06, -H * .14, r * 1.6, '#ff9566', .7); }), W / 2, H / 2, W, H, day);
    if (day < 1) halo(g, cx, cy, r * (1 + u * .6 + day * .4), '#ff9566', (calm ? .5 * soft(u) : .8 * part(u, .3, 1)) * (1 - day));
    // Paint the big pictures one by one during the wind-up, so the blow itself is quick.
    const full = r * 1.12, inner = CROWN.slice(1), hr = r * .13, seen = GARDEN.slice(0, grade ? grade > 1 ? lite ? 5 : 8 : 4 : 0), bloom = i => [[9, 1, .52, ...MIXED[i % 4]], [7, .62, .42, MIXED[i % 4][1], '#fffbe0']], size = i => seen[i][2] * U * 1.15;
    if (!v) { const k = floor(t * 60 / 4), l = CROWN[k]; if (l) petalPic(g, full * l[1], full * l[2] * .5, l[3], l[4], 'big'); else if (k === 5) whole(g, full, inner, 'big', hr); else if (k === 6 && grade > 1) whole(g, full, SECOND, 'two', hr); else if (k > 6 && seen[k - 7]) whole(g, size(k - 7), bloom(k - 7), 'g' + (k - 7), size(k - 7) * .2); }
    // The garden opens, one after another.
    if (v || !calm) for (let i = 0; i < seen.length; i++) { const [gx, gy, , late] = seen[i], grow = calm ? 1 : out(part(w, late - .5, late + .1)), X = gx * W, Y = gy * H, s = size(i), k = i % 2 ? 1 : -1; if (grow <= 0) continue; g.globalAlpha = calm ? slow : 1; const at = p => [X + k * sin(p * 3.1) * H * .05 + sin(idle * 1.3 + i) * 2 * p, mixn(H * 1.1, Y, p)]; stem(g, at, grow, max(2, U * .012), 0, 0); const [hx, hy] = at(grow), nod = .06 * sin(idle * .9 + i);
      if (w < late && !calm) bud(g, hx, hy, s * .5 * grow, MIXED[i % 4][0], 0); else { const o = calm ? 1 : back(part(w, late, late + .5), 2.2), z = s * 2.24 * o; put(g, whole(g, s, bloom(i), 'g' + i, s * .2), hx, hy, z, z, 1, nod - (1 - o) * 1.2); } } g.globalAlpha = 1;
    // Stem and leaves.
    const at = vine(q, cx, cy), up = calm ? 1 : 1 - (1 - part(u, .1, .62)) ** 2.2; g.globalAlpha = calm ? soft(part(u, .1, .8)) : 1; stem(g, at, up, max(3, U * .022), lite ? 3 : 5, calm ? 0 : .08 * sin(idle * 2));
    // The bud: it swells, holds its breath, and draws in.
    if (v <= 0 || calm && slow < 1) { const [x, y] = at(up), big = calm ? 1 : part(u, .3, .74), hold = calm ? 0 : soft(part(u, .8, 1)), shake = calm ? 0 : sin(idle * 38) * 1.4 * part(u, .8, 1); g.globalAlpha *= 1 - slow; bud(g, x + shake, y, U * (.05 + .13 * back(big, 1.2)) * (1 - hold * .24), '#e8413f', hold); } g.globalAlpha = 1;
    if (v > 0) {
      g.globalAlpha = calm ? slow : 1; const n = min(q.n, lite ? 12 : 26), loose = i => calm ? part(v, .35, .8) : part(w, .65 + (i * 7 % 15) * .045, 1.6 + (i * 7 % 15) * .045);
      const wind = calm ? 0 : .5 * (1 - out(part(w, 0, 1))), sway = .03 * sin(idle * .8), breath = 1 + .012 * sin(idle * 2.2) * part(w, .5, 1);
      g.save(); g.translate(cx, cy); g.rotate(sway); g.scale(breath, breath); const open = (l, i) => back(part(w, l * .055 + i % 3 * .02, .36 + l * .07 + i % 3 * .03), 2.1);
      if (calm) put(g, whole(g, full, CROWN, 'all', hr), 0, 0, full * 2.24, full * 2.24); else flower(g, 0, 0, full, CROWN.slice(0, 1), (l, i) => open(0, i) * (n ? 1 - part(loose(i), 0, .35) : 1), wind, 'big', i => part(loose(i), 0, .35) * full * .9);
      if (!calm && (lite || w > 1)) { const z = full * 2.24 * (lite ? back(part(w, .05, .6), 2) : 1); put(g, whole(g, full, inner, 'big', hr), 0, 0, z, z, 1, -wind); } else if (!calm) flower(g, 0, 0, full, inner, (l, i) => open(l + 1, i), -wind, 'big');
      if (!calm && !lite && w <= 1) heart(g, 0, 0, hr * back(part(w, .12, .5), 2));
      if (grade > 1 && w > .62) { const o = calm ? 1 : back(part(w, .62, 1.15), 2.4), z = full * 2.24 * o; put(g, whole(g, full, SECOND, 'two', hr), 0, 0, z, z, 1, (o - 1) * .8); }
      g.restore(); g.globalAlpha = 1;
      // The loosened petals, paper lanterns now.
      const lr = U * .031, left = (cx - r * 1.1) / W, right = 1 - (cx + r * 1.1) / W, side = [0, 0]; for (let i = 0; i < n; i++) { const e0 = left / (left + right), east = floor((i + 1) * e0) === floor(i * e0) ? 1 : 0, j = ++side[east], p = loose(i); if (p <= 0) continue; const a = (east ? 0 : Math.PI) + (chance(i) - .5) * 1.9, d = r * (.75 + chance(i + 9) * .5), far = (j * .7549 + .1 + .22 * chance(i + 70)) % 1, X1 = W * (east ? 1 - .025 - far * (right - .03) : .025 + far * (left - .03)), Y1 = H * (.1 + (j * .5698 + .3 + .2 * chance(i + 60)) % 1 * (grade ? .25 : .42)), e = calm ? 1 : soft(p), z = lr * 7 * (.75 + .5 * chance(i + 40)) * (calm ? 1 : back(part(p, 0, .3))); put(g, lampPic(g, lr, i % 3), mixn(cx + cos(a) * d, X1, e) + sin(idle * 1.4 + i) * 3 * p, mixn(cy + sin(a) * d, Y1, e) + sin(idle * 1.1 + i * 2) * 3, z, z, calm ? p : part(p, 0, .1), .12 * sin(idle * 1.6 + i)); }
    }
  },
  front(g, q) { lifted(g, q, 2, '#ff9a3c'); const w = q.t - q.hit; if (q.calm || w <= 0 || w > 1.1) return; g.fillStyle = '#fff0a8'; for (let i = 0; i < (q.lite ? 8 : 16); i++) { const p = part(w, i % 4 * .03, .8 + i % 4 * .08), a = i / 16 * TAU + .2, d = out(p) * q.H * (.6 + .5 * chance(i)); if (p <= 0 || p >= 1) continue; disc(g, q.W * .56 + cos(a) * d * 1.3, q.H * .36 + sin(a) * d - p * q.H * .1, q.H * .011 * (1 - p)); } }
};
// A closed bud, held in two green leaves.
function bud(g, x, y, r, col, tight) { if (r < 1) return; const wide = 1 - tight * .12; halo(g, x, y, r * 2.4, '#ffb13c', .7 + tight * .3); const p = (k, c, dx) => { g.beginPath(); g.moveTo(x + dx * r, y - r * 1.25 * (k > .9 ? 1 : k)); g.bezierCurveTo(x + (dx + k * wide) * r, y - r * .5, x + (dx + k * wide * .95) * r, y + r * .75, x + dx * r * .3, y + r * .85); g.bezierCurveTo(x + (dx - k * wide * .95) * r, y + r * .75, x + (dx - k * wide) * r, y - r * .5, x + dx * r, y - r * 1.25 * (k > .9 ? 1 : k)); g.closePath(); if (k > .9) { g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.strokeStyle = CREAM; g.lineWidth = 2.8; g.stroke(); } g.fillStyle = c; g.fill(); }; p(1, col, 0); p(.62, '#ff8a3c', -.12); p(.4, '#ffc84a', .08); p(.2, '#fffbe0', 0); for (const k of [-1, 1]) { g.fillStyle = '#2fae7a'; g.beginPath(); g.moveTo(x, y + r * 1.05); g.quadraticCurveTo(x + k * r * 1.15, y + r * .9, x + k * r * 1.02, y - r * .05); g.quadraticCurveTo(x + k * r * .6, y + r * .6, x, y + r * .62); g.closePath(); g.strokeStyle = CREAM; g.lineWidth = r * .07; g.stroke(); g.fill(); } }
})(typeof window === 'undefined' ? globalThis : window);
