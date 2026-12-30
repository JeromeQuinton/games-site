// The order in which things turn up for a new player: one at a time, each with one plain line. Words and rules only; game.js shows them.
// save.opens lists what has turned up. save.lately is the newest one, until it has been looked at. Nothing is ever taken off the list.
(function (root) {
const ALL = {
  rush: ['Rush', 'Any road, faster, with rockets. It is up to you.'],
  race: ['Race', 'On any road you have delivered. Outrun the Hush or Brisk.'],
  satchel: ['Your satchel', 'It is in the village. Spend your sparks there.'],
  night: ['Night rides', 'Win two of a road’s three marks to ride it in the dark.'],
  prac: ['Practice', 'In the village. Start from any lamp post you have reached.'],
  daily: ['Daily', 'A new ride every day. It is under More rides.'],
  whale: ['The Whale Song', 'One minute, to its own music. It is under More rides.'],
  job: ['Jobs', 'On roads you have delivered. The first time pays 80 sparks.'],
  mallow: ['Mallow wants a race', 'Whoever picks up more sparks wins.'],
  slip: ['The Slipstream', 'Fly behind a giant bird. It is under More rides.'],
  symphony: ['The Pale Orchard', 'A road laid out to its own tune. Under More rides.'],
  storm: ['Storms', 'On Canopy Fork. Gusts blow out lights. Ride smoothly.'],
  shade: ['Shadows', 'They eat the light. Find a weapon. Under More rides.'],
  glass: ['The Night Jugglers', 'They throw the dark. Find the Moonglass and send it back.'],
  king: ['The Hollow King', 'The biggest shadow of all. Choose a weapon and face him.'],
  trips: ['Journeys', 'Several roads in one go. They are under More rides.'],
  wren: ['Wren wants a race', 'Whoever makes more perfects wins.'],
  goals: ['Small goals', 'Three things to try. Each pays 30 sparks.'],
  dares: ['Gear challenges', 'Borrow some gear and try one thing with it.']
};
// What the ride just finished could bring, first come first served. w: n (courses delivered), rough (a ride with many falls), night (a course is ready to ride in the dark), trips, storm (a road with a storm is delivered), dares (one of them can be taken), glass (the fourth shadow ride has opened and is not ridden yet), king (the same for the fifth), met (rivals already seen).
const TURN = [
  ['shade', w => w.n > 3], ['storm', w => w.n > 4 && w.storm], ['glass', w => w.glass], ['king', w => w.king],
  ['rush', w => w.n > 0], ['satchel', () => true], ['race', w => w.n > 2], ['night', w => w.night], ['prac', w => w.rough], ['daily', w => w.n > 1], ['job', w => w.n > 0], ['whale', w => w.n > 2], ['trips', w => w.trips], ['slip', w => w.n > 4], ['symphony', w => w.n > 6],
  ['goals', () => true], ['dares', w => w.dares], ['mallow', w => w.n > 5 && w.met < 3], ['wren', w => w.n > 8 && w.met < 4], ['prac', () => true], ['night', () => true]
];
const next = (opens, w) => { const q = TURN.find(([id, can]) => !opens.includes(id) && can(w)); return q ? q[0] : ''; };
// The ways to ride. For a new player one joins the row once it has turned up, and only on roads where it can be ridden (Night: on any road delivered, to say what it needs). 'row' in the list: an old save, which keeps the whole row.
const way = (opens, q, done) => q.id === 'day' || opens.includes('row') || opens.includes(q.id) && (q.id === 'race' ? done : q.id === 'night' ? done || q.open : q.open);
// The road to go on with: this one if it is not delivered yet, else the next in its region, else the first there is. -1: every open road is delivered.
const road = (i, n, left, reg) => { if (left(i)) return i; for (let j = i + 1; j < n && reg(j) === reg(i); j++) if (left(j)) return j; for (let j = 0; j < n; j++) if (left(j)) return j; return -1; };
// Every open road is delivered: which kind of thing the big button leads to. can: the kinds that have something not done yet, best first; lately: the kinds led to so far, newest last. It is the one never led to, or the one longest ago.
const beyond = (can, lately) => can.slice().sort((a, b) => lately.lastIndexOf(a) - lately.lastIndexOf(b))[0] || '';
// A save from before this list keeps every button it had.
function had(s) { const b = s && s.best && typeof s.best === 'object' ? s.best : {}, n = root.Courses.list.filter(c => b[c.id]).length; return ['row', 'rush', 'race', 'satchel', 'night', 'job', 'goals'].concat(n ? ['prac'] : [], n > 1 ? ['daily'] : [], n > 2 ? ['whale'] : [], n > 3 || s && s.trip ? ['trips'] : [], n > 3 ? ['dares'] : [], n > 4 && root.Storm && Object.keys(root.Storm.ROADS).some(id => b[id]) ? ['storm'] : [], n > 3 ? ['shade'] : [], n > 11 && b['a-eater'] ? ['glass'] : [], n > 14 && b['a-glass'] ? ['king'] : [], n > 4 ? ['slip'] : [], n > 6 ? ['symphony'] : [], n > 5 ? ['mallow'] : [], n > 8 ? ['wren'] : []); }
// opensN is how many courses were delivered when the list was last added to. More than that means a version without the list has been played since, so it gets that version's buttons too.
const count = s => root.Courses.list.filter(c => s.best && s.best[c.id]).length;
const mend = s => { if (count(s) > s.opensN) { s.opens = s.opens.concat(had(s)); s.opensN = count(s); } s.opens = [...new Set(s.opens.filter(id => id === 'row' || Object.keys(ALL).includes(id)))]; if (!Object.keys(ALL).includes(s.lately) && !/^r[1-3]$/.test(s.lately)) s.lately = ''; return s; };
// News on a results card, one piece at a time, the first of these that there is. Those in KEEP wait in save.later for a card with nothing bigger on it, oldest first within a kind. The rest can be seen in the village anyway. Only the newest rank counts.
const NEWS = ['root', 'region', 'vesper', 'rank', 'buy', 'open', 'prize', 'scarf', 'night', 'flames', 'marks'], KEEP = ['rank', 'prize', 'scarf'], of = s => s.split(':')[0];
const news = (now, later) => { const up = now.some(s => of(s) === 'rank'), all = [...new Set(later.filter(s => !up || of(s) !== 'rank').concat(now))].sort((a, b) => NEWS.indexOf(of(a)) - NEWS.indexOf(of(b))); return { say: all[0] || '', later: all.slice(1).filter(s => KEEP.includes(of(s))).slice(0, 40) }; };
const waits = v => Array.isArray(v) ? [...new Set(v.filter(s => typeof s === 'string' && /^(rank:\d{1,2}|scarf:\d{1,2}|prize:[a-z][\w-]{0,24})$/.test(s)))].slice(0, 40) : [];
const join = (a, b) => { a.later = waits(waits(a.later).concat(waits(b.later))); return a; };
root.Order = { ALL, TURN, NEWS, next, way, road, beyond, had, news, join, mend: s => { s.later = waits(s.later); return mend(s); }, fresh: () => ({ opens: [], opensN: 0, lately: '', later: [] }) };
})(typeof window === 'undefined' ? globalThis : window);
