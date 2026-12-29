// The three things Lord Vane wants from the wedding, drawn like his others: standing on 0,0, the caller has done the shadow and the spot. Loads after vane.js.
(root => {
  if (!root.Vane) return;
  const { part, stroke, grad, oval } = root.Deco, INK = '#1c1019', E = 1.1;
  const calm = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const both = (g, d, c, w) => { stroke(g, d, INK, w + 2); stroke(g, d, c, w); };
  const glint = (g, x, y, r) => { g.fillStyle = '#fffdf0'; g.beginPath(); g.moveTo(x, y - r); for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) g.quadraticCurveTo(x, y, x + a * r, y + b * r); g.fill(); };
  const CARD = 'M-12 9 V-6 C-12 -11 -9 -13 -5 -14 C-8 -16 -8.6 -20 -8 -25 H-12 V-29 H-7.6 V-38 H7.6 V-29 H12 V-25 H8 C8.6 -20 8 -16 5 -14 C9 -13 12 -11 12 -6 V9Z';

  root.Vane.add({
    // The rest was swept up.
    onefetti(g, l, t) {
      part(g, 'M-10 10 L-8.6 0 H8.6 L10 10Z', '#f4ecdc', [['M4.6 -1 L6 11 H12 V-1Z', '#c9b9a0']], E); part(g, 'M-12.6 7 H12.6 V10.4 H-12.6Z', '#d9ccb4', [], E);
      const ring = 'M0 -32.6 A12.4 12.4 0 1 1 -0.1 -32.6'; stroke(g, ring, INK, 5); stroke(g, ring, '#f0bf4c', 2.9); stroke(g, 'M-12 -22.6 C-11 -27.4 -8 -30.6 -4 -31.8', '#fff3c4', 1.2);
      stroke(g, 'M0 -10 V-15', INK, 3); stroke(g, 'M0 -9 V-15', '#f0bf4c', 1.2);
      part(g, 'M-14 -8.6 C-9 -10.6 9 -10.6 14 -8.6 C12.4 -5 12.4 -3 14 0.6 C8 2.4 -8 2.4 -14 0.6 C-12.4 -3 -12.4 -5 -14 -8.6Z', '#7d3fa8', [['M-15 1 C-8 -1.4 8 -1.4 15 1 V4 H-15Z', '#54247a'], ['M-9.6 -7.4 C-4 -8.6 2 -8.6 6 -8', '#b67fdc', 1.6]], E);
      for (const x of [-14, 14]) { oval(g, x, -8.4, 2.3, 2.3, INK); oval(g, x, -8.4, 1.3, 1.3, '#f0bf4c'); oval(g, x, 0.6, 2.3, 2.3, INK); oval(g, x, 0.6, 1.3, 1.3, '#f0bf4c'); }
      part(g, 'M0.4 -14.4 C-2.6 -16.6 -6 -19 -5 -22.4 C-4 -25.2 -0.6 -24.6 0.2 -22 C1.6 -24.6 5 -24.4 5.4 -21.4 C5.8 -18.4 3 -16.4 0.4 -14.4Z', '#ff8cc0', [['M0.2 -23 L0.4 -13 L7 -17 V-26Z', '#ec4a94']], E);
      part(g, 'M-4.6 3 H4.6 V7.6 H-4.6Z', '#f0bf4c', [['M-2.4 5.3 H2.4', '#7a5226', 1.2]], 0.8);
      glint(g, 9.4, -29, calm.matches ? 5 : 5 + Math.sin(t * 2) * 1);
    },
    // Said yes to the fish.
    plusone(g, l, t) {
      both(g, 'M8 -8 L17 8.6 H9', '#8a5a2e', 2.2);
      g.save(); g.translate(0, 9); g.rotate(calm.matches ? 0 : Math.sin(t * 1.7) * 0.035); g.scale(0.92, 0.92); g.translate(-2, -10);
      g.save(); g.translate(4, 0.4); stroke(g, CARD, INK, 5.4); part(g, CARD, '#a86c34', [], 0); stroke(g, CARD, '#a86c34', 3.2); stroke(g, 'M12.6 8 l-3 -1.6 l3 -1.6 l-3 -1.6 l3 -1.6 l-3 -1.6 l3 -1.6 l-3 -1.6 l3 -1.6 l-3 -1.6', '#f0c98c', 1.1); g.restore();
      stroke(g, CARD, INK, 5.4); stroke(g, CARD, '#fff6e2', 3.2);
      part(g, CARD, '#e3b277', [['M-13 10 V-6 C-12 -11 -9 -13 -4 -13.6 L0 -4 L4 -13.6 C9 -13 12 -11 13 -6 V10Z', '#2f5f9e'], ['M-4.4 -13.6 H4.4 L0 1Z', '#fffaf0'], ['M-4.6 -13 L0 1 L4.6 -13 M0 1 V10 M-8 10 V-3 M8 10 V-3', '#1b3c6c', 1.3], ['M-14 -29.4 V-39 H14 V-29.4Z M-14 -29.4 H14 V-25 H-14Z', '#3a2c4a'], ['M-9 -30.6 H9', '#e8364e', 2.6]], 0.7);
      oval(g, -3.2, -21.4, 1.2, 1.6, INK); oval(g, 3.2, -21.4, 1.2, 1.6, INK); part(g, 'M-4.4 -18.6 H4.4 C3.6 -14.8 -3.6 -14.8 -4.4 -18.6Z', '#fffaf0', [], 0.9);
      part(g, 'M0 -11.6 L-6 -14.6 V-7.6 L0 -10 L6 -7.6 V-14.6Z', '#e8364e', [], E); oval(g, 0, -11, 1.5, 1.7, INK);
      g.restore();
    },
    // They only eat cereal.
    toaster(g) {
      for (const x of [-15, -5, 5, 15]) part(g, `M${x - 4} -8 V-15 C${x - 6.4} -20.6 ${x + 6.4} -20.6 ${x + 4} -15 V-8Z`, '#f3c67c', [[`M${x - 4} -8 V-15 C${x - 6} -20.4 ${x + 6} -20.4 ${x + 4} -15 V-8`, '#a4622e', 2.6]], E);
      stroke(g, 'M-15 8.6 H-12 M12 8.6 H15', INK, 4.4); both(g, 'M21 -3 H24', '#e8364e', 2.6);
      part(g, 'M-21.6 -5 C-21.6 -10 -19 -11.6 -15 -11.6 H15 C19 -11.6 21.6 -10 21.6 -5 V8 H-21.6Z', grad(g, 0, -12, 0, 8, '#ffffff', '#c3d3e0', '#7189a0', '#e6eff5', '#93a8ba'), [['M-19.4 -9.4 H-10.8 M-9.2 -9.4 H-0.8 M0.8 -9.4 H9.2 M10.8 -9.4 H19.4', INK, 1.8], ['M-22 7.4 H22', '#4f6376', 2], ['M-18 -4 V2', '#ffffff', 1.8]], E);
      part(g, 'M-10 -12 H-5 V9 H-10Z', '#e8364e', [], 0.9);
      part(g, 'M-7.6 -5 C-12 -13 -19 -11 -18 -5 C-17.6 0 -12 -0.6 -7.6 -5 C-3 -0.6 2.6 0 3 -5 C4 -11 -3 -13 -7.6 -5Z', '#ff5468', [['M-9.6 -5 L-14.6 -6.6 M-5.6 -5 L-0.4 -6.6', '#a3182e', 1.6]], E); part(g, 'M-10 -7.4 H-5.2 V-2.4 H-10Z', '#e8364e', [], E);
      stroke(g, 'M-4 -3 L5 0', '#fff3d2', 1.2);
      part(g, 'M3.4 1 L6.4 -4 H18 V6 H6.4Z', '#fff3d2', [], E); stroke(g, 'M7.6 -1.6 L9 -2.4 V4 M15.6 4 V-2.4 L12 2 H16.6', '#a3233a', 1.4);
    }
  }, { onefetti: 40, plusone: 44, toaster: 25 });
})(globalThis);
