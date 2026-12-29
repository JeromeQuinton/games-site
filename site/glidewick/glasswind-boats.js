// Lantern boats for the long Lantern Lines: a deck to run on, a painted hull, and lamps along her side. Shapes only.
(function (root) {
if (!root.Art) return; const A = root.Art, { mix, disc, poly, halo, yAt, CREAM, INK, LIGHT } = A;
A.PIECE.boat = {
  build(p) {
    const n = p.ys.length, L = p.x1 - p.x0, X = u => p.x0 + L * u, Y = u => yAt(p, X(u)), hull = (d, e) => { const q = new Path2D(); q.moveTo(p.x0 - e, p.ys[0] - .1); for (let j = 1; j < n; j++) q.lineTo(p.x0 + j * .5, p.ys[j]); q.lineTo(p.x1 + e, p.ys[n - 1] - .1); q.quadraticCurveTo(p.x1 - 1.5, p.ys[n - 1] + d, X(.82), Y(.82) + d); q.lineTo(X(.18), Y(.18) + d); q.quadraticCurveTo(p.x0 + 1.5, p.ys[0] + d, p.x0 - e, p.ys[0] - .1); q.closePath(); return q; };
    p.path = { top: new Path2D(), body: hull(4.6, 1.6), band: new Path2D() }; p.ys.forEach((y, j) => { const x = p.x0 + j * .5; j ? p.path.top.lineTo(x, y) : p.path.top.moveTo(x, y); j ? p.path.band.lineTo(x, y + 1.7) : p.path.band.moveTo(x, y + 1.7); });
    p.lamps = []; const k = Math.max(2, Math.round(L / 6)); for (let i = 0; i < k; i++) { const x = X((i + .5) / k); p.lamps.push([x, yAt(p, x) + 2.7]); }
  },
  draw(g, p, t, time, S, x0, x1) {
    g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = CREAM; g.lineWidth = .9; g.stroke(p.path.body); g.fillStyle = '#7a2f5c'; g.fill(p.path.body); g.save(); g.clip(p.path.body); g.strokeStyle = '#c4506e'; g.lineWidth = 2; g.stroke(p.path.band); g.strokeStyle = '#ffcf7a'; g.lineWidth = .3; g.translate(0, 1.15); g.stroke(p.path.band); g.restore();
    g.strokeStyle = '#ffe9b8'; g.lineWidth = .75; g.stroke(p.path.top); g.strokeStyle = '#ffffff'; g.lineWidth = .22; g.save(); g.translate(0, -.24); g.stroke(p.path.top); g.restore();
    for (const [x, y] of p.lamps) { if (x < x0 - 4 || x > x1 + 4) continue; const s = Math.sin(time * 2 + x) * .12; halo(g, x + s, y + 1, 3.2, LIGHT, .8); g.strokeStyle = INK; g.lineWidth = .14; g.beginPath(); g.moveTo(x, y - .5); g.lineTo(x + s, y + .3); g.stroke(); disc(g, x + s, y + 1, .72, CREAM); disc(g, x + s, y + 1, .52, LIGHT); }
    // Her prow and stern curl up past the ends of the deck, below the height of a step.
    for (const [x, y, f] of [[p.x0, p.ys[0], -1], [p.x1, p.ys[p.ys.length - 1], 1]]) { g.strokeStyle = CREAM; g.lineWidth = .8; g.beginPath(); g.moveTo(x + f * .4, y + 1); g.quadraticCurveTo(x + f * 2.1, y + .6, x + f * 2.2, y - .7); g.stroke(); g.strokeStyle = '#c4506e'; g.lineWidth = .4; g.stroke(); disc(g, x + f * 2.2, y - .8, .42, '#ffcf7a'); }
    g.restore();
  }
};
})(typeof window === 'undefined' ? globalThis : window);
