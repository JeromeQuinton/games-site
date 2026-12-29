// The first thing anybody sees: a little life on the title picture, and the way out shown on the very first floor. Looks only: reads the run, never changes it.
((root) => {
  const TAU = Math.PI * 2, { sin, cos, max, min, hypot, ceil } = Math, INK = '#1c1019', sheet = (w, h) => { const c = document.createElement('canvas'); c.width = max(1, ceil(w)); c.height = max(1, ceil(h)); return c; };
  const spare = () => !(root.Feel && root.Feel.spare === false), hash = n => { const s = sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  let soft = null; const glow = (g, x, y, r, a) => { if (a <= 0.01) return; if (!soft) { soft = sheet(64, 64); const k = soft.getContext('2d'), q = k.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,214,130,1)'); q.addColorStop(0.4, 'rgba(255,190,96,.42)'); q.addColorStop(1, 'rgba(255,176,86,0)'); k.fillStyle = q; k.fillRect(0, 0, 64, 64); } g.globalAlpha = min(1, a); g.drawImage(soft, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };

  // On the title picture, in its own 400 by 800: dust in the light of the big window, both candles breathing, and now and then a gleam across the gold.
  let plate = null;
  function title(g, t, still) {
    if (still || !spare()) return; g.save(); g.globalCompositeOperation = 'lighter';
    for (const [x, p] of [[28, 0], [372, 2.1]]) glow(g, x, 486, 44 + 4 * sin(t * 2.3 + p), 0.2 + 0.07 * sin(t * 5.1 + p) + 0.05 * sin(t * 8.3 + p * 2));
    for (let i = 0; i < 16; i++) { const u = (t / (13 + 9 * hash(i)) + hash(i + 40)) % 1, x = 120 + 160 * hash(i + 80) + 14 * sin(t * 0.5 + i), y = 500 - u * 300; glow(g, x, y, 2 + 2.4 * hash(i + 9), 0.75 * sin(u * Math.PI)); } g.restore();
    const u = (t % 7) / 1.1; if (u < 1) { const w = 330, h = 170; if (!plate) plate = sheet(w, h); const k = plate.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, w, h); k.textAlign = 'center'; k.fillStyle = '#fff';
      const word = (s, x, y, size, most) => { k.font = `400 ${size}px Limelight,'Lilita One',serif`; const z = min(1, most / k.measureText(s).width); k.save(); k.translate(x + w / 2, y + 70); k.scale(z, 1); k.fillText(s, 0, 0); k.restore(); }; word('Stairway', 0, -8, 62, 262); word('to', -98, 44, 32, 40); word('Heist', 28, 50, 62, 184);
      k.globalCompositeOperation = 'source-in'; const x = -80 + u * (w + 160), q = k.createLinearGradient(x - 46, 0, x + 46, 30); q.addColorStop(0, 'rgba(255,252,235,0)'); q.addColorStop(0.5, 'rgba(255,252,235,.85)'); q.addColorStop(1, 'rgba(255,252,235,0)'); k.fillStyle = q; k.fillRect(0, 0, w, h); g.drawImage(plate, 200 - w / 2, 134 - 70); }
  }

  // A way from the thief to the stairs that a finger can follow: along the corridors, by the rules' own map.
  let way = null, whose = null; function route(run) {
    if (whose === run) return way; whose = run; way = null; const C = root.Core, F = run.floor; if (!C || !C.NODES || !C.linked) return null; const near = p => C.NODES.filter(n => C.clear(F, p, n, 8)).sort((a, b) => hypot(a.x - p.x, a.y - p.y) - hypot(b.x - p.x, b.y - p.y))[0], end = { x: F.stairs.x, y: 34 }, a = near(run), b = near(end); if (!a || !b) return null;
    const cost = new Map([[a, 0]]), from = new Map(), open = new Set([a]); while (open.size) { let n = null; for (const o of open) if (!n || cost.get(o) < cost.get(n)) n = o; open.delete(n); if (n === b) break; for (const m of C.NODES) if (Math.abs(m.c - n.c) + Math.abs(m.r - n.r) === 1 && C.linked(F, n, m)) { const c = cost.get(n) + hypot(m.x - n.x, m.y - n.y); if (c < (cost.get(m) ?? 1e9)) { cost.set(m, c); from.set(m, n); open.add(m); } } }
    if (!cost.has(b)) return null; const P = [end]; for (let n = b; n; n = from.get(n)) P.unshift(n); P.unshift({ x: run.x, y: run.y }); if (P.length > 3 && C.clear(F, P[0], P[2], 8)) P.splice(1, 1); return way = P;
  }
  const along = (P, d) => { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = hypot(b.x - a.x, b.y - a.y) || 1; if (d <= L) return { x: a.x + (b.x - a.x) * d / L, y: a.y + (b.y - a.y) * d / L, a: Math.atan2(b.y - a.y, b.x - a.x) }; d -= L; } return null; };

  // The opening scene while it waits for a finger: the room goes dim, except round the thief with the cook behind, and at the stairs; gold arrows run the way between.
  let veil = null, veiled = '';
  function wait(g, w, h, view, run, t, still) {
    const at = (x, y) => [view.x + x * view.s, view.y + y * view.s], [tx, ty] = at(run.x, run.y), [sx, sy] = at(run.floor.stairs.x, 14), id = [w, h, view.s, tx, ty].map(Math.round).join(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    if (veiled !== id || !veil) { veiled = id; const z = 8; veil = sheet(w / z, h / z); const k = veil.getContext('2d'); k.fillStyle = 'rgba(16,10,24,.52)'; k.fillRect(0, 0, veil.width, veil.height); k.globalCompositeOperation = 'destination-out'; for (const [x, y, r] of [[tx, ty + 4 * view.s, 92], [sx, sy, 84]]) { const R = r * view.s / z, q = k.createRadialGradient(x / z, y / z, R * 0.45, x / z, y / z, R); q.addColorStop(0, '#000'); q.addColorStop(1, '#0000'); k.fillStyle = q; k.fillRect(0, 0, veil.width, veil.height); } }
    g.imageSmoothingEnabled = true; g.drawImage(veil, 0, 0, w, h); const P = route(run); if (P) { g.translate(view.x, view.y); g.scale(view.s, view.s); g.lineCap = g.lineJoin = 'round'; const gap = 25, step = still ? 0 : (t * 46) % gap; let whole = 0; for (let i = 1; i < P.length; i++) whole += hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y);
      for (let d = 30 + step; d < whole - 26; d += gap) { const p = along(P, d); if (!p) break; const a = min(1, (d - 30) / 24, (whole - 26 - d) / 24); if (a <= 0) continue; g.save(); g.globalAlpha = a; g.translate(p.x, p.y); g.rotate(p.a); for (const [c, v] of [[INK, 7.4], ['#ffc83d', 3.8]]) { g.strokeStyle = c; g.lineWidth = v; g.beginPath(); g.moveTo(-3.4, -5.6); g.lineTo(2.6, 0); g.lineTo(-3.4, 5.6); g.stroke(); } g.restore(); } }
    g.restore();
  }
  root.Opening = { title, wait, route }; if (typeof module !== 'undefined') module.exports = root.Opening;
})(typeof window !== 'undefined' ? window : globalThis);
