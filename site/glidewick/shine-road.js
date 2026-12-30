// Light on the road and on what stands nearest: plants lit from above, warm earth that fades into the mist, the sun along the edge of the road, pools under lanterns, glass that catches the sky, and air rushing past at the big moments.
// Plants and earth are painted once and cost nothing while you ride. The rest is a handful of shapes a picture. No red light, nothing small and round, nothing over the middle of the screen.
(function (root) {
const X = root.Shine, A = root.Art, Core = root.Core, TAU = Math.PI * 2, { mix } = A, { clamp } = Core, on = X.on, hex = a => Math.round(clamp(a, 0, 1) * 255).toString(16).padStart(2, '0'), bright = c => (parseInt(c.slice(1, 3), 16) * .3 + parseInt(c.slice(3, 5), 16) * .59 + parseInt(c.slice(5, 7), 16) * .11) / 255;
// The same colour in stronger light: lighter by l, purer by s, its hue leaning w of the way towards the orange of lamplight the short way round. Mixing with a pale colour would turn the earth grey; this keeps it rich. Earth that is nearly red stays plum and quiet, because red is for thorns.
function glow(c, l, s, w) { let [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255); const a = Math.max(r, g, b), z = Math.min(r, g, b), d = a - z, L = (a + z) / 2; let S = d ? d / (1 - Math.abs(2 * L - 1)) : 0, h = !d ? 30 : a === r ? ((g - b) / d % 6) * 60 : a === g ? ((b - r) / d + 2) * 60 : ((r - g) / d + 4) * 60; h = (h + 360) % 360; if (h > 300 && h < 352) { h = Math.min(h, 326); l *= .55; S *= .82; } else h += (((25 - h) % 360 + 540) % 360 - 180) * (h > 170 && h < 228 ? w * .15 : w); s = Math.min(s, Math.max(.95, .74 / (S || 1))); const Q = clamp(L + l, 0, 1), q = clamp(S * s, 0, 1) * Math.min(Q, 1 - Q), f = n => { const k = (n + (h + 360) / 30) % 12; return Math.round((Q - q * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); }
// The light of a theme, from its own colours only, so it also holds in menus and postcards: sun is what falls on things, rich is its deeper glow inside earth and shade.
const tones = new WeakMap(); function tone(t) { let q = tones.get(t); if (q) return q; const low = t.sky[3], sun = mix(t.sun[3], t.night ? '#bcd4ff' : low, t.night ? .5 : .35), rich = mix(sun, t.night ? '#6f7fe0' : t.sky[2], .55); tones.set(t, q = { sun, rich, shade: glow(t.deep, .16, .9, .1), band: mix(t.soil, glow(t.soil, t.night ? .06 : .13, 1.15, .1), .8), dim: t.night ? .7 : 1 }); return q; }

// ---- painted once
// How far down the picture a plant begins, found on a very small copy so the big one is never read back.
const peek = A.canvas(20, 24); function crown(c) { const g = peek.getContext('2d', { willReadFrequently: true }); g.clearRect(0, 0, 20, 24); g.drawImage(c, 0, 0, 20, 24); const d = g.getImageData(0, 0, 20, 24).data; for (let y = 0; y < 24; y++) for (let x = 0; x < 20; x++) if (d[(y * 20 + x) * 4 + 3] > 90) return y / 24; return .9; }
// Half the plants are drawn mirrored, so the sun stands above them: a warm crown, a cool foot, and a thin line of light along everything that looks up.
X.plant = (g, t) => {
  const c = g.canvas, W = c.width, H = c.height, y0 = crown(c) * H, y1 = H * .967, h = y1 - y0, q = tone(t), silent = t.style === 'silent', glass = !!t.glass || t.style === 'glass', soft = q.dim * (t.leaf.some(c => parseInt(c.slice(1, 3), 16) > 180 && parseInt(c.slice(3, 5), 16) < 88) ? .5 : 1), rim = A.canvas(W, H), r = rim.getContext('2d'), lit = A.canvas(W, H), o = lit.getContext('2d'), k = clamp(h / 60, 1.5, 5), solid = A.canvas(W, H), m = solid.getContext('2d');
  // Only what is solid takes light and shade: a lamp's own glow is squared away until nothing of it is left.
  m.drawImage(c, 0, 0); m.globalCompositeOperation = 'destination-in'; for (let i = 0; i < 3; i++) m.drawImage(solid, 0, 0);
  r.drawImage(solid, 0, 0); r.globalCompositeOperation = 'destination-out'; r.drawImage(c, 1, k); r.globalCompositeOperation = 'source-in'; r.fillStyle = mix(q.sun, '#ffffff', .3); r.fillRect(0, 0, W, H);
  // Red leaves get half the light, or gold on crimson would come out the colour of thorns. Light and shade are worked on a copy, so colours deepen instead of paling, and then cut to the plant's own shape.
  o.drawImage(c, 0, 0); const s = o.createLinearGradient(0, y0 + h * .25, 0, y1), l = o.createRadialGradient(W * .44, y0 - h * .05, 0, W * .44, y0 - h * .05, h * .8 + 40);
  s.addColorStop(0, '#ffffff'); s.addColorStop(.6, mix('#ffffff', q.shade, glass ? .06 : .22)); s.addColorStop(1, mix('#ffffff', q.shade, glass ? .2 : silent ? .44 : .46)); o.globalCompositeOperation = 'multiply'; o.fillStyle = s; o.fillRect(0, 0, W, H);
  l.addColorStop(0, q.sun + hex(.62 * soft)); l.addColorStop(.5, q.rich + hex(.36 * soft)); l.addColorStop(1, q.rich + '00'); o.globalCompositeOperation = 'overlay'; o.fillStyle = l; o.fillRect(0, 0, W, H);
  o.globalCompositeOperation = 'source-over'; o.globalAlpha = (.3 + k * .09) * q.dim; o.drawImage(rim, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'destination-in'; o.drawImage(solid, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.drawImage(lit, 0, 0); g.restore(); rim.width = lit.width = solid.width = 1;
};
// Earth: a gradient that follows the lie of the land, kept for as long as the piece is. Two colours only: rich below the grass, then thinning into the mist. A third would cost half as much again.
const earth = new WeakMap(); X.body = (g, p, t) => {
  const was = earth.get(p); if (was && was.t === t) return was.q; const ys = p.ys, n = ys ? ys.length : 0; if (n < 2) return;
  let my = 0, a = 0, b = 0; const mid = (n - 1) / 2; for (let i = 0; i < n; i++) my += ys[i] / n; for (let i = 0; i < n; i++) { a += (i - mid) * ys[i]; b += (i - mid) * (i - mid); }
  const k = clamp(a / b * 2, -.8, .8), L = 1 + k * k, U = 4.5, D = 14, x = p.x0 + mid / 2, q = g.createLinearGradient(x - k * U / L, my + U / L, x - k * D / L, my + D / L), o = glow(t.deep, .055, 1.2, .14), foot = glow(t.deep, .12, .95, 0);
  q.addColorStop(0, mix(t.deep, o, .8)); q.addColorStop(1, mix(foot, t.mist, .5)); earth.set(p, { t, q }); return q;
};

// ---- sun along the road. One gradient a picture for each use, brightest under the sun and fading to both sides.
const beams = {}; function beam(g, key, col, a, far) { const b = beams[key] || (beams[key] = {}); if (b.at === on.time && b.x === on.x && b.col === col) return b.q; const v = on.cam.v, x = on.x + X.sun(on.theme, on.W, on.H, on.prog)[0] / on.scale, q = g.createLinearGradient(x - v * .44, 0, x + v * .44, 0); for (const [s, k] of [[0, far], [.25, .5], [.5, 1], [.75, .5], [1, far]]) q.addColorStop(s, col + hex(a * k)); b.at = on.time; b.x = on.x; b.col = col; return b.q = q; }
// The part of a piece that is in view, as one line y below its surface: half as many points as the road has, which is enough for light.
function along(g, p, x0, x1, dx, dy) { const ys = p.ys, i0 = Math.max(0, Math.floor((x0 - p.x0) * 2)), i1 = Math.min(ys.length - 1, Math.ceil((x1 - p.x0) * 2)); if (i1 <= i0) return; g.moveTo(p.x0 + i0 * .5 + dx, ys[i0] + dy); for (let i = i0 + 2; i < i1; i += 2) g.lineTo(p.x0 + i * .5 + dx, ys[i] + dy); g.lineTo(p.x0 + i1 * .5 + dx, ys[i1] + dy); }
const live = (time, t) => on.C && !on.lite && on.time === time && A.th(on.theme) === t;
X.edge = (g, p, t, S, time) => {
  if (!live(time, t)) return; const v = on.cam.v, sx = on.x + X.sun(on.theme, on.W, on.H, on.prog)[0] / on.scale, a = Math.max(on.x - 1.5, sx - v * .44), b = Math.min(on.x + v + 1.5, sx + v * .44); if (p.x1 <= a || p.x0 >= b) return; const q = tone(t), pale = bright(t.grass) > .82; g.strokeStyle = beam(g, 'edge', pale ? q.rich : mix(q.sun, '#ffffff', .3), (pale ? .6 : .85) * (on.wet ? .4 : q.dim), 0); g.lineWidth = .62; g.lineCap = 'butt'; g.lineJoin = 'bevel'; g.beginPath(); along(g, p, a, b, 0, .3); g.stroke(); g.lineCap = g.lineJoin = 'round';
};

// ---- pools of light
// A flat pool: strong where it lies on the road, thin above it.
const pools = {}; function pool(col) { if (pools[col]) return pools[col]; const c = A.canvas(192, 96), g = c.getContext('2d'); for (const [y0, h, up] of [[0, 40, 1], [40, 56, 0]]) { g.save(); g.beginPath(); g.rect(0, y0, 192, h); g.clip(); g.translate(96, 40); g.scale(96, h); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, col + 'ff'); q.addColorStop(.3, col + 'b0'); q.addColorStop(.65, col + '40'); q.addColorStop(1, col + '00'); g.fillStyle = q; g.fillRect(-1, up ? -1 : 0, 2, 1); g.restore(); } return pools[col] = c; }
// The road below a point, or null over a gap. A stone that is still asleep is no floor.
let floorP = null; function floor(C, S, x, y, reach) { let best = null; const B = C.bucket && C.bucket[clamp(x / 8 | 0, 0, C.bucket.length - 1)]; floorP = null; if (B) for (const i of B.pieces) { const p = C.pieces[i]; if (x < p.x0 + .2 || x > p.x1 - .2 || S.broke[i] || (p.need || p.rung) && p.woke == null) continue; const Y = Core.surf(p, x, S.x); if (Y > y - .6 && Y < y + reach && (best == null || Y < best)) { best = Y; floorP = p; } } return best; }
function lay(g, C, S, x, y, col, w, a, reach) { const Y = floor(C, S, x, y, reach); if (Y == null) return; const k = clamp(Core.slope(floorP, x), -1, 1), h = w * .3; g.save(); g.transform(1, k, 0, 1, x, Y); g.globalAlpha = clamp(a * (1 - (Y - y) / reach), 0, 1); g.drawImage(pool(col), -w, .5 - h * .83, w * 2, h * 2); g.restore(); }
const AMBER = '#ffcf6b';
X.road = (g, C, S, x0, x1, time) => {
  const t = A.th(C.theme); if (!live(time, t)) return; const q = tone(t), z = A.regOf(C.theme), still = on.calm, dark = t.night || t.stars ? 1 : .8; g.save();
  // The sun reaches a little way into the earth: one plain band under the grass of every island in view.
  g.beginPath(); let any = 0; for (let k = 0; k < C.pieces.length; k++) { const p = C.pieces[k]; if (p.x1 < x0 || p.x0 > x1 || !p.path || !p.path.body || p.look === 'ray' || A.PIECE[p.look] || p.tip || p.eat || S.broke[k]) continue; along(g, p, x0, x1, p.slide ? p.slide(S.x) : 0, (p.lift ? p.lift(S.x) : 0) + 1.78); any = 1; }
  if (any) { g.lineCap = 'butt'; g.lineJoin = 'bevel'; g.lineWidth = 1.56; g.strokeStyle = on.wet ? mix(t.soil, q.band, .5) : q.band; g.stroke(); }
  // Glass country: slanted reflections that slide along the panes as you move, and the sunward face of the gems. One fill for all of it.
  if (z === 1) { g.beginPath(); any = 0; const slide = still ? 0 : on.x * .45; for (let i = 0; i < C.pieces.length; i++) { const p = C.pieces[i]; if (p.x1 < x0 || p.x0 > x1 || S.broke[i]) continue;
      if (p.look === 'pane') { for (let k = Math.ceil((p.x0 - slide - 1) / 5.2); ; k++) { const w = k % 2 ? 1.5 : .5, a = Math.max(p.x0 + .3, k * 5.2 + slide), b = Math.min(p.x1 - .3, k * 5.2 + slide + w); if (k * 5.2 + slide > p.x1) break; if (b - a < .15) continue; const y = A.yAt(p, a), Y = A.yAt(p, b); g.moveTo(a + .4, y + .14); g.lineTo(b + .4, Y + .14); g.lineTo(b - .3, Y + .98); g.lineTo(a - .3, y + .98); g.closePath(); any = 1; } }
      else if (p.gems && p.path && p.path.body) { const dy = p.lift ? p.lift(S.x) : 0; for (const [x, d, r] of p.gems) { if (x < x0 || x > x1) continue; const y = A.yAt(p, x) + d + dy; g.moveTo(x - r * 1.6, y + r); g.lineTo(x, y - r * 3); g.lineTo(x - r * .5, y + r * 1.25); g.closePath(); any = 1; } } }
    if (any) { g.fillStyle = beam(g, 'glass', mix(q.sun, '#ffffff', .75), .92 * q.dim, .4); g.fill(); } }
  // Pools: lanterns that are lit, lights still waiting, candles, and the lamp on your own back, which spreads as you carry more.
  const near = x => clamp((x1 - 3 - x) / 5, 0, 1), beat = o => still ? 1 : .94 + .06 * Math.sin(time * 3 + o); let n = 0;
  for (const o of C.items) { if (o.x < x0 - 3 || o.x > x1 || n > 3) continue; const got = S.got[o.id]; if (o.t === 'light' && !got) { lay(g, C, S, o.x, o.y, AMBER, 4.2, .62 * dark * near(o.x), 7); n++; } else if (o.t === 'beacon' && got) { lay(g, C, S, o.x + .9, o.y - 1, AMBER, 5.6, .85 * dark * beat(o.x), 4); n++; } }
  const LAMP = z === 3 ? 4 : z === 2 ? 4 : -1; if (LAMP >= 0) for (const p of C.pieces) if (p.spots && p.x1 > x0 && p.x0 < x1) for (const s of p.spots) if (s.k === LAMP && s.back && s.x > x0 - 3 && s.x < x1 && n < 5) { lay(g, C, S, s.x, A.yAt(p, s.x) + (p.lift ? p.lift(S.x) : 0) - .3, AMBER, 5.4 * s.s, .7 * near(s.x) * (still ? 1 : .88 + .08 * Math.sin(time * 7 + s.x) + .04 * Math.sin(time * 17 + s.x * 2)), 3); n++; }
  if (S.mode === 'run' && !(S.carry && S.carry.hide)) lay(g, C, S, S.x - 1.1, S.y - .2, AMBER, 3.6 + Math.min(6, S.lights) * .3, (.4 + Math.min(6, S.lights) * .06) * dark, 7);
  g.restore();
};

// ---- the big moments, over everything
const rush = { k: 0, up: 0, warm: 0, vx: 0, vy: 0, x: 0, y: 0, run: 0, fall: 0, low: 0, slow: 0, C: null };
const cloudy = {}; function wisp(theme) { if (cloudy.key === theme) return cloudy.c; const t = A.th(theme), c = A.canvas(256, 300), g = c.getContext('2d'), r = A.rnd(theme + 71), col = mix(t.mist, t.night ? '#6f7fc0' : '#ffffff', .4); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, x = 128 + Math.cos(a) * 58 * (.4 + r() * .6), y = 150 + Math.sin(a) * 92 * (.4 + r() * .6), R = 34 + r() * 26, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, col + '78'); q.addColorStop(.6, col + '40'); q.addColorStop(1, col + '00'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); } cloudy.key = theme; return cloudy.c = c; }
X.front = (g, W, H, S, time) => {
  const q = rush, C = on.C; if (!C || on.calm || on.lite) { q.k = q.up = q.warm = 0; return; } if (q.C !== C) { q.C = C; q.k = q.up = q.warm = q.low = q.slow = q.vx = q.vy = 0; q.x = S.x; q.y = S.y; } const dt = on.dt;
  if (dt) { let vx = (S.x - q.x) / dt, vy = (S.y - q.y) / dt; q.x = S.x; q.y = S.y; if (S.mode !== 'run' || Math.abs(vx) > 70 || Math.abs(vy) > 90) vx = vy = 0; const e = Math.min(1, dt * 8); q.vx += (vx - q.vx) * e; q.vy += (vy - q.vy) * e; q.slow += ((S.on < 0 ? vy : 0) - q.slow) * Math.min(1, dt * (S.on < 0 ? 2.2 : 6));
    const air = S.on < 0, v = Math.hypot(q.vx, q.vy), want = S.mode === 'run' ? Math.max(clamp((v - 18.2) / 6, 0, 1), air ? clamp((on.cam.lift - 9) / 5, 0, 1) * .7 : 0) : 0, up = air && S.mode === 'run' ? clamp((Math.abs(q.slow) - 5.2) / 4, 0, 1) : 0, full = S.mode === 'run' ? clamp(((root.Feel ? root.Feel.heat : 0) - .75) * 4, 0, 1) : 0, ease = (a, b, i, o) => a + (b - a) * Math.min(1, dt * (b > a ? i : o));
    q.k = ease(q.k, want, 4.5, 2.4); q.up = ease(q.up, up, 5, 2.6); q.warm = ease(q.warm, full, 1.2, 2); q.low = ease(q.low, air ? 1 : 0, 3, 5); q.run += Math.max(6, q.vx) * dt; q.fall -= q.vy * dt; }
  const t = A.th(on.theme), dark = C.hush && S.hx > on.x - 1 || C.show && S.x < C.show.to + 14; g.save();
  // Long streaks of air, wide and thin, in a strip along the top and another along the bottom: one fill.
  let n = 0; if (q.k > .05) { const tilt = clamp(q.vy / Math.max(8, q.vx), -1, 1) * .1; g.fillStyle = mix(t.mist, '#ffffff', .7); g.globalAlpha = .5 * q.k; g.beginPath(); for (let i = 0; i < 7; i++) { const L = W * (.24 + (i * 37 % 11) * .022) * (.6 + q.k * .4), P = W + L * 1.3, x = W - (q.run * on.scale * (1.5 + (i * 29 % 7) * .16) + i * 263) % P, d = (i * 53 % 17) / 17 * .17 + .015, y = H * (i % 3 ? d : 1.1 - d * .4 - q.low * .1), k = L * tilt, h = [1.6, 6.5, 2.4][i % 3] * H / 290; g.moveTo(x, y - k / 2); g.quadraticCurveTo(x + L * .3, y - h - k * .2, x + L, y + k / 2); g.quadraticCurveTo(x + L * .3, y + h - k * .2, x, y - k / 2); } g.fill(); n = 1; }
  // Cloud that slips down past the sides of the screen as you rise, and up as you drop.
  if (q.up > .05) { const c = wisp(on.theme), w = W * .23, h = w * 1.25, P = H + h; g.globalAlpha = Math.min(1, q.up * 1.1); for (const [x, o, m] of [[-w * .52, 0, 1.25], [W - w * .48, .55, 1.6]]) { if (dark && x < 0) continue; const y = ((q.fall * on.scale * m + o * P) % P + P) % P - h; g.drawImage(c, x, y, w, h); n++; } }
  // At full flow, a warm breath of light at both sides. It gives way to the big moments, and is one fill.
  const a = q.warm * (1 - Math.min(1, Math.max(q.up, q.k) * 8)) * (.36 + .06 * Math.sin(time * 2.2)); if (a > .01 && n < 4) { const w = W * .13, c = tone(t).sun, m = g.createLinearGradient(0, 0, W, 0); for (const [x, k] of [[0, 1], [.045, .5], [.13, 0]]) { m.addColorStop(x, c + hex(a * k)); m.addColorStop(1 - x, c + hex(a * k)); } g.globalAlpha = 1; g.fillStyle = m; g.beginPath(); if (!dark) g.rect(0, 0, w, H); g.rect(W - w, 0, w, H); g.fill(); }
  g.restore();
};
})(typeof window === 'undefined' ? globalThis : window);
