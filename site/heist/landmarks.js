// Landmarks: one thing that marks a floor out from its neighbours, so you remember "the floor with the whale".
// It only draws, and only into the kept picture under everything else, so nothing here moves, stands in the way or costs anything while playing.
//
// To add one: Landmarks.table.<building> = { <floor number>: { name, floor(g, at, F), wall(g, at, F) } }. Both parts are optional.
//   wall:  drawn over the finished far wall, y from -50 to 0. Cover at.x0 to at.x1 and nothing else: that stretch never holds the stairs.
//          at.x is its middle. at.k is 1 or -1: which way has the more room.
//   floor: drawn on the bare floor, before the edge band, the lamplight and the shade in the corners. Keep it as dark as the floor it covers, and flat.
// A building whose floor doesn't go through Stages.edge calls Landmarks.floor(id, g, F) once in its own, straight after its floor is laid.
((root) => {
  const D = root.Deco, { part, stroke: L, grad, gold, glow, box, oval, path } = D, { star, ring, noise, at: put, rim } = root.Stages.kit, P = (g, d, c, marks) => part(g, d, c, marks, 0);
  const W = 360, H = 560, INK = '#1c1019', TAU = Math.PI * 2, { sin, cos, PI } = Math, COLS = [22, 128, 232, 338], ROWS = [30, 130, 230, 330, 430, 530];
  // The longest stretch of wall the stairs leave free. They stand at one of four places.
  const spot = F => F.stairs.x === 128 ? { x: 260, x0: 160, x1: W, k: 1 } : F.stairs.x === 232 ? { x: 100, x0: 0, x1: 200, k: -1 } : { x: 180, x0: 90, x1: 270, k: F.stairs.x < 180 ? 1 : -1 };
  const panel = (g, s, a, b) => { g.fillStyle = grad(g, 0, -50, 0, 0, a, b); g.fillRect(s.x0, -50, s.x1 - s.x0, 50); };
  // The walks between the furniture, as one shape: four up and down, six across.
  const walks = r => { const p = new Path2D(); for (const x of COLS) p.rect(x - r, 8, r * 2, H - 16); for (const y of ROWS) for (let i = 0; i < 3; i++) p.rect(COLS[i] + r, y - r, COLS[i + 1] - COLS[i] - r * 2, r * 2); return p; };

  // ---- the museum: a sea dragon in the stone. Its tail is by the way in, its body winds between the cases, and its head is on the wall.
  const DRAGON = { bone: '#b89f6b', pale: '#d8c28c', groove: '#2a2116' };
  // Points along the spine, close together: [x, y, which way it runs, how far along from 0 to 1].
  const spine = s => { const a = s.x === 260 ? 232 : 128, b = 360 - a, d = b > a ? 1 : -1, out = [], run = (x0, y0, x1, y1, x2, y2, x3, y3) => { for (let i = 0; i < 40; i++) { const u = i / 40, v = 1 - u; out.push([v * v * v * x0 + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u * x3, v * v * v * y0 + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * y3]); } };
    run(a, 0, a - 9 * d, 40, a + 9 * d, 80, a, 130); run(a, 130, a - 6 * d, 180, a + 4 * d, 230, a, 280); run(a, 280, a, 345, b, 315, b, 380); run(b, 380, b, 430, b - 8 * d, 460, b + 4 * d, 500); run(b + 4 * d, 500, b + 16 * d, 540, b + 60 * d, 536, b + 88 * d, 520);
    return out.map(([x, y], i) => { const q = out[Math.min(i + 1, out.length - 1)], p = out[Math.max(0, i - 1)]; return [x, y, Math.atan2(q[1] - p[1], q[0] - p[0]), i / out.length]; }); };
  const flipper = (g, x, y, a, k) => put(g, x, y, () => { for (const [c, w, o] of [[DRAGON.groove + 'b0', 5, 1.4], [DRAGON.bone, 3, 0]]) { L(g, `M0 ${o} L15 ${o}`, c, w + 1.6); for (let i = -2; i <= 2; i++) L(g, `M17 ${i * 2.6 + o} Q32 ${i * 5 + o} ${54 - Math.abs(i) * 5} ${i * 5.4 + 8 + o}`, c, w); } }, a, k);
  function dragon(g, s) {
    const S = spine(s), a = S[0][0], d = a < 180 ? 1 : -1; for (const [i, q, k] of [[46, 0.12, 1], [46, PI - 0.12, 1], [106, 0.3, 0.8], [106, PI - 0.3, 0.8]]) flipper(g, S[i][0], S[i][1] - 4, q, k);
    for (const [c, w, o] of [[DRAGON.groove + 'b0', 4.4, 1.4], [DRAGON.bone, 2.4, 0]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; for (let i = 42; i < 112; i += 4) { const [x, y, t] = S[i], r = 26 * sin(PI * (i - 34) / 86) + 3; for (const k of [-1, 1]) { const q = t + k * PI / 2, X = x + cos(q) * r, Y = y + sin(q) * r + o; g.beginPath(); g.moveTo(x, y + o); g.quadraticCurveTo(x + cos(q) * r * 0.8 - cos(t) * 4, y + sin(q) * r * 0.8 - sin(t) * 4 + o, X + cos(t) * 7, Y + sin(t) * 7); g.stroke(); } } }
    for (let i = 0; i < S.length; i += i < 160 ? 2 : 3) { const [x, y, t, u] = S[i], r = u < 0.2 ? 5 : u < 0.6 ? 6.6 : 6.6 - (u - 0.6) * 12; oval(g, x + 0.8, y + 1, 3.2, r + 1.4, DRAGON.groove, t); oval(g, x, y, 2.2, r, i % 4 ? DRAGON.bone : DRAGON.pale, t); }
  }
  function dragonHead(g, s) {
    panel(g, s, '#9c8052', '#6b5434'); for (let i = 0; i < 16; i++) L(g, `M${s.x0 + noise(i + 3) * 190} ${-46 + noise(i + 31) * 42} q9 ${noise(i) * 6 - 3} 20 0`, '#3a2c1a44', 1.2);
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
    box(g, 14, 12, W - 28, H - 24, 0, '#2c1c1a'); const c = ['#5f4037', '#674539', '#573a33', '#6d4a3a'].map(k => [k, new Path2D()]);
    for (let y = 0, r = 0; y < 45; y++, r = y % 2) for (let x = 0; x < 13; x++) { const X = Math.max(14, 14 + x * 28 - r * 14), X1 = Math.min(W - 14, 14 + (x + 1) * 28 - r * 14); if (X1 - X > 3) c[Math.floor(noise(x * 7 + y * 13) * 4)][1].rect(X + 0.7, 12 + y * 12 + 0.7, X1 - X - 1.4, Math.min(10.6, H - 13 - (12 + y * 12))); }
    for (const [k, p] of c) { g.fillStyle = k; g.fill(p); }
  }
  function furnace(g, s) {
    panel(g, s, '#7c4a34', '#4a2a22'); g.strokeStyle = '#2e191477'; g.lineWidth = 1; g.beginPath(); for (let r = 0; r < 8; r++) { const y = -49 + r * 6.2; g.moveTo(s.x0, y); g.lineTo(s.x1, y); for (let x = s.x0 + (r % 2) * 7; x < s.x1; x += 14) { g.moveTo(x, y); g.lineTo(x, y + 6.2); } } g.stroke();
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
    box(g, 0, 0, W, H, 0, '#443b2f'); const C = ['#8a7e68', '#827661', '#918570', '#867a64'];
    for (let x = 0; x < 20; x++) for (let y = -1, d = (x * 67) % 140; y < 5; y++) { const Y = y * 140 + d, n = noise(x * 7 + y * 13); g.fillStyle = C[Math.floor(n * 4)]; g.fillRect(x * 18 + 0.6, Y + 0.6, 16.8, 138.8); g.fillStyle = '#6b5d4540'; g.fillRect(x * 18 + 4 + n * 6, Y + 12, 0.9, 74); g.fillRect(x * 18 + 11 - n * 4, Y + 60, 0.9, 66); g.fillStyle = '#51452f'; for (const [a, b] of [[4, 5], [12, 5], [4, 133], [12, 133]]) g.fillRect(x * 18 + a, Y + b, 1.6, 1.6); }
    for (const [x, y, k] of [[180, 282, 1.7], [128, 130, 1], [232, 130, 1], [128, 430, 1], [232, 430, 1]]) put(g, x, y, () => P(g, TAIL, '#4f5f5a9c'), 0, k); // let into the wood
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
    for (let i = 0; i < 9; i++) { const X = a + 14 + i * (b - a - 28) / 8; for (const Y of [-44, -7]) { oval(g, X, Y, 1.7, 1.7, '#5a3418'); oval(g, X - 0.3, Y - 0.4, 1, 1, '#ffe3b0'); } }
    edges(g, s);
  }

  // ---- the theatre: the painted moon, asleep on its wires, over a night sky laid out on the boards
  function nightCloth(g) {
    const x = 38, y = 58, w = 284, h = 444, one = (X, Y, w, h, c) => { g.fillStyle = c; g.fillRect(X, Y, w, h); };
    for (let i = 0; i < 57; i++) for (const Y of [y - 5, y + h - 2]) { one(x + 1 + i * 5, Y, 2.6, 7, '#15121f'); one(x + 1.6 + i * 5, Y + 0.6, 1.4, 5.6, '#b9a26a'); } // a fringe along both ends
    one(x - 1, y + 3, w + 5, h + 3, '#17101c88'); one(x - 1.6, y - 1.6, w + 3.2, h + 3.2, '#15121f'); one(x, y, w, h, '#46517e'); // pale enough for a dark cloak to show
    for (const [Y, r, c] of [[440, 24, '#535c88'], [470, 22, '#606690']]) { for (let i = 0; i < 6; i++) oval(g, x + 24 + i * 47.2, Y, 23.6, r * (0.7 + 0.5 * noise(i + Y)), c); one(x, Y, w, y + h - Y, c); } // clouds, low on the cloth
    for (const X of [98, 262]) { one(X, y, 3, h, '#2c345866'); one(X + 3, y, 2, h, '#ffffff0c'); } g.strokeStyle = '#c9b06a66'; g.lineWidth = 1.4; g.strokeRect(x + 6, y + 6, w - 12, h - 12);
    for (const r of [0, 1, 2, 3, 4, 5]) for (let c = 0; c < 4; c++) { if (r === 5 || c === 0 && r > 3) continue; const x = [62, 128, 232, 298][c] + noise(r * 5 + c) * 16 - 8, y = ROWS[r] + (r ? 0 : 46) + noise(r + c * 7) * 24 - 12; star(g, x, y, 5 + noise(r * 3 + c) * 4, '#d9c07a6e', 5, 0.42, noise(c + r)); }
    for (let i = 0; i < 46; i++) oval(g, 48 + noise(i + 2) * 262, 70 + noise(i + 71) * 350, 1, 1, '#e6dcb866');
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
    g.fillStyle = '#3a2d2898'; g.fill(walks(19)); const a = new Path2D(), b = new Path2D(), nail = new Path2D(); let n = 0; const slat = (x, y, w, h) => (noise(n++) > 0.5 ? a : b).rect(x, y, w, h);
    for (const x of COLS) for (let y = 12; y < H - 14; y += 9) slat(x - 17.5, y, 35, 6.6); for (const y of ROWS) for (let c = 0; c < 3; c++) for (let x = COLS[c] + 21; x < COLS[c + 1] - 25; x += 9) slat(x, y - 17.5, 6.6, 35);
    g.fillStyle = '#7d6242'; g.fill(a); g.fillStyle = '#735939'; g.fill(b); for (const x of COLS) for (const k of [-13, 11]) nail.rect(x + k, 12, 2, H - 28); for (const y of ROWS) for (let c = 0; c < 3; c++) for (const k of [-13, 11]) nail.rect(COLS[c] + 21, y + k, COLS[c + 1] - COLS[c] - 42, 2); g.fillStyle = '#3a2a1c55'; g.fill(nail);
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

  const table = {
    museum: { 2: { name: 'the sea dragon', floor: dragon, wall: dragonHead } },
    factory: { 2: { name: 'the grinning furnace', floor: hearth, wall: furnace } },
    ship: { 2: { name: 'the whale', floor: timber, wall: whale } },
    theatre: { 2: { name: 'the sleeping moon', floor: nightCloth, wall: moon } },
    palace: { 2: { name: 'the washing', floor: duckboards, wall: washing } }
  };
  // Showpieces, top floors, odd rooms and the second staircase have looks of their own.
  const of = (id, F) => D.on && !F.show && !F.lift && !F.way && F.stairs && table[id] && table[id][F.f] || null;
  // The floor is painted ahead in strips. Each part is drawn once, on a sheet of its own, and copied into every strip, so all strips together
  // are the same picture as one go and cost one drawing, not thirteen. The sheet is let go once the foot of the floor is painted.
  const sheets = { floor: null, wall: null }, blank = (w, h) => root.OffscreenCanvas ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
  const paint = (g, l, part, s, F) => { g.save(); g.beginPath(); if (part === 'wall') g.rect(s.x0, -50, s.x1 - s.x0, 50); else g.rect(0, 0, W, H); g.clip(); l[part](g, s, F); g.restore(); };
  function sheet(l, part, F, k) {
    const c = sheets[part]; if (c && c.F === F && c.l === l && c.k === k) return c; const wall = part === 'wall', up = wall ? Math.ceil(50 * k) : 0, pic = blank(Math.ceil(W * k), Math.ceil((wall ? 50 : H) * k) + 1), q = pic.getContext('2d');
    q.setTransform(k, 0, 0, k, 0, up); paint(q, l, part, spot(F), F); return sheets[part] = { F, l, k, up, pic };
  }
  const draw = part => (id, g, F) => {
    const l = of(id, F); if (!l || !l[part]) return; const m = g.getTransform(), k = m.a; if (m.b || m.c || m.d !== k || m.e % 1 || m.f % 1) return paint(g, l, part, spot(F), F); // turned, or between two dots: straight on
    const c = sheet(l, part, F, k); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c.pic, m.e, m.f - c.up); g.restore(); if (m.f + H * k <= g.canvas.height) sheets[part] = null;
  };
  // Draws the sheets as a job of their own, before the first strip.
  const ready = (id, F, k) => { const l = of(id, F); for (const part of ['floor', 'wall']) if (l && l[part]) sheet(l, part, F, k); };
  root.Landmarks = { table, of, spot, floor: draw('floor'), wall: draw('wall'), ready };
})(globalThis);
