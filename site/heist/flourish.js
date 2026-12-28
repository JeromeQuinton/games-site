// Flourish's stage business: the double, the puff of cards, the swap, the button and the getaway. Looks only: the rules are in core.js, the thief's own drawing is in cast.js.
((root) => {
  const S = root.Sprites, { part, oval, box, stroke: L } = root.Deco, C = root.Core, TAU = Math.PI * 2, INK = '#1c1019', LIME = '#b6f36a', RED = '#d92f45', P = (g, d, c, m = [], w = 0) => part(g, d, c, m, w);
  // A playing card, big enough to read as one: even ones face up, odd ones with the lime back.
  const SUIT = ['M0 4 C-7 -1 -4 -6 0 -2.6 C4 -6 7 -1 0 4Z', 'M0 -5 L3.6 0 L0 5 L-3.6 0Z'];
  function card(g, x, y, turn, i, s = 1, flip = 1) { g.save(); g.translate(x, y); g.rotate(turn); g.scale(s * (Math.abs(flip) < 0.15 ? 0.15 : flip), s); box(g, -6.6, -8.6, 13.2, 17.2, 2.6, INK); box(g, -5.4, -7.4, 10.8, 14.8, 1.8, i % 2 ? '#3b3290' : '#fffaf0'); if (i % 2) { g.strokeStyle = LIME; g.lineWidth = 1.4; g.strokeRect(-3.4, -5.4, 6.8, 10.8); } else { g.fillStyle = i % 4 ? INK : RED; g.fill(new Path2D(SUIT[i % 4 ? 1 : 0])); } g.restore(); }
  // Cards thrown outwards from a spot. Still: they only fade, and nothing flies. Open: no cloud, so you can see who has arrived.
  function puff(x, y, n = 14, still = false, open = false) {
    const c = Array.from({ length: n }, (_, i) => ({ a: i / n * TAU + Math.random() * 0.4, r: 34 + Math.random() * 38, spin: (Math.random() - 0.5) * 9 })), clouds = Array.from({ length: 7 }, (_, i) => ({ a: i / 7 * TAU, r: 15 + i % 3 * 5 }));
    return { x, y, t: 0, life: 0.75, draw(g, u) {
      const e = still ? 0.7 : 1 - (1 - u) ** 3; g.save(); g.translate(x, y - 24); g.globalAlpha = Math.max(0, 1 - u * 1.7); if (!open) for (const q of clouds) oval(g, Math.cos(q.a) * q.r * (0.5 + e), Math.sin(q.a) * q.r * (0.6 + e * 0.8), 14 * (1 - u * 0.4), 13 * (1 - u * 0.4), '#fffaf0');
      g.globalAlpha = u > 0.65 ? (1 - u) / 0.35 : 1; c.forEach((q, i) => card(g, Math.cos(q.a) * q.r * e, Math.sin(q.a) * q.r * e * 0.85 + (still ? 0 : u * u * 26), q.spin * (still ? 0.2 : u), i, 0.92, still ? 1 : Math.cos(u * 9 + i))); g.restore();
    } };
  }
  // The swap: two ribbons of cards cross between the two spots, so the eye is taken to where you now are.
  function cross(from, to, still = false) {
    const dx = to.x - from.x, dy = to.y - from.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, bow = Math.min(46, d * 0.3), at = (u, k) => ({ x: from.x + dx * u + nx * bow * k * Math.sin(u * Math.PI), y: from.y - 22 + dy * u + ny * bow * k * Math.sin(u * Math.PI) });
    return { x: to.x, y: to.y, t: 0, life: 0.5, draw(g, u) {
      g.save(); g.lineCap = 'round'; const go = still ? 1 : Math.min(1, u * 1.9), a = 1 - u;
      for (const k of [1, -1]) { g.beginPath(); for (let i = 0; i <= 18; i++) { const q = at(go * i / 18, k), p = k > 0 ? q : at(1 - go * i / 18, k); i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); } g.globalAlpha = a * 0.9; g.strokeStyle = INK; g.lineWidth = 9 * a + 1; g.stroke(); g.strokeStyle = k > 0 ? LIME : '#fffaf0'; g.lineWidth = 6 * a + 0.5; g.stroke(); }
      g.globalAlpha = Math.min(1, a * 1.6); if (!still) for (let i = 0; i < 6; i++) { const v = Math.max(0, go - i * 0.09), p = at(v, 1), q = at(1 - v, -1); card(g, p.x, p.y, u * 14 + i, i, 0.8); card(g, q.x, q.y, -u * 14 - i, i + 1, 0.7); }
      const r = 20 + 34 * (still ? 0.5 : u); g.globalAlpha = a; g.lineWidth = 5 * a + 1; g.strokeStyle = LIME; g.beginPath(); g.ellipse(to.x, to.y + 4, r, r * 0.5, 0, 0, TAU); g.stroke(); g.restore();
    } };
  }
  // On the floor under the double: the exact spot you will land on, and how long is left. Dots lead there from your feet when a second press would work.
  function under(g, run, t, still) {
    const F = run.floor, w = F.twin; if (!w) return; const can = C.canSwap(run), k = Math.max(0, w.left / w.secs), beat = still ? 0 : Math.sin(t * 7) * 1.4; g.save();
    if (can && !w.done) { const dx = w.x - run.x, dy = w.y - run.y, d = Math.hypot(dx, dy), n = Math.floor((d - 34) / 13); for (let i = 0; i <= n; i++) { const u = (18 + i * 13 + (still ? 0 : t * 26 % 13)) / d; if (u * d > d - 18) break; oval(g, run.x + dx * u, run.y + 4 + dy * u, 3.6, 2.8, INK); oval(g, run.x + dx * u, run.y + 4 + dy * u, 2.3, 1.7, LIME); } }
    g.translate(w.x, w.y + 5); const ring = (rx, a, b, c, lw) => { g.beginPath(); g.ellipse(0, 0, rx, rx * 0.52, 0, a, b); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); };
    if (w.done) { g.globalAlpha = 0.6; ring(18, 0, TAU, '#fffaf0', 2); } else { oval(g, 0, 0, 22 + beat, 11.6 + beat * 0.5, can ? '#b6f36a55' : '#ffffff22'); ring(22 + beat, 0, TAU, INK, 6.5); ring(22 + beat, 0, TAU, '#6f7f5a', 3.4); ring(22 + beat, -Math.PI / 2, -Math.PI / 2 + TAU * k, can ? LIME : '#fffaf0', 3.8); }
    g.restore();
  }
  // The double itself: arms wide, very pleased, and slightly too still. Cards go round it so it's never mistaken for you.
  function twin(g, run, who, t, still) {
    const w = run.floor.twin; if (!w) return; const born = w.secs - w.left, rise = w.done || still ? 1 : Math.min(1, born * 7), last = w.left < 0.5 ? w.left / 0.5 : 1, orbit = still ? 0 : t * 2.6, cards = front => { for (let i = 0; i < 5; i++) { const a = orbit + i * TAU / 5, y = Math.sin(a); if (y > 0 === front) card(g, Math.cos(a) * 25, -30 + y * 8, Math.sin(a + 1) * 0.5, i, 0.74 + y * 0.14, still ? 1 : 0.5 + 0.5 * Math.abs(Math.cos(a * 0.5 + i))); } };
    g.save(); g.translate(w.x, w.y + 6); oval(g, 0, 0, 13, 5.5, '#00000050'); g.globalAlpha = last; if (!w.done) cards(false);
    g.save(); g.scale(1 + (1 - rise) * 0.5, Math.max(0.05, rise)); if (w.met.length && !still) g.rotate(Math.sin(t * 30) * 0.05); S.thief(g, who, { key: w, face: 'down', m: 0, t: 0, w: 0 }); g.restore();
    if (!w.done) cards(true); g.globalAlpha = 1; g.restore();
  }
  // Two card-coloured arrows chasing each other: this is a swap. go: your double is out, so the next press is the swap.
  function button(g, go) {
    if (go) { for (const k of [1, -1]) { g.save(); g.scale(k, k); L(g, 'M-14 -2 C-14 -15 4 -18 10 -9', INK, 9); L(g, 'M-14 -2 C-14 -15 4 -18 10 -9', k > 0 ? LIME : '#fffaf0', 5.4); P(g, 'M4 -5 L17 -3 L14 -16Z', k > 0 ? LIME : '#fffaf0', [], 2); g.restore(); } return; }
    card(g, -9, 1, -0.38, 1, 1.35); card(g, 9, 1, 0.38, 0, 1.35); g.save(); g.translate(0, -12); P(g, 'M0 -7 L1.8 -1.8 L7 0 L1.8 1.8 L0 7 L-1.8 1.8 L-7 0 L-1.8 -1.8Z', '#ffd666', [], 1.4); g.restore();
  }
  const was = S.power; S.power = (g, id) => id === 'swap' || id === 'swap-go' ? button(g, id === 'swap-go') : was(g, id);
  // The plain drawing, used only when the painted look is off.
  S.LOOK.flourish = { ...S.LOOK.dapper, draw: (g, p) => root.Cast.thieves.flourish(g, { face: p.face, m: p.m, t: p.t, w: 0 }) };
  // Leaves on a card the size of a rug, standing up, as if the whole roof had paid to watch.
  S.AWAY.flourish = (g, t, w) => {
    const f = Math.sin(t * 5) * 2.4; for (let i = 0; i < 4; i++) { const u = (t * 0.8 + i / 4) % 1; card(g, -34 - u * 62, -4 + Math.sin(i * 7 + t * 3) * 9 + u * 10, t * 4 + i, i, 0.95 * (1 - u * 0.6)); }
    P(g, `M-36 ${-6 - f} Q-12 ${-1 + f} 6 ${-6} T38 ${-9 + f} L30 ${4 + f} Q12 ${8} -4 ${6 + f} T-44 ${6 - f}Z`, '#fffaf0', [[`M-34 ${-2 - f} Q-12 ${3 + f} 6 -2 T32 ${-5 + f}`, RED, 2.2]], 2.6); P(g, `M-26 ${1 - f} C-32 ${-3 - f} -28 ${-6 - f} -25 ${-3 - f} C-22 ${-6 - f} -18 ${-3 - f} -26 ${1 - f}Z`, RED); g.translate(0, -3 + f * 0.3); S.thief(g, 'flourish', { face: 'side', m: 0.35, t, w });
  };
  root.Flourish = { puff, cross, under, twin, button, card };
})(globalThis);
