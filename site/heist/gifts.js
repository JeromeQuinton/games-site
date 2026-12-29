// Surprises left in lost bags: the bow and tag on the bag, the three things that can be inside, and what they do while you carry them.
((root) => {
  const D = root.Deco, S = root.Sprites, { part, stroke, grad, gold, box, oval } = D, INK = '#1c1019', TAU = Math.PI * 2, CARD = '#fff3d6';

  // ---- on the bag: a ribbon round its neck, a big bow, and a gift tag with a question mark. 0,0 is where Scenery draws the bag.
  function bow(g, x, y, s = 1, tilt = 0) {
    g.save(); g.translate(x, y); g.rotate(tilt); g.scale(s, s);
    for (const k of [-1, 1]) part(g, `M${k} 1 C${k * 4} 4 ${k * 5} 8 ${k * 8} 10 L${k * 5} 10.6 L${k * 4} 13 C${k * 1.6} 9 ${k * 0.4} 5 0 1Z`, '#a01f3c', [], 1.1);
    for (const k of [-1, 1]) part(g, `M0 0 C${k * 3} -7 ${k * 11} -9 ${k * 12} -3 C${k * 12.6} 3 ${k * 5} 5 0 1Z`, k < 0 ? '#f0506c' : '#d6304f', [[`M${k * 2} 0 C${k * 5} -3 ${k * 8} -3 ${k * 9} -1.4 C${k * 8} 1.4 ${k * 5} 2 ${k * 2} 0Z`, '#8d1430'], [`M${k * 3} -3.6 C${k * 5} -6 ${k * 9} -6.4 ${k * 10.4} -4`, '#ffb3bf', 1.1]], 1.2);
    part(g, 'M-2.7 -2.4 Q0 -3.8 2.7 -2.4 L2.5 2.6 Q0 3.8 -2.5 2.6Z', '#f0506c', [['M-1.4 -1.8 L-1.4 1.8', '#ffc4ce', 1]], 1.1); g.restore();
  }
  function tag(g, t = 0) {
    stroke(g, 'M9 -9 Q13 -8 14 -4', INK, 2.2); stroke(g, 'M9 -9 Q13 -8 14 -4', '#fbe7b2', 1);
    g.save(); g.translate(14, -4.6); g.rotate(-0.22 + Math.sin(t * 2.2) * 0.1); part(g, 'M0 0 L5.4 4 L5.4 16 L-5.4 16 L-5.4 4Z', CARD, [['M5.4 3 L5.4 16 L-5.4 16 L-5.4 13.6 L3 13.6 L3 3Z', '#d9bd8c']], 1.3); oval(g, 0, 3.3, 1.1, 1.1, INK); g.fillStyle = '#a01f3c'; g.font = "400 10.5px 'Lilita One',sans-serif"; g.textAlign = 'center'; g.fillText('?', -0.2, 14); g.restore();
    bow(g, 0, -10, 0.92, -0.05);
  }

  // ---- the three things, in a box about 50 across with its middle at 0,0
  function chicken(g, squash = 0) { // a rubber chicken, held upside up, mouth wide open
    g.save(); g.scale(1 + squash * 0.16, 1 - squash * 0.14); const Y = grad(g, -10, -20, 12, 20, '#ffe48a', '#f7bf3a', '#c9831c');
    for (const k of [-1, 1]) { stroke(g, `M${k * 3.4} 13 Q${k * 6} 18 ${k * 4} 22`, INK, 5); stroke(g, `M${k * 3.4} 13 Q${k * 6} 18 ${k * 4} 22`, '#f08a2c', 2.8); part(g, `M${k * 4} 20.4 L${k * 10.4} 23.6 L${k * 6.6} 23.4 L${k * 7} 26.6 L${k * 3.4} 24 L${k * 0.4} 26 L${k * 2} 22Z`, '#f08a2c', [], 1.1); }
    part(g, 'M-5 -10 C-6 -2 -13 1 -12 9 C-11 16 -5 17 0 17 C5 17 11 16 12 9 C13 1 6 -2 5 -10Z', Y, [['M6 -8 C6 0 14 2 12 12 L0 18 C8 12 6 2 2 -8Z', '#b06f1a88'], ['M-7.4 5 C-9 8 -8 11 -6 12.6', '#fff6cf', 2]], 1.6);
    for (const k of [-1, 1]) part(g, `M${k * 8} 0 C${k * 14} 0 ${k * 17} 5 ${k * 15} 11 C${k * 13} 9.6 ${k * 11} 10 ${k * 9.4} 8.4Z`, k < 0 ? '#ffd35e' : '#dd9a28', [[`M${k * 10} 3 L${k * 13.6} 8`, '#a8651a', 1]], 1.4);
    part(g, 'M-6 -20 C-9 -25 -4 -27 -3 -23 C-3 -29 3 -29 2.6 -23.4 C5 -27 9 -24 6 -19Z', '#e23b4e', [['M-1 -26 L-1 -22', '#ff9aa6', 1.2]], 1.4);
    part(g, 'M-7.4 -14 C-8 -22 8 -22 7.4 -14 C8 -7 4 -6 0 -6 C-4 -6 -8 -7 -7.4 -14Z', Y, [['M-5 -17 C-4 -19 -2 -20 0 -20', '#fff6cf', 1.6]], 1.6);
    part(g, 'M-4 -12.4 L0 -15 L4 -12.4 L0 -10.6Z', '#f08a2c', [], 1.1); part(g, 'M-3.4 -11 Q0 -9 3.4 -11 L0 -4.8Z', '#8d1430', [], 1.1); part(g, 'M-1.6 -5 C-3.4 -1 -0.4 0 0 -2 C0.4 0 3.4 -1 1.6 -5Z', '#e23b4e', [], 1);
    for (const k of [-1, 1]) { oval(g, k * 3.6, -15.8, 2.8, 2.9, INK); oval(g, k * 3.6, -15.8, 2, 2.1, '#fffdf4'); oval(g, k * 3, -15.4, 0.9, 1, INK); } g.restore();
  }
  function fish(g, t = 0, lines = true) {
    if (lines) wisps(g, 0, -8, t, 3, 11, 13); g.save(); g.translate(0, 5); g.rotate(-0.16);
    part(g, 'M13 0 C18 -3 21 -10 26 -10 C24 -4 24 3 26 9 C20 9 17 3 13 1Z', '#4f8797', [['M16 0 L24 -7 M16 0.6 L24 6', '#9fd0d6', 1.1]], 1.5); part(g, 'M-6 -8 C-2 -15 7 -14 10 -7Z', '#4f8797', [['M-1 -8 L1 -12 M4 -8 L5.4 -11.4', '#9fd0d6', 1.1]], 1.4);
    part(g, 'M-24 1 C-18 -10 2 -12 16 0 C4 11 -16 11 -24 1Z', grad(g, 0, -10, 0, 9, '#9fd6d4', '#6aa7b2', '#dfeee0'), [['M-10 -8 C-7 -3 -7 4 -10 8', '#2f6472', 1.6], ['M-26 4 C-10 12 6 10 18 0 L10 14 L-20 14Z', '#fff6e266'], ['M-3 -4 q3 2 0 4 M3 -4 q3 2 0 4 M9 -3 q2.6 2 0 4 M0 1 q3 2 0 4 M6 1 q3 2 0 4', '#3f7a88', 1.1], ['M-17 -6 C-8 -10 2 -9 8 -5', '#e9fbf6', 1.5]], 1.6);
    stroke(g, 'M-18.6 -4.6 l4 4 m0 -4 l-4 4', INK, 1.7); stroke(g, 'M-23 2.4 q3 0.4 4.4 2.4', INK, 1.3); g.restore();
  }
  // Wavy lines that rise and fade. n of them, about x,y, half width w, height h.
  function wisps(g, x, y, t, n, w, h) { for (let i = 0; i < n; i++) { const X = x + (n > 1 ? (i / (n - 1) * 2 - 1) * w : 0), u = (t * 0.55 + i * 0.37) % 1, Y = y - u * 7, a = Math.sin((0.12 + u * 0.88) * Math.PI), d = `M${X} ${Y} c-4 ${-h * 0.25} 4 ${-h * 0.4} 0 ${-h * 0.62} c-3 ${-h * 0.2} 2 ${-h * 0.3} 0 ${-h * 0.4}`, was = g.globalAlpha; const p = new Path2D(d); g.globalAlpha = was * a; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 4.2; g.stroke(p); g.strokeStyle = '#b6e05a'; g.lineWidth = 2.3; g.stroke(p); g.globalAlpha = was; } }

  // A cut-out of the thief: printed on card, with a cream edge and a fold down the middle. Painted once for each thief and size.
  const kept = new Map(), HW = 46, UP = 100, DN = 10;
  function cut(who, s) {
    const id = who + s; let c = kept.get(id); if (c) return c; const make = () => { const q = document.createElement('canvas'); q.width = Math.ceil(HW * 2 * s); q.height = Math.ceil((UP + DN) * s); return q; }, raw = make(), k = raw.getContext('2d'); c = make();
    k.setTransform(s, 0, 0, s, HW * s, UP * s); k.scale(0.96, 0.96); S.thief(k, who, { face: 'down', m: 0, t: 0.4, w: 0 }); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-atop'; k.fillStyle = '#f3dcae40'; k.fillRect(0, 0, raw.width, raw.height); k.fillStyle = '#3a182018'; k.fillRect(raw.width / 2, 0, raw.width, raw.height);
    const shade = c0 => { const q = make(), z = q.getContext('2d'); z.drawImage(raw, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = c0; z.fillRect(0, 0, q.width, q.height); return q; }, z = c.getContext('2d'); for (const [c0, r, dx] of [[INK, 4.6, 0], ['#c9a566', 3.6, 1], [CARD, 3.4, 0]]) { const q = shade(c0); for (let i = 0; i < 20; i++) z.drawImage(q, Math.cos(i / 20 * TAU) * r * s + dx * s, Math.sin(i / 20 * TAU) * r * s + dx * s); } z.drawImage(raw, 0, 0);
    z.setTransform(s, 0, 0, s, HW * s, UP * s); z.globalAlpha = 0.5; stroke(z, 'M0.4 -52 V-2', '#a8854c', 0.7); kept.set(id, c); if (kept.size > 6) kept.delete(kept.keys().next().value); return c;
  }
  function coil(g, h) { const n = 4; let d = 'M-7 0'; for (let i = 0; i < n; i++) { const y = -h * (i + 0.5) / n, z = -h * (i + 1) / n; d += ` Q0 ${y + 3} 7 ${y} Q0 ${y - 3} -7 ${z}`; } const p = new Path2D(d); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 4.4; g.stroke(p); g.strokeStyle = '#e8c06a'; g.lineWidth = 2.3; g.stroke(p); }
  // Springs up out of the bag, overshoots, then wobbles where it stands.
  function paper(g, who, age, scale, still) {
    const u = Math.min(1, age / 0.42), up = still ? 1 : age > 0.42 ? 1 : 1 - Math.pow(1 - u, 3) * Math.cos(u * 9), h = 9 + (still ? 0 : Math.max(0, 1 - age / 0.7) * 16), lean = still ? 0 : Math.sin(age * 13) * 0.2 * Math.exp(-age * 1.1), s = Math.max(1, Math.round(scale * 10) / 10);
    oval(g, 0, 2, 15, 5, '#00000045'); box(g, -10, -2, 20, 5, 2, INK); box(g, -8.6, -1, 17.2, 2.8, 1.2, '#c8964a'); g.save(); g.rotate(lean); coil(g, h); g.translate(0, -h + 2); g.scale(1, Math.max(0.06, up)); g.drawImage(cut(who, s), -HW, -UP, HW * 2, UP + DN); g.restore();
  }
  function thing(g, kind, who = 'magpie', t = 0) { g.save(); if (kind === 'toy') { g.translate(0, 1); g.scale(0.92, 0.92); chicken(g); stroke(g, 'M-19 -16 l-4 -3 M-20 -10 h-4.6 M19 -16 l4 -3 M20 -10 h4.6', '#fff3cf', 2); } else if (kind === 'fish') { g.translate(-1, 5); fish(g, t || 0.9); } else { { const k = { magpie: 0.62, velvet: 0.6, pocket: 0.66, dapper: 0.6, biscuit: 0.76, nan: 0.68, flourish: 0.6 }[who] || 0.62; g.translate(0, 25); g.scale(k, k); } paper(g, who, 9, g.getTransform().a > 1.95 ? 4 : 2, true); } g.restore(); }

  // A guard holding their nose: a gloved hand up at the face. Nothing to see from behind.
  function pinch(g, dir) {
    const c = Math.cos(dir), s = Math.sin(dir), side = Math.abs(c) > 0.62; if (!side && s < 0) return; g.save(); if (side && c < 0) g.scale(-1, 1); g.translate(side ? 11 : 0.6, side ? -42 : -42);
    part(g, 'M4 15 C8 11 8 6 5 2 L-1 4 C1 8 0 11 -3 14Z', '#fff6e2', [['M7 14 C9 9 8 5 6 3', '#cbb88f', 2]], 1.3); part(g, 'M-3.4 -3 C-1 -5 1 -4 2 -2 C6 -3 8 0 7 3 C5 6 0 6 -1 3 C-3 3 -4.4 0 -3.4 -3Z', '#fffdf4', [['M2 -2 C2.6 0 1 2 -1 3 M4 0.6 L6.4 0', '#a9966e', 1]], 1.3); g.restore();
  }

  // ---- in the building
  function draw(g, add, run, who, t, still) {
    const F = run.floor, P = root.Core.GIFTS, d = F.double; if (d) add(d.y, () => { g.save(); g.translate(d.x, d.y + 6); paper(g, who, P.paper.secs - d.left, g.getTransform().a, still); g.restore(); });
    if (!run.gone && root.Core.packed(run, 'fish')) add(run.y + 62, () => wisps(g, run.x, run.y - 66, still ? 0.8 : t, 3, 12, 14));
    for (const q of F.guards) if (q.pong > 0) add(q.y + 1, () => { g.save(); g.translate(q.x, q.y + 6); pinch(g, q.dir); wisps(g, 0, -70, still ? 0.8 : t * 1.6, 2, 9, 12); g.restore(); });
  }
  // The toy, popping up for a moment over the bag as it squeaks. For the list of passing effects: u goes from 0 to 1.
  const squeak = (x, y, still) => ({ x, y, t: 0, life: 0.7, draw(g, u) { g.save(); g.globalAlpha = u > 0.75 ? (1 - u) * 4 : 1; g.translate(x, y - (still ? 14 : Math.sin(Math.min(1, u * 1.7) * Math.PI / 2) * 16)); g.scale(0.8, 0.8); chicken(g, still ? 0 : Math.sin(u * 22) * (1 - u) * 1.6); g.restore(); } });
  // What was in the bag, held up over the thief for a moment.
  const found = (kind, who, x, y, still) => ({ x, y, t: 0, life: 1.5, draw(g, u) { const k = still ? 1 : Math.min(1, u * 9) * (1 + 0.25 * Math.max(0, 1 - u * 6)); g.save(); g.globalAlpha = u > 0.85 ? (1 - u) / 0.15 : 1; g.translate(x, y); g.scale(k, k); oval(g, 0, 0, 27, 27, INK); oval(g, 0, 0, 25, 25, '#e3b768'); oval(g, 0, 0, 22.6, 22.6, '#154652'); g.scale(0.72, 0.72); thing(g, kind, who, u * 1.5); g.restore(); } });
  root.Gifts = { pinch, tag, bow, thing, paper, draw, squeak, found, wisps };
})(globalThis);
