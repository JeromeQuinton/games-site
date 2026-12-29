// The Pale Orchard's own screens: its way in, waiting for the tune, how a ride ends and what is kept. game.js hands over what it needs in begin().
// Kept in save.best.symphony: time, notes (share of the tune, 0 to 1), beats (taps close to the beat) and clean (never lifted by the stave).
(function (root) {
const Y = root.Symphony, X = root.SymphonySound, $ = id => document.getElementById(id), ID = 'symphony', TUNE = .9, EAR = 24, WAIT = 12000;
// A tap is close if it comes no more than this many seconds before or after the beat. Fingers and glass are a little late, so late is allowed a little more. Tapping all the time doesn't count: there has to be a rest before it.
const EARLY = .07, LATE = .09, REST = .4;
let x = null, was = false, last = -9, hit = new Set(), turn = 0;
const reset = () => { was = false; last = -9; hit = new Set(); };
// Once a step, before the step is taken. Gives the lantern just hit in time, or null.
function tap(S, C, down) {
  const fresh = down && !was; was = down; if (!fresh || S.mode !== 'run') return null; const rest = S.t - last; last = S.t; if (rest < REST) return null;
  for (const o of C.items) if (o.t === 'beat' && !hit.has(o.beat)) { const d = (S.x - o.x) / Y.V; if (d >= -EARLY && d <= LATE) { hit.add(o.beat); return o; } } return null;
}
const best = () => x.save().best[ID] || {}, marksOf = b => [(b.notes || 0) >= TUNE, (b.beats || 0) >= EAR, !!b.clean], pc = v => Math.floor((v || 0) * 100 + 1e-6);
function keep(S, C) {
  const s = x.save(), old = best(), had = marksOf(old), notes = Y.share(S, C), beats = hit.size, lifts = S.missed || 0, n = Object.assign({}, old, { lights: 0, time: old.time ? Math.min(old.time, +S.t.toFixed(2)) : +S.t.toFixed(2), notes: Math.max(old.notes || 0, +notes.toFixed(4)), beats: Math.max(old.beats || 0, beats), clean: !!old.clean || !lifts });
  s.best[ID] = n; const fresh = marksOf(n).filter((v, i) => v && !had[i]).length, sparks = Math.round(S.motes * .5) + beats * 2 + fresh * 25 + (old.time ? 0 : 60); s.sweet += S.sweet; s.sparks += sparks; const gifts = x.trophies(); s.scarves.push(...gifts); x.store();
  return { sym: true, notes, beats, lifts, taps: C.taps, clean: !lifts, sparks, first: !old.time, best: !!old.time && notes > (old.notes || 0) + .005, gifts, goals: [], newW: 0 };
}
const words = r => r.notes >= .9995 ? ['You played the whole tune', 'Every lantern, every ring. The orchard will not stop flowering.'] : r.beats >= EAR ? ['The orchard heard you', 'You were with the beat all the way.'] : r.notes >= .8 ? ['The orchard is in flower', 'Now listen for the drum, and tap with it. A gold ring means you were right on it.'] : r.notes >= .55 ? ['The orchard is waking', 'Tap as each closing ring touches its lantern, and more trees will flower.'] : ['The tune carried you home', 'You can never miss the end. Tap on the lanterns to play along.'];
function end(r) {
  const [h, line] = words(r); x.card(`<h2>${h}</h2><p>${r.best ? 'Your best yet. ' : ''}${line}</p><ul class="marks">${x.mk(r.notes >= TUNE, pc(r.notes) + '%', r.notes >= TUNE ? 'Of the tune' : `Play ${pc(TUNE)}%`)}${x.mk(r.beats >= EAR, `${r.beats}/${r.taps}`, r.beats >= EAR ? 'Good ear' : `${EAR} on the beat`)}${x.mk(r.clean, r.clean ? 'Unaided' : r.lifts + (r.lifts > 1 ? ' lifts' : ' lift'), r.clean ? 'No lifts' : 'Needs none')}</ul>${x.news(r)}<p>+${r.sparks} sparks${x.buy()}</p><button class="go" id="a">Play it again</button><div class="row"><button id="v">Village</button></div>`);
  $('a').onclick = go; $('v').onclick = () => { X.free(); x.home(); };
}
function menu() {
  const b = best(), m = marksOf(b); if (need()) X.ready(); x.card(`<h2>The Pale Orchard</h2><p>A road laid out to its own tune. Tap on the lanterns, on the beat. A gold ring means you were right on it. Nothing can hurt you: miss, and the tune carries you.</p><ul class="marks">${x.mk(m[0], b.time ? pc(b.notes) + '%' : 'Tune', `Play ${pc(TUNE)}% of it`)}${x.mk(m[1], b.time ? `${b.beats || 0}/${Y.TAPS.length}` : 'Good ear', `Tap ${EAR} on the beat`)}${x.mk(m[2], 'Unaided', 'Never lifted')}</ul><div class="pair"><button id="v">Back</button><button class="go" id="a">Ride</button></div>`, true);
  $('a').onclick = go; $('v').onclick = back;
}
const back = () => { turn++; X.free(); x.back(); }, need = () => !!(x.save().sound && x.save().music), start = () => { turn++; reset(); x.ride(); };
// The ride waits for its tune, and says so. It never sets off in silence by itself.
function go() {
  x.Sound.wake(); if (!need() || X.state.ready) return start(); const me = ++turn, mine = () => me === turn;
  x.card(`<h2>Fetching the tune</h2><p id="how" role="status">One moment. The road is made of it.</p><div class="row"><button id="v">Back</button></div>`, true); $('v').onclick = back;
  Promise.race([X.ready(), new Promise(r => setTimeout(r, WAIT, false))]).then(ok => { if (mine()) ok ? start() : lost(); });
}
function lost() {
  x.card(`<h2>The tune did not arrive</h2><p>Check that you are online, then try again. Or ride to a plain version that the game plays itself.</p><button class="go" id="a">Try again</button><div class="row"><button id="b">Plain version</button><button id="v">Back</button></div>`, true); $('a').onclick = go; $('b').onclick = () => { x.Sound.wake(); start(); }; $('v').onclick = back;
}
root.SymphonyCard = { ID, TUNE, EAR, begin: o => { x = o; }, reset, tap, keep, end, menu, marksOf, words, get hits() { return hit.size; } };
})(globalThis);
