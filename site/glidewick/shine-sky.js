// The light in the sky: shafts and a glow round the sun or moon, lit high clouds, far islands with a sunny side and feet in the mist, folds in the cloud-sea, and the sun's path lying on it.
// dome is painted into the kept sky, sheet and cloud once into kept pictures: all free while riding. far and sea are drawn every picture: two calls and three.
(function (root) {
const X = root.Shine, A = root.Art; if (!X) return; const { mix, rnd, canvas } = A, TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, on = X.on;
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), lum = c => { const q = rgb(c); return (q[0] * .3 + q[1] * .59 + q[2] * .11) / 255; }, ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
const glassy = theme => theme < 200 && theme % 100 > 5 && theme % 100 < 12;

// Everything kept for one theme, painted the first time it is wanted. Only the last three themes stay, so memory never grows.
const kept = new Map(); let last = null; function kit(theme) { if (last && last.theme === theme) return last; let k = kept.get(theme); if (k) { kept.delete(theme); kept.set(theme, k); return last = k; } for (const _ of makeKit(theme)); return last = kept.get(theme); }
function* makeKit(theme) { if (kept.has(theme)) return; if (kept.size > 2) { const [old, o] = kept.entries().next().value; for (const q in o) if (o[q].getContext) o[q].width = 1; kept.delete(old); if (last === o) last = null; }
  const t = A.th(theme), sc = t.sun[3], night = !!t.night, q2 = rgb(t.sky[2]), cool = q2[0] < q2[1], low = mix(t.sky[2], t.sky[3], .6), k = { theme, t, night, light: night ? X.warm(theme) : mix(sc, t.sky[3], .55), low, hot: mix(sc, '#ffffff', .3) }; k.rays = yield* rays(night ? k.light : mix(k.light, t.sky[2], cool ? .5 : .24), theme % 100 * 13 + 5); yield; k.halo = yield* ring(sc, mix(mix(sc, k.light, .6), t.sky[2], cool ? .22 : 0)); yield; k.glow = band(night ? mix(low, '#9fc0ff', .35) : mix(t.sky[3], t.sky[2], cool ? .45 : .2)); yield; k.high = high(t, theme, k); k.dash = lum(t.mist) > .93 ? mix(sc, '#ffffff', .8) : mix(sc, '#ffffff', .35); if (!kept.has(theme)) kept.set(theme, k); }
// A small square painted point by point: f gives how strong the light is at a distance from the middle (0 to 1) and an angle.
function* field(n, col, f) { const c = canvas(n, n), g = c.getContext('2d'), d = g.createImageData(n, n), q = rgb(col), m = (n - 1) / 2; for (let y = 0, i = 0; y < n; y++) { if (y % 25 === 24) yield; for (let x = 0; x < n; x++, i += 4) { d.data[i] = q[0]; d.data[i + 1] = q[1]; d.data[i + 2] = q[2]; d.data[i + 3] = 255 * clamp(f(Math.hypot(x - m, y - m) / m, Math.atan2(y - m, x - m)), 0, 1); } } g.putImageData(d, 0, 0); return c; }
// Shafts of light in every direction from the sun, soft on both sides, wider and stronger downwards.
function* rays(col, seed) { const r = rnd(seed), L = []; for (let a = r() * .2; a < TAU - .12; a += .26 + r() * .42) L.push([a, .05 + r() * r() * .2, .4 + r() * .6]); const N = 720, T = new Float32Array(N + 1); for (let i = 0; i <= N; i++) { const a = i / N * TAU; for (const [b, w, s] of L) { const d = Math.abs((a - b + TAU * 1.5) % TAU - Math.PI) / w; if (d < 1) T[i] = Math.max(T[i], s * ease(1.25 - d * 1.25)); } }
  return yield* field(200, col, (d, a) => { if (d > 1) return 0; const v = ((a + TAU) % TAU) / TAU * N, i = v | 0, s = T[i] + (T[i + 1 > N ? 0 : i + 1] - T[i]) * (v - i); return s * ease((d - .09) * 7) * Math.pow(1 - d, 1.15) * (.62 + .38 * Math.sin(a)); }); }
// The glow round the sun: close and strong, then two wide pale bands like layers of thin paper. The disc's edge is at a fifth.
function* ring(sc, light) { return yield* field(200, light, d => d > 1 ? 0 : ease((d - .17) * 26) * (.66 * Math.exp(-Math.max(0, d - .2) * 13) + .1 * (1 - ease((d - .36) * 14)) + .09 * (1 - ease((d - .58) * 12)) + .16 * Math.pow(1 - d, 1.5)) * ease((1 - d) * 5)); }
function band(col) { const c = canvas(2, 128), g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, col + '00'); q.addColorStop(.5, col + '4a'); q.addColorStop(.8, col + 'c8'); q.addColorStop(1, col + '70'); g.fillStyle = q; g.fillRect(0, 0, 2, 128); return c; }
// Thin high clouds, a few long flat streaks laid like cut paper: lighter than the sky behind them, brightest along the side the light comes from.
function high(t, theme, k) { const W = 900, H = 200, c = canvas(W, H), g = c.getContext('2d'), r = rnd(theme * 17 + 41), below = t.sun[1] > .3, n = t.style === 'glass' ? 3 : 4, L = [], col = mix(mix(t.sky[1], t.sky[2], .7), k.light, k.night ? .3 : .38);
  for (let i = 0; i < n; i++) { const x = (i + .15 + r() * .7) / n * W, y = 34 + ((i * 3 + 1) % n + r() * .6) / n * (H - 60), w = 110 + r() * 130; L.push([x, y, w, 15 + r() * 9], [x + w * (r() - .5) * 1.1, y + 13, w * (.5 + r() * .3), 9 + r() * 5], [x + w * (r() - .5) * 1.7, y - 11, w * .4, 7]); }
  const all = dy => { g.beginPath(); for (const [x, y, w, h] of L) { const Y = y + dy; g.moveTo(x - w, Y); g.bezierCurveTo(x - w * .55, Y - h * .2, x - w * .5, Y - h, x - w * .12, Y - h); g.bezierCurveTo(x + w * .12, Y - h, x + w * .2, Y - h * .5, x + w * .4, Y - h * .55); g.bezierCurveTo(x + w * .6, Y - h * .55, x + w * .6, Y - h * .1, x + w, Y); g.quadraticCurveTo(x, Y + h * .3, x - w, Y); } g.fill(); };
  g.fillStyle = mix(k.light, '#ffffff', .4); all(0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .55; g.fillStyle = col; all(below ? -1.6 : 1.6); g.globalAlpha = .8; all(below ? -4.5 : 4.5); return c; }

// ---- into the kept sky. The light is gathered on one small canvas first and laid on in a single go, so a repaint stays quick.
let small = null; X.dome = function (g, theme, W, H, prog) {
  const k = kit(theme), [x, y, r] = X.sun(theme, W, H, prog), w = Math.ceil(W / 2), h = Math.ceil(H / 2); if (!small || small.width !== w || small.height !== h) small = canvas(w, h); const m = small.getContext('2d'); m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, w, h); m.scale(w / W, h / H);
  m.globalAlpha = k.night ? .3 : .42; m.drawImage(k.glow, 0, H * .3, W, H * .62);
  if (!on.wet) { const q = Math.max(W, H * 1.3) * .8; m.globalAlpha = k.night ? .42 : .9; m.save(); m.translate(x, y); m.scale(-1, 1); m.rotate(on.calm ? 0 : prog * .5); m.drawImage(k.rays, -q, -q, q * 2, q * 2); m.restore(); }
  m.globalAlpha = on.wet ? .4 : .85; m.drawImage(k.halo, x - r * 5, y - r * 5, r * 10, r * 10);
  g.globalAlpha = k.night ? .3 : k.t.style === 'glass' ? .36 : .5; g.drawImage(k.high, 0, H * .02, W, H * .46); g.globalAlpha = 1; g.drawImage(small, 0, 0, W, H); A.disc(g, x, y, r, k.t.sun[3]);
};

// The edges of a painted shape: the shape with itself, moved a little, cut out of it. Worked out at half size, which is a quarter of the work and only softens the light.
function edges(c, W, H) { const w = Math.ceil(W / 2), h = Math.ceil(H / 2), copy = canvas(w, h), dyed = canvas(w, h), cutout = canvas(w, h), D = dyed.getContext('2d'), q = cutout.getContext('2d'); copy.getContext('2d').drawImage(c, 0, 0, w, h);
  const dye = col => { D.globalCompositeOperation = 'copy'; D.drawImage(copy, 0, 0); D.globalCompositeOperation = 'source-in'; D.fillStyle = col; D.fillRect(0, 0, w, h); }, one = (g, dir, d, a, fall, tile) => { const dx = -dir * d / 2, dy = d * fall / 2; q.globalCompositeOperation = 'copy'; q.drawImage(dyed, 0, 0); q.globalCompositeOperation = 'destination-out'; q.drawImage(copy, dx, dy); if (tile) q.drawImage(copy, dx - Math.sign(dx) * w, dy); g.globalAlpha = a; g.drawImage(cutout, 0, 0, w, h, 0, 0, W, H); };
  return { dye, one, rim(g, col, dir, steps, fall, tile) { dye(col); for (const [d, a] of steps) one(g, dir, d, a, fall, tile); }, done() { copy.width = dyed.width = cutout.width = 1; } }; }
// Lighting a sheet takes several short steps. Before a ride they are done in one go; when a long road makes its second look ready on the way, one step a picture, so nothing hitches.
const jobs = []; let slowly = false; X.soon = f => { slowly = true; try { f(); } finally { slowly = false; } }; X.work = () => { if (!jobs.length) return; const q = jobs[0].next(); if (q.value) settle(q.value); if (q.done) jobs.shift(); };
// A browser puts off painting a canvas until it is looked at, and would then do every step at once. One look at one point makes it paint now.
let eye = null; const settle = c => { if (!eye) eye = canvas(1, 1).getContext('2d', { willReadFrequently: true }); eye.drawImage(c, 0, 0, 1, 1, 0, 0, 1, 1); eye.getImageData(0, 0, 1, 1); }; X.finish = () => { while (jobs.length) for (const _ of jobs.shift()); };
X.ready = theme => { if (!kept.has(theme)) jobs.push(makeKit(theme)); jobs.push(function* () { yield A.cloud(theme); }()); }; X.sheet = (...a) => { const job = lightSheet(...a); if (slowly) jobs.push(job); else for (const _ of job); };

// ---- the far islands, once a sheet. Everything is laid on top of what is painted, so no outline changes.
function* lightSheet(g, t, W, H, n, theme) {
  const c = g.canvas, size = [.55, .85, 1.25][n], side = t.sun[0] > .5 ? 1 : -1, trunks = t.style === 'trunks', thin = trunks ? size * .5 : size, light = X.warm(theme), night = !!t.night, sun = night ? mix(light, t.mist, .4) : mix(t.mist, t.sun[3], .4), cool = mix(mix(t.far[2], t.sky[0], .5), t.mist, [.4, .2, 0][n]), g0 = edges(c, W, H); g.save(); g.globalCompositeOperation = 'source-atop'; yield c;
  // A lit rim toward the sun and a cool one away from it: the shape with itself, moved a little, cut out of it, in a few widening steps.
  for (const [col, dir, steps] of [[cool, -side, [[27, .26], [10, .27]]], [sun, side, night ? [[16, .1], [5, .3]] : [[19, .26], [4.5, .62]]]]) { g0.dye(col); for (const [d, a] of steps) { g0.one(g, dir, d * thin, a, dir === side ? .75 : -.75, W); yield c; } }
  // Mist gathers at the foot of each island, more of it the farther away.
  const spots = c.lights || []; for (let i = 0; i + 3 < spots.length; i += 4) { let y = 0, x = 0; const x0 = spots[i][0]; for (let j = 0; j < 4; j++) { let d = spots[i + j][0] - x0; d -= Math.round(d / W) * W; x += d / 4; y = Math.max(y, spots[i + j][1] + 5 * size); } x += x0; const rx = 330 * size, ry = [150, 145, 130][n] * size; g.globalAlpha = [1, .9, .75][n]; for (const o of [-W, 0, W]) if (x + o + rx > 0 && x + o - rx < W) for (let j = n < 2 ? 0 : 1; j < 2; j++) g.drawImage(A.glow(t.mist), x + o - rx, y + 150 * size - ry, rx * 2, ry * 2); } yield c;
  const v = g.createLinearGradient(0, trunks ? H * .3 : 200, 0, H), a = trunks ? [.9, .75, .6][n] : [.6, .5, .4][n]; v.addColorStop(0, t.mist + '00'); v.addColorStop(1, t.mist + Math.round(a * 255).toString(16).padStart(2, '0')); g.globalAlpha = 1; g.fillStyle = v; g.fillRect(0, 0, W, H);
  g.restore(); yield c; g0.done();
}
// A far landmark takes the same light, so it belongs to the same air as the islands.
X.mark = function (g, W, H, theme) { const t = A.th(theme), side = t.sun[0] > .5 ? 1 : -1, light = X.warm(theme), e = edges(g.canvas, W, H); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; e.rim(g, mix(mix(t.far[2], t.sky[0], .5), t.mist, .1), -side, [[16, .16], [6, .16]], -.75, 0); e.rim(g, t.night ? mix(light, t.mist, .4) : mix(t.mist, t.sun[3], .4), side, t.night ? [[4, .25]] : [[13, .2], [4, .45]], .75, 0); g.restore(); e.done(); };

// ---- the sea of cloud, once a theme: the same puffs again, each with a lit top and a soft shaded fold under it. Copies at both ends keep the strip seamless.
X.cloud = function (g, t, W, theme) {
  const r = rnd(theme + 9), light = t.night ? X.warm(theme) : mix(t.mist, mix(t.sun[3], '#ffffff', .3), .62), fold = mix(t.mist, mix(t.sky[2], t.far[1], .35), t.night ? .45 : .78); g.save(); g.globalCompositeOperation = 'source-atop';
  const puff = canvas(128, 128), p = puff.getContext('2d'), q = p.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, light); q.addColorStop(.09, mix(light, t.mist, .55)); q.addColorStop(.26, t.mist); q.addColorStop(.72, fold); q.addColorStop(1, fold + '00'); p.fillStyle = q; p.beginPath(); p.arc(64, 64, 63, 0, TAU); p.fill();
  for (const [dy, a] of [[0, .6], [46, .9], [112, .8]]) { g.globalAlpha = a; for (let i = 0; i < 22; i++) { const x = i * W / 22 + r() * 20, s = 34 + r() * 46; for (const o of [-W, 0, W]) g.drawImage(puff, x + o - s, 96 + dy - s, s * 2, s * 2); } }
  g.restore();
};

// ---- every picture
// Pictures drawn often are kept at the screen's own size and laid on whole points, which costs a fifth of a stretched one.
const cut = (k, name, g, W, w, h, paint) => { const d = Math.min(3, g.canvas.width / W || 1), a = Math.ceil(w * d), b = Math.ceil(h * d); let c = k[name]; if (c && c.width === a && c.height === b) return c; c = k[name] = canvas(a, b); c.d = d; const q = c.getContext('2d'); q.scale(d, d); paint(q); return c; };
X.far = function (g, theme, W, H, camx, prog, t, u, lift) {
  if (on.lite || on.wet) return; const k = kit(theme), [x, y, r] = X.sun(theme, W, H, prog), s = on.calm ? 0 : t, w = Math.round(W * .19), h = Math.round(H * .46), c = cut(k, 'fan', g, W, w * 2, h, q => { q.drawImage(k.rays, 0, -h, w * 2, h * 2); q.globalCompositeOperation = 'destination-out'; q.globalAlpha = .3; for (let i = 0; i < 9; i++) A.disc(q, w, 0, r * (1.02 + i * .05), '#000000'); }), d = c.d;
  const y0 = Math.round(y * d), top = Math.max(0, -y0), tall = Math.min(c.height, Math.round(H * .9 * d) - y0) - top; if (tall < 2) return;
  g.globalAlpha = (k.night ? .4 : k.t.style === 'trunks' ? 1 : .85) * (.8 + .2 * Math.sin(s * .5)); g.drawImage(c, 0, top, c.width, tall, Math.round((x - w + Math.sin(s * .16) * W * .012) * d) / d, (y0 + top) / d, c.width / d, tall / d); g.globalAlpha = 1;
};
X.sea = function (g, theme, W, H, camx, prog, t, u, lift) {
  if (on.lite) return; const k = kit(theme), [x, sy, r] = X.sun(theme, W, H, prog), s = on.calm ? 0 : t, move = on.calm ? 0 : camx, glass = glassy(theme), y0 = H * (.815 + lift * .005), tall = H - y0; if (tall < 6) return;
  if (glass) { // Still as a mirror: the nearest islands upside down in it, squashed and faint.
    const L = A.layer(theme, 2), w = Math.round(L.width * u), line = H * .87 + lift * .006 * H, y = H * (.3 - prog * .62) + lift * 6.8 * u, up = Math.max(L.top || 0, (line - (H - line) / .55 - y) / u), dn = Math.min(L.height, (line - y) / u); if (dn > up + 1 && line < H) { g.save(); g.translate(0, line); g.scale(1, -.55); g.globalAlpha = .2; for (let q = -Math.round(((camx * .17 * 40 * u) % w + w) % w); q < W; q += w) g.drawImage(L, 0, up, L.width, dn - up, q, y + up * u - line, w, (dn - up) * u); g.restore(); }
  } else { const w = Math.round(Math.min(W * .13, r * 2)), h = Math.round(H * .12), c = cut(k, 'pool', g, W, w * 2, h * 2, q => q.drawImage(A.glow(k.hot), 0, 0, w * 2, h * 2)), d = c.d, Y = Math.round((y0 + tall * .5 - h) * d), n = Math.min(c.height, Math.ceil(H * d) - Y); g.globalAlpha = k.night ? .3 : .6; if (n > 1) g.drawImage(c, 0, 0, c.width, n, Math.round((x - w) * d) / d, Y / d, c.width / d, n / d); }
  // The light's path: thin dashes that swell and close, narrow far off and wide close by, all in one path.
  if (!on.wet) { g.fillStyle = k.dash; g.globalAlpha = k.night ? .4 : .78; g.beginPath(); const n = 8; for (let i = 0; i < n; i++) { const v = i / (n - 1), y = y0 + tall * Math.pow(v, 1.25), wide = r * (.55 + v * 1.5), h = 1.6 + v * 3; for (let j = 0; j < 3; j++) { const z = Math.sin(i * 12.9 + j * 78.2) * 43758.5, p = z - Math.floor(z), b = Math.sin(s * (glass ? .7 : 1.5) + p * 40 + move * .22 + i), l = (glass ? 1.25 : .8) * wide * (.25 + .4 * p) * (.35 + .65 * Math.max(0, b)); if (b < -.55) continue; const X0 = x + (j - 1 + (p - .5) * .9) * wide * .7; g.moveTo(X0 - l, y); g.quadraticCurveTo(X0, y - h, X0 + l, y); g.quadraticCurveTo(X0, y + h, X0 - l, y); } } g.fill(); }
  g.globalAlpha = 1;
};
})(typeof window === 'undefined' ? globalThis : window);
