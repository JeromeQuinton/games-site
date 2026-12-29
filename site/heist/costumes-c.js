// Outfits for Flourish. The cape and the suit go; the curl of hair, the red mask and the moustache stay, or come back in another shape.
((root) => {
  const { part, stroke: L, grad, oval, eye } = root.Deco, P = (g, d, c, marks) => part(g, d, c, marks, 0), { sin, abs, max } = Math, INK = '#1c1019', LIME = '#b6f36a';
  const drop = (...c) => Object.fromEntries(c.map(k => [k, 'none'])), side = (q, a, b, c = b) => q.s ? a : q.u ? c : b;
  const CAPE = drop('#262063', '#4a43a6', LIME, '#7cc23e', '#5a9a28', '#ffd666', '#1b1650'), LEGS = drop('#cfc4ae', '#f3ead8', '#322a78', '#e3a72e', '#a89c84'), COAT = drop('#fffaf0', '#d9ceb8'), HAIR = drop('#7d47a0', '#2b1838', '#a873cc'), MASK = drop('#d92f45', '#ffc93c');
  // The two feet, stepping exactly as in cast.js: [side, x, y].
  const feet = (q, gap, stride = 9) => [[-1, q.a], [1, -q.a]].map(([k, l]) => [k, q.s ? l * stride : k * gap, -max(0, q.s ? -l * 0.6 : l) * 4]);
  // The hand that isn't holding the sack: where the wand was, or nothing.
  const free = q => q.s ? q.hold ? null : [2 - q.a * 7, -24] : q.u ? [-13, -22.6 - q.a * 3] : [13, -22.6 + q.a * 3];
  const held = (g, q, turn, draw) => { const h = free(q); if (!h) return; g.save(); g.translate(h[0], h[1]); if (q.u) g.scale(-1, 1); g.rotate(turn); draw(); g.restore(); };
  // A slow swell at rest and a quick one on the run, both joining up. n whole, w: out of step by this much.
  const beat = (q, n, w) => q.m ? sin(q.ph * n + w) : sin(q.t * 2 * n + w);
  const star = (x, y, r, k = 0.28) => `M${x} ${y - r} L${x + r * k} ${y - r * k} L${x + r} ${y} L${x + r * k} ${y + r * k} L${x} ${y + r} L${x - r * k} ${y + r * k} L${x - r} ${y} L${x - r * k} ${y - r * k}Z`;
  // The famous curl again, any size: x, y is the middle of its root.
  const curl = (g, q, x, y, z, streak = LIME) => { const k = q.f * 0.35; g.save(); g.translate(x, y); g.scale(z, z); g.translate(0, 57); P(g, `M-10 -57 C-16 -64 -14 -76 ${-4 + k} -79 C${6 + k} -82 ${20 + k} -79 ${19 + k} -69 C${18 + k} -61.6 ${9 + k} -62.6 ${10 + k} -67.6 C${10.6 + k} -70.4 ${14 + k} -70.4 ${14 + k} -68 C${15 + k} -73.4 ${7 + k} -73 ${6 + k} -67 C5.6 -63 8 -59 10 -57 C4 -55 -4 -55 -10 -57Z`, grad(g, -12, -82, 12, -50, '#8d52b4', '#3a2050'), [[`M-6.4 -58 C-9 -67 -5 -73 ${6 + k} -74.6`, streak, 3]]); g.restore(); };
  // Mask, eyes and moustache as in cast.js, for when the paint under them had to go.
  const face = (g, q) => { const { s, c } = q; P(g, s ? 'M-8 -53.4 L11 -55.4 C12.4 -49 9 -46.6 6 -47 C1 -47.6 -4 -47.6 -8 -50Z' : 'M-11 -54.4 C-4 -56 4 -56 11 -54.4 C10.4 -47.6 7 -46 4 -46.6 C1.6 -47.2 1 -48.8 0 -48.8 C-1 -48.8 -1.6 -47.2 -4 -46.6 C-7 -46 -10.4 -47.6 -11 -54.4Z', '#d92f45'); if (q.mood) return root.Peep.face(g, q, 'flourish'); for (const x of s ? [c - 2.8, c + 2.6] : [-4.5, 4.5]) eye(g, x, -50.8, 2.9, s ? 0.8 : q.m ? 0 : sin(q.t * 2) * 0.7, 0.2); L(g, `M${c - 4} -44 Q${c + 1} -40.6 ${c + 5} -45.4`, INK, 2.8); L(g, `M${c - 2.4} -43.4 Q${c + 1} -41.6 ${c + 3.6} -44.4`, '#fffdf6', 1.2); };

  // ---- The Rabbit. One ear stands up; the other has been styled.
  const FUR = '#ffffff', SHADE = '#c6cfe6', PINK = '#ff9cba';
  const scut = (g, x, y, r) => { const n = 7; let d = `M${x + r} ${y}`; for (let i = 1; i <= n; i++) { const t = i / n * Math.PI * 2; d += ` A${r * 0.5} ${r * 0.5} 0 0 1 ${(x + Math.cos(t) * r).toFixed(1)} ${(y + sin(t) * r).toFixed(1)}`; } P(g, d + 'Z', FUR, [[`M${x - r * 0.5} ${y + r * 0.5} Q${x + r * 0.1} ${y + r * 0.9} ${x + r * 0.7} ${y + r * 0.3}`, SHADE, 1.6]]); };
  const rabbit = {
    who: 'flourish', dye: { ...CAPE, ...LEGS, ...COAT, ...HAIR, ...MASK, '#efe5d0': '#eef1fb', '#fffdf6': '#ffffff', '#a96f48': 'none' },
    under(g, q) {
      if (q.s) scut(g, -11.5, -18, 6); if (!q.u) oval(g, q.s ? 0 : 0, -53, q.s ? 9 : 11.6, 11, '#8f9bbd');
      for (const [k, x, y] of feet(q, 6)) { L(g, `M${k * 3} -17 L${x} ${-5 + y}`, k < 0 ? SHADE : '#eef1fb', 7.6); P(g, q.s ? `M${x - 5} ${0.8 + y} C${x - 7} ${-7 + y} ${x + 3} ${-8 + y} ${x + 10} ${-4.4 + y} C${x + 13} ${-2.4 + y} ${x + 12} ${0.8 + y} ${x + 9} ${0.8 + y}Z` : `M${x - 5.4} ${0.8 + y} C${x - 7} ${-8 + y} ${x + 7} ${-8 + y} ${x + 5.4} ${0.8 + y}Z`, k < 0 && q.s ? '#dbe1f2' : FUR, q.u ? [] : [[q.s ? `M${x + 7} ${-3 + y} v2.4 M${x + 9.8} ${-2.6 + y} v2` : `M${x - 1.8} ${-2.6 + y} v2.4 M${x + 1.8} ${-2.6 + y} v2.4`, '#8f9bbd', 1.2]]); }
      P(g, side(q, 'M-6 -42 C-1 -45 6 -45 9 -40 C13 -30 12 -19 7 -12.6 L-6 -12.6 C-12 -18 -11 -34 -6 -42Z', 'M-9 -42 C-4 -45 4 -45 9 -42 C13.6 -32 13.4 -19 8.6 -12.6 L-8.6 -12.6 C-13.4 -19 -13.6 -32 -9 -42Z'), grad(g, -10, -40, 12, -14, FUR, '#eef1fb', SHADE), q.u ? [] : [[side(q, 'M14 -36 C4 -36 1 -28 3 -20 C4 -15 8 -14 14 -15Z', 'M0 -37 C-8 -37 -9 -26 -7.4 -20 C-6 -14 6 -14 7.4 -20 C9 -26 8 -37 0 -37Z'), '#ffc4d6']]);
    },
    over(g, q) {
      const { s, u, f, m } = q, w = f * 0.5;
      if (!u) face(g, q);
      if (u) curl(g, q, 0, -65, 0.5); g.save(); g.translate(s ? -3 : 0, -62); g.rotate((s ? -0.2 - m * 0.2 : 0) + f * 0.012); g.scale(1, 0.9);
      P(g, `M-10 2 C-17 -12 ${-19 + w} -31 ${-12 + w} -34 C${-5 + w} -33 -2 -15 -3 2Z`, FUR, u ? [['M-9 -2 C-13 -12 -14 -22 -12 -28', SHADE, 1.6]] : [[`M-8 0 C-13 -12 ${-14.6 + w} -26 ${-11.6 + w} -29.6 C${-8 + w} -27 -5 -12 -5 0Z`, PINK]]);
      P(g, `M3 2 C2 -14 ${4 + w} -32 ${14 + w} -34 C${24 + w} -35 ${29 + w} -25 ${25 + w} -19 C${21 + w} -14.6 ${14.6 + w} -18 ${17 + w} -22.6 C13 -20 12 -8 10 2Z`, FUR, [[`M6.4 0 C6 -13 ${8 + w} -27 ${15.4 + w} -28.6 C${20 + w} -29.4 ${23 + w} -26 ${21.6 + w} -22`, u ? SHADE : PINK, u ? 1.6 : 4]]); g.restore();
      P(g, side(q, 'M-2 -40 C-14 -41 -16 -60 -8 -66.4 C-1 -71 9 -71 12.4 -62.6 C13 -59.6 10 -59 8 -60 C3 -61.6 -1 -60 -3.4 -55.6 C-5.4 -50 -4 -45 1 -40Z', 'M-8 -40 C-17 -45 -17 -68 0 -69 C17 -68 17 -45 8 -40 C12.6 -47 13 -58 8 -59.6 C4 -61 -4 -61 -8 -59.6 C-13 -58 -12.6 -47 -8 -40Z', 'M-9 -40 C-17 -47 -16 -68 0 -69 C16 -68 17 -47 9 -40 C4 -37.6 -4 -37.6 -9 -40Z'), grad(g, -12, -68, 12, -42, FUR, '#eef1fb', SHADE));
      if (u) { L(g, 'M-9 -39.4 C-4 -37 4 -37 9 -39.4', '#4a43a6', 3.4); oval(g, 0, -18.4, 9, 9, '#aeb9d6'); scut(g, 0, -19, 7); } else { curl(g, q, s ? 4 : -1, -61, 0.54); P(g, star(s ? -2.6 : -8.6, -55, 5.6, 0.3), '#ffc93c');
        // bow tie
        const x = s ? 5 : 0; P(g, `M${x} -37.6 C${x - 4} -43 ${x - 11} -43.4 ${x - 11} -41 L${x - 11} -33.4 C${x - 11} -31.4 ${x - 4} -32.6 ${x} -37 C${x + 4} -32.6 ${x + (s ? 7 : 11)} -31.4 ${x + (s ? 7 : 11)} -33.4 L${x + (s ? 7 : 11)} -41 C${x + (s ? 7 : 11)} -43.4 ${x + 4} -43 ${x} -37.6Z`, '#4a43a6', [[`M${x - 8} -39.4 v0.1 M${x - 7} -35.2 v0.1 M${x + 5} -39.4 v0.1 M${x + 7.6} -35.6 v0.1`, LIME, 2.6]]); oval(g, x, -37.3, 2.6, 2.9, '#6f66d6'); }
      // the carrot, held just like the wand
      held(g, q, 0.42, () => { L(g, 'M0 5 L-4 11 M0 5 L0 12 M0 5 L4 10.4', '#5cc43a', 2.8); P(g, 'M-4 5.6 C-6 -2 -3.6 -12 0 -18 C3.6 -12 6 -2 4 5.6 C2 7.4 -2 7.4 -4 5.6Z', '#ff8420', [['M-5 -3 h4.4 M0.6 -8 h4 M-4 2.6 h3', '#c95208', 1.4]]); oval(g, 0, 0, 3.4, 3, FUR); });
    }
  };

  // ---- Genie. A pantomime one, out of the dressing-up box.
  const AQUA = '#5fe3da', GOLD = '#ffc93c';
  const smoke = (g, q) => { const w = beat(q, 1, 0) * 1.4, v = beat(q, 1, 2) * 1.6; P(g, `M11 -3 C${17 + w} -6 ${16 + w} -11 ${12 + v} -14 C${8 + v} -18 ${10 + w} -24 ${17 + w} -23 C${21 + w} -22 ${20 + w} -17 ${16.6 + w} -18.6 C${15 + w} -20 ${13 + v} -18 ${16 + v} -15 C${22 + v} -10 ${20 + w} -4 12 -1.6Z`, '#dccaff'); };
  const lamp = (g, q) => { g.save(); if (q.s) { g.translate(3.4, -1); g.scale(0.7, 0.7); } smoke(g, q); g.restore(); L(g, 'M-6 -1 C-12 -4 -11 4 -5 3', '#c98412', 2); P(g, 'M-7 -2 C-4 -4 4 -4 6 -2.4 C8 -2 9 -4 11.6 -4.4 L12.4 -2 C9 0 8 5 3 5.6 L4.6 8 L-4.6 8 L-3 5.6 C-7 4.6 -8 0.6 -7 -2Z', GOLD, [['M-5 0.6 C-2 2 2 2 5 0.4', '#fff3b8', 1.8]]); };
  const genie = {
    who: 'flourish', dye: { ...CAPE, ...LEGS, ...COAT, ...HAIR, ...MASK, [INK]: 'none', '#fffdf6': 'none', '#4a4358': 'none', '#efe5d0': '#fff4dc' },
    under(g, q) {
      const { s, u } = q;
      for (const [k, x, y] of feet(q, 6.4)) {
        const h = s ? 1 : k; P(g, `M${x - h * 5} ${0.8 + y} L${x - h * 4.4} ${-5 + y} C${x + h * 1} ${-5.6 + y} ${x + h * 4} ${-2.6 + y} ${x + h * 8} ${-3 + y} C${x + h * 12.4} ${-4 + y} ${x + h * 12} ${-9.4 + y} ${x + h * 8.6} ${-9 + y} C${x + h * 8} ${-13 + y} ${x + h * 16} ${-13.4 + y} ${x + h * 15.4} ${-6 + y} C${x + h * 15} ${-1 + y} ${x + h * 11} ${0.8 + y} ${x + h * 6} ${0.8 + y}Z`, k < 0 && s ? '#9c1f64' : '#e2358f');
        P(g, s ? `M-6.6 -27 L7 -27 C${x * 0.8 + 13} -21 ${x + 9.6} ${-8 + y} ${x + 3.4} ${-4.6 + y} L${x - 3.4} ${-4.6 + y} C${x - 9.6} ${-8 + y} ${x * 0.8 - 12} -20 -6.6 -27Z` : `M${-k * 0.6} -27 L${k * 8} -27 C${k * 17} -21 ${x + k * 9} ${-7 + y} ${x + k * 3.4} ${-4.6 + y} L${x - k * 3.6} ${-4.6 + y} C${x - k * 6.4} ${-8 + y} ${-k * 0.6} -13 ${-k * 0.6} -20Z`, k < 0 && s ? '#27a5a6' : grad(g, 0, -27, 0, -4, '#86f4e8', '#35bdb9'), [[s ? `M1 -26 C${x * 0.6 + 4} -18 ${x + 3} -10 ${x + 1} -5 M-4 -25 C${x * 0.6 - 6} -18 ${x - 4} -10 ${x - 1.6} -5` : `M${k * 4} -26 C${k * 8} -18 ${k * 8} -10 ${x + k * 1} -5 M${k * 7} -26 C${k * 13} -18 ${k * 12} -10 ${x + k * 2.4} -5`, '#1c8f92', 1.4], [`M${x - 5} ${-5 + y} h10`, GOLD, 2.6]]);
      }
      P(g, side(q, 'M-6 -42 C-1 -45 6 -45 8.6 -41 C10 -34 9 -30 8 -25 L-7 -25 C-8 -31 -8 -36 -6 -42Z', 'M-9 -42 C-4 -45 4 -45 9 -42 C10.4 -36 9 -30 8.6 -25 L-8.6 -25 C-9 -30 -10.4 -36 -9 -42Z'), u ? '#c2257e' : '#fff4dc', u ? [['M-10 -28.4 H10 M0 -44 V-28', GOLD, 1.8]] : [[side(q, 'M-9 -46 L4 -46 C1 -40 1 -33 4 -24 L-9 -24Z', 'M-12 -46 L-4 -46 C-3 -38 -3.6 -32 -6 -24 L-12 -24Z M12 -46 L4 -46 C3 -38 3.6 -32 6 -24 L12 -24Z'), '#d92f8a'], [side(q, 'M4 -46 C1 -40 1 -33 4 -24', 'M-4 -46 C-3 -38 -3.6 -32 -6 -24 M4 -46 C3 -38 3.6 -32 6 -24'), GOLD, 2]]);
      P(g, side(q, 'M-7.6 -28 C-2 -26 4 -26 9 -28 L8.6 -22.6 C3 -20.8 -2 -20.8 -7.6 -22.6Z', 'M-9.6 -28 C-4 -26 4 -26 9.6 -28 L9.6 -22.6 C4 -20.8 -4 -20.8 -9.6 -22.6Z'), '#ff8a2a');
    },
    over(g, q) {
      const { s, u, f } = q; if (!u) face(g, q);
      curl(g, q, s ? -2.6 : -0.6, -73, 0.78);
      P(g, side(q, 'M-9.6 -50 C-19 -58 -14 -73 -2 -76 C10 -77 17 -67 13 -56.4 C7 -60 -2 -59 -5 -52Z', 'M-12 -54 C-20 -62 -13 -76 0 -76.4 C13 -76 20 -62 12 -54 C6 -58.4 -6 -58.4 -12 -54Z', 'M-10 -47 C-20 -58 -14 -76 0 -76.4 C14 -76 20 -58 10 -47 C5 -44 -5 -44 -10 -47Z'), grad(g, -14, -76, 14, -52, '#fffaf0', '#ffe9b0', '#eab85a'), [[side(q, 'M-14 -60 C-8 -68 4 -70 14 -61 M-10 -70 C-3 -74 8 -73 14 -66 M-12 -54 C-7 -62 2 -64 10 -60', 'M-16 -60 C-8 -72 4 -70 8 -56 M16 -60 C10 -70 2 -74 -8 -74 M-13 -69 C-6 -74 4 -72 13 -62', 'M-16 -62 C-6 -70 6 -66 14 -52 M16 -64 C8 -70 -4 -76 -10 -72 M-15 -53 C-8 -60 2 -58 9 -46'), '#c98a2c', 1.5]]);
      if (!u) { const x = s ? 9.4 : 0, z = 1 + 0.12 * beat(q, 1, 0); oval(g, x, -63.4, s ? 4.2 : 5, 5.6, GOLD); oval(g, x, -63.4, s ? 2.7 : 3.4, 4, '#e8325f'); P(g, star(x - 1, -65, 3 * z, 0.24), '#fff'); }
      for (const x of s ? [-3.4] : [-11, 11]) oval(g, x, -44.6, 1.9, 1.9, GOLD);
      if (s) oval(g, q.hold ? 5 : 2 - q.a * 7, q.hold ? -33 : -24, 3, 3, '#ffffff'); else for (const k of [-1, 1]) { const h = q.hold && (q.d ? k < 0 : k > 0); oval(g, k * (h ? 7.4 : 13), h ? -37 : -22.6 + k * q.a * 3, 3, 3, '#ffffff'); }
      // the lamp: in the hand, or on the sash when that hand is busy with the sack
      if (s && q.hold) { g.save(); g.translate(10, -22); g.scale(0.86, 0.86); lamp(g, q); g.restore(); } else held(g, q, -0.06 + f * 0.01, () => lamp(g, q));
    }
  };

  // ---- Mirror Ball. The suit was made to be seen from the last row. So was the burglary.
  const HOT = '#ff3f9a';
  const five = (x, y, r) => 'M' + Array.from({ length: 10 }, (_, i) => { const t = i * Math.PI / 5 - Math.PI / 2, k = i % 2 ? r * 0.56 : r; return `${(x + Math.cos(t) * k).toFixed(2)} ${(y + sin(t) * k).toFixed(2)}`; }).join(' L') + 'Z';
  const disco = {
    who: 'flourish', dye: { ...CAPE, ...LEGS, '#ffc93c': 'none', '#fffaf0': '#f6faff', '#d9ceb8': '#8294bd', '#efe5d0': '#b9c7e0', '#d92f45': HOT },
    under(g, q) {
      const { s } = q;
      for (const [k, x, y] of feet(q, 7)) {
        const h = s ? 1 : k, far = k < 0 && s; P(g, `M${x - h * 5} ${0.8 + y} L${x - h * 5} ${-5 + y} L${x + h * 4} ${-5 + y} C${x + h * 9} ${-4 + y} ${x + h * 11} ${-2 + y} ${x + h * 10} ${0.8 + y}Z`, far ? '#c22a72' : HOT, [[`M${x - 12} ${0.2 + y} h24`, '#ffd9ea', 1.8]]);
        const t = s ? x * 0.45 : k * 4.6, w = 4.6; P(g, `M${s ? -6.4 : k * 4.6 - w} -20 L${s ? 6.4 : k * 4.6 + w} -20 L${t + 4.4} ${-13 + y * 0.4} C${t + 5} ${-8 + y} ${x + 9} ${-5 + y} ${x + 10.4} ${-2.4 + y} L${x - 10.4} ${-2.4 + y} C${x - 9} ${-5 + y} ${t - 5} ${-8 + y} ${t - 4.4} ${-13 + y * 0.4}Z`, far ? '#6c7da6' : grad(g, x - 8, 0, x + 8, 0, '#f6faff', '#ccd8ea', '#8294bd'), [[`M${x - 5} ${-5 + y} v0.1 M${x} ${-5 + y} v0.1 M${x + 5} ${-5 + y} v0.1 M${x - 2.4} ${-9 + y} v0.1 M${x + 2.4} ${-9 + y} v0.1`, far ? '#c3cee4' : '#6379ab', 1.8]]);
      }
    },
    over(g, q) {
      const { s, u, a } = q, k = q.f * 0.35, tw = i => 0.5 + 0.5 * beat(q, 1 + i % 2, i * 2.1);
      // sequins: two sets, lit in turn
      for (const i of [0, 1]) L(g, side(q, ['M-4 -38 v0.1 M-4 -30 v0.1 M0 -18 v0.1 M4.6 -19 v0.1', 'M-5 -34 v0.1 M-5 -26 v0.1 M-4 -18 v0.1 M6 -23 v0.1'], ['M-7 -32 v0.1 M-4 -24 v0.1 M4.6 -27 v0.1 M7 -21 v0.1 M-1.6 -20 v0.1', 'M-6 -28 v0.1 M-7 -20 v0.1 M4 -21.6 v0.1 M7 -31 v0.1'], ['M-6 -33 v0.1 M0 -29 v0.1 M6 -33 v0.1 M-4 -21 v0.1 M4 -21 v0.1', 'M-3 -25 v0.1 M3 -25 v0.1 M-7 -26 v0.1 M7 -26 v0.1 M0 -18 v0.1'])[i], tw(i) > 0.5 ? '#ffffff' : '#6379ab', 2.4);
      // the collar has its own postcode
      if (u) P(g, 'M-7 -44 C-3 -42 3 -42 7 -44 L19 -37 L9 -31 C4 -34 -4 -34 -9 -31 L-19 -37Z', HOT, [['M-19 -37 L-9 -31 C-4 -34 4 -34 9 -31 L19 -37', '#ffd9ea', 2.4]]); else if (s) P(g, 'M-7 -44 C-2 -41 4 -40.4 8.6 -41 L7 -29 L0 -36 L-12 -33Z', HOT, [['M8.6 -41 L7 -29 L0 -36 L-12 -33', '#ffd9ea', 2.4]]); else for (const e of [-1, 1]) P(g, `M${e * 1} -39 L${e * 8} -44.6 L${e * 20} -36.6 L${e * 8.6} -28Z`, HOT, [[`M${e * 1} -39 L${e * 8.6} -28 L${e * 20} -36.6`, '#ffd9ea', 2.4]]);
      if (!u) oval(g, s ? 6 : 0, -28, 2.7, 2.7, '#ffc93c');
      L(g, s ? `M-4 -60.6 C-6 -67 -2 -73.6 ${8 + k} -74.6` : `M-6.4 -60 C-9 -67 -5 -73 ${6 + k} -74.6`, '#7fe9ff', 2.2);
      if (!u) { if (s) L(g, 'M-6 -53 L3 -52', '#ffc93c', 2.4); else L(g, 'M-3 -51 H3', '#ffc93c', 2.4); for (const x of s ? [5.6] : [-6.2, 6.2]) { P(g, five(x, -50.6, s ? 8.6 : 7.8), '#ffc93c'); P(g, five(x, -50.6, s ? 5.6 : 5), '#3b1c5c', [[`M${x - 2} -52 l2.4 3`, '#c9a0ff', 1.6]]); } }
      // a glitter ball on the end of the wand
      held(g, q, s ? 0.95 : 0.42, () => { L(g, 'M0 5 V-10', INK, 2.6); g.translate(0, -15); g.scale(1.25, 1.25); g.translate(0, 14); P(g, 'M-5.6 -14 A5.6 5.6 0 0 1 5.6 -14 A5.6 5.6 0 0 1 -5.6 -14Z', grad(g, -5, -19, 5, -9, '#ffffff', '#b5e9ff', '#8a9ccb'), [['M-6 -16.4 Q0 -14.6 6 -16.4 M-6 -12.4 Q0 -10.4 6 -12.4 M-2.4 -20 Q-3.6 -14 -2.4 -8 M2.4 -20 Q3.6 -14 2.4 -8', '#5f7199', 1]]); });
      if (s && !q.hold) oval(g, 2 - q.a * 7, -24, 3, 3, '#fffdf6');
      const h = free(q), at = [h ? [h[0] + (u ? -4 : s ? 11 : 4), h[1] - (s ? 11 : 17)] : [7, -21], side(q, [-8, -40], [-17, -39], [16, -39]), side(q, [16, -76], [15, -76])]; at.forEach(([x, y], i) => P(g, star(x, y, 1.4 + 4.6 * tw(i), 0.2), '#ffffff'));
    }
  };

  root.Outfits.add({ rabbit, genie, disco });
})(globalThis);
