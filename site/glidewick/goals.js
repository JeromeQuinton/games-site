// Small goals: three at a time, judged from one run. t is the tally of the run, w says what the player has opened so far.
(function (root) {
const night = w => w.nights, two = w => w.regions > 1, any = () => true, fresh = t => t.marked || [], lacks = w => w.lack || [];
const POOL = [
  ['skim3', 'Slip past 3 thorns or bells by a whisker in one run', t => t.skim >= 3, any],
  ['clean8', 'Make 5 smooth landings in one run', t => t.clean >= 5, any],
  ['hoop', 'Fly through a striped hoop. First Light has an easy one', t => t.hoop >= 1, any],
  ['nohit', 'Deliver without hitting anything', t => !t.hits, any],
  ['ring2', 'Use 2 gold rings in one run. Canopy Fork has five', t => t.ring >= 2, w => w.courses >= 3],
  ['moth3', 'Hop on 3 moths in one run', t => t.stomp >= 3, w => w.courses >= 4],
  ['noring', 'Deliver without a gold ring where there is one', t => t.rings > 0 && !t.ring, w => w.courses >= 3],
  ['bloom5', 'Bounce on 5 bellblooms in one run', t => t.bounce >= 5, w => w.courses >= 2],
  ['fire15', 'Stay on fire for 15 seconds in one run', t => t.fire >= 15, any],
  ['flame', 'Bring home a special flame', t => t.wicks > 0, w => w.wicksLeft],
  ['motes100', 'Pick up 100 sparks in one run', t => t.motes >= 100, any],
  ['full', 'Arrive with every light you can carry', t => t.lights >= t.cap, any],
  ['daily', 'Deliver the daily course', t => t.kind === 'daily', w => w.daily],
  ['gear', 'Deliver without the travel scarf', t => t.gear !== 'scarf', w => w.gear > 1],
  ['nofall', 'Deliver without a single fall', t => !t.falls, any],
  ['spend', 'Use a gold ring and still bring 5 lights', t => t.ring > 0 && t.lights >= 5, w => w.courses >= 3],
  ['hook5', 'Catch 5 lines or star posts in one run', t => t.hook >= 5, two],
  ['air', 'Stay off the ground for 3 seconds in one go', t => t.air >= 3, w => w.courses >= 2],
  ['night', 'Finish a night run', t => t.kind === 'night', night],
  ['own', 'Beat one of your own best times', t => t.better, any],
  ['tail3', 'Catch 3 tailwinds in one run', t => t.tail >= 3, two],
  ['dark', 'Finish a night run without falling', t => t.kind === 'night' && !t.falls, night],
  ['letter', 'Find a letter you have not read', t => t.letter, w => w.lettersLeft],
  ['moth6', 'Hop on 6 moths in one run. Moth Garden has plenty', t => t.stomp >= 6, w => w.courses >= 4],
  ['express', 'Beat an Express time', t => t.express, any],
  ['thief', 'Deliver with no hits, no falls and 100 sparks', t => !t.hits && !t.falls && t.motes >= 100, w => w.courses >= 4],
  ['perfect4', 'Get 4 perfect moments in one run', t => t.perfect >= 4, any],
  ['two', 'Pull off 2 different named moves in one run', t => t.moves >= 2, w => w.courses >= 2],
  ['perfect8', 'Get 8 perfect moments in one run', t => t.perfect >= 8, w => w.courses >= 5],
  ['three', 'Pull off 3 different named moves in one run', t => t.moves >= 3, w => w.courses >= 5],
  // Back to a road already delivered, for a mark it has not given yet. marked: which marks are new in this run, never on a first delivery.
  ['mark', 'Go back and earn a mark you missed', t => fresh(t).some(Boolean), w => w.courses >= 2 && lacks(w).some(Boolean)],
  ['mark5', 'Go back with 5 lights to a place that had fewer', t => !!fresh(t)[0], w => w.courses >= 2 && lacks(w)[0] > 0],
  ['markclean', 'Go back and deliver Clean where you never have', t => !!fresh(t)[2], w => w.courses >= 3 && lacks(w)[2] > 0],
  ['moon', 'Bring 3 lights through a night you have not lit yet', t => !!t.moon, w => night(w) && w.moons > 0],
  ['markall', 'Go back and complete a set of three marks', t => !!t.whole && fresh(t).some(Boolean), w => w.courses >= 4 && w.close > 0],
  ['markfast', 'Go back and beat an Express time you missed', t => !!fresh(t)[1], w => w.courses >= 6 && lacks(w)[1] > 0]
];
// Errands are done by choosing to, not by riding well, so they can wait a long time. Only one errand and one trip back are handed out at once, which always leaves a place that keeps moving.
const ERRAND = new Set(['ring2', 'flame', 'daily', 'gear', 'spend', 'own', 'night', 'dark', 'letter', 'moth6', 'express']), BACK = ['mark', 'mark5', 'markclean', 'moon', 'markall', 'markfast'];
// Kept back when handing out, but never taken from somebody who already has it.
const LATER = { flame: w => w.courses >= 6 };
const find = id => POOL.find(p => p[0] === id);
let just = []; // won in the last run, so not handed straight back
// Keeps three goals on the go. at remembers how far through the list we are, so a finished goal does not come straight back.
// About every third goal is a trip back, as long as there is a mark left to go back for.
function fill(g, w) {
  g.now = g.now.filter(id => find(id) && find(id)[3](w)); const has = q => g.now.some(id => q.has ? q.has(id) : q.includes(id)), may = id => !g.now.includes(id) && !just.includes(id) && find(id)[3](w) && (!LATER[id] || LATER[id](w)) && !(ERRAND.has(id) && has(ERRAND)) && !(BACK.includes(id) && has(BACK));
  if (g.now.length < 3 && g.done % 3 === 2) for (let i = 0; i < BACK.length; i++) { const id = BACK[(Math.floor(g.done / 3) + i) % BACK.length]; if (may(id)) { g.now.push(id); break; } }
  for (let i = 0; i < POOL.length && g.now.length < 3; i++) { const id = POOL[g.at % POOL.length][0]; g.at++; if (may(id)) g.now.push(id); } return g;
}
function judge(g, t) { const won = g.now.filter(id => find(id)[2](t)); g.now = g.now.filter(id => !won.includes(id)); just = won; g.done += won.length; return won.map(id => find(id)[1]); }
root.Goals = { POOL, find, ERRAND, BACK, fill, judge, fresh: () => ({ now: [], at: 0, done: 0 }) };
})(globalThis);
