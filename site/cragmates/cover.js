// The title screen. The valley and tower are painted once, and only the mates, critters and sparks are drawn every frame.
// It shows each time the game is opened, but not when the page reloads by itself after an update.
{
const cover = document.getElementById('cover'), [still, live] = cover.querySelectorAll('canvas'), s = still.getContext('2d'), c = live.getContext('2d'), quiet = matchMedia('(prefers-reduced-motion:reduce)').matches, KEY = 'cragmates-title';
let d = 1, w = 0, h = 0, on = true; try { on = !sessionStorage.getItem(KEY); } catch { }
function paint() { d = Math.min(2, devicePixelRatio || 1); w = innerWidth; h = innerHeight; for (const v of [still, live]) { v.width = w * d; v.height = h * d; } s.scale(d, d); Valley.paintTitle(s, w, h); if (quiet) loop(0); }
let last = 0;
function loop(t) { if (!on) return; if (t && t - last < Smooth.pause()) return requestAnimationFrame(loop); last = t; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); Valley.scene(c, w, h, t / 1000); if (!quiet) requestAnimationFrame(loop); }
if (on) {
  addEventListener('resize', () => { if (on && w && (w !== innerWidth || h !== innerHeight)) paint(); });
  still.addEventListener('contextrestored', () => { if (on && w) paint(); });
  cover.onclick = () => { on = false; cover.hidden = true; for (const v of [still, live]) v.width = v.height = 1; try { sessionStorage.setItem(KEY, '1'); } catch { } };
  // The scenery is slow to paint, so wait a moment for the lettering to arrive and paint it once. If it comes later than that, paint again with it.
  let done = false; const go = () => { if (!on || done) return; done = true; paint(); if (!quiet) requestAnimationFrame(loop); }, face = document.fonts ? document.fonts.load('800 66px Grandstander', 'Cragmates').catch(() => []) : Promise.resolve([]);
  face.then(f => { if (done && on && f.length) paint(); else go(); }); setTimeout(go, 400);
} else cover.hidden = true;
}
