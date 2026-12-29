// Named troublemakers, and the weather. Rules only; loads in Node. Words from wanted.js, pictures from art-wild.js.
(function (root) {
'use strict';
const C = root.Content, { min, max, floor, sin } = Math;
// ---- a troublemaker: an ordinary foe grown big, with a name. One at most on a visit, well away from the path you came in by. ----
const list = () => C.wanted || [];
// Who might be about today. Somebody whose poster is up and who hasn't been caught is always there to be found; ones already seen off come back now and then.
function choose(save, area, rng = Math.random) {
  const W = save.wanted || {}, l = list().filter(w => w.areas.includes(area) && C.foes[w.foe]), fresh = l.filter(w => !W[w.id]); if (!l.length) return null;
  const pick = a => a[floor(rng() * a.length)]; if (fresh.length) return pick(fresh); return rng() < .22 ? pick(l) : null;
}
function step(W, H, dt) {
  const w = W.opts.wanted; if (!w || W.over) return; const q = W.wanted; if (!q) { if (W.t < 1.5 || !W.fld || (W.wantedT = (W.wantedT || 0) - dt) > 0) return; W.wantedT = 2; const near = W.opts.wantedNear, R = root.Road, p = R && (near ? R.spot(W, H, 1.1, 5, 12, 2) : R.spot(W, H, 1.3, 16, 60) || R.spot(W, H, 1.1, 11, 60, 3)); if (!p) return; // no room yet: look again once more of the place is open
   
    const f = H.elite(W, H.foe(W, w.foe, p.x, p.y, {}), w.quirk); f.max = f.hp = Math.round(f.hp * 1.35); f.name = w.name; f.wanted = w; f.named = max(0, list().indexOf(w)); f.scale *= 1.1; f.xp *= 1.5; W.wanted = { f, x: p.x, y: p.y }; return; }
  if (q.done) return; const f = q.f, L = H.lead(W);
  if (!q.told && !f.awake && H.dist(f, L) < 23 && W.calmT > 1.5 && !W.moment) { q.told = true; H.say(W, 'say', { lines: [[null, 'Very large footprints. The arrow with toes knows whose.']] }); }
  if (!q.met && f.awake) { q.met = true; H.say(W, 'wanted', { u: f, id: w.id, name: w.name, text: w.hello, x: f.x, y: f.y }); }
  if (f.dead) { q.done = true; H.say(W, 'wanteddown', { u: f, id: w.id, name: w.name, text: w.beaten, x: f.x, y: f.y }); return; }
  // wander too far and it gives up, mends, and goes back to whatever it was doing
  if (q.met && H.dist(f, L) > 15) { f.awake = false; f.plan = null; f.x = q.x; f.y = q.y; f.hp = f.max; q.met = false; H.say(W, 'wantedlost', { u: f }); }
}
root.Wanted = { choose, step, list };

// ---- weather: for looks and sound only. It drifts in and out, and some days there is none. ----
const SKY = { canopy: ['leaves', 'rain', 'fireflies', 'mist'], butterbank: ['petals', 'rain', 'petals'], reedwater: ['mist', 'rain', 'fireflies'], orchard: ['leaves', 'rain', 'leaves'], foundry: ['mist', 'rain'], moor: ['snow', 'mist', 'snow'], underbough: ['fireflies', 'mist', 'fireflies'] };
function weather(A, rng = Math.random) { if (A.weather !== undefined) return A.weather; if (A.fair) return 'petals'; if (A.yard || A.memory) return null; const l = SKY[A.theme]; return l && rng() < .7 ? l[floor(rng() * l.length)] : null; }
const strength = (t, seed = 0) => max(0, min(1, (t - 3) / 10)) * (.62 + .38 * sin(t * .07 + seed));
root.Sky = { SKY, weather, strength };
if (typeof module !== 'undefined') module.exports = { Wanted: root.Wanted, Sky: root.Sky };
})(typeof window === 'undefined' ? globalThis : window);
