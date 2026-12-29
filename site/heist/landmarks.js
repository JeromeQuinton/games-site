// Landmarks: one thing that marks a floor out from its neighbours, so you remember "the floor with the whale".
// It only draws, and only into the kept picture under everything else, so nothing here moves, stands in the way or costs anything while playing.
//
// To add one: Landmarks.table.<building> = { <floor number>: { name, floor(g, at, F), wall(g, at, F), wide } }. Both parts are optional.
//   wall:  drawn over the finished far wall, y from -50 to 0. Cover at.x0 to at.x1 and nothing else: that stretch never holds the stairs.
//          at.x is its middle. at.k is 1 or -1: which way has the more room.
//   floor: drawn on the bare floor, before the edge band, the lamplight and the shade in the corners. Keep it as dark as the floor it covers, and flat.
//          It is drawn straight into each strip, so it asks seen(y, h) before drawing and leaves out what isn't in this one. Keep each shape small.
// A building whose floor doesn't go through Stages.edge calls Landmarks.floor(id, g, F) once in its own, straight after its floor is laid.
((root) => {
  const D = root.Deco, { part, stroke: L, grad, gold, glow, box, oval, path } = D, { star, ring, noise, at: put, rim } = root.Stages.kit, P = (g, d, c, marks) => part(g, d, c, marks, 0);
  const W = 360, H = 560, INK = '#1c1019', TAU = Math.PI * 2, { sin, cos, PI } = Math, COLS = [22, 128, 232, 338], ROWS = [30, 130, 230, 330, 430, 530];
  // Which part of the floor the strip being painted holds. Anything outside it is left out.
  let head = -1e9, foot = 1e9; const seen = (y, h) => y + h >= head && y <= foot, slab = (g, x, y, w, h) => { if (seen(y, h)) g.fillRect(x, y, w, h); };
  // The longest stretch of wall the stairs leave free. They stand at one of four places. wide: right along to the corner, when they stand at an end.
  const spot = (F, wide) => { const x = F.stairs.x; return x === 128 ? { x: 260, x0: 160, x1: W, k: 1 } : x === 232 ? { x: 100, x0: 0, x1: 200, k: -1 } : wide ? x < 180 ? { x: 207, x0: 54, x1: W, k: 1 } : { x: 153, x0: 0, x1: 306, k: -1 } : { x: 180, x0: 90, x1: 270, k: x < 180 ? 1 : -1 }; };
  const panel = (g, s, a, b) => { g.fillStyle = grad(g, 0, -50, 0, 0, a, b); g.fillRect(s.x0, -50, s.x1 - s.x0, 50); };

  // ---- the museum: a sea dragon in the stone. Its tail is by the way in, its body winds between the cases, and its head is on the wall.
  const DRAGON = { bone: '#b89f6b', pale: '#d8c28c', groove: '#2a2116' };
  // Points along the spine, close together: [x, y, which way it runs, how far along from 0 to 1].
  let line = null; const spine = s => { if (line && line.x === s.x) return line; const a = s.x === 260 ? 232 : 128, b = 360 - a, d = b > a ? 1 : -1, out = [], run = (x0, y0, x1, y1, x2, y2, x3, y3) => { for (let i = 0; i < 40; i++) { const u = i / 40, v = 1 - u; out.push([v * v * v * x0 + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u * x3, v * v * v * y0 + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * y3]); } };
    run(a, 0, a - 9 * d, 40, a + 9 * d, 80, a, 130); run(a, 130, a - 6 * d, 180, a + 4 * d, 230, a, 280); run(a, 280, a, 345, b, 315, b, 380); run(b, 380, b, 430, b - 8 * d, 460, b + 4 * d, 500); run(b + 4 * d, 500, b + 16 * d, 540, b + 60 * d, 536, b + 88 * d, 520);
    line = out.map(([x, y], i) => { const q = out[Math.min(i + 1, out.length - 1)], p = out[Math.max(0, i - 1)]; return [x, y, Math.atan2(q[1] - p[1], q[0] - p[0]), i / out.length]; }); line.x = s.x; return line; };
  // One curved bone as a flat shape, from x0,y0 by way of x1,y1 to x2,y2 and w wide. Far quicker to paint than a line that thick.
  const curved = (g, x0, y0, x1, y1, x2, y2, w) => { const l = []; g.beginPath(); for (let i = 0; i < 5; i++) { const u = i / 4, v = 1 - u, dx = v * (x1 - x0) + u * (x2 - x1), dy = v * (y1 - y0) + u * (y2 - y1), n = w / 2 / (Math.hypot(dx, dy) || 1), x = v * v * x0 + 2 * v * u * x1 + u * u * x2, y = v * v * y0 + 2 * v * u * y1 + u * u * y2; if (i) g.lineTo(x - dy * n, y + dx * n); else g.moveTo(x - dy * n, y + dx * n); l.push([x + dy * n, y - dx * n]); } g.lineTo(x2 + (x2 - x1) * 0.06, y2 + (y2 - y1) * 0.06); for (let i = 4; i >= 0; i--) g.lineTo(l[i][0], l[i][1]); g.fill(); };
  const flipper = (g, x, y, a, k) => { if (seen(y - 16, 50)) put(g, x, y, () => { for (const [c, w, o] of [[DRAGON.groove + 'b0', 5, 1.4], [DRAGON.bone, 3, 0]]) { g.fillStyle = c; g.fillRect(-2, o - w / 2 - 0.8, 18, w + 1.6); for (let i = -2; i <= 2; i++) curved(g, 17, i * 2.6 + o, 32, i * 5 + o, 54 - Math.abs(i) * 5, i * 5.4 + 8 + o, w); } }, a, k); };
  const OCT = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [cos(i * PI / 4 + PI / 8) * 1.04, sin(i * PI / 4 + PI / 8) * 1.04]);
  function dragon(g, s) {
    const S = spine(s); for (const [i, q, k] of [[46, 0.12, 1], [46, PI - 0.12, 1], [106, 0.3, 0.8], [106, PI - 0.3, 0.8]]) flipper(g, S[i][0], S[i][1] - 4, q, k); g.lineCap = 'round';
    for (const [c, w, o] of [[DRAGON.groove + 'b0', 4.4, 1.4], [DRAGON.bone, 2.4, 0]]) { g.fillStyle = c; for (let i = 42; i < 112; i += 5) { const [x, y, t] = S[i], r = 26 * sin(PI * (i - 34) / 86) + 3, e = 12 + r * Math.abs(cos(t)); if (!seen(y - e, e * 2)) continue; for (const q of [t - PI / 2, t + PI / 2]) curved(g, x, y + o, x + cos(q) * r * 0.8 - cos(t) * 4, y + sin(q) * r * 0.8 - sin(t) * 4 + o, x + cos(q) * r + cos(t) * 7, y + sin(q) * r + sin(t) * 7 + o, w); } }
    // the backbone, four bones at a time: each eight-sided, in a groove of its own. Every other one is paler
    const bones = (l, c, more, w, o) => { g.fillStyle = c; for (const [x, y, t, u] of l) { g.beginPath(); const a = cos(t), b = sin(t), r = (u < 0.2 ? 5 : u < 0.6 ? 6.6 : 6.6 - (u - 0.6) * 12) + more; for (let i = 0; i < 8; i++) { const p = OCT[i][0] * w, q = OCT[i][1] * r, X = x + o + p * a - q * b, Y = y + o + p * b + q * a; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); } g.fill(); } };
    for (let i = 0; i < S.length; i += 8) { const l = [S[i], S[i + 2], S[i + 4], S[i + 6]], y = Math.min(l[0][1], l[3][1]) - 9; if (!seen(y, Math.abs(l[0][1] - l[3][1]) + 18)) continue; bones(l, DRAGON.groove, 1.4, 3.2, 0.9); bones([l[0], l[2]], DRAGON.pale, 0, 2.2, 0); bones([l[1], l[3]], DRAGON.bone, 0, 2.2, 0); }
  }
  function dragonHead(g, s) {
    panel(g, s, '#9c8052', '#6b5434'); for (let i = 0; i < 9; i++) L(g, `M${s.x0 + noise(i + 3) * 190} ${-46 + noise(i + 31) * 42} q9 ${noise(i) * 6 - 3} 20 0`, '#3a2c1a44', 1.2);
    const n = s.x === 260 ? 232 : 128, k = n < s.x ? 1 : -1; g.save(); g.translate(n, 0); g.scale(k, 1);
    for (const [c, w] of [[DRAGON.groove, 12], ['#cbb27c', 8.4]]) L(g, 'M0 2 C-3 -10 -2 -22 14 -27', c, w); for (let i = 0; i < 6; i++) { const u = i / 5, x = u * u * 15 - 2 * u, y = -1 - 25 * u + 2 * u * u; put(g, x, y, () => L(g, 'M-4 0 H4', '#5a4528', 1.4), u * 1.1); }
    // the skull: a long smile, a great many teeth
    part(g, 'M10 -30 C16 -45 36 -46 48 -38 C64 -35 84 -31 97 -25 C99 -21 95 -19 90 -19.4 L36 -17 C22 -15 8 -20 10 -30Z', grad(g, 0, -44, 0, -16, '#fbeecb', '#dcc48c', '#a98a54'), [['M46 -37 C40 -32 40 -26 44 -21', '#8a6c3c', 1.6], ['M60 -31 L90 -24', '#fff8e0', 1.6]], 2);
    part(g, 'M18 -17 C30 -11 60 -12 92 -16 C94 -13 90 -9 84 -8.4 C60 -4 30 -3 16 -13Z', grad(g, 0, -17, 0, -4, '#e8d3a0', '#a98a54'), [], 2);
    g.fillStyle = '#fffaf0'; g.strokeStyle = INK; g.lineWidth = 0.8; g.beginPath(); for (let i = 0; i < 9; i++) { const x = 41 + i * 5.8; g.moveTo(x, -18 + i * -0.15); g.lineTo(x + 1.8, -12.4); g.lineTo(x + 3.6, -18 + i * -0.15); } g.fill(); g.stroke();
    oval(g, 28, -31, 7.4, 6.8, INK); ring(g, 28, -31, 4.6, '#8a6c3c', 1.3); oval(g, 84, -26.4, 2.2, 1.2, INK); g.restore();
    frame(g, s, '#74512c', '#d8b070');
  }
  // A narrow frame round the stretch of wall. Open at the foot, so it never looks like a door.
  function frame(g, s, a, b) { g.fillStyle = INK; g.fillRect(s.x0, -50, s.x1 - s.x0, 5.4); for (const x of [s.x0, s.x1 - 5]) g.fillRect(x, -50, 5, 50); g.fillStyle = a; g.fillRect(s.x0 + 1, -49.4, s.x1 - s.x0 - 2, 3.6); for (const x of [s.x0 + 1, s.x1 - 4]) g.fillRect(x, -49.4, 3, 49.4); g.fillStyle = b; g.fillRect(s.x0 + 1, -49.4, s.x1 - s.x0 - 2, 1.1); }

  const edges = (g, s) => { g.fillStyle = INK; for (const x of [s.x0, s.x1 - 2.4]) g.fillRect(x, -50, 2.4, 50); };

  // ---- the factory: the old furnace, delighted to see you, and a floor of fired brick to stand it on
  function hearth(g) {
    g.fillStyle = '#2c1c1a'; slab(g, 14, 12, W - 28, H - 24); ['#5f4037', '#674539', '#573a33', '#6d4a3a'].forEach((c, k) => { g.fillStyle = c;
      for (let y = 0; y < 45; y++) if (seen(12 + y * 12, 12)) for (let x = 0, r = y % 2; x < 13; x++) { if (Math.floor(noise(x * 7 + y * 13) * 4) !== k) continue; const X = Math.max(14, 14 + x * 28 - r * 14), X1 = Math.min(W - 14, 14 + (x + 1) * 28 - r * 14); if (X1 - X > 3) g.fillRect(X + 0.7, 12 + y * 12 + 0.7, X1 - X - 1.4, Math.min(10.6, H - 13 - (12 + y * 12))); } });
  }
  function furnace(g, s) {
    panel(g, s, '#7c4a34', '#4a2a22'); g.fillStyle = '#2e191477'; for (let r = 0; r < 8; r++) { const y = -49 + r * 6.2; g.fillRect(s.x0, y - 0.5, s.x1 - s.x0, 1); for (let x = s.x0 + (r % 2) * 7; x < s.x1; x += 14) if (r < 2 || Math.abs(x - s.x) > 62) g.fillRect(x - 0.5, y, 1, 6.2); }
    for (const k of [-1, 1]) for (const [w, c] of [[11, INK], [8, '#a8623c'], [2, '#f0b888']]) L(g, `M${s.x + k * 88} -52 V-30 Q${s.x + k * 88} -17 ${s.x + k * 74} -17 H${s.x + k * 60}`, c, w);
    glow(g, s.x, -14, 84, '255,130,50', 0.5); const x = s.x;
    part(g, `M${x - 66} 0 V-26 C${x - 64} -44 ${x - 40} -48 ${x} -48 C${x + 40} -48 ${x + 64} -44 ${x + 66} -26 V0Z`, grad(g, 0, -48, 0, 0, '#6d7480', '#434a58', '#262b38'), [[`M${x - 58} -28 C${x - 54} -40 ${x - 30} -44 ${x - 4} -44`, '#aab4c0', 2]], 2.4);
    for (const i of [0, 1, 4, 7, 8]) { const u = (i - 4) / 4; oval(g, x + u * 60, -8 - 34 * Math.sqrt(1 - u * u * 0.72), 1.5, 1.5, '#b9c2cc'); }
    // a grin with a fire behind it
    const m = `M${x - 46} -22 C${x - 30} -14 ${x + 30} -14 ${x + 46} -22 C${x + 44} -6 ${x + 24} -2 ${x} -2 C${x - 24} -2 ${x - 44} -6 ${x - 46} -22Z`; part(g, m, grad(g, 0, -20, 0, -2, '#a82c1c', '#f0702a', '#ffc85a'), [[`M${x - 34} -2 q5 -11 9 -3 q5 -13 11 -1 q6 -14 12 0 q6 -13 12 0 q5 -12 11 1 q5 -9 9 3Z`, '#ffe9a0'], [`M${x - 30} -20 V0 M${x - 18} -20 V0 M${x - 6} -20 V0 M${x + 6} -20 V0 M${x + 18} -20 V0 M${x + 30} -20 V0`, '#2a2028', 2.6]], 3);
    for (const k of [-1, 1]) { const X = x + k * 22; oval(g, X, -32, 9.4, 9.4, INK); oval(g, X, -32, 8, 8, '#d9a856'); oval(g, X, -32, 6.2, 6.2, '#fdf4dc'); oval(g, X + 1.4 * k, -30, 2.7, 3, INK); L(g, `M${X - 8} -40.4 Q${X} -47.4 ${X + 8} -40.4`, INK, 2.8); }
    edges(g, s);
  }

  // ---- the ship: something enormous has swum up to the glass, and somebody has let its tail into the planks
  const TAIL = 'M0 9 C-2 3 -3 0 -4 -2 C-9 -1 -14 -4 -17 -10 C-11 -10 -4 -9 0 -4 C4 -9 11 -10 17 -10 C14 -4 9 -1 4 -2 C3 0 2 3 0 9Z';
  function timber(g) { // scrubbed pale planks, running up the ship, plainly there to stand on
    g.fillStyle = '#443b2f'; slab(g, 0, 0, W, H); const C = ['#8a7e68', '#827661', '#918570', '#867a64'], all = []; for (let x = 0; x < 20; x++) for (let y = -1, d = (x * 67) % 140; y < 5; y++) if (seen(y * 140 + d, 140)) all.push([x * 18, y * 140 + d, noise(x * 7 + y * 13)]);
    C.forEach((c, k) => { g.fillStyle = c; for (const [x, y, n] of all) if (Math.floor(n * 4) === k) g.fillRect(x + 0.6, y + 0.6, 16.8, 138.8); });
    g.fillStyle = '#6b5d4540'; for (const [x, y, n] of all) { slab(g, x + 4 + n * 9, y + 12 + n * 30, 0.9, 84); } g.fillStyle = '#51452f'; for (const [x, y] of all) for (const [a, b] of [[4, 5], [12, 133]]) slab(g, x + a, y + b, 1.6, 1.6);
    for (const [x, y, k] of [[180, 282, 1.7], [128, 130, 1], [232, 130, 1], [128, 430, 1], [232, 430, 1]]) if (seen(y - 20, 40)) put(g, x, y, () => P(g, TAIL, '#4f5f5a9c'), 0, k); // let into the wood
  }
  function whale(g, s) {
    const { x, k } = s, a = s.x0 + 3, b = s.x1 - 3, glass = `M${a + 12} -44 H${b - 12} Q${b - 4} -44 ${b - 4} -36 V-15 Q${b - 4} -7 ${b - 12} -7 H${a + 12} Q${a + 4} -7 ${a + 4} -15 V-36 Q${a + 4} -44 ${a + 12} -44Z`;
    panel(g, s, '#7d8f7c', '#4a5d50'); g.fillStyle = '#a3233a'; g.fillRect(s.x0, -5, s.x1 - s.x0, 5); g.fillStyle = '#e3b768'; g.fillRect(s.x0, -6.4, s.x1 - s.x0, 1.4); g.save(); g.clip(path(glass)); g.fillStyle = grad(g, 0, -44, 0, -7, '#2f8f9c', '#12485e'); g.fillRect(a, -46, b - a, 42);
    for (let i = 0; i < 5; i++) P(g, `M${a + 10 + i * 42} -46 h12 l-14 42 h-16Z`, '#bff0e81c'); g.translate(x, 0); g.scale(k, 1);
    part(g, 'M-110 -40 C-70 -46 10 -45 42 -39 C66 -34 78 -26 80 -18 C76 -12 60 -8 30 -4 L-110 6Z', grad(g, 0, -44, 0, -4, '#5a7898', '#34506e', '#22384f'), [['M-100 -38 C-60 -43 10 -42 40 -36', '#86a6c0', 3], ['M80 -18 C50 -14 26 -18 4 -14 C-20 -10 -60 -2 -110 4 V20 H60Z', '#e6ddc6'], ['M72 -13 C46 -8 20 -11 -8 -3 M66 -9 C44 -5 26 -6 8 0 M46 -14 C20 -13 -2 -10 -30 0', '#9c9a90', 1.3]], 2.2);
    L(g, 'M80 -18 C50 -14 28 -18 14 -21 C9 -22 7 -25 8 -28', INK, 2.2); // a very long, very pleased mouth
    oval(g, -4, -26, 8.6, 7.6, '#1d3044'); oval(g, -4, -26, 6.4, 5.8, '#fffaf0'); oval(g, -2, -25.6, 3.7, 4.2, INK); oval(g, -0.6, -27.4, 1.3, 1.4, '#ffffff'); L(g, 'M-11 -30 Q-4 -36 4 -30', '#1d3044', 2.4);
    for (const [X, Y, r] of [[-40, -33, 3], [-34, -29, 2.1], [-46, -27, 2.4], [30, -34, 2.2], [36, -31, 1.7]]) { oval(g, X, Y, r, r * 0.9, '#cfd6c4'); oval(g, X, Y, r * 0.45, r * 0.4, '#5a6a6a'); }
    for (const [X, Y, r] of [[86, -30, 2.6], [81, -37, 1.8], [87, -20, 1.6]]) ring(g, X, Y, r, '#dff8f0cc', 1.1); g.restore();
    P(g, `M${a + 16} -43 h16 l-15 35 h-10 v-20Z M${b - 46} -43 h7 l-15 35 h-7Z`, '#ffffff1e'); rim(g, glass, '#c98a4a', 4); L(g, glass, '#f3cf94', 1);
    for (let i = 0; i < 7; i++) { const X = a + 14 + i * (b - a - 28) / 6; for (const Y of [-44, -7]) { oval(g, X, Y, 1.7, 1.7, '#5a3418'); oval(g, X - 0.3, Y - 0.4, 1, 1, '#ffe3b0'); } }
    edges(g, s);
  }

  // ---- the theatre: the painted moon, asleep on its wires, over a night sky laid out on the boards
  function nightCloth(g) {
    const x = 38, y = 58, w = 284, h = 444, one = (X, Y, w, h, c) => { if (seen(Y, h)) { g.fillStyle = c; g.fillRect(X, Y, w, h); } };
    for (const [a, w, d, c] of [[1, 2.6, 7, '#15121f'], [1.6, 1.4, 5.6, '#b9a26a']]) for (const Y of [y - 5, y + h - 2]) if (seen(Y, 7)) { g.fillStyle = c; for (let i = 0; i < 57; i++) g.fillRect(x + a + i * 5, Y + (7 - d) * 0.43, w, d); } // a fringe along both ends
    one(x - 1, y + 3, w + 5, h + 3, '#17101c88'); one(x - 1.6, y - 1.6, w + 3.2, h + 3.2, '#15121f'); one(x, y, w, h, '#46517e'); // pale enough for a dark cloak to show
    for (const [Y, r, c] of [[440, 24, '#535c88'], [470, 22, '#606690']]) { if (seen(Y - 32, 64)) for (let i = 0; i < 6; i++) oval(g, x + 24 + i * 47.2, Y, 23.6, r * (0.7 + 0.5 * noise(i + Y)), c); one(x, Y, w, y + h - Y, c); } // clouds, low on the cloth
    for (const X of [98, 262]) { one(X, y, 3, h, '#2c345866'); one(X + 3, y, 2, h, '#ffffff0c'); } g.strokeStyle = '#c9b06a66'; g.lineWidth = 1.4; g.strokeRect(x + 6, y + 6, w - 12, h - 12);
    for (const r of [0, 1, 2, 3, 4, 5]) for (let c = 0; c < 4; c++) { if (r === 5 || c === 0 && r > 3) continue; const x = [62, 128, 232, 298][c] + noise(r * 5 + c) * 16 - 8, y = ROWS[r] + (r ? 0 : 46) + noise(r + c * 7) * 24 - 12; if (seen(y - 10, 20)) star(g, x, y, 5 + noise(r * 3 + c) * 4, '#d9c07a6e', 5, 0.42, noise(c + r)); }
    for (let i = 0; i < 46; i++) { const Y = 70 + noise(i + 71) * 350; if (seen(Y - 2, 4)) oval(g, 48 + noise(i + 2) * 262, Y, 1, 1, '#e6dcb866'); }
  }
  function moon(g, s) {
    const { k } = s, x = s.x + k * (s.x === 180 ? 40 : 52); // off to the side, clear of the words beside the stairs
    panel(g, s, '#1c2350', '#3a3a70'); for (let i = 0; i < 26; i++) oval(g, s.x0 + 6 + noise(i + 5) * (s.x1 - s.x0 - 12), -44 + noise(i + 60) * 32, 0.9, 0.9, '#fff3cf');
    g.save(); g.translate(x, -1.4); g.scale(k * 0.93, 0.93); L(g, 'M-8 -54 V-44 M6 -50 V-46 M-100 -50 V-24 M-82 -50 V-26 M34 -50 V-20 M-50 -50 V-40 M-118 -50 V-40 M24 -50 V-38', '#b9a884', 1.1); glow(g, 0, -26, 62, '255,220,140', 0.55);
    for (const [X, Y, r] of [[-50, -35, 6.4], [25, -36, 4.6], [-118, -35, 5]]) { star(g, X, Y, r + 1.8, INK, 5, 0.46); star(g, X, Y, r, '#f0cd84', 5, 0.46); }
    part(g, 'M10 -47 C-14 -50 -26 -34 -20 -19 C-15 -6 4 -2 17 -11 C6 -10 0 -15 1 -20 C6 -20 9 -22 7 -25 L2 -29 C2 -37 4 -42 10 -47Z', grad(g, -22, 0, 14, 0, '#fff6d4', '#f6d584', '#d99c3c'), [['M-18 -36 C-23 -26 -18 -14 -8 -8', '#fffdf0', 2.6], ['M-7 -17 a3 2.4 0 1 0 0.1 0Z', '#eaa070']], 2.2);
    L(g, 'M-9 -28 q4 4 9 0.6', INK, 1.9); L(g, 'M-7 -26 l-1.6 2 M-3 -25.4 l-0.4 2.4', INK, 1.1); L(g, 'M-4 -15 q5 2.4 6 -3', INK, 1.6);
    part(g, 'M-21 -33 C-20 -46 -6 -51 9 -47 C-2 -47 -8 -41 -9 -36 C-12 -33 -17 -32 -21 -33Z', '#a3233a', [['M-17 -44 L-10 -34 M-9 -49 L-4 -42', '#f3d694', 2]], 1.8); L(g, 'M-20 -36 Q-30 -34 -29 -25', INK, 4.4); L(g, 'M-20 -36 Q-30 -34 -29 -25', '#a3233a', 2.6); oval(g, -29, -23, 4, 4, INK); oval(g, -29, -23, 2.9, 2.9, '#fff6e2');
    for (const [X, w] of [[-90, 0.95], [27, 0.62]]) put(g, X, -9, () => part(g, 'M-34 9 C-40 -2 -28 -8 -22 -5 C-20 -16 -4 -18 1 -9 C8 -16 20 -12 20 -4 C32 -6 38 2 33 9Z', grad(g, 0, -16, 0, 8, '#a9aed2', '#5f659c'), [['M-26 0 Q-20 -6 -14 0 M-4 -4 Q3 -10 9 -2', '#d3d6ec', 1.8]], 2), 0, w);
    g.restore(); g.fillStyle = grad(g, 0, -5, 0, 0, '#6b4a30', '#2a1810'); g.fillRect(s.x0, -4.6, s.x1 - s.x0, 4.6); frame(g, s, '#5a3a26', '#a87a48');
  }

  // ---- the palace: washing day. The bloomers are the size of a carriage. Slatted boards keep everybody's feet dry
  function duckboards(g) {
    g.fillStyle = '#3a2d2898'; for (const x of COLS) slab(g, x - 19, 8, 38, H - 16); const across = f => { for (const y of ROWS) for (let c = 0; c < 3; c++) if (seen(y - 19, 38)) f(COLS[c], y, COLS[c + 1] - COLS[c]); }; across((x, y, w) => g.fillRect(x + 19, y - 19, w - 38, 38));
    for (const [k, c] of [[1, '#7d6242'], [0, '#735939']]) { let n = 0; const slat = (x, y, w, h) => { if ((noise(n++) > 0.5) == k) slab(g, x, y, w, h); }; g.fillStyle = c; for (const x of COLS) for (let y = 12; y < H - 14; y += 9) slat(x - 17.5, y, 35, 6.6); for (const y of ROWS) for (let c = 0; c < 3; c++) for (let x = COLS[c] + 21; x < COLS[c + 1] - 25; x += 9) slat(x, y - 17.5, 6.6, 35); }
    g.fillStyle = '#3a2a1c55'; for (const x of COLS) for (const k of [-13, 11]) slab(g, x + k, 12, 2, H - 28); across((x, y, w) => { for (const k of [-13, 11]) g.fillRect(x + 21, y + k, w - 42, 2); });
  }
  function washing(g, s) {
    const { x, k } = s, peg = (X, Y) => { box(g, X - 1.9, Y - 4, 3.8, 9, 1, INK); box(g, X - 1, Y - 3.2, 2, 7.4, 0.6, '#d9a868'); };
    panel(g, s, '#4a689c', '#2c4272'); g.strokeStyle = '#1e305c88'; g.lineWidth = 1; g.beginPath(); for (let r = 0; r < 4; r++) { const y = -46 + r * 12; g.moveTo(s.x0, y); g.lineTo(s.x1, y); for (let X = s.x0 + (r % 2) * 9; X < s.x1; X += 18) { g.moveTo(X, y); g.lineTo(X, y + 12); } } g.stroke();
    g.save(); g.translate(x, 0); g.scale(k, 1); L(g, 'M-104 -45 Q0 -33 104 -45', INK, 3); L(g, 'M-104 -45 Q0 -33 104 -45', '#f1e6cc', 1.3);
    // the bloomers: two great legs, frills, bows and a crown behind
    part(g, 'M-32 -41 H32 C36 -30 46 -18 46 -8 C38 -3 14 -3 5 -7 C4 -14 2 -20 0 -22 C-2 -20 -4 -14 -5 -7 C-14 -3 -38 -3 -46 -8 C-46 -18 -36 -30 -32 -41Z', grad(g, 0, -42, 0, -3, '#ffffff', '#eef0f8', '#b4bedb'), [['M-32 -37 H32', '#d97a96', 3], ['M-26 -33 Q-34 -20 -36 -10 M26 -33 Q34 -20 36 -10 M-14 -32 Q-18 -20 -20 -9 M14 -32 Q18 -20 20 -9', '#b4bedb', 1.8], ['M-46 -9.6 q5 4 10 0.6 q5 4 10 1 q5 3 10 0 q5 3 11 -0.4 M46 -9.6 q-5 4 -10 0.6 q-5 4 -10 1 q-5 3 -10 0 q-5 3 -11 -0.4', '#d97a96', 1.6]], 2.2);
    P(g, 'M-9 -23 L-11 -33 L-5 -28.6 L0 -35 L5 -28.6 L11 -33 L9 -23Z', '#d9a640'); for (const X of [-40, 40]) { oval(g, X - 3, -12.6, 3.2, 2.2, '#d97a96', 0.4); oval(g, X + 3, -12.6, 3.2, 2.2, '#d97a96', -0.4); oval(g, X, -12.4, 1.4, 1.4, '#8f3d5c'); } for (const X of [-28, 0, 28]) peg(X, -41);
    // one long stocking each side, and a very small jumper for a very short dog
    for (const [X, q] of [[-62, 1], [-73, -1]]) part(g, `M${X - 4} -42 H${X + 4} V-20 C${X + 4} -15 ${X + 4 + 5 * q} -14 ${X + 5 * q} -9 H${X - 3} C${X - 5} -14 ${X - 4} -18 ${X - 4} -22Z`, '#f1e6cc', [[`M${X - 6} -36 h14 M${X - 6} -30 h14 M${X - 6} -24 h14 M${X - 6} -18 h14`, '#7a5aa0', 2.6]], 1.6); peg(-62, -42); peg(-73, -43);
    part(g, 'M58 -41 H82 L87 -31 L82 -29 V-16 H58 V-29 L53 -31Z', '#4a8a70', [['M58 -20 H82 M58 -36 H82', '#f1e6cc', 2.2], ['M66 -29 a2.4 2.4 0 1 0 4 0 M73 -29 a2.4 2.4 0 1 0 4 0', '#f1e6cc', 1.4]], 1.8); peg(62, -42); peg(78, -43); g.restore();
    g.fillStyle = '#f1e6cc'; g.fillRect(s.x0, -3, s.x1 - s.x0, 3); g.fillStyle = INK + '66'; g.fillRect(s.x0, -3.8, s.x1 - s.x0, 1); edges(g, s);
  }

  // ---- helpers for the upper floors
  const face = (g, s, f) => { g.save(); g.translate(s.x, 0); g.scale(s.k, 1); f(); g.restore(); }; // drawn round the middle, turned towards the roomy side
  const both = (g, f) => { for (const k of [1, -1]) { g.save(); g.scale(k, 1); f(k); g.restore(); } };
  const shelf = (g, s, y, c, l) => { box(g, s.x0, y, s.x1 - s.x0, -y, 0, c); g.fillStyle = l; g.fillRect(s.x0, y, s.x1 - s.x0, 1.2); g.fillStyle = INK; g.fillRect(s.x0, y - 1.2, s.x1 - s.x0, 1.2); };
  const planks = (g, s, a, b, c, w = 20) => { panel(g, s, a, b); g.fillStyle = c; for (let x = s.x0 + w; x < s.x1 - 4; x += w) g.fillRect(x, -50, 1.2, 50); };

  // ---- the hotel: a moose who used to carry the bags; a spice for every guest; a clock with a moustache
  function moose(g, s) {
    planks(g, s, '#6a3a2c', '#40221e', '#2a151655', 25); glow(g, s.x, -28, 74, '255,206,130', 0.42);
    face(g, s, () => {
      part(g, 'M-27 -40 H27 C29 -26 24 -9 0 -1 C-24 -9 -29 -26 -27 -40Z', '#8f5a30', [['M-23 -37 H23 C25 -25 19 -12 0 -5 C-19 -12 -25 -25 -23 -37Z', '#d9a856', 1.4]], 2.2);
      both(g, () => { part(g, 'M9 -34 C18 -29 25 -28 31 -30 C38 -17 60 -13 80 -22 C88 -26 92 -35 93 -46 C88 -41 84 -38 80 -37 C81 -42 80 -46 78 -49 C74 -43 70 -39 65 -38 C65 -42 64 -46 61 -49 C58 -43 54 -39 49 -38 C48 -42 46 -46 43 -48 C41 -42 38 -38 33 -37 C26 -35 18 -37 11 -40Z', '#e8cf9c', [['M31 -30 C38 -17 60 -13 80 -22 C86 -25 90 -30 91 -36 C80 -26 50 -22 31 -34Z', '#b98f58'], ['M36 -32 C48 -26 62 -26 76 -32', '#fff3cf', 1.6]], 2.2); part(g, 'M11 -33 C19 -34 25 -30 27 -24 C20 -22 14 -24 10 -28Z', '#7a4a2c', [['M14 -30 Q20 -30 23 -26', '#d99a72', 2]], 1.8); });
      part(g, 'M-12 -39 C-14 -30 -11 -24 -16 -15 C-19 -5 -10 -1 0 -1 C10 -1 19 -5 16 -15 C11 -24 14 -30 12 -39 C6 -44 -6 -44 -12 -39Z', '#8d5a36', [['M-20 -17 C-10 -22 10 -22 20 -17 V4 H-20Z', '#c08a5c'], ['M-8 -38 C-10 -30 -8 -26 -10 -20', '#b57c4e', 2.2]], 2.4);
      both(g, () => { oval(g, 7, -11.6, 2.4, 3, INK, 0.4); oval(g, 6.4, -28, 4.6, 4.6, INK); oval(g, 6.4, -28, 3.4, 3.4, '#fffaf0'); oval(g, 5.4, -26.8, 1.8, 2, INK); P(g, 'M1 -28.4 C2 -34 11 -34 12 -28.4Z', '#6d4227'); L(g, 'M1.6 -28.4 H11.6', INK, 1.4); }); L(g, 'M-9 -5.6 Q0 -2.4 9 -5.6', INK, 1.6);
      part(g, 'M-12 -36.6 L-9 -47 C-3 -49.6 8 -49 12 -46 L13 -36 C6 -39.6 -5 -40 -12 -36.6Z', '#d8344a', [['M-13 -38 C-5 -41.6 6 -41 14 -37.6', '#f0cd84', 3.4], ['M-6 -45 L-7 -41', '#ff8a94', 1.8]], 2); // still in uniform
    });
    // a sign on one antler: do not disturb
    const X = s.x + s.k * 62; L(g, `M${X - 4} -23 L${X} -19 L${X + 4} -23`, '#f3d694', 1.2); box(g, X - 7, -19, 14, 15, 1.6, INK); box(g, X - 5.8, -17.8, 11.6, 12.6, 1, '#2f8a7a'); P(g, `M${X + 1} -15.6 a4.2 4.2 0 1 0 3 6.4 a4.6 4.6 0 0 1 -3 -6.4Z`, '#fff3cf'); edges(g, s);
  }
  const SPICE = [['#d8482c', 'chilli'], ['#e0a02c', 'star'], ['#5f8a3c', 'leaf'], ['#8a4a26', 'dots'], ['#f0d9a4', 'bulb'], ['#b8642c', 'star'], ['#8d5a9a', 'leaf']];
  function spices(g, s) {
    planks(g, s, '#8a5a34', '#55321e', '#3a201055', 22); const w = s.x1 - s.x0, n = Math.round(w / 31), d = (w - 10) / n;
    for (let i = 0; i < n; i++) {
      const x = s.x0 + 5 + d * (i + 0.5), [c, m] = SPICE[i % 7], r = d / 2 - 2.4, lvl = [-31, -25, -34, -28, -33, -22, -30][i % 7];
      box(g, x - r, -39, r * 2, 33, 5, INK); box(g, x - r + 1.6, -37.4, r * 2 - 3.2, 30, 3.8, '#c9d8c8'); P(g, `M${x - r + 1.6} ${lvl} Q${x - 4} ${lvl - 4} ${x} ${lvl} T${x + r - 1.6} ${lvl} V-11 Q${x + r - 1.6} -7.4 ${x + r - 5} -7.4 H${x - r + 5} Q${x - r + 1.6} -7.4 ${x - r + 1.6} -11Z`, c);
      box(g, x - r + 1.4, -46.6, r * 2 - 2.8, 8.4, 2, INK); box(g, x - r + 2.8, -45.2, r * 2 - 5.6, 5.6, 1.2, i % 2 ? '#d9a868' : '#b8503c'); g.fillStyle = '#ffffff44'; g.fillRect(x - r + 3.4, -36, 2.4, 25);
      box(g, x - r + 3, -26, r * 2 - 6, 15, 1.4, INK); box(g, x - r + 4, -25, r * 2 - 8, 13, 1, '#fbf0d4');
      if (m === 'chilli') { L(g, `M${x - 5} -20.6 C${x - 1} -14 ${x + 3} -14 ${x + 6} -16`, '#c8321e', 4.4); L(g, `M${x - 6} -21 l-1.6 -2`, '#4a7a34', 2.2); } else if (m === 'star') star(g, x, -18.4, 5.6, '#a8642c', 8, 0.42); else if (m === 'leaf') { L(g, `M${x} -13.4 V-22 M${x} -15 l-4 -3 M${x} -15 l4 -3 M${x} -19 l-3 -3 M${x} -19 l3 -3`, '#4a7a34', 2.2); } else if (m === 'dots') { for (const [a, b] of [[-4, -20], [1, -22], [4, -18], [-1, -16.6], [-5, -15.6], [4, -14.4]]) oval(g, x + a, b, 1.6, 1.6, '#4a2c1a'); } else P(g, `M${x} -24 C${x + 1} -20 ${x + 6} -19 ${x + 5} -15 C${x + 4} -12.6 ${x - 4} -12.6 ${x - 5} -15 C${x - 6} -19 ${x - 1} -20 ${x} -24Z`, '#c9a878');
      if (!i) { for (const [w, c] of [[4, INK], [2, '#aab4c0']]) L(g, `M${x - r - 1} -34 L${x + r + 1} -9 M${x + r + 1} -34 L${x - r - 1} -9`, c, w); box(g, x - 5, -27, 10, 9.4, 2, INK); box(g, x - 3.8, -25.8, 7.6, 7, 1.2, '#f0c050'); L(g, `M${x} -23.4 v2`, INK, 1.8); } // this one is kept locked up
    }
    shelf(g, s, -6, '#a8703c', '#e8b070'); L(g, `M${s.x0} -13 H${s.x1}`, INK, 3.4); L(g, `M${s.x0} -13 H${s.x1}`, '#d99a54', 1.6); edges(g, s);
  }
  function clock(g, s) {
    planks(g, s, '#33305c', '#211d3e', '#ffffff10', 20); glow(g, s.x, -26, 90, '255,206,120', 0.6); const G = '#d9a640', D = '#8d5f2a', H1 = '#fbe7b2';
    face(g, s, () => { both(g, () => {
      part(g, 'M14 -8 C30 -2 44 -14 54 -10 C60 -7 58 0 52 -1 H88 C95 -4 95 -14 87 -15 C81 -15 80 -9 84 -7 C74 -5 74 -16 66 -24 C60 -31 50 -30 48 -24 C47 -19 53 -17 55 -20 C58 -16 50 -12 44 -16 C36 -22 38 -36 20 -40Z', G, [['M18 -14 C32 -8 42 -20 52 -16 C64 -13 66 -4 84 -4', D, 2.4], ['M22 -34 C34 -32 34 -20 42 -14 M52 -27 C58 -27 64 -20 68 -13', H1, 2]], 2.2);
      P(g, 'M46 -26 C44 -36 52 -42 60 -40 C56 -38 58 -34 62 -35 C60 -29 52 -28 46 -26Z', INK); P(g, 'M48.4 -28 C47 -35 52 -39.6 56 -39 C54 -36 56 -33 59 -33 C56 -30 52 -30 48.4 -28Z', G); });
      oval(g, 0, -23, 23.4, 22.6, INK); oval(g, 0, -23, 21.6, 20.8, G); ring(g, 0, -23, 19.6, H1, 1.4); oval(g, 0, -23, 17.8, 17.2, INK); oval(g, 0, -23, 16.4, 15.8, '#fff6e0'); });
    const x = s.x; g.strokeStyle = INK; g.lineCap = 'butt'; for (const [q, w] of [[0, 2.6], [1, 1.4]]) { g.lineWidth = w; g.beginPath(); for (let i = 0; i < 12; i++) if (!!(i % 3) == q) { const a = i * PI / 6; g.moveTo(x + sin(a) * 14.6, -23 - cos(a) * 14); g.lineTo(x + sin(a) * 11.4, -23 - cos(a) * 11); } g.stroke(); }
    for (const k of [-1, 1]) { oval(g, x + k * 5.4, -28, 2.8, 3.2, INK); oval(g, x + k * 5.4 + 0.8, -29, 0.9, 1, '#fffaf0'); } // the holes you wind it by
    L(g, `M${x} -21 C${x - 4} -24 ${x - 8} -19 ${x - 11.4} -16.4 M${x} -21 C${x + 4} -24 ${x + 6} -19 ${x + 8.6} -16.6`, INK, 3.4); oval(g, x, -21.6, 2.2, 2.2, INK); oval(g, x, -21.6, 1, 1, G); L(g, `M${x - 3.4} -14.4 Q${x} -12.4 ${x + 3.4} -14.4`, '#a3233a', 1.7);
    part(g, `M${x - 11} -43 L${x - 14} -50 H${x + 14} L${x + 11} -43 Q${x} -46.6 ${x - 11} -43Z`, G, [[`M${x - 12} -46 Q${x} -49 ${x + 12} -46`, H1, 1.6]], 1.8); edges(g, s);
  }

  // ---- the museum: a duchess who sat for a very long time; a telescope that needs the whole wall
  function duchess(g, s) {
    panel(g, s, '#5c2434', '#3a1826'); const a = s.x0 + 6, b = s.x1 - 6, w = b - a; box(g, a, -48.6, w, 47, 1.6, INK); g.fillStyle = grad(g, a, -48, b, -2, '#f3d07c', '#a87434', '#f0cd84', '#94622c', '#e8bf68'); g.fillRect(a + 1.6, -47, w - 3.2, 43.8); g.strokeStyle = '#7a4c20'; g.lineWidth = 1; g.strokeRect(a + 4.2, -44.6, w - 8.4, 39);
    for (const X of [a + 5, b - 5]) for (const Y of [-44, -6.4]) { oval(g, X, Y, 5, 4.4, INK); oval(g, X, Y, 3.7, 3.2, '#fbe7b2'); } box(g, a + 7, -41.6, w - 14, 33, 0.6, INK);
    g.save(); g.beginPath(); g.rect(a + 8, -40.6, w - 16, 31); g.clip(); g.fillStyle = grad(g, 0, -41, 0, -9, '#40594e', '#1f3230'); g.fillRect(a, -41, w, 33);
    face(g, s, () => {
      P(g, 'M-90 -44 H-40 C-52 -32 -70 -26 -92 -24Z', '#7a2f3c'); L(g, 'M-90 -30 C-70 -31 -56 -36 -46 -43', '#e3b768', 1.4);
      part(g, 'M-72 -4 V-19 C-72 -27 -61 -27 -60 -19 C-40 -15 20 -15 44 -17 C46 -31 64 -33 66 -21 V-4Z', '#35508a', [['M-70 -12 C-40 -8 30 -8 64 -12', '#6d8ac0', 1.8]], 2); // the couch
      part(g, 'M-54 -14 C-46 -24 -26 -26 -10 -20 C2 -30 18 -33 30 -28 C36 -20 32 -12 20 -10 C-8 -7 -40 -7 -54 -14Z', '#e9a13c', [['M-48 -14 C-36 -20 -20 -18 -8 -12 M-10 -20 C-4 -14 6 -12 14 -12', '#b06a24', 1.8], ['M-36 -22 C-28 -24 -20 -22 -14 -20', '#ffd98a', 1.8]], 2);
      part(g, 'M-52 -16 L-63 -18 L-62 -13 L-52 -11Z', '#f0a8a0', [], 1.7); L(g, 'M-63 -18 l-2.4 0.4 M-62 -13.4 l-2.6 -0.6', INK, 2.4); part(g, 'M20 -21 C24 -14 34 -12 42 -16 L40 -21 C34 -18 28 -20 26 -26Z', '#f0a8a0', [], 1.7);
      part(g, 'M26 -27 L24 -38 L33 -35 C37 -37 42 -37 45 -35 L53 -39 L52 -28 C54 -18 46 -14 39 -14 C31 -14 25 -19 26 -27Z', '#f4b6ac', [['M27 -36 L31 -32 M51 -36 L48 -32', '#c9736e', 2.4], ['M48 -18 a4 3 0 1 0 0.1 0Z M30 -18 a4 3 0 1 0 0.1 0Z', '#ea8a84']], 2);
      oval(g, 39.4, -22, 5.6, 4.2, INK); oval(g, 39.4, -22, 4.5, 3.2, '#e88e88'); oval(g, 37.8, -22, 0.9, 1.4, INK); oval(g, 41, -22, 0.9, 1.4, INK); L(g, 'M31.4 -28.4 q2.4 1.6 4.4 0 M43 -28.4 q2.4 1.6 4.4 0', INK, 1.5); L(g, 'M36 -16.8 Q39.4 -14.8 43 -16.8', INK, 1.2);
      star(g, 39, -37.4, 3.8, '#fff3cf', 5, 0.5); for (let i = 0; i < 6; i++) oval(g, 30 + i * 3.6, -12.4 + sin(i * 0.63) * 1.6, 1.7, 1.7, '#fffaf0');
    }); g.restore(); box(g, s.x - 11, -7.4, 22, 5, 1, INK); box(g, s.x - 10, -6.6, 20, 3.4, 0.6, '#fbe7b2'); edges(g, s);
  }
  function telescope(g, s) {
    panel(g, s, '#1d2150', '#34346c'); for (let i = 0; i < 22; i++) oval(g, s.x0 + 6 + noise(i + 15) * (s.x1 - s.x0 - 12), -46 + noise(i + 70) * 38, 0.9, 0.9, '#fff3cfcc');
    face(g, s, () => {
      const J = [-1, 1]; oval(g, 80, -36, 9.6, 9, INK); oval(g, 80, -36, 8, 7.6, '#e0a060'); L(g, 'M75 -40 Q80 -38 86 -40', '#b87038', 2); for (const [w, c] of [[4.4, INK], [2.2, '#f6d9a0']]) L(g, 'M66 -31 C64 -26 94 -36 95 -42 C95 -44 91 -44 88 -42.6', c, w); // what it's looking at
      for (const [w, c] of [[8, INK], [5, '#8a5a30']]) L(g, 'M-18 -20 L-42 -1 M-10 -20 L14 -1 M-14 -20 V-1', c, w); L(g, 'M-20 -18 L-42 -1 M-8 -18 L12 -2', '#c08a50', 1.4);
      put(g, -14, -24, () => { part(g, 'M-68 -4.6 H-52 V4.6 H-68Z', '#4a3a4c', [], 2.2); part(g, 'M-54 -7 H-10 V7 H-54Z', grad(g, 0, -7, 0, 7, '#fbe7b2', '#d9a856', '#8d5f2a'), [], 2.2); part(g, 'M-12 -10 H36 V10 H-12Z', grad(g, 0, -10, 0, 10, '#fbe7b2', '#d9a856', '#8d5f2a'), [], 2.2); part(g, 'M34 -13 H76 V13 H34Z', grad(g, 0, -13, 0, 13, '#fbe7b2', '#d9a856', '#8d5f2a'), [], 2.4); part(g, 'M74 -15.6 H82 V15.6 H74Z', '#a87434', [['M75 -12 H81', '#fff3cf', 2]], 2.4); for (const [x, r] of [[-50, 7], [-8, 10], [38, 13]]) { g.fillStyle = '#6b431c'; g.fillRect(x, -r, 2.6, r * 2); } L(g, 'M-26 -13 H14', INK, 5.4); L(g, 'M-26 -13 H14', '#c08a50', 2.8); }, -0.2);
      oval(g, -14, -22, 9, 9, INK); oval(g, -14, -22, 7.2, 7.2, '#b8803c'); for (let i = 0; i < 6; i++) oval(g, -14 + cos(i * PI / 3) * 4.6, -22 + sin(i * PI / 3) * 4.6, 1.3, 1.3, INK); oval(g, -14, -22, 2, 2, '#fbe7b2');
    }); shelf(g, s, -3, '#8a8298', '#c9c2d4'); edges(g, s);
  }

  // ---- the factory: a shelf of jacks who only came half out; a doll nobody has finished
  function jacks(g, s) {
    planks(g, s, '#94502e', '#5a2e20', '#2e191455', 24); shelf(g, s, -4, '#1f7a74', '#6fc4bd'); const n = Math.round((s.x1 - s.x0) / 48), d = (s.x1 - s.x0) / n, C = [['#a3233a', '#f0c050'], ['#2f6fa0', '#f3e2bc'], ['#5a8a3c', '#f0c050'], ['#7a4a94', '#f3a8b8'], ['#c8702c', '#fbe7b2'], ['#2f8a7a', '#f3e2bc']];
    for (let i = 0; i < n; i++) { const [c, e] = C[i], x = s.x0 + d * (i + 0.5), k = i % 2 ? -1 : 1, hx = [9, 3, -13, 7, -4, 10][i], hy = [-33, -20.6, -30, -35, -20.6, -32][i], tilt = [0.35, 0, -0.75, 0.2, 0, 0.6][i], low = hy > -22; g.save(); g.translate(x, 0);
      put(g, -14 * k, -20, () => { box(g, -1, -24, 5, 24, 1, INK); box(g, 0.2, -22.8, 2.6, 21.6, 0.6, c); }, -0.5 * k, 1); // the lid
      if (!low) for (const [w, q] of [[4.4, INK], [2.2, '#d6dde4']]) { let p = 'M0 -18'; for (let j = 1; j < 6; j++) { const u = j / 6; p += `L${hx * u + (j % 2 ? 6 : -6)} ${-18 + (hy + 24) * u}`; } L(g, p + `L${hx} ${hy + 6}`, q, w); }
      put(g, hx, hy, () => { P(g, 'M-9 8 L-5 4 L0 9 L5 4 L9 8 L5 12 H-5Z', INK); part(g, 'M-8.4 -3 C-8 -14 -1 -17 9 -15 C13 -14 14 -10 13 -7 C10 -10 8 -9 8.4 -3Z', e, [['M-4 -14 L-1 -3 M4 -16 L4 -3', c, 2.6]], 1.8); oval(g, 13, -6, 2.8, 2.8, INK); oval(g, 13, -6, 1.7, 1.7, '#fff3cf'); oval(g, 0, 0.6, 9.4, 8.6, INK); oval(g, 0, 0.6, 7.8, 7, '#e9bf8c'); for (const q of [-1, 1]) { oval(g, q * 3.4, -1.4, 2.3, 2.5, '#fffaf0'); oval(g, q * 3.4 + 0.5, -1, 1.1, 1.3, INK); } oval(g, 0, 2, 2, 2, '#d8402c'); if (!low) L(g, 'M-4.6 4 Q0 7.6 4.6 4', INK, 1.5); }, tilt);
      box(g, -16, -23, 32, 20, 1.4, INK); box(g, -14.4, -21.4, 28.8, 16.8, 0.8, c); box(g, -14.4, -21.4, 28.8, 2.6, 0, e); box(g, -14.4, -7, 28.8, 2.4, 0, e); star(g, 0, -12.8, 5.2, e, 5, 0.48); L(g, `M${17 * k} -12 h${4 * k} v-4`, INK, 3.6); L(g, `M${17 * k} -12 h${4 * k} v-4`, '#f0c050', 1.6); g.restore(); }
    edges(g, s);
  }
  function doll(g, s) {
    panel(g, s, '#6b3f6e', '#432a4c'); for (let x = s.x0 + 8; x < s.x1; x += 24) for (const y of [-40, -16]) star(g, x + (y > -20 ? 12 : 0), y, 3, '#ffffff18', 5, 0.48);
    face(g, s, () => {
      for (const [x, y, r] of [[56, -36, 12], [63, -20, 11.6], [56, -6, 11]]) { oval(g, x, y, r + 1.6, r + 1.2, INK); oval(g, x, y, r, r - 0.4, '#e9b03c'); L(g, `M${x - r * 0.5} ${y + r * 0.3} a${r * 0.55} ${r * 0.5} 0 1 1 ${r * 0.8} ${r * 0.2}`, '#a86a1c', 1.8); }
      const F = 'M-50 -56 H50 C58 -34 46 -8 22 -2 C8 1 -8 1 -22 -2 C-46 -8 -58 -34 -50 -56Z'; part(g, F, '#c99a62', [['M-54 -34 C-40 -30 -20 -34 0 -30 M-54 -22 C-36 -17 -20 -22 0 -18 M-46 -10 C-34 -7 -18 -11 0 -7 M-40 -42 C-30 -40 -16 -42 0 -40', '#9a6c3c', 1.4], ['M1 -60 L-3 -44 L3 -36 L-2 -25 L4 -14 L0 4 H64 V-60Z', '#f6cfb4'], ['M42 -20 a10 6.6 0 1 0 0.1 0Z', '#e8857c']], 0);
      P(g, 'M1 -56 L-2 -45 L3 -40 C14 -37 36 -37 52 -28 L56 -56Z', '#e9b03c'); L(g, 'M8 -42 C16 -47 34 -46 48 -36 M20 -50 C30 -50 42 -46 50 -41', '#a86a1c', 1.6); L(g, F, INK, 2.6);
      oval(g, 25, -26, 10, 9.4, INK); oval(g, 25, -26, 8.6, 8, '#fffaf0'); oval(g, 25, -25, 5.6, 6, '#3f8ab8'); oval(g, 25, -25, 2.9, 3.4, INK); oval(g, 27, -28, 1.7, 1.8, '#ffffff'); L(g, 'M14 -30 C18 -38 32 -38 36 -30 M35 -31.6 l5 -3 M31.6 -35 l3.4 -4 M26 -36.6 l0.8 -4.4', INK, 2.2);
      g.setLineDash([3, 2.6]); L(g, 'M-34 -26 a9.4 8.8 0 1 0 18.8 0 a9.4 8.8 0 1 0 -18.8 0 M-25 -30 V-22 M-29 -26 H-21 M-14 -11 C-10 -7 -4 -6 0 -6 M-48 -14 a8 5 0 0 1 12 -2', '#4a2f1c', 1.7); g.setLineDash([]);
      P(g, 'M0 -13 C5 -16.6 9 -15 14 -11 C10 -5 5 -4.4 0 -5Z', '#c8323c'); L(g, 'M-3 -10 C2 -9 9 -9.6 16 -11.6', INK, 1.6); L(g, 'M-2 -20 Q2 -17 5 -20', '#c07a5c', 1.8);
      // the brush, left where they stopped, and the paints
      put(g, -4, -33, () => { L(g, 'M-6 0 L-46 0', INK, 5); L(g, 'M-6 0 L-46 0', '#3f8ab8', 2.8); box(g, -10, -4, 9, 8, 1, INK); box(g, -8.8, -2.8, 6.6, 5.6, 0.6, '#c9c2d4'); part(g, 'M-2 -4 C6 -5 10 -1 13 1 C8 4 3 5 -2 4Z', '#f6cfb4', [], 1.8); }, -0.25);
      for (const [x, c] of [[-84, '#c8323c'], [-68, '#f6cfb4']]) { box(g, x - 7, -17, 14, 15, 1.4, INK); box(g, x - 5.6, -15.6, 11.2, 12.4, 0.8, '#aab4c0'); oval(g, x, -16.4, 7, 2.8, INK); oval(g, x, -16.6, 5.6, 1.8, c); P(g, `M${x - 4} -16 h4 v6 q-2 3 -4 0Z`, c); }
    }); shelf(g, s, -2.4, '#8a5a3a', '#d9a868'); edges(g, s);
  }

  // ---- the ship: a parrot who has never been in a small cage; a swordfish as long as the wall
  function parrot(g, s) {
    planks(g, s, '#a88a5c', '#6b5236', '#3e2c1a44', 22); glow(g, s.x, -28, 70, '255,226,160', 0.35);
    face(g, s, () => {
      L(g, 'M-26 -3.4 H26', INK, 6); L(g, 'M-26 -3.4 H26', '#8a5a30', 3.4);
      both(g, () => { part(g, 'M8 -34 C26 -46 56 -50 88 -47 C86 -42 82 -40 76 -38 C80 -36 80 -33 78 -31 C74 -30 70 -30 66 -30 C69 -28 69 -25 66 -23 C61 -22 57 -23 53 -23 C55 -20 54 -17 50 -16 C36 -13 18 -14 8 -14Z', '#c8323c', [['M96 -50 L62 -44 C46 -36 30 -26 14 -10 H96Z', '#2f7fb0'], ['M58 -44 C44 -38 30 -30 14 -18', '#f0b83c', 6], ['M78 -38 L58 -38 M68 -30 L46 -30 M54 -23 L36 -22', '#174a72', 1.8], ['M14 -36 C28 -44 48 -47 70 -46', '#f0807c', 1.8]], 2.2); });
      part(g, 'M-10 -10 C-12 -30 -9 -38 0 -38 C9 -38 12 -30 10 -10 C6 -4 -6 -4 -10 -10Z', '#c8323c', [['M-5 -20 q2.4 3 5 0 q2.4 3 5 0 M-6 -14 q3 3 6 0 q3 3 6 0', '#8a1c2c', 1.4]], 2.2); part(g, 'M-6 -7 L-9 2 H9 L6 -7Z', '#2f7fb0', [['M0 -8 V2', '#f0b83c', 3]], 1.8); L(g, 'M-5 -5 v3 M5 -5 v3', '#f0b83c', 3);
      part(g, 'M-11 -31 C-12 -43 -5 -47 2 -47 C10 -47 14 -40 13 -33 C10 -25 -7 -24 -11 -31Z', '#d83a42', [['M1 -40 C8 -43 14 -40 14 -34 C10 -28 3 -29 1 -34Z', '#fff3e0']], 2.2);
      part(g, 'M10 -39 C18 -41 23 -35 20 -26 C18 -29 15 -30 11 -30Z', '#f3e2bc', [['M14 -30 L21 -26 V-22 H12Z', '#a8906a']], 2); L(g, 'M-10 -40 L10 -45', INK, 1.6); oval(g, 6, -36.6, 4, 4, INK, 0.2); L(g, 'M-11 -39 L4 -39', INK, 1.6); // an eye patch, for show
      part(g, 'M-14 -42 C-10 -48 10 -51 15 -46 L12 -44 C4 -46 -6 -44 -12 -40Z', '#223a68', [['M-12 -43 C-4 -47 6 -48 13 -46', '#f0cd84', 1.6]], 1.8);
    }); shelf(g, s, -1.4, '#5a3a22', '#c08a50'); edges(g, s);
  }
  function swordfish(g, s) {
    planks(g, s, '#7a4a2e', '#46281c', '#2a161255', 24); const w = s.x1 - s.x0, b = w / 2 - 6, q = b * 0.3; // b: half its length
    face(g, s, () => {
      box(g, -b * 0.72, -39, b * 1.2, 33, 9, INK); box(g, -b * 0.72 + 1.6, -37.4, b * 1.2 - 3.2, 29.8, 7.6, '#a8703c'); g.strokeStyle = '#e8b870'; g.lineWidth = 1.2; g.beginPath(); g.roundRect(-b * 0.72 + 5, -34, b * 1.2 - 10, 23, 5); g.stroke();
      part(g, `M${-b * 0.76} -23 C${-b * 0.84} -34 ${-b * 0.92} -42 ${-b} -46 C${-b * 0.93} -30 ${-b * 0.93} -16 ${-b} -3 C${-b * 0.9} -6 ${-b * 0.82} -14 ${-b * 0.76} -21Z`, '#35587c', [], 2.2);
      part(g, `M${q * 0.7} -33 C${q * 0.5} -44 ${-q * 0.1} -49 ${-q * 0.7} -49 C${-q * 0.1} -42 ${-q * 0.3} -36 ${-q * 0.6} -31Z`, '#35587c', [[`M${q * 0.4} -34 L${q * 0.05} -45 M${q * 0.05} -34 L${-q * 0.2} -46`, '#7fa6c4', 1.4]], 2.2);
      part(g, `M${-b * 0.8} -23 C${-b * 0.5} -33 ${-q * 0.3} -38 ${q * 0.8} -34 C${q * 1.3} -32 ${q * 1.55} -28 ${b * 0.55} -25.4 L${b} -23.4 L${b * 0.55} -21.6 C${q * 1.5} -18 ${q * 1.2} -13 ${q * 0.5} -11 C${-q * 0.5} -8 ${-b * 0.5} -14 ${-b * 0.8} -21Z`, grad(g, 0, -37, 0, -9, '#3f6a94', '#5f8fb4', '#e8eee8', '#b8c4c4'), [[`M${-b * 0.7} -23 C${-q} -30 0 -32 ${q} -29`, '#a8cce0', 1.8], [`M${q * 0.72} -30 C${q * 0.5} -25 ${q * 0.52} -19 ${q * 0.76} -14`, '#24405e', 2]], 2.4);
      part(g, `M${q * 0.4} -17 C${q * 0.1} -12 ${-q * 0.2} -6 ${-q * 0.5} -4 C${q * 0.1} -4 ${q * 0.6} -8 ${q * 0.7} -15Z`, '#35587c', [], 2); L(g, `M${b * 0.52} -22 C${q * 1.4} -22 ${q * 1.25} -20.6 ${q * 1.2} -18`, INK, 1.7);
      oval(g, q * 1.08, -27, 5.2, 5, INK); oval(g, q * 1.08, -27, 4, 3.8, '#fffaf0'); oval(g, q * 1.08 + 1.2, -26.6, 1.8, 2, INK);
      const X = b * 0.74; for (const [r, w, c] of [[10.4, 8.4, INK], [10.4, 5.6, '#f6ecd4']]) ring(g, X, -16, r, c, w); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.6; g.strokeStyle = '#d8482c'; g.lineWidth = 5.6; g.lineCap = 'butt'; g.beginPath(); g.arc(X, -16, 10.4, a, a + 0.62); g.stroke(); } // somebody's lifebelt, caught on the way
      L(g, `M${X - 6} -24.4 L${X + 7} -23.8`, INK, 5); L(g, `M${X - 7} -24.4 L${X + 8} -23.7`, '#6f9cbc', 2.2);
    }); shelf(g, s, -2, '#8a5a30', '#e8b870'); edges(g, s);
  }

  // ---- the theatre: a chandelier with more candles than seats; an organ with one pipe let
  function chandelier(g, s) {
    panel(g, s, '#6a1a30', '#3a1024'); g.fillStyle = '#00000022'; for (let x = s.x0 + 6; x < s.x1; x += 16) g.fillRect(x, -50, 7, 50); glow(g, s.x, -34, 104, '255,214,130', 0.6);
    g.save(); g.translate(s.x + s.k * (s.x === 180 ? 14 : 22), 0); g.scale(0.84 * s.k, 1); { // well along, clear of the words beside the stairs
      for (const [w, c] of [[4.4, INK], [2, '#e3b768']]) L(g, 'M0 -52 V-10', c, w); const N = [[-84, -26], [-60, -23], [-36, -21], [36, -21], [60, -23], [84, -26], [-24, -36], [24, -36]];
      for (const [w, c] of [[5, INK], [2.8, '#e3b768']]) L(g, 'M-84 -26 C-74 -8 -20 -10 0 -16 C20 -10 74 -8 84 -26 M-60 -23 C-56 -12 -20 -14 0 -18 C20 -14 56 -12 60 -23 M-36 -21 C-30 -15 -10 -17 0 -20 C10 -17 30 -15 36 -21 M-24 -36 C-20 -28 -6 -30 0 -32 C6 -30 20 -28 24 -36', c, w);
      L(g, 'M-84 -25 Q-72 -13 -60 -22 Q-48 -11 -36 -20 Q-18 -4 0 -12 Q18 -4 36 -20 Q48 -11 60 -22 Q72 -13 84 -25 M-24 -35 Q-12 -22 0 -30 Q12 -22 24 -35', '#d8f0f4', 1.5);
      g.fillStyle = INK; for (const [x, y] of N) g.fillRect(x - 3.6, y - 9, 7.2, 10); g.fillStyle = '#fff3dc'; for (const [x, y] of N) g.fillRect(x - 2.2, y - 8, 4.4, 8); for (const [x, y] of N) { oval(g, x, y + 0.6, 6, 2.2, INK); oval(g, x, y + 0.2, 4.6, 1.2, '#f0cd84'); P(g, `M${x} ${y - 17} C${x + 4.6} ${y - 11} ${x + 2.6} ${y - 8} ${x} ${y - 8} C${x - 2.6} ${y - 8} ${x - 4.6} ${y - 11} ${x} ${y - 17}Z`, '#ffcf5a'); oval(g, x, y - 10.4, 1.2, 1.9, '#fffbe6'); }
      const drop = (x, y, r) => part(g, `M${x} ${y - r} L${x + r * 0.62} ${y} L${x} ${y + r * 1.3} L${x - r * 0.62} ${y}Z`, '#bfe4ec', [[`M${x - r * 0.3} ${y - r * 0.2} L${x} ${y + r}`, '#ffffff', 1.2]], 1.3); for (const [x, y] of [[-72, -11], [-48, -9.6], [-24, -5.6], [24, -5.6], [48, -9.6], [72, -11]]) drop(x, y, 4.6); drop(0, -6, 5);
      part(g, 'M-9 -45 C-6 -40 6 -40 9 -45 L6 -49 H-6Z', '#e3b768', [], 1.8); part(g, 'M-8 -22 C-10 -14 10 -14 8 -22 C4 -26 -4 -26 -8 -22Z', '#e3b768', [['M-5 -21 Q0 -19 4 -22', '#fff3cf', 1.5]], 1.8);
    } g.restore(); frame(g, s, '#8a5a2c', '#f0cd84');
  }
  function organ(g, s) {
    planks(g, s, '#23443c', '#142a28', '#ffffff0c', 18); const w = s.x1 - s.x0, n = Math.floor((w - 12) / 26) * 2 + 1, d = (w - 8) / n, c = (n - 1) / 2, tube = [[1.5, d - 3, '#d9a856'], [1.5, d * 0.14, '#94622c'], [d * 0.28, d * 0.2, '#fbe7b2'], [d * 0.7, d * 0.3 - 1.5, '#94622c']], nest = Math.round(c + s.k * 2);
    for (let i = 0; i < n; i++) { const x = s.x0 + 4 + i * d, u = Math.abs(i - c), top = u < 1 ? -47 : u % 4 < 2 ? -34 - (u % 2) * 3 : -45 + (u % 2) * 4, T = i === nest ? -31 : top; g.fillStyle = INK; g.fillRect(x + 0.2, T - 1.6, d - 0.4, -T - 13); for (const [a, b, q] of tube) { g.fillStyle = q; g.fillRect(x + a, T, b, -T - 15); } g.fillStyle = '#2a1810'; g.fillRect(x + 2.6, T, d - 5.2, 1.6); g.fillStyle = INK; g.beginPath(); g.moveTo(x + 2.6, -20); g.lineTo(x + d - 2.6, -20); g.lineTo(x + d / 2, -28); g.fill(); g.fillStyle = '#fbe7b2'; g.fillRect(x + 2.6, -20, d - 5.2, 1.4);
      if (i === nest) { const X = x + d / 2; oval(g, X, T - 1, 9, 4.4, INK); oval(g, X, T - 1.4, 7.4, 3, '#a8804c'); L(g, `M${X - 7} ${T - 2} l12 2 M${X - 5} ${T} l11 -2.6`, '#6a4a28', 1.2); oval(g, X, T - 7.4, 5, 5, INK); oval(g, X, T - 7.4, 3.7, 3.7, '#f0c050'); P(g, `M${X + 3 * s.k} ${T - 9} l${6 * s.k} 2 l${-6 * s.k} 2Z`, '#d8602c'); oval(g, X + 1.2 * s.k, T - 8.4, 0.9, 1, INK); } }
    g.fillStyle = INK; g.fillRect(s.x0, -15.6, w, 16); g.fillStyle = '#6a3a24'; g.fillRect(s.x0, -14, w, 14); g.fillStyle = '#c08a50'; g.fillRect(s.x0, -14, w, 1.3);
    const X = s.x + s.k * (w > 200 ? 62 : 44); box(g, X - 46, -20, 92, 21, 2, INK); box(g, X - 44.4, -18.4, 88.8, 19, 1.2, '#8a5030'); for (const [y, q] of [[-16.6, 78], [-8.6, 84]]) { box(g, X - q / 2 - 1, y - 1, q + 2, 7, 0.6, INK); g.fillStyle = '#fff6e2'; for (let x = 0; x < q; x += 6) g.fillRect(X - q / 2 + x + 0.5, y, 5, 5); g.fillStyle = INK; for (let x = 0, i = 0; x < q - 6; x += 6, i++) if (i % 7 !== 2 && i % 7 !== 6) g.fillRect(X - q / 2 + x + 4, y, 3.4, 3); }
    for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { oval(g, X + k * (54 + i * 8), -7, 3.2, 3.2, INK); oval(g, X + k * (54 + i * 8), -7, 2, 2, '#fff3cf'); } edges(g, s);
  }

  // ---- the palace: the one ancestor everybody listens to; bath night
  // The painted faces to either side keep their places: palace.js moves their eyes as you go by, so this covers only the wall between them.
  function ancestor(g, s) {
    const at = { x: s.x + s.k * (s.x === 180 ? 0 : 23.5), k: s.k };
    face(g, at, () => {
      box(g, -38.4, -49.6, 76.8, 49, 5, INK); box(g, -36.8, -48, 73.6, 45.8, 4, '#d9a640'); g.strokeStyle = '#fbe7b2'; g.lineWidth = 1.4; g.strokeRect(-34.4, -45.8, 68.8, 41.4); box(g, -32.4, -43.6, 64.8, 37, 2, INK); g.save(); g.beginPath(); g.rect(-31.2, -42.4, 62.4, 34.6); g.clip(); g.fillStyle = '#3f5a4a'; g.fillRect(-32, -43, 64, 36);
      both(g, () => { P(g, 'M12 -44 H34 V-14 C30 -26 22 -36 12 -40Z', '#6a4a8c'); L(g, 'M12 -40 C22 -36 30 -26 34 -14', '#f0cd84', 1.6); });
      part(g, 'M-30 -2 C-29 -14 -18 -17 -8 -18 H8 C18 -17 29 -14 30 -2Z', '#a3233a', [['M-22 -18 L10 0', '#4a7ab8', 6], ['M12 -10 a3 3 0 1 0 0.1 0 M19 -8 a2.4 2.4 0 1 0 0.1 0', '#f0cd84', 2]], 2); for (const k of [-1, 1]) { P(g, `M${k * 16} -15 h${k * 13} v5 h${-k * 13}Z`, INK); P(g, `M${k * 17} -14 h${k * 11} v3 h${-k * 11}Z`, '#f0cd84'); }
      part(g, 'M-14 -17 C-10 -12 10 -12 14 -17 L10 -21 H-10Z', '#fff6e2', [], 1.6); g.restore();
    });
    face(g, at, () => { // the head is a corgi's
      both(g, () => part(g, 'M5 -35 L10 -47 C15 -45 17 -38 15 -29Z', '#d9853c', [['M9 -36 L11 -43 C13 -41 14 -37 13 -33Z', '#f3b8a0']], 2)); part(g, 'M-15 -28 C-14 -38 -6 -40 0 -40 C6 -40 14 -38 15 -28 C17 -20 8 -15 0 -15 C-8 -15 -17 -20 -15 -28Z', '#e0903c', [['M-3 -42 H3 C2 -34 6 -30 12 -24 C12 -14 -12 -14 -12 -24 C-6 -30 -2 -34 -3 -42Z', '#fff6e2']], 2.2);
      for (const k of [-1, 1]) { oval(g, k * 7, -29.4, 2.1, 2.5, INK); oval(g, k * 7 + 0.6, -30.4, 0.7, 0.8, '#ffffff'); L(g, `M${k * 4} -34 L${k * 10} -33`, INK, 1.4); } oval(g, 0, -25, 3.4, 2.5, INK); L(g, 'M0 -23 V-20.6 M-5 -20.6 Q-2 -18 0 -20.6 Q2 -18 5 -20.6', INK, 1.5); P(g, 'M-2 -19.4 H2 V-17 Q0 -15 -2 -17Z', '#e8706c');
      part(g, 'M-8 -38 L-10 -47 L-4.4 -43 L0 -49 L4.4 -43 L10 -47 L8 -38 Q0 -40.4 -8 -38Z', '#f0c050', [['M0 -44 v3', '#a3233a', 2.6]], 1.8);
    }); 
  }
  function bath(g, s) { // painted on tiles, in blue, with the gilt left over from the ceiling
    g.fillStyle = '#7c90b4'; g.fillRect(s.x0, -50, s.x1 - s.x0, 50); const B = '#2f4c86', M = '#8ea6cc', C = '#e4eaf2';
    face(g, s, () => {
      box(g, -88, -46, 176, 45, 3, B); box(g, -86.4, -44.4, 172.8, 41.8, 2, '#c4cfe2'); for (const [x, y] of [[-70, -34], [70, -36], [-76, -18], [78, -16]]) ring(g, x, y, 3.6, '#ffffff', 1.4);
      part(g, 'M-58 -27 C-58 -8 -46 -6 -30 -6 H30 C48 -6 58 -10 60 -34 C64 -34 66 -30 64 -26Z M-58 -27 H60Z', '#d9a640', [], 0); part(g, 'M-60 -27 H62 C60 -12 50 -6 34 -6 H-34 C-50 -6 -58 -12 -60 -27Z', '#e0b04c', [['M-54 -22 C-50 -11 -42 -9 -30 -9', '#fff3cf', 2.4], ['M-64 -14 C-30 -8 30 -8 66 -14 V0 H-64Z', '#a87434']], 2.4, B);
      for (const x of [-42, 42]) part(g, `M${x - 6} -7 C${x - 5} -2 ${x - 8} -3 ${x - 9} -1.4 H${x + 7} C${x + 5} -3 ${x + 7} -5 ${x + 6} -7Z`, '#d9a640', [], 1.8, B);
      // his feet, his crown, his beard of foam, and the brush
      for (const [x, q] of [[-50, 0.12], [-38, -0.1]]) put(g, x, -27, () => part(g, 'M-4.6 2 V-9 C-6 -15 -2 -17 1 -16.6 C5 -17 6 -13 5 -9 V2Z', C, [['M-3 -12.6 v-3 M0 -13 v-3 M3 -12.6 v-3', M, 1.2]], 1.8, B), q);
      part(g, 'M24 -20 V-32 C24 -42 46 -42 46 -32 V-20Z', C, [], 2, B); for (const x of [31, 39]) oval(g, x, -33.4, 1.5, 1.9, B); oval(g, 35, -30, 2.8, 2.2, M); part(g, 'M25.6 -36.6 L23 -46.4 L30 -42 L35 -48 L40 -42 L47 -46.4 L44.4 -36.6 Q35 -39.4 25.6 -36.6Z', '#f0c050', [], 1.8, B);
      part(g, 'M-28 -26 C-32 -34 -20 -38 -16 -33 C-13 -40 -2 -39 0 -33 C5 -38 14 -36 15 -31 C19 -34 22 -31 24 -28 C28 -30 31 -27 35 -28 C40 -27 42 -30 46 -28 C54 -32 58 -28 56 -24 C48 -20 40 -24 34 -21 C26 -17 18 -23 10 -21 C0 -17 -10 -23 -18 -21 C-26 -19 -30 -22 -28 -26Z', '#ffffff', [['M-22 -28 q4 -5 8 0 M-4 -28 q5 -5 9 0 M12 -27 q4 -4 8 0 M46 -25 q3 -3 6 0', M, 1.6]], 2, B);
      for (const [x, y, r] of [[-26, -41, 3.4], [2, -43, 2.6], [12, -41, 3.8], [56, -41, 3], [-60, -40, 2.4]]) { oval(g, x, y, r, r, '#f4f8fc'); ring(g, x, y, r, B, 1.1); }
    }); g.strokeStyle = '#2f4c8655'; g.lineWidth = 0.9; g.beginPath(); for (let x = s.x0 + 12.5; x < s.x1; x += 12.5) { g.moveTo(x, -50); g.lineTo(x, 0); } for (const y of [-37.5, -25, -12.5]) { g.moveTo(s.x0, y); g.lineTo(s.x1, y); } g.stroke(); edges(g, s);
  }

  // ---- the wedding: the car, tied up and ready; two doves who have had words; a cupid who should be more careful
  function justMarried(g, s) {
    panel(g, s, '#8fa870', '#51703f'); P(g, `M${s.x0} -22 Q${s.x0 + 40} -34 ${s.x0 + 90} -24 T${s.x1} -26 V0 H${s.x0}Z`, '#6d8a50'); g.fillStyle = INK; g.fillRect(s.x0, -5, s.x1 - s.x0, 5); g.fillStyle = '#a89878'; g.fillRect(s.x0, -3.8, s.x1 - s.x0, 3.8);
    face(g, s, () => {
      L(g, 'M-6 -12 C-22 -4 -36 -14 -50 -8 M-6 -12 C-24 -10 -40 -20 -62 -14 M-6 -12 C-30 0 -56 -4 -80 -7', '#f3e2bc', 1.4);
      for (const [x, y, a, c] of [[-52, -9, 0.3, '#d8482c'], [-67, -15, -0.5, '#e0a02c'], [-82, -8, 0.2, '#3f8ab8']]) put(g, x, y, () => { box(g, -6.6, -5, 13, 10, 1.6, INK); box(g, -5.2, -3.6, 10.2, 7.2, 0.8, '#c9d0d8'); box(g, -3, -3.6, 5.6, 7.2, 0, c); }, a);
      part(g, 'M-8 -9 C-9 -20 -4 -25 6 -26 C10 -38 16 -42 28 -42 H40 C48 -42 52 -34 56 -26 C72 -26 86 -24 88 -14 V-8 H-8Z', '#f3e2c4', [['M-10 -13 H90 V-4 H-10Z', '#d9b888'], ['M0 -22 C10 -25 40 -23 60 -23', '#fffaf0', 2.2]], 2.6);
      part(g, 'M12 -27 C14 -36 18 -38.6 27 -38.6 V-27Z M31 -38.6 H39 C45 -38.6 48 -33 51 -27 H31Z', '#7fb0b8', [['M15 -28 L22 -40 M35 -28 L41 -40', '#d0ecec', 2.4]], 1.8); L(g, 'M88 -22 L56 -26 L58 -10', '#fffaf0', 2.6); L(g, 'M29 -26 V-9 M34 -21 h5', '#8a6c4c', 1.5);
      for (const x of [12, 70]) { oval(g, x, -8.4, 8.6, 8.2, INK); oval(g, x, -8.4, 4.8, 4.6, '#f3e2c4'); oval(g, x, -8.4, 1.8, 1.8, '#a3233a'); } oval(g, 86, -19, 3.4, 3.6, INK); oval(g, 86, -19, 2.1, 2.3, '#ffe9a0'); L(g, 'M-12 -9 H-4 M84 -9 H92', '#aab4c0', 3);
      P(g, 'M58 -27 C50 -36 48 -26 58 -25 C66 -26 68 -36 58 -27Z', '#d8506c');
    });
    const X = s.x - s.k * 50; g.save(); g.translate(X, 0); L(g, 'M-41 -48 L-38 -42 M41 -48 L38 -42', '#f3e2bc', 1.2); part(g, 'M-41 -43 Q0 -36 41 -43 V-27 Q0 -20 -41 -27Z', '#fff6e2', [], 2); g.fillStyle = '#b8344c'; g.font = `400 11.4px 'Lilita One',sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText('JUST MARRIED', 0, -27.4, 74); g.restore(); edges(g, s);
  }
  const DOVE = 'M10 -9 C8 -22 14 -28 22 -31 C22 -41 33 -45 40 -38 L47 -35 L41 -32 C42 -26 48 -20 46 -12 C42 -4 22 -3 10 -9Z';
  function doves(g, s) {
    panel(g, s, '#8a4a58', '#532a3a'); g.fillStyle = '#ffffff0c'; for (let x = s.x0 + 4; x < s.x1; x += 18) g.fillRect(x, -50, 9, 50); glow(g, s.x, -24, 80, '255,206,170', 0.35);
    face(g, s, () => {
      for (const [w, c] of [[6.4, INK], [3.8, '#8a5a30']]) L(g, 'M-92 -6 C-50 -2 50 -2 92 -6', c, w); for (const [x, a] of [[-84, 0.4], [-70, -0.5], [70, 0.5], [85, -0.4], [14, -0.4], [-13, 0.4]]) { oval(g, x, -7, 5.4, 2.8, INK, a); oval(g, x, -7, 4.2, 1.8, '#7a9a58', a); }
      both(g, k => { g.save(); g.translate(4, 0); part(g, 'M16 -9 C8 -10 -1 -4 -4 -14 C2 -17 10 -20 17 -20Z', '#d8d4dc', [['M-1 -11 L14 -13 M0 -15 L14 -17', '#9a94aa', 1.4]], 2); part(g, DOVE, '#fffaf4', [['M8 -8 C20 -2 40 -4 48 -14 V0 H8Z', '#cfc8d6'], ['M37 -28 a4 3 0 1 0 0.1 0Z', '#f3b8b0']], 2.4); part(g, 'M12 -14 C14 -26 26 -28 36 -24 C38 -14 28 -7 18 -8 C22 -10 23 -11 23 -12 C19 -10 15 -11 12 -14Z', '#ece8f0', [['M18 -15 C24 -16 30 -19 33 -22 M22 -10 C28 -12 33 -16 35 -20', '#a8a2b8', 1.5]], 2);
        P(g, 'M41 -39 L52 -34.6 L41 -32.4Z', INK); P(g, 'M42 -37 L49 -34.6 L42 -33.6Z', '#f0a03c'); L(g, k > 0 ? 'M33 -36.4 q2.4 2.2 5 0' : 'M33 -36 h5', INK, 1.7); L(g, 'M32 -41 L39 -39', INK, 1.6); part(g, k > 0 ? 'M23 -30 C28 -27 34 -26 40 -29 L41 -25.6 C34 -22 27 -23.4 22 -27Z' : 'M22 -40 C22 -50 38 -51 38 -42 Q30 -45 22 -40Z', k > 0 ? '#2a2438' : '#f3d8e0', [], 1.7); g.restore(); }); // one has a collar, one has a veil
      part(g, 'M0 -13 C-22 -27 -13 -43 0 -33 C13 -43 22 -27 0 -13Z', '#d8405c', [['M-10 -33 q-3 4 0 8', '#ff9aa8', 2.2]], 2.4); L(g, 'M1 -35 L-4 -28 L4 -24 L-2 -18 L0 -11', INK, 3.6); L(g, 'M1 -34 L-4 -28 L4 -24 L-2 -18 L0 -12', '#6a3040', 1.4);
    }); edges(g, s);
  }
  function cupid(g, s) { // plaster, and heavy
    panel(g, s, '#5a3a58', '#38243c'); for (let x = s.x0 + 10, i = 0; x < s.x1; x += 18, i++) P(g, `M${x} ${i % 2 ? -8 : -34} c-7 -5 -4 -10 0 -6 c4 -4 7 1 0 6Z`, '#ffffff14'); glow(g, s.x, -26, 78, '255,214,150', 0.4); const G = '#f3dcc4', S = '#c9a088', Y = '#ffffff', R = '#e8a898', H1 = '#d99a3c';
    face(g, s, () => {
      part(g, 'M-26 -13 C-40 -10 -50 -8 -60 -3 C-54 1 -48 0 -44 -2 C-36 -2 -26 -3 -20 -7Z', G, [], 2.2); part(g, 'M-26 -20 C-40 -22 -52 -18 -64 -20 C-68 -14 -61 -11 -55 -12 C-46 -10 -34 -8 -24 -8Z', G, [['M-56 -17 C-46 -14 -36 -15 -28 -14', Y, 2]], 2.2);
      part(g, 'M-34 -16 C-36 -29 -20 -32 -10 -28 C2 -31 18 -30 22 -23 C24 -12 12 -4 -4 -4 C-20 -4 -32 -6 -34 -16Z', G, [['M-36 -8 C-10 0 14 -4 24 -14 V2 H-36Z', S], ['M-10 -28 C-14 -22 -14 -18 -20 -15', S, 1.7]], 2.4);
      part(g, 'M-30 -9 C-32 -18 -28 -27 -18 -28 C-12 -22 -12 -12 -16 -5 C-22 -3 -28 -4 -30 -9Z', '#8ab0c8', [['M-28 -14 q6 3 14 -4', '#d8ecf4', 1.6]], 1.8); // a napkin, for decency
      part(g, 'M2 -24 C-2 -36 -10 -46 -26 -49 C-24 -46 -24 -44 -22 -42 C-27 -43 -29 -42 -32 -41 C-28 -39 -26 -37 -24 -36 C-27 -36 -29 -35 -30 -33 C-22 -27 -10 -22 2 -24Z', '#ffffff', [['M-22 -42 C-14 -40 -8 -34 -4 -28 M-24 -36 C-17 -34 -11 -30 -6 -26', '#a89ab0', 1.8]], 2.2);
      part(g, 'M14 -40 C16 -48 34 -48 38 -40 C44 -36 42 -22 32 -20 C22 -18 12 -24 12 -32 C11 -36 12 -38 14 -40Z', G, [['M35 -30 a5 3.6 0 1 0 0.1 0Z M18 -29 a5 3.6 0 1 0 0.1 0Z', R]], 2.4); part(g, 'M11 -33 C7 -44 17 -49 26 -47.6 C34 -49 42 -44 40 -36 C36 -41 33 -42 29 -40 C24 -44 17 -40 11 -33Z', H1, [['M14 -40 q4 -5 9 -4 M26 -45 q6 0 9 4', '#f6d584', 1.8]], 2); oval(g, 25, -48, 3.6, 3, INK); oval(g, 25, -48, 2.2, 1.8, H1);
      L(g, 'M20 -33 q3 -2.8 5.4 0.4 M31 -33 q3 -2.8 5.4 0.4', INK, 1.7); oval(g, 28.6, -25, 2.5, 3, INK); // ow
      part(g, 'M12 -20 C24 -20 38 -20 50 -23 C54 -26 58 -22 55 -18 C44 -13 26 -11 12 -13Z', G, [], 2.2); for (const [w, c] of [[5, INK], [2.8, '#e0b050']]) L(g, 'M56 -46 C62 -40 74 -34 68 -22 C74 -12 64 -4 56 0', c, w); L(g, 'M56 -46 L54 -22 L56 0', '#fff6e2', 1.3);
      // his own arrow, where he least expected it
      for (const [w, c] of [[4.6, INK], [2.2, '#f3e2bc']]) L(g, 'M-29 -23 L-50 -37', c, w); for (const [w, c] of [[8, INK], [5, '#e8405c']]) L(g, 'M-47 -41 L-56 -44 M-52 -33 L-61 -36', c, w); L(g, 'M-35 -30 l-1 -7 M-39 -20 l-7 0', '#ffe08a', 2);
    }); edges(g, s);
  }

  // ---- the library: an owl who has read them all; an elephant holding the shelf together; a book that has to be chained
  function owl(g, s) {
    planks(g, s, '#7a5230', '#4a2e1e', '#2a181255', 25); glow(g, s.x, -28, 70, '255,214,140', 0.35);
    face(g, s, () => {
      both(g, () => { part(g, 'M26 -34 C44 -36 60 -26 62 -4 H22Z', '#6f4a30', [['M32 -26 q4 5 8 0 q4 5 8 0 M36 -16 q5 5 9 0 q5 5 9 0', '#a8784c', 2]], 2.2); });
      part(g, 'M-40 -46 C-34 -46 -26 -44 -20 -41 C-8 -45 8 -45 20 -41 C26 -44 34 -46 40 -46 C38 -40 38 -36 40 -28 C42 -14 34 -2 20 0 H-20 C-34 -2 -42 -14 -40 -28 C-38 -36 -38 -40 -40 -46Z', '#96683f', [['M0 -34 C-10 -46 -36 -40 -36 -24 C-36 -8 -12 -6 0 -16 C12 -6 36 -8 36 -24 C36 -40 10 -46 0 -34Z', '#ecd6a8'], ['M-37 -45 L-24 -38 M37 -45 L24 -38', '#5a3a24', 3]], 2.4);
      for (const k of [-1, 1]) { oval(g, k * 17, -25, 14.4, 13.4, INK); oval(g, k * 17, -25, 11.2, 10.4, '#fffaf0'); ring(g, k * 17, -25, 12.6, '#f0c050', 1.8); } oval(g, 15, -24, 6.6, 7, '#e0902c'); oval(g, 14.6, -24, 4, 4.6, INK); oval(g, 16.6, -27, 1.7, 1.8, '#ffffff'); // one eye open, over the glasses
      P(g, 'M-28.6 -24 C-28 -38 -6 -38 -5.4 -24 C-12 -21 -22 -21 -28.6 -24Z', '#b98a58'); L(g, 'M-28 -24 C-22 -20.6 -12 -20.6 -6 -24', INK, 2.2); L(g, 'M-4 -28 Q0 -31 4 -28', INK, 4.4); L(g, 'M-4 -28 Q0 -31 4 -28', '#f0c050', 2); part(g, 'M-4.6 -22 Q0 -25 4.6 -22 L0 -11Z', '#e8a03c', [], 2);
      // the books it is sitting behind
      let x = -92; for (const [w, h, c] of [[13, 30, '#3f7a5a'], [9, 24, '#a3233a'], [12, 27, '#35508a'], [30, 9, '#c8702c'], [30, 8, '#3f7a5a'], [30, 9, '#7a4a94'], [30, 8, '#a3233a'], [11, 26, '#c8903c'], [9, 31, '#35508a'], [12, 22, '#3f7a5a']]) { const lie = h < 10, W = lie ? 28.6 : w; box(g, x, -h - 2, W, h + 2, 1, INK); box(g, x + 1.3, -h - 0.8, W - 2.6, h, 0.6, c); g.fillStyle = '#f0cd84'; if (lie) g.fillRect(x + 5, -h + 2.4, 1.6, h - 4.4); else { g.fillRect(x + 1.3, -h + 3, W - 2.6, 1.6); g.fillRect(x + 1.3, -7, W - 2.6, 1.4); } x += lie ? 29 : w; }
      for (const X of [-20, -14, 14, 20]) { oval(g, X, -11, 3, 4, INK); oval(g, X, -11, 1.8, 2.8, '#e8a03c'); }
    }); edges(g, s);
  }
  function elephant(g, s) {
    planks(g, s, '#5a6a48', '#34422e', '#1c241855', 24); shelf(g, s, -4, '#8a5a30', '#e0a860'); const w = s.x1 - s.x0, b = w / 2 - 4, E = '#8f98a8', K = '#626a7e', T = '#c4ccd6';
    face(g, s, () => {
      const C = ['#a3233a', '#3f7a5a', '#c8903c', '#35508a', '#7a4a94', '#c8702c', '#2f7f86'], from = -b + 47, to = b - 74; let x = from; for (let i = 0; x < to - 4; i++) { const t = Math.min(8 + Math.floor(noise(i + 4) * 5), to - x), h = 28 + Math.floor(noise(i + 40) * 14); box(g, x, -4 - h, t + 0.6, h, 1, INK); box(g, x + 1.1, -2.9 - h, t - 1.8, h - 1.8, 0.4, C[(i * 3) % 7]); g.fillStyle = '#f0cd84'; g.fillRect(x + 1.1, 1 - h, t - 1.8, 1.4); g.fillRect(x + 1.1, -11, t - 1.8, 1.4); x += t; } // squeezed in between
      g.save(); g.translate(-b, 0); // the back half
      part(g, 'M48 -47 H34 C14 -47 6 -36 6 -22 V-4.6 H22 V-13 H30 V-4.6 H48Z', E, [['M2 -20 C14 -10 30 -14 50 -16 V0 H2Z', K], ['M14 -34 C18 -41 26 -43 34 -43', T, 2.6]], 2.4); L(g, 'M8 -34 C0 -32 3 -24 1 -17', INK, 4.4); L(g, 'M8 -34 C0 -32 3 -24 1 -17', E, 2); P(g, 'M-2 -18 L4 -18 L2 -11 L-1 -11Z', INK); L(g, 'M10 -6.6 h1 M15 -6.6 h1 M36 -6.6 h1 M42 -6.6 h1', T, 2.6); g.restore();
      g.save(); g.translate(b, 0); // and the front
      part(g, 'M-75 -47 H-56 C-46 -47 -40 -40 -40 -28 V-4.6 H-52 V-13 H-62 V-4.6 H-75Z', E, [['M-78 -14 H-38 V0 H-78Z', K]], 2.4); L(g, 'M-50 -6.6 h1 M-45.4 -6.6 h1 M-72 -6.6 h1 M-67 -6.6 h1', T, 2.6);
      part(g, 'M-46 -44 C-32 -50 -18 -44 -16 -32 C-14 -22 -14 -14 -8 -12 C-4 -11 -3 -16 -4 -20 L3 -21 C6 -10 0 -3 -9 -3.4 C-20 -4 -24 -12 -26 -19 C-34 -16 -44 -18 -48 -26Z', E, [['M-20 -30 L-13 -31 M-19.6 -24 L-13 -25 M-18.6 -18 L-12 -20 M-15 -12.6 L-10 -16', K, 1.6], ['M-40 -44 C-30 -47 -22 -42 -20 -36', T, 2.4]], 2.4);
      part(g, 'M-25 -20 C-24 -13 -20 -10 -13 -13 C-17 -15 -19 -18 -19 -22Z', '#fff6e2', [], 1.8); part(g, 'M-38 -44 C-54 -50 -68 -42 -66 -28 C-64 -16 -50 -10 -42 -16 C-36 -22 -34 -36 -38 -44Z', '#9fa8b8', [['M-42 -39 C-54 -44 -62 -36 -60 -28 C-58 -20 -50 -16 -44 -20Z', '#d8a8a4']], 2.4);
      oval(g, -27, -33, 3.6, 3.8, '#fffaf0'); oval(g, -26, -32.6, 2, 2.4, INK); L(g, 'M-32 -38 Q-27 -41.6 -22.6 -37', INK, 1.8); g.restore();
    }); edges(g, s);
  }
  function chained(g, s) {
    planks(g, s, '#2e3a5c', '#1b2440', '#ffffff0c', 20); glow(g, s.x, -24, 82, '140,230,160', 0.3); const chain = d => { L(g, d, INK, 7); g.setLineDash([6, 4]); L(g, d, '#c2cad2', 3.6); g.setLineDash([]); };
    face(g, s, () => {
      for (const x of [-92, 92]) for (const y of [-40, -8]) { oval(g, x, y, 4.6, 4.6, INK); oval(g, x, y, 3, 3, '#aab4c0'); } chain('M-92 -40 Q-70 -28 -46 -34 M92 -40 Q70 -28 46 -34 M-92 -8 Q-70 -4 -46 -14 M92 -8 Q70 -4 46 -14');
      // the pages show along the foot, and so do the teeth
      part(g, 'M-50 -20 H50 V-3 H-50Z', '#e8d8ac', [['M-50 -14 H50 M-50 -7 H50', '#b8a070', 1.2]], 2.2); part(g, 'M-54 -46 H54 C57 -46 57 -18 54 -17 C30 -21 -30 -21 -54 -17 C-57 -18 -57 -46 -54 -46Z', '#7a3a6c', [['M-48 -42 H48 V-23 C24 -26 -24 -26 -48 -23Z', '#d9a856', 1.4], ['M-54 -46 L-40 -46 L-54 -34Z M54 -46 L40 -46 L54 -34Z', '#d9a856']], 2.6); box(g, -53, -6, 106, 5, 2, INK); box(g, -51.6, -4.8, 103.2, 2.8, 1, '#7a3a6c');
      g.fillStyle = '#fffaf0'; g.strokeStyle = INK; g.lineWidth = 1.3; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 11; i++) { const x = -44 + i * 8, y = -19.4 - 0.6 * (1 - ((i - 5) / 5) ** 2); g.moveTo(x, y); g.lineTo(x + 4, y + 9); g.lineTo(x + 8, y); if (i < 10) { g.moveTo(x + 4.6, -6); g.lineTo(x + 8, -12.4); g.lineTo(x + 11.4, -6); } } g.fill(); g.stroke();
      for (const k of [-1, 1]) { P(g, `M${k * 32} -33 C${k * 28} -42 ${k * 12} -42 ${k * 8} -31 C${k * 14} -25 ${k * 28} -25 ${k * 32} -33Z`, INK); P(g, `M${k * 30} -33 C${k * 26} -40 ${k * 14} -40 ${k * 10} -31.4 C${k * 15} -27 ${k * 27} -27 ${k * 30} -33Z`, '#c8f08a'); oval(g, k * 19, -32.6, 2, 4.6, INK); L(g, `M${k * 34} -40 L${k * 8} -34.6`, INK, 3); }
      chain('M-46 -34 C-40 -46 -20 -48 0 -45 C20 -48 40 -46 46 -34'); box(g, -6.6, -48, 13.2, 11, 2.4, INK); box(g, -5, -46.4, 10, 7.8, 1.4, '#f0c050'); oval(g, 0, -43.4, 1.5, 1.6, INK); L(g, 'M0 -43 v3', INK, 1.4); // the lock is new
    }); edges(g, s);
  }

  // ---- the studio: the star of the children's hour; one cow, ten screens; a saucer that has never fooled anybody
  function caterpillar(g, s) {
    panel(g, s, '#6fa8a8', '#3f7274'); P(g, `M${s.x0} -14 Q${s.x0 + 45} -26 ${s.x} -14 T${s.x1} -16 V0 H${s.x0}Z`, '#6f8f46'); const C = ['#5fa04a', '#e8b83c', '#d8583c', '#8a5aa8', '#3f8ab8', '#e8843c'], W1 = ['#d8583c', '#f0c050', '#3f8ab8', '#8a5aa8', '#e8843c', '#5fa04a'];
    face(g, s, () => {
      for (let i = 0; i < 6; i++) { const x = -78 + i * 21, y = -19 - (i % 2) * 5; for (const q of [-4.6, 4.6]) { L(g, `M${x + q} ${y + 9} V-6`, INK, 5); part(g, `M${x + q - 3} -9 h5.6 v3 q5 0 5 4.4 h-10.6Z`, W1[(i + (q > 0)) % 6], [], 1.5); } }
      for (let i = 0; i < 6; i++) { const x = -78 + i * 21, y = -19 - (i % 2) * 5; oval(g, x, y, 13.6, 12.6, INK); oval(g, x, y, 11.8, 10.8, C[i]); L(g, `M${x - 7} ${y - 4} q3 -5 8 -4.4`, '#ffffff88', 2.2); if (i % 2) for (const [a, b] of [[-3, 3], [4, 0], [2, 6]]) oval(g, x + a, y + b, 1.6, 1.6, '#ffffff77'); }
      for (const [d, x, y] of [['M46 -38 Q42 -46 36 -46', 36, -46], ['M58 -39 Q60 -46 66 -47', 66, -46]]) { L(g, d, INK, 3); oval(g, x, y, 3.4, 3.4, INK); oval(g, x, y, 2.2, 2.2, '#f0c050'); }
      oval(g, 53, -23, 21, 18.6, INK); oval(g, 53, -23, 19, 16.6, '#7fc05a'); for (const k of [-1, 1]) { oval(g, 55 + k * 7, -28, 5.8, 6.4, INK); oval(g, 55 + k * 7, -28, 4.5, 5.1, '#fffaf0'); oval(g, 56.4 + k * 7, -27, 2.4, 3, INK); oval(g, 55 + k * 13, -17.4, 3.6, 2.4, '#e8a070'); } L(g, 'M45 -17 Q55 -7 66 -17', INK, 2.4); L(g, 'M55 -21.4 h1', '#d8583c', 5);
      part(g, 'M40 -4 L53 -8 L40 -12Z M66 -4 L53 -8 L66 -12Z', '#d8405c', [], 1.8); // a bow tie, for the cameras
    }); edges(g, s);
  }
  function cow(g, s) {
    panel(g, s, '#c8642c', '#7a3418'); const n = 5, a = s.x0 + 4, d = (s.x1 - s.x0 - 8) / n, h = 22; g.fillStyle = INK; g.fillRect(a, -48, d * n, 46);
    const clip = new Path2D(), odd = s.k > 0 ? 1 : 3; for (let i = 0; i < n; i++) for (const y of [-46.4, -24.2]) if (!(i === odd && y < -30)) clip.roundRect(a + i * d + 1.8, y, d - 3.6, h - 1.8, 3.4); g.save(); g.clip(clip); g.fillStyle = grad(g, 0, -47, 0, -2, '#8cc4dc', '#c8e4e0', '#c8e4e0'); g.fillRect(a, -48, d * n, 48); g.fillStyle = '#6fa048'; g.fillRect(a, -16, d * n, 16);
    face(g, s, () => {
      for (const x of [-50, -34, 14, 30]) part(g, `M${x - 5} -16 H${x + 5} V-1 H${x - 5}Z`, '#fffaf0', [[`M${x - 6} -4.6 h12 v4 h-12Z`, '#3a2c34']], 1.8); part(g, 'M-28 -14 C-28 -6 -12 -6 -10 -14Z', '#f0a8a0', [], 1.8); L(g, 'M-60 -36 C-70 -32 -66 -20 -70 -12', INK, 4); L(g, 'M-60 -36 C-70 -32 -66 -20 -70 -12', '#fffaf0', 1.8); oval(g, -70, -11, 3, 4.4, INK);
      part(g, 'M-62 -32 C-60 -42 -48 -42 -30 -41 C-8 -40 14 -44 34 -40 V-16 C14 -9 -42 -9 -58 -15 C-62 -20 -63 -26 -62 -32Z', '#fffaf0', [['M-58 -44 C-40 -46 -34 -34 -42 -27 C-50 -21 -62 -26 -64 -34Z M-18 -44 C2 -48 10 -36 2 -28 C-6 -20 -20 -26 -22 -34Z M-34 -8 C-32 -20 -14 -20 -10 -9Z M18 -10 C12 -22 26 -26 34 -20 V-8Z', '#3a2c34']], 2.2);
      for (const k of [-1, 1]) { put(g, 48 + k * 14, -37, () => part(g, 'M0 -3 C8 -8 15 -5 16 0 C10 5 4 5 0 3Z', '#3a2c34', [], 1.8), k > 0 ? 0.1 : PI - 0.1); part(g, `M${48 + k * 7} -42 q${k * 1} -5 ${k * 5} -6 q${k * 2} 4 ${-k * 1} 8Z`, '#e8d8ac', [], 1.6); }
      part(g, 'M36 -40 C40 -45 56 -45 60 -40 C62 -30 60 -26 63 -18 C62 -8 34 -8 33 -18 C36 -26 34 -30 36 -40Z', '#fffaf0', [['M34 -46 H46 C48 -36 44 -28 34 -26Z', '#3a2c34'], ['M28 -21 H68 V-6 H28Z', '#f0a8a0']], 2.2); for (const k of [-1, 1]) { oval(g, 48 + k * 6.6, -33, 3.8, 4.2, INK); oval(g, 48 + k * 6.6, -33, 2.8, 3.2, '#fffaf0'); oval(g, 48 + k * 5.6, -32.4, 1.6, 2, INK); oval(g, 48 + k * 6, -17, 1.8, 1.4, '#a8505c'); } L(g, 'M42 -12 Q48 -10 55 -13', INK, 1.7); L(g, 'M55 -13 C62 -10 68 -13 74 -9', '#4a7a34', 2);
    }); g.restore();
    const X = a + odd * d + 1.8, W0 = d - 3.6; g.save(); const p = new Path2D(); p.roundRect(X, -46.4, W0, h - 1.8, 3.4); g.clip(p); ['#e8e2d0', '#e0b83c', '#3fa0a0', '#5a9a48', '#a85a9a', '#35508a'].forEach((c, i) => { g.fillStyle = c; g.fillRect(X + i * W0 / 6, -47, W0 / 6 + 0.5, 22); }); g.restore(); // that one has never worked
    g.fillStyle = '#ffffff20'; for (let i = 0; i < n; i++) for (const y of [-46.4, -24.2]) g.fillRect(a + i * d + 5, y + 2, d * 0.4, 2.4); edges(g, s);
  }
  function saucer(g, s) {
    planks(g, s, '#2a2348', '#1a1730', '#00000000', 60); for (let i = 0; i < 9; i++) star(g, s.x0 + 10 + i * 22, -42 + noise(i + 8) * 32, 3.4, '#e8d49a', 5, 0.46, noise(i));
    face(g, s, () => {
      oval(g, -78, -14, 15, 14, INK); oval(g, -78, -14, 13, 12, '#d8783c'); L(g, 'M-90 -18 Q-78 -13 -66 -18 M-90 -10 Q-78 -5 -67 -10', '#a84c24', 2.4); L(g, 'M-78 -28 V-50 M-52 -26 V-50 M52 -26 V-50 M14 -46 V-50', '#e8e0cc', 1.2); glow(g, 0, -18, 74, '140,240,170', 0.3);
      part(g, 'M-24 -22 C-24 -52 24 -52 24 -22Z', '#9fd8c8', [], 2.4); part(g, 'M-9 -20 C-15 -34 -12 -42 0 -42 C12 -42 15 -34 9 -20Z', '#6fc05a', [], 2); for (const [x, y] of [[-6.4, -34], [6.4, -34], [0, -37.6]]) { oval(g, x, y, 3.8, 3.6, INK); oval(g, x, y, 2.7, 2.6, '#fffaf0'); oval(g, x + 0.5, y + 0.4, 1.3, 1.4, INK); } L(g, 'M-4 -28 Q0 -25.4 4 -28', INK, 1.7); L(g, 'M-20 -30 C-19 -38 -14 -43 -8 -45', '#ffffffaa', 2.4);
      part(g, 'M-66 -18 C-50 -30 50 -30 66 -18 C56 -4 -56 -4 -66 -18Z', '#b8c0d0', [['M-68 -16 C-40 -10 40 -10 68 -16 V0 H-68Z', '#6f7890'], ['M-52 -21.4 C-30 -26 20 -26 44 -22.6', '#f0f4fa', 2.4], ['M-12 -28 l5 5 M-7 -28 l-5 5', '#d8c08a', 2.4]], 2.6); for (let i = 0; i < 7; i++) { const x = -48 + i * 16, y = -13.6 + Math.abs(i - 3) * -0.9; oval(g, x, y, 4, 3.4, INK); oval(g, x, y, 2.7, 2.2, i % 2 ? '#f0c050' : '#7fe0a0'); }
      L(g, 'M40 -26 l9 4 M41 -21 l7 -5', '#f3e2bc', 3); // tape
    }); edges(g, s);
  }

  const table = {
    hotel: { 2: { name: 'the moose', wall: moose }, 5: { name: 'the spice rack', wall: spices, wide: true }, 8: { name: 'the gilt clock', wall: clock } },
    museum: { 2: { name: 'the sea dragon', floor: dragon, wall: dragonHead }, 5: { name: 'the reclining duchess', wall: duchess }, 8: { name: 'the giant telescope', wall: telescope } },
    factory: { 2: { name: 'the grinning furnace', floor: hearth, wall: furnace }, 5: { name: 'the half-sprung jacks', wall: jacks, wide: true }, 8: { name: 'the half-painted doll', wall: doll } },
    ship: { 2: { name: 'the whale', floor: timber, wall: whale }, 5: { name: 'the parrot', wall: parrot }, 8: { name: 'the swordfish', wall: swordfish, wide: true } },
    theatre: { 2: { name: 'the sleeping moon', floor: nightCloth, wall: moon }, 5: { name: 'the chandelier', wall: chandelier }, 8: { name: 'the organ', wall: organ, wide: true } },
    palace: { 2: { name: 'the washing', floor: duckboards, wall: washing }, 5: { name: 'the ancestor', wall: ancestor }, 8: { name: 'bath night', wall: bath } },
    wedding: { 2: { name: 'the wedding car', wall: justMarried }, 5: { name: 'the two doves', wall: doves }, 8: { name: 'the cupid', wall: cupid } },
    library: { 2: { name: 'the owl', wall: owl }, 5: { name: 'the elephant bookends', wall: elephant, wide: true }, 8: { name: 'the chained book', wall: chained } },
    studio: { 2: { name: 'the caterpillar', wall: caterpillar }, 5: { name: 'the cow on ten screens', wall: cow }, 8: { name: 'the saucer on strings', wall: saucer } }
  };
  // Showpieces, top floors, odd rooms and the second staircase have looks of their own.
  const of = (id, F) => D.on && !F.show && !F.lift && !F.way && F.stairs && table[id] && table[id][F.f] || null;
  // The floor is painted ahead in strips. A floor part goes straight into each, leaving out what the strip doesn't hold. A wall part is fine work, so
  // it is drawn once on a sheet just big enough and copied into the strips that hold it: both ways all strips together make the same picture as one go.
  const blank = (w, h) => root.OffscreenCanvas ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }); let kept = null;
  const paint = (g, l, part, s, F) => { g.save(); g.beginPath(); if (part === 'wall') g.rect(s.x0, -50, s.x1 - s.x0, 50); else g.rect(0, 0, W, H); g.clip(); l[part](g, s, F); g.restore(); };
  function sheet(l, F, k) {
    if (kept && kept.F === F && kept.l === l && kept.k === k) return kept; const s = spot(F, l.wide), left = Math.floor(s.x0 * k), up = Math.ceil(50 * k), pic = blank(Math.ceil(s.x1 * k) - left, up + 1), q = pic.getContext('2d');
    q.setTransform(k, 0, 0, k, -left, up); paint(q, l, 'wall', s, F); return kept = { F, l, k, up, left, pic };
  }
  const square = m => !m.b && !m.c && m.d === m.a && !(m.e % 1) && !(m.f % 1); // neither turned nor between two dots
  function floor(id, g, F) {
    const l = of(id, F); if (!l || !l.floor) return; const m = g.getTransform(); if (!m.b && !m.c) { head = -m.f / m.d - 2; foot = (g.canvas.height - m.f) / m.d + 2; } try { paint(g, l, 'floor', spot(F), F); } finally { head = -1e9; foot = 1e9; }
  }
  function wall(id, g, F) {
    const l = of(id, F); if (!l || !l.wall) return; const m = g.getTransform(), k = m.a; if (!square(m)) return paint(g, l, 'wall', spot(F, l.wide), F); if (m.f < 0) return void (kept = null); if (m.f - 50 * k > g.canvas.height) return;
    const c = sheet(l, F, k); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c.pic, m.e + c.left, m.f - c.up); g.restore();
  }
  // Draws the sheet as a job of its own, before the first strip.
  const ready = (id, F, k) => { const l = of(id, F); if (l && l.wall) sheet(l, F, k); };
  root.Landmarks = { table, of, spot, floor, wall, ready };
})(globalThis);
