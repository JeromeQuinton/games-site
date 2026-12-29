// The postcard of the Slipstream: the great bird, the wind behind her, and you in it, with the sky coming down behind. Its place in the album is among the rare moments.
(function (root) {
if (!root.Album) return;
const save = () => root.Album.x ? root.Album.x.save() : null, best = () => { const s = save(); return s && s.best && s.best.slip || null; }, HOW = ['', 'a mistimed launch', 'a good launch', 'a perfect launch'];
const facts = b => b ? ['Behind the great bird', b.time.toFixed(1) + ' seconds', ...(b.throwN > 1 ? [HOW[b.throwN]] : [])] : ['Behind the great bird'];
// Always the same picture for the same card: nothing here has a clock. cols: the scarf worn.
function art(g, W, H, cols) {
  // A thumbnail is the large picture made small, so its haze and stars shrink with it.
  if (W < 760) { const q = W / 760; g.save(); g.scale(q, q); art(g, 760, H / q, cols); return g.restore(); }
  const A = root.Art, k = Math.min(H / 58, W / 96), w = W / k, h = H / k, time = 3.3, s = save(), sc = root.Album.x && root.Album.x.scarves, TAU = Math.PI * 2; cols = cols || (s && sc && (sc[s.scarf] || sc[0]).slice(1, 3)) || ['#ff5a4f', '#ffb52e'];
  // The sky takes its colours from whichever road was last begun, so begin this one. Twice, so that its windows have had time to light.
  const F = root.Feel, lite = F.lite; F.lite = false; F.start(root.Courses.played('slip'), false); try { for (const u of [2, 0]) A.backdrop(g, 211, W, H, 520, .45, time - u, 1, 0, () => { }); } finally { F.lite = lite; } g.save(); g.scale(k, k); g.translate(w / 2, h * .6);
  // Pieces of the road coming down behind.
  for (const [x, y, z, a] of [[-52, 4, 5, .5], [-43, 13, 3.6, -.4], [-60, 16, 4.4, -.2], [-36, 19, 2.4, .7]]) { g.save(); g.translate(x, y); g.rotate(a); A.poly(g, [[-z, 0], [z, 0], [z * .55, z * .62], [-z * .1, z * .95], [-z * .7, z * .5]], '#43257f'); A.poly(g, [[-z, 0], [z, 0], [z * .92, z * .2], [-z * .92, z * .2]], '#17b8a8'); g.fillStyle = '#b8fff0'; g.fillRect(-z, -.12, z * 2, .3); g.restore(); }
  // Her, and the wind she leaves.
  const tail = 6, y = 1, o = { time, flap: .85, tilt: -.1, size: 1.13, pull: .85 }, pts = []; for (let i = 0; i <= 14; i++) { const x = -68 + (tail + 68) * i / 14; pts.push([x, y + 1 + (tail - x) * .14 + Math.sin((x - tail) * .11) * 1.7, 5.6]); }
  root.Halcyon.wake(g, pts, { time, pull: .9, near: .9, lite: false }); root.Halcyon.draw(g, tail, y, Object.assign({ front: false }, o));
  const cx = tail - 13, cy = y + 4.6; A.halo(g, cx, cy - 1.4, 7, A.CREAM, .45); g.save(); g.translate(cx, cy); g.scale(1.9, 1.9); for (const [i, r] of [[0, 1], [1, .9], [2, .8]]) { A.halo(g, -2.6 - i * 1.6, -.6 + i * .5, 1.5, A.LIGHT, .6); A.pod(g, -2.6 - i * 1.6, -.6 + i * .5, .5 * r, time + i); }
  { const tr = []; for (let i = 0; i < 11; i++) tr.push([-.15 - i * .42, -1.72 + Math.sin(i * .7) * .22 + i * .03]); A.ribbon(g, tr, cols); } A.courier(g, { x: 0, y: 0, phase: 1.5, air: true, vy: -2, tilt: -.08, time, cols }); g.restore();
  root.Halcyon.draw(g, tail, y, Object.assign({ front: true }, o)); g.restore();
}
const LINE = 'Caught in the wind behind her';
root.Album.add({ id: 'x-slip', name: 'The Slipstream', hint: 'Ride the Slipstream to the end. It opens after five roads.', line: LINE, get facts() { return facts(best()); }, has: s => !!(s.best && s.best.slip), art });
// The same card after a ride, with that ride's own numbers.
root.SlipCard = { art, card: r => ({ k: 'art', n: 0, x: 0, score: 0, art, text: LINE, facts: facts(r) }) };
})(typeof window === 'undefined' ? globalThis : window);
