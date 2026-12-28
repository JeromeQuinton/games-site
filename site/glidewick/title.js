// The start screen a new player sees: the courier leaping clear of the Hush at dusk. Painted live with the game's own art, no image files.
// Title.draw(g, W, H, dpr, time, calm) paints one frame on the game's own canvas, and only while #start is showing. If it ever fails it returns false and the old, plain start screen shows instead.
(function (root) {
const A = root.Art, D = document, { CREAM, INK, LIGHT, halo, disc, poly, leaf, mix, canvas } = A, HOT = '#ff5a4f', TAU = Math.PI * 2, { sin, cos, PI, min, max } = Math;
const css = D.createElement('style');
css.textContent = `#start.lit{padding:3cqh calc(3cqw + var(--sr)) 3cqh 40.5%;gap:clamp(6px,4cqh,22px)}
#start.lit b{font-size:min(9.7cqw,31cqh);line-height:1.12;color:transparent;text-shadow:none;white-space:nowrap}
#start.lit span{box-shadow:0 5px 0 #a82432,0 0 0 4px #1c1836,0 9px 0 4px #1c1836,0 0 46px 8px #ffb52e88}
#start.lit small{white-space:nowrap;margin-top:4px;padding:5px 14px 6px;border-radius:99px;background:#1c1836d9}
#start.lit span{font-size:clamp(24px,8cqh,46px)}
@container stage (max-aspect-ratio:2/1){#start.lit{display:grid;grid-template:auto 1fr auto/1fr 47cqw;justify-items:center;align-items:end;padding:4cqh calc(2.5cqw + var(--sr)) 6cqh 0}#start.lit b{grid-column:1/3;align-self:start;font-size:min(13cqw,26cqh);margin-left:8cqw}#start.lit span,#start.lit small{grid-column:2}}
@container stage (min-height:560px){#start.lit small{font-size:21px;padding:7px 20px 9px}}
@container stage (max-width:719px){#start.lit span{padding:13px 24px 15px}#start.lit small{font-size:14.5px;padding:4px 12px 5px}}`;
D.head.append(css);
let key = '', P = null, still = '', dead = false;
const at = (g, x, y, s, f) => { g.save(); g.translate(x, y); g.scale(s, s); f(g); g.restore(); };
const wave = (len, f) => ({ x0: 0, x1: len, main: 1, ys: Array.from({ length: len * 2 + 1 }, (_, i) => f(i / 2)) });
const curve = (p, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * p[k] + 3 * u * u * t * p[k + 2] + 3 * u * t * t * p[k + 4] + t * t * t * p[k + 6]); });
// Most scenery sheets are largely empty, so only the boxes that hold paint are drawn: [left, right, top, bottom] as parts of the whole. Measured from the art; if a drawing changes, measure again (test/title-cost.js, "used").
const FAR = [[[0, .3, .286, .54], [.3, .3167, .286, 1], [.3167, .6, .298, .549], [.6, .738, .41, .805], [.853, 1, .193, .482]],
  [[0, .1, .273, .638], [.1, .2083, .42, .497], [.2083, .35, .441, .865], [.35, .3667, .548, 1], [.3667, .438, .53, .814], [.553, .7833, .378, .847], [.7833, .947, .237, .742], [.97, 1, .283, .514]]];
const ISLE = [[[.165, .835, .272, .722]], [[.205, .795, .254, .683]], [[.175, .825, .134, .715]]], MOSS = [[.025, .47, .272, .543], [.47, .8, .21, .928], [.8, 1, .301, .543]];
// Draws those boxes of a picture that would fill w by h at x, y. Edges inside the picture are moved to whole pixels, so that neighbours meet without a seam. cx, cy: how much was already trimmed from the sheet's left and top.
function boxes(q, c, use, x, y, w, h, W, dpr, cw = c.width, ch = c.height, cx = 0, cy = 0) {
  const kx = cw / w, ky = ch / h, snap = v => Math.round(v * dpr) / dpr;
  for (const [a, b, t, d] of use) { const l = a > 0 ? snap(x + a * w) : x, r = b < 1 ? snap(x + b * w) : x + w; if (r <= 0 || l >= W) continue; const u = t > 0 ? snap(y + t * h) : y, v = d < 1 ? snap(y + d * h) : y + h; q.drawImage(c, (l - x) * kx - cx, (u - y) * ky - cy, (r - l) * kx, (v - u) * ky, l, u, r - l, v - u); }
}
// A piece of scenery kept on a sheet of its own. ox, oy: where its origin sits. Washed with the colour of the air, because farther things are paler. use: the boxes that hold paint; the sheet is trimmed to them.
function sheet(w, h, ox, oy, dpr, f, wash, a, use = [[0, 1, 0, 1]], solid) {
  const cw = max(1, Math.round(w * dpr)), ch = max(1, Math.round(h * dpr)), low = (k, n) => max(0, Math.floor(min(...use.map(b => b[k])) * n) - 2), high = (k, n) => min(n, Math.ceil(max(...use.map(b => b[k])) * n) + 2), cx = low(0, cw), cy = low(2, ch);
  const cut = canvas(high(1, cw) - cx, high(3, ch) - cy), trim = cut.width < cw || cut.height < ch, c = trim ? canvas(cw, ch) : cut, g = c.getContext('2d', { alpha: !solid || w * dpr !== cw || h * dpr !== ch }); g.scale(dpr, dpr); g.translate(ox, oy); f(g);
  if (wash) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = wash; g.fillRect(0, 0, c.width, c.height); }
  if (trim) { cut.getContext('2d').drawImage(c, -cx, -cy); c.width = 1; } // edges drawn on a trimmed sheet come out slightly different, so these are cut out afterwards
  const one = use.length < 2 && use[0][3] !== .505; return { put: (q, x, y, W, dpr) => one || !dpr ? q.drawImage(cut, x - ox + cx * w / cw, y - oy + cy * h / ch, cut.width * w / cw, cut.height * h / ch) : boxes(q, cut, use, x - ox, y - oy, w, h, W, dpr, cw, ch, cx, cy), w, h };
}
// A soft light that keeps its size, painted once at the screen's own sharpness and laid down on whole pixels. up, down: how much of it can ever be seen. Too large a one is not kept, but stretched from the small glow each time.
function light(r, col, a, dpr, up = r, down = r) {
  up = min(up, r); down = min(down, r); const n = Math.ceil(r * dpr), m = Math.ceil(up * dpr); if (2 * n * (m + down * dpr) > 1e6) return (q, x, y) => halo(q, x, y, r, col, a);
  const c = canvas(2 * n, m + Math.ceil(down * dpr)), g = c.getContext('2d'); g.scale(dpr, dpr); halo(g, n / dpr, m / dpr, r, col, a); return (q, x, y) => q.drawImage(c, (Math.round(x * dpr) - n) / dpr, (Math.round(y * dpr) - m) / dpr, c.width / dpr, c.height / dpr);
}
function island(q, s, len, f, extra, seed) { const C = { theme: 0, end: 100 + seed, items: [], pieces: [wave(len, f)] }; A.build(C); if (extra && extra.clear) C.pieces[0].spots = C.pieces[0].spots.filter(o => !extra.clear(o)); at(q, 0, 0, s, () => { A.ground(q, C, { x: -99, broke: {}, t: 0 }, -20, len + 20, 1.3); if (extra) extra.draw(q, f); }); }
const lamp = (g, x, y) => { g.strokeStyle = INK; g.lineWidth = .16; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 2.6); g.stroke(); halo(g, x, y - 2.8, 2.6, LIGHT, .9); disc(g, x, y - 2.8, .34, CREAM); };

// Everything that does not change from frame to frame, made once for each size of screen.
function make(W, H, dpr) {
  const wide = W / H > 2, k = H / 1440, sun = wide ? [W * .52, H * .56, H * .19] : [W * .66, H * .5, H * .16], r = A.rnd(4);
  const sky = sheet(W, H, 0, 0, dpr, g => {
    const q = g.createLinearGradient(0, 0, 0, H); [['#130d45', 0], ['#43248f', .24], ['#b23f9c', .48], ['#ff6f72', .68], ['#ffbd63', .9]].forEach(c => q.addColorStop(c[1], c[0])); g.fillStyle = q; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 130; i++) { g.globalAlpha = .25 + r() * .7; disc(g, r() * W, r() * H * .45, (.9 + r() * r() * 3.6) * max(k, .3), '#fff'); } g.globalAlpha = 1;
    const [x, y, R] = sun; halo(g, x, y, R * 5.5, '#ffd890', .55); halo(g, x, y, R * 2.5, '#fff0bd', .6);
    const l = H * 1.05, ray = g.createRadialGradient(x, y, R, x, y, l); ray.addColorStop(0, '#fff0bd40'); ray.addColorStop(1, '#fff0bd00');
    for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + .1; poly(g, [[x, y], [x + cos(a) * l, y + sin(a) * l], [x + cos(a + .11) * l, y + sin(a + .11) * l]], ray); }
    disc(g, x, y, R, '#fff0bd');
  }, '', 0, undefined, true);
  const isle = (s, len, seed, wash, a, use, extra) => sheet(s * (len + 8), s * 30, s * 4, s * 14, dpr, g => island(g, s, len, x => sin(x / 5 + seed) * .55, extra, seed), wash, a, use);
  const lit = { draw: (q, f) => lamp(q, 3, f(3)) };
  const mid = [isle(27 * k, 13, 5, '#a2559a', .45, ISLE[0], lit), isle(22 * k, 9, 9, '#a2559a', .5, ISLE[1]), isle(30 * k, 12, 14, '#a2559a', .4, ISLE[2], lit)];
  // The old whale-backed island with its village, pale against the sun.
  const ms = (wide ? 11 : 12) * k, moss = sheet(114 * ms, 62 * ms, 72 * ms, 24 * ms, dpr, q => { q.scale(ms, ms); const ys = x => -cos(x / 22) * 2, p = { x0: -34, x1: 34, main: 1, ys: Array.from({ length: 137 }, (_, i) => ys(i / 2 - 34)) }; A.mossback(q, p, A.th(0), .9); q.fillStyle = '#2f6f8f'; q.beginPath(); q.moveTo(-40, 1); q.quadraticCurveTo(0, -5, 32, 1); q.quadraticCurveTo(18, 13, -8, 11); q.quadraticCurveTo(-30, 8, -40, 1); q.fill(); q.fillStyle = '#5aa84a'; q.beginPath(); q.moveTo(-34, .2); q.quadraticCurveTo(0, -5.4, 34, .2); q.quadraticCurveTo(0, 1.4, -34, .2); q.fill();
    for (let i = 0; i < 9; i++) { const x = -27 + i * 6.4, y = ys(x); if (i % 3 === 1) A.house(q, x, y + .2, 1.1, true, ['#ff9b6b', '#7ed0c0', '#f2cf63'][i / 3 | 0], ['#c23b5e', '#2b3a8c', '#1f8a78'][i / 3 | 0]); else { const s = .55 + (i % 4) * .12; q.drawImage(A.plant(0, [0, 1, 4][i % 3]), x - 5 * s, y - 11.6 * s, 10 * s, 12 * s); } } }, '#c4527f', .5, MOSS);
  // Banks of cloud, each one tile wide so it can slide for ever. Below its rim a bank is one flat colour, which is filled in, not kept.
  const bank = (h, col, rim, seed) => { const w = max(W, 1.6 * H), q = A.rnd(seed), b = Array.from({ length: 15 }, (_, i) => [(i + q() * .7) * w / 15, h * (.34 + q() * .16), h * (.25 + q() * .13)]); const top = min(...b.map(([, y, R]) => y - R)) / h - .01, s = sheet(w, h, 0, 0, min(dpr, 1.5), g => { for (const [c, dy] of [[rim, 0], [col, h * .045]]) { g.fillStyle = c; g.beginPath(); for (const [x, y, R] of b) for (const o of [-w, 0, w]) { g.moveTo(x + o + R, y + dy); g.arc(x + o, y + dy, R, 0, TAU); } g.fill(); g.fillRect(0, h * .45 + dy, w, h); } }, '', 0, [[0, 1, max(0, top), .505]]); s.col = col; return s; };
  const banks = [[bank(H * .5, '#f0808c', '#ffb59b', 21), H * .56, 9, .5], [bank(H * .46, '#d9628f', '#ff9d92', 22), H * .68, 20, .85], [bank(H * .4, '#7d3a8d', '#e4699a', 23), H * .79, 46, 1]];
  // Dark leaves close to the eye, in a few clumps with nothing between them.
  const nw = max(W * 1.3, H * 2.2), R = A.rnd(77), leaves = [], clumps = [];
  for (const c of [.04, .38, .47, .8]) { let a = nw, b = 0, t = H; for (let i = 0; i < 9; i++) { const l = H * .08 * (1 + R() * 1.6), x = c * nw + H * .12 + (R() - .5) * H * .22, q = -PI / 2 + (R() - .5) * 1.2 - .15, e = x + cos(q) * l, m = l * .11 + 2; leaves.push([x, H * .05, l, l * .11, q, i % 3 ? '#1a1348' : '#2d1f66']); a = min(a, x - m, e - m); b = max(b, x + m, e + m); t = min(t, H * .05 + sin(q) * l - m); } const o = clumps[clumps.length - 1]; if (o && a / nw <= o[1]) { o[1] = max(o[1], b / nw); o[2] = min(o[2], (t + H * .3) / H / .32); } else clumps.push([max(0, a / nw), min(1, b / nw), max(0, (t + H * .3) / H / .32), 1]); }
  const near = sheet(nw, H * .32, 0, H * .3, min(dpr, 1.5), g => { for (const q of leaves) leaf(g, ...q); }, '', 0, clumps);
  const u = H * (wide ? .122 : .098), warmth = light(7.5 * u, '#ffb52e', .62, dpr, H * .77, H * .33), eyes = EYES.map(e => light(H * .248 * e[2], '#b48cff', .4, dpr));
  const s = Array.from({ length: 34 }, () => [R(), R(), R(), R()]);
  return { W, H, dpr, k, u, warmth, eyes, wide, sun, sky, mid, moss, banks, near, s, word: null, font: '' };
}
// The word, set as text in the game's own lettering, with a light for each dot. Made again when the lettering arrives.
function word(p, dpr) {
  const b = D.querySelector('#start b'), px = parseFloat(getComputedStyle(b).fontSize), font = `${px}px 'Bowlby One', Impact, sans-serif`, s = 'Gl\u0131dew\u0131ck', m = canvas(1, 1).getContext('2d'); m.font = font; const w = m.measureText(s).width, pods = [2, 6].map(i => (m.measureText(s.slice(0, i)).width + m.measureText(s.slice(0, i + 1)).width) / 2);
  p.word = sheet(w + px * .5, px * 1.4, px * .25, px * 1.05, dpr, g => { g.font = font; g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = INK; g.lineWidth = px * .15; for (const d of [px * .1, px * .05, 0]) { g.strokeText(s, 0, d); g.fillText(s, 0, d); } const q = g.createLinearGradient(0, -px * .75, 0, 0); q.addColorStop(0, '#ffffff'); q.addColorStop(.45, CREAM); q.addColorStop(.72, '#ffe08a'); q.addColorStop(1, '#ffb24d'); g.fillStyle = q; g.fillText(s, 0, 0); for (const x of pods) { g.fillStyle = INK; g.beginPath(); g.ellipse(x, -px * .71, px * .153, px * .168, 0, 0, TAU); g.fill(); } }, '', 0, [[0, 1, .1, .95]]);
  const x = b.offsetLeft + b.offsetWidth / 2; p.px = px; p.pods = pods; p.at = [x - w / 2, b.offsetTop + b.offsetHeight / 2 + px * .36]; p.ww = w;
}
function hero(g, p, x, y, s, t) {
  const b = [-.05, 1.75], a = .3 + sin(t * 1.3) * .035, k = 1.18, S = 1.42 * k, wv = i => sin(t * 5.2 - i * 1.5), X = .86 * S, Y = -1 * S, lx = b[0] + X * cos(a) - Y * sin(a) + .08, ly = b[1] + X * sin(a) + Y * cos(a) + .98, r = .56 + sin(t * 9) * .012;
  // The scarf: one long line whose far end swings most.
  const c = curve([-6.2, 1.3, -4.5, -1.1, -2.8, 2.7, -.1, .1], 34).map((q, i, all) => { const f = 1 - i / (all.length - 1); return [q[0] / 1.5, (q[1] + sin(t * 5.4 + f * 7) * f * .62) / 1.5]; });
  p.warmth(g, x + (lx - .6) * s, y + (ly - .4) * s);
  at(g, x, y, s, () => {
    g.save(); g.scale(1.5, 1.5); A.ribbon(g, c, [HOT, LIGHT]); g.restore();
    g.save(); g.translate(...b); g.rotate(a); g.scale(k, k); const arm = (col, w) => { g.lineCap = 'round'; g.strokeStyle = col; g.lineWidth = w * 1.42; g.beginPath(); g.moveTo(.071, -1.463); g.quadraticCurveTo(.596, -.966, 1.221, -1.42); g.stroke(); }; arm(CREAM, .4); A.courier(g, { x: 0, y: 0, air: true, glide: true, vy: -1, time: t, phase: 0 }); arm('#4558c0', .2); disc(g, 1.221, -1.42, .185, '#ffd7a8'); g.restore();
    halo(g, lx, ly, r * (4.6 + sin(t * 7) * .25), LIGHT, 1); for (const [q, w] of [[CREAM, .34], [INK, .15]]) { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.arc(lx, ly - r * 1.25, r * .5, 0, TAU); g.stroke(); } g.fillStyle = CREAM; g.beginPath(); g.ellipse(lx, ly, r * 1.12, r * 1.32, 0, 0, TAU); g.fill(); A.pod(g, lx, ly, r, 0, .001);
  });
}
// The Hush, leaning over the picture, with its eyes on the light.
const EYES = [[-.075, .37, 1, 0], [-.17, .15, .5, 2], [-.21, .7, .6, 4]];
function hush(g, p, t) {
  const { W, H, wide } = p, s = H * .05, x = (wide ? W * .1 : W * .085) + sin(t * .8) * H * .012; g.save(); g.translate(x, 0); g.transform(1, 0, -.2, 1, H * .1, 0); g.scale(s, s); A.hush(g, 0, -2, 23, t * .8); g.restore();
  for (let i = 0; i < 3; i++) { const [ex, ey, z, h] = EYES[i]; const q = H * .062 * z, X = x + ex * H + sin(t * 1.1 + h) * H * .008, Y = ey * H + cos(t * .9 + h) * H * .01, shut = sin(t * .7 + h) > .985 ? .12 : 1; p.eyes[i](g, X, Y);
    for (const d of [-1, 1]) { g.save(); g.translate(X + d * q * .95, Y); g.scale(d, shut); g.beginPath(); g.moveTo(-q * .72, q * .18); g.quadraticCurveTo(0, -q * .1, q * .8, -q * .72); g.quadraticCurveTo(q * .95, q * .5, q * .1, q * .62); g.quadraticCurveTo(-q * .55, q * .62, -q * .72, q * .18); g.fillStyle = '#efe4ff'; g.fill(); g.clip(); g.scale(d, 1); g.fillStyle = INK; g.beginPath(); g.ellipse(q * .2, q * .1, q * .17, q * .4, 0, 0, TAU); g.fill(); g.restore(); } }
}
function paint(g, p, t) {
  const { W, H, dpr, k, u, wide, s } = p, slide = (x, w) => ((x % w) + w) % w; p.sky.put(g, 0, 0, W, dpr);
  // Bands of coloured wind.
  for (const [y, amp, th, col, a, ph] of [[.13, .03, .02, HOT, .4, .4], [.22, .04, .014, '#ffb52e', .4, 1.5], [.07, .025, .016, '#5ff0d8', .3, 2.6]]) { const n = 26, Y = (u, d) => H * (y + sin(u * 5.2 + ph - t * .5) * amp + sin(u * 11 + ph * 2 - t * .8) * amp * .25 + d * th * (.35 + .65 * sin(u * 3.1 + ph - t * .3) ** 2)); g.globalAlpha = a; g.fillStyle = col; g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(W * i / n, Y(i / n, 0)); for (let i = n; i >= 0; i--) g.lineTo(W * i / n, Y(i / n, 1)); g.fill(); } g.globalAlpha = 1;
  // Far islands, sliding slower the farther they are.
  for (const [n, y, w, v, a] of [[0, .17, 1900 * k, 5, .75], [1, .28, 2300 * k, 11, .9]]) { const L = A.layer(0, n), h = w * L.height / L.width; g.globalAlpha = a; for (let x = -slide(t * v * k * 4 + 300 * k, w); x < W; x += w) boxes(g, L, FAR[n], x, H * y, w, h, W, dpr); g.globalAlpha = 1; if (!n) { p.moss.put(g, (wide ? W * .8 : W * .8) + sin(t * .11) * H * .05, H * (wide ? .6 : .52) + sin(t * .5) * H * .008, W, dpr); cloud(0); } }
  function cloud(i) { const [c, y, v, a] = p.banks[i]; g.globalAlpha = a; const Y = y + sin(t * .4 + i) * H * .006, low = Math.round((Y + c.h * .505) * dpr) / dpr; g.fillStyle = c.col; for (let x = -slide(t * v * k * 4, c.w); x < W; x += c.w - .5) { c.put(g, x, Y, W, dpr); g.fillRect(x, low, c.w, H + 1 - low); } g.globalAlpha = 1; }
  cloud(1); p.mid.forEach((c, i) => { const w = W + c.w * 2; c.put(g, w - c.w - slide(t * (15 + i * 4) * k * 4 + [.1, .47, .78][i] * w, w), H * [.72, .5, .78][i] + sin(t * .7 + i * 2) * H * .012, W, dpr); }); cloud(2);
  // Speed: thin streaks of light rushing back past the courier.
  g.lineCap = 'round'; for (let i = 0; i < s.length; i++) { const [a, b, c, d] = s[i], l = H * (.05 + c * .2), v = H * (.9 + d * 1.1), w = W + l * 2; g.globalAlpha = .28 + c * .42; g.strokeStyle = ['#ffb52e', CREAM, '#5ff0d8', '#ff8fb0'][i % 4]; g.lineWidth = max(1, H * (.002 + d * .0045)); const x = W + l - slide(t * v + a * w, w), y = H * (.3 + b * .62); g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y); g.stroke(); } g.globalAlpha = 1;
  const hx = W * (wide ? .305 : W < 800 ? .3 : .38) + sin(t * .9) * H * .012, hy = H * (wide ? .575 : .685) + sin(t * 1.6) * H * .014;
  hush(g, p, t);
  // The lights that follow, the last ones already in the dark.
  for (let i = 0; i < 4; i++) { const x = hx - u * (4.7 + i * 1.15), r = u * (.33 - i * .03); if (x > -r * 4.3) A.pod(g, x, hy + u * (1.95 - i * .1 + sin(t * 3 - i * .8) * .28), r, t + i); }
  hero(g, p, hx, hy, u, t);
  // Sparks shaken from the lantern.
  for (let i = 0; i < 26; i++) { const [a, b, c, d] = s[i], f = (t * (.35 + b * .4) + a) % 1, x = hx + u * 1.5 - f * u * (5 + c * 6), y = hy + u * (1.6 + (d - .5) * (1 + f * 5) + sin(t * 3 + i) * .2 - f * .8), q = u * (.05 + c * .07) * (1 - f * .6); g.globalAlpha = min(1, f * 8) * (1 - f); halo(g, x, y, q * 5, '#ffb52e', .8); disc(g, x, y, q, i % 3 ? '#fff0b8' : '#ff9a5a'); } g.globalAlpha = 1;
  { const n = p.near.w; for (let x = -slide(t * H * .55 + n * .3, n); x < W; x += n) p.near.put(g, x, H, W, dpr); }
  g.save(); g.translate(p.at[0] + p.ww / 2, p.at[1] - p.px * .36 + sin(t * 1.1) * p.px * .012); g.transform(1, -.045, -.07, 1, 0, 0); g.translate(-p.ww / 2, p.px * .36); p.word.put(g, 0, 0); p.pods.forEach((x, i) => { halo(g, x, -p.px * .71, p.px * (.62 + sin(t * 2.4 + i * 2) * .06), '#ffb52e', .55); A.pod(g, x, -p.px * .71, p.px * .1, t + i); }); g.restore();
}
function draw(g, W, H, dpr, time, calm) {
  if (dead) return false;
  try {
    const now = [W, H, dpr].join(), font = String(!!(D.fonts && D.fonts.check("20px 'Bowlby One'", 'Gl\u0131dewick'))); if (now !== key) { D.getElementById('start').classList.add('lit'); P = make(W, H, dpr); key = now; } if (P.font !== font) { word(P, dpr); P.font = font; }
    // Calm: one still picture, painted again only when the screen or the lettering changes.
    if (calm) { if (still === key + font) return true; still = key + font; }
    paint(g, P, calm ? 3.4 : time + 3.4); g.globalAlpha = 1; return true;
  } catch (e) { dead = true; D.getElementById('start').classList.remove('lit'); return false; }
}
// Let go of the sheets once the ride begins.
// Once, a moment after the title is up, the game paints the first course underneath it, so the first tap finds everything ready.
let frames = 0; const warm = () => { if (dead || ++frames !== 12) return false; still = ''; return true; };
root.Title = { draw, warm, done() { P = null; key = still = ''; } };
})(window);
