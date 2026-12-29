// The words that jump out of a fight ("Saved!", "x4"). Outlined letters are slow to draw, and a word that grows needs new letters in every picture. So each word is painted once, and then only moved, grown and faded.
(function (root) {
const FACE = 'Grandstander, "Trebuchet MS", sans-serif', KEEP = 48; let shelf = new Map(), probe = null;
const forget = () => { shelf = new Map(); }; if (root.document) { document.addEventListener('repaint', forget); if (document.fonts) document.fonts.addEventListener('loadingdone', forget); }
// "k" is how many dots to a unit, so that a word at rest is as sharp as the fight around it.
function picture(t, k) {
  const key = [t.t, t.sub || '', t.size, t.c, t.tilt ? 9 : 6, k].join('|'); let p = shelf.get(key); if (p) return p; probe = probe || document.createElement('canvas').getContext('2d');
  const big = `800 ${t.size}px ${FACE}`, small = `800 ${t.size * .5}px ${FACE}`; probe.font = big; const text = probe.measureText(t.t).width; probe.font = small; const under = t.sub ? probe.measureText(t.sub).width : 0;
  const line = t.tilt ? 9 : 6, w = Math.max(text, under) + line * 2 + 4, up = t.size + line, h = up + (t.sub ? t.size * .85 : t.size * .35) + line, c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k);
  const q = c.getContext('2d'); q.scale(k, k); q.translate(w / 2, up); q.textAlign = 'center'; q.lineJoin = 'round'; q.strokeStyle = '#1c1430'; q.lineWidth = line; q.font = big; q.strokeText(t.t, 0, 0); q.fillStyle = t.c; q.fillText(t.t, 0, 0);
  if (t.sub) { q.font = small; q.strokeText(t.sub, 0, t.size * .62); q.fillStyle = '#fff'; q.fillText(t.sub, 0, t.size * .62); }
  if (shelf.size >= KEEP) shelf.delete(shelf.keys().next().value); p = { c, text, w, up, h: c.height / k, wide: c.width / k }; shelf.set(key, p); return p;
}
// Draws the word "t" at "z" times its size, kept inside the tower's sides.
function draw(x, t, z, calm) {
  const p = picture(t, Math.ceil(x.getTransform().a * 4 - .2) / 4 || 1), half = p.text * z / 2 + 6, X = Math.max(half, Math.min(400 - half, t.x));
  x.save(); x.translate(X, t.y); if (t.tilt && !calm) x.rotate(t.tilt); x.scale(z, z); x.drawImage(p.c, -p.w / 2, -p.up, p.wide, p.h); x.restore();
}
root.Saying = { draw };
})(globalThis);
