// Three more things Lord Vane wants, all of them from the Grand Library. Each stands on 0,0 like the other loot.
((root) => {
  const D = root.Deco, { part, stroke, grad, oval } = D, INK = '#1c1019', E = 1.1;
  const calm = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const at = (g, x, y, a, f) => { g.save(); g.translate(x, y); g.rotate(a); f(); g.restore(); };
  // A line with a dark edge.
  const rope = (g, d, c, w) => { stroke(g, d, INK, w + 2); stroke(g, d, c, w); };

  root.Vane.add({
    // Back at last. The slips have been breeding.
    overdue(g) {
      const slip = (x, y, a, c, ink) => at(g, x, y, a, () => part(g, 'M-3.6 4 V-11 H3.6 V4Z', c, [['M-1.8 -8.4 H1.8', ink, 2.4], ['M-2 -4.6 H2', '#8d8197', 1.1]], 1));
      slip(-8.6, -18, -0.42, '#ffe08a', '#d92f45'); slip(8.8, -18, 0.46, '#ffc2cf', '#2c6fae'); slip(-2.8, -20, -0.12, '#fffaf0', '#2c6fae'); slip(3.4, -20, 0.16, '#d3f0e4', '#d92f45');
      at(g, 12, -9, 1.35, () => part(g, 'M-3 4 V-8 H3 V4Z', '#fffaf0', [['M-1.4 -5.4 H1.4', '#d92f45', 2.2]], 1)); at(g, 12, 1, 1.75, () => part(g, 'M-3 4 V-7 H3 V4Z', '#ffe08a', [['M-1.4 -4.4 H1.4', '#2c6fae', 2.2]], 1));
      at(g, 0, 0, -0.05, () => {
        part(g, 'M-12 8 L-12.4 4 H13.4 V10 H-10Z', '#f6e6c0', [['M-10 6.4 H13 M-10 8.4 H13', '#b99a68', 0.9]], E);
        part(g, 'M-13 -18.6 L-10 -20 L10.6 -20 L12 -17 L13.4 -17.4 V3 L11 6 H-10.6 C-13.4 6 -14 4.6 -14 2Z', grad(g, -13, -18, 13, 6, '#c08be0', '#8f5fb8', '#5f3b86'), [['M-10.8 -21 V6', '#4a2c6c', 2.2], ['M13.6 -21 L8.4 -20.4 L13.6 -14Z M13.6 7 L7.6 6 L13.6 0Z', '#e8d3a4'], ['M-7 -17.4 l2.4 1.8 M4 4.4 l3 -2.2', '#e0c0f0', 1.2]], E);
        part(g, 'M-8 -15.6 H10 V2 H-8Z', '#fff6df', [['M-8.6 1.4 H10.4', '#dcc79a', 1.8]], 0.9);
      });
      at(g, 1.2, -6.6, -0.3, () => { g.lineWidth = 2; g.strokeStyle = '#d3203a'; g.lineJoin = 'round'; g.strokeRect(-8.6, -5.6, 17.2, 11.2); stroke(g, 'M-5 -2 H5', '#d3203a', 2.4); stroke(g, 'M-5 2.2 H-3.4 M0 2.2 H0.4 M3.6 2.2 H5', '#d3203a', 2.4); });
      const web = 'M-15 -19 L-2 -17 M-15 -19 L-6 -10 M-15 -19 L-13.4 -5 M-6.4 -17.8 Q-7.6 -15 -9.4 -13.4 Q-11.6 -12 -14 -12 M-3 -17.2 Q-4 -13 -6.8 -10.8 Q-10 -8 -13.6 -7.2'; stroke(g, web, '#3a2352', 2.4); stroke(g, web, '#ffffff', 1.1);
      stroke(g, 'M-13.6 -5 V0.6', '#ffffff', 0.9); oval(g, -13.6, 2, 2.4, 2.6, INK); oval(g, -14.2, 1.4, 0.7, 0.7, '#ffffff');
    },
    // Exhibit A. Do not breathe near it.
    crisps(g, l, t) {
      g.scale(0.92, 0.92); const u = calm.matches ? 0 : 1, hop = i => Math.max(0, Math.sin(t * 5 + i * 2.1)) * u;
      for (const [x, y, r, a] of [[-6, -20, 5.4, -0.4], [1.4, -20.6, 5.2, 0.5]]) at(g, x, y, a, () => part(g, `M${-r} 0 C${-r} ${-r} ${r} ${-r} ${r} 0 C${r} ${r} ${-r} ${r} ${-r} 0Z`, '#f0b440', [[`M${-r} 3 H${r}`, '#cf8a24', 2]], 1));
      at(g, 8, -25, 0.3, () => part(g, 'M-7 1 C-8 -6 -2 -9.4 3 -8 C8.4 -6.6 8.6 0 6 4 C3 8 -6 8 -7 1Z', grad(g, -6, -8, 6, 7, '#ffe98c', '#ffc93c', '#e09a24'), [['M-3 -4 C0 -1 3 -1 6 -3 M-4 1 C-1 3.6 2 3.6 5 2', '#c97a1c', 1.3], ['M-1 -6 h.1 M2 1 h.1', '#a85a14', 1.5]], E));
      part(g, 'M-12.6 -17 L-9 -19.4 L-5.6 -16.6 L-2 -19 L2 -16.6 L6 -19.2 L9.4 -16.8 L13 -18.6 C10.6 -10 11 -2 13.6 6 L11 8.6 L7.4 7.4 L3.8 9 L0 7.4 L-3.8 9 L-7.4 7.4 L-11 8.6 L-13.6 6 C-11 -2 -10.6 -10 -12.6 -17Z', grad(g, -12, 0, 13, 0, '#ff8a5c', '#e8402e', '#a81f2c'), [['M-14 4.6 H14', '#ffd45e', 2.2], ['M-12 -14.4 L-8 -13 L-4.6 -14.6 M5 -14 L9 -13 L12 -15 M9.4 -8 L7.4 -4 L9.6 0', '#7a1420', 1.3], ['M-9.6 -10 C-8.6 -5 -8.8 -2 -9.8 2', '#ffd0b8', 1.9]], E);
      oval(g, 0.2, -4.8, 6.2, 6.2, '#fff3d0'); part(g, 'M-3.6 -4 C-4 -8 4.4 -9 4.2 -4.4 C4 -1 -3.2 -1 -3.6 -4Z', '#ffc93c', [['M-1.6 -5 C0 -3.8 1.4 -3.8 2.6 -5', '#c97a1c', 1.1]], 0.8);
      // the evidence tag: a tick, so somebody has counted them
      rope(g, 'M-11 -12 C-16 -11 -17 -8 -16 -5', '#fff0c8', 1.2); at(g, -15.6, -1, 0.14, () => part(g, 'M-4 -3 L0 -6 L4 -3 V7 H-4Z', '#fff3d2', [['M-2 2.4 L-0.4 4.4 L2.4 0', '#1f8a5c', 1.7], ['M0 -3.2 h.1', '#7a5226', 1.6]], E));
      const mark = (x, y, a, i) => at(g, x, y, a, () => { const k = hop(i) * 1.8, d = `M0 ${-k} V${-3.6 - k}`; stroke(g, d, INK, 3.2); stroke(g, d, '#fffdf0', 1.7); }); [[-0.6, -31, -0.7], [8.4, -33, 0.05], [16, -30.4, 0.8], [18, -24, 1.45]].forEach(([x, y, a], i) => mark(x, y, a, i));
    },
    // Folded, tied and labelled. Heavier than it looks.
    dotladder(g, l, t) {
      g.scale(0.88, 0.88); const W = ['#e09a54', '#a85f2a'], rail = (x0, x1, c, s) => part(g, `M${x0 - 2.2} -33 H${x0 + 2.2} L${x1 + 2.4} 9 H${x1 - 2.4}Z`, c, [[`M${x0 + 1.8} -33 L${x1 + 2} 9`, s, 1.4]], E), rung = (y, w, c, s) => part(g, `M${-w} ${y - 2} H${w} V${y + 2} H${-w}Z`, c, [[`M${-w} ${y + 1.6} H${w}`, s, 1.4]], E);
      at(g, 0, 0, 0.2, () => {
        at(g, 5, 0.4, 0.1, () => { for (const y of [-24, -13, -2]) rung(y, 8, '#8a4c24', '#5f3014'); rail(-7, -9, '#8a4c24', '#5f3014'); rail(7, 9, '#8a4c24', '#5f3014'); });
        rung(-23, 7.4, ...W);  rung(-3.6, 8.6, ...W); rung(5, 9, ...W); rail(-7.4, -10, ...W); rail(7.4, 10, ...W);
        part(g, 'M-9.4 -16.8 H9.8 V-10.4 H-9.4Z', '#fff6cf', [['M-9.4 -11 H9.8', '#e6c98a', 1.6]], E); part(g, 'M-10.4 -36 H10.4 V-31 H-10.4Z', '#e8a860', [['M-10 -31.6 H10', '#a85f2a', 1.6]], E); for (const k of [-1, 1]) { oval(g, k * 7.6, -28, 1.7, 1.7, INK); oval(g, k * 7.6, -28.2, 1, 1, '#ffe08a'); }
        stroke(g, 'M-7 -13.8 h.1 M7.4 -13.8 h.1', '#7a5226', 1.8);
      });
      const a = calm.matches ? 0 : Math.sin(t * 1.7) * 0.07; at(g, -3.6, -30, 0.16 + a, () => { rope(g, 'M0 0 C-5 2 -8 4 -9 8', '#fff6e2', 1.3); at(g, -9.6, 14, 0.12, () => { part(g, 'M-6.4 -3.6 L-2.6 -8 H2.6 L6.4 -3.6 V10 H-6.4Z', '#fff3d2', [['M-6.4 9.4 H6.4', '#dcbf86', 1.8], ['M0 -5 h.1', '#7a5226', 2]], E); oval(g, 0, 3, 3.6, 3.6, '#d3203a'); }); });
    }
  }, { overdue: 37, crisps: 41, dotladder: 40 });
})(globalThis);
