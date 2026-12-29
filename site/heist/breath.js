// Rooms that breathe: three or four small slow movements on each floor, laid exactly over what is painted there. A flame leans, a cup steams, a curtain stirs.
// Looks only: the run is read, never written to. Everything here goes down before the dark, so it is dimmed with the room, and sorts with the furniture it belongs to.
((root) => {
  const INK = '#1c1019', TAU = Math.PI * 2, { sin, cos, abs, max, min, round, floor, ceil, PI } = Math, FAR = 105, BAYS = [22, 128, 232, 338], LAMPS = [75, 180, 285], FIVE = [36, 108, 180, 252, 324];
  const hash = n => { const s = sin(n * 127.1 + 11.7) * 43758.5453; return s - floor(s); }, wave = (T, secs, p = 0) => sin((T / secs + p) * TAU) * 0.72 + sin((T / secs * 1.63 + p * 2.7) * TAU) * 0.28;
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = max(1, ceil(w)); c.height = max(1, ceil(h)); return c; };

  // ---- little pictures, each painted once
  const pics = new Map(), pic = (id, w, h, draw, S = 4) => { let c = pics.get(id); if (!c) { c = sheet(w * S, h * S); const k = c.getContext('2d'); k.setTransform(S, 0, 0, S, w * S / 2, h * S / 2); draw(k); c.wide = w; c.high = h; pics.set(id, c); } return c; };
  const soft = (id, rgb, r) => pic(id, r * 2, r * 2, k => { const q = k.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(${rgb},1)`); q.addColorStop(0.45, `rgba(${rgb},0.5)`); q.addColorStop(1, `rgba(${rgb},0)`); k.fillStyle = q; k.fillRect(-r, -r, r * 2, r * 2); }, r > 10 ? 0.5 : 2);
  const flamePic = s => pic('flame' + s, 8, 14, k => { for (const [c, d] of [['#ffc85c', 'M0 6 C-3 6 -3.2 2.6 -2 0 C-1.2 -1.8 -0.4 -3.4 0 -6 C0.6 -3.2 1.4 -1.8 2.1 0 C3.2 2.8 3 6 0 6Z'], ['#fff3c8', 'M0 5.4 C-1.5 5.2 -1.5 2.8 0 0 C1.5 2.8 1.5 5.2 0 5.4Z']]) { k.fillStyle = c; k.fill(new Path2D(d)); } }, s);
  const bandPic = h => pic('band' + h, h * 0.45 + 16, h, k => { const s = h * 0.45; for (const [x, w, a] of [[0, 9, 0.8], [11.5, 3, 0.5]]) { k.fillStyle = `rgba(255,255,255,${a})`; k.beginPath(); k.moveTo(-8 + x, h / 2); k.lineTo(-8 + x + w - 8 + 4, h / 2); k.lineTo(-8 + x + w - 4 + s / 2, -h / 2); k.lineTo(-8 + x + s / 2, -h / 2); k.closePath(); k.fill(); } });
  const put = (g, c, x, y, w, h, a) => { if (a < 0.01) return; g.globalAlpha = a; g.drawImage(c, x - w / 2, y - h / 2, w, h); };

  // ---- the movements. it: what is kept about one; k: 0 to 1, how much of it to show; T: seconds; everything in floor units
  const line = (g, d, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(d[0], d[1]); g.lineTo(d[2], d[3]); g.stroke(); };
  const DRAW = {
    // Laid over each painted flame, always a little taller than it, so the old one never shows.
    flames(g, it, k, T, p, s) { const c = flamePic(s), z = g.getTransform(), m = it.at[1]; put(g, soft('halo', '255,190,96', 16), m[0], m[1] + 1, 30, 20, k * (0.2 + 0.06 * wave(T, 3.1, p))); for (const [i, [x, y, r]] of it.at.entries()) { const q = p + i * 0.37, s = r / 2.05, lean = 0.3 * wave(T, 2.7, q), tall = 0.94 + 0.1 * wave(T, 1.9, q + 0.2); g.globalAlpha = k; g.translate(x, y + 3 * r / 2.05); g.transform(s * 0.94, 0, -lean * s, s * tall, 0, 0); g.drawImage(c, -4, -13, 8, 14); g.setTransform(z); } },
    steam(g, it, k, T, p) { const c = soft('puff' + (it.rgb || ''), it.rgb || '255,250,240', 6), n = 4, z = it.size || 1; for (let i = 0; i < n; i++) { const u = (T / 4.6 + i / n + p) % 1, w = (3 + u * 7) * z, x = it.x + sin(u * 4.4 + p * 9 + i * 0.5) * (1 + u * 2.6) * z + (it.lean || 0) * u; put(g, c, x, it.y - u * 20 * z, w, w * 1.3, k * (it.a || 0.66) * sin(PI * min(1, u * 1.5 + 0.02)) * (1 - u * 0.6)); } },
    // Specks that turn over slowly in the light. Each has its own path and is unseen where the path starts again.
    dust(g, it, k, T, p) { const c = soft('mote', '255,232,184', 2); for (let i = 0; i < 7; i++) { const v = p * 31 + i, u = (T / (11 + hash(v) * 7) + hash(v + 40)) % 1, x = it.x + (hash(v + 80) - 0.5 + 0.12 * sin(u * 6 + i)) * it.w, y = it.y + (hash(v + 120) - 0.5) * it.h * 0.7 + (u - 0.5) * it.h * 0.5, r = 2.1 + hash(v + 9) * 1.3; put(g, c, x, y, r, r, k * 0.6 * sin(PI * u)); } },
    haze(g, it, k, T, p) { put(g, soft('haze' + (it.rgb || ''), it.rgb || '255,214,140', 30), it.x, it.y, it.w, it.h, k * (0.12 + 0.1 * wave(T, 5.2, p))); },
    // A pale band that crosses the glass now and then. Cut to the glass by copying only the part of it that is inside.
    sheen(g, it, k, T, p) { const c = bandPic(it.h), u = ((T / 8.5 + p) % 1) * 2.6; if (u >= 1) return; const x = it.x - c.wide + u * (it.w + c.wide), a = max(x, it.x), b = min(x + c.wide, it.x + it.w); if (b - a < 0.5) return; g.globalAlpha = k * 0.24; g.drawImage(c, (a - x) * 4, 0, (b - a) * 4, c.height, a, it.y, b - a, it.h); },
    bubbles(g, it, k, T, p) { const c = pic('ring', 4, 4, q => { q.strokeStyle = '#dffaf4'; q.lineWidth = 0.7; q.beginPath(); q.arc(0, 0, 1.4, 0, TAU); q.stroke(); }); for (let i = 0; i < 4; i++) { const u = (T / 5.2 + i / 4 + p) % 1, x = it.x + (hash(i + p * 20) - 0.5) * it.w + sin(u * 9 + i) * 0.9, r = 3 + hash(i + 5) * 1.8; put(g, c, x, it.y - u * it.h, r, r, k * 0.75 * sin(PI * u)); } },
    // Light lying on the sea: short strokes that slide and stretch.
    sea(g, it, k, T, p) { g.fillStyle = it.c; for (const [i, [x, y, w]] of it.at.entries()) { const q = w * (1 + 0.35 * wave(T, 3.4, p + i * 0.31)); g.globalAlpha = k * (0.5 + 0.22 * wave(T, 4.1, p + i * 0.43)); g.fillRect(x + wave(T, 5, p + i * 0.17) * w * 0.3 - q / 2, y, q, it.t || 0.9); } },
    // The hand that counts seconds, over the two that are painted.
    hand(g, it, k, T, p) { const a = (T / 60 + p) * TAU, x = cos(a), y = sin(a); g.globalAlpha = k; g.lineCap = 'round'; line(g, [it.x - x * 2.6, it.y - y * 2.6, it.x + x * it.r, it.y + y * it.r], it.c, 0.8); g.fillStyle = it.c; g.beginPath(); g.arc(it.x, it.y, 1.3, 0, TAU); g.fill(); },
    // The painted needle is covered in the colour of the dial and drawn again a little to one side. As k falls it comes back to where it was painted.
    needle(g, it, k, T, p) { g.globalAlpha = min(1, k * 4); for (const [i, [x, y, r, a, b]] of it.at.entries()) { const q = a + 0.2 * k * wave(T, 3.6, p + i * 0.4), e = r + (it.over || 0.5); g.fillStyle = it.face; g.beginPath(); g.moveTo(x - cos(a) * 0.4, y - sin(a) * 0.4); g.arc(x, y, e, a - 0.24, a + 0.24); g.closePath(); g.fill(); line(g, [x, y, x + cos(q) * r, y + sin(q) * r], it.c, b || 1.2); } },
    // The top page lifts in a draught and lies down again.
    page(g, it, k, T, p) { const u = ((T / 7.5 + p) % 1) * 3.4; if (u >= 1 || k < 0.02) return; const v = sin(PI * u) * (0.8 + 0.2 * sin(u * 14)) * k, z = it.k || 1, w = 14 * cos(v * 0.95) * z, l = 7 * sin(v * 0.95) * z, x = it.x, y = it.y; g.globalAlpha = min(1, v * 5); g.beginPath(); g.moveTo(x, y - 5 * z); g.quadraticCurveTo(x + w * 0.45, y - 8 * z - l * 1.1, x + w, y - 6 * z - l); g.lineTo(x + w * 1.05, y + 4.6 * z - l); g.quadraticCurveTo(x + w * 0.45, y + 3 * z - l * 1.1, x, y + 5.8 * z); g.closePath(); g.fillStyle = '#fbf2de'; g.fill(); g.strokeStyle = '#7a6448'; g.lineWidth = 0.8; g.stroke(); g.lineWidth = 0.7; for (let i = 0; i < 3; i++) { const Y = y + (-3 + i * 2.6) * z; g.beginPath(); g.moveTo(x + w * 0.24, Y - l * 0.3); g.lineTo(x + w * 0.84, Y - 0.8 * z - l * 0.85); g.stroke(); } },
    // A piece of the painted picture itself, cut out once along its edge and leaned about the line it hangs from (or stands on).
    sway(g, it, k, T, p, s, base, paint) {
      const z = g.getTransform(), done = it.cut && it.scale === s; if (!done) { const c = it.at.map(q => cut(q, s, base, paint)); if (c.includes(null)) return; it.cut = c; it.scale = s; }
      g.globalAlpha = 1; for (const [i, q] of it.at.entries()) { const [x0, y0, w, h] = q.box, far = max(abs(y0 - q.pivot), abs(y0 + h - q.pivot)), m = q.amp * k * wave(T, it.secs || 5.4, p + i * (it.step ?? 0.17)); g.translate(0, q.pivot); g.transform(1, 0, m / far * (y0 + h / 2 > q.pivot ? 1 : -1), q.sag ? 1 + q.sag * k * (0.5 + 0.5 * wave(T, 5, p)) : 1, 0, 0); g.drawImage(it.cut[i], x0, y0 - q.pivot, w, h); g.setTransform(z); }
    }
  };
  // q: { d: its outline, box: what to copy, pivot, amp, line: a width, when d is a line and not an outline }
  function cut(q, s, base, paint) {
    if (!paint && !base) return null; const [x0, y0, w, h] = q.box, c = sheet(w * s, h * s), k = c.getContext('2d'), m = sheet(w * s, h * s), n = m.getContext('2d'), fit = g => g.setTransform(s, 0, 0, s, -x0 * s, -y0 * s); fit(k); fit(n);
    if (paint) paint(k); else { k.setTransform(1, 0, 0, 1, 0, 0); k.drawImage(base, -(round(8 * s) + x0 * s), -(round(58 * s) + y0 * s)); }
    n.lineJoin = n.lineCap = 'round'; const d = new Path2D(q.d); if (!q.line) n.fill(d); n.lineWidth = q.line || 2; n.stroke(d); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'destination-in'; k.drawImage(m, 0, 0); return c;
  }

  // ---- what each building has. On furniture: b's own look and size, 0,0 its top left corner. Gives [kind, x, y, reach, what] or nothing.
  const part = (d, box, pivot, amp, more) => ({ d, box, pivot, amp, ...more }), sway = (x, y, r, at, more) => ['sway', x, y, r, { at: Array.isArray(at) ? at : [at], ...more }], at = (b, i) => b.w > b.h ? [b.w * (i + 0.5) / 4, b.h / 2 - 13] : [b.w / 2, b.h * (i + 0.5) / 4 - 13];
  const flames = (x, y, list) => ['flames', x, y, 16, { at: list.map(([a, b, r]) => [x + a, y + b, r]) }], steam = (x, y, more) => ['steam', x, y - 9, 13, { x, y, ...more }], box4 = (x, y, w, h) => `M${x} ${y} h${w} v${h} h${-w}Z`;
  const PIECES = {
    hotel: { 2: (w, h) => sway(w / 2, -4, 34, part(`M${w / 2 - 5} 15 L-3 14 L-3 -10 L12 -26 H${w - 12} L${w + 3} -10 V14 L${w / 2 + 5} 15Z`, [-4, -28, w + 8, 44], 16, 1.4), { secs: 6.4 }), 3: (w, h) => steam(w * 0.18, h * 0.55), 5: (w, h) => flames(w - 9, h - 61, [[-6, 0, 1.6], [0, -3, 1.6], [6, 0, 1.6]]) },
    museum: { 0: (w, h) => ['sheen', w / 2, 14, 26, { x: 5, y: -8, w: w - 10, h: h - 9 }], 3: (w, h) => { const d = `M7 ${h - 9.6} Q${w / 2} ${h - 2} ${w - 7} ${h - 9.6}`; return sway(w / 2, h - 8, 30, part(d, [2, h - 13, w - 4, 12], h - 12, 0.5, { line: 5, sag: 0.16 })); }, long: b => ['sheen', b.w / 2, b.h / 2 - 13, 40, { x: 7, y: -7, w: b.w - 14, h: b.h - 12 }] },
    factory: { 3: w => steam(w - 11, -32, { rgb: '236,226,222', a: 0.72, size: 1.2, lean: 5 }), 5: w => sway(w / 2, -20, 24, [0.27, 0.73].map(u => part(box4(w * u - 4, -25, 8, 11), [w * u - 5, -26, 10, 12], -14, 0.8)), { secs: 3.8, step: 0.31 }), long: b => { const [x, y] = at(b, 2); return steam(x + 8.8, y - 9, { rgb: '240,234,226', a: 0.66, size: 0.9, lean: 4 }); } },
    ship: { 5: w => { const x = w / 2; return sway(x, -16, 32, part(`M${x - 27} 2 C${x - 22} -20 ${x - 8} -32 ${x - 2.6} -36 A2.6 2.6 0 1 1 ${x + 2.6} -36 C${x + 8} -32 ${x + 22} -20 ${x + 27} 2 L${x + 18} -2 L${x + 9} 3 L${x} -1 L${x - 9} 3 L${x - 18} -2Z`, [x - 30, -41, 60, 46], 3, 1.4), { secs: 6.2 }); }, long: b => { const [x, y] = at(b, 1); return steam(x - 1, y - 9, { rgb: '176,212,232', a: 0.75, size: 0.85, lean: -4 }); } },
    theatre: { 0: (w, h) => sway(w / 2, 20, 34, [0, 2, 4].map(i => { const x = 11 + i * (w - 22) / 4, H = h + 6 - (i % 2) * 8; return part(`M${x - 4.6} -18 Q${x} -23 ${x + 4.6} -18 L${x + 7.6} ${-18 + H} Q${x} ${-14 + H} ${x - 7.6} ${-18 + H}Z`, [x - 10, -23, 20, H + 9], -20, 1.6); }), { step: 0.09 }), 1: w => ['haze', w / 2, -24, 30, { x: w / 2, y: -28, w: 62, h: 40 }], long: b => { const [x, y] = at(b, 3); return sway(x + 11, y - 10, 14, part(`M${x + 5} ${y - 4.4} C${x + 12} ${y - 6} ${x + 16} ${y - 12} ${x + 14} ${y - 18}`, [x + 1, y - 23, 20, 22], y - 3, 2, { line: 5 }), { secs: 4.4 }); } },
    // Its long tables are left alone: all three heights share one kept picture, so there is no telling which is showing.
    palace: {}, palace0: { 1: w => PIECES.palace2[5](w), 5: w => PIECES.palace2[5](w) },
    palace1: { 0: w => steam(w - 18, -22), 3: () => steam(16, -8, { size: 0.9 }), 5: w => steam(w / 2, -38, { a: 0.72 }) },
    palace2: { 5: w => sway(w / 2, -8, 30, part(`M${w / 2 - 10} 5 L5 3 L8 -16 L22 -30 H${w - 22} L${w - 8} -16 L${w - 5} 3 L${w / 2 + 10} 5Z`, [2, -33, w - 4, 40], 6, 1.5), { secs: 6.6 }) },
    palace3: { 1: w => ['bubbles', w / 2 - 6, -10, 18, { x: w / 2 - 4, y: 0, w: 30, h: 20 }], 5: w => steam(w / 2 - 21, 13, { size: 0.8, rgb: '176,196,226' }) },
    wedding: { 5: w => sway(w * 0.8, 2, 24, part(`M${w * 0.62} -22 C${w * 0.95} -24 ${w} 0 ${w - 3} 24 H${w * 0.66} C${w * 0.59} 16 ${w * 0.58} 0 ${w * 0.62} -22Z`, [w * 0.52, -26, w * 0.54, 52], -22, 1.3), { secs: 5.8 }), long: b => flames(...at(b, 2), [[-9, -19.4, 1.8], [0, -23.4, 1.8], [9, -19.4, 1.8]]) },
    library: { 1: w => ['page', w / 2, 28, 18, { x: w / 2, y: 28 }], 4: (w, h) => steam(w - 9, h - 44), long: b => { const [x, y] = at(b, 3); return ['page', x, y, 18, { x, y }]; } },
    studio: { 2: (w, h) => ['needle', w / 2, 0, 26, { face: '#ffe9b0', c: INK, over: 1, col: true, at: [] }], 5: (w, h, col) => col === 1 ? null : sway(w - 10, -18, 20, part(`M${w - 11} -7 L${w - 27} -13 L${w - 20} -27 H${w + 2} L${w + 9} -13 L${w - 7} -7Z`, [w - 30, -29, 42, 24], -7, 1.4), { secs: 6 }), long: b => { const [x, y] = at(b, 3); return steam(x + 12, y - 6, { size: 0.9 }); } }
  };
  // On the back wall, by the building's look for that height: 1 low, 2 middle, 3 high, as in stages.js, palace.js, studio.js and the rest. n: which floor; free: clear of the stairs.
  const drape = (x, half, a, b, foot, d) => { const e = x + d * half, i = x + d * half * 0.25, y = a + (foot - a) * 0.58, l = min(e - d * 9, e + d * 5); return part(`M${e + d * 3} ${a} L${i} ${a} C${i + d} ${a + (foot - a) * 0.45} ${e - d * 5} ${a + (foot - a) * 0.5} ${e - d * 3} ${b} L${e + d * 3} ${b}Z`, [l, y, 14, b + 2 - y], y, 1.3); };
  const drapes = (x, ...q) => sway(x, -18, 28, [-1, 1].map(d => drape(x, ...q, d)), { step: 0.23 }), dust = (at, y = 26, x = min(322, max(38, at))) => ['dust', x, y, 30, { x, y, w: 46, h: 74 }], ball = (x, y, r, more = '') => `M${x - r} ${y} A${r} ${r} 0 1 1 ${x + r} ${y} A${r} ${r} 0 1 1 ${x - r} ${y}Z${more}`;
  const bay = (f, half, one) => (n, free, i) => BAYS.filter(x => free(x, half)).map(x => one(x, BAYS.indexOf(x) + n, n)).filter(Boolean), lamps = (list, one, half = 9) => (n, free) => list.filter(x => free(x, half)).map(x => one(x, n)), dusty = lamps(LAMPS, x => dust(x));
  const WALLS = {
    hotel: { 1: [dusty], 2: [bay(0, 12, (x, i, n) => (BAYS.indexOf(x) + n % 2) % 2 ? null : drapes(x, 20, -44, -8, -10)), dusty], 3: [dusty] },
    museum: { 1: [(n, free) => FIVE.filter((x, i) => free(x, 14) && (i + n) % 4 === 0).map(x => dust(x, 18)), (n, free) => FIVE.filter((x, i) => free(x, 14) && (i + n) % 4).map(x => dust(x, 8))], 2: [lamps(FIVE, x => dust(x, 18), 14)], 3: [(n, free) => FIVE.filter((x, i) => free(x, 15) && i % 2).map(x => dust(x, 24))] },
    factory: {
      1: [bay(0, 15, (x, i, n) => i % 4 === 1 ? ['needle', x + 6, -25, 16, { face: '#f6ecd2', c: '#b3283d', at: [[x + 3, -29, 4.8, -0.6 - n * 0.3], [x + 14, -17, 3, -2]] }] : i % 4 === 0 ? ['haze', x, -20, 24, { x, y: -20, w: 44, h: 38, rgb: '255,150,70' }] : null), dusty], 2: [dusty],
      3: [bay(0, 15, (x, i) => i % 2 ? ['hand', x, -28, 16, { x, y: -28, r: 11, c: '#f29a86' }] : null), lamps(LAMPS, x => sway(x, -30, 16, part(`M${x - 1} -46 h2 V-39 C${x + 13} -39 ${x + 13} -20 ${x + 3} -17.6 H${x - 3} C${x - 13} -20 ${x - 13} -39 ${x - 1} -39Z`, [x - 14, -47, 28, 32], -46, 0.9), { secs: 6.8 }))]
    },
    ship: {
      1: [(n, free) => FIVE.filter((x, i) => free(x, 14) && !(i % 2)).map(x => ['bubbles', x, -27, 16, { x, y: -18, w: 13, h: 18 }]), (n, free) => FIVE.filter((x, i) => free(x, 14) && i % 2 && (i + n) % 4 === 1).map(x => ['needle', x - 8, -27, 14, { face: '#f6ecd2', c: '#b3283d', at: [[x - 8, -27, 5, -1 - n * 0.3], [x + 10, -29, 3.6, -2.4]] }])],
      2: [(n, free) => FIVE.filter((x, i) => free(x, 14) && !(i % 2)).map(x => { const s = (n - 4) * 1.6; return ['sea', x, -24, 16, { c: '#ffd99a', at: [[x + 2, -23.4 + s, 5], [x - 3, -21.6 + s, 4], [x + 2.6, -20.2 + s, 4], [x - 1, -18.6 + min(s, 1), 5]] }]; })],
      3: [(n, free, F) => { const m = F.stairs.x > 180 ? 106 : 254, h = -28 + (n - 7) * 1.6; return [['sea', m, -20, 20, { c: '#fff0c4', t: 0.8, at: [1, 2, 3, 4, 5, 6].map(i => [m, h + 1.8 + i * 1.6, 4 + i * 1.7]).filter(q => q[1] < -15.5) }]]; }, (n, free, F) => { const h = -28 + (n - 7) * 1.6; return [36, 180, 324].filter(x => free(x, 24)).map(x => ['sea', x, -20, 20, { c: '#9fc0f0', t: 0.7, at: [0, 1, 2, 3, 4].map(i => [x + (hash(x + i) - 0.5) * 34, h + 2.6 + i * 2.2, 6]).filter(q => q[1] < -15.5) }]); }]
    },
    theatre: {
      1: [bay(0, 14, (x, i) => i % 4 === 2 ? sway(x, -26, 20, [[-9, -20, -13, -5], [9, -14, 4, 13]].map(([k, y, a, b]) => part([a, b].map(q => box4(x + q - 0.8, -46, 1.6, y - 2 + 46)).join('') + `M${x + k - 2} ${y - 7} H${x + k + 2} C${x + k + 9} ${y} ${x + k + 7} ${y + 6} ${x + k} ${y + 6} C${x + k - 7} ${y + 6} ${x + k - 9} ${y} ${x + k - 2} ${y - 7}Z`, [x + k - 10, -47, 20, y + 55], -46, 1.6)), { secs: 6.2, step: 0.12 }) : null), dusty], 2: [dusty],
      3: [bay(0, 6, x => sway(x, -18, 28, [-1, 1].map(d => drape(x, 25, -46, -12, -12, d)), { step: 0.23 })), dusty]
    },
    palace: {
      1: [bay(0, 18, (x, i) => { const X = x + (x === 22 ? 4 : x === 338 ? -4 : 0); return i % 4 === 1 ? sway(X, -26, 24, [[-15, -22, 5.6], [0.6, -20, 8], [16, -23, 5]].map(([k, y, r]) => part(ball(X + k, y, r, box4(X + k - 0.6, -41, 1.2, y - r + 43)), [X + k - r - 3, -42, r * 2 + 6, y + r + 45], -41, 1.4)), { step: 0.13 }) : null; }), dusty],
      2: [lamps(LAMPS, x => flames(x, -28, [[-11, -9, 1.9], [0, -16, 1.9], [11, -9, 1.9]]), 14)],
      3: [bay(0, 16, (x, i) => { if (!(i % 2)) return null; const X = x + (x === 22 ? 3 : x === 338 ? -3 : 0); return sway(X, -18, 28, [-1, 1].map(k => part(`M${X + k * 13} -23 L${X + k * 22} -23 L${X + k * 21} -8 H${X + k * 14} C${X + k * 14.6} -14 ${X + k * 14} -18 ${X + k * 13} -23Z`, [min(X + k * 11, X + k * 24), -22, 13, 16], -22, 1.6)), { step: 0.23 }); }), lamps(LAMPS, x => flames(x, -28, [[-11, -9, 1.9], [0, -16, 1.9], [11, -9, 1.9]]))]
    },
    wedding: {
      1: [lamps(LAMPS, x => sway(x, -30, 18, part(ball(x, -30, 9.6, box4(x - 0.6, -46, 1.2, 7) + box4(x - 0.9, -22, 1.8, 5)), [x - 12, -47, 24, 32], -46, 0.9), { secs: 6.4 }))],
      2: [lamps(LAMPS, x => flames(x, -30, [[-9, -11.6, 1.85], [0, -10.6, 1.85], [9, -11.6, 1.85]])), bay(0, 13, (x, i) => i % 2 ? drapes(x, 21, -45, -7, -10) : null)],
      3: [bay(0, 13, (x, i) => i % 3 !== 1 ? drapes(x, 22, -46, -7, -10) : null), dusty]
    },
    library: { 1: [dusty], 2: [(n, free) => LAMPS.filter((x, i) => free(x, 11) && !((i + n) % 2)).map(x => dust(x)), bay(0, 18, x => dust(x, 18))], 3: [dusty] },
    studio: {
      1: [(n, free) => FIVE.length && [36, 126, 234, 324].filter((x, i) => free(x, 16) && (i + n) % 4 === 2).map(x => ['hand', x, -30, 16, { x, y: -30, r: 9.6, c: '#d9702c' }]), lamps([81, 180, 279], x => dust(x), 19)], 2: [lamps([79, 180, 281], x => dust(x), 19)],
      3: [(n, free) => [34, 128, 232, 326].filter((x, i) => free(x, 22) && !((i + n) % 2)).map(x => sway(x, -34, 18, part(`M${x - 2.6} -24.6 L${x - 9} -40 H${x + 9} L${x + 2.6} -24.6Z`, [x - 12, -42, 24, 18], -24.4, 1.5), { secs: 6 })), lamps([81, 180, 279], x => dust(x), 19)]
    }
  };

  // ---- which of them, for one floor: worked out once
  const list = a => Array.isArray(a) ? a.filter(Boolean) : [], seedOf = (run, F) => ((+run.seed || 1) % 9973) * 7.13 + (F.f || 0) * 31.7 + String(run.loc).length * 3.1;
  function wanted(run) {
    const F = run.floor, loc = run.loc, n = F.f || 1, out = [], seed = seedOf(run, F), look = b => (PIECES[loc === 'palace' && root.Palace ? loc + root.Palace.of(F) : loc] || {})[b.look];
    if (F.lift || !F.stairs) return []; const loot = list(F.loot), things = [F.safe, F.panel, F.sw, F.cart, F.folk, ...list(F.vents), ...list(F.plinths), ...list(F.barrels), ...list(F.cams), F.stunt].filter(q => q && q.x > 0);
    for (const b of list(F.blocks)) {
      const f = look(b); if (!f || b.art || (b.look !== 'long' && b.h !== 56) || loot.some(l => l.x > b.x - 4 && l.x < b.x + b.w + 4 && l.y > b.y - 14 && l.y < b.y + b.h + 4 && (l.on || b.look !== 'long'))) continue;
      const q = b.look === 'long' ? f(b) : f(b.w, b.h, (b.col || 0) % 3); if (!q) continue; const [kind, x, y, r, it] = q; out.push({ kind, x, y, r, ...{ it }, b });
      if (it.col) it.at = [0, 1, 2].map(i => [16 + i * (b.w - 16) / 3, 4, [8.06, 7.07, 8.06][(i + (b.col || 0)) % 3], Math.atan2(-7, [-4, 1, 4][(i + (b.col || 0)) % 3]), 1.2]);
    }
    const plain = F.kind !== 'show' && F.kind !== 'top' && n < 10 && !F.way, W = plain && root.Stages && (WALLS[loc] || {})[root.Stages.of(F)], sx = F.stairs.x, free = (x, half = 9) => abs(x - sx) > 27 + half, side = sx > 180 ? -1 : 1;
    if (W) for (const f of W) for (const [kind, x, y, r, it] of f(n, free, F)) { if (kind !== 'dust' && F.tune || kind === 'dust' && (x - sx) * side > 0 && (x - sx) * side < 190) continue; /* the words by the stairs */ if (!(x + r * 0.6 > sx - 30 && x - r * 0.6 < sx + 30)) out.push({ kind, x, y, r, it, b: null }); }
    const X = q => q.x + (q.b ? q.b.x : 0), Y = q => q.y + (q.b ? q.b.y : 0), near = (q, l, d) => abs(l.x - X(q)) < d + q.r * 0.7 && abs(l.y - (l.on ? 13 : 0) - Y(q)) < d + q.r * 0.7, most = hash(seed) < 0.5 ? 3 : 4, got = [], left = out.filter(q => !loot.some(l => near(q, l, 14)) && !things.some(l => near(q, l, 16)));
    left.forEach((q, i) => { q.rank = hash(seed + X(q) * 1.7 + Y(q) * 0.37) + (q.kind === 'dust' ? 0.9 : q.kind === 'haze' ? 0.4 : 0); q.p = hash(seed + X(q) + Y(q) * 2.3); });
    while (got.length < most && left.length) { left.forEach(q => { q.now = q.rank + got.filter(o => o.kind === q.kind).length * 0.7; }); left.sort((a, b) => a.now - b.now); const q = left.shift(); if (got.every(o => Math.hypot(X(o) - X(q), Y(o) - Y(q)) > FAR) && !(q.kind === 'dust' && got.some(o => o.kind === 'dust'))) got.push(q); }
    return got;
  }

  // ---- a torch or a camera nearby: that one settles until the light has gone
  const EDGE = 22, turn = a => { a %= TAU; return a > PI ? a - TAU : a < -PI ? a + TAU : a; };
  function lit(F, x, y, r) {
    const C = root.Core; for (const [who, cam] of [[list(F.guards), 0], [list(F.cams), 1]]) for (const d of who) { if (!(d.see > 0) || (cam ? d.rest > 0 || F.dark > 0 : d.mode === 'sleep')) continue; const see = F.dark > 0 && !cam ? d.see * 0.5 : d.see, D = Math.hypot(x - d.x, y - d.y); if (D > see + r + EDGE) continue; if (D < r + EDGE) return true; const a = abs(turn(Math.atan2(y - d.y, x - d.x) - (d.dir || 0))) - 0.5; if (a < 0 || (a < 1.5 && D * sin(a) < r + EDGE)) return true; }
    if (!(F.dark > 0) && C && C.spotAt) for (const s of list(F.spots)) { const q = C.spotAt(s, F.t || 0); if (Math.hypot(q.x - x, q.y - y) < s.r + r + 10) return true; } return false;
  }
  const covered = (F, q, x, y) => list(F.loot).some(l => abs(l.x - x) < q.r * 0.7 + 14 && abs(l.y - (l.on ? 13 : 0) - y) < q.r * 0.7 + 14);
  const alarmed = (F, q, x) => !q.b && (F.stage || F.mood) && (F.stairs.x > 180 ? x < 80 : x > 280); // the building's own warnings hang there

  const floors = new WeakMap();
  function state(run, t) { const F = run.floor; let s = floors.get(F); if (!s) floors.set(F, s = { list: wanted(run).map(q => ({ ...q, k: 0, to: 0 })), t, T: 0, look: 0 }); const dt = min(0.05, max(0, t - s.t)) || 0; s.t = t; s.T += dt; s.dt = dt; return s; }
  // base: the kept picture of the floor and its back wall, or nothing when it is not at hand.
  function add(g, draw, run, t, view, base) {
    if (!root.document || !view || view.still || view.bare || !run.floor || !(root.Deco && root.Deco.on) || (g.canvas && g.canvas.width < 2)) return; const F = run.floor, s = state(run, +t || 0); if (!s.list.length) return; const off = root.Feel && root.Feel.spare === false; s.look -= s.dt; const see = s.look <= 0; if (see) s.look = 0.12;
    for (const q of s.list) {
      const b = q.b, x = q.x + (b ? b.x : 0), y = q.y + (b ? b.y : 0); if (off) q.to = 0; else if (see) q.to = lit(F, x, y, q.r * 0.8) || covered(F, q, x, y) || alarmed(F, q, x) ? 0 : 1; q.k += max(-s.dt * 2.6, min(s.dt * 1.1, q.to - q.k)); if (q.k < 0.01) continue;
      draw(b ? b.y + b.h + 0.05 : -3, () => { g.save(); g.imageSmoothingQuality = 'low'; if (b) g.translate(b.x, b.y); const k = q.k * q.k * (3 - 2 * q.k); DRAW[q.kind](g, q.it, k, s.T, q.p, min(3, max(1, view.s || 1)), base, b ? c => paint(c, run, b) : null); g.restore(); });
    }
  }
  // The piece as it is kept already, at its own top left corner.
  function paint(k, run, b) { const B = { ...b, x: 0, y: 0 }, P = root.Scenery.PLACES[run.loc]; if (b.look === 'long') root.Deco.painted(k, run.loc + 'long', B, 0, c => root.Rooms.long[run.loc](c, b.w, b.h)); else P.blocks[b.look](k, B, 0); }
  root.Breath = { add, wanted, state, lit, KINDS: Object.keys(DRAW) };
  if (typeof module !== 'undefined') module.exports = root.Breath;
})(globalThis);
