// The chain-reaction floor's drawings, put in their places: called by scenery.js for the hotel, and silent on any other floor. The pictures are in chaos-art-a.js and chaos-art-b.js.
((root) => {
  if (!root.Chaos || !root.Scenery || !root.Deco) return; const S = root.Scenery, P = S.PLACES.hotel, was = { under: P.under, draw: P.draw }, A = root.ChaosArt = root.ChaosArt || {}, { oval } = root.Deco, PI = Math.PI;
  const at = (g, x, y, f) => { g.save(); g.translate(x, y); f(); g.restore(); }, of = run => run.floor.chaos, up = o => o.mode === 'idle' || o.mode === 'tell' ? 0 : o.mode === 'go' && o.secs ? 1 - Math.max(0, o.t) / o.secs : 1;
  // A hanging chandelier fades while anybody who matters is behind it.
  const hides = (run, o) => { const w = o.big ? 74 : 50, h = o.big ? 200 : 160, back = p => p && Math.abs(p.x - o.x) < w && p.y > o.y - h && p.y - 50 < o.y - (o.big ? 60 : 50); return back(run) || run.floor.guards.some(back); };
  // The last teaspoon: down from nowhere, two small bounces, and still.
  const spoon = (g, p, still) => { const t = p.t, fall = 0.35, z = still ? 0 : t < fall ? 190 * (1 - (t / fall) ** 2) : t < 0.6 ? Math.sin((t - fall) / 0.25 * PI) * 22 : t < 0.75 ? Math.sin((t - 0.6) / 0.15 * PI) * 8 : 0; g.save(); g.translate(p.x, p.y); g.globalAlpha = 0.35; oval(g, 0, 2, 11, 3, '#12080c'); g.globalAlpha = 1; g.translate(0, -z); g.rotate(still ? 0.4 : t < 0.75 ? 0.4 + (0.75 - t) * 14 : 0.4); for (const [w, c] of [[6.5, '#1c1019'], [3.4, '#e8eef2']]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(-4, 0); g.lineTo(15, 0); g.stroke(); g.fillStyle = c; g.beginPath(); g.ellipse(-9, 0, 6 + w / 3, 3.6 + w / 3, 0, 0, 7); g.fill(); } g.restore(); };
  // The door frame comes off the wall as you go and falls flat round you, and you are standing in the hole.
  const frame = (g, s, d, still) => {
    const u = Math.min(1, Math.max(0, (d.t - d.wait) / d.fall)), k = Math.cos(PI * (still ? (u < 1 ? 0 : 1) : u ** 2.4)), h = 78, w = 33, y0 = s.y - 22, Y = v => y0 - v * k * (k < 0 ? 0.95 : 1);
    const arch = (m, top) => { g.moveTo(s.x - m, Y(0)); g.lineTo(s.x - m, Y(top - m)); g.quadraticCurveTo(s.x - m, Y(top), s.x, Y(top)); g.quadraticCurveTo(s.x + m, Y(top), s.x + m, Y(top - m)); g.lineTo(s.x + m, Y(0)); g.closePath(); };
    g.save(); if (k < 0) { g.globalAlpha = 0.35; g.fillStyle = '#12080c'; g.beginPath(); g.ellipse(s.x, Y(h / 2) + 5, w + 8, h * 0.5 * -k + 5, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
    g.lineJoin = 'round'; g.beginPath(); arch(w, h); arch(w - 11, h - 13); g.lineWidth = 5; g.strokeStyle = '#1c1019'; g.stroke(); g.fillStyle = k < 0 ? '#8a5a2c' : '#d9a94a'; g.fill('evenodd'); g.beginPath(); arch(w - 5, h - 6); g.lineWidth = 2; g.strokeStyle = k < 0 ? '#5c3818' : '#ffe9a8'; g.stroke(); g.restore();
  };
  // Banquet tables, from the wedding, in place of the hotel's beds.
  for (let i = 0; i < 3; i++) P.blocks[20 + i] = (g, b, t) => (S.PLACES.wedding && S.PLACES.wedding.blocks[A.tables[i]] || P.blocks[i])(g, b, t);
  A.tables = A.tables || [0, 1, 2];
  P.under = (g, run, t, still, who) => {
    if (was.under) was.under(g, run, t, still, who); const C = of(run); if (!C) return;
    if (still) for (const p of [...run.floor.guards, ...(run.floor.rivals || []), ...(run.floor.mob || []), run.floor.owner]) if (p && p.pose && p.fly > 0) Object.assign(p.pose, { up: 0, spin: 0, flat: true }); // calm: straight down, no somersault
    for (const m of C.mess) if (A.mess && A.mess[m.kind]) at(g, m.x, m.y, () => A.mess[m.kind](g, m, t, still));
    // A chandelier's shadow is the warning: it darkens and draws in as the thing comes down.
    for (const o of C.things) if (o.kind === 'chandelier' && o.mode !== 'done') { const k = o.mode === 'idle' ? 0 : o.mode === 'tell' ? 0.4 + 0.4 * (1 - o.t / o.secs) : 1, r = o.big ? root.Chaos.T.grand : root.Chaos.T.drop; g.globalAlpha = 0.16 + 0.3 * k; oval(g, o.x, o.y, r * (o.big ? 0.8 : 0.72), r * (o.big ? 0.6 : 0.5), '#12080c'); g.globalAlpha = 1; if (k) { g.save(); g.globalAlpha = 0.85; g.strokeStyle = '#ffd95e'; g.lineWidth = 2.5; g.setLineDash([9, 7]); g.beginPath(); g.ellipse(o.x, o.y, r, r * 0.92, 0, 0, 7); g.stroke(); g.restore(); } }
  };
  P.draw = (g, add, run, t, still, who) => {
    if (was.draw) was.draw(g, add, run, t, still, who); const C = of(run); if (!C || !A.things) return;
    for (const o of C.things) {
      if (o.kind === 'screens') { const n = o.pts.length; o.pts.forEach((p, k) => add(p.y + (p.fall === 1 ? -30 : 4), () => at(g, p.x, p.y, () => A.screen && A.screen(g, p, k, o.dir, t, still)))); continue; }
      const f = A.things[o.kind]; if (!f) continue;
      if (o.kind === 'chandelier') { add(o.mode === 'done' ? o.y - 20 : 590 + o.y / 1000, () => { if (o.rope && A.rope) A.rope(g, o, t, still); at(g, o.x, o.y, () => { if (o.mode === 'idle' && hides(run, o)) g.globalAlpha = 0.42; f(g, o, t, still); }); }); continue; }
      add(o.y + (o.mode === 'done' ? -14 : 6), () => at(g, o.x, o.y, () => { f(g, o, t, still); if (o.loot && S.item) { g.translate(0, -42 - (o.mode === 'tell' && !still ? Math.abs(Math.sin(t * 26)) * 2 : 0)); g.scale(0.9, 0.9); S.item(g, { ...o.loot, x: 0, y: 0 }, t); } }));
    }
    const few = root.Feel && root.Feel.spare === false; // half the crumbs on a phone that is struggling
    for (const [i, b] of C.bits.entries()) if (!(few && i % 2) && A.bits && A.bits[b.kind]) add(b.y + 14, () => at(g, b.x, b.y - b.z, () => A.bits[b.kind](g, b, t, still)));
    if (C.spoon) add(C.spoon.y + 6, () => spoon(g, C.spoon, still)); if (C.door) add(700, () => frame(g, run.floor.stairs, C.door, still));
    if (A.hat) { for (const p of [...run.floor.guards, run.floor.owner]) if (p && p.hat > 0) add(p.y + 0.2, () => at(g, p.x, p.y, () => A.hat(g, p, t, still))); if (run.hat > 0 && !run.gone) add(run.y + 0.2 + (run.leap ? 60 : 0), () => at(g, run.x, run.y - (run.look ? run.look.h : 0), () => A.hat(g, { ...run, who }, t, still))); }
  };
  // Paints the kept pictures before they are wanted, a little at a time. now: finish at once.
  let timer = 0, brush = null; A.warm = (scale, now) => {
    clearTimeout(timer); if (!now && root.game && root.game.mode === 'play') { timer = setTimeout(() => A.warm(scale), 600); return 1; } // only on the stairs, never while somebody is running
    brush = brush || document.createElement('canvas').getContext('2d'); brush.setTransform(scale, 0, 0, scale, 0, 0);
    const left = (A.warmA ? A.warmA(brush, now ? 1e4 : 6) : 0) + (A.warmB ? A.warmB(scale, now ? 1e4 : 6) : 0); if (left > 0 && !now) timer = setTimeout(() => A.warm(scale), 30); return left;
  };
})(globalThis);
