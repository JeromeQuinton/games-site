// Small goals: three at a time, judged from one run. t is the tally of the run, w says what the player has opened so far.
(function (root) {
const night = w => w.nights, two = w => w.regions > 1, any = () => true;
const POOL = [
  ['skim3', 'Slip past 3 thorns or bells by a whisker in one run', t => t.skim >= 3, any],
  ['clean8', 'Make 8 smooth landings in one run', t => t.clean >= 8, any],
  ['hoop', 'Fly through a striped hoop', t => t.hoop >= 1, any],
  ['nohit', 'Deliver without hitting anything', t => !t.hits, any],
  ['ring2', 'Use 2 gold rings in one run', t => t.ring >= 2, w => w.courses >= 3],
  ['moth3', 'Hop on 3 moths in one run', t => t.stomp >= 3, w => w.courses >= 4],
  ['noring', 'Deliver without a gold ring where there is one', t => t.rings > 0 && !t.ring, w => w.courses >= 3],
  ['bloom5', 'Bounce on 5 bellblooms in one run', t => t.bounce >= 5, w => w.courses >= 2],
  ['fire15', 'Stay on fire for 15 seconds in one run', t => t.fire >= 15, any],
  ['flame', 'Bring home a special flame', t => t.wicks > 0, w => w.wicksLeft],
  ['motes100', 'Pick up 100 motes in one run', t => t.motes >= 100, any],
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
  ['moth6', 'Hop on 6 moths in one run', t => t.stomp >= 6, w => w.courses >= 4],
  ['express', 'Beat an Express time', t => t.express, any],
  ['thief', 'Deliver with no hits, no falls and 100 motes', t => !t.hits && !t.falls && t.motes >= 100, w => w.courses >= 4],
  ['perfect4', 'Get 4 perfect moments in one run', t => t.perfect >= 4, any],
  ['two', 'Pull off 2 different named moves in one run', t => t.moves >= 2, w => w.courses >= 2],
  ['perfect8', 'Get 8 perfect moments in one run', t => t.perfect >= 8, w => w.courses >= 5],
  ['three', 'Pull off 3 different named moves in one run', t => t.moves >= 3, w => w.courses >= 5]
];
const find = id => POOL.find(p => p[0] === id);
// Keeps three goals on the go. at remembers how far through the list we are, so a finished goal does not come straight back.
function fill(g, w) { g.now = g.now.filter(id => find(id) && find(id)[3](w)); for (let i = 0; i < POOL.length && g.now.length < 3; i++) { const p = POOL[g.at % POOL.length]; g.at++; if (!g.now.includes(p[0]) && p[3](w)) g.now.push(p[0]); } return g; }
function judge(g, t) { const won = g.now.filter(id => find(id)[2](t)); g.now = g.now.filter(id => !won.includes(id)); g.done += won.length; return won.map(id => find(id)[1]); }
root.Goals = { POOL, find, fill, judge, fresh: () => ({ now: [], at: 0, done: 0 }) };
})(globalThis);
