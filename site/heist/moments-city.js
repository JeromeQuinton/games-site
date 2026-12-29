// Two big moments: the keys to a building of your own, and the first sight of a top floor. Looks only.
((root) => {
  const M = root.Moments, D = root.Deco, S = root.Sprites; if (!M || !D || !S) return;
  const { part, stroke, grad, gold, glow, fan, oval, box } = D, INK = '#1c1019', { sin, cos, min, max, abs, PI, round } = Math, TAU = PI * 2;
  const clamp = v => max(0, min(1, v)), seg = (t, a, b) => clamp((t - a) / (b - a)), soft = u => u * u * (3 - 2 * u), out = u => 1 - (1 - u) ** 3, back = u => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
  const at = (g, x, y, f, turn = 0, sx = 1, sy = sx) => { g.save(); g.translate(x, y); if (turn) g.rotate(turn); g.scale(sx, sy); f(g); g.restore(); };
  const loot = (g, kind) => { g.save(); g.fill = function () { delete g.fill; }; /* no floor shadow */ try { root.Scenery.raw(g, { kind, x: 0, y: 0, v: 0, w: 1 }, 0); } catch (e) { /* a treasure nobody has drawn yet */ } finally { delete g.fill; g.restore(); } };

  // One new painting for each picture at most, so none of them is slow. pic() gives null until its turn has come.
  const known = new WeakMap();
  function painter(d, w, h, o) {
    let k = known.get(d); if (!k || k.w !== w || k.h !== h) { const p = root.document && root.document.querySelector('#moment p'), y = p ? p.getBoundingClientRect().top : 0; known.set(d, k = { w, h, done: new Set(), top: y > h * 0.4 ? y : h * 0.89 - 74 }); }
    let free = 1; return { floor: k.top - 12, idle: () => o.still || free > 0, pic(id, a, b, paint) { if (!o.still && !k.done.has(id)) { if (!free) return null; free = 0; k.done.add(id); } return o.sheet(id, a, b, paint); } };
  }
  // Somebody inked like the rest of the cast, feet on 0,0 of the figure.
  const HW = 62, UP = 116, DN = 16;
  const figure = (P, id, z, draw, rim = '#ffe9b8', most = 2.4) => P.pic(id, HW * 2 * min(z, most), (UP + DN) * min(z, most), k => { const c = k.canvas, raw = document.createElement('canvas'); raw.width = c.width; raw.height = c.height; const r = raw.getContext('2d'), s = c.width / (HW * 2); r.setTransform(s, 0, 0, s, HW * s, UP * s); draw(r); D.ink(c, raw, 1.05, rim, s); });
  const show = (g, c, x, y, z, { turn = 0, flip = 1, sy = 1 } = {}) => { if (c) at(g, x, y, k => k.drawImage(c, -HW, -UP, HW * 2, UP + DN), turn, z * flip, z * sy); };
  const spark = (g, x, y, r) => { if (r <= 0) return; g.fillStyle = '#fffbe8'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, q = i % 2 ? r * 0.16 : r; g.lineTo(x + sin(a) * q, y - cos(a) * q); } g.closePath(); g.fill(); };

  // ---- 1. The keys. The whole house is the lock: the key goes in at the front door with the thief riding it, and every turn lights another floor.
  const FL = 30, R = 118, FOOT = 60, WIDE = 300, SIDE = 64;
  function night(g, w, h, gy) {
    g.fillStyle = grad(g, 0, 0, 0, gy, '#081421', '#123349', '#31506a'); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { g.globalAlpha = 0.25 + (i * 7 % 10) / 14; oval(g, (i * 97.3) % w, (i * 53.7) % (gy * 0.8), i % 6 ? 0.8 : 1.5, i % 6 ? 0.8 : 1.5, '#fff8e0'); } g.globalAlpha = 1;
    for (let i = 0, x = -10; x < w; i++) { const b = 34 + (i * 31) % 30, y = gy - 60 - (i * 67) % 130; g.fillStyle = i % 2 ? '#0c2131' : '#0f2839'; g.fillRect(x, y, b, gy - y); g.fillStyle = '#e8964a66'; for (let k = 0; k < 9; k++) if ((k * 5 + i * 3) % 4 === 0) g.fillRect(x + 7 + (k % 3) * 10, y + 12 + (k * 17) % 60, 4, 6); x += b; }
    g.fillStyle = grad(g, 0, gy, 0, h, '#2a3542', '#131b26', '#0a0f17'); g.fillRect(0, gy, w, h - gy); g.fillStyle = '#e3b76855'; g.fillRect(0, gy, w, 1.5);
    g.strokeStyle = '#00000050'; g.lineWidth = 1.2; g.beginPath(); for (let i = -9; i < 10; i++) { g.moveTo(w / 2 + i * 34, gy); g.lineTo(w / 2 + i * 105, h); } for (const u of [0.07, 0.18, 0.36, 0.64]) { g.moveTo(0, gy + (h - gy) * u); g.lineTo(w, gy + (h - gy) * u); } g.stroke();
  }
  // In units: the middle of the bow is 0,0 and the stem goes up. The stem is round, so only the bow and the teeth narrow as it turns.
  const STEM = 124;
  function bow(k) {
    const C = [[0, -20, 17], [-19, 8, 17], [19, 8, 17]], ring = (x, y, r) => { k.beginPath(); k.arc(x, y, r, 0, TAU); }, f = gold(k, -30, -34, 26, 28);
    for (const e of [2.2, 0]) for (const [x, y, r] of [...C, [0, 0, 16]]) { k.fillStyle = e ? INK : f; ring(x, y, r + e); k.fill(); }
    for (const [x, y] of C) { stroke(k, `M${x - 12} ${y + 3} A12.4 12.4 0 0 1 ${x + 5} ${y - 11}`, '#fff6d0', 2.2); k.globalCompositeOperation = 'destination-out'; ring(x, y, 7.6); k.fill(); k.globalCompositeOperation = 'source-over'; k.strokeStyle = INK; k.lineWidth = 2; ring(x, y, 7.8); k.stroke(); }
    oval(k, 0, 0, 10, 10, INK); oval(k, 0, 0, 8.4, 8.4, '#a3233a'); oval(k, -2.4, -2.8, 3, 2.4, '#ff9aa6');
    part(k, `M0 ${-STEM + 3} H19 V${-STEM + 11} H12 V${-STEM + 16} H19 V${-STEM + 27} H0Z`, gold(k, 0, -STEM, 20, -STEM + 24), [], 2, INK);
  }
  function stem(k) {
    part(k, `M-4.6 -34 V${-STEM} Q0 ${-STEM - 5} 4.6 ${-STEM} V-34Z`, grad(k, -5, 0, 5, 0, '#8d5f2a', '#fbe7b2', '#d9a856', '#7a5226'), [], 2, INK);
    for (const [y, a] of [[-37, 9], [-43, 7], [-STEM + 34, 7]]) part(k, `M${-a} ${y - 3} H${a} V${y + 3} H${-a}Z`, grad(k, -a, 0, a, 0, '#8d5f2a', '#fff0c0', '#d9a856', '#7a5226'), [], 1.8, INK);
  }
  const plate = k => { part(k, 'M0 -17 C10 -17 13 -9 11 -2 C10 4 13 9 10 15 H-10 C-13 9 -10 4 -11 -2 C-13 -9 -10 -17 0 -17Z', gold(k, -12, -16, 10, 14), [], 1.8, INK); oval(k, 0, -4, 5, 5, INK); part(k, 'M-2.6 -2 H2.6 L4.6 10 H-4.6Z', INK, [], 0); };
  // Riding round the stem: who sees what from where. a = 0 is in front, on the way to the right.
  const FACES = [['side', 1], ['up', 1], ['side', -1], ['down', 1]];
  function keys(g, w, h, t, d, o) {
    const P = painter(d, w, h, o), bot = P.floor, cx = w / 2, n = h > w * 1.6 ? 6 : 4, tall = R + n * FL + FOOT, gy = bot * 0.735, s = min(w * 0.9 / WIDE, (gy - 8) / tall), y0 = gy - tall * s, py = gy - 27 * s, z = (bot - py) / 125, Y = bot - 27 * z;
    const sky = P.pic('night', w, h, k => night(k, w, h, gy)); if (sky) g.drawImage(sky, 0, 0, w, h); else { g.fillStyle = '#0c1c2b'; g.fillRect(0, 0, w, h); }
    const bw = (WIDE + SIDE * 2) * s, bh = gy, over = y0 / s, front = root.Street && root.Street.front, lit = front && P.pic('lit', bw, bh, k => { k.scale(s, s); k.beginPath(); k.rect(0, 0, WIDE + SIDE * 2, tall + over + 0.5); k.clip(); k.translate(SIDE, over); front(k, d.loc, WIDE, R + n * FL + FOOT / 0.72, R, n, FL); });
    const dark = lit && P.pic('dark', bw, bh, k => { k.drawImage(lit, 0, 0, bw, bh); k.globalCompositeOperation = 'source-atop'; k.fillStyle = '#0a1a30d4'; k.fillRect(0, 0, bw, bh); k.globalCompositeOperation = 'source-over'; });
    const warm = P.pic('warm', w / 2, h / 2, k => { k.scale(0.5, 0.5); glow(k, cx, gy - tall * s * 0.45, w * 0.8, '255,176,84', 0.4); at(k, cx, gy + 6, q => glow(q, 0, 0, 100, '255,190,100', 0.4), 0, w * 0.0052, (bot - gy) * 0.012); });
    const kb = P.pic('bow', 80 * z, 170 * z, k => { k.scale(z, z); k.translate(40, 135); bow(k); }), ks = P.pic('stem', 30 * z, 170 * z, k => { k.scale(z, z); k.translate(15, 135); stem(k); }), pl = P.pic('plate', 40 * z, 40 * z, k => { k.scale(z, z); k.translate(20, 20); plate(k); });
    const come = 1 - out(seg(t, 0.04, 0.32)), push = 1 - soft(seg(t, 0.28, 0.41)), spin = soft(seg(t, 0.46, 1.12)), a = 0.5 + spin * 4.75, hit = seg(t, 0.4, 0.46), who = d.who || root.game && root.game.save && root.game.save.thief || 'magpie', jolt = t > 0.4 ? sin((t - 0.4) * 46) * Math.exp(-(t - 0.4) * 9) : 0, pop = t > 1.06 ? sin((t - 1.06) * 24) * Math.exp(-(t - 1.06) * 8) : 0;
    // the house, floor by floor
    const x = cx - bw / 2, from = 0.52, each = 0.085; g.save(); g.translate(0, gy); g.scale(1 - pop * 0.012, 1 + (jolt * 0.008 + pop * 0.022) * (o.still ? 0 : 1)); g.translate(0, -gy);
    if (warm) { g.globalAlpha = 0.9 * spin; g.drawImage(warm, 0, 0, w, h); g.globalAlpha = 1; }
    if (dark) { g.drawImage(dark, x, 0, bw, bh); g.save(); g.beginPath(); const line = i => y0 + (R + n * FL - i * FL) * s; if (hit > 0) g.rect(x + bw / 2 - bw / 2 * out(hit), line(0), bw * out(hit), bh); for (let i = 0; i <= n; i++) { const u = seg(t, from + i * each, from + (i + 1) * each + 0.02); if (u > 0) { const q = bw * (i === n ? 1 : u), top = i === n ? line(n) * (1 - u) - 2 : line(i + 1); g.rect(cx - q / 2, top, q, line(i) - top + 0.6); } } g.clip(); g.drawImage(lit, x, 0, bw, bh); g.restore(); }
    g.restore(); if (warm && spin > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * spin; g.drawImage(warm, 0, 0, w, h); g.restore(); }
    // the key, and the thief on it
    g.save(); g.globalAlpha = 0.5 * (1 - come); oval(g, cx, bot + 1, 44 * z, 7 * z, '#04070c'); g.restore(); if (pl) g.drawImage(pl, cx - 20 * z, py - 20 * z + jolt * 2, 40 * z, 40 * z);
    const turn = come * 1.1, kx = cx + come * (w * 0.5 + 90 * z), ky = Y + push * 5 * z - sin(come * PI) * 16 * z, i = round((a - 0.35) / (PI / 2)) % 4, [face, flip] = FACES[(i + 4) % 4], rx = sin(a) * 15 * z, near = cos(a) > -0.05, tz = z * 1.02, lean = sin(a) * 0.3, me = figure(P, 'me' + face, tz, k => S.thief(k, who, { face, flip: false, m: 0, t: 0, w: 0, ...(face === 'up' ? {} : { mood: o.still || t > 0.3 ? 'glee' : 'eek' }) })); for (const [f] of FACES) figure(P, 'me' + f, tz, k => S.thief(k, who, { face: f, flip: false, m: 0, t: 0, w: 0 }));
    const rider = () => { const X = rx, F = -37 * z; show(g, me, X, F, tz, { flip, turn: lean }); if (near || abs(rx) > 9 * z) { const up = ARM[who] || 36, hx = 0, hy = F - (up + 9) * z, sx = X + sin(lean) * up * tz - Math.sign(rx || 1) * 5 * z, sy = F - (up - 3) * tz * cos(lean); for (const [c, q] of [[INK, 8], [sleeve(who), 5.4]]) { g.strokeStyle = c; g.lineWidth = q * z; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx, sy); g.lineTo(hx, hy); g.stroke(); } oval(g, hx, hy, 5 * z, 4.6 * z, INK); oval(g, hx, hy, 3.9 * z, 3.5 * z, '#fffaf0'); } };
    at(g, kx, ky, () => { if (!near) rider(); const c = cos(spin * TAU), q = (c < 0 ? -1 : 1) * max(0.14, abs(c)); g.save(); g.beginPath(); g.rect(-60 * z, come > 0.02 ? -h : py - ky - 2 * z, 120 * z, h * 2); g.clip(); if (kb) at(g, 0, 0, () => g.drawImage(kb, -40 * z, -135 * z, 80 * z, 170 * z), 0, q, 1); if (ks) g.drawImage(ks, -15 * z, -135 * z, 30 * z, 170 * z); g.restore(); if (near) rider(); }, turn);
    if (t > 1.05 && o.spare) for (const [k, X, y, v] of [[0, 0.14, 0.2, 0], [1, 0.86, 0.33, 0.16], [2, 0.2, 0.62, 0.3], [3, 0.8, 0.75, 0.08]]) spark(g, cx + (X - 0.5) * WIDE * s, y0 + tall * s * y, 11 * s * sin(PI * (o.still ? 0.5 : seg(t, 1.08 + v, 1.62 + v))));
  }
  const ARM = { pocket: 21, biscuit: 28, nan: 31 }, SLEEVE = { magpie: '#1f3d5e', velvet: '#7b2f8f', pocket: '#4a6fc2', biscuit: '#27406e', nan: '#8a66b8', dapper: '#a3233a', flourish: '#efe5d0' }, sleeve = who => root.Outfits && root.Outfits.tint ? root.Outfits.tint(who, SLEEVE[who] || INK) : SLEEVE[who] || INK;
  M.add('keys', { secs: 1.9, words: d => ['The keys are yours!', d.name || ''], draw: keys });

  // ---- 2. The top floor. The curtains part, a spotlight hunts over the sleepers and finds the treasure, and the whole scene is flown up out of sight, with the real floor behind it.
  const asleep = (id, mode = 'sleep') => k => S.owner(k, id, { dir: PI / 2, m: 0, t: 0, mode });
  // who sleeps there: [name, x and y in hundredths of the stage, size, draw]; behind the treasure first
  const ROOMS = {
    hotel: [['butler', -30, -27, 0.9, asleep('butler')], ['singer', 30, -27, 0.9, asleep('singer')], ['chef', -25, 0, 1.08, asleep('chef')], ['king', 25, 0, 1.08, asleep('king')]],
    museum: [['rex', -6, -34, 2.25, asleep('rex')]],
    factory: [['claw', 0, -48, 2, k => { k.beginPath(); k.rect(-60, -200, 120, 199); k.clip(); S.claw(k, 0, false, 0.01); }]],
    ship: [['kraken', 0, -31, 2.3, k => { S.kraken(k, 0, 0, 0); oval(k, 0, 5, 41, 9.5, '#e3b768'); oval(k, 0, 4.4, 39, 8.4, '#1b86ab'); stroke(k, 'M-28 4 q5 -3 10 0 t10 0 M4 7 q5 -3 10 0 t10 0', '#8fe0ea', 1.4); }]],
    theatre: [['magician', -26, 0, 1.1, asleep('magician')], ['ballerina', 26, 0, 1.1, asleep('ballerina')]],
    library: [0, 1].map(i => ['worm' + i, 0, 3, 1.5, k => { const all = []; k.scale(0.88, 0.88); root.Books.draw(k, (y, f) => all.push([y, f]), { floor: { boss: { id: 'worm', x: 0, y: -34, mode: 'sleep', t: 0 }, blocks: [] } }, 0, true); all.sort((a, b) => a[0] - b[0])[i][1](); }, i]),
    palace: [[-28, -24, 1.3, 1], [28, -24, 1.3, -1], [-24, 0, 1.7, 1], [24, 0, 1.7, -1]].map(([x, y, z, f], i) => ['corgi' + i, x, y, z, k => { oval(k, 0, 5, 23, 8, '#8f3d5c'); oval(k, 0, 2, 23, 8, '#e58aa4'); k.scale(f, 1); S.dog(k, 'palace', { dir: 0, m: 0, t: 0, mode: 'sleep', nap: true }); }]),
    wedding: [-1, 1].map(q => ['mum' + q, q * 25, 0, 1.4, k => { k.scale(0.74, 0.74); root.WeddingFolk.mum(k, { x: 0, y: -8, side: q, mode: 'sleep', dir: PI / 2 }, 0, true); }])
  };
  const room = loc => { if (ROOMS[loc]) return ROOMS[loc]; const C = root.Core, all = C && C.OWNERS && C.OWNERS[loc]; return (all || [['chef'], ['king']]).slice(0, 2).map(([id], i) => [id, i ? 26 : -26, 0, 1.1, asleep(id)]); };
  function stage(k, w, h, fy, loc) {
    const L = root.Street && root.Street.tables.LOOK[loc], c = L ? L.wall : ['#8a3038', '#5d1a26', '#3a0f1a'], x = w / 2; k.fillStyle = grad(k, 0, 0, 0, fy, c[2], c[1], c[0]); k.fillRect(0, 0, w, h);
    k.fillStyle = '#0b0a1c55'; k.fillRect(0, 0, w, fy); k.save(); k.globalAlpha = 0.4; for (let r = 0; r < fy / 62 + 1; r++) for (let i = -1; i < w / 62 + 1; i++) fan(k, i * 62 + (r % 2) * 31, r * 62 + 40, 30, '#e3b768', 1.1, 5); k.restore();
    k.fillStyle = grad(k, 0, fy, 0, h, '#7a4a2c', '#4a2818', '#1d0f12'); k.fillRect(0, fy, w, h - fy); k.fillStyle = gold(k, 0, fy, w, fy + 6); k.fillRect(0, fy - 5, w, 6); k.fillStyle = INK; k.fillRect(0, fy + 1, w, 2); k.strokeStyle = '#1c101970'; k.lineWidth = 1.4; k.beginPath(); for (let i = -9; i < 10; i++) { k.moveTo(x + i * 38, fy + 3); k.lineTo(x + i * 86, h); } k.stroke();
  }
  function stand(k) { // 0,0 is the floor, the cushion's top is at -62
    oval(k, 0, 1, 42, 8, '#04070c88'); part(k, 'M-34 0 V-9 H-26 L-22 -44 H22 L26 -9 H34 V0Z', grad(k, -34, 0, 34, 0, '#cbbf9f', '#fff6de', '#a5946c'), [], 2, INK); part(k, 'M-30 -44 H30 V-51 H-30Z M-34 -4 H34 V-9 H-34Z', gold(k, -30, -50, 30, -40), [], 1.6, INK); fan(k, 0, -14, 20, '#a87434', 1.6, 5);
    part(k, 'M-30 -53 C-37 -47 -37 -63 -29 -61 C-12 -66 12 -66 29 -61 C37 -63 37 -47 30 -53 C12 -49 -12 -49 -30 -53Z', grad(k, 0, -65, 0, -49, '#d8405a', '#a3233a', '#5d1222'), [['M-24 -60 C-8 -63 8 -63 24 -60', '#ff9aa6aa', 1.8]], 2, INK); for (const q of [-1, 1]) { oval(k, q * 33, -55, 3.6, 3.6, INK); oval(k, q * 33, -55, 2.4, 2.4, '#ffd666'); }
  }
  function drape(k, w, h) { // the left one; its right edge is the one that meets
    const n = 6, d = w / n; for (let i = 0; i < n; i++) { k.fillStyle = grad(k, i * d, 0, (i + 1) * d, 0, '#3f0a16', '#a3233a', '#c23a50', '#7c1a2c', '#3f0a16'); k.fillRect(i * d, 0, d + 0.6, h); } k.fillStyle = grad(k, 0, 0, 0, h, '#1c101988', '#1c101900', '#1c101955'); k.fillRect(0, 0, w, h);
    k.fillStyle = gold(k, w - 11, 0, w, h * 0.2); k.fillRect(w - 10, 0, 7, h); k.fillStyle = INK; k.fillRect(w - 2.4, 0, 2.4, h); k.fillRect(w - 11.5, 0, 1.6, h);
  }
  function valance(k, w, v) {
    const n = max(4, round(w / 90) & ~1), d = w / n; for (let i = 0; i < n; i++) part(k, `M${i * d - 1} -4 H${(i + 1) * d + 1} V${v * 0.5} Q${(i + 0.5) * d} ${v * 1.1} ${i * d - 1} ${v * 0.5}Z`, grad(k, i * d, 0, (i + 1) * d, 0, '#5d1222', '#b32c44', '#5d1222'), [[`M${i * d} ${v * 0.46} Q${(i + 0.5) * d} ${v * 1.04} ${(i + 1) * d} ${v * 0.46}`, '#e3b768', 5]], 2, INK);
    for (let i = 1; i < n; i++) if (i !== n / 2) part(k, `M${i * d - 4} ${v * 0.4} H${i * d + 4} L${i * d + 6} ${v * 0.74} H${i * d - 6}Z`, gold(k, i * d - 6, v * 0.4, i * d + 6, v * 0.7), [], 1.6, INK);
  }
  function medal(k) { // about 100 wide around 0,0
    const p = Array.from({ length: 32 }, (_, i) => { const a = i * PI / 16, q = i % 2 ? 40 : 48; return `${round(sin(a) * q * 10) / 10} ${round(cos(a) * q * 10) / 10}`; }); part(k, 'M' + p.join(' L') + 'Z', gold(k, -40, -44, 40, 44), [], 2.4, INK); oval(k, 0, 0, 35, 35, INK); oval(k, 0, 0, 33, 33, '#e3b768'); oval(k, 0, 0, 30, 30, grad(k, 0, -30, 0, 30, '#a3233a', '#5d1222'));
    k.font = '400 38px Limelight,Alegreya,Georgia,serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = 'round'; k.strokeStyle = INK; k.lineWidth = 5; k.strokeText('10', 0, 3); k.fillStyle = grad(k, 0, -16, 0, 18, '#fffbe8', '#f8dc94', '#e3b768'); k.fillText('10', 0, 3);
  }
  // Where the paint is on a figure, in its own units: [left, top, right, bottom].
  function edges(c) { if (c.at) return c.at; const t = document.createElement('canvas'), k = t.getContext('2d', { willReadFrequently: true }), W = t.width = HW, H = t.height = (UP + DN) / 2; k.drawImage(c, 0, 0, W, H); const p = k.getImageData(0, 0, W, H).data; let a = W, b = H, q = 0, r = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (p[(y * W + x) * 4 + 3] > 90) { a = min(a, x); q = max(q, x + 1); b = min(b, y); r = max(r, y + 1); } return c.at = q ? [a * 2 - HW, b * 2 - UP, q * 2 - HW, r * 2 - UP] : [-10, -20, 10, 0]; }
  function top(g, w, h, t, d, o) {
    const P = painter(d, w, h, o), bot = P.floor, cx = w / 2, gap = min(w / 2, bot * 0.62), half = min(gap, bot * 0.36), u100 = half / 50, fy = bot * 0.76, v = max(40, min(86, h * 0.105)), foot = bot - 22 * u100 / 4, z = min(u100 / 4.12 * 1.75, bot / 330), pz = z * 1.05, away = o.still ? 0 : seg(t, 1.61, 1.93), fly = away * away * (h + 60);
    const wing = w / 2 + 2, open = out(seg(t, 0.14, 0.52)), cw = wing - open * gap * 0.82;
    const cur = P.pic('drape', min(260, wing), h, k => drape(k, min(260, wing), h)), val = P.pic('valance', w, v * 1.2, k => valance(k, w, v)), ten = P.pic('ten', 100 * u100 / 4, 100 * u100 / 4, k => { k.scale(u100 / 4, u100 / 4); k.translate(50, 50); medal(k); });
    const bg = P.pic('stage', w, h, k => stage(k, w, h, fy, d.loc)), hall = room(d.loc), who = d.who || 'magpie';
    if (bg) {
      g.save(); g.translate(0, -fly); g.drawImage(bg, 0, 0, w, h);
      const base = foot, breath = o.still ? 0 : sin(t * 5), ppl = hall.map(([id, x, y, q, draw, front]) => ({ front, id, c: figure(P, id, z * q, draw, '#ffe9b8', 1.9), x: cx + x * u100, y: base + y * u100, q })), st = P.pic('stand', 90 * pz, 76 * pz, k => { k.scale(pz, pz); k.translate(45, 70); stand(k); }), gem = figure(P, 'prize', pz * 1.5, k => loot(k, d.prize), '#fff3b0'), E = gem && (gem.at || P.idle()) && edges(gem), gk = E ? pz * min(1.7, 62 / (E[3] - E[1]), 78 / (E[2] - E[0])) : 0;
      const put = p => show(g, p.c, p.x, p.y, z * p.q, { sy: 1 + breath * 0.018, turn: p.id === 'claw' ? breath * 0.03 : 0 }); for (const p of ppl) if (!p.front) { if (p.q < 2) oval(g, p.x, p.y, 20 * z * p.q, 5 * z * p.q, '#04070c77'); put(p); }
      if (st) g.drawImage(st, cx - 45 * pz, base + 8 * u100 - 70 * pz, 90 * pz, 76 * pz); const land = seg(t, 0.62, 0.86), gy = base + 8 * u100 - 62 * pz; const swell = gk * (1 + (o.still ? 0 : sin(land * PI) * 0.12)); if (E) show(g, gem, cx - (E[0] + E[2]) / 2 * swell, gy + 4 * pz - E[3] * swell, swell);
      for (const p of ppl) if (p.front) put(p);
      // the light: it looks left, then right, then finds it
      const lx = cx + (t < 0.4 ? mixed(-0.62, 0.6, soft(seg(t, 0.14, 0.4))) : mixed(0.6, 0, back(seg(t, 0.42, 0.62)))) * half, r = half * 0.42, ly = base + 8 * u100, ty = -20, found = seg(t, 0.55, 0.7);
      g.beginPath(); g.rect(0, 0, w, h + 80); g.moveTo(cx - 9, ty); g.lineTo(lx - r, ly - 4); g.ellipse(lx, ly - 4, r, r * 0.26, 0, PI, 0, true); g.lineTo(cx + 9, ty); g.closePath(); g.fillStyle = `rgba(9,6,22,${0.8 - 0.42 * found})`; g.fill('evenodd');
      const beam = P.pic('beam', r, ly / 2, k => { k.scale(0.5, 0.5); k.fillStyle = grad(k, 0, 0, 0, ly, '#fff3c4aa', '#ffe9a855', '#ffe9a833'); k.beginPath(); k.moveTo(r - 9, 0); k.lineTo(0, ly); k.lineTo(r * 2, ly); k.lineTo(r + 9, 0); k.fill(); }); if (beam) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55; g.transform(1, 0, (lx - cx) / ly, 1, cx, 0); g.drawImage(beam, -r, 0, r * 2, ly); g.restore(); }
      if (o.spare) for (const [X, Y, a] of [[-0.17, 0.3, 0], [0.15, 0.44, 0.22]]) spark(g, cx + X * half * 1.3, gy - 46 * pz + Y * 40 * pz, 13 * z * sin(PI * (o.still ? 0.5 : seg(t, 0.66 + a, 1.3 + a))));
      g.font = `400 ${round(15 * z)}px 'Lilita One',sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; for (const [k, p] of ppl.entries()) if (p.id !== 'worm0' && p.id !== 'claw') for (let i = 0; i < 2; i++) { const u = o.still ? 0.4 + i * 0.35 : (t * 0.8 + i / 2 + k * 0.23) % 1, q = p.q > 2 ? 1.5 : p.q, X = p.x + (12 + u * 9) * z * q, y = p.y - (ZED[p.id.slice(0, 5)] || 60) * z * p.q - u * 20 * z; g.globalAlpha = sin(u * PI); g.strokeStyle = INK; g.lineWidth = 4; g.strokeText('z', X, y); g.fillStyle = '#fff6e2'; g.fillText('z', X, y); } g.globalAlpha = 1; g.restore();
      // round the edge of the curtain
      const peep = back(seg(t, 0.72, 0.94)), me = figure(P, 'me', z * 1.5, k => S.thief(k, who, { face: 'side', flip: false, m: 0, t: 0, w: 0, mood: 'eek' })); if (peep > 0 && me) show(g, me, cx + gap * (1.25 - peep * 0.4) + away * away * w * 0.7, bot * 0.57, z * 1.5, { flip: -1, turn: -0.3 * peep });
    } else { g.fillStyle = '#1c0a14'; g.fillRect(0, 0, w, h); }
    // curtains last
    const slide = away * away * (cw + 30); if (cur) { g.drawImage(cur, -slide, 0, cw, h); at(g, w, 0, () => g.drawImage(cur, -slide, 0, cw, h), 0, -1, 1); } else { g.fillStyle = '#7c1a2c'; g.fillRect(0, 0, w, h); }
    if (val) g.drawImage(val, 0, -fly * 0.4, w, v * 1.2); if (ten) { const q = 100 * u100 / 4 * (1.5 - 0.5 * open), y = mixed(bot * 0.45, v * 0.72, open) - fly * 0.5; g.drawImage(ten, cx - q / 2, y - q / 2, q, q); }
  }
  const mixed = (a, b, u) => a + (b - a) * u, ZED = { corgi: 22, krake: 46, rex: 46, worm1: 14 };
  M.add('top', { secs: 2, words: d => [d.name || 'The top floor', d.name ? 'The top floor' : ''], draw: top });
})(typeof window !== 'undefined' ? window : globalThis);
