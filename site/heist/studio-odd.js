// Three more things Lord Vane wants, all of them from the Television Studio. Each stands on 0,0 like the other loot.
((root) => {
  const D = root.Deco, { part, stroke, grad, oval } = D, INK = '#1c1019', E = 1.1;
  const calm = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const at = (g, x, y, a, f) => { g.save(); g.translate(x, y); g.rotate(a); f(); g.restore(); };
  // A line with a dark edge.
  const rope = (g, d, c, w) => { stroke(g, d, INK, w + 2); stroke(g, d, c, w); };

  root.Vane.add({
    // Thirty years of shouting went in. It's still coming out.
    bossyhorn(g, l, t) {
      const u = calm.matches ? 0 : Math.max(0, Math.sin(t * 3.2)), J = calm.matches ? 0 : Math.sin(t * 26) * 0.025 * u;
      at(g, -1, -11, -0.36 + J, () => {
        rope(g, 'M-7 4 C-10 12 -3 16 1 10', '#5a2f1c', 1.6);
        part(g, 'M-7 3 H0 L-1.4 16 C-1.8 18.4 -7.4 18.4 -7.4 16Z', '#4a3a52', [['M-1 4 L-2.4 18', '#2f2436', 2], ['M-6 7 H-4', '#ffd95e', 1.8]], E);
        part(g, 'M-20 -6 H-14 V6 H-20 C-22 4 -22 -4 -20 -6Z', '#4a3a52', [['M-21 4.6 H-14', '#2f2436', 2]], E);
        part(g, 'M-15 -5.4 C-6 -6.6 3 -10 10 -16 V16 C3 10 -6 6.6 -15 5.4Z', grad(g, 0, -14, 0, 15, '#ffb15e', '#f07c2c', '#b04a1a'), [['M-12 -2.8 C-4 -3.8 3 -6.4 8 -10.4', '#ffe0b0', 1.8], ['M-9 -9 V9 H-5 V-9Z', '#fff0d2'], ['M-9 4 H-5', '#d8bf94', 3]], E);
        oval(g, 10.4, 0, 6.6, 17.4, INK); oval(g, 10.4, 0, 5.4, 16.2, '#fff0d2'); oval(g, 10.8, 0, 3.8, 13.4, '#7a2c18'); oval(g, 11.6, 1, 2.4, 9.6, '#3a1420');
      });
      const mark = (x, y, a, k) => at(g, x, y, a, () => rope(g, `M${2 + k * u} 0 H${6.4 + k * u}`, '#ffe08a', 2)); mark(15.6, -27.6, -1, 1.6); mark(18.4, -18, -0.36, 2.4); mark(17.4, -8, 0.3, 1.6);
    },
    // Not plugged in. Nobody has liked to mention it.
    clapsign(g, l, t) {
      const on = calm.matches ? 1 : 0.86 + 0.14 * Math.sin(t * 5), odd = calm.matches ? 0 : Math.floor(t * 3) % 2;
      const h = g.createRadialGradient(0, -14, 4, 0, -14, 34); h.addColorStop(0, `rgba(255,214,94,${0.75 * on})`); h.addColorStop(1, 'rgba(255,190,70,0)'); g.fillStyle = h; g.beginPath(); g.arc(0, -14, 34, 0, 7); g.fill();
      rope(g, 'M14 5 C20 5 22 10 16 10.6 C12 11 12 13.4 18 13', '#4a3a52', 1.6); part(g, 'M18 10.4 H22.4 V15.6 H18Z', '#fff0d2', [], 0.9); stroke(g, 'M23.4 11.8 H25.6 M23.4 14.2 H25.6', '#d8a63c', 1.2);
      for (const k of [-1, 1]) part(g, `M${k * 11 - 2.6} 1 H${k * 11 + 2.6} L${k * 13 + 3} 9.4 H${k * 13 - 3}Z`, '#4a3a52', [], E);
      part(g, 'M-19 -33 H19 C21 -33 22 -32 22 -30 V1 C22 3 21 4 19 4 H-19 C-21 4 -22 3 -22 1 V-30 C-22 -32 -21 -33 -19 -33Z', '#a3233a', [['M-22 2.6 H22', '#6d1426', 2.6]], E);
      part(g, 'M-16 -27.4 H16 V-1.6 H-16Z', grad(g, 0, -27, 0, -2, '#fffbe0', '#ffe684', '#ffc33c'), [], 0.9);
      const lamp = (x, y, i) => { oval(g, x, y, 1.9, 1.9, INK); oval(g, x, y, 1.3, 1.3, (i + odd) % 2 ? '#fffbe0' : '#ffb347'); }; let i = 0; for (let x = -18; x < 19; x += 6) { lamp(x, -30.2, i++); lamp(x, 1.2, i); } for (const y of [-24, -18, -12, -6]) { lamp(-19, y, i++); lamp(19, y, i); }
      stroke(g, 'M-8.4 -13.4 C-9.4 -15.8 -13.4 -15 -13.4 -10.8 C-13.4 -6.4 -9.4 -5.6 -8.2 -8 M-5.4 -14.6 V-6.6 H-1.4 M1 -6.6 L3.6 -14.6 L6.2 -6.6 M2 -9.2 H5.2 M9 -6.6 V-14.6 H10.4 C14 -14.6 14 -10 10.4 -10 H9', '#a3233a', 2.1);
      const c = calm.matches ? 0 : Math.abs(Math.sin(t * 5)) * 1.3; for (const k of [-1, 1]) at(g, k * (2.5 + c), -20.6, k * 0.2, () => part(g, `M${-k * 1.4} 3 L${-k * 1.6} -3 C${-k * 1.4} -5 ${k * 1.8} -5 ${k * 2} -3 L${k * 2.4} 1 C${k * 2} 4 ${-k * 0.6} 4.4 ${-k * 1.4} 3Z`, '#ffb98a', [], 0.8));
      for (const k of [-1, 1]) stroke(g, `M${k * 8} -23.6 L${k * 10} -25 M${k * 8.4} -20.4 H${k * 11}`, '#a3233a', 1.2);
    },
    // Nine seconds long, and neither of them comes out of it well.
    getaway(g, l, t) {
      const a = calm.matches ? 0 : Math.sin(t * 1.4) * 0.05;
      oval(g, 1.6, -13, 17.6, 17.8, INK); oval(g, 1.4, -13, 16.4, 16.6, '#6d6480');
      oval(g, -1, -13, 17.8, 17.8, INK); g.fillStyle = grad(g, -14, -28, 12, 4, '#f4f0fa', '#c2bbd0', '#8a829e'); g.beginPath(); g.arc(-1, -13, 16.6, 0, 7); g.fill();
      at(g, -1, -13, a, () => { for (let i = 0; i < 5; i++) { const q = i * Math.PI * 2 / 5 - Math.PI / 2, x = Math.cos(q) * 9.4, y = Math.sin(q) * 9.4; oval(g, x, y, 4.4, 4.4, INK); oval(g, x + 0.3, y + 0.4, 3.4, 3.4, '#5a3226'); stroke(g, `M${x - 2} ${y + 1.6} q2 1.6 4 0`, '#8f5a3c', 1); } oval(g, 0, 0, 3, 3, INK); oval(g, 0, 0, 1.6, 1.6, '#e3b24c'); });
      stroke(g, 'M-15 -17 C-14 -23 -10 -26.6 -6 -27.4', '#ffffff', 1.8);
      // the end of the film has come loose: two people running, one with a bag, and somebody ahead of them who isn't waiting
      part(g, 'M-19 -5 C-8 -2.4 6 -2.4 21 -7 L23 7 C8 11.4 -8 11.6 -20 9Z', '#33232e', [], E);
      const hole = (y0, y1) => { for (let i = 0; i < 9; i++) { const x = -16.6 + i * 4.5, s = Math.sin((x + 19) / 42 * Math.PI) * 1.9 - (x + 19) / 42 * 1.6; stroke(g, `M${x} ${y0 + s} h1.2 M${x} ${y1 + s} h1.2`, '#fff0d2', 1.4); } }; hole(-3.2, 8);
      const run = (x, y, r, c, more) => at(g, x, y, r, () => { part(g, 'M-6 -4 H6 V4 H-6Z', '#ffe9b8', [], 0.1); more(); oval(g, 1.2, -2.3, 1.3, 1.3, c); stroke(g, 'M0.8 -1 L-0.4 1.2 L2 2 L1.6 3.6 M-0.4 1.2 L-2.4 2.8 M0.6 -0.4 L2.8 0.4', c, 1.2); });
      run(-12.4, 2.4, 0.13, '#7c1a2c', () => oval(g, -3, 2.6, 1.4, 1, '#c9a873')); run(1.2, 3, -0.02, '#2b2038', () => oval(g, -2.3, -0.4, 2.1, 1.9, '#8a7a52')); run(14.6, 1.2, -0.17, '#1d5fa8', () => oval(g, -3, -1.6, 1.4, 1, '#8f8197'));
    }
  }, { bossyhorn: 38, clapsign: 42, getaway: 40 });
})(globalThis);
