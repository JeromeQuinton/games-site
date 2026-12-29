// Pictures for tougher heists: the detective, the mark on the spot they are walking to, and a star on an improved gadget. Pictures only; it reads the run and never changes it. Loaded after Deco.dress.
(function (root) {
  const S = root.Sprites, { part, stroke: L, grad, box, oval } = root.Deco, INK = '#1c1019', TAU = Math.PI * 2, P = (g, d, c, m = []) => part(g, d, c, m), eye = root.Deco.eye;
  function glass(g, x, y, k = 1, tilt = 0) { g.save(); g.translate(x, y); g.rotate(tilt); g.scale(k, k); L(g, 'M3.6 3.6 L10 10', INK, 5.4); L(g, 'M4.4 4.4 L9.6 9.6', '#a8672f', 3); oval(g, 0, 0, 6.4, 6.4, INK); oval(g, 0, 0, 5, 5, '#f0c766'); oval(g, 0, 0, 3.7, 3.7, '#cfeef2'); oval(g, -1.2, -1.4, 1.3, 1, '#ffffff'); g.restore(); }
  function sleuth(g, o) {
    const c0 = Math.cos(o.dir), s0 = Math.sin(o.dir), side = Math.abs(c0) > 0.72, u = !side && s0 < 0, a = Math.sin(o.t * (o.chase ? 17 : 7)) * o.m, c = side ? 5 : 0, coat = grad(g, -12, 0, 12, 0, '#e2bd7c', '#9a6c36');
    g.save(); if (side && c0 < 0) g.scale(-1, 1);
    for (const [k, l] of [[-1, a], [1, -a]]) { const x = side ? l * 7 : k * 4.4, y = -Math.max(0, side ? 0 : l) * 3; L(g, `M${k * 2.4} -14 L${x} ${-4 + y}`, k < 0 ? '#2b2433' : '#3a3144', 5.6); P(g, `M${x - 3.6} ${-4.6 + y} C${x + 3} ${-6 + y} ${x + 7} ${-3 + y} ${x + 6.6} ${0.6 + y} L${x - 3.6} ${0.6 + y}Z`, INK); }
    g.translate(0, -Math.abs(a) * 1.5); if (o.chase) g.rotate(side ? 0.16 : 0); else if (side && o.m) g.rotate(0.1);
    // A long belted coat, swinging as they walk.
    P(g, `M-9.6 -37 C-6 -39.6 6 -39.6 9.6 -37 C12 -28 11.4 -20 ${13 + a} -8 C6 -5.4 -6 -5.4 ${-13 + a} -8 C-11.4 -20 -12 -28 -9.6 -37Z`, coat, u ? [['M0 -20 V-7', '#6f4a22', 1.4]] : [[`M${c * 0.8} -33 V-7`, '#6f4a22', 1.4], [`M${c * 0.8 + 3.4} -29 v0.1 M${c * 0.8 + 3.4} -15 v0.1`, '#4a2f18', 2.6]]);
    L(g, 'M-11 -21.4 H11', '#7a4e24', 3.4); if (!u) box(g, c * 0.8 - 2.6, -23.6, 5.2, 4.6, 1, '#f0c766');
    if (side) { L(g, 'M1 -34 Q4 -27 11 -30', '#b98645', 5); oval(g, 12.4, -30.4, 2.8, 2.8, '#c98e66'); glass(g, 17, -36, 0.9, 1.5); } else { L(g, `M-9.6 -34 Q-14.4 -28 -12.8 ${-21 + a * 2}`, '#b98645', 5); oval(g, -12.8, -20 + a * 2, 2.7, 2.7, '#c98e66'); L(g, `M9.6 -34 Q15 -30 13 ${u ? -30 : -26}`, '#b98645', 5); oval(g, 13, u ? -31 : -26, 2.7, 2.7, '#c98e66'); if (!u) glass(g, 14.6, -31.6, 0.9, 1.4); }
    P(g, 'M-10 -47 C-11 -40 -6 -36.6 0 -36.6 C6 -36.6 11 -40 10 -47 C10 -56 -10 -56 -10 -47Z', u ? '#59606e' : '#d9a27c', u ? [] : [['M-10 -43 C-5 -38 5 -38 10 -42 L8 -35 L-8 -35Z', '#b57c56']]);
    P(g, u ? 'M-10.5 -40 L-8.6 -33 L8.6 -33 L10.5 -40 C5 -37 -5 -37 -10.5 -40Z' : `M-10 -39.6 L${c - 1} -33 L${c - 7} -30.4 C-11 -33 -11.4 -37 -10 -39.6Z M10 -39.6 L${c + 1} -33 L${c + 7} -30.4 C11 -33 11.4 -37 10 -39.6Z`, '#c9995a'); // the turned-up collar
    if (!u) { for (const k of [-1, 1]) { const x = c + k * (side ? 2.8 : 4.2); if (o.asleep) L(g, `M${x - 2.2} -46.4 Q${x} -44 ${x + 2.2} -46.4`, INK, 1.5); else eye(g, x, -46.2, 2.4, side ? 0.8 : 0, 0.2); } L(g, `M${c - 7} -50.4 L${c - 1.8} -49 M${c + 7} -50.4 L${c + 1.8} -49`, '#59606e', 1.8); oval(g, c + (side ? 5 : 0), -43, 2.4, 2, '#b57c56'); L(g, `M${c} -41 Q${c - 4} -42.6 ${c - 6.4} -39.4 M${c} -41 Q${c + 4} -42.6 ${c + 6.4} -39.4`, INK, 5); L(g, `M${c} -41 Q${c - 4} -42.6 ${c - 6.4} -39.4 M${c} -41 Q${c + 4} -42.6 ${c + 6.4} -39.4`, '#9aa3b2', 3); if (o.chase) oval(g, c, -37.4, 2.4, 1.5, '#5a0f1c'); }
    P(g, 'M-16 -51.6 C-12 -56 12 -56 16 -51.6 C12 -48 -12 -48 -16 -51.6Z', '#7a4c2a'); P(g, 'M-9.4 -52 C-11 -62 -7 -66 -2.6 -64.4 C-1 -63.2 1 -63.2 2.6 -64.4 C7 -66 11 -62 9.4 -52 C4 -50.6 -4 -50.6 -9.4 -52Z', grad(g, -10, 0, 10, 0, '#8a5a34', '#5a3820')); L(g, 'M-9.8 -53.4 C-4 -51.8 4 -51.8 9.8 -53.4', '#d92f45', 3);
    g.restore();
  }
  { const guard = S.guard; S.guard = (g, loc, o) => o.type === 'sleuth' ? sleuth(g, o) : guard(g, loc, o); }

  // On the floor, under everybody: a dotted line from the detective to the place where something was last taken. Shape says it, not only colour.
  function under(g, run, t, still) {
    const F = run.floor, c = F.clue; if (!c || !c.on || !F.sec) return; const s = F.guards.find(o => o.type === 'sleuth'); if (!s) return;
    g.save(); g.lineCap = 'round'; if (c.sent && s.path && s.path.length) { g.beginPath(); g.moveTo(s.x, s.y + 4); for (const p of s.path) g.lineTo(p.x, p.y + 4); g.setLineDash([1, 9]); if (!still) g.lineDashOffset = -t * 18; for (const [w, i] of [[6, '#241a26b0'], [3.4, '#ffe9a8']]) { g.lineWidth = w; g.strokeStyle = i; g.stroke(); } }
    g.restore();
  }
  // The mark itself goes over the furniture, since most loot sits on some.
  function over(g, run, t, still) {
    const F = run.floor, c = F.clue, k = still ? 0 : Math.sin(t * 5) * 1.6; if (!c || !c.on || !F.sec || !F.guards.some(o => o.type === 'sleuth')) return;
    g.save(); g.setLineDash([7, 5]); g.beginPath(); g.ellipse(c.x, c.y + 2, 19 + k, 12 + k * 0.6, 0, 0, TAU); for (const [w, i] of [[5, '#241a26d0'], [2.6, '#ffe9a8']]) { g.lineWidth = w; g.strokeStyle = i; g.stroke(); } g.setLineDash([]); glass(g, c.x - 2, c.y - 3, 1.05); g.restore();
  }
  // Corner star on an improved gadget. u: the size of the tool's own drawing, 23 either way.
  function star(g, fitted) { g.save(); g.translate(16, -15); g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 3.6 : 8, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.fillStyle = fitted ? '#ffd23f' : '#fff3d6'; g.fill(); g.restore(); }
  root.HeatArt = { sleuth, under, over, star, glass };
})(globalThis);
