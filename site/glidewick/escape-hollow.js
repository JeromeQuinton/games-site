// Hollow's great escape: he brings the night round the island with him, lies down about the village like a cat about a fireplace, and puts his nose where you can reach it.
// One touch and the light runs all through his coat. Every place and face is worked out from the second it is, so it can be cut short at any moment. Units are measured from the finish line.
(function (root) {
const A = root.Art, { leaf, disc, halo, folk, CREAM, INK, LIGHT } = A, TAU = Math.PI * 2, COAT = '#4a69d2', LITE = '#7fa8f6', DARK = '#26357c', PALE = '#dfe8ff', BONE = '#f7e4b4', GLOW = '#fff3a8', NIGHT = '#0a1038';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = u => (u = clamp(u), u * u * (3 - 2 * u)), mix = (a, b, u) => a + (b - a) * u, frac = v => v - Math.floor(v), h = (i, k) => frac(Math.sin(i * 12.99 + k * 78.23) * 43758.55);
// Keys: place, value, place, value... with a soft step between each two.
const at = (t, ...k) => { if (t <= k[0]) return k[1]; for (let i = 2; i < k.length; i += 2) if (t < k[i]) return mix(k[i - 1], k[i + 1], ease((t - k[i - 2]) / (k[i] - k[i - 2]))); return k[k.length - 1]; };
const hump = (t, a, b) => t <= a || t >= b ? 0 : Math.sin((t - a) / (b - a) * Math.PI);

// ---- the acting: everything below is drawn from these numbers.
// night: how far it has come. slide: how far along behind the island his back still is. hx, hy, tilt: his head from where it lies. wave: how far the light has run, 0 to 1. yawn, near, far: mouth and the lid of each eye.
const TOUCH = 2.4;
function clean(t, E) {
  const c = E.calm, step = c ? 0 : hump(t, .1, .55) + hump(t, .6, 1.05), y = hump(t, 3.55, 4.5);
  return { t, soft: c, night: ease(t / 1.7), slide: (c ? 14 : 30) * (1 - ease((t + .25) / 1.6)), sink: at(t, 1.2, c ? -.8 : -1.8, 1.9, .35, 2.2, 0) - step * .5, hx: at(t, .45, -17, 1.35, -1.6, 1.5, -1.6, 2.1, 0) - y * 1.3, hy: at(t, .45, -2.4, 1.2, -2.8, 1.35, -2.8, 2.05, .12, 2.25, 0) - y * 1.7 - step * .25, tilt: at(t, .45, -.1, 1.2, .1, 1.7, .16, 2.1, 0) - ease(y) * .34,
    turn: at(t, 1, 1, 1.22, -1), reach: at(t, 2.1, 0, 2.38, 1, 3.25, 1, 3.5, 0), wave: clamp((t - TOUCH) / 1.15), touch: t - TOUCH, lit: ease((t - TOUCH) / 1.1), yawn: ease(y * 1.25), shut: t > 3.72 && t < 4.4, near: at(t, 1.5, 0, 2, .16, 2.35, .1, 2.5, 0, 3.4, 0, 3.6, .45, 4.4, .5, 4.62, 1), far: at(t, 1.5, 0, 2, .16, 2.35, .1, 2.5, 0, 3.4, 0, 3.6, .45, 4.4, .4, 4.55, .45, 4.74, 1, 4.98, 1, 5.08, .42, 5.36, .42, 5.5, 1), wide: at(t, 2.4, 0, 2.52, 1, 3.1, .8, 3.4, 0), ears: at(t, 1.3, .2, 1.9, 1, 3.4, 1, 3.7, -.7, 4.3, -.6, 4.8, -.25), smile: at(t, 2.45, .1, 2.8, .9, 3.5, .5, 4.4, .5, 4.8, 1), tail: ease((t - 4.35) / .95), sleep: ease((t - 4.6) / .5), grin: 0, push: 0 };
}
function bumped(t, E) {
  const c = E.calm, n = c ? 0 : 1, B = 1.3, k = hump(t, B - .16, B + .34);
  return { t, soft: c, night: ease(t / 1.3) * .75, slide: (c ? 12 : 24) * (1 - ease((t + .3) / 1.25)), sink: at(t, .7, -1.2, 1.2, 0), hx: at(t, .15, -17, .85, -1.3, 1, -1.5, B - .16, -1.7) + (t > B - .16 ? 1.7 : 0) * ease((t - B + .16) / .16) + k * .5 - ease((t - B - .3) / .4) * .9, hy: at(t, .15, -3, .7, -1.6, 1.1, 0) - k * .5, tilt: at(t, .15, 0, .7, .14, 1.1, .05) - k * .1 + (t > 1.9 ? Math.sin((t - 1.9) * 3) * .03 : 0),
    turn: at(t, .75, 1, .95, -1), reach: at(t, 2, 0, 2.25, 0), wave: clamp((t - B) / 1) * .55, touch: t - B, lit: ease((t - B) / .5) * .55 * (1 - ease((t - 2.2) / .9) * .5), yawn: 0, shut: false, near: at(t, B - .1, 0, B, .7, B + .3, .3, 2.1, .12), far: at(t, B - .1, 0, B, .7, B + .3, .3, 2.1, .12), wide: 0, ears: at(t, .5, .2, 1, 1, B, .2, 1.8, .9), smile: at(t, B, .3, B + .4, 1), tail: 0, sleep: 0, grin: at(t, B + .1, 0, B + .5, 1), push: k * n };
}
const act = E => (E.clean ? clean : bumped)(E.t, E);

// ---- small drawings, painted once and used again
const kept = {}, sprite = (key, w, hh, k, f) => { if (kept[key]) return kept[key]; const c = A.canvas(w * k, hh * k), g = c.getContext('2d'); g.scale(k, k); g.lineCap = g.lineJoin = 'round'; f(g); return kept[key] = c; };
// His antler, as in the chase: a long beam, tines standing on it, a lantern at every tip.
const BEAM = [[0, 0], [-2.4, -3.4], [-.8, -6], [4, -7.4]], TINES = [[.22, 3, -3.4], [.5, 6.4, -4.6], [.36, -6.4, -4.8], [.72, -3, -8.2]], TIPS = [BEAM[3]].concat(TINES.map(q => [q[1], q[2]]));
const horn = near => sprite('horn' + near, 16, 12, 26, g => { g.translate(8, 10.5); const on = u => { const v = 1 - u; return [0, 1].map(n => v * v * v * BEAM[0][n] + 3 * v * v * u * BEAM[1][n] + 3 * v * u * u * BEAM[2][n] + u * u * u * BEAM[3][n]); };
  for (const [o, c] of [[.75, INK], [0, near ? BONE : '#b9a778']]) { g.strokeStyle = c; g.lineWidth = 1.15 + o; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(...BEAM[1], ...BEAM[2], ...BEAM[3]); g.stroke(); g.lineWidth = .8 + o; for (const [u, tx, ty] of TINES) { const p = on(u); g.beginPath(); g.moveTo(...p); g.quadraticCurveTo(tx * .8 + p[0] * .2, p[1] + .1, tx, ty); g.stroke(); } }
  for (const [a, b] of TIPS) { g.fillStyle = INK; g.beginPath(); g.roundRect(a - 1, b + .05, 2, 2.6, .6); g.fill(); g.fillStyle = near ? '#ffd45a' : '#eab54a'; g.beginPath(); g.roundRect(a - .7, b + .5, 1.4, 1.8, .4); g.fill(); disc(g, a, b + 1.45, .42, '#ffffff'); g.fillStyle = BONE; g.fillRect(a - .85, b + .1, 1.7, .4); } });
// A star with four long points, added to the path being drawn, so all of one colour are filled together.
const star = (g, x, y, r) => { const q = r * .3; g.moveTo(x, y - r); g.lineTo(x + q, y - q); g.lineTo(x + r, y); g.lineTo(x + q, y + q); g.lineTo(x, y + r); g.lineTo(x - q, y + q); g.lineTo(x - r, y); g.lineTo(x - q, y - q); g.closePath(); };
const dot = (g, x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); };

// ---- night. It comes from the side he comes from, as a soft edge, never all at once.
function night(g, E, P, G) {
  const w = E.R - E.L, n = P.night; if (!n) return; const edge = mix(E.R + 4, E.L - w * .9, n), f = g.createLinearGradient(edge, 0, edge + w * .85, 0), deep = E.clean ? 'e8' : 'c4'; f.addColorStop(0, NIGHT + '00'); f.addColorStop(1, NIGHT + deep); g.fillStyle = f; g.fillRect(E.L, E.T, w, E.B - E.T);
  // Stars come out as it passes, in three slow twinkles.
  const N = E.lite ? 12 : 42; for (let c = 0; c < 3; c++) { g.globalAlpha = (.72 + .2 * Math.sin(E.time * 1.3 + c * 2.1)) * (.8 + P.lit * .2); g.fillStyle = c ? '#ffffff' : GLOW; g.beginPath(); for (let i = c; i < N; i += 3) { const x = mix(E.L, E.R, h(i, 1)), y = mix(E.T, G(20) - 1, Math.pow(h(i, 2), 1.3)), u = clamp((x - edge) / w * 1.6 - .5); if (u) (i % 6 < 2 ? star : dot)(g, x, y, (i % 6 < 2 ? .42 + P.lit * .22 : .1 + h(i, 3) * .1) * u); } g.fill(); } g.globalAlpha = 1;
  isles(g, E, P, G, edge);
}
// Small islands a long way off. Their windows answer him, the nearest first.
function isles(g, E, P, G, edge) {
  const y0 = G(20); [[29.5, 1.5, 1], [37, -2.6, .8], [42, 2.6, 1.15], [-15.5, -7.4, .62]].forEach(([x, dy, s], i) => { if (E.lite && i > 1 || x - 5 > E.R || x + 5 < E.L) return; const u = clamp((x - edge) / 18 - .6) * P.night, y = y0 + dy; if (!u) return; g.globalAlpha = u * .9; g.fillStyle = '#27336f'; g.beginPath(); g.moveTo(x - 4 * s, y); g.quadraticCurveTo(x, y - .7 * s, x + 4 * s, y); g.quadraticCurveTo(x + 1.6 * s, y + 1.4 * s, x + .3 * s, y + 4 * s); g.quadraticCurveTo(x - 1.4 * s, y + 1.6 * s, x - 4 * s, y); for (const [a, b, k] of [[-2.2, 2.4, .7], [-.2, 3.6, .8], [1.9, 2, .65]]) { g.rect(x + (a - k) * s, y - b * s, k * 2 * s, b * s); g.moveTo(x + (a - k * 1.35) * s, y - b * s); g.lineTo(x + a * s, y - (b + 1.7) * s); g.lineTo(x + (a + k * 1.35) * s, y - b * s); } g.fill();
    const on = ease((P.lit * 1.5 - .45 - i * .13) * 2.4); for (const [a, b] of [[-2.2, 1.6], [-.2, 2.9], [-.2, 1.5], [1.9, 1.3]]) { if (on && E.clean && (b > 2.5 || !E.lite && b === 1.3)) halo(g, x + a * s, y - (b - .3) * s, 2.3 * s, LIGHT, on * .75); disc(g, x + a * s, y - b * s, .3 * s, on > .4 && E.clean ? GLOW : '#4a5aa6'); } g.globalAlpha = 1; });
}

// ---- his back: a long blue hill behind the village, shoulder at the left and haunch at the right.
const crest = (P, E, x) => at(x - P.slide, -17, 10, 0, -8.7, 11, -7.7, 24, -11.2, 48, 24) + P.sink - (Math.sin(E.time * (P.sleep > .5 ? 1.9 : 1.5)) * (.16 + P.sleep * .3)) * ease((x - P.slide + 17) / 10);
// Where the light has got to: 0 at his nose, .3 at his shoulder, 1 at the end of his tail.
const lit = (P, s) => clamp((P.wave * 1.22 - s) / .1), flare = (P, s) => { const u = (P.wave * 1.22 - s) / .34; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };
function back(g, E, P, G) {
  const y0 = G(10), x0 = Math.max(E.L - 1, P.slide - 17), x1 = Math.min(E.R + 1, P.slide + 47), n = E.lite ? 40 : 66; if (x1 <= x0) return; const Y = x => y0 + crest(P, E, x), coat = A.mix(COAT, '#2c43a4', P.night * .8);
  if (P.lit && E.clean) halo(g, 14 + P.slide, y0 - 5, 27, LITE, P.lit * .55);
  const hill = d => { g.beginPath(); g.moveTo(x0, E.B + 1); for (let i = 0; i <= n; i++) { const x = mix(x0, x1, i / n); g.lineTo(x, Y(x) + d); } g.lineTo(x1, E.B + 1); g.closePath(); };
  g.fillStyle = INK; hill(-.5); g.fill(); g.fillStyle = coat; hill(0); g.fill(); g.fillStyle = DARK; hill(9); g.fill();
  g.strokeStyle = A.mix(LITE, '#ffffff', P.lit * .3); g.lineWidth = .8; g.beginPath(); for (let i = 0; i <= n; i++) { const x = mix(x0, x1, i / n); i ? g.lineTo(x, Y(x) + .45) : g.moveTo(x, Y(x) + .45); } g.stroke();
  // The soft shape of a thigh, so the hill is somebody lying down.
  g.strokeStyle = LITE; g.globalAlpha = .55; g.lineWidth = .5; g.beginPath(); { const x = 21 + P.slide; g.moveTo(x - 3.4, y0 - 1.2 + P.sink); g.quadraticCurveTo(x - 4.4, Y(x) + 4.6, x + 1.4, Y(x) + 3.2); } g.stroke(); g.globalAlpha = 1;
  // Stars in his coat. Asleep they are pale freckles; when the light comes by each one opens, a little too bright, and stays.
  const N = E.lite ? 22 : 78, S = i => { const v = (i + h(i, 41)) / N, x = (v < .1 ? mix(-9, -4, v / .1) : mix(14, 41, (v - .1) / .9)) + P.slide, d = 1.4 + frac(i * .618 + h(i, 42) * .45) * (x - P.slide > 13 ? 17.5 : 7); return [x, Y(x) + d, .22 + (x - P.slide + 9) / 48 * .66]; };
  g.fillStyle = LITE; g.globalAlpha = .7; g.beginPath(); for (let i = 0; i < N; i++) { const [x, y, s] = S(i); if (lit(P, s) < 1 && x > x0 && x < x1) dot(g, x, y, .2 + i % 3 * .08); } g.fill(); g.globalAlpha = 1;
  if (!P.wave) return; for (let i = 0; i < N; i += E.lite ? 11 : 7) { const [x, y, s] = S(i), k = lit(P, s); if (k && y < E.B && x > E.L && x < E.R) halo(g, x, y, 1.8 + flare(P, s) * (P.soft ? .5 : 1.4), i % 8 ? LITE : LIGHT, k * .8); }
  // A pale river of light down his flank.
  if (E.clean && !E.lite) for (const [x, d, r, s] of [[23, 5, 6, .6], [28, 7, 7, .7], [32, 11, 7, .78]]) halo(g, x + P.slide, Y(x + P.slide) + d, r, LITE, lit(P, s) * .5);
  for (const c of [0, 1]) { g.fillStyle = c ? '#ffffff' : GLOW; g.beginPath(); for (let i = c; i < N; i += 2) { const [x, y, s] = S(i), k = lit(P, s); if (!k || x < E.L || x > E.R || y > E.B) continue; const r = (.24 + Math.pow(h(i, 43), 2) * .8) * k * (1 + flare(P, s) * (P.soft ? .2 : .5) + Math.sin(E.time * 2.2 + i * 1.7) * .16); i % 3 ? star(g, x, y, r * 1.5) : dot(g, x, y, Math.min(.3, r * .5)); } g.fill(); }
  // The glow itself, going along inside him.
  const gx = mix(-8, 40, clamp((P.wave * 1.22 - .2) / .7)), q = hump(P.wave, .14, .98); if (q && E.clean) halo(g, gx, Y(gx) + 4, 9, GLOW, q * .5);
}

// ---- the head, neck and one long foreleg, in front of the road at the left. Its own units: 0, 0 is under his cheek, on the ground; his nose is at 4.7, -3.
const K = .88, NX = 1.05;
function front(g, E, P, G) {
  const T = E.time, y0 = G(-4), hx = NX - 4.7 * K + P.hx, hy = y0 + P.hy + .55, br = Math.sin(T * (P.sleep > .5 ? 1.9 : 1.5)) * (.1 + P.sleep * .16), coat = A.mix(COAT, '#2f48ac', P.night * .6);
  // Neck and chest come round the end of the road and down in front of it, with the pale ruff spilling over.
  const nx = hx - 9.4 * K, neck = o => { g.beginPath(); g.moveTo(nx + 5 + o, hy - 5.4 - o); g.bezierCurveTo(nx + 1, hy - 8.4 - o + br, nx - 5, y0 - 8.2 - o + br, nx - 13, y0 - 3); g.lineTo(nx - 13, E.B + 1); g.lineTo(nx + 1.6 + o, E.B + 1); g.bezierCurveTo(nx + 5.4 + o, y0 + 8, nx + 8 + o, y0 + 4, nx + 8 + o, hy + .4); g.closePath(); };
  // The foreleg lies along the front of the island, under your feet.
  if (E.clean || P.t > .4) { const u = ease((P.t - (E.clean ? 1 : .5)) / .9), lx = nx + 3 - (1 - u) * 12, ly = y0 + 5.6 + (1 - u) * 5; for (const [o, c] of [[.45, INK], [0, CREAM]]) { g.fillStyle = c; g.beginPath(); g.moveTo(lx + 11 - o, ly - 1.1 - o); g.lineTo(lx + 13.2, ly - 1.3 - o); g.quadraticCurveTo(lx + 15.9 + o, ly - .4 - o, lx + 16 + o, ly + 1.7 + o); g.lineTo(lx + 11.6 - o, ly + 1.9 + o); g.closePath(); g.fill(); } g.strokeStyle = INK; g.lineWidth = .3; g.beginPath(); g.moveTo(lx + 16, ly + .9); g.lineTo(lx + 13.6, ly + .5); g.stroke();
    for (const [o, c] of [[.45, INK], [0, coat]]) { g.fillStyle = c; g.beginPath(); g.moveTo(lx - 3, ly - 2.8 - o); g.bezierCurveTo(lx + 2, ly - 3.2 - o, lx + 4.4, ly - 2.4 - o, lx + 6.6, ly - 2 - o); g.bezierCurveTo(lx + 8.6, ly - 1.7 - o, lx + 10, ly - 1.4 - o, lx + 12.4 + o, ly - 1.5 - o); g.quadraticCurveTo(lx + 11.7 + o, ly + .4, lx + 12.2 + o, ly + 2.1 + o); g.bezierCurveTo(lx + 9.4, ly + 1.3 + o, lx + 8, ly + 2.4 + o, lx + 6.2, ly + 2.4 + o); g.bezierCurveTo(lx + 3, ly + 2.6 + o, lx + 1, ly + 4 + o, lx - 3, ly + 4 + o); g.closePath(); g.fill(); }
    g.strokeStyle = LITE; g.lineWidth = .5; g.beginPath(); g.moveTo(lx + 1, ly - 2.4); g.quadraticCurveTo(lx + 6, ly - 1.6, lx + 11, ly - .9); g.stroke(); halo(g, lx + 6.2, ly, 3, GLOW, .35 + lit(P, .3) * .6); disc(g, lx + 6.2, ly, .62, GLOW); }
  g.fillStyle = INK; neck(.45); g.fill(); g.fillStyle = coat; neck(0); g.fill();
  g.beginPath(); g.moveTo(nx + 7.2, hy - 1.4); for (let i = 0; i < 6; i++) { const u = i / 5, ex = nx + 8.2 - u * u * 7.4, ey = y0 + 1.6 + i * 1.5, sw = Math.sin(T * 1.8 + i) * .22; g.quadraticCurveTo(ex + .9, ey - 1.2, ex - .2 + sw, ey + .9); g.lineTo(ex - 1.5, ey - .1); } g.quadraticCurveTo(nx - 4, y0 + 9.4, nx - 5.4, y0 + 6.6); for (let i = 0; i < 3; i++) { const ex = nx - 5.6 + i * .7, ey = y0 + 6 - i * 2.6; g.lineTo(ex - .8, ey - .6); g.quadraticCurveTo(ex + .6, ey - 1.6, ex + .9, ey - 2.6); } g.quadraticCurveTo(nx, hy - 2.6, nx + 7.2, hy - 1.4); g.closePath(); g.strokeStyle = INK; g.lineWidth = .85; g.stroke(); g.fillStyle = PALE; g.fill();
  g.strokeStyle = '#a9bdf0'; g.lineWidth = .3; g.beginPath(); for (let i = 0; i < 4; i++) { g.moveTo(nx - 1.8 + i * 2, y0 + 3 - i * .2); g.quadraticCurveTo(nx - 1 + i * 1.9, y0 + 5, nx - 2 + i * 1.5, y0 + 6.6 - i * .3); } g.stroke();
  { const s = [[-1, -5.2], [-4.2, -4.4], [-3, -1.6], [-7.4, -2.2], [-6.6, 1.4], [-10, 1], [.8, -3.4]]; g.fillStyle = P.wave ? GLOW : LITE; s.forEach(([a, b], i) => { const k = lit(P, .16 + i * .014); if (k && !(i % (E.lite ? 6 : 3))) halo(g, nx + a, y0 + b, 2.6, LIGHT, k * .7); }); g.beginPath(); s.forEach(([a, b], i) => { const k = lit(P, .16 + i * .014); k ? star(g, nx + a, y0 + b + br, .4 + k * (.4 + i % 3 * .14)) : dot(g, nx + a, y0 + b + br, .24); }); g.fill(); }
  g.save(); g.translate(hx, hy); g.scale(K, K); g.rotate(P.tilt); face(g, E, P, T, coat, br); g.restore();
}
function face(g, E, P, T, coat, br) {
  const y = P.yawn, bright = .2 + lit(P, .12) * .36 + flare(P, .12) * (P.soft ? 0 : .15), glow = (x, yy, s, r, f) => { for (let i = 0; i < 5; i++) { if (i % (E.lite ? 4 : 2)) continue; const c = Math.cos(r), n = Math.sin(r), a = TIPS[i][0] * f * s, b = (TIPS[i][1] + 1.45) * s; halo(g, x + a * c - b * n, yy + a * n + b * c, (2.5 + bright * 2) * (1 + Math.sin(T * 2 + i * 2) * .06), LIGHT, bright); } }, set = (near, x, yy, s, r, f) => { g.save(); g.translate(x, yy); g.rotate(r); g.scale(s * f, s); g.drawImage(horn(near), -8, -10.5, 16, 12); g.restore(); glow(x, yy, s, r, f); };
  // Ears: long, and they tell you everything.
  const ear = (x, yy, a, s, f) => { for (const [q, w, c] of [[7, 2.1, INK], [6.3, 1.6, coat], [4.9, .85, '#ffb3cf']]) leaf(g, x, yy, q * s, w * s, a, c); if (lit(P, .13)) { g.fillStyle = GLOW; g.beginPath(); for (const d of [2.6, 4.4]) star(g, x + Math.cos(a) * (d + 1) * s, yy + Math.sin(a) * (d + 1) * s, .42 * lit(P, .1 + d * .012)); g.fill(); } }, e = P.ears, tw = P.soft ? 0 : hump(P.t % 2.7, .1, .34) * .16;
  set(0, -1.8, -9.1, .6, .34, 1); ear(.2, -8.3, -.12 - e * .6 + br * .3, .82, 1);
  // Lower jaw first: a slow, enormous yawn. The rest of the time it is only the line of his mouth.
  if (y > .02) { const j = y * 1.16, c = Math.cos(j), n = Math.sin(j), M = (a, b) => [-4.6 + a * c - b * n, -1.7 + a * n + b * c]; g.save(); g.translate(-4.6, -1.7); g.rotate(j); for (const [o, k] of [[.45, INK], [0, coat]]) { g.fillStyle = k; g.beginPath(); g.moveTo(-3, -1.6); g.lineTo(6.6 + o, -.5 - o); g.bezierCurveTo(9 + o, -.4 - o, 8.8 + o, 2.2 + o, 6.6, 2.3 + o); g.quadraticCurveTo(1.6, 3.5 + o, -3.4 - o, 1.6 + o); g.closePath(); g.fill(); } g.restore();
    g.fillStyle = INK; g.beginPath(); g.moveTo(-5.4, -2.4); g.lineTo(4.4, -2); g.quadraticCurveTo(2.6, 1, ...M(7.4, .3)); g.quadraticCurveTo(...M(3.4, 1.4), ...M(-1, 1)); g.closePath(); g.fill(); g.strokeStyle = '#ff7a8f'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(...M(3, .2)); g.bezierCurveTo(...M(4.6, -.9), ...M(6.4, -.1), ...M(7.4, -1.2 - y)); g.stroke(); }
  const skull = o => { g.beginPath(); g.moveTo(-11.2 - o, -3); g.bezierCurveTo(-11.6 - o, -7.6, -8.6, -10.2 - o, -5, -10 - o); g.bezierCurveTo(-2, -10.4 - o, .9 + o, -9.4 - o, 1.7 + o, -6.6); g.quadraticCurveTo(2.2 + o, -5.2 - o, 3.6, -4.7 - o); g.bezierCurveTo(5.6 + o, -4.3 - o, 5.6 + o, -1.6, 4 + o, -.9 + o); g.quadraticCurveTo(1, .2 + o, -3, .1 + o); g.quadraticCurveTo(-6, 1 + o, -8.2, .2 + o); g.lineTo(-8.9 - o, 1.3 + o); g.lineTo(-9.8, -.4 + o); g.lineTo(-11 - o, .2 + o); g.closePath(); };
  g.fillStyle = INK; skull(.45); g.fill(); g.fillStyle = coat; skull(0); g.fill(); g.save(); g.clip();
  g.fillStyle = PALE; g.beginPath(); g.ellipse(2.6, -1.9, 4.6, 2.7, .1, 0, TAU); g.moveTo(-6, 1.6); g.ellipse(-8, 1.4, 4, 2, 0, 0, TAU); g.fill();
  g.strokeStyle = LITE; g.lineWidth = .9; g.beginPath(); g.moveTo(-10.6, -6); g.bezierCurveTo(-9.6, -9.2, -7, -10, -5, -9.9); g.stroke(); g.fillStyle = '#ff9ccb'; g.globalAlpha = .55 + P.lit * .3; g.beginPath(); g.ellipse(-7.2, -1.9, 1.5, .85, 0, 0, TAU); g.fill(); g.globalAlpha = 1; g.restore();
  // Stars across his brow, the first to wake.
  { const S = [[-3.2, -8.4, .5, .04], [-5.2, -8.9, .34, .06], [-1.4, -8.2, .3, .05], [-9.6, -5.6, .4, .1], [-9.4, -3.2, .3, .11], [-3.1, -6.6, .3, .03]]; g.fillStyle = P.wave ? '#ffffff' : LITE; g.beginPath(); for (const [a, b, r, s] of S) { const k = lit(P, s); k ? star(g, a, b, r * (1 + k * .7 + flare(P, s) * (P.soft ? .3 : 1))) : dot(g, a, b, r * .5); } g.fill(); if (P.wave) for (const [a, b, , s] of S.slice(0, E.lite ? 1 : 3)) halo(g, a, b, 2.2, LIGHT, lit(P, s) * .6); }
  eye(g, P, -6, -5.1, 2, P.near, -1); eye(g, P, -.3, -5.9, 1.5, P.far, 1);
  // Nose and mouth.
  const n = P.soft ? 0 : hump(P.t, 2.12, 2.26) * .12 + P.push * .2; g.save(); g.translate(4.5, -3.7); g.scale(1 + n, 1 - n); g.fillStyle = INK; g.beginPath(); g.ellipse(0, 0, 1.35, 1, .25, 0, TAU); g.fill(); disc(g, .35, -.4, .32, '#ffffff'); g.restore(); g.strokeStyle = INK; g.lineWidth = .36;
  if (y <= .02) { const s = P.smile; if (P.grin > .1) { const k = P.grin; g.fillStyle = INK; g.beginPath(); g.moveTo(3.6, -2); g.quadraticCurveTo(0, -.9, -3.2, -2.4 - s * .3); g.quadraticCurveTo(-1, -1.2 + k * 1.3, 1.4, -1 + k * .9); g.quadraticCurveTo(3.4, -1, 3.6, -2); g.fill(); g.stroke(); g.fillStyle = '#ff7a8f'; g.beginPath(); g.ellipse(.9, -1 + k * .32, 1.2, .36, 0, 0, TAU); g.fill(); } else { g.beginPath(); g.moveTo(4.4, -2.8); g.quadraticCurveTo(4.2, -1.9, 3.2, -1.8); g.bezierCurveTo(1.4, -1.2, -1, -1.2 + s * .3, -2.6, -1.8 - s * .9); g.stroke(); } g.beginPath(); g.moveTo(-3.1, -1.6 - s); g.quadraticCurveTo(-2.5, -2.4 - s * .5, -2, -1.9 - s * .8); g.stroke(); }
  set(1, -7.2, -9.1, .68, -.2, 1); ear(-9.4, -8, -Math.PI + .35 + e * .55 - tw - br * .3, .95, 1);
}
function eye(g, P, x, y, r, l, s) {
  g.save(); g.translate(x, y); g.strokeStyle = INK; const ey = P.shut ? 1 : clamp(l);
  if (ey > .8) { g.lineWidth = .5; g.beginPath(); if (P.shut) { g.moveTo(-r, .35); g.quadraticCurveTo(0, -r * .85, r, .35); } else { g.moveTo(-r, -.1); g.quadraticCurveTo(0, r * .85, r, -.1); } g.stroke(); if (!P.shut) { g.lineWidth = .32; g.beginPath(); for (const a of s < 0 ? [-.9, -.45, 0] : [.9, .5]) { g.moveTo(a * r, .45 * r * (1 - a * a)); g.lineTo(a * r * 1.25, .45 * r * (1 - a * a) + .62); } g.stroke(); } }
  else { const R = r * (1 + P.wide * .1); halo(g, 0, 0, R * 2.1, GLOW, .45 + P.lit * .3); disc(g, 0, 0, R + .3, INK); disc(g, 0, 0, R, GLOW); const px = R * .24, py = R * (P.hy < -1 ? .3 : .1), pr = R * (.62 + P.wide * .12); disc(g, px, py, pr, INK); disc(g, px + pr * .36, py - pr * .4, pr * .32, '#ffffff'); if (P.lit > .2) { g.fillStyle = LIGHT; g.beginPath(); star(g, px - pr * .36, py + pr * .34, pr * .34 * P.lit); g.fill(); }
    if (ey > .02) { const yy = -R + ey * 2 * R, a = Math.asin(clamp(yy / R, -1, 1)), w = Math.cos(a) * (R + .15); g.fillStyle = '#3a55b8'; g.beginPath(); g.arc(0, 0, R + .06, Math.PI - a, TAU + a); g.closePath(); g.fill(); g.lineWidth = .4; g.beginPath(); g.moveTo(-w, yy); g.quadraticCurveTo(0, yy + .35, w, yy); g.stroke(); }
    if (s < 0) { g.lineWidth = .36; g.beginPath(); for (const a of [2.75, 3.15]) { g.moveTo(Math.cos(a) * R, -Math.sin(a) * R * .8 * (1 - ey * .6)); g.lineTo(Math.cos(a) * (R + 1), -Math.sin(a) * (R + 1) * .8 * (1 - ey * .6)); } g.stroke(); } }
  const b = -r * 1.42 - P.wide * .5 + ey * .35; g.lineWidth = .42; g.beginPath(); g.moveTo(-r * .7, b + (s < 0 ? .4 : -.2)); g.quadraticCurveTo(0, b - .6, r * .7, b + (s < 0 ? -.2 : .4)); g.stroke(); g.restore();
}

// ---- the tail, drawn round the front of the island like a blanket
function tail(g, E, P, G) {
  const u = P.tail; if (!u) return; const y0 = G(16), br = Math.sin(E.time * 1.9) * .2, ax = 47, tip = mix(46, 7.5, u), coat = A.mix(COAT, '#2f48ac', P.night * .6), N = 22, W = v => (1.7 + 2.3 * Math.pow(Math.sin(clamp(v * .97) * Math.PI), .8)) * (.55 + u * .45) * Math.sqrt(clamp((1 - v) * 4.5)), P0 = v => [mix(ax, tip, v), y0 + 12.2 - 5.4 * Math.sin(Math.min(1, v * 1.25) * Math.PI / 2) - Math.pow(v, 5) * 2.4 * u + Math.sin(v * 5 - (1 - u) * 6) * .6 * (1.4 - u) + br * v];
  const shape = (a, o) => { g.beginPath(); for (let i = 0; i <= N; i++) { const v = mix(a, 1, i / N), [x, y] = P0(v), w = (W(v) * (1 + (i % 2) * .07)) + o; i ? g.lineTo(x - o * v, y - w) : g.moveTo(x, y - w); } for (let i = N; i >= 0; i--) { const v = mix(a, 1, i / N), [x, y] = P0(v), w = W(v) + o; g.lineTo(x - o * v, y + w); } g.closePath(); };
  g.fillStyle = INK; shape(0, .42); g.fill(); g.fillStyle = coat; shape(0, 0); g.fill(); { const [x, y] = P0(.72), w = W(.72); g.fillStyle = CREAM; g.beginPath(); for (let i = 0; i <= 7; i++) { const v = mix(.72, 1, i / 7), [a, b] = P0(v); g[i ? 'lineTo' : 'moveTo'](a, b - (i === 7 ? 0 : W(v))); } for (let i = 6; i >= 0; i--) { const v = mix(.72, 1, i / 7), [a, b] = P0(v); g.lineTo(a, b + W(v)); } for (const [d, q] of [[-1.8, .55], [.7, .3], [-1.4, .05], [.9, -.25], [-1.7, -.55]]) g.lineTo(x + d, y + w * q); g.closePath(); g.fill(); }
  g.fillStyle = GLOW; g.beginPath(); for (let i = 0; i < (E.lite ? 9 : 16); i++) { const v = .1 + i * .037, [x, y] = P0(v); star(g, x, y + (frac(i * .618) - .5) * W(v) * 1.5, ease(u * 1.8 - .4) * (.24 + h(i, 52) * .44) + Math.sin(E.time * 2 + i) * .06); } g.fill(); for (let i = 1; i < (E.lite ? 0 : 16); i += 5) { const v = .1 + i * .037, [x, y] = P0(v); halo(g, x, y + (frac(i * .618) - .5) * W(v) * 1.5, 1.8, LITE, .9 * ease(u * 1.8 - .4)); }
}

// ---- the village and you
// Windows, wreath and lamps answer his light. It only ever adds warmth, so the village stays easy to read.
function warm(g, E, P, G) { const k = P.lit * (E.clean ? 1 : .5); if (!k) return; [[9.7, -1.4, 3.4], [16, -3.9, 4.4], [7.6, -4.6, 2], [11.8, -4.6, 2], [21.6, -2.6, 2.6], [-1, -4, 3], [4.8, -4.4, 2.6]].forEach(([x, y, r], i) => { if (E.lite && i > 1) return; const on = ease((k * 1.7 - i * .1) * 1.4) * (1 + Math.sin(E.time * 1.6 + i) * .08); if (on) halo(g, x, G(x) + y, r, '#ffb84a', on * .42); }); }
// Three neighbours at the end of the road, who catch the yawn one after another and nod off in a heap.
function sleepy(g, E, P, G) {
  if (!E.clean) return; [[21.2, 1, 3.95, .22], [22.7, 3, 4.12, .3], [24.1, 2, 4.3, -.34]].forEach(([x, k, a, lean], i) => { if (E.lite && i) return; const y = hump(P.t, a, a + .75), nod = ease((P.t - a - .75) / .5), T = E.time; g.save(); g.translate(x, G(x) + .1); g.rotate(lean * nod - y * .12); g.scale(1 - y * .06, 1 + y * .12 - nod * .06 + nod * Math.sin(T * 1.9 + i) * .025); folk(g, 0, 0, k, P.soft ? 0 : T + i, P.t < 2 || P.t > TOUCH + .5 && P.t < 3.6 ? 1 : 0); if (y > .05) { g.fillStyle = INK; g.beginPath(); g.ellipse(0, -.42, .16 + y * .06, .26 * y, 0, 0, TAU); g.fill(); } if (y > .4 || nod > .3) { const c = ['#ff8a4a', '#4fc77a', '#c77dff', '#4ab8ff'][k]; disc(g, -.17, -.86, .15, c); disc(g, .2, -.86, .15, c); g.strokeStyle = INK; g.lineWidth = .08; g.beginPath(); g.moveTo(-.29, -.88); g.quadraticCurveTo(-.17, -.78, -.05, -.88); g.moveTo(.08, -.88); g.quadraticCurveTo(.2, -.78, .32, -.88); g.stroke(); } g.restore(); });
}
// Your hand on his nose, and what comes of it.
const nose = P => [NX + P.hx - .1, P.hy + .55 - 3.05 * K];
function hand(g, E, P, G) {
  const y = G(3.2), u = P.reach; if (u > 0) { const side = root.Escape.turn ? -1 : 1, [nx, ny] = nose(P), a = [3.2 + side * .12, y - 1.75], b = [mix(2.9, nx + .55, u), mix(y - 1, G(-4) + ny - .05, u)], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + .16 * (1 - u)]; for (const [c, w] of [[CREAM, .54], [E.coat[1], .26]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...m, ...b); g.stroke(); } disc(g, b[0], b[1], .36, CREAM); disc(g, b[0], b[1], .24, '#ffd7a8'); }
  const q = P.touch; if (q <= 0 || q > 1.6) return; const [nx, ny] = nose(P), x = nx + .4, yy = G(-4) + ny, k = ease(q / .2) * (1 - ease((q - .3) / 1.2)); halo(g, x, yy, 2 + ease(q / .5) * (E.clean ? 4.5 : 2.4), GLOW, k * .85); if (P.soft) return;
  g.fillStyle = '#ffffff'; g.beginPath(); const n = E.clean ? 11 : 7; for (let i = 0; i < n; i++) { const a = -Math.PI * (.08 + .84 * i / (n - 1)), d = (1 - Math.exp(-q * 2.6)) * (2.6 + h(i, 61) * 2.6) * (E.clean ? 1 : .8); star(g, x + Math.cos(a) * d, yy + Math.sin(a) * d - q * .5, (.3 + h(i, 62) * .34) * (1 - ease((q - .5) / 1.1)) * ease(q / .12)); } g.fill();
}
// Where a cartoon would have Zs: small stars, drifting up from him while he sleeps.
function dream(g, E, P, G) {
  const s = P.t - 4.75; if (!E.clean || s <= 0) return; const y0 = G(0); for (const c of [0, 1]) { g.fillStyle = c ? '#ffffff' : GLOW; g.beginPath(); for (let i = c; i < (E.lite ? 6 : 12); i += 2) { const u = (s - i * .1) / 2; if (u <= 0 || u >= 1) continue; const side = i % 3 !== 2, x = side ? Math.min(31, E.R - 7) + i % 4 * 1.1 + u * 3 : -.5 + u * 2; star(g, x + Math.sin(u * 6 + i) * .8, y0 - (side ? 2.5 : 6.5) - u * (side ? 10 : 6), (.45 + u * .65) * Math.min(1, u * 5, (1 - u) * 3)); } g.fill(); }
}

root.Escape.add('hollow', {
  len: [3, 5.5], view: E => { if (E.t < 0) horn(kept.horn1 ? 0 : 1); return 6 * ease((E.t + .6) / .6); }, turn: E => act(E).turn,
  hop: E => E.clean ? 0 : act(E).push * .42,
  cues: E => E.clean ? [[0, 'escape-hollow-come', 0, 0], [TOUCH, 'escape-hollow-touch', 0, 24], [3.55, 'escape-hollow-yawn', 0, 0], [4.7, 'escape-hollow-sleep', 0, 0]] : [[0, 'escape-hollow-come', 0, 0], [1.3, 'escape-hollow-nudge', .06, 18]],
  draw(g, E, layer) {
    const P = act(E), G = E.G;
    if (layer === 'far') { night(g, E, P, G); back(g, E, P, G); }
    if (layer === 'mid') { warm(g, E, P, G); sleepy(g, E, P, G); tail(g, E, P, G); front(g, E, P, G); }
    if (layer === 'front') { hand(g, E, P, G); dream(g, E, P, G); }
  } });
})(typeof window === 'undefined' ? globalThis : window);
