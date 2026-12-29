// The title screen. The valley and tower are painted once, and only the mates, critters and sparks are drawn every frame.
// It shows each time the game is opened, but not when the page reloads by itself after an update.
// "Title" tells game.js how it stands: "painting" while its own picture is being made, which comes before the map's, "shown" once that is up, "ready" once the map is finished, and "leaving" once it has been tapped. "open" uncovers the map. If the map isn't finished, the title stays up until it is.
const Title = { painting: false, shown: false, ready: false, leaving: false, first: null, open() { } };   // "first": game.js puts the opening scene here for a new player. It answers true if the scene has begun
{
const cover = document.getElementById('cover'), [still, live] = cover.querySelectorAll('canvas'), c = live.getContext('2d'), quiet = matchMedia('(prefers-reduced-motion:reduce)').matches, KEY = 'cragmates-title';
let d = 1, w = 0, h = 0, on = true, turn = 0, asked = '', last = 0, lettering = null, named = false; try { on = !sessionStorage.getItem(KEY); } catch { }
// Painted out of sight in a few turns, with the page free to answer in between, and shown when it is whole. After a change of size the old picture stays until then.
function* steps(pics, W, H, D) {
  const [s, q] = pics.map(e => { e.width = W * D; e.height = H * D; const q = e.getContext('2d'); q.scale(D, D); return q; }); yield* Valley.titleSteps(s, W, H); yield; yield* Valley.sceneSteps(q, W, H, performance.now() / 1000);
}
function paint() {
  const D = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight, pics = w ? [1, 2].map(() => document.createElement('canvas')) : [still, live], all = steps(pics, W, H, D), mine = ++turn, pacer = Steps.pacer(16); asked = [W, H].join(); Title.painting = true;
  if (!w) for (const v of pics) v.style.visibility = 'hidden';
  const work = () => { if (!on || mine !== turn) return; let o; pacer.run(() => (o = all.next()).done || o.value === 'words', 150); if (o.done) show(pics, W, H, D); else if (o.value === 'words') { Title.painting = false; lettering.then(() => { if (mine === turn) Title.painting = named = true; work(); }); } else Steps.later(work); }; work();
}
function show(pics, W, H, D) { w = W; h = H; d = D; [still, live].forEach((v, i) => { v.style.visibility = ''; if (v === pics[i]) return; v.width = w * d; v.height = h * d; v.getContext('2d').drawImage(pics[i], 0, 0); pics[i].width = pics[i].height = 1; }); last = performance.now(); if (quiet) loop(0); else if (!Title.shown) requestAnimationFrame(loop); Title.shown = true; Title.painting = false; }
function loop(t) { if (!on) return; if (t && t - last < Smooth.pause()) return requestAnimationFrame(loop); last = t; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); Valley.scene(c, w, h, t / 1000); if (!quiet) requestAnimationFrame(loop); }
if (on) {
  addEventListener('resize', () => { if (on && asked && asked !== [innerWidth, innerHeight].join()) paint(); });
  still.addEventListener('contextrestored', () => { if (on && w) paint(); });
  Title.open = () => { if (!Title.leaving || cover.hidden) return; cover.hidden = true; for (const v of [still, live]) v.width = v.height = 1; };
  cover.onclick = () => { if (Title.leaving) return; on = false; Title.leaving = true; try { sessionStorage.setItem(KEY, '1'); } catch { } if (Title.first && Title.first()) return Title.open(); if (Title.ready) return Title.open(); cover.querySelector('b').textContent = 'Opening…'; setTimeout(Title.open, 5000); };   // the map opens after five seconds whatever happens
  // The name comes last, so the lettering has until then to arrive, or .4 seconds if that is longer. If it comes later still, paint again with it.
  const face = document.fonts ? document.fonts.load('800 66px Grandstander', 'Cragmates').catch(() => []) : Promise.resolve([]);
  lettering = Promise.race([face, new Promise(r => setTimeout(r, 400))]); face.then(f => { if (named && on && f.length) paint(); });
  addEventListener('DOMContentLoaded', paint);   // game.js sets how finely everyone is drawn, so nothing is painted before it has run
} else cover.hidden = true;
}
