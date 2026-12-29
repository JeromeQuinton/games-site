// Props of the chain-reaction floor, first half: chandeliers and their ropes, the dessert trolley, the wedding cake, the champagne pyramid.
// Every costly piece is painted and inked once for each size, then only copied. Nothing here writes to the thing it draws, and nothing is left to chance: variety comes from o.k.
((root) => {
  const D = root.Deco, { part, stroke: L, grad, gold, oval, box, fan } = D, INK = '#1c1019', TAU = Math.PI * 2, { sin, cos, PI, min, max, abs } = Math, G = '#e3b768', FLAT = 0.25;
  const P = (g, d, c, marks) => part(g, d, c, marks, 0), lerp = (a, b, u) => a + (b - a) * u, clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, ease = u => u * u * (3 - 2 * u), noise = (i, k = 0) => { const v = sin(i * 12.9898 + k * 78.233 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const gone = o => o.secs ? clamp(1 - o.t / o.secs) : 1, at = (g, x, y, a, f, sx = 1, sy = sx) => { g.save(); g.translate(x, y); if (a) g.rotate(a); if (sx !== 1 || sy !== 1) g.scale(sx, sy); f(g); g.restore(); };

  // ---- pictures. PICS[name] = [left, top, width, height, draw, ink line, under, over]
  const PICS = {}, kept = new Map(); let Z = 2;
  const measure = g => { const m = g.getTransform(); Z = min(5, max(1, Math.ceil(Math.hypot(m.a, m.b) * 4 - 0.01) / 4)); };
  function pic(name) {
    let sizes = kept.get(name); if (!sizes) kept.set(name, sizes = new Map()); const had = sizes.get(Z); if (had) return had;
    const [x, y, w, h, draw, e, under, over] = PICS[name], s = Z, make = () => { const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); return c; }, aim = c => { const k = c.getContext('2d'); k.setTransform(s, 0, 0, s, -x * s, -y * s); return k; };
    const raw = make(); draw(aim(raw)); let c = raw; if (e) { c = make(); D.ink(c, raw, e, null, s); }
    if (under || over) { const all = make(), k = aim(all); if (under) under(k); k.drawImage(c, x, y, c.width / s, c.height / s); if (over) over(k); c = all; }
    if (sizes.size > 2) sizes.delete(sizes.keys().next().value); sizes.set(s, c); return c;
  }
  const stamp = (g, name) => { const p = PICS[name], c = pic(name); g.drawImage(c, p[0], p[1], c.width / Z, c.height / Z); };
  const put = (g, name, x, y, a = 0, sx = 1, sy = sx) => { g.save(); g.translate(x, y); if (a) g.rotate(a); if (sx !== 1 || sy !== 1) g.scale(sx, sy); stamp(g, name); g.restore(); };
  PICS.shade = [-50, -50, 100, 100, k => { const q = k.createRadialGradient(0, 0, 4, 0, 0, 49); q.addColorStop(0, 'rgba(6,3,12,1)'); q.addColorStop(0.55, 'rgba(6,3,12,.82)'); q.addColorStop(1, 'rgba(6,3,12,0)'); k.fillStyle = q; k.fillRect(-50, -50, 100, 100); }, 0];
  const shade = (g, x, y, a, b, dark) => { const was = g.globalAlpha; g.globalAlpha = was * dark; const c = pic('shade'); g.drawImage(c, x - a, y - b, a * 2, b * 2); g.globalAlpha = was; };

  // ================ CHANDELIER. Its pictures hang from 0,0, the brass cap.
  const HANG = { false: { top: 158, H: 63, wide: 36, hoops: [[32, 31, 8, 7]] }, true: { top: 196, H: 101, wide: 61, hoops: [[29, 29, 7.4, 7], [62, 55, 13.5, 11]] } };
  for (const h of Object.values(HANG)) {
    h.candles = []; h.drops = [];
    h.hoops.forEach(([y, a, b, n], j) => { for (let i = 0; i < n; i++) { const q = -PI / 2 + PI * 2 * (i + 0.5) / n; h.candles.push([cos(q) * a, y + sin(q) * b, sin(q)]); } const m = j ? 13 : 9; for (let i = 0; i < m; i++) { const q = 0.06 + (PI - 0.12) * i / (m - 1); h.drops.push([cos(q) * a, y + sin(q) * b + 2.6, 0.9 + (i % 2 ? 0 : 0.35)]); } });
    h.candles.sort((a, b) => a[1] - b[1]);
  }
  const beads = (g, x0, y0, x1, y1, bx, by, n, r) => { const pt = u => [(1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * bx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * by + u * u * y1]; for (let i = 0; i <= n; i++) { const [x, y] = pt(i / n); oval(g, x, y, r + 0.35, r + 0.35, '#7f9fb2'); oval(g, x, y, r, r, i % 3 ? '#eef8fb' : '#ffe9b0'); oval(g, x - r * 0.3, y - r * 0.35, r * 0.4, r * 0.4, '#ffffff'); } };
  const candle = g => { P(g, 'M-4.2 0 C-4 3 4 3 4.2 0Z', '#a87434'); oval(g, 0, 0, 4.2, 1.5, '#fbe7b2'); box(g, -2.1, -10, 4.2, 10.4, 0.8, grad(g, -2, 0, 2, 0, '#fffdf2', '#f4e4c0', '#c9a67c')); P(g, 'M-2.1 -9 C-2.6 -5 -1.4 -4 -1 -8Z', '#ffffff'); };
  const crystal = g => { P(g, 'M0 -0.4 L2.7 5.4 C3.3 8.6 -3.3 8.6 -2.7 5.4Z', grad(g, -3, 0, 3, 8, '#ffffff', '#cfeaf4', '#7fb0c8'), [['M0 0 L0.6 8 L3.4 7 L2.7 5Z', '#5f94b0aa'], ['M-1.2 4 L-0.6 6.6', '#ffffff', 1]]); };
  PICS.drop = [-5, -3, 10, 14, crystal, 0.7];
  PICS.flame = [-13, -20, 26, 30, k => { const q = k.createRadialGradient(0, -6, 0, 0, -6, 13); q.addColorStop(0, 'rgba(255,214,120,.75)'); q.addColorStop(0.4, 'rgba(255,180,70,.26)'); q.addColorStop(1, 'rgba(255,160,50,0)'); k.fillStyle = q; k.fillRect(-13, -19, 26, 26); P(k, 'M0 -12 C4 -6.6 3.4 -1.4 0 -1.2 C-3.4 -1.4 -4 -6.6 0 -12Z', '#ff9c34'); P(k, 'M0 -9.4 C2.6 -5.6 2.2 -2 0 -1.8 C-2.2 -2 -2.6 -5.6 0 -9.4Z', '#fff3b8'); }, 0];
  const RIM = (g, y, a, b, back) => { const arc = (w, c, dy = 0) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.ellipse(0, y + dy, a, b, 0, back ? PI : 0, back ? TAU : PI); g.stroke(); }; if (back) { arc(3.6, '#6b431b'); arc(1.6, '#a87434', -1); return; } arc(6.4, INK); arc(5, gold(g, -a, 0, a, 0)); arc(1, '#fff3cf', -1.7); arc(1, '#7a5226', 1.7); for (let i = 1; i < 12; i++) { const q = PI * i / 12; oval(g, cos(q) * a, y + sin(q) * b + 0.2, 1, 0.9, i % 2 ? '#a3233a' : '#17606c'); } };
  function frame(g, big) {
    const h = HANG[big], low = h.hoops[h.hoops.length - 1], [y, a, b] = low, end = h.H - 9;
    for (const c of h.hoops) RIM(g, c[0], c[1], c[2], true);
    for (const [x, cy, q] of h.candles) if (q < -0.1) at(g, x, cy - 1, 0, candle, 0.86);
    // the glass basket under the lowest hoop
    P(g, `M${-a + 3} ${y + 2} C${-a * 0.8} ${y + (end - y) * 0.75} ${-a * 0.3} ${end} 0 ${end} C${a * 0.3} ${end} ${a * 0.8} ${y + (end - y) * 0.75} ${a - 3} ${y + 2} C${a * 0.6} ${y + b} ${-a * 0.6} ${y + b} ${-a + 3} ${y + 2}Z`, grad(g, -a, y, a * 0.6, end, '#fffbe6', '#cfe6ea', '#7f9fb6'), [[`M${-a} ${y + 4} C${-a * 0.7} ${end - 6} -4 ${end} 0 ${end + 3} L${a} ${end} L${a} ${y}Z`, '#ffe2a03a']]);
    for (const k of [-0.75, -0.4, 0, 0.4, 0.75]) beads(g, a * k, y + b * Math.sqrt(1 - k * k), 0, end, a * k * 0.9, end - 2, big ? 9 : 6, big ? 1.5 : 1.25);
    // the stem, then the strings from the cap out to the hoops
    P(g, `M-2.4 4 H2.4 L3 ${y * 0.3} C7 ${y * 0.4} 7 ${y * 0.55} 2.6 ${y * 0.62} L2.6 ${y * 0.72} C8 ${y * 0.8} 6 ${y} 3 ${y + 4} H-3 C-6 ${y} -8 ${y * 0.8} -2.6 ${y * 0.72} L-2.6 ${y * 0.62} C-7 ${y * 0.55} -7 ${y * 0.4} -3 ${y * 0.3}Z`, gold(g, -6, 0, 6, y * 0.4), [[`M-3 ${y * 0.36} V${y * 0.56} M-3.4 ${y * 0.8} V${y * 0.95}`, '#fff6d8', 1.3]]);
    let from = 5, r0 = 7; for (const [hy, ha, hb] of h.hoops) { for (const k of [-0.98, -0.62, -0.24, 0.24, 0.62, 0.98]) beads(g, k * r0, from, ha * k, hy + hb * Math.sqrt(1 - k * k) - 2, ha * k * 0.42, lerp(from, hy, 0.72), big && hy > 40 ? 11 : 9, 1.15); from = hy + 4; r0 = ha * 0.8; }
    for (const c of h.hoops) { RIM(g, c[0], c[1], c[2], false); for (const [x, cy, q] of h.candles) if (q >= -0.1 && abs(cy - c[0]) <= c[2] + 0.1) at(g, x, cy - 2, 0, candle, 1); }
    // cap, with a deco fan, and the ring that holds it
    g.strokeStyle = G; g.lineWidth = 2; g.beginPath(); g.arc(0, -3.4, 2.8, 0, TAU); g.stroke(); P(g, 'M-3 -1 H3 L5 2 C10 3 11 6 9.6 8.6 H-9.6 C-11 6 -10 3 -5 2Z', gold(g, -9, 0, 9, 6), [['M-8.6 7.6 H8.6', '#7c1a2c', 1.6], ['M-6 4 L-3 2', '#fffbe6', 1.4]]);
    at(g, 0, end - 1, 0, k => { oval(k, 0, 0, 3.4, 2.4, '#a87434'); oval(k, -0.6, -0.6, 2.4, 1.4, '#fbe7b2'); crystal(k); }, 1.15);
  }
  const lit = (g, big) => { for (const [x, y, q] of HANG[big].candles) put(g, 'flame', x, y - (q < -0.1 ? 9.4 : 12)); };
  for (const big of [false, true]) {
    const h = HANG[big], box4 = [-h.wide - 10, -10, h.wide * 2 + 20, h.H + 16];
    PICS['frame' + big] = [...box4, k => frame(k, big), 1]; PICS['whole' + big] = [...box4, k => { frame(k, big); for (const [x, y, s] of h.drops) at(k, x, y, 0, crystal, s); }, 1, null, k => lit(k, big)];
  }
  PICS.chain = [-5, -56, 10, 58, k => { for (let i = 0; i < 9; i++) { k.strokeStyle = i % 2 ? '#a87434' : '#f0cf8a'; k.lineWidth = i % 2 ? 1.8 : 1.6; k.beginPath(); k.ellipse(0, -3 - i * 5.6, i % 2 ? 0.7 : 2.1, 3.5, 0, 0, TAU); k.stroke(); } }, 0.8, null, k => { k.globalCompositeOperation = 'destination-out'; k.fillStyle = grad(k, 0, -56, 0, -12, '#000', '#0000'); k.fillRect(-5, -56, 10, 44); }];
  // The wreck: no hoop, arms flopped over, candles gone soft.
  const ARMS = { false: [[-25, -9, -0.9, 1], [25, -8, 0.8, 1], [-15, -1, -0.5, -1], [13, 1, 0.55, 1], [2, -20, 0.3, -1]], true: [[-48, -13, -1, 1], [47, -11, 0.9, 1], [-33, -27, -0.7, -1], [31, -25, 0.5, 1], [-28, 0, -0.5, -1], [25, 2, 0.6, 1], [-4, -36, -0.2, 1]] };
  const limp = (g, a, w) => at(g, 0, 0, a, k => { const d = `M0 0 V-6.4 C0 -11 ${w * 3} -12.4 ${w * 10} -10.6`; P(k, 'M-4.6 0 C-4 3.4 4 3.4 4.6 0Z', '#a87434'); oval(k, 0, 0, 4.6, 1.7, '#fbe7b2'); L(k, `M${w * 9.6} -10.6 L${w * 12.6} -9.4 l${w * 0.6} 1.6`, INK, 1.4); k.lineCap = 'butt'; for (const [c, q] of [[INK, 5.4], ['#f6e6c2', 3.9]]) { k.strokeStyle = c; k.lineWidth = q; k.lineCap = 'butt'; k.lineJoin = 'round'; k.stroke(new Path2D(d)); } L(k, `M-1 -1 V-6.4 C-1 -9 ${w * 1.4} -11.4 ${w * 4} -11.9`, '#ffffff', 1.1); });
  function wreck(g, big) {
    const w = big ? 50 : 26, hub = big ? -14 : -9;
    for (let i = 0; i < (big ? 18 : 9); i++) { const q = noise(i, 3) * TAU, r = 0.8 + noise(i, 5) * 0.32; if (sin(q) > 0 && abs(cos(q)) < 0.62) continue; at(g, cos(q) * w * r, sin(q) * w * 0.2 * r - 1, noise(i, 7) * 6, crystal, 0.75 + noise(i, 9) * 0.5); }
    // its chain, in a heap over one side
    for (let i = 0; i < (big ? 13 : 8); i++) { const u = i / (big ? 13 : 8); at(g, w * (0.3 + u * 0.62), hub - 4 + sin(u * 7) * 4 + u * 10, u * 5 + (i % 2) * 0.8, k => { k.strokeStyle = i % 2 ? '#a87434' : '#f0cf8a'; k.lineWidth = 1.7; k.beginPath(); k.ellipse(0, 0, 3.6, i % 2 ? 1.2 : 2.2, 0, 0, TAU); k.stroke(); }); }
    const arms = ARMS[big]; for (const [x, y, a, c] of arms.slice().sort((p, q) => p[1] - q[1])) { const d = `M${x * 0.12} ${hub} C${x * 0.4} ${hub - 13} ${x * 0.9} ${hub - 12 + y * 0.4} ${x} ${y}`; L(g, d, INK, 5.6); L(g, d, '#8d5f2a', 4); L(g, d, '#f0cf8a', 1.5); at(g, x, y, 0, k => limp(k, a, c)); }
    // the glass basket, caved in, with the stem and its cap keeled over
    const m = big ? 1.75 : 1; at(g, 0, hub + 3 * m, 0, k => { part(k, 'M-13 2 L-14 -5 L-9 -3 L-6 -9 L-2 -4 L3 -8 L7 -3 L12 -6 L13 2 C8 9 -8 9 -13 2Z', grad(k, -12, -6, 10, 6, '#ffffff', '#cfe6ea', '#7f9fb6'), [['M-6 -9 L-3 6 M3 -8 L2 6 M-13 0 L-4 4 M12 -5 L6 5', '#5f94b0', 0.9]], 0.9); beads(k, -13, 1, 13, 1, 0, 12, 10, 1.25); }, m);
    at(g, -3 * m, hub - 1 * m, -0.95, k => { part(k, 'M-2.4 0 L-2.6 -5 C-7 -7 -6 -12 -2.4 -13 L-2 -18 H2 L2.4 -13 C6 -12 7 -7 2.6 -5 L2.4 0Z', gold(k, -6, 0, 6, -8), [['M-3.4 -11 V-7', '#fff6d8', 1.3]], 0.9); part(k, 'M-9.6 -17 C-11 -20 -9 -23 -4.6 -23.6 L-3 -26 H3 L4.6 -23.6 C9 -23 11 -20 9.6 -17Z', gold(k, -9, 0, 9, -20), [['M-8.6 -18.2 H8.6', '#7c1a2c', 1.6]], 0.9); k.strokeStyle = G; k.lineWidth = 1.8; k.beginPath(); k.arc(0, -28, 2.4, 0.6, 5.4); k.stroke(); }, m * 0.92);
    for (const [x, y, a, s] of big ? [[-15, 4, 1.2, 1.7], [12, 5, -1, 1.5], [38, 4, 1.7, 1.3]] : [[-7, 3, 1.3, 1.25], [8, 4, -1.1, 1.1]]) at(g, x, y, a, crystal, s);
  }
  for (const big of [false, true]) PICS['wreck' + big] = [big ? -72 : -46, big ? -68 : -46, big ? 144 : 92, big ? 86 : 58, k => wreck(k, big), 1, k => { oval(k, 1, 1, big ? 58 : 32, big ? 13 : 8, '#0603102e'); oval(k, 1, 1, big ? 50 : 27, big ? 10 : 6, '#06031066'); }, k => { k.globalAlpha = 0.6; for (const [x, y] of big ? [[-57, -14], [36, -34]] : [[-34, -10]]) L(k, `M${x} ${y} C${x - 5} ${y - 7} ${x + 6} ${y - 11} ${x} ${y - 18} C${x - 4} ${y - 23} ${x + 3} ${y - 26} ${x + 1} ${y - 30}`, '#e8e0ea', 1.6); k.globalAlpha = 1; }];

  function chandelier(g, o, t, still) {
    measure(g); const big = !!o.big, h = HANG[big], u = gone(o), mode = o.mode, w = h.wide, fall = h.top - h.H + 2;
    if (mode === 'done') return put(g, 'wreck' + big, 0, 0, 0, (o.k | 0) % 2 ? -1 : 1, 1);
    const tell = mode === 'tell' ? u : 0, go = mode === 'go' ? u * u : 0, k = (o.k || 0) * 1.7, live = !still, f = mode === 'go' ? 1 : tell;
    shade(g, 0, 0, lerp(w * 1.15, w * 0.86, f), lerp(w * 0.36, w * 0.25, f), lerp(0.42, 0.86, f));
    let a = live ? sin(t * 1.1 + k) * 0.012 + (o.wob || 0) * sin(t * 13 + k) * 0.03 : 0; if (mode === 'tell') a = live ? sin(u * 15) * (0.03 + u * 0.09) : 0.09 * u; if (mode === 'go') a = 0.09 * (1 - go);
    const was = g.globalAlpha; g.globalAlpha = was * (mode === 'idle' ? 0.55 : mode === 'tell' ? lerp(0.55, 1, min(1, u * 4)) : 1);
    g.save(); g.translate(0, -h.top - 46); if (mode !== 'go') { g.rotate(a); g.translate(0, 46); stamp(g, 'chain'); } else { g.translate(0, 46 + go * fall); g.rotate(a); g.save(); g.scale(1, 0.5); g.rotate(0.5); stamp(g, 'chain'); g.restore(); }
    if (mode === 'idle') stamp(g, 'whole' + big);
    else {
      stamp(g, 'frame' + big); h.drops.forEach(([x, y, s], i) => put(g, 'drop', x, y, mode === 'go' ? PI * go * (x < 0 ? 0.7 : -0.7) : -a * 1.6 + (live ? sin(t * 34 + i * 2.1) * 0.34 * u : 0), s));
      h.candles.forEach(([x, y, q], i) => put(g, 'flame', x, y - (q < -0.1 ? 9.4 : 12), mode === 'go' ? 0 : -a * 3, mode === 'go' ? 0.75 : 1, mode === 'go' ? 1 + go * 1.1 : 1 + (live ? sin(t * 9 + i * 2) * 0.12 : 0)));
    }
    g.restore(); g.globalAlpha = was;
  }

  // The cleat, its rope, and where the rope goes. Drawn in floor units, not from the chandelier's own spot.
  const coil = (g, d, w = 3) => { L(g, d, INK, w + 1.8); L(g, d, '#b98242', w); L(g, d, '#f3d6a0', w * 0.36); };
  const CLEAT = k => { part(k, 'M-6.4 -12 H6.4 L8 -9 V9 L6.4 12 H-6.4 L-8 9 V-9Z', '#5d1022', [['M-6 -10.4 H6', '#a3233a', 1.6]], 0); P(k, 'M-5.4 -10 H5.4 L6.4 -8 V8 L5.4 10 H-5.4 L-6.4 8 V-8Z', gold(k, -6, -10, 6, 10)); fan(k, 0, 8.6, 6, '#7a5226', 0.8, 5); };
  const HORNS = k => { part(k, 'M-11 -4.4 C-12 -7.4 -8 -8.4 -6.4 -5.6 C-4 -2.6 4 -2.6 6.4 -5.6 C8 -8.4 12 -7.4 11 -4.4 C9 0.6 4 1.8 2.6 1.8 V4 H-2.6 V1.8 C-4 1.8 -9 0.6 -11 -4.4Z', gold(k, -10, -6, 10, 3), [['M-9.6 -5.6 C-6 -1 6 -1 9.6 -5.6', '#fffbe6', 1.1]], 0.9); };
  PICS.tied = [-16, -16, 32, 48, k => { CLEAT(k); coil(k, 'M-2.4 1 C-11 10 -8 25 -1 25 C7 25 8 10 1 1'); coil(k, 'M0 1 C-8 9 -5.4 20 0 20 C6 20 6 9 1.6 1'); coil(k, 'M2 1 C10 11 11 27 3 28 C-3 29 -8 24 -7 17'); HORNS(k); coil(k, 'M-8 -6 L6 0 M-6 1 L8 -6', 2.8); }, 1];
  PICS.loose = [-20, -16, 40, 64, k => { CLEAT(k); HORNS(k); coil(k, 'M6 -5 C2 4 -8 6 -8 13 C-8 21 6 19 7 26 C8 34 -9 32 -10 25 C-11 18 6 28 11 35 C14 39 8 41 4 38', 2.8); L(k, 'M4 37.6 L-0.6 34.6 M4 38 L-1.6 37.4 M4 38.4 L0 41', INK, 2.4); L(k, 'M4 37.6 L-0.6 34.6 M4 38 L-1.6 37.4 M4 38.4 L0 41', '#d9a860', 1.1); }, 1];
  function rope(g, o, t, still) {
    if (!o.rope) return; measure(g); const { x, y } = o.rope, h = HANG[!!o.big], cx = o.x, cy = o.y - h.top - 44, free = o.mode === 'done' || o.mode === 'go', u = gone(o), tell = o.mode === 'tell', side = cx < x ? -1 : 1, up = y - 96;
    const was = g.globalAlpha;
    if (!free) { // taut, then a faint line along the ceiling
      const j = tell && !still ? sin(t * 40) * 1.2 * u : 0;
      g.save(); g.globalAlpha = was * (tell ? 0.45 : 0.24); g.strokeStyle = '#f3d6a0'; g.lineWidth = 1.6; g.lineCap = 'round'; g.setLineDash([5, 6]); g.beginPath(); g.moveTo(x, up + 8); g.quadraticCurveTo(x + side * 6, min(cy, up), cx, cy); g.stroke(); g.restore();
      const line = (c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x, y - 4); g.quadraticCurveTo(x + j, y - 50, x, up); g.stroke(); };
      line(grad(g, 0, up, 0, y - 30, '#1c101900', '#1c1019'), 4.4); line(grad(g, 0, up, 0, y - 30, '#b9824200', '#b98242'), 2.8); line(grad(g, 0, up, 0, y - 30, '#f3d6a000', '#f3d6a0'), 1);
    } else if (o.mode === 'go') { // the end whips away up the wall
      const e = lerp(y - 14, up, u), s = 9 * (1 - u) + 3; for (const [c, w] of [[INK, 4.4], ['#b98242', 2.8], ['#f3d6a0', 1]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, up - 20); g.bezierCurveTo(x + s, up, x - s * 1.6, e - 14, x + s, e); g.stroke(); }
    }
    put(g, tell || free ? 'loose' : 'tied', x, y, tell && !still ? sin(t * 22) * 0.05 * u : 0);
  }

  // ================ DESSERT TROLLEY
  const dome = (g, r = 9) => { P(g, `M${-r - 2} 0 C${-r} 3 ${r} 3 ${r + 2} 0 C${r} -2 ${-r} -2 ${-r - 2} 0Z`, '#8d9aad'); P(g, `M${-r} -0.4 C${-r} ${-r * 1.35} ${r} ${-r * 1.35} ${r} -0.4 C${r * 0.7} 1.8 ${-r * 0.7} 1.8 ${-r} -0.4Z`, grad(g, -r, -r, r, 0, '#ffffff', '#d5dfe8', '#8494aa', '#5b6880'), [[`M${-r * 0.62} ${-r * 0.24} C${-r * 0.6} ${-r * 0.66} ${-r * 0.3} ${-r * 0.82} 0 ${-r * 0.86}`, '#ffffff', 1.9], [`M${r * 0.7} ${-r * 0.1} C${r * 0.72} ${-r * 0.5} ${r * 0.5} ${-r * 0.7} ${r * 0.3} ${-r * 0.8}`, '#e9c58a', 1.2], [`M${-r} -1.2 C${-r * 0.6} 0.8 ${r * 0.6} 0.8 ${r} -1.2`, '#f3d694', 1.2]]); oval(g, 0, -r * 1.12, 2, 1.9, '#a87434'); oval(g, -0.4, -r * 1.16, 1.3, 1.1, '#fff0c4'); };
  const cherry = (g, x, y, r = 1.9) => { L(g, `M${x} ${y - r * 0.7} q0.4 -2.4 2 -3`, '#4a6a2a', 0.9); oval(g, x, y, r, r, '#8d1226'); oval(g, x - 0.2, y - 0.2, r * 0.8, r * 0.8, '#e0304a'); oval(g, x - r * 0.35, y - r * 0.4, r * 0.3, r * 0.26, '#ffffff'); };
  const trifle = g => { P(g, 'M-4 0 H4 L2 -2 H-2Z', '#b9cfd8'); P(g, 'M-8.6 -11 L-6.4 -2.6 C-5 -1.4 5 -1.4 6.4 -2.6 L8.6 -11Z', '#ffe07a', [['M-9 -5 H9 V0 H-9Z', '#c4203c'], ['M-9 -7.6 H9 V-5 H-9Z', '#f0b060'], ['M-7 -10 L-5.4 -3.6', '#ffffffcc', 1.4]]); P(g, 'M-9 -10.6 C-9.4 -14 -5 -14 -4.6 -13.4 C-4 -17 3 -17.4 4 -13.6 C6 -14.6 9.6 -13 9 -10.4 C5 -8.6 -5 -8.6 -9 -10.6Z', '#fffaf0', [['M-6 -11 C-2 -9.6 4 -9.8 8 -11.4', '#e6cdb0', 1.2]]); cherry(g, -0.4, -16.6, 2); };
  const jelly = g => { oval(g, 0, 0, 10, 2.7, '#8d9aad'); oval(g, 0, -0.5, 9.4, 2.3, '#eef3f8'); P(g, 'M-8 -1 C-8.4 -5 -6.4 -7 -5.6 -10.6 C-4.6 -13.8 4.6 -13.8 5.6 -10.6 C6.4 -7 8.4 -5 8 -1 C5 1 -5 1 -8 -1Z', grad(g, -7, -12, 7, 0, '#c8f07a', '#5cc04a', '#1f7a3c'), [['M-3.4 -12 C-3.6 -7 -5 -4 -4.6 0 M0 -13 V1 M3.4 -12 C3.6 -7 5 -4 4.6 0', '#1f7a3c88', 1.1], ['M-5 -9 C-5.6 -6.6 -6.6 -5 -6.4 -3', '#f4ffd0', 1.5]]); oval(g, 0, -12.4, 4.6, 1.5, '#d8f7a0'); cherry(g, 0, -14, 1.8); };
  // Its brass frame faces right: the handle trails on the left.
  function cart(g) {
    const post = (x, y0, y1) => { L(g, `M${x} ${y0} V${y1}`, INK, 3.8); L(g, `M${x} ${y0} V${y1}`, '#b98242', 2.6); L(g, `M${x - 0.6} ${y0} V${y1}`, '#fbe7b2', 0.9); };
    const shelf = (y, cloth) => { P(g, `M-20 ${y - 6} H18 L21 ${y} H-23Z`, cloth ? '#fffaf0' : grad(g, -20, 0, 20, 0, '#a8623a', '#7a3c22', '#54241a'), [[`M-19 ${y - 5.2} H17`, cloth ? '#ffffff' : '#d8925a', 1]]); box(g, -23, y, 44, 4, 1, gold(g, -22, y, 22, y + 4)); L(g, `M-22 ${y + 0.8} H20`, '#fff6d8', 0.9); };
    post(-18, -28, -8); post(16, -28, -8); shelf(-10, false); post(-22, -26, -6); post(20, -26, -6); shelf(-27, true);
    P(g, 'M-23 -27 H21 V-23 L17.4 -19.6 L14 -23 L10.4 -19.6 L7 -23 L3 -19.6 L-1 -23 L-5 -19.6 L-9 -23 L-12.6 -19.6 L-16 -23 L-19.6 -19.6 L-23 -23Z', '#fffaf0', [['M-23 -25.4 H21', '#c8324a', 1.2], ['M-19.6 -21 h.1 M-12.6 -21 h.1 M-5 -21 h.1 M3 -21 h.1 M10.4 -21 h.1 M17.4 -21 h.1', '#d9b06a', 1.5]]);
    const d = 'M-22 -27 C-25 -31 -27 -34 -29 -35'; L(g, d, INK, 4.4); L(g, d, '#d9a856', 2.8); oval(g, -29.4, -35.4, 2.6, 2.4, '#7c1a2c'); oval(g, -30, -36, 1.1, 0.9, '#e0606f');
  }
  PICS.cart = [-36, -44, 62, 48, cart, 1]; PICS.dome = [-14, -16, 28, 21, k => dome(k), 0.9]; PICS.trifle = [-12, -24, 24, 28, trifle, 0.9]; PICS.jelly = [-13, -21, 26, 26, jelly, 0.9];
  PICS.laden = [-36, -52, 62, 56, k => { cart(k); at(k, -12, -11.6, 0, trifle, 0.72); at(k, 9, -12, 0, q => dome(q), 0.8); }, 1];
  PICS.wheel = [-7, -7, 14, 14, k => { oval(k, 0, 0, 5.4, 5.4, '#2c2030'); oval(k, 0, 0, 4, 4, '#e3b768'); oval(k, 0, 0, 2.9, 2.9, '#5a3a22'); L(k, 'M-3.4 0 H3.4 M0 -3.4 V3.4', '#fbe7b2', 1.3); oval(k, 0, 0, 1.4, 1.4, '#a3233a'); }, 0.8];
  const splat = (g, c, e, w, h, k, n = 9) => { for (const [dy, q] of [[1, e], [0, c]]) { g.fillStyle = q; g.beginPath(); g.ellipse(0, dy, w * 0.74, h * 0.74, 0, 0, TAU); for (let i = 0; i < n; i++) { const a = TAU * i / n + noise(i, k), r = 0.62 + noise(i, k + 1) * 0.34, s = w * (0.16 + noise(i, k + 2) * 0.14); g.moveTo(cos(a) * w * r + s, sin(a) * h * r + dy); g.ellipse(cos(a) * w * r, sin(a) * h * r + dy, s, s * 0.6, 0, 0, TAU); } g.fill(); } };
  PICS.spill = [-54, -50, 108, 74, k => {
    at(k, -26, 6, 0, q => splat(q, '#fff6e6', '#d9b98f', 21, 7, 3)); at(k, 24, 5, 0, q => splat(q, '#ffdc74', '#c98a34', 24, 8, 8, 11)); at(k, 27, 5, 0, q => splat(q, '#d8304a', '#7a1024', 14, 4.6, 5)); at(k, 30, 4, 0, q => splat(q, '#fffaf0', '#e6cdb0', 8, 3, 2, 6));
    at(k, 3, -20, 2.86, q => { cart(q); for (const [x, y] of [[-17, -2], [16, -2]]) at(q, x, y, 0.5, PICS.wheel[4], 1.1); }, 0.96); // right over, wheels in the air
    at(k, -34, 3, -2.5, q => dome(q)); at(k, -17, 9, 0, q => { q.scale(1.1, 0.62); jelly(q); }); at(k, 37, -1, 1.9, trifle, 0.92);
    for (const [x, y] of [[14, 12], [43, 8], [-43, 9], [2, 14]]) cherry(k, x, y); for (const [x, y, c] of [[20, 12, '#eeb35c'], [-6, 13, '#eeb35c'], [-31, 11, '#f0c27a'], [46, 2, '#eeb35c']]) box(k, x, y, 4.4, 3, 0.8, c);
    
  }, 1, k => { oval(k, 0, 5, 46, 11, '#06031033'); oval(k, 4, 2, 32, 9, '#06031055'); }];

  function trolley(g, o, t, still) {
    measure(g); const mode = o.mode, dir = o.dir || 0, c = cos(dir), face = c < -0.2 || (abs(c) <= 0.2 && (o.k | 0) % 2) ? -1 : 1, u = gone(o), live = !still, k = (o.k || 0) * 2.3;
    if (mode === 'done') return put(g, 'spill', 0, 0, 0, face, 1);
    const go = mode === 'go', tell = mode === 'tell', wob = o.wob || 0, shake = live ? go ? 1 : tell ? u : wob * 0.7 : 0;
    shade(g, 1, 0, 30, 8, 0.6);
    const hop = go ? abs(sin(t * 17)) * 1.8 * shake : 0, lean = go ? 0.1 + 0.06 * abs(c) : tell ? -0.07 * ease(u) : 0, roll = (o.x + o.y) / 5.4;
    if (go && abs(c) > 0.3) { g.save(); g.globalAlpha *= 0.4; for (const [y, w] of [[-34, 13], [-21, 19], [-7, 14]]) L(g, `M${-32 * face} ${y} h${-w * face}`, '#fff3cf', 1.8); g.restore(); }
    g.save(); g.scale(face, 1); g.translate(0, -hop);
    const turn = go ? abs(roll) : tell ? -0.5 * u : 0; put(g, 'wheel', -15, -7, turn, 0.8); put(g, 'wheel', 13, -7, turn, 0.8);
    g.save(); g.translate(0, -3); g.rotate(lean + (live ? sin(t * 21 + k) * 0.02 * shake : 0)); g.translate(0, 3 - 2); stamp(g, 'laden');
    // what rides on top slides about, and the jelly never quite stops
    const j = live ? sin(t * (go ? 19 : tell ? 15 : 2.6) + k) * (0.05 + shake * 0.2) : 0, back = go ? -0.2 : tell ? 0.12 * u : 0;
    put(g, 'dome', -10 - (go ? 2 : 0), -29.4 - hop * 0.9, go ? -0.16 : live ? sin(t * 24) * 0.04 * shake : 0, 0.98);
    g.save(); g.translate(9.4, -29.2); g.transform(1, 0, -(j + back) * -1.1, 1 + j * 0.5, 0, 0); stamp(g, 'jelly'); g.restore(); g.restore();
    put(g, 'wheel', -20, -4.6, turn + 0.4, 0.95); put(g, 'wheel', 18, -4.6, turn + 0.4, 0.95); g.restore();
  }

  // ================ WEDDING CAKE. Each tier stands on 0,0.
  const W = [22.5, 18.4, 14.4, 10.8, 7.6], H = [16, 15, 14, 13, 12], LIFT = [0]; H.forEach((h, i) => LIFT.push(LIFT[i] + h)); const PLATE = 5.4;
  const drum = (w, h) => `M${-w} ${-h} V0 A${w} ${w * FLAT} 0 0 0 ${w} 0 V${-h} A${w} ${w * FLAT} 0 0 1 ${-w} ${-h}Z`;
  const rose = (g, x, y, r, c = ['#7e1830', '#e04a66', '#ffb3c0']) => { oval(g, x, y, r + 0.5, r + 0.4, c[0]); oval(g, x, y, r, r * 0.9, c[1]); oval(g, x - r * 0.22, y - r * 0.26, r * 0.56, r * 0.46, c[2]); L(g, `M${x - r * 0.4} ${y} q${r * 0.4} ${r * 0.5} ${r * 0.8} 0`, c[0], 0.6); };
  const leaf = (g, x, y, a) => at(g, x, y, a, k => P(k, 'M0 0 C1.4 -2 4 -1.6 5 0 C4 1.6 1.4 2 0 0Z', '#4f8a4a'));
  function tier(g, i) {
    const w = W[i], h = H[i], r = w * FLAT, pink = i % 2, on = a => [sin(a) * w, cos(a) * r];
    P(g, drum(w, h), pink ? grad(g, -w, 0, w, 0, '#ffd9de', '#f9a9b8', '#c0607e') : grad(g, -w, 0, w, 0, '#fffef6', '#fff1da', '#c9a294'), [[`M${-w} ${-h * 0.7} A${w} ${r} 0 0 0 ${w} ${-h * 0.7} V${-h} H${-w}Z`, '#7a3a4a1c']]);
    if (pink) { const n = i === 1 ? 5 : 3; for (let k = 0; k < n; k++) { const [x, y] = on(-1.1 + 2.2 * k / (n - 1)); fan(g, x, y - 3.2, h * 0.5, '#fff6e2', 1.05, 5); oval(g, x, y - 3, 1.1, 1, '#d9a02f'); } }
    else { const n = [5, 4, 3][i / 2]; for (let k = 0; k < n; k++) { const [a, b] = on(-1.45 + 2.9 * k / n), [d, e] = on(-1.45 + 2.9 * (k + 1) / n); for (const [dy, c, q] of [[0.7, '#c96a80', 2.4], [0, '#f08aa0', 2]]) L(g, `M${a} ${b - h * 0.76 + dy} Q${(a + d) / 2} ${(b + e) / 2 - h * 0.22 + dy} ${d} ${e - h * 0.76 + dy}`, c, q); if (k) { oval(g, a, b - h * 0.74, 1.5, 1.4, '#a8701c'); oval(g, a - 0.2, b - h * 0.76, 1.1, 1, '#ffd878'); } } }
    for (let k = 0, m = Math.round(w * 0.9); k <= m; k++) { const [x, y] = on(-1.52 + 3.04 * k / m); oval(g, x, y - 0.4, 1.35, 1.25, k > m * 0.62 ? '#e4c6b2' : '#fffdf6'); oval(g, x - 0.3, y - 0.8, 0.5, 0.4, '#ffffff'); }
    oval(g, 0, -h, w, r, pink ? '#ffe6e9' : '#fffdf6'); L(g, `M${-w * 0.96} ${-h + 0.6} A${w} ${r} 0 0 0 ${w * 0.96} ${-h + 0.6}`, '#ffffff', 1); if (i < 4) oval(g, 1, -h + 0.4, W[i + 1] + 1.6, r * 0.82, '#8a4a5a4a');
  }
  const sprig = (g, i) => { const s = i % 2 ? 1 : -1, x = s * W[i] * 0.66, y = W[i] * FLAT * 0.72 - H[i] + 1.4, q = 2.9 - i * 0.28; leaf(g, x + 2, y, 0.3); leaf(g, x - 2, y, 2.8); rose(g, x - q * 0.9, y - 0.4, q * 0.86, ['#a07a34', '#ffe9c0', '#ffffff']); rose(g, x + q * 0.8, y, q); };
  // Bride and groom. scared: arms up, mouths open.
  function pair(g, scared) {
    const eye = (x, y) => scared ? (oval(g, x, y, 1.35, 1.5, '#ffffff'), oval(g, x, y + 0.1, 0.6, 0.7, INK)) : oval(g, x, y, 0.55, 0.8, INK), arm = (d, c, x, y) => { L(g, d, INK, 3); L(g, d, c, 2); oval(g, x, y, 1.3, 1.3, '#f3c59c'); };
    part(g, scared ? 'M4 -12 C9 -18 16 -14 17 -7 C14 -9 13 -5 11 -4 L6 -4Z' : 'M1.6 -11 C1 -17.6 9.6 -17.6 9.6 -11 L11 -1 H5Z', '#e6f0f8', [['M9 -11 L9.8 -2', '#b3c8dc', 1]], 0.7);
    part(g, 'M0.4 0 C0.6 -4 3 -5 3.4 -8 H7 C7.4 -5 10 -4 10.4 0Z', '#ffffff', [['M5 -4 L4 0 M7 -4 L8 0', '#d5cbd8', 0.9], ['M3.4 -5.6 H7.2', '#f08aa0', 1.2]], 0.7); part(g, 'M-9 0 L-8.6 -7 C-7.6 -8.6 -2.4 -8.6 -1.4 -7 L-1 0Z', '#33263e', [['M-9 0 L-8 -7', '#6b5878', 1]], 0.7); P(g, 'M-6.6 -8 L-5 -3 L-3.4 -8Z', '#ffffff'); P(g, 'M-5 -7 L-6.6 -8 V-6Z M-5 -7 L-3.4 -8 V-6Z', '#d8324c');
    if (scared) { arm('M-8 -6 L-11.4 -12', '#33263e', -11.6, -13); arm('M-2 -6 L-0.2 -12', '#33263e', 0, -13); arm('M7.4 -6.4 L12 -11', '#ffffff', 12.4, -12); } else arm('M-2 -5.6 C-0.4 -3.6 1.4 -3.6 3.4 -5.6', '#33263e', 0.8, -4);
    for (const [x, hair] of [[-5, 0], [5.2, 1]]) { oval(g, x, -11, 3.7, 3.7, INK); if (hair) oval(g, x, -12, 3.8, 3.4, '#8a4a24'); oval(g, x, -11, 3.1, 3.1, '#f6cfa8'); if (hair) P(g, `M${x - 3.2} -11.6 C${x - 2} -15.4 ${x + 3} -15.4 ${x + 3.3} -11 C${x + 1} -12 ${x} -13 ${x - 3.2} -11.6Z`, '#a85c2c'); eye(x - 1.2, -11); eye(x + 1.4, -11); if (scared) oval(g, x + 0.1, -8.8, 1, 1.2, '#6b1220'); else { L(g, `M${x - 1} -9.4 q1.1 0.9 2.2 0`, '#a03a34', 0.7); oval(g, x - 2.2, -9.8, 0.7, 0.5, '#f08a80'); oval(g, x + 2.4, -9.8, 0.7, 0.5, '#f08a80'); } }
    at(g, scared ? -7.4 : -5, scared ? -17 : -13.4, scared ? -0.5 : 0, k => { part(k, 'M-3 0 L-3.4 -5.6 H3.4 L3 0Z', '#3d2e4c', [['M-3 -1.2 H3', '#d8324c', 1.5], ['M-2 -5 V-2', '#84688a', 0.9]], 0.7); part(k, 'M-5 0 C-3 1.4 3 1.4 5 0 C3 -1 -3 -1 -5 0Z', '#3d2e4c', [], 0.7); }); if (!scared) { rose(g, 3.6, -14.6, 1); rose(g, 6.8, -14.6, 1); }
  }
  const stand = g => { P(g, 'M-14 0 C-12 3.6 12 3.6 14 0 L8 -4 H-8Z', grad(g, -14, 0, 14, 0, '#f4f8fb', '#a9b6c6', '#5b6880')); oval(g, 0, -PLATE + 1.4, 25, 6.6, '#7d8aa0'); oval(g, 0, -PLATE + 0.2, 25, 6.3, '#eef3f8'); oval(g, 0, -PLATE + 0.4, 23, 5.4, '#b3bfce'); L(g, `M-24 ${-PLATE + 1.6} A24.6 6.2 0 0 0 10 ${-PLATE + 6}`, '#ffffff', 1.2); };
  PICS.stand = [-29, -15, 58, 22, stand, 1]; for (let i = 0; i < 5; i++) PICS['tier' + i] = [-W[i] - 4, -H[i] - 10, W[i] * 2 + 8, H[i] + 20, k => { tier(k, i); if (i < 4) sprig(k, i); }, 0.9];
  PICS.calm = [-16, -23, 36, 26, k => pair(k, false), 0.9]; PICS.alarm = [-18, -28, 40, 31, k => pair(k, true), 0.9];
  PICS.cakeWhole = [-30, -102, 60, 112, k => { stamp(k, 'stand'); for (let i = 0; i < 5; i++) put(k, 'tier' + i, 0, -PLATE - LIFT[i]); put(k, 'calm', -0.4, -PLATE - LIFT[5] + 0.6); }, 0];
  // Squashed: torn sponge and jam above, icing burst out below.
  const crumbs = (g, n, w, h, k) => { for (let i = 0; i < n; i++) { const a = noise(i, k) * TAU, r = 0.6 + noise(i, k + 1) * 0.42; oval(g, cos(a) * w * r, sin(a) * h * r, 1 + noise(i, k + 2) * 1.2, 0.9 + noise(i, k + 2) * 0.8, i % 3 ? '#eeb35c' : '#fbe0a0'); } };
  function squash(g, i) {
    const w = W[i], s = w / 14, pink = i % 2; at(g, 0, 3 * s, 0, k => splat(k, pink ? '#ffd3da' : '#fffaf0', pink ? '#c9788e' : '#cdb09c', w * 1.32, w * 0.42, i * 3 + 2, 10));
    at(g, 0, 0, 0, k => {
      P(k, 'M-13 2 C-15 -4 -14 -11 -8 -11 C-6 -13 -1 -10 1 -11.6 C5 -13.6 7 -9 10 -8.4 C14.6 -7 14 -1 13 2 C8 6.6 -8 6.6 -13 2Z', grad(k, -10, -10, 8, 5, '#ffe9b4', '#f2bd66', '#bb7430'), [['M-14 -2.4 C-6 1.4 6 1 14 -3', '#fffaf0', 2.4], ['M-14 -0.6 C-6 3.4 6 3 14 -1', '#c8283f', 1.8], ['M-7 -6 h.1 M-2 -8 h.1 M3 -7 h.1 M8 -5 h.1 M0 -4 h.1 M-9 3 h.1 M5 4 h.1', '#a8622a', 1.3]]);
      P(k, 'M-14 -2 C-16 -9 -10 -13 -5 -11 C-3 -14 1 -13 1 -10 C-1 -7 -3 -9 -4 -5 C-5 -2 -7 -7 -9 -4 C-10 1 -12 2 -14 -2Z', pink ? '#ffc2cd' : '#fffdf6', [['M-13 -4 C-13 -9 -9 -11 -6 -10', '#ffffff', 1.4]]); L(k, 'M4 -11 C8 -13 13 -10 13 -6', pink ? '#fff6e2' : '#f08aa0', 2.2);
    }, s); rose(g, w * 0.5, -5 * s, 2.7); rose(g, -w * 0.72, 4.6 * s, 2.2, ['#a07a34', '#ffe9c0', '#ffffff']); crumbs(g, 9, w * 1.4, w * 0.5, i + 4);
  }
  for (let i = 0; i < 4; i++) PICS['flat' + i] = [-W[i] * 1.7 - 5, -W[i] * 1.15 - 4, W[i] * 3.4 + 10, W[i] * 1.95 + 10, k => squash(k, i), 0.9];
  PICS.smear = [-34, -13, 68, 26, k => { splat(k, '#fff6ea', '#cdb09c', 28, 9, 6, 12); at(k, 3, 1, 0, q => splat(q, '#ffc6d0', '#fff6ea', 13, 4, 1, 7)); crumbs(k, 12, 30, 10, 9); }, 0.8];
  PICS.ruinPlate = [-30, -20, 60, 32, k => { at(k, 0, 0, 0.13, stand); at(k, -3, -5, 0.1, q => { splat(q, '#fffaf0', '#cdb09c', 17, 4.6, 4); crumbs(q, 8, 15, 4, 2); }); }, 1];

  function cake(g, o, t, still) {
    measure(g); const mode = o.mode, dir = o.dir || 0, c = cos(dir), s = sin(dir), u = gone(o), live = !still, k = (o.k || 0) * 1.3;
    if (mode === 'done') {
      const spots = [[16, 0, 1], [47, 1, 1], [75, 2, 1.05], [101, 3, 1.1]], up = s < -0.05 ? spots.slice().reverse() : spots, plate = () => put(g, 'ruinPlate', -c * 5, -s * 5, 0, c < 0 ? -1 : 1, 1); if (s >= -0.05) plate();
      const turn = abs(c) * (s * c < 0 ? -1 : 1) * min(0.5, abs(s)); for (const d of [30, 62, 92, 113]) put(g, 'smear', c * d, s * d, turn, d > 100 ? 0.6 : 1);
      for (const [d, i, z] of up) { const side = (i % 2 ? 1 : -1) * 3.4; put(g, 'flat' + i, c * d - s * side, s * d + abs(c) * side, (i % 2 ? 0.1 : -0.12), i % 2 ? z : -z, z); } if (s < -0.05) plate(); return;
    }
    if (mode !== 'go') {
      shade(g, 2, 0, 31, 9, 0.65); const wob = o.wob || 0;
      if (mode !== 'tell') { const a = live ? sin(t * 1.6 + k) * 0.006 + sin(t * 15) * 0.022 * wob : 0; return a ? put(g, 'cakeWhole', 0, 0, a) : stamp(g, 'cakeWhole'); }
      // each tier leans a little more than the one under it
      const a = (live ? sin(u * 17 - 0.4) * (0.05 + 0.13 * u) : 0) * (1 - u * 0.45) + ease(u) * 0.2, cx = abs(c) < 0.3 ? 0.4 * (c < 0 ? -1 : 1) : c; stamp(g, 'stand'); let x = 0, y = -PLATE;
      for (let i = 0; i < 5; i++) { const q = a * (i + 0.6) * 0.42; put(g, 'tier' + i, x, y, q * cx); x += sin(q) * H[i] * cx * 1.25; y -= cos(q) * H[i] - sin(q) * s * H[i] * 0.7; }
      return put(g, 'alarm', x, y + 0.6, a * 1.7 * cx - 0.1, c < 0 ? -1 : 1, 1);
    }
    // Over it goes: every tier follows its own arc, the top one furthest.
    const e = u * (0.45 + 0.55 * u); for (let i = 0; i < 5; i++) shade(g, c * 25 * i * e, s * 25 * i * e, W[i] + 7, 7, 0.32 + 0.12 * u);
    stamp(g, 'stand'); const order = s < -0.3 && u > 0.55 ? [4, 3, 2, 1, 0] : [0, 1, 2, 3, 4];
    for (const i of order) {
      const f = 0.32 + e * 1.2, d = i === 4 ? 116 * e : (15 + 28.5 * i) * e, phi = min(1, e * (1.05 + i * 0.05)), z = (PLATE + LIFT[i]) * cos(phi * PI / 2 * 0.94) + sin(phi * PI) * (4 + i * 3) + (i === 4 ? 24 * e : 0), a = (c + (abs(c) < 0.3 ? 0.35 : 0)) * f * (0.26 + i * 0.27);
      g.save(); g.translate(c * (d + 4), s * d - z); g.rotate(a); stamp(g, 'tier' + i); if (i === 4) { g.translate(0, -H[4]); stamp(g, 'alarm'); } g.restore();
    }
    for (let i = 0; i < 9; i++) { const d = noise(i, 2) * 105 * e, z = 60 * noise(i, 4) * (1 - e) + sin(e * PI) * 26; oval(g, c * d + (noise(i, 6) - 0.5) * 24, s * d - z, 1.6, 1.5, i % 2 ? '#fffaf0' : '#eeb35c'); }
  }

  // ================ CHAMPAGNE PYRAMID
  const TOP = -19, ROW = 10.6, SPOTS = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - r; i++) SPOTS.push([(i - (3 - r) / 2) * 10.4, TOP - 1 - r * ROW, r]);
  const coupe = g => { oval(g, 0, -0.4, 3.2, 1.1, '#cfe0e2'); L(g, 'M0 -0.6 V-5', '#eaf6f6', 1.5); P(g, 'M-5.2 -10.6 H5.2 C5 -6 2.4 -4.6 0 -4.6 C-2.4 -4.6 -5 -6 -5.2 -10.6Z', grad(g, -5, -10, 5, -5, '#fff0a8', '#f7c254', '#c98526'), [['M-3.6 -9 C-3.4 -7 -2.6 -6 -1.6 -5.6', '#ffffff', 1.1]]); oval(g, 0, -10.6, 5.2, 1.6, '#f3fbfa'); oval(g, 0, -10.5, 4.3, 1.1, '#ffdf84'); };
  const bottle = g => { P(g, 'M-4 0 C-3 1.4 3 1.4 4 0 V-10 C4 -13.6 1.7 -13.6 1.7 -17 V-21 H-1.7 V-17 C-1.7 -13.6 -4 -13.6 -4 -10Z', grad(g, -4, 0, 4, 0, '#5fa05a', '#2c6b3e', '#123c26'), [['M-5 -9 H5 V-3.4 H-5Z', '#fbf0d2'], ['M-5 -8.2 H5 M-5 -4.2 H5', '#c8964a', 0.8], ['M-1.4 -6.2 H1.6', '#a3233a', 1.5], ['M-2 -22 H2 V-15.4 H-2Z', '#f0c766'], ['M-2.6 -11 V-9.6 M-2.6 -2.6 V-1', '#d5f0b8', 1]]); oval(g, 0, -21.4, 2.1, 1.5, '#d9a856'); oval(g, -0.4, -21.8, 1.1, 0.7, '#fff3cf'); };
  function table(g) {
    P(g, `M-25 ${TOP} C-25 -12 -27 -5 -26.4 -1 C-23 -3 -21 3.6 -16 3 C-12 2.6 -11 0.6 -8 2.4 C-4 6 1 5 4 3.4 C8 1.4 10 4.6 15 3 C20 2 21 -2.4 26.4 -1 C27 -5 25 -12 25 ${TOP}Z`, grad(g, -25, 0, 25, 0, '#fffaf0', '#efe0ca', '#a88f90'), [['M-19 -13 C-19 -7 -20 -3 -20 2 M-8 -11 C-9 -6 -8 -2 -8 3 M4 -11 C5 -6 4 -2 4 4 M16 -12 C17 -7 16 -3 17 3', '#b39c98', 1.8], ['M-15 -12 C-15 -7 -16 -3 -14 3 M9 -11 C9 -6 10 -2 9 3', '#ffffff', 2]]);
    L(g, `M-25 -14 Q-16 -3 -8 -11.4 Q0 -1 8 -11.4 Q16 -3 25 -14`, '#5a0f1c', 3.6); L(g, `M-25 -14.6 Q-16 -3.6 -8 -12 Q0 -1.6 8 -12 Q16 -3.6 25 -14.6`, '#b3283d', 2.4); for (const x of [-8, 8]) { oval(g, x, -11.4, 2.4, 2.3, '#8d5f2a'); oval(g, x - 0.4, -11.8, 1.6, 1.4, '#fbe7b2'); }
    oval(g, 0, TOP, 25, 7.4, '#d8c4b0'); oval(g, 0, TOP - 0.7, 25, 7.1, '#fffaf0'); oval(g, 0, TOP - 0.6, 21.6, 5.8, '#8d9aad'); oval(g, 0, TOP - 1.2, 21.6, 5.6, '#e6edf2'); oval(g, 0, TOP - 1, 19.4, 4.6, '#b9c4d2');
  }
  PICS.table = [-31, -31, 62, 40, table, 1]; PICS.coupe = [-8, -15, 16, 18, coupe, 0.8]; PICS.bottle = [-8, -26, 16, 30, bottle, 0.9];
  const BOTTLES = [[-22.4, TOP + 3.4, -0.04], [22, TOP + 3.6, 0.05], [-13.6, TOP + 6.6, 0.03], [14.6, TOP + 6.4, -0.03]];
  PICS.tower = [-32, -66, 64, 76, k => { table(k); for (const [x, y] of BOTTLES.slice(0, 2)) at(k, x, y, 0, bottle, 0.8); }, 1, null, k => { for (const [x, y] of SPOTS) put(k, 'coupe', x, y); for (const [x, y, a] of BOTTLES.slice(2)) put(k, 'bottle', x, y, a, 0.72); }];
  PICS.glint = [-7, -7, 14, 14, k => { const q = k.createRadialGradient(0, 0, 0, 0, 0, 7); q.addColorStop(0, 'rgba(255,240,180,.8)'); q.addColorStop(1, 'rgba(255,220,120,0)'); k.fillStyle = q; k.fillRect(-7, -7, 14, 14); P(k, 'M0 -6 L1 -1 L6 0 L1 1 L0 6 L-1 1 L-6 0 L-1 -1Z', '#ffffff'); }, 0];
  const froth = k => { for (const [d, c] of [[1.2, '#d9b77c'], [0, '#fff8e4']]) for (const [x, y, r] of [[0, -3, 8.6], [-8, 1, 5.8], [8, 0, 6.4], [-3, 4, 5.6], [4, 5, 5], [-5, -6, 5], [6, -6, 5]]) oval(k, x + d * 0.5, y + d, r, r * 0.9, c); for (const [x, y, r] of [[-5, -5, 2.4], [3, -7, 1.8], [7, 0, 2], [-8, 2, 1.5], [0, 3, 2.2], [2, -2, 1.3]]) { oval(k, x, y, r, r, '#f0d596'); oval(k, x - 0.3, y - 0.3, r * 0.76, r * 0.76, '#ffffff'); } }; PICS.foam = [-17, -14, 34, 28, froth, 0]; PICS.foamBack = [-19, -16, 38, 32, k => { for (const [x, y, r] of [[0, -3, 8.6], [-8, 1, 5.8], [8, 0, 6.4], [-3, 4, 5.6], [4, 5, 5], [-5, -6, 5], [6, -6, 5]]) oval(k, x + 0.2, y + 0.4, r + 1.9, r * 0.9 + 1.9, INK); }, 0];
  const stump = (g, h) => { oval(g, 0, 0, 3.4, 1.2, '#cfe0e2'); L(g, `M0 -0.4 V${-h}`, '#eaf6f6', 1.6); P(g, `M-1.2 ${-h + 0.6} L-0.4 ${-h - 2.6} L0.6 ${-h - 0.6} L1.4 ${-h - 1.8} L1.2 ${-h + 0.6}Z`, '#ffffff'); }, shard = g => P(g, 'M-3 0 C-3.4 -4 1 -6 1.4 -3.4 L3.6 -4.4 L2.6 0.6Z', '#d5ecec', [['M-2 -1 C-2 -3 0 -4 0.6 -3.4', '#ffffff', 0.9]]);
  PICS.flatGlass = [-48, -44, 96, 68, k => {
    at(k, 3, 5, 0, q => { splat(q, '#ffe39a', '#c98f3a', 41, 11.4, 7, 13); splat(q, '#fff0be', '#ffe39a', 33, 7.6, 2, 10); }); for (const [x, y, s] of [[-33, 6, 0.62], [31, 10, 0.7], [-14, 13, 0.6], [41, 3, 0.4]]) at(k, x, y, 0, froth, s, s * 0.6);
    at(k, 0, 0, 0.05, table); for (const [x, y, s] of [[-13, -18, 0.62], [9, -17, 0.8], [18, -8, 0.42]]) at(k, x, y, 0, froth, s, s * 0.62); P(k, 'M12 -16 C15 -16 17 -14 16.6 -8 C16.6 -3 13.6 -3 13.4 -8 C13.4 -11 11 -12 12 -16Z M-18 -16 C-15 -16 -13 -14 -14 -9 C-14.6 -6 -17 -7 -17 -10Z', '#fff8e4', [['M15.6 -13 V-7', '#e6c88a', 0.9]]);
    for (const [x, y, h] of [[-15, -20.6, 5], [-6, -22.4, 7], [3, -22, 4.4], [12, -20.4, 6.4], [-1, -17, 5.6]]) at(k, x, y, x * 0.012, q => stump(q, h)); at(k, -9, -17, 1.72, coupe, 0.95); at(k, 20, -20, -0.5, shard);
    at(k, -22, 5.6, -1.72, bottle, 0.94); at(k, 21, 12, 1.4, bottle, 0.94); at(k, 34, 4, 1.9, coupe); at(k, -37, 11, -0.4, shard); at(k, 4, 13, 0.5, shard); at(k, 24, 3, 1.9, shard, 0.8); at(k, -5, 15, 2.7, shard, 0.7);
  }, 0.9, k => oval(k, 3, 6, 42, 12, '#06031040')];

  function champagne(g, o, t, still) {
    measure(g); const mode = o.mode, u = gone(o), live = !still, k = (o.k || 0) * 1.9, wob = o.wob || 0;
    if (mode === 'done') return stamp(g, 'flatGlass'); shade(g, 1, 1, 33, 10, 0.62);
    if (mode === 'idle') {
      const a = live && wob ? sin(t * 26) * 0.018 * wob : 0; if (a) put(g, 'tower', 0, 0, a); else stamp(g, 'tower');
      [[-3.6, -60], [-13, -39], [12, -29]].forEach(([x, y], i) => { const v = still ? i ? 0 : 0.8 : max(0, sin(t * 0.9 + i * 2.1 + k)); if (v > 0.04) put(g, 'glint', x, y, 0.2, 0.35 + v * 0.55); }); return;
    }
    const go = mode === 'go', j = live ? go ? 1 - u * 0.4 : 0.3 + u * 0.9 : 0; g.save(); g.translate(sin(t * 31) * 0.7 * j, 0); stamp(g, 'table');
    BOTTLES.forEach(([x, y, a], i) => { if (i < 2) put(g, 'bottle', x, y, a + sin(t * 27 + i) * 0.05 * j, 0.8); });
    const sick = go ? 0 : u; SPOTS.forEach(([x, y, r], i) => {
      if (!go) return put(g, 'coupe', x + sin(t * 33 + i * 1.9) * 0.55 * j * (1 + r * 0.35), y, sin(t * 29 + i * 2.7) * 0.07 * j * (1 + r * 0.4) + (still ? (i % 2 ? 0.1 : -0.1) * u : 0));
      const start = (3 - r) * 0.13 + noise(i, 1) * 0.08, v = clamp((u - start) / 0.55), away = (x || (i % 2 ? 4 : -4)) / 8 + (noise(i, 2) - 0.5); if (v >= 1) return; put(g, 'coupe', x + away * 30 * v, y - 26 * v + 82 * v * v * (0.6 + r * 0.18), away * 3.6 * v);
    });
    BOTTLES.forEach(([x, y, a], i) => { if (i > 1) put(g, 'bottle', x, y, a + sin(t * 27 + i) * 0.05 * j, 0.72); });
    if (!go) for (let i = 0; i < 12; i++) { const v = still ? noise(i, 5) * u : (t * (0.7 + noise(i, 3) * 0.6) + noise(i, 4)) % 1, x = (noise(i, 6) - 0.5) * 34 * (1 - v * 0.5), y = TOP - 10 - v * 46, r = (0.9 + noise(i, 7) * 1.3) * sin(v * PI) * (0.4 + sick); if (r > 0.25) { oval(g, x, y, r + 0.5, r + 0.5, '#8d5f2a'); oval(g, x, y, r, r, '#ffe9a8'); oval(g, x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.4, '#ffffff'); } }
    else {
      // a fountain of foam: up from the middle, then down over the cloth
      const rise = ease(min(1, u * 2.6)), sink = ease(clamp((u - 0.55) / 0.45)), high = TOP - 8 - 42 * rise * (1 - sink * 0.86);
      for (const name of ['foamBack', 'foam']) {
        for (const q of [-1, 1, 0]) for (let i = 0; i < 5; i++) { const v = i / 4, tall = TOP - 6 - high, x = q * 25 * v * rise + sin(i * 2.4 + q + (live ? t * 5 : 0)) * 1.4 * v, y = q ? TOP - 6 - tall * 0.78 * sin(v * 2.5) : lerp(TOP - 6, high, v); put(g, name, x, y, sin(i * 1.7 + q) * 0.4, (0.8 - v * 0.34) * (0.35 + rise * 0.65)); }
        for (let i = 0; i < 6; i++) { const v = clamp((u - 0.16 - i * 0.05) / 0.5); if (v) put(g, name, (i % 2 ? 1 : -1) * (6 + i * 3.4) * (0.5 + v * 0.6), lerp(TOP - 6, i > 3 ? -2 : TOP + 5, v * v), sin(i) * 0.4, 0.34 + v * 0.38, 0.28 + v * 0.3); }
      }
      for (let i = 0; i < 14; i++) { const v = (u * 1.5 + noise(i, 8)) % 1, q = (noise(i, 9) - 0.5) * 2; if (u * 1.5 + noise(i, 8) < 0.55 + noise(i, 8) * 0.4) continue; const x = q * (12 + 46 * v), y = high - 6 - 40 * v + 92 * v * v; if (y > 6) continue; const r = 1 + noise(i, 10) * 1.5; oval(g, x, y, r + 0.6, r + 0.6, '#8d5f2a'); oval(g, x, y, r, r, i % 3 ? '#fff3c8' : '#ffd766'); }
    }
    g.restore();
  }

  const A = root.ChaosArt = root.ChaosArt || {}; Object.assign(A.things = A.things || {}, { chandelier, trolley, cake, champagne }); A.rope = rope;
  // Paints every picture at this canvas's scale before they are wanted, so the first crash does not wait. ms: stop after this long; answers how many are left.
  A.warmA = (g, ms = 1e9) => { measure(g); const from = performance.now(); let left = 0; for (const name in PICS) if (!(kept.get(name) && kept.get(name).has(Z))) performance.now() - from < ms ? pic(name) : left++; return left; };
})(globalThis);
