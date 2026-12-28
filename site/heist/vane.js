// Twelve things an eccentric lord wants stolen. Each stands on 0,0 like the other loot; whoever calls has already drawn the shadow and moved to the spot.
((root) => {
  const D = root.Deco, { part, stroke, grad, oval } = D, INK = '#1c1019', E = 1.1;
  const calm = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  // How far above 0,0 the price sits.
  const HIGH = { sandwich: 34, bust: 42, unseen: 39, yoyo: 41, squeaker: 44, ted: 39, iceberg: 31, bottle: 31, lifebelt: 32, sequins: 39, hindhorse: 32, oldbag: 34 };
  const star = (g, x, y, r, c = '#fffdf0') => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - r); for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) g.quadraticCurveTo(x, y, x + a * r, y + b * r); g.fill(); };
  // Several round dots in one go. at: x, y, x, y...
  const dots = (g, at, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < at.length; i += 2) { g.moveTo(at[i] + r, at[i + 1]); g.arc(at[i], at[i + 1], r, 0, 7); } g.fill(); };

  const DRAW = {
    // Under a glass dome, going green, with one loyal fly.
    sandwich(g, l, t) {
      part(g, 'M-15 5 V-9 C-15 -29 15 -29 15 -9 V5Z', '#cfeaf0', [['M-15 -4 H15 V6 H-15Z', '#a9d3dd']], E); oval(g, 0, -25.4, 2.6, 2.4, '#e3b24c');
      part(g, 'M-11.4 4 V0 C-12.6 -3 11.4 -3 11.4 0 V4Z', '#e2ab62', [['M-12 4.6 H12', '#a8682c', 2]], E);
      stroke(g, 'M-10.6 -2.6 H10.6', '#ef7f86', 2.6); stroke(g, 'M-11.4 -4.4 L-8 -3 L-5 -5 L-1.6 -3 L2 -5 L5.4 -3 L8.4 -4.8 L11.4 -3.6', '#58a83c', 2.4);
      part(g, 'M-11.6 -5.6 C-14 -14.4 -5 -14.6 0 -13.6 C6 -14.8 14 -14 11.6 -5.6Z', '#f2c67e', [['M-14 -4 V-13 C-9 -15 -8 -11 -9.4 -9 C-7 -8 -8 -5 -9 -4Z M14 -4 V-14 H5 C4 -11 7 -11 8 -9.4 C7.4 -7 9 -6 9 -4Z', '#6fae55'], ['M-3 -10.6 h.1 M1.6 -8.4 h.1 M-10.8 -9.6 h.1 M10.6 -10 h.1', '#3f7a3a', 1.6]], E);
      stroke(g, 'M-11 -8 C-11 -15 -8.4 -18.6 -4.6 -20.4', '#ffffff', 2); part(g, 'M-18 4 H18 L16 10 H-16Z', '#8a2338', [['M-18 5 H18', '#e3b24c', 1.6]], E);
      const a = t * 2.2; oval(g, 14.6 + Math.sin(a) * 2, -23 + Math.sin(a * 1.7) * 1.6, 1.7, 1.3, INK); stroke(g, `M${14 + Math.sin(a) * 2} ${-24 + Math.sin(a * 1.7) * 1.6} l-1.6 -2 m2.6 1.8 l1.2 -2.2`, '#8fa6b8', 1.2);
    },
    // Fine hair, fine shoulders, nobody home.
    bust(g) {
      part(g, 'M-9 10 V5 H-6 L-4.6 0 H4.6 L6 5 H9 V10Z', '#6d6480', [['M-9 9.6 H9', '#4a4260', 2]], E);
      part(g, 'M-17 1 C-18 -7 -12 -10.4 -5 -11.6 V-18 H5 V-11.6 C12 -10.4 18 -7 17 1 C9 4.4 -9 4.4 -17 1Z', grad(g, -17, 0, 17, 0, '#ffffff', '#ece8f1', '#a9a2ba'), [['M-5 -14 C-2 -10 3 -10 6 -14 V-18 H-6Z', '#a39bb6'], ['M-13 -9 C-8 -2 2 1 13 3 M-8 -11 C-3 -5 6 -3 16 -3', '#a39bb6', 1.5]], E);
      part(g, 'M-9 -25 C-9.6 -17 -5 -13.4 0 -13.4 C5 -13.4 9.6 -17 9 -25 C9 -33 -9 -33 -9 -25Z', grad(g, -9, 0, 10, 0, '#ffffff', '#f4f1f7', '#bdb6cb'), [], E);
      part(g, 'M-8.6 -20 C-12.6 -21 -12 -25 -10.6 -26 C-13 -30 -8.6 -33 -6.4 -32.4 C-5 -36.4 0 -36 1 -34.4 C4 -36.8 8 -34.6 7.8 -32 C12 -32 12.6 -28 10.8 -26 C12.4 -24 11.6 -20.6 8.6 -20 C9 -24 7 -27.4 3.6 -28 C0 -26 -5 -27 -6.4 -28 C-8.6 -26 -8.6 -23 -8.6 -20Z', '#d3cddf', [['M-9 -25 C-7 -27 -9 -30 -5.6 -30.4 M-4 -29 C-1 -29 -3.6 -33 0 -33 M3 -29 C6 -29 4 -32 7 -31 M10 -23 C8.6 -25 10 -27 8 -28.6', '#8f86a6', 1.2]], E);
      part(g, 'M-6.4 -1 H6.4 V3 H-6.4Z', '#e8b94e', [['M-3.6 1 H3.6', '#7a5226', 1.1]], 0.8);
    },
    // Nothing to see, beautifully presented.
    unseen(g, l, t) {
      const vase = 'M0 -32 H6.6 L4 -25 C15 -21 14 -9 5.6 -3.6 M0 -32 H-6.6 L-4 -25 C-15 -21 -14 -9 -5.6 -3.6', p = D.path(vase);
      g.lineCap = 'butt'; g.lineJoin = 'round'; g.setLineDash([5, 3.6]); g.lineDashOffset = 2.5; g.strokeStyle = INK; g.lineWidth = 3.6; g.stroke(p); g.strokeStyle = '#8ff3f7'; g.lineWidth = 2.6; g.stroke(p); g.setLineDash([]);
      part(g, 'M-13 -2 H13 L11.4 10 H-11.4Z', '#6b3a2c', [['M-13 9 H13', '#4a241c', 2.4]], E); part(g, 'M-14.6 -4 H14.6 V0 H-14.6Z', '#a3233a', [], E);
      part(g, 'M-8 2 H8 V8 H-8Z', '#f3c95c', [['M-5 4.2 H5 M-3 6.2 H3', '#7a5226', 1]], 0.9);
      const k = 1 + Math.sin(t * 2) * 0.16; star(g, 1, -14, 7.6 * k, INK); star(g, 1, -14, 6 * k);
    },
    // L is for left.
    yoyo(g, l, t) {
      g.save(); g.translate(-9, -29); g.rotate(Math.sin(t * 1.8) * 0.06);
      const s = 'M1 3 C4 10 12 8 9 18 M1 3 C-6 1 -4 -5 0 -5 C5 -5 5 1 1 3'; stroke(g, s, INK, 3.8); stroke(g, s, '#fff6e2', 1.9); g.translate(9, 28);
      oval(g, 3.4, 0.8, 13, 13, INK); oval(g, 3, 0.6, 12, 12, '#7c1a2c'); oval(g, 0, 0, 13, 13, INK); oval(g, 0, 0, 12, 12, '#e8364e'); oval(g, 0, 0, 8.8, 8.8, '#fff3d6');
      stroke(g, 'M-2.6 -5 V4.6 H3.8', '#1d5fa8', 3.4); stroke(g, 'M-9.8 -3.4 C-8.6 -7 -6 -9.4 -3 -10.2', '#ffb0b8', 1.7); g.restore();
    },
    // Somebody has just squeezed it.
    squeaker(g, l, t) {
      const q = Math.sin(t * 2.4) * 0.5;
      stroke(g, 'M-3 2 L-7 8.6 M-10.6 8.6 H-4 M4 2 L8 8.6 M5 8.6 H11.6', INK, 4.6); stroke(g, 'M-3 2 L-7 8.6 M-10.6 8.6 H-4 M4 2 L8 8.6 M5 8.6 H11.6', '#f08a24', 2.6);
      part(g, 'M-4 -31 C-7.6 -37 -3.4 -38 -2 -34.6 C-2 -39.6 3 -39.4 2.6 -34.8 C5 -38 8.6 -35 5 -30.6Z', '#e02d3c', [], E);
      part(g, 'M-6.6 -25 C-7 -34 7 -34 6.6 -25 C6.6 -18 5 -16 6.4 -11 C14 -7 11 5 0 5 C-11 5 -14 -7 -6.4 -11 C-5 -16 -6.6 -18 -6.6 -25Z', grad(g, -10, 0, 11, 0, '#ffeb9c', '#ffd65c', '#e8a02e'), [['M-3 -2 h.1 M1 -5 h.1 M4 0 h.1 M-1 2 h.1 M0 -12 h.1', '#c97a20', 1.3]], E);
      part(g, 'M-9 -9 C-16 -9 -18 -4 -16.4 0 C-12 0 -8 -3 -7 -6Z M9 -9 C16 -9 18 -4 16.4 0 C12 0 8 -3 7 -6Z', '#f5b83a', [], E);
      part(g, 'M-4.4 -21.6 L0 -24 L4.4 -21.6 L3 -14.4 H-3Z', '#8a1a2c', [['M-3 -14 H3', '#ff8fa0', 3]], E); stroke(g, 'M-5 -21.4 L0 -24 L5 -21.4 M-3 -14.4 H3', '#f08a24', 2.4);
      for (const k of [-1, 1]) { oval(g, k * 5.4, -27, 5.9, 6.1, INK); oval(g, k * 5.4, -27, 4.9, 5.1, '#ffffff'); oval(g, k * 5.4 - k * 1.2, -27 + q, 1.8, 1.9, INK); }
    },
    // It isn't finished, either.
    ted(g, l, t) {
      const FUR = '#b8733a', n = Math.sin(t * 2.6) * 0.09;
      part(g, 'M-11 10 C-16 9 -16 2 -9 1 C-9 -8 9 -8 9 1 C16 2 16 9 11 10 C6 11 3 8 0 8 C-3 8 -6 11 -11 10Z', FUR, [['M-5 7 C-6 -5 6 -5 5 7Z', '#efcb94']], E); dots(g, [-10.6, 5.6, 10.6, 5.6], 2.6, '#efcb94');
      part(g, 'M-7 -6 C-13 -5 -13 2 -9 3 C-5 3 -5 -1 -5 -4Z', '#a4622e', [], E); g.save(); g.translate(7, -4); g.rotate(n); part(g, 'M-1 2 C4 1 6 -3 7.4 -8 C8.6 -12 13 -10.6 12.4 -6.6 C11.4 0 6 6 0 5Z', FUR, [], E); g.restore();
      part(g, 'M-10.6 -20 C-14 -23 -9.6 -27.6 -6 -24.6 C-3 -26 1 -26 4 -24.6 C7.6 -27.6 12 -23 8.6 -20 C11 -13 6 -6.6 -1 -6.6 C-8 -6.6 -13 -13 -10.6 -20Z', FUR, [], E); dots(g, [-8.6, -22.4, 6.6, -22.4], 1.6, '#efcb94');
      oval(g, -1, -11.4, 5.4, 4, '#f6dcae'); oval(g, -1, -13.4, 2, 1.4, INK); stroke(g, 'M-3.4 -10 C-2 -8.6 0.6 -8.8 1.6 -10.6', INK, 1.3); dots(g, [-5.6, -16, 3.6, -16], 1.5, INK); stroke(g, 'M-8.2 -17.8 L-3.8 -18.4 M1.4 -20 C2.8 -22.6 5.6 -22 6.6 -20', INK, 1.7);
      part(g, 'M8 -33 H20 C24 -33 24 -20 20 -20 H15 L11 -15.6 L11.4 -20 H8 C4.4 -20 4.4 -33 8 -33Z', '#fffdf4', [['M9 -28.6 H19.6 M9 -24.6 H16', '#a3233a', 2]], E);
    },
    // l.left: 1 is whole, 0 is a puddle.
    iceberg(g, l) {
      const k = Math.max(0, Math.min(1, l.left ?? 1)), s = 0.34 + 0.66 * k, w = 21 - 5 * k;
      oval(g, 0, 6.4, w + 1, 5.6 + (1 - k) * 1.6, INK); oval(g, 0, 6, w, 4.8 + (1 - k) * 1.6, '#3f9fd0'); oval(g, -1, 5.4, w * 0.82, 3.4 + (1 - k) * 1.4, '#8fdcf2');
      if (k <= 0) return stroke(g, `M${-w * 0.5} 4.4 H${-w * 0.1}`, '#ffffff', 1.6);
      g.save(); g.translate(0, 6); g.scale(s, s);
      part(g, 'M-14 0 L-12.6 -10 L-7 -14 L-4 -27 L1.4 -31 L6 -20 L10 -18 L14 -4 L12 1 L0 3Z', '#a5e0f5', [['M1.4 -32 L-0.6 -16 L4 4 L16 2 V-20 H7Z', '#5fb4de'], ['M-16 2 V-9 L-12 -10 L-9 4Z', '#7cc8e8'], ['M-14 -9 L-7 -14 L-4 -27 L1.4 -33 L7 -19 L11 -18 L12 -12 L8 -15 L4 -12.6 L0.6 -20 L-3 -10.6 L-6.6 -11 L-10 -6Z', '#ffffff']], E / s);
      stroke(g, 'M-6 -4 L-3 -7.4 M7 -7 L9 -3', '#e9faff', 1.6); g.restore();
    },
    bottle(g, l, t) {
      g.save(); g.translate(0, -5); g.rotate(0.62 + Math.sin(t * 1.4) * 0.03);
      part(g, 'M-3 -23 H3 V-16 H-3Z', '#c98d4e', [['M-1 -21.6 h.1 M1.4 -19.6 h.1', '#7a4a22', 1.2]], E);
      part(g, 'M-4 -18 H4 V-9.6 C4 -7 9 -6 9 -1 V12 C9 15.6 7 16 5 16 H-5 C-7 16 -9 15.6 -9 12 V-1 C-9 -6 -4 -7 -4 -9.6Z', grad(g, -9, 0, 9, 0, '#79d6a0', '#3fae7a', '#1f7a5c'), [], E);
      g.save(); g.translate(0.2, 4); g.rotate(-0.3); part(g, 'M-3.2 -9.4 H3.2 V9 H-3.2Z', '#fff1cc', [['M2.4 -9 V9', '#dfbf86', 1.8], ['M-4 0.4 H4', '#d8324c', 2.8]], 1); oval(g, 0, -9.4, 3.7, 2.1, INK); oval(g, 0, -9.4, 2.8, 1.3, '#e6c88e'); stroke(g, 'M-0.8 -9.4 H1', '#7a5226', 1); g.restore();
      stroke(g, 'M-4.6 -18 H4.6', '#a9efc6', 2.4); stroke(g, 'M-6.9 0 V9.6', '#e4fff0', 1.8); g.restore();
    },
    // It has never once been thrown.
    lifebelt(g) {
      const ring = 'M0 -23 A16.4 16.4 0 1 1 -0.1 -23Z M0 -14 A7.4 7.4 0 1 0 0.1 -14Z', rope = 'M-11.8 -18.4 C-7 -28.4 7 -28.4 11.8 -18.4 M11.8 5.2 C7 13.4 -7 13.4 -11.8 5.2';
      stroke(g, rope, INK, 4); stroke(g, rope, '#e6c78c', 2.1);
      part(g, ring, grad(g, -14, -20, 14, 10, '#d3d2d6', '#a3a2ab', '#6e6c7a'), [['M-22 -10 L-14 -26 L0 -6.6Z M22 -10 L14 -26 L0 -6.6Z M-22 -3 L-14 13 L0 -6.6Z M22 -3 L14 13 L0 -6.6Z', '#cf3a3a'], ['M-3 -20 h.1 M4 -17.4 h.1 M-13 -8 h.1 M-10 -5 h.1 M12.6 -9 h.1 M2 4 h.1 M-4 7 h.1', '#5b5966', 1.5]], E);
      stroke(g, 'M1 -22.4 L-1 -18.6 L2.4 -16.8 L0.6 -14 M15.6 -4.6 L12 -5.4 L10.6 -2.4 L8 -3', '#2f2b38', 1.3); part(g, 'M-15.6 -1.6 L-10.6 -0.6 L-9.4 4.4 L-13 6 L-17 3Z', '#87858f', [['M-15 -1 L-11 0 L-10 4', '#dddce0', 1.4]], 0);
    },
    // Sequins are three colours; a few of them wink, slowly.
    sequins(g, l, t) {
      stroke(g, 'M0 -21 C0 -25 5 -25 4 -29 C3 -32.6 -2.6 -32 -2.6 -28.6', INK, 3.8); stroke(g, 'M0 -21 C0 -25 5 -25 4 -29 C3 -32.6 -2.6 -32 -2.6 -28.6', '#f0c766', 1.9);
      part(g, 'M-5 -21 L-13 -18 C-17 -12 -18 -5 -17.6 0 L-12 1 L-10.4 -8 L-8.6 -2 L-10 11 L-1.6 6 L0 -2 L1.6 6 L10 11 L8.6 -2 L10.4 -8 L12 1 L17.6 0 C18 -5 17 -12 13 -18 L5 -21Z', grad(g, -16, -20, 14, 10, '#ff5fb4', '#e0268c', '#98146a'), [['M-10.4 -8 L-9.6 -14 M10.4 -8 L9.6 -14', '#7a0f56', 1.6]], E);
      dots(g, SEQUINS[0], 0.95, '#ffd0ea'); dots(g, SEQUINS[1], 0.95, '#ffd95e');
      part(g, 'M-4.4 -21 H4.4 L0 -8Z', '#fffaf0', [], E); part(g, 'M-5 -21.4 L0 -8 L-3 -5 L-9 -15Z M5 -21.4 L0 -8 L3 -5 L9 -15Z', '#4fc4d6', [], E); dots(g, [0, -3.4], 1.5, '#ffd95e');
      stroke(g, 'M-17 -1.4 L-12.6 -0.6 M17 -1.4 L12.6 -0.6', '#4fc4d6', 2.4);
      const u = calm.matches ? 0 : t * 1.3; [[-14, -12, 5], [7.4, 4, 4.6], [13, -15, 4.2]].forEach(([x, y, r], i) => star(g, x, y, r * (0.72 + 0.28 * Math.cos(u + i * 2.1)), '#ffffff'));
    },
    // The front end is making other arrangements.
    hindhorse(g, l, t) {
      const w = Math.sin(t * 2.2) * 1.4, HIDE = '#c98548';
      part(g, `M12 -21 C20 -25 24 -16 ${21 + w} 2 C${19 + w} 5 ${17 + w} 3 ${16 + w} 1 C16 -8 16 -13 11 -14Z`, '#4a2a3c', [], E);
      for (const [x, c] of [[-8, '#a9683a'], [6, HIDE]]) { stroke(g, `M${x + 1.4} 1 V6`, INK, 5.6); stroke(g, `M${x + 1.4} 1 V6`, '#fff6e2', 3.4); part(g, `M${x - 4} -8 H${x + 7} L${x + 5.6} 2.4 H${x - 2.6}Z`, c, [], E); part(g, `M${x + 4.4} 5 V10 H${x - 6.4} C${x - 7.4} 6.6 ${x - 3} 6.4 ${x - 1.4} 5Z`, '#2b2038', [[`M${x - 7} 9.8 H${x + 5}`, '#b98a5a', 1.4]], E); }
      part(g, 'M-14 -24 C-4 -26 8 -27 13.6 -20 C18 -14 15.4 -4 11 -2 C4 -4 -6 -3 -14 -3 C-17 -9 -17 -18 -14 -24Z', HIDE, [['M-2 -27 C-4 -20 4 -17 7 -21 L6 -28Z M8 -9 C5 -5 9 0 14 -2 L16 -10Z', '#fff0d2'], ['M2 -24 C0 -16 1 -9 3 -3', '#7a4524', 1.2]], E);
      oval(g, -14, -13.4, 5.6, 11, INK); oval(g, -14, -13.4, 4.4, 9.8, '#fff0d2'); oval(g, -14.4, -13.4, 3, 8, '#3a2233');
      stroke(g, 'M-9 -23 L-6.6 -22 M-7.8 -18.4 L-5.4 -18 M-7.4 -13.4 H-5 M-7.8 -8.6 L-5.4 -9 M-9 -4.6 L-6.6 -5.4', '#fff6e2', 1.5);
    },
    oldbag(g, l, t) {
      part(g, 'M-7 -17 C-12 -22 -9 -26 -5 -24 C-3 -28 1 -26 2 -24 C6 -27 11 -24 7 -17Z', '#8a7a52', [['M-5 -24 L-3 -18 M2 -24 L1 -18 M6 -23 L4 -18', '#544727', 1.2]], E);
      part(g, 'M-6 -17 H6 C9 -12 17 -9 17.4 0 C18 8 14 10 8 9.6 C4 10.6 -4 10.6 -8 9.8 C-15 10.4 -18.6 7 -17 0 C-16 -8 -9 -12 -6 -17Z', grad(g, -14, -14, 14, 10, '#b5a470', '#93824f', '#625430'), [['M5 -14 L19 -10 L17 0 L6.4 -4.4Z', '#4a86c8'], ['M-20 0 L-9.6 2.4 L-8 12 H-20Z', '#c23a4c']], E);
      stroke(g, 'M5.8 -10.4 L6.8 -4.8 L15.6 -1.4 M-16.4 1 L-9.8 2.6 L-8.4 8.8', '#fff0c8', 1.1);
      const s = 'M-8.6 6 L-5.2 -4 L-1.8 6 M-7.2 3 H-3.2 M2.8 -4 L6.2 6 L9.6 -4'; stroke(g, s, INK, 4); stroke(g, s, '#ffe9b0', 2); dots(g, [0.8, 6, 9.6, 6], 1.1, '#ffe9b0');
      stroke(g, 'M-6.4 -17 H6.4', INK, 4.4); stroke(g, 'M-6.4 -17 H6.4', '#d8b878', 2.4);
      g.save(); g.translate(7, -17); g.rotate(-0.5 + Math.sin(t * 1.9) * 0.08); stroke(g, 'M0 0 L4 4', '#d8b878', 1.4); part(g, 'M3 4.6 L6 2.6 H16 V10 H6 L3 7.6Z', '#fff3d2', [['M8 5 H14 M8 7.6 H12', '#a3233a', 1.2]], E); g.restore();
    }
  };
  // The sequins that fall on cloth: worked out once.
  const SEQUINS = [[], []]; for (let i = 0, y = -16; y < 8; y += 3, i++) for (let x = -15 + (i % 2) * 1.6; x < 16; x += 3.2) { const a = Math.abs(x), body = a < 8 && a > (y > -1 ? 2 + (y + 1) * 0.1 : 0) && y < 10 - (8 - a) * 0.5, arm = y < -2.4 && a < 15.4 && a > 11.6 && a < 13 + (y + 16) * 0.3; if (body || arm) SEQUINS[(i + Math.round(x / 3.2) + 20) % 2].push(x, y); }
  const has = k => Object.prototype.hasOwnProperty.call(DRAW, k);
  function item(g, l, t = 0) { if (!has(l.kind)) return; g.save(); DRAW[l.kind](g, l, t); g.restore(); }
  // A building with files of its own adds its pictures here: { kind: (g, l, t) => ... }, and how high each one's label sits.
  const add = (pictures, high) => { Object.assign(DRAW, pictures); Object.assign(HIGH, high); };
  root.Vane = { has, item, HIGH, add };
})(globalThis);
