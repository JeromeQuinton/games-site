// The order in which things turn up for a new player: one at a time, each with one plain line. Words and rules only; game.js shows them.
// save.opens lists what has turned up. save.lately is the newest one, until it has been looked at. Nothing is ever taken off the list.
(function (root) {
const ALL = {
  rush: ['Rush', 'Any road, faster, with rockets. It is up to you.'],
  race: ['Race', 'Outrun the Hush, or beat Brisk to the lamp posts.'],
  satchel: ['Your satchel', 'Spend your sparks on gear and scarves.'],
  night: ['Night rides', 'Two marks on a course let you ride it in the dark.'],
  prac: ['Practice', 'Start from any lamp post you have reached.'],
  daily: ['Daily', 'A different ride every day, the same for everyone.'],
  whale: ['The Whale Song', 'A one-minute ride set to its own music.'],
  job: ['Jobs', 'Carry something for someone. The first time pays 80 sparks.'],
  mallow: ['Mallow wants a race', 'Whoever picks up more sparks wins.'],
  slip: ['The Slipstream', 'Catch the wind behind a giant bird, then outrun the sky.'],
  storm: ['Storms', 'Gusts blow out your lights. Ride smoothly to win them back.'],
  shade: ['Shadows', 'They eat the light. Find a weapon and set it free.'],
  trips: ['Journeys', 'Several roads in one go, with the same lights.'],
  wren: ['Wren wants a race', 'Whoever makes more perfects wins.'],
  goals: ['Small goals', 'Three things to try. Each pays 30 sparks.'],
  dares: ['Gear challenges', 'Borrow some gear and try one thing with it.']
};
// What the ride just finished could bring, first come first served. w: n (courses delivered), rough (a ride with many falls), night (a course is ready to ride in the dark), trips, storm (a road with a storm is delivered), dares (one of them can be taken), met (rivals already seen).
const TURN = [
  ['shade', w => w.n > 3], ['storm', w => w.n > 4 && w.storm],
  ['rush', w => w.n > 0], ['satchel', () => true], ['race', w => w.n > 2], ['night', w => w.night], ['prac', w => w.rough], ['daily', w => w.n > 1], ['job', w => w.n > 0], ['whale', w => w.n > 2], ['trips', w => w.trips], ['slip', w => w.n > 4],
  ['goals', () => true], ['dares', w => w.dares], ['mallow', w => w.n > 5 && w.met < 3], ['wren', w => w.n > 8 && w.met < 4], ['prac', () => true], ['night', () => true]
];
const next = (opens, w) => { const q = TURN.find(([id, can]) => !opens.includes(id) && can(w)); return q ? q[0] : ''; };
// The ways to ride. For a new player one joins the row once it has turned up, and only on roads where it can be ridden (Night: on any road delivered, to say what it needs). 'row' in the list: an old save, which keeps the whole row.
const way = (opens, q, done) => q.id === 'day' || opens.includes('row') || opens.includes(q.id) && (q.id === 'race' ? done : q.id === 'night' ? done || q.open : q.open);
// The road to go on with: this one if it is not delivered yet, else the next in its region, else the first there is. -1: every open road is delivered.
const road = (i, n, left, reg) => { if (left(i)) return i; for (let j = i + 1; j < n && reg(j) === reg(i); j++) if (left(j)) return j; for (let j = 0; j < n; j++) if (left(j)) return j; return -1; };
// A save from before this list keeps every button it had.
function had(s) { const b = s && s.best && typeof s.best === 'object' ? s.best : {}, n = root.Courses.list.filter(c => b[c.id]).length; return ['row', 'rush', 'race', 'satchel', 'night', 'job', 'goals'].concat(n ? ['prac'] : [], n > 1 ? ['daily'] : [], n > 2 ? ['whale'] : [], n > 3 || s && s.trip ? ['trips'] : [], n > 3 ? ['dares'] : [], n > 4 && root.Storm && Object.keys(root.Storm.ROADS).some(id => b[id]) ? ['storm'] : [], n > 3 ? ['shade'] : [], n > 4 ? ['slip'] : [], n > 5 ? ['mallow'] : [], n > 8 ? ['wren'] : []); }
// opensN is how many courses were delivered when the list was last added to. More than that means a version without the list has been played since, so it gets that version's buttons too.
const count = s => root.Courses.list.filter(c => s.best && s.best[c.id]).length;
const mend = s => { if (count(s) > s.opensN) { s.opens = s.opens.concat(had(s)); s.opensN = count(s); } s.opens = [...new Set(s.opens.filter(id => id === 'row' || Object.keys(ALL).includes(id)))]; if (!Object.keys(ALL).includes(s.lately) && !/^r[1-3]$/.test(s.lately)) s.lately = ''; return s; };
root.Order = { ALL, TURN, next, way, road, had, mend, fresh: () => ({ opens: [], opensN: 0, lately: '' }) };
})(typeof window === 'undefined' ? globalThis : window);
