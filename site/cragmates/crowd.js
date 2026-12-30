// A crowd of climbers. A critter is a body and up to six limbs, each put down turned and moved, so fifty of them are over two hundred small pictures, and they cost more than anything else in a late wave.
// In a crowd each critter is painted once for every step of its climb, at the very size the fight shows it. From then on it is one picture, put down dot for dot, which costs a tenth as much. From one step to the next a paw moves by about half a dot.
(function (root) {
const S = root.Scene, C = root.Carved, STEPS = 24, TAU = Math.PI * 2, FRESH = 4, KEEP = 280, DENSE = 3, HALF = 48;
// The usual size of each one in game.js. Pinchpaws, Nudgelings and bosses change with more than their climb, so they are always drawn part by part.
const SIZE = { s: .95 }; for (const k of 'nhrdjmpifoxtlu') SIZE[k] = 1.02;
let shelf = new Map(), stage = null, base = 2, fresh = 0; const was = S.critter;
if (root.document) document.addEventListener('repaint', () => { shelf = new Map(); });
function picture(k, n, z) {
  const key = k + n + '@' + z; let p = shelf.get(key); if (p || !fresh) return p; fresh--;
  const half = Math.ceil(HALF * z), q = C.easel(half * 2, half * 2); q.setTransform(z, 0, 0, z, half, half); was(q, k, n / STEPS * TAU, false); p = C.trim(q); p.x -= half; p.y -= half;
  if (shelf.size >= KEEP) shelf.delete(shelf.keys().next().value); shelf.set(key, p); return p;
}
// "p" is the pose from gait.js. In a crowd only the moves of the whole body are kept, put on top of the picture.
S.critter = (c, k, s, aim, p) => {
  if (c !== stage || aim || !SIZE[k] || !root.Clear.on || base > DENSE) return was(c, k, s, aim, p);
  const m = c.getTransform(), z = base * SIZE[k], big = Math.hypot(m.a, m.b) / z; if (big > 1.35) return was(c, k, s, aim, p);   // giants would look soft
  const n = Math.round(s / TAU * STEPS) % STEPS, q = picture(k, n < 0 ? n + STEPS : n, z); if (!q) return was(c, k, s, aim, p);
  if (p && p.whole) { c.save(); c.transform(p.a, p.b, p.c, p.d, p.e, p.f); c.drawImage(q.c, q.x / z, q.y / z, q.c.width / z, q.c.height / z); return c.restore(); }
  if (Math.abs(big - 1) > .002 || Math.abs(m.b) > .002 || Math.abs(m.d - m.a) > .002) return c.drawImage(q.c, q.x / z, q.y / z, q.c.width / z, q.c.height / z);
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(q.c, Math.round(m.e) + q.x, Math.round(m.f) + q.y); c.setTransform(m);
};
// Puts down a painted picture that is always shown at one size, "z" times the fight's own. In a crowd it uses a copy painted at that size, dot for dot. Otherwise, or when the fight zooms or the picture is turned, it is drawn as usual.
let copies = new WeakMap();
function put(c, pic, X, Y, w, h, z = 1) {
  if (c === stage && root.Clear.on && base <= DENSE) {
    const m = c.getTransform(), a = base * z; if (Math.abs(m.a - a) < .002 && Math.abs(m.d - a) < .002 && Math.abs(m.b) < .002) {
      const W = Math.max(1, Math.round(w * a)), H = Math.max(1, Math.round(h * a)); let own = copies.get(pic); if (!own) copies.set(pic, own = new Map()); let p = own.get(W);
      if (!p) { p = document.createElement('canvas'); p.width = W; p.height = H; p.getContext('2d').drawImage(pic, 0, 0, W, H); own.set(W, p); }
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(p, Math.round(m.e + X * a), Math.round(m.f + Y * a)); return c.setTransform(m);
    }
  }
  c.drawImage(pic, X, Y, w, h);
}
// Called once a picture, with the canvas of the fight and its dots to a unit. Only a few steps are painted at a time, so they can't cause a jolt.
root.Crowd = { begin(c, z) { stage = c; base = z; fresh = FRESH; }, put, get kept() { return shelf.size; } };
})(globalThis);
