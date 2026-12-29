// The Grand Library's people, treasures and front: night librarians, sausage dogs, three owners, the Head Librarian, and the building seen from outside.
// Loads after scenes.js and before Deco.dress. Reads the run, never changes it. 0,0 is the feet; facing right.
// Kept frames repeat 17 or 18 times a loop for anyone running, 8 for walking and 2 at rest, so movement here uses those rates.
((root) => {
  const D = root.Deco, S = root.Sprites, { part, stroke: L, grad, gold, glow, fan, box, oval, look, eye } = D, P = (g, d, c, marks) => part(g, d, c, marks, 0), INK = '#1c1019', { sin, cos, abs, max, min, round, PI } = Math;
  const TOP = [['#1f6b4e', '#0f3a2b'], ['#efe3cb', '#cdbb97'], '#e8b84a'];

  // ---- small things they share
  const lid = (g, x, y, w = 2.6) => L(g, `M${x - w} ${y} q${w} ${w * 0.9} ${w * 2} 0`, INK, 1.6);
  // Big round glasses. The eyes are drawn inside them. to: which way the pupils look.
  function specs(g, x, y, gap, r, { rim = INK, shut, wide, dx = 0, dy = 0.4, arm = 0, glass = '#f2fbf6' } = {}) {
    if (arm) for (const k of [-1, 1]) L(g, `M${x + k * (gap + r)} ${y - 0.4} L${x + k * arm} ${y - 1.4}`, rim, 1.3);
    for (const k of [-1, 1]) { const X = x + k * gap; oval(g, X, y, r + 1.2, r + 1.2, rim); oval(g, X, y, r, r, glass); if (shut) lid(g, X, y + 0.4, r * 0.62); else { oval(g, X + dx, y + dy, wide ? 1.1 : 1.5, wide ? 1.2 : 1.7, INK); } L(g, `M${X - r * 0.6} ${y - r * 0.25} L${X - r * 0.1} ${y - r * 0.7}`, '#ffffff', 1.1); } L(g, `M${x - gap + r} ${y - 0.8} Q${x} ${y - 2.4} ${x + gap - r} ${y - 0.8}`, rim, 1.4);
  }
  // A closed book, w by h, held at its middle.
  function book(g, x, y, a, w, h, c, d, trim = '#f0c766') { g.save(); g.translate(x, y); g.rotate(a); P(g, `M${-w / 2} ${-h / 2} H${w / 2} V${h / 2} H${-w / 2}Z`, c, [[`M${-w / 2} ${h / 2 - 1.2} H${w / 2}`, '#fff3d6', 2.6], [`M${-w / 2 + 1.4} ${-h / 2} V${h / 2}`, d, 2.8], [`M${-w * 0.12} ${-h * 0.24} H${w * 0.3} M${-w * 0.12} ${-h * 0.02} H${w * 0.3}`, trim, 1.5]]); g.restore(); }
  // An open book seen from above, or lying across a sleeping head.
  const open = (g, x, y, a, k = 1, c = '#a3233a') => { g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); P(g, 'M0 -9 L14 0 L13 3 L0 -5 L-13 3 L-14 0Z', '#fff3d6'); P(g, 'M0 -13 L15.6 -2.4 L14 1.4 L0 -8 L-14 1.4 L-15.6 -2.4Z', c, [['M0 -12.6 L15 -2.4 M0 -12.6 L-15 -2.4', '#f0c76688', 1.2]]); g.restore(); };
  // One finger to the lips.
  const finger = (g, x, y, skin, h = 7) => { oval(g, x - 0.6, y + 1.4, 3, 2.7, skin); L(g, `M${x} ${y} V${y - h}`, '#1c101955', 4); L(g, `M${x} ${y} V${y - h}`, skin, 2.7); };
  const legs = (g, q, { top = 15, w = 6, gap = 5, stride = 8, far, near, shoe = INK, stripe }) => { for (const [k, l] of [[-1, q.a], [1, -q.a]]) { const x = q.s ? l * stride : k * gap, y = -max(0, q.s ? -l * 0.4 : l) * 3; L(g, `M${k * gap * 0.6} ${-top} L${x} ${-4 + y}`, k < 0 ? far : near, w); if (stripe) L(g, `M${k * gap * 0.6} ${-top} L${x} ${-4 + y}`, stripe, 1.3); P(g, `M${x - 4.6} ${-4.6 + y} C${x + 3} ${-6 + y} ${x + 8} ${-3 + y} ${x + 7.4} ${0.8 + y} L${x - 4.6} ${0.8 + y}Z`, shoe); } };
  const face = (g, q, { y, w, h, skin, shade, hair }) => P(g, `M${-w} ${-y - 1} C${-w - 1} ${-y + h * 0.7} ${-w * 0.6} ${-y + h} 0 ${-y + h} C${w * 0.6} ${-y + h} ${w + 1} ${-y + h * 0.7} ${w} ${-y - 1} C${w - 0.6} ${-y - h * 1.1} ${-w + 0.6} ${-y - h * 1.1} ${-w} ${-y - 1}Z`, q.u ? hair : skin, q.u ? [] : [[`M${-w - 1} ${-y + h * 0.45} C${-w * 0.5} ${-y + h * 0.95} ${w * 0.5} ${-y + h * 0.95} ${w + 1} ${-y + h * 0.5} V${-y + h + 3} H${-w - 1}Z`, shade]]);

  // ---- the guards: night librarians in green waistcoats and shirt sleeves, with a green reading visor and a heavy book
  function keeper(g, o) {
    const f = look(o.dir), hush = !!o.shush, way = hush && o.pose !== undefined ? o.pose : -1, s = f.face === 'side', u = f.face === 'up' && !hush, big = o.type === 'chief', a = hush ? 0 : sin(o.t * (o.chase ? 17 : 8)) * o.m, run = o.chase && !hush, c = s ? 5 : 0, SK = '#f0bd94', SH = '#cc8b62', TUFT = '#e6ddd0', shirt = '#f3e8d0', cuff = '#c8ae84';
    g.save(); if (f.flip) g.scale(-1, 1); if (big) g.scale(1.2, 1.15); if (o.asleep) { g.translate(0, 5); g.rotate(0.1); g.scale(1.04, 0.88 + sin(o.t * 2) * 0.02); }
    for (const [k, l] of [[-1, a], [1, -a]]) { const x = s ? l * 8 : k * 4.6, y = -max(0, s ? 0 : l) * 3; L(g, `M${k * 2.4} -16 L${x} ${-4 + y}`, k < 0 ? '#4a3524' : '#64492f', 5.8); P(g, `M${x - 3.6} ${-4.6 + y} C${x + 3} ${-6 + y} ${x + 7} ${-3 + y} ${x + 6.6} ${0.6 + y} L${x - 3.6} ${0.6 + y}Z`, INK); }
    g.translate(0, -abs(a) * 1.6); if (run) g.rotate(s ? 0.17 : 0); else if (hush) g.scale(1, 1.02); else if (o.wary) { g.rotate(s ? 0.09 : sin(o.t * 3) * 0.06); g.scale(1, 0.96); }
    const swing = run ? a * 0.22 : a * 0.05, tome = (x, y, r) => book(g, x, y, r, 13, 16, '#a3233a', '#6d1428');
    if (s && !hush) { if (run) { L(g, 'M-2 -34 Q-12 -38 -11 -48', cuff, 4.8); tome(-12, -57, -0.35 + swing); oval(g, -11, -50, 2.8, 2.8, SK); } else { L(g, 'M-3 -34 Q-10 -29 -8 -23', cuff, 4.8); tome(-9.4, -24, 0.12 + swing); } }
    P(g, 'M-10 -36 C-6 -39 6 -39 10 -36 C12 -28 12 -19 10 -13 L-10 -13 C-12 -19 -12 -28 -10 -36Z', shirt, []); P(g, 'M-7.4 -37.6 C-8 -28 -10.8 -22 -10.6 -12.6 L-3 -13 L0 -10 L3 -13 L10.6 -12.6 C10.8 -22 8 -28 7.4 -37.6 C3 -39 -3 -39 -7.4 -37.6Z', grad(g, -11, 0, 11, 0, ...TOP[0]), u ? [['M0 -38 V-12', '#0a2a1f', 1.3], ['M-5 -19 H5', '#0a2a1f', 2], ['M-2 -19 h4', '#e8b84a', 2.2]] : [[`M${c * 0.8 - 5.4} -39 L${c * 0.8} -28 L${c * 0.8 + 5.4} -39Z`, '#fffaf0'], [`M${c * 0.8} -28 V-11`, '#0a2a1f', 1.2], [`M${c * 0.8} -25.4 v0.1 M${c * 0.8} -20.6 v0.1 M${c * 0.8} -15.8 v0.1`, '#ffd666', 2.6], ...(s ? [] : [['M0 -20.6 Q5 -15.6 8 -21', '#ffd666', 1.2]])]);
    if (s) {
      if (hush) { L(g, 'M-1 -33 Q-9 -26 -5 -20', shirt, 4.8); tome(-7, -21, 0.16); }
      else { L(g, 'M1 -34 Q4 -26 11 -27', shirt, 5); L(g, 'M3.4 -31 l-2.6 3', '#7c1a2c', 2.2); oval(g, 12, -27, 2.8, 2.8, SK); box(g, 11, -29.6, 9, 4.6, 1.5, '#2c2c36'); oval(g, 20.6, -27.3, 1.8, 3, '#fff2b0'); }
    } else {
      const lit = !u; L(g, `M9.6 -34 Q14 -29 12 ${lit ? -24 : -28}`, shirt, 4.8); L(g, 'M10.4 -31 h5', '#7c1a2c', 2.2); oval(g, 12, lit ? -23 : -28, 2.7, 2.7, SK); box(g, 9.8, lit ? -23 : -36, 4.8, 9, 1.5, '#2c2c36'); if (lit) oval(g, 12.2, -13.6, 2.8, 1.8, '#fff2b0');
      if (hush) { /* the arm comes up over the face, below */ if (way >= 0) tome(-10.6, -20, 0.2); } else if (run) { L(g, 'M-9.6 -34 Q-18 -38 -16 -48', shirt, 4.8); L(g, 'M-15.6 -39 l4 -2.4', '#7c1a2c', 2.2); tome(-17, -57, -0.18 + swing); oval(g, -16, -50, 2.7, 2.7, SK); } else { tome(-13, -23, 0.14 + swing); L(g, 'M-9.6 -34 Q-16 -28 -13.4 -22', shirt, 4.8); L(g, 'M-15.6 -30.6 h5', '#7c1a2c', 2.2); oval(g, -12.6, -20, 2.7, 2.7, SK); }
    }
    P(g, 'M-10 -47 C-11 -40 -6 -36.6 0 -36.6 C6 -36.6 11 -40 10 -47 C10 -59 -10 -59 -10 -47Z', SK, u ? [['M-11 -42 C-5 -45 5 -45 11 -42 V-35 H-11Z', TUFT]] : [['M-10 -43 C-5 -38 5 -38 10 -42 L8 -35 L-8 -35Z', SH], [`M-3 -55 Q1 -56.6 4 -55`, '#ffe3c6', 1.8]]);
    for (const k of s ? [-1] : [-1, 1]) for (const [x, y, r] of [[10, -49, 3.6], [11.4, -45, 3.4], [9.8, -41.6, 2.8]]) oval(g, k * (s ? x - 2.6 : x), y, r, r, TUFT); if (!u && s) oval(g, -2, -45, 2.2, 3, SH);
    if (!u) {
      for (const k of [-1, 1]) P(g, `M${c} -37 L${c + k * 6.6} -40.6 V-33.4Z`, '#e8b84a', [[`M${c + k * 4.6} -38.4 v0.1 M${c + k * 4.6} -35.4 v0.1`, '#a3233a', 1.4]]); oval(g, c, -37, 1.7, 1.9, '#a86a18');
      const gap = s ? 3.3 : 4.4; specs(g, c, -45.2, gap, 3.2, { shut: o.asleep, wide: hush, dx: way === 2 ? -1.5 : way === 3 ? 1.5 : s ? 0.8 : 0, arm: s ? 0 : 10 }); oval(g, c + (s ? 5 : 0), -41.8, 2.4, 2, '#e09a78');
      P(g, s ? 'M-9.6 -52.6 C-3 -55 6 -55 10 -53 C15 -53 19 -51 20.6 -47.4 C15 -49 8 -50 -9 -48.6Z' : 'M-10.6 -52.4 C-5 -55.4 5 -55.4 10.6 -52.4 C13 -51.4 14 -49.4 13.6 -47.6 C6 -51 -6 -51 -13.6 -47.6 C-14 -49.4 -13 -51.4 -10.6 -52.4Z', '#2fae7c', [[s ? 'M-9 -52.8 C-3 -55 6 -55 10 -53' : 'M-11 -53 C-5 -55.6 5 -55.6 11 -53', '#0f3a2b', 3.4], [s ? 'M11 -51 Q16 -50.6 19 -48.6' : 'M-10 -50.4 Q0 -53 10 -50.4', '#a9f3cf', 1.2]]);
      if (way >= 0) { L(g, `M${c - 8} -48.8 L${c - 2} -51.2 M${c + 8} -48.8 L${c + 2} -51.2`, '#fff6e6', 2.1); for (const k of s ? [1] : [-1, 1]) oval(g, c + k * (s ? 1 : 7.4), -41.4, 2.2, 1.5, '#e8836a99'); if (!way) oval(g, c, -38.6, 1.6, 1.8, '#5a0f1c'); } if (run || o.wary && !hush) L(g, `M${c - 8} -51 L${c - 1.6} -48 M${c + 8} -51 L${c + 1.6} -48`, '#fff6e6', 2.1);
      if (big) P(g, `M${c} -41 C${c - 3} -42.4 ${c - 7} -40.6 ${c - 10.6} -43 C${c - 9.6} -36.6 ${c - 3} -36.4 ${c} -39 C${c + 3} -36.4 ${c + 9.6} -36.6 ${c + 10.6} -43 C${c + 7} -40.6 ${c + 3} -42.4 ${c} -41Z`, '#fff6e6'); else if (!run && !hush) L(g, `M${c - 2.4} -38.9 q2.4 -0.8 4.8 0`, '#8d4f3c', 1.4); if (run) oval(g, c, -38.4, 3, 2, '#5a0f1c');
    } else { L(g, 'M-10 -50.6 Q0 -53.4 10 -50.6', '#0f3a2b', 2.6); box(g, -2, -53.6, 4, 3.4, 1, '#e8b84a'); }
    if (!way) { L(g, s ? 'M2 -33 Q13 -26 10 -31' : 'M-9.6 -34 Q-18 -25 -5 -30.4', shirt, 4.8); oval(g, s ? 9.6 : -4, s ? -32.4 : -31.6, 2.8, 2.8, SK); } else if (hush) { const x = c + (s ? 3.4 : 0); L(g, s ? 'M2 -33 Q15 -28 10.4 -37' : 'M-9.6 -34 Q-19 -26 -2.4 -36', shirt, 4.8); finger(g, x, -37.4, SK, 6.4); }
    if (o.asleep) open(g, s ? 1 : 0, -52, s ? 0.12 : 0.04, 1.05);
    g.restore();
  }

  // ---- the dog: longer than its shift, with a bookmark on its collar
  function sausage(g, o) {
    const hush = !!o.shush, run = o.chase && !hush, m = hush ? 0 : o.m, h = o.chase ? 17 : 8, a = sin(o.t * h) * m, b = sin(o.t * h + 1.6) * m, w = m ? 0 : sin(o.t * 2) * 1.6, F = '#a85a2a', K = '#6d3215', T = '#e9b06c'; g.save(); if (cos(o.dir) < 0) g.scale(-1, 1);
    const paw = (x, l, c, y = 0) => { const X = x + l * 4.4; L(g, `M${x} ${-8 - y} L${X} -2.2`, c, 4.6); oval(g, X + 1.4, -1.8, 3.2, 2.1, c === K ? '#8a5426' : T); };
    for (const [x, l] of [[-28, -a], [10, b]]) paw(x, l, K); for (const [x, l] of [[-23, a], [15, -b]]) paw(x, l, F);
    const A = -15 - abs(a) * 1.6, M = -14 + b * 1.8, C = -16 - abs(b) * 1.6; L(g, `M-29 ${A - 1} Q-37 ${A - 2} ${-39 + w} ${A - 11 + a * 2.4}`, K, 3.4);
    const back = `M-28 ${A} Q-8 ${M * 2 - (A + C) / 2} 15 ${C}`; L(g, back, K, 13.4); L(g, `M-28 ${A - 1.2} Q-8 ${M * 2 - (A + C) / 2 - 1.2} 15 ${C - 1.2}`, F, 10.8); L(g, `M-27 ${A - 4} Q-8 ${M * 2 - (A + C) / 2 - 4} 13 ${C - 4}`, '#d08a54', 2); L(g, `M-24 ${A + 4.6} Q-8 ${M * 2 - (A + C) / 2 + 4.6} 12 ${C + 4.6}`, T, 2);
    const y = -27 - abs(b) * 1.4 - (hush ? 2 : 0); L(g, `M14 ${C} L20 ${y + 3}`, F, 9.4); L(g, `M12.6 ${C - 5} Q17 ${C - 1} 21.6 ${C - 1}`, '#1f6b4e', 3.8); oval(g, 19.4, C + 1, 1.8, 1.8, '#ffd666');
    P(g, `M12 ${y - 2} C12 ${y - 9} 21 ${y - 10} 25 ${y - 6} C30 ${y - 4} 36 ${y - 4} 39.6 ${y - 1.6} C42 ${y + 1} 40 ${y + 4.4} 36 ${y + 4.6} C28 ${y + 6} 18 ${y + 6} 14 ${y + 4}Z`, grad(g, 12, y - 8, 34, y + 6, '#c9783f', F, K), [[`M24 ${y + 3} C30 ${y} 36 ${y} 42 ${y + 1} V${y + 8} H22Z`, T], [`M27 ${y + 3} Q33 ${y + (run ? 6 : 4)} 38 ${y + 2.4}`, '#5a2812', 1.3]]);
    oval(g, 40, y - 1.2, 2.5, 2.1, INK); if (run) P(g, `M28 ${y + 3} Q34 ${y + 4} 38 ${y + 3} L35 ${y + 7 + abs(a)} L30 ${y + 7 + abs(a)}Z`, '#5a0f1c'); oval(g, 24.6, y - 4, hush ? 2.5 : 1.9, hush ? 2.7 : 2.2, hush ? '#fffdf4' : INK); if (hush) oval(g, 25.4, y - 3.6, 1.1, 1.3, INK); else oval(g, 25.2, y - 4.7, 0.7, 0.7, '#fff'); if (run) L(g, `M20.6 ${y - 8} L27 ${y - 6}`, '#3c1a0c', 1.8); else oval(g, 24, y - 8, 1.6, 1, T);
    const e = run ? -6 - abs(a) * 5 : 0; P(g, `M18 ${y - 7} C${10 + e * 0.4} ${y - 7} ${8 + e} ${y + 1 + e * 0.5} ${9 + e * 1.4} ${y + 9 + e} C${14 + e} ${y + 11 + e} ${19 + e * 0.2} ${y + 6} 20.4 ${y - 3}Z`, K, [[`M16 ${y - 4} C${12 + e * 0.5} ${y} ${12 + e} ${y + 4 + e * 0.6} ${12 + e} ${y + 7 + e}`, '#94502a', 1.5]]);
    // the bookmark
    const r = run ? -8 - a * 2 : w; P(g, `M17 ${C + 1} L22 ${C + 1} L${21.6 + r * 0.8} ${C + 12} L${19 + r * 0.8} ${C + 9.6} L${16.4 + r * 0.8} ${C + 12}Z`, '#d92f45', [[`M18.4 ${C} L${17.8 + r * 0.8} ${C + 11}`, '#ff97a4', 1]]); oval(g, 19.4, C + 0.8, 1.9, 1.9, '#ffd666');
    if (hush) { L(g, `M17 ${C + 2} Q31 ${C + 5} 32 ${y + 5}`, K, 5.4); L(g, `M17 ${C + 2} Q31 ${C + 5} 32 ${y + 5}`, F, 4); oval(g, 32, y + 3, 3, 3.4, T); }
    g.restore();
  }

  // ---- the owners. Which way they face, the run, the start of surprise and the slow breath of sleep.
  function rig(g, o, side, draw) {
    const f = look(o.dir), s = side || f.face === 'side', hush = !!o.shush, awake = o.mode !== 'sleep', up = o.mode === 'wake', chase = o.mode === 'chase' || o.mode === 'fetch', idea = !!o.idea && !hush, run = chase && !hush && !idea, a = hush || idea ? 0 : sin(o.t * 18) * (o.m ? 1 : 0), b = sin(o.t * 2), u = !s && f.face === 'up' && !hush && !idea && awake;
    g.save(); if (up) g.translate(0, -abs(sin(o.t * 9)) * 10); if (!awake) g.scale(1 + b * 0.02, 1 - b * 0.03); if (side ? cos(o.dir) < -0.01 : f.flip) g.scale(-1, 1);
    draw(g, { s, u, c: s ? 5 : 0, a, w: run ? sin(o.t * 18 + 1) : 0, awake, up, run, hush, idea, still: !o.m, t: o.t, high: o.high, act: o.act || '', n: o.n || 0, loud: o.loud, bare: o.bare, only: o.only, rise(lift = 2.4, lean = 0.1) { if (o.act) return; g.translate(0, -abs(a) * lift); if (run) g.rotate(s ? lean : a * 0.03); } }); g.restore();
  }
  const paper = (g, x, y, X, Y, w) => { const d = `M${x} ${y} C${x + (X - x) * 0.2} ${y - 9 - w * 2} ${x + (X - x) * 0.6} ${Y + 9 + w * 3} ${X} ${Y}`; L(g, d, '#c9b78f', 10.4); L(g, d, '#fffaf0', 8.6); g.save(); g.setLineDash([3, 2.2]); g.lineCap = 'butt'; for (const k of [-2, 0.8]) { g.strokeStyle = '#5a6a80'; g.lineWidth = 0.9; g.save(); g.translate(0, k); g.stroke(new Path2D(d)); g.restore(); } g.restore(); };
  function typer(g, x, y, r, k = 1) {
    g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k); P(g, 'M-10 -11 L-9 -19 H9 L10 -11Z', '#3b4c5c'); box(g, -13, -20.6, 26, 5, 2.4, '#141a22'); for (const q of [-1, 1]) oval(g, q * 14, -18, 2.4, 3.2, '#e8b84a'); L(g, 'M-10 -19.4 H10', '#7f93a6', 1.1); P(g, 'M-14 0.6 L-12 -12 H12 L14 0.6Z', grad(g, 0, -12, 0, 1, '#5d7488', '#2b3947'), [['M-14 -0.6 H14', '#141a22', 2.4]]); for (const [Y, n] of [[-8.6, 5], [-4.6, 6]]) for (let i = 0; i < n; i++) oval(g, (i - (n - 1) / 2) * 4, Y, 1.55, 1.4, '#fff6df'); g.restore();
  }
  const pencil = (g, x, y, r, l = 17) => { g.save(); g.translate(x, y); g.rotate(r); box(g, -l / 2, -1.7, l, 3.4, 0.6, '#ffc93c'); box(g, -l / 2, -0.2, l, 1, 0, '#d18f12'); box(g, -l / 2 - 3, -1.7, 3.4, 3.4, 1, '#f58aa0'); P(g, `M${l / 2} -1.7 L${l / 2 + 4.6} 0 L${l / 2} 1.7Z`, '#f7dcae'); oval(g, l / 2 + 4, 0, 0.9, 0.7, INK); g.restore(); };
  // Hair that has been pulled at all night.
  const MANE = 'M-10 -44 L-16 -43 L-13 -48 L-19 -51 L-13.6 -54 L-17 -60 L-11 -60 L-11 -67 L-5 -63 L-1 -70 L3 -64 L9 -68 L9.6 -61 L16 -62 L13.4 -55 L19 -53 L13.6 -49 L16 -44 L10 -44Z';
  const swirl = (g, x, y, r, n) => { oval(g, x, y, r, r, '#fffdf4'); g.save(); g.translate(x, y); g.rotate(n * 2.1); L(g, 'M0 0 q1.6 -1.4 1.2 0.8 q-1.6 2 -2.8 -0.6 q0 -3 3 -2.8', INK, 1); g.restore(); }, wavy = (g, x, y) => L(g, `M${x - 4} ${y} q2 -2.4 4 0 q2 2.4 4 0`, '#5a0f1c', 1.8);
  // idea: n 0 it strikes, 1 or none writing it down, 2 pad away and off again.
  function novelist(g, q) {
    const SK = '#f2c49e', SH = '#cd9068', H = '#5b3a28', G = ['#5b97cc', '#2f6699', '#173a5e'], f = q.w * 2, dz = q.act === 'dizzy', at = q.idea && q.act ? q.n : 1;
    if (!q.awake) { // face down on the keys
      const z = sin(q.t * 2); P(g, 'M-33 1 C-38 -9 -32 -21 -18 -27 C-6 -31 6 -28 11 -20 L12 1Z', grad(g, -30, -28, 4, 2, ...G), [['M-30 -4 C-22 -20 -10 -26 4 -25', '#8fc0ea', 1.4], ['M-26 1 C-20 -8 -12 -14 2 -15', '#173a5e', 1.6], ['M-34 -1.4 H12', '#e8b84a', 2.6]]); oval(g, -33, -2, 6, 3.4, '#a3233a'); oval(g, -31, -3, 3.4, 1.8, '#d8425a'); typer(g, 19, 0, 0, 1.12);
      P(g, `M10 -21 L9 -39 C13 ${-45 - z} 24 ${-46 + z} 29 -38 L28 -21Z`, '#fffaf0', [['M12.6 -38 h11 M12.6 -34.6 h13 M12.6 -31 h8', '#5a6a80', 1]]); g.save(); g.translate(13, 21.6); g.rotate(-0.12); g.save(); g.scale(0.94, 0.94); P(g, MANE, H, [['M-10 -58 L-6 -52 M-2 -64 L-2 -56 M7 -62 L5 -55', '#8a5f42', 1.6]]); face(g, q, { y: 48, w: 9.8, h: 10, skin: SK, shade: SH, hair: H }); P(g, 'M-10 -50 C-10 -60 10 -60 10 -50 L6 -54 L3 -50 L-1 -55 L-5 -50Z', H); for (const k of [-1, 1]) lid(g, k * 4.2 + 1, -47, 2.6); oval(g, 1, -43.4, 2.4, 2, '#e09a78'); oval(g, 2, -39.6, 2.6, 1.6 + z * 0.4, '#5a0f1c'); pencil(g, -9, -53, -0.35, 14); g.restore(); g.restore(); L(g, 'M-3 -19 Q8 -14 9 -8', G[1], 6.6); L(g, 'M6.6 -8.6 h5', '#e8b84a', 2.4); oval(g, 10.6, -6.4, 3.4, 3, SK); return;
    }
    if (q.s && !q.idea && !q.hush) { if (q.run) paper(g, -18, -30, -45, -33 + q.w * 3, q.w); }
    legs(g, q, { top: 16, w: 6, far: '#b9c6d6', near: '#eef3f8', shoe: '#a3233a', stripe: '#5b84b4' }); q.rise();
    if (q.s && !q.idea) { L(g, 'M-4 -35 Q-15 -31 -14 -23', G[2], 6); typer(g, -14, -19, -0.12, 0.92); }
    P(g, `M-10 -40 C-15 -30 -16 -16 ${-17 + f} -6 C-8 -2 8 -2 ${17 + f} -6 C16 -16 15 -30 10 -40 C5 -43 -5 -43 -10 -40Z`, grad(g, -17, -40, 17, -4, ...G), [[`M${-19 + f} -7 C-8 -3 8 -3 ${19 + f} -7`, '#e8b84a', 3], ...(q.u ? [['M0 -40 V-6', '#173a5e', 1.4]] : [[`M${q.c - 5} -43 L${q.c + 5} -43 L${q.c} -25Z`, '#fff6e6'], [`M${q.c - 6} -43 L${q.c} -24 V-3 M${q.c + 6} -43 L${q.c} -24`, '#e8b84a', 2.4]])]); L(g, 'M-14 -20 Q0 -16 14 -20', '#a3233a', 3.4); if (!q.u) L(g, `M${q.c - 1} -18 L${q.c - 4 - q.w * 2} -8 M${q.c + 1} -18 L${q.c + 4 - q.w * 2} -9`, '#a3233a', 2.2);
    const arm = (x, X, Y) => { L(g, `M${x} -35 Q${(x + X) / 2 + (X > x ? 4 : -4)} ${(-35 + Y) / 2 + (Y < -35 ? 7 : 2)} ${X} ${Y}`, G[1], 6); L(g, `M${X - 2.8} ${Y} h5.6`, '#e8b84a', 2.4); oval(g, X, Y + (Y < -35 ? -2.8 : 2.4), 3.2, 3.2, SK); };
    const wild = (q.run || q.up) && !q.act;
    if (q.idea) { if (at) arm(-10, -7, -23); else arm(-10, -19, -44); } else if (!q.s) { if (!q.u) { typer(g, -16, -17, -0.1, 0.86); if (q.run) paper(g, -16, -34, -31, -52 + q.w * 3, q.w); arm(-10, -15, -19); } else { arm(-10, -15, -21); typer(g, -17, -15, 0.1, 0.8); } }
    // head
    const y0 = q.up ? 2 : 0; g.save(); g.translate(0, -y0); P(g, MANE, H, [['M-12 -58 L-8 -52 M-4 -66 L-3 -57 M7 -64 L5 -56 M14 -58 L9 -53', '#8a5f42', 1.6]]); face(g, q, { y: 48.6, w: 9.6, h: 10.4, skin: SK, shade: SH, hair: H });
    if (!q.u) { const c = q.c; P(g, q.s ? 'M-9.6 -45 C-12 -58 4 -62 11 -53 L6 -55 L3 -51 L-1 -55 L-4 -49Z' : 'M-10 -49 C-11 -61 11 -61 10 -49 L6.6 -54 L3 -50 L-1 -55 L-5 -50 L-7 -53Z', H); for (const k of [-1, 1]) { const x = c + k * 4.1; oval(g, x, -46.6, 3.2, 2.2, '#b98ca0'); if (dz) swirl(g, x, -48.8, 3.2, q.n); else eye(g, x, -48.8, q.idea && !at ? 3.8 : q.idea || q.up || q.hush ? 3.2 : 2.8, q.s ? 0.8 : 0, q.idea ? [-1.6, 1.3, 0.3][at] : 0.2); L(g, q.run && !q.act || at === 2 ? `M${x + k * 3.6} -54.4 L${x - k * 2.6} -51.4` : `M${x + k * 3.4} -53.4 Q${x} -56.4 ${x - k * 2.6} -54`, '#3f2517', 2); } oval(g, c + (q.s ? 3 : 0), -44.4, 2.3, 2, '#e09a78'); if (wild) { oval(g, c, -40.6, q.loud ? 4 : 3.4, (q.loud ? 4 : 2.7) + abs(q.w) * 0.6, '#5a0f1c'); } else if (dz) wavy(g, c, -40.4); else if (q.idea && !at) oval(g, c, -40.6, 3, 3.2, '#5a0f1c'); else if (q.idea) P(g, `M${c - 3.6} -42 Q${c} -40.6 ${c + 3.6} -42 Q${c} -36.6 ${c - 3.6} -42Z`, '#7a1f2c'); else if (!q.hush) L(g, `M${c - 2.4} -40.4 q2.4 1 4.8 0`, '#8d4f3c', 1.4); L(g, `M${c - 1} -42.8 q-3 0 -5.4 1.8 M${c + 1} -42.8 q3 0 5.4 1.8`, '#3f2517', 1.5); }
    if (!q.u) pencil(g, q.s ? -5 : 11.6, q.s ? -53.6 : -55, q.s ? -0.12 : -0.9, 13); else pencil(g, -11.6, -55, -2.2, 12); g.restore();
    // hands
    if (dz) { arm(-10, -20, -26 + q.n * 3); arm(q.s ? 4 : 10, 21, -29 - q.n * 3); } else if (q.idea && at === 2) { arm(q.s ? 4 : 10, q.s ? 17 : 18, -27); pencil(g, q.s ? 20 : 20, -30, -0.4, 13); } else if (q.idea) { const X = q.c + 4; g.save(); g.translate(X, -25); g.rotate(-0.12); P(g, 'M-9 -7 H9 V7 H-9Z', '#fffaf0', [['M-9 -6 H9', '#a3233a', 3], ['M-6 -1 h9 M-6 2.4 h6', '#5a6a80', 1.2]]); g.restore(); const j = sin(q.t * 18) * 2.2; if (at) { L(g, `M10 -35 Q18 -28 ${X + 8 + j} -24`, G[1], 6); oval(g, X + 7 + j, -23.6, 3.2, 3.2, SK); pencil(g, X + 6 + j, -29, 2.1, 11); } else { arm(10, 20, -56); pencil(g, 20, -64, -1.5, 14); } const Y = -83; for (let i = 0; i < 5; i++) { const r = -PI + i * PI / 4; L(g, `M${cos(r) * 9} ${Y + sin(r) * 9} L${cos(r) * 13} ${Y + sin(r) * 13}`, '#ffe28a', 1.8); } oval(g, 0, Y, 6, 6.2, '#ffd23f'); oval(g, -1.6, Y - 2, 2.2, 2.4, '#fffbe0'); box(g, -2.8, Y + 5, 5.6, 4, 1, '#8fa0ae'); }
    else if (q.hush) { if (!q.s) arm(9, 13, -21); L(g, q.s ? 'M4 -34 Q17 -30 10 -38' : 'M-9 -34 Q-21 -27 -3 -37.6', G[1], 6); finger(g, q.c + (q.s ? 2.6 : 0), -38.6, SK); }
    else if (wild) { const k = q.w * 3; arm(q.s ? 4 : 10, q.s ? 17 : 18, -47 + k); pencil(g, q.s ? 20 : 19, -54 + k, -0.9, 15); } else arm(q.s ? 2 : 10, q.s ? 10 : 14, -21 + q.a * 2);
  }

  // The professor: knee high to a bookcase, and mostly beard.
  const PILE = [['#a3233a', 26, 7], ['#2f7f78', 23, 6], ['#d9a856', 25, 7.4], ['#5b3a86', 21, 6], ['#2f6699', 24, 7], ['#a8502f', 20, 6]];
  function pile(g, x, tip = 0) { let y = 0; PILE.forEach(([c, w, h], i) => { const X = x + sin(i * 2.3) * 2 + tip * i * i * 0.55; g.save(); g.translate(X, y - h / 2); g.rotate(tip * i * 0.06); box(g, -w / 2, -h / 2, w, h, 1.4, c); box(g, w / 2 - 4, -h / 2 + 1.2, 4.6, h - 2.4, 0.6, '#fff3d6'); box(g, -w / 2 + 2.4, -h / 2, 1.8, h, 0, '#ffe9b8aa'); box(g, -w / 2 + 6, -h / 2, 1, h, 0, '#ffe9b888'); g.restore(); y -= h; }); return y; }
  function professor(g, q) {
    const SK = '#f4c6a0', SH = '#d2946c', W = '#fbf7ee', V = '#cfc6b6', T = '#a5763f', T2 = '#6b4722', w = q.w * 3, z = sin(q.t * 2), dz = q.act === 'dizzy', wild = (q.run || q.up) && !q.act, c = q.s ? 4 : 0, cap = () => {
      g.save(); g.translate(0, q.awake ? -abs(q.a) * 1.4 - (q.up ? 5 : 0) : 1); g.rotate(q.awake ? -0.03 + q.w * 0.04 : 0.16); P(g, 'M-9 -44 V-38 C-5 -35.6 5 -35.6 9 -38 V-44Z', '#23233c'); P(g, 'M-17.6 -44.6 L0 -51 L17.6 -44.6 L0 -38.6Z', '#3a3a62', [['M-17 -44.6 L0 -38.8 L17 -44.6', '#6b6ba0', 1.4]]); L(g, `M0 -45 Q9 -46 13 ${-42 + w * 0.3}  L${13.6 - w} ${-34 + abs(w)}`, '#ffd23f', 1.7); oval(g, 13.6 - w, -32.6 + abs(w), 2, 3, '#ffd23f'); g.restore(); }; if (q.only) { cap(); return; }
    if (!q.awake || q.up) pile(g, q.awake ? -17 : -14, q.up ? -0.5 : 0); g.save(); if (!q.awake) { g.translate(5, 0); g.rotate(-0.17); }
    legs(g, q, { top: 9, w: 5.4, gap: 4.4, stride: 7, far: '#4a3018', near: '#64452a' }); q.rise(3.4, 0.12);
    const arm = (x, X, Y) => { L(g, `M${x} -20 Q${(x + X) / 2 + (X > x ? 3 : -3)} ${(-20 + Y) / 2 + 3} ${X} ${Y}`, T, 5.4); L(g, `M${X - 2.4} ${Y} h4.8`, '#fffaf0', 2); oval(g, X, Y + (Y < -20 ? -2.4 : 2.2), 2.8, 2.8, SK); };
    // An open book in the far hand, for reading from at the top of the voice.
    const tome = (X, Y, r) => { g.save(); g.translate(X, Y); g.rotate(r); P(g, 'M-10 -5 L0 -2 L10 -5 V7 L0 10 L-10 7Z', '#1f6b4e'); P(g, 'M-9 -7 Q-4 -7.6 0 -4 Q4 -7.6 9 -7 V4.6 Q4 4 0 7 Q-4 4 -9 4.6Z', '#fff6df', [['M0 -4 V8', '#b8a47c', 1.1], ['M-7 -3.6 h4.6 M-7 -0.8 h4.6 M-7 2 h4.6 M2.4 -3.6 h4.6 M2.4 -0.8 h4.6 M2.4 2 h4.6', '#7a6a58', 0.9]]); g.restore(); };
    if (wild && q.s) { L(g, 'M-3 -20 Q-10 -24 -13 -28', T2, 5.2); }
    P(g, 'M-9.6 -23 C-13 -15 -13 -9 -11 -4 H11 C13 -9 13 -15 9.6 -23 C5 -26 -5 -26 -9.6 -23Z', grad(g, -12, 0, 12, 0, '#c4935a', T, T2), [['M-14 -20 L14 -8 M-14 -12 L6 -3 M-6 -24 L14 -15 M-12 -6 L4 -24 M-4 -4 L13 -21', '#8a5f34', 0.9], ...(q.u ? [['M0 -24 V-4', '#4a3018', 1.3], ['M-9 -9 l4 0 M5 -9 l4 0', '#4a3018', 1.4]] : [])]);
    if (q.u) { for (const k of [-1, 1]) wild ? arm(k * 9, k * 16, -34 + w * k) : arm(k * 9, k * 12, -11); P(g, 'M-9 -30 C-15 -22 -14 -14 -11 -10 L-7 -22Z M9 -30 C15 -22 14 -14 11 -10 L7 -22Z', W); }
    face(g, q, { y: 31, w: 9, h: 8.6, skin: SK, shade: SH, hair: W });
    if (!q.u) {
      const flow = q.run && q.s; P(g, flow ? `M10 -31 C12 -22 5 -17 -4 -16 C-14 ${-14 - w} -24 ${-9 - w} -37 ${-17 + w * 1.4} C-30 ${-20 + w} -30 ${-22 + w} -35 ${-25 + w} C-24 ${-24 - w} -14 -28 -8 -31Z` : `M-10 -32 C-17 -22 -17 -9 ${-9 + w} -1 C-6 -2 -4 -4 -3 -1.6 L${w * 0.6} 3 L3.4 -1.6 C5 -4 7 -2 ${10 + w} -1 C17 -9 17 -22 10 -32 C5 -27 -5 -27 -10 -32Z`, grad(g, 0, -32, 0, 2, '#ffffff', W, V), [[flow ? `M4 -22 C-6 -20 -16 ${-17 - w} -30 ${-19 + w} M0 -19 C-10 -16 -18 ${-13 - w} -28 ${-15 + w}` : `M-6 -22 C-9 -15 -8 -9 -6 -4 M0 -20 V-3 M6 -22 C9 -15 8 -9 6 -4 M-11 -20 C-13 -14 -12 -10 -10 -6 M11 -20 C13 -14 12 -10 10 -6`, '#b3a998', 1.2]]);
      if (dz) for (const k of [-1, 1]) { oval(g, c + k * 4, -32.4, 4, 4, '#b8791c'); swirl(g, c + k * 4, -32.4, 3, q.n); } else if (q.awake) specs(g, c, -32.4, q.s ? 3.5 : 4.1, 2.9, { rim: '#b8791c', dx: q.s ? 0.8 : 0, wide: q.up || q.hush }); else for (const k of [-1, 1]) lid(g, c + k * 4, -32, 2.6);
      const br = q.run && !q.act ? 1 : 0; for (const k of [-1, 1]) L(g, br ? `M${c + k * 8.6} -38.6 L${c + k * 1.8} -35.6` : `M${c + k * 8.4} -36.4 Q${c + k * 5} ${-39.4 - (q.up || q.hush ? 1.6 : 0)} ${c + k * 1.8} -36.6`, W, 3.2);
      if (dz) wavy(g, c, -22); if (wild) { const y = q.loud ? 5 : 2.9 + abs(q.w) * 1.5; oval(g, c + 0.6, -23.6, q.loud ? 6.2 : 4.6, y + 0.8, INK); oval(g, c + 0.6, -23.4, q.loud ? 5.3 : 3.8, y, '#7a1527'); oval(g, c + 0.6, -21.6, 2.4, 1.3, '#e8707c'); } P(g, `M${c} -28.4 C${c - 4} -31 ${c - 8} -28 ${c - 11} -29.6 C${c - 9} -24 ${c - 3} -24.4 ${c} -26.6 C${c + 3} -24.4 ${c + 9} -24 ${c + 11} -29.6 C${c + 8} -28 ${c + 4} -31 ${c} -28.4Z`, '#ffffff'); oval(g, c + (q.s ? 2.4 : 0), -29.6, 3.3, 2.7, '#ea8a78');
    }
    // cap and tassel
    if (q.bare) { oval(g, 0, -39.6, 9.2, 5.4, q.u ? '#e6e0d2' : '#f4c6a0'); if (!q.u) L(g, 'M-4 -42.6 q3 -1.4 6 -0.4', '#fff0dc', 1.5); } else cap();
    if (!q.u) {
      if (dz) for (const k of [-1, 1]) arm(k * 9, k * 18, -17 + (q.n ? k : -k) * 2.4); else if (q.hush) { arm(-9, -12, -10); L(g, 'M8 -19 Q20 -15 ' + (c + 4) + ' -22', T, 5.4); finger(g, c + 1, -23.4, SK, 6); }
      else if (wild) { if (q.s) tome(-15, -33 + w * 0.5, -0.25); else { arm(-9, -17, -27 + w); tome(-19, -33 + w, -0.2); } const X = q.s ? 17 : 17, Y = -33 - w * 1.2; arm(q.s ? 4 : 9, X, Y); L(g, `M${X} ${Y - 4} L${X + 6} ${Y - 19}`, '#6b431b', 2.4); oval(g, X + 6, Y - 19.6, 1.8, 1.8, '#ffd23f'); const r = 3 + abs(q.w) * 2; for (const k of q.s ? [1] : [-1, 1]) for (const i of [-1, 0, 1]) { const A = i * 0.5, x0 = c + k * (15 + r), y0 = -22; L(g, `M${x0 * 1 + k * cos(A) * 1} ${y0 + sin(A) * 14} l${k * cos(A) * 6} ${sin(A) * 6}`, '#ffe9b8', 2); } }
      else if (q.awake) { arm(-9, -12, -10); if (q.s) { tome(13, -15, 0.1); arm(3, 9, -13); } else arm(9, 12, -10); } else { L(g, 'M-8 -16 Q-3 -9 4 -11', T, 5.2); L(g, 'M8 -16 Q4 -8 -3 -10', T, 5.2); }
    }
    g.restore();
  }

  // The library cat: ginger, enormous and convinced it is in charge. Always drawn from the side.
  const FUR = ['#ffb65c', '#ee8a2e', '#b3551a'], STR = '#b0521a', MILK = '#fff1d8';
  function muzzle(g, x, y, k, { shut, run, scare, hush, daze, tilt = 0 } = {}) {
    g.save(); g.translate(x, y); g.rotate(tilt); g.scale(k, k); const ear = scare || run ? 1 : 0; for (const m of [-1, 1]) P(g, `M${m * 4} -11 L${m * (13 + ear * 3)} ${-21 + ear * 5} L${m * 14} -5Z`, FUR[1], [[`M${m * 7} -11 L${m * (12 + ear * 2.4)} ${-17.6 + ear * 4} L${m * 12} -8Z`, '#f7a59a']]);
    P(g, 'M-17 1 C-18 -9 -9 -14 0 -14 C9 -14 18 -9 17 1 C16 10 8 12.6 0 12.6 C-8 12.6 -16 10 -17 1Z', grad(g, -12, -14, 12, 12, ...FUR), [['M0 -15 V-8 M-5 -14 L-4 -8.6 M5 -14 L4 -8.6', STR, 2.6], ['M-19 0 L-12 1 M-18 5 L-12 4.6 M19 0 L12 1 M18 5 L12 4.6', STR, 2.4]]); oval(g, -4.4, 5.6, 6, 5, MILK); oval(g, 4.4, 5.6, 6, 5, MILK); oval(g, 0, 9.6, 5, 3, MILK);
    if (shut) for (const m of [-1, 1]) L(g, `M${m * 7 - 3.6} -2 q3.6 3 7.2 0`, INK, 1.9); else for (const m of [-1, 1]) { const r = scare || hush ? 4.8 : 4.1; oval(g, m * 6.8, -2, r, r, INK); oval(g, m * 6.8, -2, r - 0.9, r - 0.9, '#c9f25a'); oval(g, m * (daze ? 5.2 : 6.8) + (daze ? 0 : 0.8), -1.8, scare || hush ? 1 : 1.9, scare || hush ? 2 : 2.9, INK); oval(g, m * 6.8 + 0.2, -3.4, 0.9, 0.9, '#fff'); if (!scare && !hush) P(g, `M${m * 12.4} ${run ? -9.6 : -6.6} L${m * 2} ${run ? -3.6 : -5.8} L${m * 2} -8 L${m * 11} -11Z`, FUR[1], [[`M${m * 12} ${run ? -8.4 : -6} L${m * 2} ${run ? -3 : -5.2}`, STR, 1.4]]); }
    if (run || scare) { P(g, 'M-5.6 4.4 Q0 6.4 5.6 4.4 Q5 12 0 12 Q-5 12 -5.6 4.4Z', '#7a1527'); P(g, 'M-4.6 4.8 l1.2 3.6 l1.4 -3.2Z M4.6 4.8 l-1.2 3.6 l-1.4 -3.2Z', '#fff'); oval(g, 0, 10, 2.6, 1.5, '#f2828c'); } else L(g, 'M0 3 v2 M-4 5 q2 2.4 4 0 q2 2.4 4 0', '#7a3a1c', 1.4); P(g, 'M-2.8 0.6 H2.8 L0 3.6Z', '#e8606e');
    for (const m of [-1, 1]) L(g, `M${m * 8} 4 L${m * 21} 1.4 M${m * 8} 6 L${m * 21} 7`, '#fffaf0', 1); g.restore();
  }
  // The collar, and the ticket stamped with the date it is due back.
  const tag = (g, x, y, r) => { g.save(); g.translate(x, y); g.rotate(r); P(g, 'M-4.6 0 L0 -3 L4.6 0 V11 H-4.6Z', '#fff6df', [['M-2.6 4 h5.2 M-2.6 6.4 h5.2', '#8a7a62', 1]]); L(g, 'M-2.8 9 L3 5', '#d92f45', 1.6); g.restore(); };
  // Low to the ground and up behind (low, crouch, and bat1 and bat2 with a paw out), or stretched right out in the air (leap).
  function prowl(g, act) {
    const leg = (x, y, bx, by, X, Y, c, w = 8) => { L(g, `M${x} ${y} Q${bx} ${by} ${X} ${Y}`, c, w); oval(g, X + 2, Y + 0.4, 5.6, 3.6, c === FUR[2] ? '#e2c698' : MILK); }, tail = (d, marks, x, y) => { L(g, d, '#b3551a', 10); L(g, d, FUR[1], 8); L(g, marks, STR, 2.8); oval(g, x, y, 5, 5.4, MILK); };
    if (act === 'leap') {
      leg(-20, -20, -30, -20, -40, -10, FUR[2]); leg(16, -22, 28, -22, 37, -14, FUR[2]); tail('M-26 -28 C-34 -30 -40 -36 -48 -46', 'M-39 -41 l6 -6 M-33 -35 l4 -6', -48.6, -47); P(g, 'M-33 -22 C-34 -36 -18 -42 0 -40 C16 -40 28 -38 29 -26 C28 -16 14 -14 2 -14 C-14 -12 -30 -12 -33 -22Z', grad(g, -26, -40, 22, -10, ...FUR), [['M-24 -14 C-8 -10 10 -12 24 -16 L26 -6 H-26Z', MILK], ['M-23 -44 Q-26 -32 -23 -23 M-12 -46 Q-15 -32 -12 -22 M0 -46 Q-3 -32 0 -23', STR, 4.2]]);
      leg(-18, -20, -26, -15, -36, -4, FUR[1]); leg(18, -22, 32, -26, 42, -24, FUR[1]); L(g, 'M14 -26 Q22 -18 32 -22', '#1f6b4e', 4.6); tag(g, 22, -19, 0.9); muzzle(g, 26, -37, 1, { run: true, tilt: -0.08 }); return;
    }
    const hot = act === 'crouch', y = hot ? -25 : -20; leg(-10, -14, -8, -8, -8, -3, FUR[2]); leg(12, -12, 24, -10, 32, -3, FUR[2]); tail('M-25 -28 C-36 -34 -30 -48 -38 -58', 'M-37 -50 l7 -1 M-33 -39 l7 -4', -38.4, -59); P(g, 'M-31 -12 C-37 -34 -22 -43 -9 -38 C6 -32 18 -27 26 -16 C28 -7 18 -3 6 -4 L-12 -5 C-24 -3 -29 -4 -31 -12Z', grad(g, -26, -40, 20, -4, ...FUR), [['M-6 -6 C6 -4 16 -8 24 -14 L28 2 H-6Z', MILK], ['M-25 -42 Q-28 -30 -25 -22 M-14 -44 Q-18 -30 -15 -20 M-1 -38 Q-5 -28 -3 -19', STR, 4.2]]); leg(-20, -14, -22, -8, -20, -3, FUR[1]);
    L(g, `M9 ${y + 4} Q17 ${y + 13} 29 ${y + 10}`, '#1f6b4e', 4.6); tag(g, 17, y + 10, 0.5); muzzle(g, 24, y - 6, 1, { run: hot, hush: !hot, tilt: hot ? -0.04 : 0.08 }); if (act === 'bat1') leg(14, -12, 34, -8, 40, -32, FUR[1]); else if (act === 'bat2') leg(14, -12, 30, -18, 45, -5, FUR[1]); else leg(14, -10, 24, -4, 38, -2, FUR[1]);
  }
  function cat(g, q) {
    const z = sin(q.t * 2), lying = q.act === 'loaf' || q.act === 'nod' || q.act === 'peek'; if (q.act && ['low', 'crouch', 'bat1', 'bat2', 'leap'].includes(q.act)) return prowl(g, q.act);
    if (!q.awake || lying) { // a loaf with a tail round it
      P(g, 'M-39 -5 C-44 -26 -28 -41 -6 -41 C18 -42 36 -28 37 -10 C38 1 26 2 0 2 C-22 2 -37 3 -39 -5Z', grad(g, -30, -40, 30, 2, ...FUR), [['M-26 -40 Q-30 -28 -27 -18 M-15 -43 Q-19 -30 -16 -19 M-3 -44 Q-7 -32 -4 -22', STR, 4], ['M-40 0 H40', '#8f4214', 3]]); L(g, 'M8 -2 Q14 -9 26 -7', '#1f6b4e', 4); if (q.act === 'peek') muzzle(g, 19, -30, 1.02, { hush: true, tilt: -0.06 }); else muzzle(g, 17, q.act === 'nod' ? -21 : -14, 1.02, { shut: true, tilt: q.act === 'nod' ? 0.14 : 0.06 }); L(g, 'M-35 -8 C-37 2 -16 1 8 -1', '#b3551a', 10.4); L(g, 'M-35 -8.6 C-37 1 -16 0 8 -1.8', FUR[1], 8.4); L(g, 'M-28 -4.6 l1 6 M-17 -5 l1 6 M-6 -5.6 l1 6', STR, 2.6); oval(g, 9, -2, 5.4, 4.2, MILK); tag(g, 36, -7, -0.7); return;
    }
    const sit = q.hush || q.act === 'sit' || q.act === 'daze' || q.act !== 'drowse' && q.still && !q.run && !q.up;
    if (sit) { // bolt upright, with a tail round its feet
      P(g, 'M-20 0 C-27 -16 -17 -36 -4 -40 C10 -40 21 -20 19 0Z', grad(g, -22, -38, 20, 0, ...FUR), [['M-24 -22 L-13 -20 M-25 -13 L-14 -13 M-19 -31 L-10 -28', STR, 3.6]]); P(g, 'M-3 -34 C-7 -20 -5 -8 -1 -2 H13 C17 -14 14 -28 8 -35Z', MILK); L(g, 'M-17 -3 C-6 4 8 2 20 -1', '#b3551a', 9); L(g, 'M-17 -3.6 C-6 3.4 8 1.4 20 -1.6', FUR[1], 7); oval(g, 21, -2, 4.6, 3.8, MILK); for (const x of [0, 9]) oval(g, x, -3, 5, 3.4, MILK);
      L(g, 'M-9 -35 Q4 -29 14 -35', '#1f6b4e', 4.6); tag(g, 8, -32, 0.1); muzzle(g, 3, -46, 1, { hush: q.hush || q.act === 'sit' || q.act === 'daze', daze: q.act === 'daze' }); if (q.hush) { L(g, 'M12 -26 Q24 -28 8 -37', '#b3551a', 8.6); L(g, 'M12 -26 Q24 -28 8 -37', FUR[1], 6.8); oval(g, 5, -38.6, 5, 4.4, MILK); L(g, 'M3.6 -41.6 v2.4 M6.6 -41.6 v2.4', '#c79a62', 1); } return;
    }
    if (q.up) { // every hair on end
      for (const x of [-22, -14, 12, 20]) { L(g, `M${x} -20 L${x + (x < 0 ? -3 : 3)} -3`, x % 4 ? FUR[1] : FUR[2], 7.4); oval(g, x + (x < 0 ? -2 : 4), -2.4, 5, 3, MILK); } P(g, 'M-29 -45 L-39 -51 L-34 -56 L-43 -62 L-36 -66 L-41 -75 L-32 -74 L-31 -83 L-25 -76 L-19 -80 L-20 -70 L-14 -67 L-19 -61 L-14 -56 L-20 -52 L-18 -42Z', FUR[1], [['M-36 -62 L-18 -64 M-34 -53 L-18 -54 M-33 -72 L-20 -73', STR, 3]]);
      P(g, 'M-28 -18 L-33 -24 L-27 -28 L-30 -36 L-22 -37 L-21 -46 L-14 -42 L-9 -51 L-4 -43 L3 -50 L6 -41 L14 -44 L14 -35 L24 -33 C28 -24 24 -14 12 -13 C2 -20 -10 -20 -16 -12Z', grad(g, -20, -48, 16, -14, ...FUR), [['M-14 -44 L-13 -30 M-4 -45 L-4 -32 M6 -43 L5 -31', STR, 4]]); L(g, 'M12 -24 Q18 -19 26 -22', '#1f6b4e', 4.4); tag(g, 21, -20, -0.2); muzzle(g, 20, -36, 1, { scare: true }); return;
    }
    const a = q.high ? 1 : q.a, w = q.high ? 0.6 : q.w; g.translate(0, q.high ? -20 : -abs(a) * 4); if (q.run) g.rotate(q.high ? -0.14 : a * 0.05);
    const paw = (x, X, Y, c) => { L(g, `M${x} -15 Q${(x + X) / 2 + (X - x) * 0.3} -9 ${X} ${Y}`, c, 8); oval(g, X + 2, Y + 0.6, 5.4, 3.4, c === FUR[2] ? '#e2c698' : MILK); }, k = q.run ? 13 : 5;
    paw(-19, -19 - a * k, -3 - max(0, a) * 4, FUR[2]); paw(15, 15 + a * k, -3 - max(0, -a) * 3, FUR[2]);
    L(g, `M-27 -27 C-41 -27 -45 -39 ${-38 + w * 3} ${-52 - w * 2}`, '#b3551a', 10); L(g, `M-27 -27 C-41 -27 -45 -39 ${-38 + w * 3} ${-52 - w * 2}`, FUR[1], 8); L(g, 'M-40 -41 l8 1 M-38 -32 l7 -4', STR, 2.8); oval(g, -37.6 + w * 3, -53 - w * 2, 5, 5.6, MILK);
    P(g, `M-31 -17 C-36 -36 -20 -44 -3 -42 C14 -42 27 -38 28 -25 C28 -14 18 ${-9 + abs(a) * 1.4} 4 ${-6 + abs(a) * 2} C-12 ${-3 + abs(a) * 2} -29 -7 -31 -17Z`, grad(g, -26, -42, 22, -6, ...FUR), [[`M-22 -8 C-8 ${-2 + abs(a) * 3} 10 ${-3 + abs(a) * 3} 22 -12 L26 2 H-26Z`, MILK], ['M-23 -44 Q-26 -32 -23 -23 M-12 -46 Q-15 -32 -12 -22 M0 -46 Q-3 -32 0 -23', STR, 4.2]]);
    paw(-15, -15 + a * k, -3 - max(0, -a) * 4, FUR[1]); paw(19, 19 - a * k, -3 - max(0, a) * 3, FUR[1]); L(g, 'M14 -25 Q22 -17 32 -21', '#1f6b4e', 4.6); tag(g, 26, -18, 0.2 - w * 0.4); muzzle(g, 25, -35, 1, { run: q.run, shut: q.act === 'drowse' });
  }
  const MINE = { novelist, professor, cat };

  // ---- the Head Librarian: tall, thin and about to breathe in. state: walk, breath or shh. u: how far through it.
  function librarian(g, o) {
    const f = look(o.dir), st = o.state || 'walk', hiss = st === 'shh', gasp = st === 'breath', u0 = min(1, max(0, o.u || 0)), bare = !!o.bare, push = hiss && u0 > 0.6 && u0 < 0.95, done = hiss && u0 >= 0.95, s = f.face === 'side', u = f.face === 'up' && st === 'walk', c = s ? 3.4 : 0, a = st === 'walk' ? sin(o.t * 8) * o.m : 0, p = gasp ? 0.25 + u0 * 0.75 : hiss ? max(0, 0.6 - u0) : 0, SK = '#f3c8a8', SH = '#cf9474', HR = '#8f8a9a', HL = '#c9c5d2', CO = ['#c9583c', '#97331f', '#5f1c12'], SKT = ['#5b4a63', '#3a2c42', '#221828'];
    g.save(); if (f.flip) g.scale(-1, 1); for (const [k, l] of [[-1, a], [1, -a]]) { const x = s ? l * 5 : k * 3.6; P(g, `M${x - 3.4} ${-3.6 - max(0, l) * 1.6} C${x + 3} -5 ${x + 6} -2.6 ${x + 5.8} 0.6 H${x - 3.4}Z`, INK); }
    g.translate(0, -abs(a)); P(g, `M-7 -37 C-9 -24 -12 -12 ${-13 + a} -3 C-6 -0.6 6 -0.6 ${13 + a} -3 C12 -12 9 -24 7 -37Z`, grad(g, -11, 0, 11, 0, ...SKT), [[`M-3 -34 C-4 -22 -6 -12 -6 -2 M3 -34 C4 -22 6 -12 6 -2`, '#1a1220', 1.2], [`M${-14 + a} -5.4 C-6 -3 6 -3 ${14 + a} -5.4`, '#e8b84a', 1.8]]);
    if (hiss && !bare) { g.translate(0, -30); g.rotate(s ? 0.16 : 0); g.translate(0, 30); } const y = p * 5, b = p * 7; g.save(); g.translate(0, -y);
    const arm = (x, X, Y, bx, by) => { L(g, `M${x} ${-54} Q${bx} ${by} ${X} ${Y}`, CO[1], 5); L(g, `M${X - 2} ${Y} h4`, '#fff6e6', 2.2); oval(g, X, Y + (Y < -50 ? -2 : 2), 2.6, 2.6, SK); };
    if (s && st !== 'walk') { if (hiss && bare) arm(-3, 9, -36.6, 2, -38); else arm(-3, -8, -36, -12, -46); }
    P(g, `M-7 ${-36 + y} C${-9 - b} -42 ${-9.6 - b} -52 -8 -56 C-4 -59 4 -59 8 -56 C${9.6 + b} -52 ${9 + b} -42 7 ${-36 + y}Z`, grad(g, -9, 0, 10, 0, ...CO), u ? [['M0 -58 V-36', '#5f1c12', 1.2]] : [[`M${c - 4.4} -59 L${c} -40 L${c + 4.4} -59Z`, '#fff6e6'], [`M${c} -40 V-34`, '#5f1c12', 1.2], [`M${c} -51.6 v0.1 M${c} -47.6 v0.1`, '#c8ae84', 1.6]]); L(g, `M-7.6 ${-36.6 + y} H7.6`, '#e8b84a', 2.6); if (!u) oval(g, c, -56, 2.6, 2.4, '#1f6b4e'), oval(g, c, -56, 1.3, 1.2, '#a9f3cf');
    L(g, 'M0 -55 V-62', SH, 5); box(g, -4, -60, 8, 3.6, 1.6, '#fff6e6');
    // what is carried on the round
    if (st === 'walk') { if (u) { for (const k of [-1, 1]) L(g, `M${k * 8} -54 Q${k * 14} -46 ${k * 8} -42`, CO[1], 5); } else { const X = s ? 12 : 0; (bare ? [] : [['#1f6b4e', 16, -40], ['#d9a856', 14, -44.4], ['#2f6699', 15, -48.6]]).forEach(([k, w, Y], i) => { box(g, X - w / 2 + sin(i * 2) * 1.4, Y - 4.4, w, 4.2, 1, k); box(g, X + w / 2 - 3 + sin(i * 2) * 1.4, Y - 3.6, 3.4, 2.6, 0.4, '#fff3d6'); }); if (s) arm(1, 10, -39, 3, -40); else { arm(-8, -5, -40, -15, -44); if (!o.smug) arm(8, 5, -40, 15, -44); } } }
    // head: back for the breath, forward for the shush
    g.save(); g.translate(0, -60); g.rotate(bare ? 0 : gasp ? -0.2 * p * (s ? 1.4 : 0) : hiss && s ? 0.1 : 0); g.translate(0, 60 - (gasp && !s ? p * 2 : 0)); const wob = a * 0.7; oval(g, (s ? -4 : 0) + wob, -81.6, 6.4, 5.8, HR); L(g, `M${(s ? -8 : -4) + wob} -83 q4 -3 8 0 M${(s ? -7 : -3) + wob} -80 q3 -2 6 0`, HL, 1.2); L(g, `M${(s ? -13 : -9.6) + wob} -78 L${(s ? 5 : 9.6) + wob} -86`, '#ffc93c', 2.2); oval(g, (s ? 5 : 9.6) + wob, -86, 1.6, 1.5, '#f58aa0');
    face(g, { u }, { y: 68, w: 8, h: 10.4, skin: SK, shade: SH, hair: HR }); if (!u) {
      P(g, s ? 'M-8.4 -62 C-12 -76 0 -82 9 -75 C5 -74 0 -73 -3 -69 L-5 -62Z' : 'M-8.6 -64 C-12 -80 12 -80 8.6 -64 C7.6 -71 4 -74 0 -75 C-4 -74 -7.6 -71 -8.6 -64Z', HR, [[s ? 'M-7 -70 C-4 -76 1 -78 6 -76' : 'M-7 -70 C-6 -76 -3 -77 0 -77.6 C3 -77 6 -76 7 -70', HL, 1.2]]);
      L(g, s ? 'M-3 -67 Q-9 -58 -4 -53' : 'M-9 -67 Q-13 -58 -6 -53 M9 -67 Q13 -58 6 -53', '#ffd666', 1.2); specs(g, c, bare && hiss && u0 < 0.6 ? -65.6 : -67.4, s ? 3.1 : 3.8, 2.8, { rim: '#c8861c', shut: gasp && u0 > 0.2 || push || !!o.smug, wide: gasp && u0 <= 0.2, dx: s ? 0.8 : 0 }); if (hiss && u0 < 0.6) L(g, `M${c - 7.4} -73 L${c - 1.4} -70.4 M${c + 7.4} -73 L${c + 1.4} -70.4`, '#5f5a6a', 1.8); else L(g, `M${c - 6.6} ${-72 - p * 2} Q${c - 4} ${-74 - p * 2} ${c - 1.6} ${-72 - p} M${c + 6.6} ${-72 - p * 2} Q${c + 4} ${-74 - p * 2} ${c + 1.6} ${-72 - p}`, '#5f5a6a', 1.5); oval(g, c + (s ? 3.4 : 0), -63.8, 1.7, 1.8, '#e2997c');
      if (gasp) { for (const k of s ? [1] : [-1, 1]) oval(g, c + k * (s ? 1 : 5), -61.4, 2 + p * 2.4, 1.8 + p * 1.8, '#ef9a86'); oval(g, c + (s ? 3 : 0), -60, 1.4 + p, 1.6 + p * 1.2, '#5a0f1c'); } else if (hiss && u0 < 0.6) { P(g, `M${c - 3} -60 Q${c} -62.6 ${c + 3} -60 Q${c} -57 ${c - 3} -60Z`, '#c8213f'); } else P(g, `M${c - 2.4} -60.4 Q${c} -62 ${c + 2.4} -60.4 Q${c} -59 ${c - 2.4} -60.4Z`, '#c8213f');
    }
    g.restore();
    if (gasp && s && bare) arm(1, 9, -37, 3 + b * 0.4, -39); if (gasp && !s) { if (bare && u0 <= 0.2) arm(-8, -5, -40, -15, -44); else if (bare) arm(-8, -14, -34, -18 - b * 0.6, -47); else arm(-8, -12 - b, -38, -17 - b, -48); arm(8, 12 + b, -38, 17 + b, -48); } if (done) { if (s) arm(1, 10, -39, 3, -40); else { arm(-8, -5, -40, -15, -44); arm(8, 5, -40, 15, -44); } } else if (push) { if (!s) { if (bare) arm(-8, -14, -34, -18, -47); else arm(-8, -11, -37, -16, -46); } L(g, s ? 'M2 -53 Q18 -52 9.6 -61' : 'M8 -53 Q21 -51 4 -61', CO[1], 5); finger(g, c + (s ? 5 : 0), -62.6, SK, 6); } else if (hiss) { const X = c + (s ? 6 : 0); if (!s) { if (bare) arm(-8, -14, -34, -18, -47); else arm(-8, -11, -37, -16, -46); } L(g, s ? 'M2 -53 Q17 -48 12 -57' : 'M8 -53 Q21 -47 3 -57', CO[1], 5); finger(g, X, -58, SK, 8); }
    if (gasp && !bare) for (const k of s ? [1] : [-1, 1]) for (const i of [-1, 0, 1]) { const r = 22 - p * 9 + abs(i) * 2, X = c + k * r; L(g, `M${X + k * 6} ${-60 + i * 9} Q${X + k * 3} ${-61 + i * 6} ${X} ${-60 + i * 4}`, '#fff6e6cc', 1.6); }
    if (hiss && !bare) for (const k of s ? [1] : [-1, 1]) for (const i of [-1, 0, 1]) { const r = 13 + u0 * 6; L(g, `M${c + k * r} ${-59 + i * 5} L${c + k * (r + 7)} ${-59 + i * 9}`, '#fff6e6', 2); }
    g.restore(); g.restore();
  }
  // The shush itself: soft rings running out over the floor to r. u: 0 to 1.
  function hush(g, r, u, still) { g.save(); for (const k of still ? [1] : [0, 0.16, 0.32]) { const v = still ? 0.9 : min(1, max(0, (u - k * 0.6) * 1.5)); if (v <= 0 || v >= 1) continue; g.globalAlpha = still ? 0.5 * (1 - u) : (1 - v) * 0.75; g.strokeStyle = '#fff6e6'; g.lineWidth = 5 - v * 3; g.beginPath(); g.ellipse(0, 0, r * v, r * v, 0, 0, PI * 2); g.stroke(); } g.restore(); }
  // What lies on the floor round her: how far it will reach while she breathes in, then the rings. Draw it before the furniture.
  function reach(g, o, r = 150, still) { if (o.mode !== 'breath' && o.mode !== 'shh') return; g.save(); g.translate(o.x, o.y + 6); if (o.mode === 'shh') hush(g, r, o.u || 0, still); else { const u = min(1, o.u || 0); g.globalAlpha = 0.1 + u * 0.12; oval(g, 0, 0, r, r, '#fff6e6'); g.globalAlpha = 0.45 + u * 0.4; g.strokeStyle = '#fff6e6'; g.lineWidth = 2.4; g.setLineDash([9, 8]); g.beginPath(); g.ellipse(0, 0, r, r, 0, 0, PI * 2); g.stroke(); } g.restore(); }

  // ---- the treasures
  const SHINE = (g, x0, y0, x1, y1) => grad(g, x0, y0, x1, y1, '#fff3bd', '#ffd23f', '#d18f12', '#8f5c10');
  const LOOT = {
    quill(g) {
      g.save(); g.translate(-3, 6); P(g, 'M-3 -5 C-6 -20 0 -33 16 -39 C22 -27 17 -12 4 -4Z', SHINE(g, -4, -36, 16, -4), [['M0 -2 C4 -16 9 -27 15 -37', '#a86a10', 1.8], ['M4 -14 L-4 -18 M7 -21 L-1 -26 M10 -28 L4 -33 M5 -14 L15 -15 M8.4 -21 L18 -23 M11.6 -28 L19 -31', '#b8791c', 1.2], ['M-2 -18 C0 -26 5 -31 12 -35', '#fffbe0', 2]]); L(g, 'M4 -12 L-2 2', '#a86a10', 3); L(g, 'M4 -12 L-2 2', '#ffe28a', 1.4); g.restore();
      P(g, 'M-13 -3 H5 L8 9 C2 12 -10 12 -16 9Z', SHINE(g, -14, -3, 8, 11), [['M-17 6 C-10 9 2 9 9 6', '#a3233a', 3]]); box(g, -11, -6.4, 14, 4.6, 1.8, '#fbe7b2'); oval(g, -4, -5, 5, 1.6, '#1b2440');
    },
    mouse(g) {
      L(g, 'M-14 4 C-24 6 -26 -6 -19 -9 C-15 -11 -13 -6 -17 -5', '#a86a10', 4); L(g, 'M-14 4 C-24 6 -26 -6 -19 -9 C-15 -11 -13 -6 -17 -5', '#ffd95e', 2); P(g, 'M-16 9 C-19 -8 -6 -15 4 -11 C13 -9 20 1 21 5 C20 9 17 9.6 12 9.6 H-12 C-14 9.6 -15.6 10 -16 9Z', SHINE(g, -10, -14, 12, 10), [['M-12 0 C-11 -7 -5 -11 1 -10', '#fffbe0', 2.6], ['M-16 8.6 H18', '#9c6410', 2.4]]);
      for (const [x, y, r] of [[8, -11, 5.4], [-1, -12, 6.6]]) { oval(g, x, y, r, r, '#b8791c'); oval(g, x, y - 0.4, r - 1.2, r - 1.2, '#ffe28a'); oval(g, x + 0.4, y + 0.4, r - 3, r - 2.8, '#ff9d8c'); } oval(g, 12, -1, 1.8, 2.1, INK); oval(g, 12.6, -1.8, 0.7, 0.7, '#fff'); oval(g, 21, 4, 2.5, 2.3, '#e8485c'); L(g, 'M17 4 L25 -1 M17 5.4 L26 6.6', '#fff3cf', 1); P(g, 'M-6 -9 L-10 -18 L-3 -16 L2 -20 L2 -11Z', '#d92f45', [], 0);
    },
    globe(g) {
      P(g, 'M-12 13 C-10 9 -4 8 -2.4 5 H2.4 C4 8 10 9 12 13Z', SHINE(g, -10, 4, 10, 13)); L(g, 'M6 -28 A17 17 0 1 1 -10 5', '#a86a10', 5); L(g, 'M6 -28 A17 17 0 1 1 -10 5', '#ffe28a', 2.4); oval(g, 0, -11, 13.6, 13.6, '#a86a10'); oval(g, 0, -11, 12.6, 12.6, SHINE(g, -10, -22, 9, 1)); g.save(); g.beginPath(); g.arc(0, -11, 12.6, 0, 7); g.clip(); P(g, 'M-12 -18 C-7 -23 0 -21 -1 -17 C-4 -15 -3 -12 -7 -11 C-9 -8 -11 -10 -12 -13Z M3 -19 C7 -22 12 -18 11 -13 C7 -11 8 -7 5 -5 C1 -8 5 -13 3 -19Z M-6 -4 C-2 -6 1 -2 -1 1 C-5 2 -7 -1 -6 -4Z', '#1f7f7a'); L(g, 'M-14 -9 Q0 -4 14 -9 M-2 -25 Q-8 -11 -1 3', '#a86a1099', 1); oval(g, -5.4, -18, 3.4, 2.2, '#fffbe0cc'); g.restore(); oval(g, 6.4, -28.4, 2.4, 2.4, '#fff0b0'); oval(g, -9.6, 5.4, 2.2, 2.2, '#fff0b0');
    },
    dictionary(g) {
      P(g, 'M-20 8 L-20 -13 C-20 -17 -17 -18 -14 -18 H17 L21 -13 V13 H-15 C-18 13 -20 11 -20 8Z', '#8f5c10'); P(g, 'M-17 6 H20 V12 H-14 C-17 12 -18 8 -17 6Z', '#fff3d6', [['M-16 8.2 H20 M-16 10.4 H20', '#c9a86a', 0.9]]); P(g, 'M-20 5 V-14 C-20 -17 -18 -18.6 -15 -18.6 H16.6 V6 H-15 C-18 6 -19.6 7 -20 9Z', SHINE(g, -18, -18, 16, 8), [['M-14.6 -18 V6', '#a86a10', 2], ['M-11 -15 H13.4 V2.6 H-11Z', '#a86a10', 1.3]]);
      L(g, 'M-7.4 -1.4 L-3.6 -12 L0.2 -1.4 M-6 -5 H-1.2 M3.6 -12 H10.4 L3.6 -1.4 H10.6', '#7a1527', 2.3); for (const [x, y] of [[14, -16.4], [14, 3.8]]) P(g, `M${x - 5} ${y - 2.6} H${x + 3} V${y + 2.6} H${x - 1}Z`, '#fff0b0'); box(g, 15, -9, 7, 6.6, 1.6, '#fbe7b2'); oval(g, 18.6, -5.8, 1.4, 1.6, INK); P(g, 'M-6 6 H-1 V19 L-3.5 16.6 L-6 19Z', '#d92f45');
    },
    lastpage(g) { // the answer is there, if it weren't for the ink
      box(g, -20, -35, 40, 48, 3, '#8f5c10'); box(g, -19, -34, 38, 46, 2.4, SHINE(g, -18, -34, 18, 12)); g.lineWidth = 1.2; g.strokeStyle = '#a86a10'; g.strokeRect(-15.4, -30.4, 30.8, 38.8); for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { oval(g, x * 18, -11 + y * 22, 4.2, 4.2, '#a86a10'); oval(g, x * 18, -11 + y * 22, 3.2, 3.2, '#fff0b0'); oval(g, x * 18, -11 + y * 22, 1.4, 1.4, '#d92f45'); } P(g, 'M-7 -34 C-6 -41 6 -41 7 -34Z', '#ffd23f', [['M-4 -36 Q0 -39.6 4 -36', '#fffbe0', 1.4]]);
      box(g, -13, -28, 26, 34, 0.6, '#fff6df'); L(g, 'M-10 -24.6 h6 M8 -24.6 h2 M-10 -21 h4 M-10 -0.6 q2 -2 4 0 t4 0 M3 -0.4 h5', '#8a7a62', 1.3); L(g, 'M-5 -17 C-5 -25.6 6.4 -25.6 6.4 -17.6 C6.4 -12.6 0.6 -13 0.6 -7.6', '#a3233a', 4.6); oval(g, 0.6, -2.6, 2.7, 2.6, '#a3233a'); P(g, 'M5 2 C5 -2 10 -3 11 0 C14 1 12 5 9 4 C7 6 4 5 5 2Z', '#1b2440');
    }
  };

  // ---- plug in: the people
  root.Cast.guards.library = keeper;
  { const { guard, dog, owner, folk } = S, F = root.Folk, was = { dog: F.dog, owner: F.owner, folk: F.folk }; for (const id in MINE) F.owners[id] = q => g => MINE[id](g, { hush: false, idea: false, still: false, ...q });
    F.dog = (g, loc, o) => loc === 'library' ? sausage(g, o) : was.dog(g, loc, o); F.owner = (g, id, o) => MINE[id] ? rig(g, o, id === 'cat', MINE[id]) : was.owner(g, id, o); F.folk = (g, id, k, o) => id === 'librarian' ? librarian(g, o) : was.folk(g, id, k, o);
    S.guard = (g, loc, o) => loc === 'library' ? keeper(g, o) : guard(g, loc, o); S.dog = (g, loc, o) => loc === 'library' ? sausage(g, o) : dog(g, loc, o); S.owner = (g, id, o) => MINE[id] ? F.owner(g, id, o) : owner(g, id, o); S.folk = (g, id, k, o) => id === 'librarian' ? librarian(g, o) : folk(g, id, k, o);
    // After the new look is on: pass a shush through, and keep the librarian to a few drawings so each is painted once.
    const dress = D.dress; D.dress = (Sp, Sc) => {
      dress(Sp, Sc); const { guard, dog, owner, folk } = Sp, quiet = o => o.key && o.key.shush && o.key.dizzy > 0 ? { ...o, shush: true, m: 0, chase: false } : o;
      Sp.guard = (g, loc, o) => guard(g, loc, loc === 'library' ? quiet(o) : o); Sp.dog = (g, loc, o) => dog(g, loc, loc === 'library' ? quiet(o) : o);
      Sp.owner = (g, id, o) => { if (!MINE[id]) return owner(g, id, o); const q = quiet(o); owner(g, id, q === o && o.key && o.key.whim === 'write' && o.key.pause > 0 && o.key.idea > 3.5 ? { ...o, idea: true } : q); };
      Sp.folk = (g, id, k, o) => folk(g, id, k, id !== 'librarian' ? o : o.state && o.state !== 'walk' ? { ...o, m: 0, t: 0, u: round((o.u || 0) * 6) / 6 } : { ...o, state: 'walk', u: 0 });
    }; }
  // The loot.
  { const X = root.Lift, was = X.loot; X.loot = (g, k) => LOOT[k] ? (LOOT[k](g), true) : was(g, k); Object.assign(X.TALL, { quill: 40, mouse: 26, globe: 36, dictionary: 26, lastpage: 46 }); } // the glass cabinet: home.js puts every building's loot in, in the order of the street

  // ---- colours the rest of the game asks for
  const PL = root.Scenery.PLACES, HERE = PL.library = PL.library || {}; HERE.room = ['#3d6b52', '#152c22', '#6b4526', '#2c190e'];
  // Under everything on the floor: how far the Head Librarian can be heard.
  { const was = HERE.under; HERE.under = (g, run, t, still, who) => { if (was) was(g, run, t, still, who); const o = run.floor.folk; if (o && o.id === 'librarian') reach(g, o, 150, still); }; }

  // ---- the front of the building
  const St = root.Street || {}, SHAPE = { books: 'M-8 0 V-3.4 H8 V0Z M-6.6 -3.8 V-7 H7 V-3.8Z M-8 -7.4 V-10.4 H5.4 V-7.4Z M-3 -10.8 L-1 -16 L4.6 -13.8 L2.8 -10.8Z', cat: 'M-6 0 C-9 -5 -5 -9 -3 -10 L-4.6 -16 L-1.6 -13.6 H1.6 L4.6 -16 L3.6 -10 C6 -8 7 -4 6 0Z M6 0 C10 0 11 -5 9 -8 C13 -5 12 1 6 0Z' };
  const lens = (g, x, y, r) => { oval(g, x, y, r + 1.5, r + 1.5, INK); oval(g, x, y, r + 0.6, r + 0.6, '#ffd666'); oval(g, x, y, r - 0.4, r - 0.4, '#eafff4'); oval(g, x + 0.8, y + 0.4, r * 0.34, r * 0.42, INK); L(g, `M${x - r * 0.5} ${y - r * 0.2} L${x - r * 0.05} ${y - r * 0.62}`, '#fff', 1); };
  // A stone lion lying on its block, reading glasses on. Faces right.
  function lion(g, x, y, k, flip) {
    g.save(); g.translate(x, y); g.scale(flip ? -k : k, k); const A = '#f1e6cc', B = '#c9b48a', C = '#8f7a54';
    part(g, 'M-25 0 V-9 H25 V0Z', grad(g, 0, -9, 0, 0, A, C), [['M-22 -4.4 H22', '#6f5c3c', 1.2]], 1.6, INK); part(g, 'M-22 -22 C-30 -22 -31 -12 -26 -10 L-22 -13Z', B, [], 1.4, INK); part(g, 'M-22 -9 C-26 -20 -20 -27 -8 -27 C4 -28 12 -24 13 -9Z', grad(g, -16, -28, 6, -8, A, B, C), [['M-13 -10 C-18 -16 -12 -22 -6 -18', C, 1.6]], 1.6, INK); part(g, 'M4 -14 H23 C26 -14 26 -9 23 -9 H4Z', A, [['M20 -13 v3 M23 -13 v3', C, 1]], 1.5, INK);
    part(g, 'M-6 -26 L-11 -33 L-6 -36 L-9 -43 L-2 -43 L-1 -50 L6 -47 L11 -52 L15 -46 L22 -47 L22 -40 L28 -36 L23 -31 L26 -24 L18 -23 L13 -17 L7 -21 L-1 -18 L-1 -24Z', grad(g, 0, -50, 16, -18, '#e2cd9c', '#a88f5e'), [['M-4 -34 L2 -34 M0 -43 L4 -39 M11 -48 L11 -43 M20 -44 L17 -40 M1 -23 L4 -27', C, 1.5]], 1.6, INK); part(g, 'M2 -36 C2 -43 20 -43 20 -36 C21 -30 17 -24 11 -24 C5 -24 1 -30 2 -36Z', grad(g, 2, -42, 18, -24, '#fff6e0', A, B), [], 1.2, INK); part(g, 'M8 -31 H15 L11.6 -27.6Z', '#6f5c3c', [], 0); L(g, 'M11.6 -28 v1.6 M8.4 -26.6 q1.6 1 3.2 0 q1.6 1 3.2 0', '#6f5c3c', 1.1); for (const q of [6.4, 16.4]) lens(g, q, -35, 3.5); L(g, 'M10 -36 q1.4 -1 2.8 0', '#ffd666', 1.6); g.restore();
  }
  const clock = (g, x, y, r) => { oval(g, x, y, r + 2.4, r + 2.4, INK); oval(g, x, y, r + 1, r + 1, gold(g, x - r, y - r, x + r, y + r)); oval(g, x, y, r * 0.8, r * 0.8, '#fff6df'); for (let i = 0; i < 12; i++) { const a = i * PI / 6; L(g, `M${x + cos(a) * r * 0.62} ${y + sin(a) * r * 0.62} L${x + cos(a) * r * 0.72} ${y + sin(a) * r * 0.72}`, INK, i % 3 ? 0.7 : 1.5); } L(g, `M${x} ${y} L${x - r * 0.34} ${y - r * 0.24} M${x} ${y} L${x + r * 0.2} ${y - r * 0.52}`, INK, 1.6); oval(g, x, y, 1.5, 1.5, '#a3233a'); };
  const FRONT = {
    look: { wall: ['#3f7259', '#2a5040', '#152c23'], trim: '#efdfba', shade: '#a98e5e', ledge: '#dcc79a', frame: '#1d140d', sign: 'GRAND LIBRARY' },
    shown: ['books', 'globe', 'cat', 'books'], spoils: { cloth: '#fff3d6', fold: '#c9a86a', sheets: ['#fff3d6', '#c8d8b8', '#f0c55e'] },
    // Copper dome, clock, an open book on the very top, and a cupola at each end.
    roof(g, w, R, l) {
      const X = w / 2, r = w * 0.27, base = R * 0.62, top = R * 0.195, dome = `M${X - r} ${base} C${X - r * 0.98} ${R * 0.33} ${X - r * 0.5} ${top} ${X} ${top} C${X + r * 0.5} ${top} ${X + r * 0.98} ${R * 0.33} ${X + r} ${base}Z`;
      for (const x of [0.085, 0.915]) { const Q = w * x, q = w * 0.062; part(g, `M${Q - q} ${R * 0.7} V${R * 0.47} H${Q + q} V${R * 0.7}Z`, grad(g, Q - q, 0, Q + q, 0, l.shade, l.trim, l.shade), [], 1.8, INK); part(g, `M${Q - q * 0.42} ${R * 0.7} V${R * 0.57} A${q * 0.42} ${q * 0.42} 0 0 1 ${Q + q * 0.42} ${R * 0.57} V${R * 0.7}Z`, '#f3b04c', [], 1.4, l.frame); part(g, `M${Q - q - 3} ${R * 0.48} C${Q - q} ${R * 0.3} ${Q + q} ${R * 0.3} ${Q + q + 3} ${R * 0.48}Z`, grad(g, Q - q, 0, Q + q, 0, '#2f7a62', '#7fcbab', '#256250'), [], 1.8, INK); L(g, `M${Q} ${R * 0.35} V${R * 0.25}`, '#e3b768', 2.2); oval(g, Q, R * 0.24, 2.8, 2.8, '#ffe28a'); }
      part(g, dome, grad(g, X - r, 0, X + r, 0, '#1f5a48', '#58a98a', '#8fd6b6', '#3b8a6e', '#184839'), [-0.72, -0.36, 0.36, 0.72].map(k => [`M${X + k * r * 0.24} ${top} C${X + k * r * 0.7} ${R * 0.24} ${X + k * r} ${R * 0.4} ${X + k * r * 1.02} ${base}`, '#123c30', 1.8]), 2, INK); part(g, `M${X - r - 5} ${base - 1} H${X + r + 5} V${R * 0.7} H${X - r - 5}Z`, grad(g, 0, base, 0, R * 0.7, l.trim, l.shade), [], 1.8, INK);
      glow(g, X, R * 0.45, R * 0.32, '255,214,140', 0.4); clock(g, X, R * 0.45, R * 0.14);
      const b = R / 118; g.save(); g.translate(X, top); g.scale(b, b); part(g, 'M-3 3 L-2 -4 H2 L3 3Z', '#e3b768', [], 1.2, INK); part(g, 'M0 -3 C-6 -9 -14 -8 -19 -5 V-16 C-14 -19 -6 -19 0 -13 C6 -19 14 -19 19 -16 V-5 C14 -8 6 -9 0 -3Z', grad(g, -18, 0, 18, 0, '#fff3bd', '#e8b84a', '#fff3bd', '#c8861c'), [['M0 -13 V-3', '#8d5f2a', 1.4], ['M-15 -13 Q-9 -15 -4 -11 M-15 -9.6 Q-9 -11.6 -4 -7.6 M15 -13 Q9 -15 4 -11 M15 -9.6 Q9 -11.6 4 -7.6', '#a87434', 1.1]], 1.5, INK); g.restore();
      part(g, `M${w * 0.015} ${R * 0.69} H${w * 0.985} L${w * 0.965} ${R * 0.76} V${R} H${w * 0.035} V${R * 0.76}Z`, grad(g, 0, R * 0.69, 0, R, '#fbf0d4', l.trim, l.shade), [], 2, INK); for (let i = 0; i < 34; i++) box(g, w * (0.035 + i * 0.0276), R * 0.735, w * 0.014, R * 0.03, 0, '#8f784c'); box(g, w * 0.13, R * 0.775, w * 0.74, R * 0.215, 3, INK); box(g, w * 0.13 + 1.4, R * 0.775 + 1.4, w * 0.74 - 2.8, R * 0.215 - 2.8, 2, '#e3b768'); box(g, w * 0.13 + 2.4, R * 0.775 + 2.4, w * 0.74 - 4.8, R * 0.215 - 4.8, 1.6, '#123c30');
      return [X, R * 0.886, w * 0.66, R * 0.17, '#ffe6a4', true];
    },
    // The windows get round tops, and tall columns stand between every other pair.
    face(g, w, R, n, h) {
      const x0 = w * 0.115, m = 8, gap = w * 0.77 / m, W = gap * 0.76; for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const x = x0 + k * gap + (gap - W) / 2 - 1.6, y = R + i * h + h * 0.17 - 1.6, v = W + 3.2, a = min(v / 2, h * 0.32), t = (i + 0.3) / n * 2, q = min(1, Math.floor(t)), A = [[63, 114, 89], [42, 80, 64], [21, 44, 35]]; g.fillStyle = `rgb(${A[q].map((c, j) => round(c + (A[q + 1][j] - c) * (t - q)))})`; g.beginPath(); g.moveTo(x - 0.6, y - 0.6); g.lineTo(x + v / 2, y - 0.6); g.ellipse(x + v / 2, y + a, v / 2, a, 0, -PI / 2, -PI, true); g.lineTo(x - 0.6, y + a); g.closePath(); g.moveTo(x + v + 0.6, y - 0.6); g.lineTo(x + v / 2, y - 0.6); g.ellipse(x + v / 2, y + a, v / 2, a, 0, -PI / 2, 0); g.lineTo(x + v + 0.6, y + a); g.closePath(); g.fill(); g.strokeStyle = '#e8d3a2'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x + v / 2, y + a, v / 2 + 0.4, a + 0.4, 0, PI, PI * 2); g.stroke(); }
      const y1 = R + n * h; for (const k of [0, 2, 4, 6, 8]) { const q = gap * 0.2, x = x0 + k * gap - q / 2; if (k === 4) continue; g.fillStyle = '#0a1a1440'; g.fillRect(x + q, R, 3, y1 - R); g.fillStyle = grad(g, x, 0, x + q, 0, '#a98e5e', '#fdf2d6', '#e2cd9c', '#8f784c'); g.fillRect(x, R, q, y1 - R); g.fillStyle = '#7a643a55'; g.fillRect(x + q * 0.36, R + 9, 0.9, y1 - R - 16); g.fillRect(x + q * 0.64, R + 9, 0.9, y1 - R - 16); for (const [y, e] of [[R, 6], [y1 - 8, 8]]) { g.fillStyle = grad(g, x, 0, x + q, 0, '#a98e5e', '#fff6df', '#a98e5e'); g.fillRect(x - 3, y, q + 6, e); g.fillStyle = '#1d140d66'; g.fillRect(x - 3, y + e, q + 6, 1.2); } }
    },
    porch(g, w, y, G, taken = []) { const k = min(1.5, (G - y) / 54, w / 230), X = w / 2; for (const m of [-1, 1]) if (!taken.includes(m)) /* a sign outside stands here instead */ lion(g, X + m * w * 0.29, G + 5, k, m > 0); },
    crown(g, w, R, mask) { mask(g, w / 2, R * 0.45, R * 0.28); }
  };
  if (St.tables) { const T = St.tables; T.LOOK.library = FRONT.look; Object.assign(T.SHADOWS, SHAPE); T.SHOWN.library = FRONT.shown; T.SPOILS.library = FRONT.spoils; T.ROOF.library = FRONT.roof; T.CROWN.library = (g, w, R) => FRONT.crown(g, w, R, St.kit.mask);
    T.LOOK.library.face = (g, { w, R, n, h }) => FRONT.face(g, w, R, n, h); T.DRESS.library = (g, { w, y, G, taken }) => FRONT.porch(g, w, y, G, taken); }

  // ---- the roof you leave from: a lion sees you off, and the dome stands behind it
  if (root.Scenery.skies) root.Scenery.skies.library = { sky: ['#0a2029', '#1b4d4a', '#77704e', '#f0b868'], far: ['#1c4d49', '#0f2f30'], wall: ['#3f7259', '#1a3529'], trim: '#efdfba', sign: 'GRAND LIBRARY', roof(g, y) {
    part(g, `M296 ${y - 5} V${y - 22} H396 V${y - 5}Z`, grad(g, 296, 0, 396, 0, '#a98e5e', '#efdfba', '#a98e5e'), [], 2.4, INK); part(g, `M302 ${y - 22} C303 ${y - 66} 326 ${y - 84} 346 ${y - 84} C366 ${y - 84} 389 ${y - 66} 390 ${y - 22}Z`, grad(g, 302, 0, 390, 0, '#1f5a48', '#8fd6b6', '#3b8a6e', '#184839'), [[`M336 ${y - 84} Q318 ${y - 58} 318 ${y - 22} M346 ${y - 84} V${y - 22} M356 ${y - 84} Q374 ${y - 58} 374 ${y - 22}`, '#123c30', 2]], 2.4, INK); g.save(); g.translate(346, y - 84); part(g, 'M0 -3 C-6 -9 -14 -8 -19 -5 V-16 C-14 -19 -6 -19 0 -13 C6 -19 14 -19 19 -16 V-5 C14 -8 6 -9 0 -3Z', '#f0c766', [['M0 -13 V-3', '#8d5f2a', 1.4]], 1.8, INK); g.restore(); lion(g, 46, y - 4, 1.25, false);
  } };

  // ---- the Head Librarian on her rounds, and how loudly she is about to shush
  if (root.Scenery.PLACES.library) root.Scenery.PLACES.library.folk = { librarian(g, add, run, o, t, still) {
    add(o.y, () => { g.save(); g.translate(o.x, o.y + 6); oval(g, 0, 0, 12, 5, '#00000045'); const draw = (g, more) => root.Sprites.folk(g, 'librarian', 0, { key: o, dir: o.dir, m: !o.mode || o.mode === 'walk' ? 1 : 0, t, state: o.mode || 'walk', ...more }), M = root.LibraryMoves; if (M) M.librarian(g, run, o, t, still, draw); else draw(g, { u: round((o.u || 0) * 5) / 5 }); g.restore(); });
  } };
  // ---- journal pictures
  (root.Portraits = root.Portraits || []).push(({ play, guard, folk, at, thief, DOWN }) => ({
    'guard-library': guard('library', {}, 206), 'dog-library': play('library', () => ({ guards: [at({ dog: true, see: 0 })] }), 180, 306, 1.08), librarian: folk('library', { id: 'librarian', mode: 'shh', u: 0.5, n: 1, dir: DOWN }, 180, 0.66),
    echo: play('library', {}, 180, 318, 0.62, thief(180, 296, { ring: 96, dir: 0, moving: 1 })), slide: play('library', () => ({ blocks: [{ x: 178, y: 282, w: 40, h: 18, look: 'slide', slide: { x0: 160, way: 1, open: 0.45, near: 1 } }] }), 186, 312, 1.05),
    stacks: play('library', () => ({ walls: [0, 1].map(k => ({ x: 128 + k * 124, y: 290, len: 96, th: 34, ang: 0, stack: { row: 0, k } })), stacks: { rows: [{ y: 290, warn: 0.6, k: 0, way: 1, x: [128, 252] }], len: 96, th: 34, x0: 44, x1: 316, gap: 80, fast: false } }), 190, 316, 0.62),
    worm: play('library', () => ({ boss: { id: 'worm', x: 180, y: 292, dir: DOWN, mode: 'chew', t: 0.6, u: 0, trail: [], full: true } }), 180, 312, 0.72),
    book: play('library', () => ({ stunt: { id: 'book', x: 180, y: 290, mode: 'turn', side: 1, u: 0.35, left: 3 } }), 180, 316, 0.86),
  }));

  root.LibraryFolk = { hush, reach, keeper, sausage, librarian, owners: MINE, loot: LOOT, FRONT, lion };
})(globalThis);
