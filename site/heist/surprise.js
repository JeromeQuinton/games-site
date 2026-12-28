// The live surprises, drawn: the runaway bath, the falling armour, the balloon dog, the ship's cannon and the hook. Rules are in core.js (STUNT). Reads a run, never changes it.
// Still pieces are inked once and kept (Deco.put); only what moves is drawn again. 0,0 is the spot on the floor.
((root) => {
  const C = root.Core, { part, stroke: L, grad, gold, box, oval, put, fan } = root.Deco, P = (g, d, c, marks) => part(g, d, c, marks, 0), INK = '#1c1019', G = '#e3b768', PALE = '#fff6e2', W = C.W, TAU = Math.PI * 2, { sin, cos, abs, min, max, PI, floor } = Math, N = C.STUNT;
  const hash = n => { const s = sin(n * 127.1) * 43758.5; return s - floor(s); };
  // Chevrons on the floor along a corridor: this way, and soon. hot runs from 0 to 1.
  function lane(g, x0, x1, y, way, t, hot, half = 15) {
    const a = min(x0, x1), b = max(x0, x1); if (b - a < 8) return; g.save(); g.beginPath(); g.rect(a, y - 22, b - a, 44); g.clip(); g.globalAlpha = 0.18 + 0.2 * hot; box(g, a, y - half - 3, b - a, half * 2 + 6, 0, INK); g.globalAlpha = 0.5 + 0.45 * hot; const go = (t * (50 + 90 * hot)) % 36;
    for (let x = way > 0 ? a - 36 + go : b + 36 - go; way > 0 ? x < b + 20 : x > a - 20; x += way * 36) for (const [c, w] of [[INK, 8], [hot > 0.6 ? '#ffb13d' : PALE, 4]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - way * 5, y - half + 4); g.lineTo(x + way * 6, y); g.lineTo(x - way * 5, y + half - 4); g.stroke(); }
    for (const k of [-1, 1]) { g.strokeStyle = PALE; g.lineWidth = 1.8; g.setLineDash([9, 7]); g.beginPath(); g.moveTo(a, y + k * (half + 3)); g.lineTo(b, y + k * (half + 3)); g.stroke(); } g.setLineDash([]); g.restore();
  }
  const shade = (g, x, y, a, b, k = 0.27) => { g.globalAlpha = k; oval(g, x, y, a, b, '#04090f'); g.globalAlpha = 1; };

  // ---- hotel: the bath
  const bubble = (g, x, y, r) => { oval(g, x, y, r, r, '#f4fbff'); oval(g, x + r * 0.2, y + r * 0.24, r * 0.74, r * 0.7, '#cfe6f0'); oval(g, x - r * 0.12, y - r * 0.12, r * 0.74, r * 0.72, '#ffffff'); oval(g, x + r * 0.36, y + r * 0.3, r * 0.16, r * 0.16, '#9fc6da'); };
  const suds = (g, n) => { for (let i = 0; i < 13; i++) bubble(g, hash(n * 31 + i) * 44 - 2, 4 + hash(n * 17 + i * 3) * 34, 6 + hash(n + i * 7) * 5.5); };
  const tub = g => {
    for (const x of [-24, 22]) { L(g, `M${x} -8 q${x < 0 ? -7 : 7} 3 ${x < 0 ? -4 : 4} 8`, '#8d5f2a', 6); L(g, `M${x} -8 q${x < 0 ? -7 : 7} 3 ${x < 0 ? -4 : 4} 8`, G, 3.4); }
    P(g, 'M-37 -30 C-37 -12 -30 -4 -18 -4 H18 C30 -4 37 -12 37 -30Z', grad(g, 0, -30, 0, -3, '#fffdf4', '#e4dccb', '#a99f8f'), [['M-34 -24 C-32 -12 -26 -8 -16 -8', '#ffffff', 3], ['M-10 -17 H10', G, 1.6]]); fan(g, 0, -8, 9, '#c8964a', 1.4, 5); box(g, -41, -34, 82, 7, 3.5, gold(g, -41, 0, 41, 0)); L(g, 'M-37 -32 H34', '#fff3cf', 1.3);
  };
  const guest = (g, wave) => { // a gentleman who was enjoying that
    L(g, `M12 -40 L${24 + wave * 3} ${-56 - wave * 5}`, '#e59c78', 6.4); g.save(); g.translate(25 + wave * 3, -59 - wave * 5); g.rotate(0.5 + wave * 0.4); box(g, -3, -16, 6, 16, 2.5, '#8b4a28'); box(g, -5.4, -26, 10.8, 11, 3, '#c98f4a'); L(g, 'M-4 -28 v3 M-1.4 -28.6 v3 M1.4 -28.6 v3 M4 -28 v3', PALE, 1.8); g.restore();
    P(g, 'M-16 -28 C-17 -42 -10 -47 0 -47 C10 -47 17 -42 16 -28Z', grad(g, -16, -46, 16, -28, '#f8c19c', '#e59c78', '#b86a4c'), [['M-6 -38 q3 2 6 0 q3 2 6 0', '#a85a40', 1.3]]); L(g, 'M-12 -40 Q-22 -36 -20 -30', '#e59c78', 6);
    P(g, 'M-11 -58 C-12 -47 -6 -44 0 -44 C7 -44 12 -47 11 -58Z', '#f8c19c', [['M-12 -50 C-4 -44 6 -44 12 -51 V-42 H-12Z', '#dd8a68']]); P(g, 'M-15 -57 C-20 -72 -8 -79 0 -78 C10 -79 20 -71 15 -57 C8 -61 -8 -61 -15 -57Z', grad(g, -14, -78, 14, -56, '#ff9ab8', '#d9486e', '#8d1c43'), [['M-14 -59 q3.4 -4 7 -1 q3.4 -4 7 0 q3.4 -4 7 0 q3.4 -3 7 1', '#fbe0a0', 2.4], ['M-9 -72 q4 -4 9 -4', '#ffd6e2', 2]]);
    for (const k of [-1, 1]) { oval(g, 1 + k * 4.4, -54, 3.1, 3.4, '#fffdf4'); oval(g, 2 + k * 4.4, -53.8, 1.5, 1.8, INK); L(g, `M${1 + k * 7} ${-60 + abs(wave)} L${1 + k * 2.4} -58.6`, '#6b3a22', 1.8); } P(g, 'M1 -50.6 C-3 -53 -9 -50 -10 -46 C-6 -47 -3 -46.4 1 -48.4 C5 -46.4 8 -47 12 -46 C11 -50 5 -53 1 -50.6Z', '#6b3a22'); oval(g, 1, -45, 2.6, 2.4, '#5a0f1c'); oval(g, 1.6, -51, 2, 1.8, '#ee8f78');
  };
  const panel = q => { box(q, -11.6, -56, 23.2, 56, 1, grad(q, -11, 0, 11, 0, '#2f8a8a', '#17606c', '#0f3a44')); for (const [a, h] of [[-52, 24], [-24, 20]]) { q.strokeStyle = '#7fc9c4'; q.lineWidth = 1.2; q.strokeRect(-7.6, a, 15.2, h); } oval(q, 8, -27, 2, 2, '#fbe7b2'); P(q, 'M-5 -40 C-4 -46 4 -46 5 -40Z', G); L(q, 'M0 -45 v-3 M-3 -37 v3 M0 -36 v4 M3 -37 v3', G, 1.5); };
  function door(g, S, t) { // the bathroom door, a small brass shower on it
    const x = S.way > 0 ? 13 : W - 13, y = S.y + 16, warn = S.mode === 'warn', gone = S.mode === 'go' || S.mode === 'gone', k = warn ? 1 - S.t / N.bath.warn : 0, j = warn ? sin(t * 62) * (0.8 + k * 2.2) : 0; g.save(); g.translate(x, y); g.scale(S.way, 1);
    put(g, 'sx-frame', 0, 0, -20, -66, 40, 72, q => { box(q, -15, -60, 30, 60, 3, gold(q, -15, 0, 15, 0)); box(q, -11.6, -56, 23.2, 56, 1, '#0c1a22'); if (S.way) L(q, 'M-8 -6 H8', '#1f4a58', 3); }, 1);
    if (!gone) { g.translate(j, 0); g.scale(1 + k * 0.1 * abs(sin(t * 9)), 1); put(g, 'sx-door', 0, 0, -20, -66, 40, 72, panel, 1); }
    else { g.save(); g.translate(-11, 0); g.transform(0.35, -0.24, 0, 1, 0, 0); put(g, 'sx-door', 11, 0, -20, -66, 40, 72, panel, 1); g.restore(); }
    g.restore();
  }
  const hole = (g, S) => { g.save(); g.translate(S.way > 0 ? W - 12 : 12, S.y + 12); g.scale(S.way, 1); put(g, 'sx-hole', 0, 0, -26, -86, 52, 100, q => { P(q, 'M14 0 H-8 L-12 -8 L-6 -14 L-15 -22 L-9 -30 L-17 -36 L-6 -42 L-10 -52 L-2 -58 L-3 -70 L7 -76 L14 -70Z', '#070d14', [['M12 2 H-8 L-11 -8 L-5 -14 L-14 -22 L-8 -30 L-16 -36 L-5 -42 L-9 -52 L-1 -58 L-2 -70 L7 -75', '#5a3b2c', 3]]); for (const [x, y, w, a] of [[-16, 2, 10, 0.3], [-4, 5, 8, -0.2], [-21, -5, 7, 0.9], [8, 4, 9, 0.1]]) { q.save(); q.translate(x, y); q.rotate(a); box(q, -w / 2, -3, w, 6, 1, '#b86a4c'); box(q, -w / 2, -3, w, 2, 1, '#e59c78'); q.restore(); } }, 1); g.restore(); };
  function foam(g, S, t) {
    if (!(S.foam > 0)) return; const a = max(0, min(S.x, S.tail)), b = min(W, max(S.x, S.tail)), q = S.foam; if (b - a < 4) return; g.save(); g.beginPath(); g.rect(a, S.y - 40, b - a, 80); g.clip(); g.globalAlpha = 0.4 * q; box(g, a, S.y - 19, b - a, 38, 0, '#7fcbe4'); g.globalAlpha = 1;
    for (let i = floor(a / 36); i <= b / 36; i++) { const n = ((i % 4) + 4) % 4, wob = sin(t * 5 + i * 1.9), k = min(1, q * 1.25 - hash(i) * 0.25) * (1 + wob * 0.03); if (k < 0.06) continue; g.save(); g.translate(i * 36 + 18, S.y + 1); g.scale(k, k); put(g, 'sx-foam' + n, 0, 0, -36, -34, 72, 68, z => { z.save(); z.translate(-20, -21); suds(z, n + 1); z.restore(); }, 0.8); g.restore(); } g.restore();
  }

  // ---- museum: suits of armour, dark steel with blue plumes, so nobody takes them for the knight who owns the sword
  const suit = g => {
    box(g, -11, -4, 22, 6, 1.5, '#5a3820'); box(g, -11, -4, 22, 2, 1, '#a8713c'); const st = (a, b) => grad(g, a, 0, b, 0, '#dfe8f2', '#8fa2b8', '#44536a');
    L(g, 'M13 -2 V-54', '#6b431b', 3); L(g, 'M12.4 -2 V-54', '#b87a3e', 1.2); P(g, 'M13 -62 L16 -54 C22 -54 22 -45 15 -45 L11.4 -46 V-55Z', st(10, 21));
    for (const k of [-1, 1]) { P(g, `M${k * 2} -20 H${k * 9} L${k * 8} -4 H${k * 2}Z`, st(k * 2 - 4, k * 2 + 7)); L(g, `M${k * 3} -12 H${k * 8}`, '#44536a', 1.4); } P(g, 'M-10 -38 C-13 -30 -10 -22 -8 -17 H8 C10 -22 13 -30 10 -38Z', st(-11, 12), [['M0 -38 V-18', '#ffffff', 1.6], ['M-10 -20 H10', G, 2.4]]); for (const k of [-1, 1]) { L(g, `M${k * 11} -34 L${k * 12} -22`, '#66758c', 5); oval(g, k * 11, -35, 5, 4.4, '#aebccd'); oval(g, k * 12, -21, 3, 3, '#dfe8f2'); }
    P(g, 'M-7.6 -37 C-9 -48 -6 -53 0 -53 C6 -53 9 -48 7.6 -37Z', st(-8, 9), [['M-9 -46.6 H9', INK, 3], ['M-4 -41 v2.4 M0 -41 v3 M4 -41 v2.4', '#33415a', 1.4], ['M0 -53 V-49', '#fff', 1.6]]); P(g, 'M-1 -52 C-6 -66 5 -70 8 -62 C12 -62 11 -55 7 -54 C5 -57 2 -56 1 -52Z', '#2f7fc0', [['M1 -54 C0 -62 4 -65 7 -62', '#a8dcff', 1.4]]);
  };
  const lying = (g, i) => { // what is left of one
    const st = '#8fa2b8'; for (const [x, y, w, a] of [[5, 5, 12, 0.3], [27, 9, 11, -0.5]]) { g.save(); g.translate(x, y); g.rotate(a); box(g, -w / 2, -2.6, w, 5.2, 2, '#66758c'); box(g, -w / 2, -2.6, w, 2, 1, '#c6d2df'); g.restore(); } L(g, 'M-4 11 L36 3', '#6b431b', 3); P(g, 'M36 3 l8 -5 l1 7 l-6 3Z', '#dfe8f2');
    P(g, 'M8 -5 C16 -10 25 -8 28 -3 C27 5 17 8 9 5Z', grad(g, 8, -8, 26, 6, '#dfe8f2', st, '#44536a'), [['M12 -4 L25 -2', '#fff', 1.4]]); g.save(); g.translate(i % 2 ? 36 : 0, i % 2 ? 13 : -6); g.rotate(i % 2 ? 1.4 : -1.1); P(g, 'M-6 6 C-8 -4 -5 -8 0 -8 C5 -8 8 -4 6 6Z', grad(g, -6, 0, 7, 0, '#dfe8f2', st, '#44536a'), [['M-8 -2 H8', INK, 2.6]]); P(g, 'M0 -7 C-4 -16 5 -19 7 -13 C5 -12 2 -11 1 -7Z', '#2f7fc0'); g.restore();
  };
  function row(g, add, run, S, t) {
    const y = S.y - 12; S.suits.forEach((s, i) => {
      if (s.down) { add(S.y - 30, () => { g.save(); g.translate(s.x, S.y - 6); g.scale(s.way, 1); const u = min(1, (s.old || 0) * 7); g.translate(0, -(1 - u) * 8); put(g, 'sx-lying' + i % 2, 0, 0, -16, -28, 66, 50, q => lying(q, i), 1, q => { shade(q, 18, 8, 24, 6, 0.3); }); g.restore(); }); return; }
      const d = C.dist({ x: s.x, y }, run), near = d < 30 && run.moving ? 1 - d / 30 : 0, first = s.t > N.armour.beat, k = s.t > 0 && s.t < 0.2 ? (1 - s.t / 0.2) ** 2 : 0, lean = s.t > 0 ? S.way * (k * 1.5 + (first ? 0.1 + 0.1 * sin(t * 30 + i) : 0.12)) : sin(t * 26) * 0.09 * near;
      add(y + (k ? 14 : 0), () => { shade(g, s.x + 1, y + 1, 14, 5); g.save(); g.translate(s.x, y); g.rotate(lean); put(g, 'sx-suit', 0, 0, -26, -76, 52, 82, suit, 1); g.restore(); });
    });
  }

  // ---- factory: the balloon dog
  const RED = g => grad(g, -20, -30, 20, 20, '#ff9c84', '#e2394b', '#8d1430');
  const dog = g => { // drawn round its middle, 80 wide, looking right
    const sausage = (x, y, a, b, r = 0) => { oval(g, x, y, a + 0.9, b + 0.9, '#7a1026', r); oval(g, x, y, a, b, grad(g, x - a, y - b, x + a, y + b, '#ffb39c', '#ea4152', '#a01a38'), r); g.save(); g.translate(x, y); g.rotate(r); oval(g, -a * 0.3, -b * 0.45, a * 0.3, b * 0.2, '#fff3ee'); g.restore(); };
    sausage(-32, -16, 5, 13, -0.5); sausage(-24, 17, 7, 14, 0.12); sausage(13, 17, 7, 14, -0.12); sausage(-5, 0, 21, 11.5); sausage(-15, 18, 7, 14, -0.05); sausage(22, 17, 7, 14, 0.1); sausage(18, -11, 7, 11, 0.35); sausage(17, -30, 5.6, 12, -0.35); sausage(28, -30, 5.6, 12, 0.3); sausage(35, -17, 13, 8, 0.12);
    oval(g, 47.6, -15.6, 3, 3, INK); oval(g, 32, -20.4, 3, 3.6, '#fffdf4'); oval(g, 33, -20, 1.6, 2, INK); L(g, 'M36 -11 q5 2.4 8 -1.4', '#7a1026', 1.6); for (const [x, y] of [[-24, 5], [14, 6], [15, -20], [24, -20]]) oval(g, x, y, 2.6, 2.2, '#ffcaa8'); P(g, 'M-7 10 L-11 17 H-1 L-4 10Z', '#ffcaa8');
  };
  const pump = g => { shade(g, 0, 3, 20, 6); box(g, -16, -4, 32, 7, 2, '#6b431b'); box(g, -16, -4, 32, 2.4, 1, '#b87a3e'); box(g, -8, -26, 16, 23, 3, gold(g, -8, 0, 8, 0)); L(g, 'M-8 -19 H8 M-8 -9 H8', '#7a5226', 1.6); oval(g, 0, -14, 6.6, 6.6, '#fffdf4'); for (let i = 0; i < 5; i++) { const a = PI * (1.05 + i * 0.225); L(g, `M${cos(a) * 4.6} ${-14 + sin(a) * 4.6} L${cos(a) * 5.8} ${-14 + sin(a) * 5.8}`, i > 2 ? '#d8324f' : INK, 1.3); } };
  function toy(g, add, S, t, still) {
    const h = S.home, B = N.balloon, puff = S.mode === 'puff' ? 1 - S.t / B.warn : 1, beat = S.mode === 'puff' ? abs(sin(t * 7.8)) : 0, wait = S.mode === 'wait';
    add(h.y + 3, () => { put(g, 'sx-pump', h.x, h.y, -24, -50, 48, 60, pump, 1); const y = h.y - 30 + (wait ? 0 : beat * 9); L(g, `M${h.x} ${h.y - 25} V${y - 3} M${h.x - 8} ${y - 4} H${h.x + 8}`, INK, 5.4); L(g, `M${h.x} ${h.y - 25} V${y - 3} M${h.x - 8} ${y - 4} H${h.x + 8}`, '#d8324f', 2.8); const a = PI * (1.05 + (wait || S.mode === 'flat' ? 0 : S.mode === 'puff' ? puff : 1) * 0.95); L(g, `M${h.x} ${h.y - 14} l${cos(a) * 5} ${sin(a) * 5}`, INK, 1.8); });
    if (S.mode === 'flat') { add(S.y - 6, () => { g.save(); g.translate(S.x, S.y); shade(g, 0, 3, 22, 6, 0.2); put(g, 'sx-limp', 0, 0, -34, -20, 68, 34, q => { P(q, 'M-26 2 C-30 -6 -20 -8 -14 -3 C-8 -8 4 -8 8 -4 C14 -12 28 -8 28 0 C26 6 18 5 14 3 C16 9 8 11 6 5 C-2 8 -8 7 -10 5 C-10 11 -20 10 -18 4 C-22 6 -25 5 -26 2Z', RED(q), [['M-20 -2 C-10 -4 0 -3 8 0', '#7a1026', 1.3], ['M12 -5 q6 -3 11 0', '#ffcfc0', 1.6]]); L(q, 'M17 -4 l5 5 m0 -5 l-5 5', INK, 1.6); }, 1); g.restore(); }); return; }
    const fly = S.mode === 'fly', size = wait ? 0.3 : S.mode === 'puff' ? 0.3 + puff * 0.8 + beat * 0.05 : fly ? 0.62 + 0.42 * min(1, S.t / B.fly) : 1.14, up = fly ? 26 + (still ? 0 : sin(t * 21) * 3) : 26 + size * 24, shake = S.mode === 'aim' ? sin(t * 70) * 2.6 : puff > 0.7 && S.mode === 'puff' ? sin(t * 60) * 1.2 : 0;
    if (!fly) add(h.y + 4, () => { const x = h.x + 14, y = h.y - 8; for (const [c, w] of [[INK, 5], ['#d9a856', 2.6]]) L(g, `M${h.x + 7} ${h.y - 8} Q${x + 8} ${y} ${h.x + 6} ${h.y - up + size * 13}`, c, w); });
    add(S.y + (fly ? 26 : 5), () => { shade(g, S.x, S.y + 3, 26 * size, 9 * size, fly ? 0.36 : 0.2); g.save(); g.translate(S.x + shake, S.y - up); const left = cos(S.dir) < 0; if (fly) g.rotate(S.dir + (left ? PI : 0) + (still ? 0 : sin(t * 24) * 0.25)); g.scale(left ? -size : size, size * (fly ? 0.94 + 0.06 * sin(t * 40) : 1)); put(g, 'sx-dog', 0, 0, -48, -50, 104, 90, dog, 1.15); g.restore();
      if (fly) for (let i = 1; i < 6; i++) { const u = (t * 5 + i / 5) % 1, d = 26 + u * 46; g.globalAlpha = 0.75 * (1 - u); oval(g, S.x - cos(S.dir) * d + sin(i * 9 + t * 7) * 7 * u, S.y - up - sin(S.dir) * d + cos(i * 7 + t * 6) * 7 * u, 3 + u * 6, 3 + u * 6, PALE); g.globalAlpha = 1; } });
  }

  // ---- ship: the signal cannon
  const carriage = g => { shade(g, 0, 4, 24, 8); box(g, -19, -12, 38, 13, 4, grad(g, 0, -12, 0, 2, '#a8472f', '#6b2318')); L(g, 'M-15 -10 H15', '#e58a5c', 1.6); for (const x of [-15, 15]) { oval(g, x, 0, 6, 6, '#6b431b'); oval(g, x, 0, 4.4, 4.4, '#b87a3e'); oval(g, x, 0, 1.6, 1.6, G); } };
  const barrel = g => { oval(g, -16, 0, 4.4, 4.4, gold(g, -20, -4, -12, 4)); P(g, 'M-13 -10 C-17 -6 -17 6 -13 10 L22 8 V-8Z', grad(g, 0, -10, 0, 10, '#a9bccb', '#53687f', '#1f2b3c'), [['M-10 -6 L20 -5', '#f2f8fc', 2.4]]); for (const x of [-7, 5]) box(g, x, -10, 4.4, 20, 1.6, gold(g, 0, -10, 0, 10)); box(g, 19, -11.4, 9, 22.8, 3.4, gold(g, 0, -11, 0, 11)); oval(g, 27.4, 0, 3.6, 8.4, '#0a0e16'); };
  const gunAt = S => { const b = S.aims[S.k], a = S.aims[(S.k + S.aims.length - 1) % S.aims.length], to = Math.atan2(b.y - S.y, b.x - S.x), from = Math.atan2(a.y - S.y, a.x - S.x), u = S.load || S.fly || S.mine ? 1 : min(1, (N.cannon.turn - S.t) * 5); return to - Math.atan2(sin(to - from), cos(to - from)) * (1 - u) ** 2; };
  function gun(g, add, run, S, t) {
    add(S.y + 6, () => {
      const a = gunAt(S), kick = max(0, S.rest - 0.9) * 26, lit = !!S.load; g.save(); g.translate(S.x, S.y + 3); g.scale(1.25, 1.25); put(g, 'sx-carriage', 0, 0, -28, -20, 56, 32, carriage, 1); g.translate(-cos(a) * kick, -15 - sin(a) * kick); if (lit) { const u = 1 - S.load.t / N.cannon.fuse; g.scale(1 + 0.1 * u, 1 + 0.1 * u); g.translate(sin(t * 60) * u * 1.4, 0); }
      g.save(); g.rotate(a); if (lit) for (const k of [-1, 1]) { const f = sin(t * 26 + k) * 0.45; g.save(); g.translate(26, k * 3.6); g.rotate(f); box(g, 0, -3.4, 15, 6.8, 2.4, INK); box(g, 0, -2.2, 14, 4.4, 2, S.load.g ? '#e9e2d3' : '#5a4657'); P(g, 'M12 -4 h5 q3 0 3 4 v5 h-8Z', INK); g.restore(); } put(g, 'sx-barrel', 0, 0, -24, -16, 58, 32, barrel, 1.1); g.restore();
      const fx = -cos(a) * 9, fy = -sin(a) * 9 - 9; L(g, `M${fx} ${fy + 3} q3 -5 0 -9`, INK, 4); L(g, `M${fx} ${fy + 3} q3 -5 0 -9`, PALE, 2); if (lit) for (let i = 0; i < 7; i++) { const q = i * 0.9 + floor(t * 20), r = 4 + (i * 5 + floor(t * 20) * 3) % 9; L(g, `M${fx} ${fy - 7} l${cos(q) * r} ${sin(q) * r}`, i % 2 ? '#ffd23f' : '#fff', 1.8); }
      g.restore();
    });
  }
  function target(g, run, S, t) {
    const b = S.aims[S.k], load = S.load, fly = S.fly, hot = load || fly || S.mine, a = fly ? fly.a : S; const d = C.dist(S, b), x1 = b.x, y1 = b.y, near = hot || C.dist(run, S) < 95; g.save(); g.globalAlpha = hot ? 1 : near ? 0.85 : 0.5;
    for (const [c, w] of [[INK, hot ? 7 : 6], [hot ? '#ffb13d' : PALE, hot ? 3.4 : 2.8]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.setLineDash([1, 9]); g.lineDashOffset = -t * 40; if (near) { g.beginPath(); g.moveTo(a.x, a.y - 14); g.quadraticCurveTo((a.x + x1) / 2, (a.y + y1) / 2 - 40 - d * 0.42, x1, y1); g.stroke(); } g.setLineDash([]); g.beginPath(); g.ellipse(x1, y1, 21, 17, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(x1, y1, 9, 7, 0, 0, TAU); g.stroke(); }
    for (let i = 0; i < 4; i++) { const q = i * PI / 2 + (hot ? t * 3 : 0); L(g, `M${x1 + cos(q) * 15} ${y1 + sin(q) * 12} L${x1 + cos(q) * 26} ${y1 + sin(q) * 21}`, INK, 5); L(g, `M${x1 + cos(q) * 15} ${y1 + sin(q) * 12} L${x1 + cos(q) * 26} ${y1 + sin(q) * 21}`, hot ? '#ffb13d' : PALE, 2.6); } if (fly) shade(g, fly.g.x, fly.g.y + 5, 15, 7, 0.45); g.restore();
  }

  // ---- theatre: the hook
  const crook = g => { const d = 'M-34 0 H4 C24 0 24 -24 6 -24 C-6 -24 -8 -13 -1 -10'; L(g, d, '#5a2f16', 7.4); L(g, d, '#c07c3e', 5); L(g, 'M-34 -1.4 H4 C20 -1.4 21 -21 7 -22', '#f0c07a', 1.5); box(g, -31, -4, 5, 8, 1.4, G); };
  const wings = g => { P(g, 'M-14 -62 H16 C14 -40 18 -22 12 4 H-14Z', grad(g, -14, 0, 16, 0, '#5d1022', '#c8283f', '#8d1c33'), [['M-7 -60 C-9 -40 -5 -20 -8 2 M2 -60 C1 -40 6 -20 2 2 M10 -60 C9 -40 12 -20 8 2', '#5d1022', 2.4], ['M-14 1 H14', G, 4], ['M-14 -58 H18', G, 3]]); };
  function cane(g, add, S, t) {
    const x0 = S.way > 0 ? 0 : W; if (S.mode === 'wait') return; const warn = S.mode === 'warn', u = warn ? 1 - S.t / N.hook.warn : 0, tip = warn ? 14 + u * 14 + sin(t * 13) * 5 : S.tip, held = S.got ? 1 : 0;
    add(S.y + 9, () => { g.save(); g.translate(x0, S.y); g.scale(S.way, 1); if (tip > 34) { box(g, 0, -13.8, tip - 30, 7.4 + 2, 3, INK); box(g, 0, -12.8, tip - 30, 7.4, 2, '#5a2f16'); box(g, 0, -12, tip - 30, 5, 2, '#c07c3e'); box(g, 0, -11.4, tip - 30, 1.5, 0.7, '#f0c07a'); } g.translate(tip, -9); if (warn) g.rotate(sin(t * 13) * 0.12); put(g, 'sx-crook', 0, held ? 3 : 0, -40, -34, 68, 44, crook, 1); g.restore(); });
    add(S.y + 24, () => { g.save(); g.translate(x0, S.y + 20); g.scale(S.way, 1); g.transform(1 + (warn ? 0.1 * abs(sin(t * 9)) : 0), 0, 0, 1, 0, 0); put(g, 'sx-wings', 0, 0, -20, -68, 44, 80, wings, 1); g.restore(); });
  }

  // On the floor, under everybody.
  function under(g, run, t) {
    const S = run.floor.stunt;
    if (S.id === 'bath') { const e = S.way > 0 ? 0 : W; if (S.mode === 'warn') { const k = 1 - S.t / N.bath.warn; lane(g, e, W - e, S.y, S.way, t, k); foam(g, { ...S, foam: 1, tail: e, x: e + S.way * (12 + k * 46) }, t); } else foam(g, S, t); }
    if (S.id === 'armour') { const left = S.suits.filter(s => s.t > 0); if (left.length) { const a = left[0], z = left[left.length - 1], end = (S.way > 0 ? z.x : a.x) + S.way * N.armour.reach; lane(g, S.way > 0 ? a.x : z.x, end, S.y, S.way, t, 1); } }
    if (S.id === 'balloon' && (S.mode === 'aim' || S.mode === 'fly')) { const B = N.balloon; let x = S.x, y = S.y, a = S.dir; for (let i = 0; i < (S.mode === 'aim' ? 15 : 10); i++) { let X = x + cos(a) * 14, Y = y + sin(a) * 14; if (X < 26 || X > W - 26) { a = PI - a; X = x + cos(a) * 14; } if (Y < B.top || Y > C.H - 26) { a = -a; Y = y + sin(a) * 14; } x = X; y = Y; if (i < 2) continue; if (i % 2) continue; g.globalAlpha = 1 - i * 0.05; g.save(); g.translate(x, y); g.rotate(a); for (const [c, w] of [[INK, 9], ['#ffb13d', 4.6]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-6, -8); g.lineTo(4, 0); g.lineTo(-6, 8); g.stroke(); } g.restore(); } g.globalAlpha = 1; }
    if (S.id === 'cannon') target(g, run, S, t);
    if (S.id === 'hook' && S.mode !== 'wait') { const e = S.way > 0 ? 0 : W; if (S.mode !== 'back') lane(g, e, e + S.way * S.reach, S.y, S.way, t, S.mode === 'warn' ? 1 - S.t / N.hook.warn : 1); }
  }
  // Standing among people. add(y, draw) sorts by how far down the room it is.
  function draw(g, add, run, t, still) {
    const S = run.floor.stunt;
    if (S.id === 'bath') {
      add(S.y - 8, () => door(g, S, t)); if (S.mode === 'gone') add(S.y - 8, () => hole(g, S));
      if (S.mode === 'go') { add(S.y - 0.5, () => { g.save(); g.translate(S.x - S.way * (S.got ? 14 : 0), S.y + 6 - abs(sin(t * 15)) * 3); g.scale(S.way * 0.94, 0.94); g.rotate(sin(t * 15) * 0.05); const w = floor(t * 9) % 2; put(g, 'sx-guest' + w, 0, 0, -44, -96, 108, 100, q => guest(q, w ? 1 : -0.6), 1); g.restore(); });
        add(S.y + 1, () => { shade(g, S.x, S.y + 8, 40, 8); g.save(); g.translate(S.x, S.y + 8 - abs(sin(t * 15)) * 3); g.scale(S.way, 1); g.rotate(sin(t * 15) * 0.05); put(g, 'sx-tub', 0, 0, -50, -48, 100, 58, q => { for (let i = 0; i < 8; i++) bubble(q, -31 + i * 9, -35 - hash(i + 4) * 5, 5.4 + hash(i) * 3); tub(q); }, 1.1); for (let i = 0; i < 7; i++) { const u = (t * 3 + i / 7) % 1; g.globalAlpha = 1 - u; bubble(g, 40 + u * 16 - i, -4 - sin(u * PI) * (12 + i * 4), 5 - u * 2); g.globalAlpha = 1; } g.restore(); }); }
    }
    if (S.id === 'armour') row(g, add, run, S, t); if (S.id === 'balloon') toy(g, add, S, t, still); if (S.id === 'cannon') gun(g, add, run, S, t); if (S.id === 'hook') cane(g, add, S, t);
  }
  // How somebody who has been hit is drawn: flat on their back, or turning over in the air.
  function pose(g, d) { const p = d.pose; if (p.flat && d.dizzy > 0) { g.translate(cos(d.dir) < 0 ? -16 : 16, -5); g.rotate((cos(d.dir) < 0 ? 1 : -1) * 1.42 * min(1, d.dizzy * 5)); } else if (p.up || p.spin) { g.translate(0, -p.up - 24); g.rotate(p.spin); g.translate(0, 24); } }
  // What shines in a dark room.
  const lit = F => { const S = F.stunt; return S.id === 'bath' ? [{ x: S.mode === 'go' ? S.x : S.way > 0 ? 14 : W - 14, y: S.y - 16, r: 64 }] : S.id === 'armour' ? S.suits.map(s => s.down ? { x: s.x + s.way * 16, y: S.y + 2, r: 34 } : { x: s.x, y: S.y - 26, r: 36 }) : S.id === 'hook' ? [{ x: (S.way > 0 ? S.tip : W - S.tip), y: S.y - 10, r: 50 }] : [{ x: S.x, y: S.y - 26, r: 62 }, ...(S.aims ? [{ ...S.aims[S.k], r: 34 }] : [])]; };
  // A building in its own file: Surprise.own[stunt id] = { under(g, run, t), draw(g, add, run, t, still), lit(F) }, each of them optional.
  const own = {}, of = F => own[F.stunt.id], none = () => [];
  root.Surprise = { own, pose, under: (g, run, t) => ((of(run.floor) || { under }).under || none)(g, run, t), draw: (g, add, run, t, still) => ((of(run.floor) || { draw }).draw || none)(g, add, run, t, still), lit: F => ((of(F) || { lit }).lit || none)(F) };
})(globalThis);
