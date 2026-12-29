// Small habits for when nothing is happening: thieves who have stood still a while, guards on a calm round, owners fast asleep. Looks only: reads a run, never changes it.
// Everybody is their own kept picture with a piece or two tilted, and now and then a small thing drawn over it. 0,0 is the feet, facing right. Nobody turns, no torch moves, no sleeper opens an eye.
((root) => {
  const { part, stroke: L, oval, look } = root.Deco || {}, INK = '#1c1019', { sin, cos, abs, min, max, floor, hypot, atan2, PI } = Math, TAU = PI * 2, num = v => Number.isFinite(v) ? v : 0;
  const clamp = x => max(0, min(1, x)), soft = x => { x = clamp(x); return x * x * (3 - 2 * x); }, frac = x => x - floor(x), dice = (a, b, c) => frac(sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453);
  // first: the least wait before a habit, and how much more it may be; gap: the same between two; still: how long a thief has to stand; apart: nobody begins this soon after somebody else.
  const T = { thief: { first: [0, 0.5], gap: [8, 6] }, guard: { first: [1.5, 8], gap: [13, 11] }, owner: { first: [1, 8], gap: [13, 11] }, still: 2, apart: 1, most: 1.5 };

  // ---- pieces: [x, y, w, h, across, down, tilt, about x, about y, wider, taller, keep]. keep: the same piece also stays in the picture underneath.
  const at = (g, x, y, a, f) => { g.save(); g.translate(x, y); g.rotate(a); f(); g.restore(); };
  // sway: a piece tilts to and fro n times, about px,py.
  const sway = (box, px, py, amp, n = 2, more = {}) => q => [...box, (more.dx || 0) * q.k, (more.dy || 0) * q.k, amp * q.k * sin(TAU * n * q.u) + (more.rot || 0) * q.k, px, py, 1 + (more.wide || 0) * q.k, 1 + (more.tall || 0) * q.k, more.keep];
  // An arm that hangs in the picture, swung about its shoulder until the hand is at x,y. way: 1 outwards and up, -1 across the front.
  function reach(A, x, y, k, way, jig = 0) {
    const [lx, ly] = A.lift || [0, 0], [sx, sy] = A.from, [hx, hy] = A.hand, s = hx < 0 ? 1 : -1, a = atan2(hy - sy, hx - sx); let turn = atan2(y - sy - ly, x - sx - lx) - a; way *= s; while (turn * way < 0) turn += way * TAU; while (turn * way > TAU) turn -= way * TAU;
    const z = 1 + (min(1.5, hypot(x - sx - lx, y - sy - ly) / hypot(hx - sx, hy - sy)) - 1) * k - (way * s > 0 ? 0.42 : 0.15) * sin(k * PI), r = turn * k + jig, c = cos(r) * z, v = sin(r) * z, X = sx + (hx - sx) * c - (hy - sy) * v, Y = sy + (hx - sx) * v + (hy - sy) * c; return { piece: [...A.box, lx * k, ly * k, r, sx, sy, z, z], x: X + lx * k, y: Y + ly * k };
  }
  // The side of the body where the arm hung.
  const seam = (A, k) => g => { if (k < 0.12) return; const [x, y, w, h] = A.box, e = A.hand[0] < 0 ? x + w : x; L(g, `M${e} ${y + 2.5} V${y + h - (A.rim ? 5 : 3)}`, INK, 1.2); };
  const rim = (A, k) => g => { if (k < 0.12) return; const [x, y, w, h] = A.box, e = A.hand[0] < 0 ? x + w : x; L(g, `M${e} ${y + 4} V${y + h - 4}`, '#ffe9b8', 4); }; // the light edge round a thief, under the picture
  // A thief's own arm lifted: the hanging one is taken out of the picture and a sleeve is drawn from the shoulder to x,y, with the ink and the light edge the picture has.
  const SLEEVE = { pocket: ['#4f7fd2', '#f0b48c'], dapper: ['#a3243f', '#3b2f45'], nan: ['#9a72c8', '#f0b48c'], velvet: ['#7a34a2', '#fffaf0'] };
  function raise(who, A, x, y, k, way, jig = 0) {
    const s = A.hand[0] < 0 ? -1 : 1, sx = A.from[0] - s * 1.4, sy = A.from[1] + 2.4, a = atan2(A.hand[1] - sy, A.hand[0] - sx), long = hypot(A.hand[0] - sx, A.hand[1] - sy); let turn = atan2(y - sy, x - sx) - a; way *= -s; while (turn * way < 0) turn += way * TAU; while (turn * way > TAU) turn -= way * TAU;
    const b = a + turn * k + jig, R = long + (hypot(x - sx, y - sy) - long) * k, X = sx + cos(b) * R, Y = sy + sin(b) * R, bow = 1.5 + 5 * k, ex = (sx + X) / 2 + s * bow, ey = (sy + Y) / 2 + bow * 0.7, d = `M${sx} ${sy} Q${ex} ${ey} ${X} ${Y}`, [cloth, hand] = SLEEVE[who];
    return { piece: [...A.box, 0, 0, 0, sx, sy, 0.001, 0.001], under: g => { rim(A, 1)(g); L(g, d, '#ffe9b8', 11.6); oval(g, X, Y, 5.6, 5.6, '#ffe9b8'); }, mid: seam(A, 1), over: g => { L(g, d, INK, 8.2); L(g, d, cloth, 5.8); oval(g, X, Y, 4.1, 4.1, INK); oval(g, X, Y, 3.1, 3.1, hand); } };
  }
  const bubble = (x, y) => (g, q) => { const r = 0.6 + 4.4 * q.k * (0.86 + 0.14 * cos(TAU * 2 * q.u)); g.save(); g.globalAlpha *= 0.6 * min(1, q.k * 3); oval(g, x + r * 0.8, y + r * 0.5, r + 0.7, r + 0.7, INK); oval(g, x + r * 0.8, y + r * 0.5, r, r, '#b9d9e6'); oval(g, x + r * 0.5, y + r * 0.1, r * 0.26, r * 0.22, '#eef8fb'); g.restore(); };
  const note = (g, x, y, a) => { if (a <= 0) return; g.save(); g.globalAlpha *= a; for (const [c, w] of [[INK, 2.6], ['#cfc3b4', 1.1]]) { L(g, `M${x + 1.7} ${y} V${y - 7} q1 2 3.4 2.4`, c, w); oval(g, x, y, 1.7 + w * 0.32, 1.2 + w * 0.32, c); } g.restore(); };
  const hum = (x, y) => (g, q) => { for (const i of [0, 1]) { const u = clamp(q.u * 1.5 - i * 0.5); note(g, x + i * 5 + sin(u * 5) * 1.6, y - u * 11 - i * 2, 0.8 * sin(u * PI)); } };

  // ---- habits: { s: seconds, on: which ways of facing (d down, u up, s side), do(q): { cut, body, fill, mid, over } }. q: k swells from 0 to 1 and back, u goes from 0 to 1, sec is the time since it began.
  const H = (s, on, f) => ({ s, on, do: f }), cut = (s, on, ...w) => H(s, on, q => ({ cut: w.map(f => f(q)) })), more = (h, extra) => ({ ...h, do: q => ({ ...h.do(q), ...extra }) }), body = (s, f) => H(s, 'dus', q => ({ body: f(q) })); // body: [across, up, tilt, wider, taller]
  const ROCK = body(1.4, q => [0, 0, sin(q.u * TAU * 2) * 0.035 * q.k, 0, abs(sin(q.u * TAU * 2)) * 0.02 * q.k]), RISE = body(1.2, q => { const h = abs(sin(q.u * TAU)) * q.k; return [0, 0, 0, -0.02 * h, 0.045 * h]; });
  const SIGH = body(1.5, q => { const v = sin(q.u * PI) ** 2; return [0, 0, 0, -0.012 * v, 0.03 * v]; }), SETTLE = body(1.5, q => { const v = sin(q.u * PI) ** 2; return [0, 0, 0.014 * v, 0.022 * v, -0.035 * v]; });

  // ---- thieves. The arms as they hang; with a bag, the left one holds it.
  const pair = (from, hand, inner, lift = [0, 0], low = 5.4) => [-1, 1].map(k => { const x = hand[0] + 7.4, w = x - inner, y = from[1] - 2.6; return { rim: 1, lift: [k * lift[0], lift[1]], from: [k * from[0], from[1]], hand: [k * hand[0], hand[1]], box: [k < 0 ? -x : inner, y, w, hand[1] + low - y] }; });
  const POCKET = pair([8.6, -21], [11.6, -10.6], 9.6, [4.4, -7]), DAPPER = pair([9, -38], [12.4, -21], 9.6), NAN = pair([9, -33], [13, -19.4], 10.6, [0, 0], 3), VELVET = pair([8.6, -43], [11.6, -23.6], 8.6);
  const TAP = cut(1.2, 'd', q => [1.4, -6.4, 12, 8, 0, 0, -0.34 * q.k * abs(sin(q.u * PI * 4)), 2.6, 0.4, 1, 1]);
  const THIEF = {
    magpie: [cut(1, 'd', sway([-13, -84, 26, 19.6], 0, -65, 0.1, 3, { tall: 0.12 })), cut(1, 's', sway([-22, -84, 25, 19], -4, -65, 0.12, 3, { tall: 0.1 })), cut(1, 'u', sway([-13, -84, 26, 18], 0, -66, 0.1, 3, { tall: 0.12 })), more(cut(1.3, 'd', q => [-30, -90, 60, 47, 0, 0, 0.13 * q.k, 0, -44, 1, 1]), { fill: g => oval(g, 0, -43, 8, 3.4, '#152a44') }), { ...cut(1.1, 's', sway([-36, -32, 27, 32], -7, -25, 0.1, 2, { keep: 1 })), free: 1 }, TAP],
    velvet: [cut(1.4, 'd', sway([11.4, -62, 15, 38], 11, -60, 0.08, 1.5, { keep: 1 })), cut(1.4, 's', sway([-26, -58, 15, 34], -11, -57, 0.1, 1.5)), body(1.4, q => [sin(q.u * TAU) * 0.7 * q.k, 0, sin(q.u * TAU) * 0.03 * q.k, 0, 0]), { ...H(1.5, 'd', q => { const r = raise('velvet', VELVET[0], -16, -52, q.k, 1, sin(q.sec * 8) * 0.09 * q.k); return { cut: [r.piece], fill: r.under, mid: r.mid, over: r.over }; }), free: 1 }],
    pocket: [H(1.4, 'd', q => { const pull = sin(q.u * TAU * 2) * q.k, A = q.load ? [POCKET[1]] : POCKET, up = A.map(a => raise('pocket', a, a.hand[0] * 1.3, -37.4 + pull, q.k, 1)); return { cut: [[-30, -80, 60, 41, 0, 1.4 * q.k, pull * 0.07, 0, -39, 1, 1], ...up.map(a => a.piece)], fill: g => { oval(g, 0, -39.4, 12.4, 3, '#5a3020'); for (const a of up) a.under(g); }, mid: g => { for (const a of up) a.mid(g); }, over: g => { for (const a of up) a.over(g); } }; }), more(cut(1.2, 'su', q => [-30, -80, 60, 41, 0, 1.4 * q.k, sin(q.u * TAU * 2) * 0.07 * q.k, 0, -39, 1, 1]), { fill: g => oval(g, 0, -39.4, 12.4, 3, '#5a3020') }), cut(1, 'dus', sway([-9, -72, 17, 13.4], -1, -58, 0.28, 2)), RISE],
    dapper: [{ ...H(1.5, 'd', q => { const r = raise('dapper', DAPPER[0], -7.4, -42.4, q.k, 1, sin(q.sec * 13) * 0.07 * q.k); return { cut: [[-8, -47.4, 16, 5.6, 0, 0, sin(q.sec * 13) * 0.07 * q.k, 0, -44.6, 1.05, 1.05, 1], r.piece], fill: r.under, mid: r.mid, over: r.over }; }), free: 1 }, { ...H(1.4, 'd', q => { const r = raise('dapper', DAPPER[0], -14, -55.4 - 2 * q.k, q.k, 1); return { cut: [[-44, -90, 88, 35.6, 0, -4 * q.k, -0.07 * q.k, 6, -55, 1, 1], r.piece], fill: g => { oval(g, 0, -55, 9.4, 4.4, INK); r.under(g); }, mid: r.mid, over: r.over }; }), free: 1 }, { ...cut(1.2, 's', sway([-28, -42, 17, 12], -10, -36, 0.16, 2)), free: 1 }, more(cut(1.2, 'dsu', q => [-44, -90, 88, 35.6, 0, -2.6 * q.k, -0.05 * q.k, 6, -55, 1, 1]), { fill: g => oval(g, 0, -55, 9.4, 4.4, INK) }), TAP],
    biscuit: [cut(1.4, 'd', sway([14.4, -36.6, 13, 20], 13, -19, 0.2, 5)), { ...cut(1.4, 's', sway([-28, -38, 16.6, 21], -12, -19, 0.2, 5)), free: 1 }, cut(1.2, 'd', q => [-26, -61, 17.6, 29, 0, -2 * q.k, 0.24 * q.k, -11, -54, 1.04, 1, 1], q => [8.4, -61, 17.6, 23, 0, -2 * q.k, -0.24 * q.k, 11, -54, 1.04, 1, 1]), cut(1.2, 's', q => [-26, -61, 17.6, 25, 0, -2 * q.k, 0.24 * q.k, -11, -54, 1.04, 1, 1]), RISE],
    nan: [{ ...H(1.5, 'd', q => { const n = sin(q.u * TAU * 2) * q.k, r = raise('nan', NAN[0], -11.8, -44.6 + n, q.k, 1); return { cut: [[-10.6, -52.4, 21.2, 11, 0, n * 0.7 - 0.6 * q.k, 0, 0, -46.6, 1 + 0.07 * q.k, 1 + 0.07 * q.k, 1], r.piece], fill: r.under, mid: r.mid, over: r.over }; }), free: 1 }, cut(1.2, 'ds', q => { const s = q.s ? 6 : 0; return [s - 10.6, -52.4, 21.2, 11, 0, sin(q.u * TAU * 2) * 0.8 * q.k, 0, s, -46.6, 1 + 0.06 * q.k, 1 + 0.06 * q.k, 1]; }), cut(1.3, 'dus', sway([-20, -84, 40, 18.6], 0, -66, 0.08, 2)), more(ROCK, { over: hum(14, -60) })],
    flourish: [cut(1.3, 'dsu', sway([-16, -86, 40, 26], 1, -61, 0.07, 2, { tall: 0.07 })), H(1.2, 'd', q => ({ over: g => { for (let i = 0; i < 3; i++) { const u = clamp(q.u * 1.5 - i * 0.25), a = -PI / 2 + (i - 1) * 0.8, r = 2 * sin(u * PI), x = 17 + cos(a) * u * 9, y = -32 + sin(a) * u * 10; if (r > 0.2) for (const [c, z] of [[INK, 1.5], ['#b99be0', 0.7]]) L(g, `M${x - r} ${y} H${x + r} M${x} ${y - r} V${y + r}`, c, z * 1.5); } } })), { ...cut(1.3, 's', sway([-26, -34, 18, 34], -8, -34, 0.12, 2, { keep: 1 })), free: 1 }, RISE, TAP]
  };
  // In costume the pieces are elsewhere, so only what suits any clothes.
  const ANY_THIEF = [ROCK, RISE], CLAD = { magpie: [THIEF.magpie[3], ROCK, RISE], nan: [THIEF.nan[1], THIEF.nan[3], RISE] }, clad = (who, run) => !!(root.Outfits && root.Outfits.worn && root.Outfits.worn[who]) || !!(root.Palace && root.Palace.wears && root.Palace.wears(run));

  // ---- guards. line: where the hat ends; then the hair under it, the skin, a sleeve and a hand for the side view, where the free arm can't be seen.
  const MEN = {
    hotel: [-51, '#5a2c1a', '#f0c49a', '#b07c28', '#fffaf0'], museum: [-49.4, '#4a2c1c', '#d29a72', '#2a3a66', '#d29a72'], factory: [-51, '#6a3a1c', '#f3c9a0', '#17583a', '#fffaf0'], ship: [-50.6, '#2a1a14', '#a8704c', '#e6dfcd', '#a8704c'], theatre: [-51, '#1f1310', '#8f5e3e', '#4a2272', '#fffaf0'],
    palace: [-49, '#4a2c22', '#eab48c', '#33479a', '#fffaf0'], wedding: [-51, '#7a3f1e', '#e6b58e', '#3f6a34', '#fffaf0'], library: [-49.6, '#e6ddd0', '#f0bd94', '#e4d6b8', '#f0bd94'], studio: [-49.6, '#6b3418', '#f0bf98', '#9c5c26', '#f6ead2']
  };
  const FREE = { from: [-10, -33.4], hand: [-12.6, -20], box: [-19, -36, 8.8, 20.4] }, TOME = { hand: [-14, -24], box: [-24, -37, 13.8, 25] }, limb = (g, d, x, y, M) => { L(g, d, INK, 6.6); L(g, d, M[3], 4.6); oval(g, x, y, 3.6, 3.6, INK); oval(g, x, y, 2.8, 2.8, M[4]); };
  // Eyes shut and the mouth open, behind a hand: the free one, or in the library the book.
  const gape = (q, M) => g => { if (q.k > 0.35) for (const k of [-1, 1]) { const x = q.c + k * (q.s ? 2.8 : 4.3); oval(g, x, -46.3, 2.9, 3.3, M[2]); L(g, `M${x - 2.3} -46 q2.3 1.9 4.6 0`, INK, 1.4); } oval(g, q.c, -39.4, 1 + 1.9 * q.k, 0.6 + 2.6 * q.k, '#5a1622'); };
  const YAWN = H(1.5, 'ds', q => { const M = q.man, face = gape(q, M); if (q.s) return { over: g => { face(g); const x = 1 + 6.4 * q.k, y = -28 - 10.6 * q.k; g.save(); g.globalAlpha *= min(1, q.k * 5); limb(g, `M-3 -32 Q2 ${-25 - q.k * 2} ${x} ${y + 1.5}`, x, y, M); g.restore(); } };
    if (q.loc === 'library') return { cut: [[...TOME.box, 14 * q.k, -11 * q.k, 0.16 * q.k, -12, -26, 1, 1]], mid: g => { seam(TOME, q.k)(g); face(g); } }; const r = reach(FREE, -1, -39.6, q.k, -1); return { cut: [r.piece], mid: g => { seam(FREE, q.k)(g); face(g); } }; });
  const SCRATCH = H(1.4, 'dus', q => { const M = q.man, Y = M[0], j = sin(q.sec * 24) * soft(q.k * 2 - 1), hat = [-30, -110, 60, 110 + Y, 0.8 * q.k, -2.2 * q.k + j * 0.3, 0.15 * q.k + j * 0.012, 9, Y, 1, 1], fill = g => oval(g, 0, Y + 0.8, 9.4, 5, M[1]);
    if (q.s) return { cut: [hat], fill, over: g => { const x = -8 + 1.6 * j, y = -34 - 14.6 * q.k; g.save(); g.globalAlpha *= min(1, q.k * 5); limb(g, `M-5 -32 Q-15 ${-32 - q.k * 6} ${x - 1} ${y + 2}`, x, y, M); g.restore(); } }; if (q.loc === 'library') return { cut: [hat], fill };
    const r = reach(FREE, -10.6, -49, q.k, 1, j * 0.06); return { cut: [hat, r.piece], fill, mid: seam(FREE, q.k) }; });
  const HUM = more(body(1.5, q => [0, 0, sin(q.u * TAU * 2) * 0.02 * q.k, 0, abs(sin(q.u * TAU * 2)) * 0.022 * q.k * (1 - q.m * 0.6)]), { over: hum(13, -58) });
  const OWN = { // the third habit, from the uniform
    hotel: [cut(1.1, 'ds', q => [q.c - 8, -44, 16, 5.8, 0, 0, sin(q.sec * 14) * 0.17 * q.k, q.c, -41.4, 1 + 0.12 * q.k, 1 + 0.25 * q.k, 1])], museum: [cut(1.1, 'ds', q => [q.c - 9.6, -44, 19.2, 6.4, 0, 0, sin(q.sec * 14) * 0.15 * q.k, q.c, -41.4, 1 + 0.1 * q.k, 1 + 0.2 * q.k, 1])],
    factory: [cut(1.2, 'dus', sway([4, -86, 18, 17.4], 7, -69, 0.2, 2))], ship: [cut(1, 'dus', sway([-6, -72, 12, 8.8], 0, -63, 0.3, 2, { tall: 0.25 }))], theatre: [cut(1.1, 'dus', q => [q.s ? 0.6 : 0, -86, 16, 25.4, 0, 0, (q.s ? 0.28 : 0.34) * q.k * abs(sin(q.u * TAU)), 3.6, -61, 1, 1])],
    palace: [cut(1, 'dus', sway([-8, -78, 16, 13], 0, -65, 0.16, 2, { tall: 0.16 }))], wedding: [cut(1.4, 'd', q => [2.6, -38, 9.4, 9, -2.4 * q.k, -2.6 * q.k, -0.2 * q.k, 7, -33.6, 1 + 0.14 * q.k, 1 + 0.14 * q.k, 1])],
    library: [cut(1.3, 'ds', q => [q.c - 10, -50, 20, 9.6, 0, 1.6 * soft(q.u * 2) * q.k - 0.5 * sin(q.u * PI), 0, q.c, -45, 1.05, 1.05, 1])], studio: [cut(1.4, 'd', sway([-4.6, -27.6, 9.4, 10], 0, -34, 0.2, 2, { keep: 0 }))]
  };
  const ANY_GUARD = [HUM, ROCK]; const men = {}; const crew = loc => men[loc] = men[loc] || (Object.hasOwn(MEN, loc) ? [YAWN, SCRATCH, HUM, ...OWN[loc]] : ANY_GUARD);
  // Dogs are always seen from the side. Where the tail is, and what it hangs on.
  const TAIL = { hotel: [[-24, -36, 13, 17], -12, -19], museum: [[-26, -32, 12, 16], -14, -18], factory: [[-24, -38, 11, 18], -14, -20], ship: [[-26, -32, 12, 16], -14, -18], theatre: [[-26, -36, 13, 17], -14, -19], palace: [[-24, -24, 9, 14], -15, -14], wedding: [[-26, -34, 14, 19], -13, -19], library: [[-52, -32, 11, 18], -42, -17], studio: [[-38, -28, 11, 15], -28, -15] };
  const SHAKE = body(0.9, q => [0, 0, sin(q.sec * 34) * 0.03 * q.k, sin(q.sec * 34) * 0.025 * q.k, 0]), dogs = {}; const pack = loc => dogs[loc] = dogs[loc] || (Object.hasOwn(TAIL, loc) ? [cut(1.4, 'dus', sway(...TAIL[loc], 0.24, 5)), SHAKE] : [SHAKE, RISE]);

  // ---- owners, all asleep and all slow about it: nothing hops, shakes the head, or shows an eye.
  const CHEF = { from: [-14.6, -34], hand: [-16, -20], box: [-22, -36.6, 8.6, 21] }, CAP = { from: [-16, -31], hand: [-16, -19], box: [-22, -30, 7.6, 15.6] }, zz = (x, y) => H(1.5, 'd', q => ({ over: g => bubble(x, y)(g, q) }));
  // A beard, or anything that hangs, blown out by a snore: three strips, one after another.
  const blown = (x, y, w, h, amp = 0.12) => H(1.5, 'd', q => ({ cut: [0, 1, 2].map(i => [x + w * i / 3, y, w / 3, h, 0, 0, amp * q.k * sin(q.sec * 11 - i * 1.1) * 0.6, x + w * (i + 0.5) / 3, y, 1, 1 + 0.22 * q.k * (0.5 + 0.5 * sin(q.sec * 11 - i * 1.1)), 1]) }));
  const SLEEP = {
    chef: [H(1.5, 'd', q => { const r = reach(CHEF, -8, -40.6, q.k, -1); return { cut: [[-13, -49.6, 26, 7.4, 0, 0, sin(q.sec * 12) * 0.05 * q.k, 0, -46, 1.03, 1.06, 1], r.piece], fill: g => { oval(g, -9, -24, 12.4, 14.4, INK); oval(g, -9, -24, 11.4, 13.4, '#e9dfcd'); }, mid: seam(CHEF, 0), over: g => { g.save(); g.globalAlpha *= min(1, q.k * 4); at(g, r.x, r.y, -0.5 + 0.9 * q.k, () => { L(g, 'M-2 1 L7 -2', INK, 4); L(g, 'M-2 1 L7 -2', '#a8703c', 2.2); oval(g, 9.4, -2.8, 4.4, 3.2, INK, -0.3); oval(g, 9.4, -2.8, 3.4, 2.2, '#c08a50', -0.3); }); g.restore(); if (q.k > 0.8) L(g, 'M1 -41 q2 1.8 4 0', '#d8566a', 2); } }; }), cut(1.5, 'd', q => [-26, -92, 52, 33.4, 0, 0, 0, 0, -58.6, 1 + 0.05 * q.k, 1 + 0.08 * q.k]), zz(3, -48)],
    singer: [cut(1.5, 'd', sway([4.6, -90, 24, 27], 7, -65, 0.13, 1)), more(H(1.5, 'd', q => ({ mid: g => { oval(g, 0, -40.8, 1 + 1.5 * q.k, 0.8 + 1.7 * q.k, '#5a0f1c'); } })), { over: hum(16, -44) })],
    butler: [cut(1.5, 'd', sway([7, -64, 30, 17.4], 17, -46, 0.07, 1)), zz(3, -46), SETTLE],
    king: [cut(1.5, 'd', q => [15.2, -50, 16, 12.8, 0, -5 * q.k * abs(sin(q.u * TAU)), -0.3 * q.k * abs(sin(q.u * TAU)), 18, -50, 1, 1]), blown(-10, -40, 20, 16), zz(3, -47)],
    mummy: [cut(1.5, 'd', sway([10.8, -61, 17, 13], 11, -56, 0.2, 1)), cut(1.5, 'd', sway([-32, -24, 17, 16], -15, -14, 0.14, 1)), SIGH],
    rex: [cut(1.5, 'dus', sway([-38, -26, 24, 24], -13, -17, 0.12, 1.5)), cut(1.5, 'dus', q => [4, -30, 32, 11, 0, 0.9 * q.k * (1 + sin(q.sec * 9)), 0, 8, -28, 1, 1, 1]), SETTLE],
    knight: [cut(1.5, 'd', sway([-28, -74, 26, 24], -3, -62, 0.13, 1)), H(1.5, 'd', q => ({ over: g => { g.save(); for (const i of [0, 1, 2]) { const u = clamp(q.u * 1.5 - i * 0.25), r = 1.4 + u * 2.6; g.globalAlpha = 0.45 * sin(u * PI); oval(g, 5 + u * 13 + i, -40 - u * 5 - i * 2, r, r * 0.8, '#dfe6ec'); } g.restore(); } })), SIGH],
    jack: [cut(1.5, 'd', q => [16.4, -30, 16, 20, 0, 0, 0.3 * q.k * sin(q.u * TAU), 18, -15, 1, 1]), SETTLE, SIGH],
    bear: [cut(1.4, 'd', sway([8.6, -70, 14, 15.6], 11, -56, 0.2, 2)), H(1.5, 'd', q => ({ cut: [[-24, -36, 11.8, 28, 0, 0, (-0.28 + 0.1 * sin(q.sec * 11)) * q.k, -13, -33, 1, 1]] })), zz(3, -44)],
    duck: [cut(1.5, 'd', sway([-8, -72, 16, 15], 0, -57, 0.16, 1.5)), cut(1.4, 'd', sway([-34, -42, 15, 24], -19, -20, 0.1, 3)), zz(5, -42)],
    pirate: [cut(1.5, 'd', sway([11, -82, 20, 18.6], 13, -64, 0.14, 1.5)), zz(3, -46), SETTLE],
    captain: [blown(-12, -42, 24, 17, 0.2), cut(1.5, 'd', q => [-26, -90, 52, 38.6, 0, 3.4 * q.k, 0.05 * q.k, 0, -52, 1, 1]), zz(3, -46)],
    walrus: [cut(1.5, 'd', q => [-10.6, -45, 21.2, 9, 0, 0, sin(q.sec * 10) * 0.05 * q.k, 0, -41, 1 + 0.06 * q.k, 1 + 0.1 * q.k, 1]), cut(1.4, 'd', sway([-38, -20, 15, 21], -23, -4, 0.12, 2)), SETTLE],
    ballerina: [cut(1.5, 'd', sway([-30, -28, 60, 14.6], 0, -21, 0.035, 1.5, { wide: 0.03 })), cut(1.5, 'd', q => [-10, -70, 20, 14, 0, 0.6 * q.k, 0.12 * q.k, 0, -57, 1, 1]), SIGH],
    panto: [cut(1.5, 'dus', sway([-44, -32, 17, 28], -27, -27, 0.16, 2)), cut(1.4, 'dus', sway([14, -74, 14, 17], 21, -57, 0.18, 2)), cut(1.5, 'dus', q => [34, -48, 18, 12, 0, 0.8 * q.k * (1 + sin(q.sec * 9)), 0, 36, -46, 1, 1, 1])],
    magician: [cut(1.4, 'd', q => [-10.6, -51, 21.2, 7.4, 0, 0, sin(q.sec * 11) * 0.08 * q.k, 0, -47, 1.04, 1.06, 1]), cut(1.5, 'd', q => [-22, -92, 44, 36, 0, 0, 0.05 * q.k, 0, -56, 1, 1, 1]), zz(3, -48)],
    taster: [H(1.5, 'd', q => ({ mid: g => { if (q.k > 0.3) { const x = 3 + 3.4 * sin(q.sec * 5); oval(g, x, -32, 2.6 * q.k, 2 * q.k, INK); oval(g, x, -32.2, 1.9 * q.k, 1.4 * q.k, '#e0707f'); } } })), cut(1.5, 'd', q => [-14, -72, 40, 22, 0, 0, 0, 4, -50, 1 + 0.05 * q.k, 1 + 0.09 * q.k]), cut(1.4, 'd', sway([-26, -40, 11, 14.6], -18, -30, 0.14, 2, { keep: 1 }))],
    queen: [cut(1.5, 'd', q => [14.6, -56, 20, 18, 0, -5 * q.k * abs(sin(q.u * TAU)), -0.2 * q.k * abs(sin(q.u * TAU)), 24, -56, 1, 1]), SIGH, SETTLE],
    ambassador: [cut(1.5, 'd', q => [-15, -52, 30, 9, 0, 0, sin(q.sec * 9) * 0.03 * q.k, 0, -48, 1 + 0.03 * q.k, 1 + 0.08 * q.k, 1]), SIGH, SETTLE],
    grandpa: [cut(1.5, 'd', q => [-40, -76, 22.6, 20, 0, 0, sin(q.u * TAU * 2) * 0.09 * q.k, -18, -66, 1 + 0.05 * q.k * sin(q.sec * 9), 1, 0]), cut(1.4, 'd', q => [-11, -47, 22, 9, 0, 0, sin(q.sec * 10) * 0.05 * q.k, 0, -44, 1.03, 1 + 0.08 * q.k, 1]), zz(3, -47)],
    bestman: [H(1.5, 'd', q => ({ over: g => { g.save(); for (const [i, c] of ['#8fd0c4', '#f2b8ac', '#cbbfae'].entries()) { const u = clamp(q.u * 1.4 - i * 0.2); if (u <= 0 || u >= 1) continue; g.globalAlpha = min(1, sin(u * PI) * 2); at(g, [-13, 14, 10][i] + sin(u * 8 + i) * 2.4, -58 + u * 34, u * 6 + i, () => { g.fillStyle = INK; g.fillRect(-2.2, -1.7, 4.4, 3.4); g.fillStyle = c; g.fillRect(-1.5, -1, 3, 2); }); } g.restore(); } })), cut(1.5, 'd', sway([-14, -72, 28, 15], 0, -57, 0.05, 1.5, { tall: 0.06, keep: 1 })), zz(3, -46)],
    bride: [cut(1.5, 'd', sway([-34, -48, 14.6, 40], -13, -56, 0.05, 1), sway([13.4, -48, 14.6, 40], 13, -56, -0.05, 1)), SIGH, SETTLE],
    cat: [cut(1.2, 'dus', sway([26, -37, 13, 14.6], 32, -23, 0.16, 2)), cut(1.4, 'dus', sway([-44, -14, 14, 17], -31, 1, 0.13, 2, { keep: 1 })), H(1.5, 'dus', q => ({ cut: [[2, -9, 12.6, 9, 0, -1.4 * q.k * (1 + sin(q.sec * 8)), 0, 8, 0, 1.03, 1.03, 1]] }))],
    novelist: [cut(1.4, 'dus', sway([-13, -34, 22, 14], 6, -26, 0.09, 2, { keep: 0 })), cut(1.5, 'dus', q => [9, -46, 23, 17, 0, 0, 0.05 * q.k * sin(q.sec * 9), 20, -29, 1, 1 + 0.05 * q.k, 0]), SIGH],
    professor: [cut(1.5, 'd', sway([13, -46, 9, 19], 18, -45, 0.35, 1.5)), SIGH, SETTLE],
    soapstar: [cut(1.5, 'd', q => [-30, -92, 60, 40, 0, 0, 0, 0, -52, 1 + 0.025 * q.k, 1 + 0.05 * q.k]), SIGH, SETTLE],
    quizzer: [cut(1.4, 'd', sway([-8, -39.6, 16, 9], 0, -35, 0.12, 2, { keep: 1, wide: 0.06, tall: 0.06 })), cut(1.5, 'd', q => [-18, -80, 36, 25, 0, 0, 0.03 * q.k * sin(q.u * TAU), 0, -55, 1 + 0.03 * q.k, 1 + 0.05 * q.k, 1]), SETTLE],
    weatherman: [H(1.5, 'dus', q => ({ over: g => { g.save(); for (const [i, x] of [-26, -9, 10].entries()) { const u = clamp(q.u * 1.5 - [0, 0.4, 0.2][i]); if (u > 0 && u < 1) { g.globalAlpha = 0.7 * sin(u * PI); L(g, `M${x} ${-4 + u * 9} v3`, INK, 2.8); L(g, `M${x} ${-4 + u * 9} v3`, '#8fb8cc', 1.5); } } g.restore(); } })), body(1.5, q => [0, 1.6 * sin(q.u * PI) ** 2, 0, 0, 0]), SIGH]
  };
  const SIDE = new Set(['rex', 'panto', 'cat', 'novelist', 'weatherman']), ANY_OWNER = [SIGH, SETTLE];

  // ---- when. Everybody has a clock of their own, counted in drawing time and never more than a twentieth of a second a picture.
  const runs = new WeakMap(), of = (run, who, i) => { let R = runs.get(run); if (!R) runs.set(run, R = { all: new WeakMap(), began: -9, seen: NaN, now: 0 }); let s = R.all.get(who); if (!s) R.all.set(who, s = { R, id: (num(run.seed) % 9973) + num(run.floor && run.floor.f) * 31, i, t: null, n: 0, wait: null, at: -1, rest: 0, last: -1, h: null, face: '' }); return s; };
  // calm(starting) is asked before anything is shown, and only then: the dearer questions can wait for that. list(): the habits to pick from.
  function turn(run, s, W, t, face, calm, ok) {
    const R = s.R, dt = s.t === null || !num(t) ? 0 : max(0, min(0.05, t - s.t)); s.t = num(t); if (t !== R.seen) { R.now += max(0, min(0.05, num(t - R.seen))); R.seen = t; }
    const wait = ([a, b]) => a + b * dice(s.id, s.i, s.n * 2 + 1); if (s.wait === null) s.wait = wait(W.first);
    if (!ok) { s.at = -1; s.rest = 0; s.wait = max(s.wait, W === T.thief ? wait(W.first) : 1.5); return null; } s.rest += dt; if (W === T.thief && s.rest < T.still) return null;
    if (s.at >= 0) { s.at += dt; if (s.at >= s.h.s || s.face !== face || !calm()) { s.at = -1; s.wait = wait(W.gap); return null; } return s; }
    if ((s.wait -= dt) > 0) return null; if (R.now - R.began < T.apart) { s.wait = 0.3 + dice(s.id, s.i, s.n + 0.5) * 0.9; return null; } if (!calm()) { s.wait = 1 + dice(s.id, s.i, s.n + 0.7); return null; }
    return s.go = true, s;
  }
  function begin(s, list, face, load) {
    let n = 0; for (const h of list) if (h.on.includes(face) && !(h.free && load)) n++; let k = floor(dice(s.id, s.i + 0.3, s.n) * n); s.n++; s.go = false; if (!n) { s.wait = 4; return null; }
    const pick = list.filter(h => h.on.includes(face) && !(h.free && load)); if (n > 1 && pick[k] === s.h) k = (k + 1) % n; s.h = pick[k]; s.at = 0; s.face = face; s.R.began = s.R.now; return s;
  }
  const rich = still => !still && !(root.Feel && root.Feel.spare === false) && !!root.Deco && root.Deco.on !== false;

  // ---- drawing. M: how the kept picture itself is tilted at this moment, [up, tilt, wider, taller, big wide, big tall], so that a cut always falls in the same place on the person.
  function show(g, draw, o, w, M) {
    const [up, r, sx, sy, bx, by] = M, enter = () => { g.scale(bx, by); g.translate(0, -up); g.rotate(r); g.scale(sx, sy); }, leave = () => { g.scale(1 / sx, 1 / sy); g.rotate(-r); g.translate(0, up); g.scale(w / bx, 1 / by); };
    g.save(); g.scale(w, 1); if (o.body) { const [x, y, a, u, v] = o.body; g.translate(x, -y); g.rotate(a); g.scale(1 + u, 1 + v); } const C = o.cut || [], gone = C.filter(c => !c[11]);
    if (o.fill && gone.length) { g.save(); enter(); o.fill(g); g.restore(); }
    g.save(); if (gone.length) { g.save(); enter(); g.beginPath(); g.rect(-90, -140, 180, 180); for (const c of gone) g.rect(c[0], c[1], c[2], c[3]); g.restore(); g.clip('evenodd'); } g.scale(w, 1); draw(g); g.restore();
    if (o.mid) { g.save(); enter(); o.mid(g); g.restore(); }
    for (const [x, y, W, h, dx, dy, a, px, py, zx, zy] of C) { g.save(); enter(); g.translate(px + dx, py + dy); g.rotate(a); g.scale(zx, zy); g.translate(-px, -py); g.beginPath(); g.rect(x - 0.3, y - 0.3, W + 0.6, h + 0.6); g.clip(); leave(); draw(g); g.restore(); }
    if (o.over) { g.save(); enter(); o.over(g, o.q); g.restore(); } g.restore();
  }
  const swell = u => soft(u / 0.26) * soft((1 - u) / 0.28), state = (s, f, more) => { const u = clamp(s.at / s.h.s), q = { u, k: swell(u), sec: s.at, s: f.face === 'side', c: f.face === 'side' ? 5 : 0, m: 0, ...more }; const o = s.h.do(q); o.q = q; return o; }, PLAIN = [0, 0, 1, 1, 1, 1], KEY = { down: 'd', up: 'u', side: 's' };
  // Where the frame is in its loop, as person() in deco.js has it.
  const beat = (t, rate) => { const f = TAU / rate; return floor(((num(t) % f) + f) % f / f * 12) / 12 * f; };

  // A guard on the round, and nothing else on their mind.
  const easy = (run, d) => { const F = run.floor; return d.mode === 'patrol' && d.type !== 'sleuth' && !(d.alert > 0) && !(d.dizzy > 0) && !(d.duped > 0) && !(d.admire > 0) && !(d.peer > 0) && !d.tea && !d.clap && !d.conga && !d.odd && !d.hand && !d.pose && !d.post && !d.duty && !d.tv && !d.mark && !d.fix && !d.shush && !d.thing && !d.prey && !F.alarm && !(F.air && F.air.weep > 0) && !run.over && !run.gone && !(F.tune && root.Core && root.Core.hushed && root.Core.hushed(F)); };
  const lit = (run, d) => d.see > 0 && !!root.Core && root.Core.sees(run.floor, d, run);
  function guard(g, run, who, d, t, still, draw) {
    const plain = () => root.Slapstick ? root.Slapstick.put(g, d, draw, still) : draw(g); if (!run || !run.floor || !who || !rich(still)) return plain(); const i = run.floor.guards ? run.floor.guards.indexOf(who) : 0, f = look(num(who.dir)), face = KEY[f.face];
    const s = turn(run, of(run, who, i), T.guard, t, face, () => !lit(run, who), d === who && easy(run, who)); if (!s) return plain(); const loc = run.loc; if (s.go && !begin(s, who.dog ? pack(loc) : crew(loc), face)) return plain();
    const m = num(who.moving) > 0.7 ? 1 : num(who.moving) > 0.15 ? 0.5 : 0, big = who.type === 'chief' && !who.dog, w = who.dog ? cos(num(who.dir)) < 0 ? -1 : 1 : f.flip ? -1 : 1, b = beat(t, m ? 8 : 2), wary = !who.dog && run.floor.stage > 0;
    show(g, draw, state(s, f, { m, loc, man: MEN[loc] }), w, who.dog ? PLAIN : [abs(sin(b * 8) * m) * 1.6, wary ? f.face === 'side' ? 0.09 : sin(b * 3) * 0.06 : 0, 1, wary ? 0.96 : 1, big ? 1.2 : 1, big ? 1.15 : 1]);
  }
  // An owner, asleep. paint is handed on to slapstick.js for every other moment.
  function owned(run, o, still, paint, g, id, q) {
    const plain = () => root.Slapstick.owned(run, o, still, paint, g, id, q); if (!run || !run.floor || !o || !rich(still)) return plain(); const F = run.floor, i = 40 + (o === F.owner ? 0 : 1 + (F.mob || []).indexOf(o)), dir = num(o.dir), side = SIDE.has(id), f = side ? { face: 'down' } : look(dir), face = KEY[f.face];
    const s = turn(run, of(run, o, i), T.owner, q.t, face, () => true, o.mode === 'sleep' && !o.pose && !(o.dizzy > 0) && !o.tea && !o.clap && !run.over && !run.gone); if (!s) return plain(); if (s.go && !begin(s, Object.hasOwn(SLEEP, id) && (side || face === 'd') ? SLEEP[id] : ANY_OWNER, face)) return plain();
    const b = sin(beat(q.t, 2) * 2); show(g, g => paint(g, id, q), state(s, f, {}), side ? cos(dir) < 0 ? -1 : 1 : f.flip ? -1 : 1, [0, 0, 1 + b * 0.02, 1 - b * 0.03, 1, 1]);
  }
  // Anybody after the thief, or nearly.
  const hot = p => !!p && (p.mode === 'chase' || p.mode === 'charge' || p.mode === 'wake' || p.mode === 'fetch' || p.alert > 0), hunted = run => { const F = run.floor; if (run.hunted && F.owner && F.owner.mode !== 'sleep' || hot(F.owner) || F.boss && (F.boss.mode === 'aim' || hot(F.boss))) return true; for (const list of [F.guards, F.mob, F.corgis, F.cams]) if (list) for (const p of list) if (hot(p)) return true; return false; };
  function thief(g, who, run, t, view, o) {
    const P = root.Peep, plain = () => P.thief(g, who, run, t, view, o); if (!run || !run.floor || !rich(view.still)) return plain(); const f = look(num(o.dir)), face = KEY[f.face], idle = !(num(run.moving) > 0.05) && !run.over && !run.gone && !run.leap && !run.ride && !run.power && !(run.stun > 0) && !(run.lit > 0) && !run.blown;
    const s = turn(run, of(run, run, 80), T.thief, t, face, () => !P.mood || !P.mood(run, t), idle && !hunted(run) && !(run.load || []).some(l => l && l.kind === 'cake')); if (!s) return plain(); const load = (run.load || []).length > 0; if (s.go && !begin(s, clad(who, run) ? Object.hasOwn(CLAD, who) ? CLAD[who] : ANY_THIEF : Object.hasOwn(THIEF, who) ? THIEF[who] : ANY_THIEF, face, load)) return plain();
    show(g, plain, state(s, f, { load }), f.flip ? -1 : 1, PLAIN);
  }
  const api = { thief, guard, owned, T, THIEF, SLEEP, MEN, OWN, TAIL, ANY_THIEF, ANY_GUARD, ANY_OWNER, crew, pack, reach, swell, stateOf: (run, who) => { const R = runs.get(run); return R && R.all.get(who) || null; } };
  root.Habits = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
