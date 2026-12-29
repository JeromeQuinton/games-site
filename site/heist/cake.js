// The wedding cake: three tiers on a silver plate, with two sugar thieves on top. As loot, wobbling above a thief's head, and as a slippery splat on the floor.
((root) => {
  const D = root.Deco, { part, stroke, grad, oval } = D, INK = '#1c1019', TAU = Math.PI * 2;
  const HIGH = [10, 9, 8], WIDE = [14.6, 10.4, 6.6], FLAT = 0.23; // the tiers, bottom first
  const drum = (w, h) => `M${-w} ${-h} V0 A${w} ${w * FLAT} 0 0 0 ${w} 0 V${-h} A${w} ${w * FLAT} 0 0 1 ${-w} ${-h}Z`;
  const rose = (g, x, y, r) => { oval(g, x, y, r + 0.7, r + 0.6, '#6e1526'); oval(g, x, y, r, r * 0.92, '#d8324c'); oval(g, x - r * 0.25, y - r * 0.3, r * 0.5, r * 0.4, '#ff9db0'); };

  // Each piece stands on 0,0. torn: whatever sat on it has gone.
  function tier(g, i, torn) {
    const w = WIDE[i], h = HIGH[i], r = w * FLAT, pink = i === 1, at = a => [Math.sin(a) * w, Math.cos(a) * r];
    part(g, drum(w, h), pink ? grad(g, -w, 0, w, 0, '#ffd3da', '#f7a3b4', '#c96a86') : grad(g, -w, 0, w, 0, '#fffdf4', '#fbeedb', '#cfae9f'), [[`M${-w} ${-h * 0.62} A${w} ${r} 0 0 0 ${w} ${-h * 0.62} V${-h} H${-w}Z`, '#7a3a4a26']], 0);
    // swags of icing, with a gold bead where they meet
    const n = [5, 4, 3][i], c = pink ? '#fffaf0' : '#ee7f98', pins = Array.from({ length: n + 1 }, (_, k) => at(-1.45 + 2.9 * k / n));
    for (let k = 0; k < n; k++) { const [a, b] = pins[k], [d, e] = pins[k + 1]; stroke(g, `M${a} ${b - h * 0.8} Q${(a + d) / 2} ${(b + e) / 2 - h * 0.22} ${d} ${e - h * 0.8}`, c, i ? 1.5 : 1.9); }
    for (const [x, y] of pins.slice(1, -1)) oval(g, x, y - h * 0.76, 1.15, 1.15, '#d9a02f');
    for (let k = 0, m = [11, 9, 7][i]; k <= m; k++) { const [x, y] = at(-1.5 + 3 * k / m); oval(g, x, y - 0.5, 1.25, 1.15, k > m * 0.62 ? '#e2c6b4' : '#fffdf6'); }
    oval(g, 0, -h, w, r, pink ? '#ffe3e6' : '#fffdf6'); stroke(g, `M${-w * 0.96} ${-h + 0.5} A${w} ${r} 0 0 0 ${w * 0.96} ${-h + 0.5}`, '#ffffff', 0.9);
    if (torn) mess(g, i, w, h, r); else if (i < 2) oval(g, 0.8, -h + 0.3, WIDE[i + 1] + 1, r * 0.8, '#8a4a5a55');
  }
  // Torn icing, golden sponge and jam where a tier used to be.
  function mess(g, i, w, h, r) {
    const u = w / 10; g.save(); g.translate(0, -h); g.scale(u, u);
    part(g, 'M-8 0 C-8.6 -3 -5 -2.4 -4.6 -4.4 C-3.6 -6.4 -1.4 -3.6 0 -4.2 C1.6 -5.4 2.4 -2.4 4.2 -3.2 C6.4 -3.8 8.4 -1.8 7.6 0.4 C5 2.6 -5 2.8 -8 0Z', grad(g, -6, -5, 6, 2, '#ffe2a0', '#eeb35c', '#b9722f'), [['M-8 -0.2 C-3 1.4 3 1.2 8 -0.6', '#c22f47', 1.3], ['M-4 -2.6 h.1 M-1 -2 h.1 M2.4 -1.6 h.1 M5 -1.4 h.1 M0.6 -3 h.1', '#9a5a22', 0.9]], 0);
    part(g, 'M-9.6 0 C-9 -2 -6.6 -1.4 -5.6 0.4 C-3.6 1.6 -2 0.6 0 1.4 C2.4 2 4.4 0.4 6 0.6 C7 -1.4 9.4 -1.6 9.6 0.2 C8.6 2 8.4 4.6 7.2 4.6 C6 4.6 6.4 2.8 4.6 2.8 C3.4 2.8 3.6 6.8 2.2 6.8 C0.8 6.8 1.4 3 -0.6 3 C-2.4 3 -2 5 -3.4 5 C-4.8 5 -4.4 2.4 -6.2 2.2 C-8 2 -9.4 1.4 -9.6 0Z', '#fffdf6', [['M7.4 4 C6.4 4 6.8 2.2 5 2.2 M2.4 6.2 C1.2 6 1.8 2.4 0 2.4', '#d9b3ae', 0.8]], 0);
    g.restore(); if (i) rose(g, -w * 0.5, -h - 1.6, 1.8);
  }
  // Two sugar thieves, both masked: one in a top hat, one in a veil.
  function pair(g) {
    part(g, 'M1 0 C0.4 -4 1 -9.6 4 -9.8 C7.6 -9.6 7.4 -4 7.6 0Z', '#dceaf5', [['M6 -8 L6.8 -1', '#a9bfd6', 0.8]], 0.9);
    part(g, 'M1.2 0 L2.8 -5 H5 L6.4 0Z', '#ffffff', [], 0.8); oval(g, 3.7, -6.7, 2, 2.1, '#f2b88f'); stroke(g, 'M2 -7 H5.4', INK, 1.3); oval(g, 3.8, -9.1, 1.6, 0.9, '#ee5a76');
    part(g, 'M-5.6 0 L-5.3 -5 H-1.7 L-1.2 0Z', '#2c2038', [], 0.8); part(g, 'M-4.4 -5 L-3.5 -2 L-2.6 -5Z', '#ffffff', [], 0); oval(g, -3.5, -6.7, 2, 2.1, '#f2b88f'); stroke(g, 'M-5.2 -7 H-1.8', INK, 1.3);
    part(g, 'M-5.2 -9 L-5.5 -13 H-1.5 L-1.8 -9Z', '#54437a', [['M-5 -9.7 H-2', '#d8324c', 1.1]], 0.8); stroke(g, 'M-6.3 -8.9 H-0.7', '#54437a', 1.5);
  }
  const PIECE = {
    plate: g => { oval(g, 0, 1.6, 17, 4.4, '#8d9aad'); oval(g, 0, 0.6, 17, 4.2, '#eef3f8'); oval(g, 0, 0.8, 14.6, 3.3, '#b9c4d2'); },
    low: g => tier(g, 0), lowTorn: g => { tier(g, 0, true); for (const [x, q] of [[-3.4, -0.2], [1.6, 0.25]]) { g.save(); g.translate(x, -HIGH[0] - 2); g.rotate(q); part(g, 'M-1.1 0 V-5.4 H1.1 V0Z', '#2c2038', [], 0.7); part(g, 'M-1.4 -5 H1.2 C3.4 -5.2 3.4 -7.2 1.4 -7.2 H-1.4Z', '#4a3a58', [], 0.7); g.restore(); } rose(g, 8.6, -HIGH[0] - 1, 1.9); },
    mid: g => { tier(g, 1); rose(g, -9, -0.6, 1.9); rose(g, 7.6, 0.8, 1.7); }, midTorn: g => { tier(g, 1, true); rose(g, -9, -0.6, 1.9); rose(g, 7.6, 0.8, 1.7); },
    top: g => { tier(g, 2); rose(g, 5, 0.6, 1.6); g.save(); g.translate(-0.4, -HIGH[2] + 0.4); pair(g); g.restore(); }
  };
  const SETS = { 3: ['low', 'mid', 'top'], 2: ['low', 'midTorn'], 1: ['lowTorn'] }, count = n => n === undefined ? 3 : Math.max(1, Math.min(3, n | 0));

  // Every picture is painted and inked once for each size, then only copied.
  const kept = new Map(), size = s => Math.min(6, Math.max(1, Math.ceil(s * 4) / 4));
  function pic(name, s, x, y, w, h, draw, e = 0.9) {
    const id = name + '/' + s; let c = kept.get(id); if (c) { kept.delete(id); kept.set(id, c); return c; } const make = () => { const q = document.createElement('canvas'); q.width = Math.ceil(w * s); q.height = Math.ceil(h * s); return q; }, raw = make(), k = raw.getContext('2d');
    k.setTransform(s, 0, 0, s, -x * s, -y * s); draw(k); if (e && D.on) { c = make(); D.ink(c, raw, e, null, s); } else c = raw;
    kept.set(id, c); if (kept.size > 60) kept.delete(kept.keys().next().value); return c;
  }
  const stamp = (g, name, s) => g.drawImage(pic(name, s, -20, -26, 40, 36, PIECE[name]), -20, -26, 40, 36);

  // On the floor, on a shelf, in a list.
  function whole(g, n) {
    g.translate(0, 8.4); g.scale(0.78, 0.78); PIECE.plate(g);
    if (n < 3) { for (const [x, y, r] of [[-15, 0.6, 1.5], [13.4, 1.8, 1.2], [16, 0, 0.9]]) oval(g, x, y, r, r * 0.8, '#eeb35c'); part(g, 'M6 3.4 C8 1 13 0.6 14.6 1.6 C16.4 3 12 5 9.6 4.8 C7.6 4.8 5 4.6 6 3.4Z', '#fffdf6', [], 0); }
    if (n < 2) part(g, 'M-15 2.6 C-13 0 -8 1.6 -6 3 C-4 5 -9 5.4 -11 4.8 C-14 5 -16.6 4.2 -15 2.6Z', '#ffd3da', [], 0);
    let y = 0; SETS[n].forEach((name, i) => { g.save(); g.translate(n === 2 && i ? 1.4 : 0, y); g.rotate(n === 2 && i ? 0.09 : 0); PIECE[name](g); g.restore(); y -= HIGH[i]; });
  }
  function loot(g, tiers) { const n = count(tiers), m = g.getTransform(); g.drawImage(pic('whole' + n, size(Math.hypot(m.a, m.b)), -20, -32, 40, 50, k => whole(k, n), 0.7), -20, -32, 40, 50); }

  // Held up. How high the plate rests, and whose hands are under it.
  const REST = { magpie: 73, velvet: 78, pocket: 66, dapper: 81, biscuit: 59, nan: 75 }, SLEEVE = { magpie: ['#1f4a68', '#f0b48c'], velvet: ['#6d2a92', '#fffaf0'], pocket: ['#3f6fc4', '#f0b48c'], dapper: ['#8f1f38', '#5d4a72'], biscuit: ['#23406e', '#fff3dc'], nan: ['#8a62b8', '#f0b48c'] };
  // The same in each outfit: sleeve, hand, and a height where a hat is too hard to squash. Kept by outfit.
  const SKIN = '#f0b48c', WORN = { seagull: ['#a4b4c8', SKIN], flamingo: ['#ff86a8', SKIN], goose: ['#ffc93a', SKIN], pyjamas: ['#b98be8', '#fff6e6'], filmstar: ['#f0d9ac', '#5a2348'], opera: ['#fff8f2', '#fff8f2'], dino: ['#7cc72e', SKIN], bee: ['#3a2632', SKIN], astronaut: ['#eef2f8', SKIN, 79], holiday: ['#35c8c1', '#f3c59c'], jester: ['#e8386f', '#fffaf0'], pirate: ['#e2472f', SKIN], hotdog: ['#d99a4e', '#fff3dc'], sheep: ['#f4efe6', '#5f4d5c'], scuba: ['#f0c3a4', SKIN], rock: ['#5a5270', SKIN], super: ['#e8434a', SKIN], king: ['#e02a45', '#fffdf6'], flowers: ['#e8ad62', '#fff3dc'], owl: ['#a4662f', SKIN, 78], box: ['#3f6fc4', SKIN, 74] };
  const wear = who => { const O = root.Outfits, k = O && O.worn[who]; return k && O.LOOKS[k] && O.LOOKS[k].who === who && WORN[k] ? k : ''; }, sleeve = who => WORN[wear(who)] || SLEEVE[who], rest = who => sleeve(who)[2] || REST[who];
  function arms(g, who) {
    const up = rest(who), [a, b] = sleeve(who), w = 13, low = -up * 0.42;
    for (const k of [-1, 1]) { stroke(g, `M${k * 7} ${low} C${k * 19} ${low - 3} ${k * 19} ${-up + 16} ${k * w} ${-up + 4}`, a, 4.6); oval(g, k * w, -up + 4.6, 2.8, 2.2, b); }
  }
  const mitts = (g, b, w) => { for (const k of [-1, 1]) for (const y of [0, 2.3]) { oval(g, k * (w + 0.6 - y * 0.3), 1.2 + y, 3, 1.6, b); oval(g, k * (w + 0.6 - y * 0.3) - 0.8, 0.8 + y, 1.1, 0.5, '#ffffff66'); } };
  // Draw this just before the thief, so the raised arms pass behind the face. o.who, as for carried.
  function reach(g, o, scale = 2) { const who = o.who, up = REST[who] && rest(who); if (up) g.drawImage(pic('arms' + who + wear(who), size(scale), -24, -up - 2, 48, up, q => arms(q, who)), -24, -up - 2, 48, up); }
  // o: tiers left, wob 0 to 1, lean -1 to 1, t the time, still: no movement. who sets the height and the hands; without it the plate clears every hat.
  function carried(g, o, scale = 2) {
    const n = count(o.tiers), wob = Math.max(0, Math.min(1, o.wob || 0)), t = o.t || 0, s = size(scale), who = REST[o.who] ? o.who : '', up = who ? rest(who) : 81, l = Math.max(-1, Math.min(1, o.lean || 0));
    const big = wob > 0.7, much = l / (Math.abs(l) + 0.3) * 1.3, shake = o.still ? 0 : Math.sin(t * 31) * wob * wob * 0.16 + Math.sin(t * 7) * 0.04, k = much * (0.08 + 0.92 * wob) + shake;
    g.save(); g.translate(0, -up); g.scale(0.9, 0.9); g.rotate(k * 0.05); stamp(g, 'plate', s); if (who) g.drawImage(pic('mitts' + who + wear(who), s, -20, -4, 40, 12, q => mitts(q, sleeve(who)[1], 14.4)), -20, -4, 40, 12);
    SETS[n].forEach((name, i) => { if (i) { g.translate(k * (i === 2 ? 3.1 : 2.4), -HIGH[i - 1]); g.rotate(k * (i === 2 ? 0.24 : 0.13)); } else g.rotate(k * (n === 1 ? 0.16 : 0.03)); stamp(g, name, s); });
    if (big) { const h = -HIGH[n - 1] * 0.6, w = WIDE[n - 1] + 2.8, j = o.still ? 0 : Math.sin(t * 40) * 0.6; g.lineCap = 'round'; for (const [c, z] of [[INK, 3.4], ['#fff6da', 1.6]]) { g.strokeStyle = c; g.lineWidth = z; g.beginPath(); for (const q of [-1, 1]) for (const e of [0, 1]) { const x = q * (w + e * 2.8 + j), y = 5.2 - e * 1.8; g.moveTo(x, h - y); g.quadraticCurveTo(x + q * 1.8, h, x, h + y); } g.stroke(); } }
    g.restore();
  }

  // Icing on the floor: flat, no ink, a wet shine and a skid through it. Six shapes, each painted once.
  function splat(g, v) {
    let s = v * 7919 + 17; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 4; i++) r();
    const N = 9, pts = Array.from({ length: N }, (_, i) => { const a = (i + r() * 0.5) / N * TAU, k = 0.66 + r() * 0.14; return [Math.cos(a) * 16 * k, Math.sin(a) * 8.6 * k, 3.2 + r() * 2.2]; });
    const blob = () => { g.beginPath(); g.ellipse(0, 0, 11.6, 6.4, 0, 0, TAU); for (const [x, y, q] of pts) { g.moveTo(x + q, y); g.ellipse(x, y, q, q * 0.66, 0, 0, TAU); } }, drops = [0, 1, 2, 3].map(i => [(i % 2 ? 1 : -1) * (12 + r() * 3.4), (i < 2 ? -1 : 1) * (4 + r() * 3), 0.9 + r() * 0.9]);
    const all = (dy, c) => { g.save(); g.translate(0, dy); g.fillStyle = c; blob(); g.fill(); for (const [x, y, q] of drops) oval(g, x, y, q * 1.3, q * 0.8, c); g.restore(); };
    all(1.3, '#7a4a6a88'); all(0, '#f6cdd6'); g.save(); g.translate(-0.4, -0.7); g.scale(0.9, 0.86); g.fillStyle = '#fff4ec'; blob(); g.fill(); g.restore();
    stroke(g, 'M-7.6 2.2 C-3 -0.6 2 4.2 8 0.8 M-5.6 4.2 C-2 2 2.4 5.6 6.6 3.2', '#e29aae', 1.3); stroke(g, 'M-9.4 -1.6 C-7.6 -4 -4 -4.8 -1.4 -4.6', '#ffffff', 1.7); stroke(g, 'M1.6 -4.4 H2.6', '#ffffff', 1.7); stroke(g, 'M6 -2.8 C8 -2.2 9.4 -1.4 10 -0.4', '#a9dcea', 1.4);
    for (let i = 0; i < 4; i++) oval(g, -8 + r() * 16, -2 + r() * 5, 0.9, 0.7, i ? '#dfa050' : '#d8324c');
  }
  function patch(g, o) {
    const left = o.left ?? 8; if (left <= 0) return; const v = Math.abs(Math.floor(o.seed ?? (o.x || 0) * 3 + (o.y || 0) * 5)) % 6, m = g.getTransform(), was = g.globalAlpha;
    g.globalAlpha = was * Math.min(1, left); g.drawImage(pic('patch' + v, size(Math.hypot(m.a, m.b)), -19, -12, 38, 24, k => splat(k, v), 0), -19, -12, 38, 24); g.globalAlpha = was;
  }
  root.Cake = { loot, carried, reach, patch, sleeve };
})(globalThis);
