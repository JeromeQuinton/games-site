// Something to look at in the plainest stretches: a far landmark that slides by behind the road, with a little movement in it. Pictures only. Nothing here can be touched,
// nothing is added to a course, and it is always drawn before the road, in the hazy colours of the far islands, so it can't be taken for a danger or hide one.
// Vistas.add({ road, at, par, base, w, h, paint(g, P), move(g, P, t) })
//   road  the course's id.  at  where the left edge of the screen is, along the road, when the landmark stands in the middle of the screen.  par  how far away it is: .06 far, .24 near.
//   base  how far down the screen its foot stands, 0 to 1.  w, h  its size, in units of about one point on a phone held sideways.  The foot's middle is 0, 0 and up is negative.
//   least  the highest its foot may ever stand, for one seen from a great height: without it the landmark would shoot up the screen as the camera comes down.
//   paint  the still part, painted once and kept as one picture.  move  the few shapes that move, drawn each time; t stands still when calm motion is on, and lighter drawing leaves them out.
//   P  the road's own far colours: col, lit, dim, deep, mist, glow.
(function (root) {
const A = root.Art, all = {}, kept = new Map();
const add = v => { (all[v.road] = all[v.road] || []).push(Object.assign({ par: .2, base: .9 }, v)); };
const hues = {}; const colours = theme => { if (hues[theme]) return hues[theme]; const t = A.th(theme), col = A.mix(t.far[1], t.mist, .2); return hues[theme] = { col, lit: A.mix(col, t.mist, .38), dim: A.mix(col, t.mist, .62), deep: A.mix(t.far[2], t.mist, .16), mist: t.mist, glow: A.LIGHT, night: !!t.night }; };
const place = (v, W, camx, u) => W * .5 + (v.at - camx) * v.par * 40 * u;
// One canvas for each landmark on this road, painted a good way before it comes into view, and never more than one in the same picture.
function picture(v, theme) {
  const key = theme + ':' + v.road + ':' + v.at; let c = kept.get(key); if (c) return c; const k = 1.6, pad = 8; c = A.canvas((v.w + pad * 2) * k, (v.h + pad * 2) * k); const g = c.getContext('2d'); g.scale(k, k); g.translate(v.w / 2 + pad, v.h + pad); g.lineCap = g.lineJoin = 'round'; v.paint(g, colours(theme)); if (root.Shine && root.Shine.mark) root.Shine.mark(g, c.width, c.height, theme); c.pad = pad;
  if (kept.size > 3) { const [old, q] = kept.entries().next().value; q.width = 1; kept.delete(old); } kept.set(key, c); return c;
}
function draw(g, theme, W, H, camx, prog, time, u, lift) {
  const C = X.road, list = C && (all[C.id] || all[C.day]); if (!list) return; const F = root.Feel; const k = Math.max(u, H / 380); /* a squarer screen makes everything narrower: landmarks keep a size worth looking at */ let painted = 0;
  for (const v of list) {
    const x = place(v, W, camx, u), half = (v.w / 2 + 8) * k; if (x + half < 0) continue; const near = x - half < W; if (!near && x - half > W * 1.6) continue;
    const had = kept.size, c = near || !painted ? picture(v, theme) : null; if (kept.size !== had) painted = 1; if (!near || !c) continue;
    const y = Math.max(H * (v.least || 0), H * v.base + lift * v.par * 34 * k); if (y - v.h * k > H) continue; g.drawImage(c, x - half, y - (v.h + 8) * k, half * 2, (v.h + 16) * k);
    if (v.move && !(F && F.lite)) { g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = g.lineJoin = 'round'; v.move(g, colours(theme), F && F.calm ? 2 : time); g.restore(); }
  }
}
const X = root.Vistas = { add, all, draw, colours, place, road: null };
})(typeof window === 'undefined' ? globalThis : window);
