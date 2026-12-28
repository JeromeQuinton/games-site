// How a moment feels: loot that flies into the sack, a comic star behind a hit, and the reading of how smoothly the phone draws. Looks only, no rules.
(function (root) {
  const TAU = Math.PI * 2, INK = '#1c1019';
  // Loot leaps from where it lay into the sack, wherever the thief has run to by then.
  function fly(l, run, landed) {
    const x = l.x, y = l.y - (l.on ? 16 : 0), it = { ...l, x: 0, y: 0, on: false, bag: l.bag }, p = { x, y, t: 0, life: 0.34 };
    p.draw = (g, u) => {
      const e = u * u * (3 - 2 * u), tx = run.x - Math.cos(run.dir || 0) * 7, ty = run.y - 26, s = 1.15 - 0.65 * e;
      g.save(); g.translate(x + (tx - x) * e, y + (ty - y) * e - Math.sin(u * Math.PI) * 30); g.rotate((tx < x ? -1 : 1) * u * 2.4); g.scale(s, s); root.Scenery.item(g, it, 0); g.restore();
      if (u > 0.82 && !p.done) { p.done = true; if (landed) landed(); }
    };
    return p;
  }
  // A spiky star that pops up behind the word when something is hit.
  function star(x, y, size, fill = '#fff0b8', rim = '#d8342f') {
    const turn = Math.random() * TAU, long = Array.from({ length: 12 }, () => 0.86 + Math.random() * 0.28);
    const shape = (g, k) => { g.beginPath(); for (let i = 0; i < 24; i++) { const a = turn + i * TAU / 24, r = size * k * (i % 2 ? 0.62 : long[i >> 1]); g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.8); } g.closePath(); };
    return { x, y, t: 0, life: 0.42, draw(g, u) {
      const k = u < 0.18 ? 0.5 + u / 0.18 * 0.6 : 1.1 - (u - 0.18) * 0.12; g.save(); g.globalAlpha = u > 0.6 ? (1 - u) / 0.4 : 1; g.translate(x, y); g.lineJoin = 'round';
      shape(g, k); g.fillStyle = rim; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); shape(g, k * 0.72); g.fillStyle = fill; g.fill(); g.restore();
    } };
  }
  // How many pictures a second, on average and in the slowest twentieth. Long gaps (a call, another app) don't count.
  function pace(size = 480) {
    const gaps = []; let at = 0;
    return {
      add(ms) { if (ms > 0 && ms < 250) { gaps[at] = ms; at = (at + 1) % size; return at === 0; } return false; },
      read() { if (gaps.length < 90) return null; const s = [...gaps].sort((a, b) => a - b); const mean = Math.round(1000 / (s.reduce((a, b) => a + b, 0) / s.length)); return [mean, Math.min(mean, Math.round(1000 / s[Math.floor(s.length * 0.95)]))]; },
      clear() { gaps.length = at = 0; }
    };
  }
  root.Feel = { fly, star, pace };
})(typeof window === 'undefined' ? globalThis : window);
