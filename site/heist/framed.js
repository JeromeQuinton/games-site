// The dreadful portrait: a very grand, very cross ancestor in a gilt frame. As loot, and held up with a thief behind it.
((root) => {
  const D = root.Deco, S = root.Sprites, { part, stroke, grad, gold, glow, box, oval } = D, INK = '#1c1019', TAU = Math.PI * 2;
  // 40 by 56, middle at 0,0. held: the painted eyes are cut out, ready for somebody else's. looks: how worn it is.
  function picture(g, held, looks = 0) {
    part(g, 'M-20 -27 Q-20 -29 -18 -29 H18 Q20 -29 20 -27 V27 Q20 29 18 29 H-18 Q-20 29 -20 27Z', gold(g, -20, -29, 20, 29), [['M-20 29 L-13 21 H13 L20 29Z', '#6b431b99'], ['M20 -29 L13 -22 V21 L20 29Z', '#7a522666'], ['M-18 27 V-27 H17', '#fff3cf', 1.6], ['M-15.6 23.6 V-24.4 H15.6', '#8d5f2a', 1]], 1.3);
    for (const y of [-14, -4, 6, 16]) for (const k of [-1, 1]) oval(g, k * 17.2, y, 1.1, 1.8, k < 0 ? '#fbe7b2' : '#c8964a');
    box(g, -13.6, -22.6, 27.2, 44.4, 1, INK); g.save(); g.beginPath(); g.rect(-12.6, -21.6, 25.2, 42.4); g.clip();
    g.fillStyle = grad(g, -12, -20, 12, 22, '#2f6a5c', '#1b4a48', '#0d2830'); g.fillRect(-13, -22, 26, 44); glow(g, -5, -12, 20, '255,214,140', 0.42);
    // shoulders, sash and medals
    part(g, 'M-15 23 C-15 12 -9 7 0 7 C9 7 15 12 15 23Z', grad(g, -13, 6, 13, 22, '#a8283f', '#7c1a2c', '#4a0f1c'), [['M-12 12 L10 24 L4 24 L-15 15Z', '#e3b768'], ['M-11 13 L5 22', '#fff0c0', 0.9]], 1.2); for (const [x, c] of [[6, '#fbe7b2'], [10, '#8ff0ea']]) { oval(g, x, 15.6, 1.9, 1.9, INK); oval(g, x, 15.6, 1.3, 1.3, c); }
    // ruff
    part(g, 'M-10 9 C-12 5 -8 3 -6 5 C-4 2 4 2 6 5 C8 3 12 5 10 9 C11 12 6 13 4 11 C2 13 -2 13 -4 11 C-6 13 -11 12 -10 9Z', '#fbf5ea', [['M-7 10 L-5 6 M-2 11 L-1.4 6 M3 11 L2.6 6 M8 10 L6 6', '#a99f8c', 1]], 1.1);
    // hair, head, whiskers
    part(g, 'M-9 -6 C-13 -10 -12 -18 -7 -18 C-4 -21 4 -21 7 -18 C12 -18 13 -10 9 -6Z', '#d9d3cf', [['M-9 -9 C-10 -13 -8 -16 -5 -16 M9 -9 C10 -13 8 -16 5 -16', '#8a8088', 1.2]], 1.1);
    part(g, 'M-8.4 -8 C-8.6 -17 8.6 -17 8.4 -8 C9 0 6 8 0 8 C-6 8 -9 0 -8.4 -8Z', grad(g, -8, -14, 8, 8, '#ffd9b0', '#eaa87c', '#c47a56'), [['M8 -14 C4 -4 4 4 2 9 L10 9Z', '#a85a3c44'], ['M-5 -13 Q0 -15 5 -13', '#fff0d4', 1.2]], 1.1);
    for (const k of [-1, 1]) part(g, `M${k * 8.6} -7 C${k * 12.6} -3 ${k * 12.4} 5 ${k * 7.6} 7.6 C${k * 5.4} 6 ${k * 5.4} 2 ${k * 7} -1Z`, k < 0 ? '#f4efe8' : '#cfc8c6', [[`M${k * 9.6} -2 C${k * 10.6} 2 ${k * 9.4} 5 ${k * 7.6} 6`, '#8a8088', 0.9]], 1);
    // nose, a turned-down mouth under a turned-down moustache
    part(g, 'M-1.8 -7 L1.4 -7 L2.8 -1.6 C2 0 -2 0 -3 -1.4Z', '#e58a6a', [['M-1 -6 L-1.4 -2', '#ffd9b0', 1]], 0); part(g, 'M0 0 C-2 -1.4 -6 0 -7.4 4 C-5 3.4 -2 3.6 0 1.8 C2 3.6 5 3.4 7.4 4 C6 0 2 -1.4 0 0Z', '#f4efe8', [['M1 1.4 C3 2 5 2.4 7 4', '#a99fa6', 1]], 0.9); stroke(g, 'M-2.6 5.8 Q0 4 2.6 5.8', '#5a1a1c', 1.3);
    for (const k of [-1, 1]) if (held) oval(g, k * 4.5, -7.2, 3.9, 3.5, INK); else { oval(g, k * 4.3, -7, 2.9, 2.2, '#fffdf4'); oval(g, k * 4.3 - 0.4, -6.6, 1.3, 1.4, INK); }
    stroke(g, held ? 'M-9 -13.4 L-1.8 -10.4 M9 -13.4 L1.8 -10.4' : 'M-8.6 -12 L-1.6 -8.8 M8.6 -12 L1.6 -8.8', '#2a1a20', held ? 2.2 : 2.4);
    g.fillStyle = grad(g, -13, -22, 13, 22, '#ffffff2e', '#ffffff00', '#ffffff00'); g.fillRect(-13, -22, 26, 44);
    if (looks > 0) stroke(g, 'M12 -21 L7 -16 L9 -12', '#0a1a20', 1); if (looks > 1) stroke(g, 'M-12 12 L-6 14 L-8 19', '#0a1a20', 1.1); if (looks > 2) { stroke(g, 'M12 4 L6 9 L8 14 L3 20', '#0a1a20', 1.2); part(g, 'M-13 -22 L-5 -22 L-13 -13Z', '#c9b48a', [], 1); }
    g.restore();
    // crest, corners and a name nobody reads
    part(g, 'M-9 -27 C-8 -33 -3 -32 0 -36 C3 -32 8 -33 9 -27Z', gold(g, -9, -36, 9, -26), [], 1.1); oval(g, 0, -30, 2, 2, '#c22f47'); oval(g, -0.6, -30.6, 0.7, 0.7, '#ffd9d9'); for (const x of [-18, 18]) for (const y of [-27, 27]) { oval(g, x, y, 4, 4, INK); oval(g, x, y, 3.1, 3.1, '#d9a856'); oval(g, x - 0.8, y - 0.9, 1.3, 1.3, '#fff3cf'); }
    box(g, -7, 23.4, 14, 4.4, 1, '#5a3818'); box(g, -4.6, 25, 9.2, 1.2, 0.6, '#fbe7b2');
  }
  // On the floor, on a shelf, in a list.
  function loot(g) { g.save(); g.translate(0, -4.5); g.rotate(0.05); g.scale(0.65, 0.65); picture(g, false); g.restore(); }

  // Held up. Everything but the eyes is painted once for each thief, bag, amount of wear and size.
  const kept = new Map(), HW = 50, UP = 100, DN = 14, TILT = [0, 0.05, -0.08, 0.13, -0.17], MID = -38, GLOVE = { velvet: '#4b2a6b', biscuit: '#c98a4a', nan: '#d9587f', pocket: '#d0682c', flourish: '#fffdf6' };
  function still(who, w, looks, s) {
    const id = [who, w, looks, s, root.Outfits ? root.Outfits.worn[who] || '' : ''].join(); let c = kept.get(id); if (c) return c; const make = () => { const q = document.createElement('canvas'); q.width = Math.ceil(HW * 2 * s); q.height = Math.ceil((UP + DN) * s); return q; }, raw = make(), k = raw.getContext('2d'); c = make();
    k.setTransform(s, 0, 0, s, HW * s, UP * s); S.thief(k, who, { face: 'down', m: 0, t: 0.4, w }); k.translate(0, MID); k.rotate(TILT[looks]); picture(k, true, looks);
    for (const x of [-1, 1]) { for (let i = 0; i < 3; i++) { oval(k, x * 18.6, 3 + i * 4.2, 4.6, 2.7, INK); oval(k, x * 18.6, 3 + i * 4.2, 3.7, 1.9, GLOVE[who] || '#3d2d46'); oval(k, x * 18.6 - 1.2, 2.4 + i * 4.2, 1.4, 0.7, '#ffffff66'); } }
    if (D.on) D.ink(c, raw, 1.05, '#ffe9b8', s); else c = raw; kept.set(id, c); if (kept.size > 14) kept.delete(kept.keys().next().value); return c;
  }
  // o: w weight of the bag, looks so far, t the time, at the way the eyes point (nothing: dead ahead), up 0 to 1 while it is being raised.
  function held(g, who, o, scale = 2) {
    const s = Math.max(1, Math.round(scale * 20) / 20), looks = Math.min(TILT.length - 1, o.looks || 0), t = o.t || 0, up = o.up ?? 1; g.save(); g.translate(0, (1 - up) * 10); g.scale(1, 0.82 + 0.18 * up); g.drawImage(still(who, Math.round(Math.sqrt(o.w || 0)) ** 2, looks, s), -HW, -UP, HW * 2, UP + DN);
    g.translate(0, MID); g.rotate(TILT[looks]); const shut = o.t !== undefined && t % 2.6 < 0.13, dx = o.at === undefined || o.at === null ? 0 : Math.cos(o.at) * 1.6, dy = o.at === undefined || o.at === null ? 0 : Math.sin(o.at) * 1.2;
    for (const k of [-1, 1]) { const x = k * 4.5; if (shut) { oval(g, x, -7.2, 3.4, 3, '#e0a57e'); stroke(g, `M${x - 3} -6.4 Q${x} -4.6 ${x + 3} -6.4`, INK, 1.1); } else { oval(g, x, -7.2, 3.3, 3, '#fffdf4'); oval(g, x + dx, -7.1 + dy, 1.6, 1.7, INK); oval(g, x + dx - 0.5, -7.8 + dy, 0.55, 0.55, '#fff'); } }
    g.restore();
  }
  // What to draw for a run: the eyes follow the nearest guard who is up and about, and wander when nobody is near.
  function pose(run, t, still0) {
    let best = null, d = 230; for (const q of run.floor.guards) { const e = Math.hypot(q.x - run.x, q.y - run.y); if (q.mode !== 'sleep' && e < d) { best = q; d = e; } }
    return { w: root.Core.weight(run.load), looks: run.framed.looks, t, up: still0 ? 1 : Math.min(1, (run.hold - root.Core.FRAME.up) / 0.14), at: best ? Math.atan2(best.y - run.y, best.x - run.x) : Math.sin(t * 0.7) > 0 ? 0 : Math.PI };
  }
  root.Framed = { picture, loot, held, pose };
})(globalThis);
