// The daily course: a different kind of day for each day of the week, worked out from the date alone, so it is the same for everyone. Everything on it is already in the game.
(function (root) {
if (!root.Quick && typeof require === 'function') require('./quick.js');
const { Core, Courses, Rush } = root, FIRST = 18; // Silent Reach stays a surprise, as it always has on the daily
// From this day on. Days before it, and a result saved before this file existed, keep the road they had.
const START = 20816;
// Thief day: where the magpie comes on each road, and how fast it flies there (place@speed). Measured with automatic riders: always over open ground, never two at once, and each one caught by some riders and missed by others.
const MAGPIE = {
  light: '32@10.48 248@12.5',
  dew: '118@9.9 292@12.9',
  fork: '64@11.2 268@12.1',
  moth: '30@10.2 200@10 350@9.5',
  bough: '36@11.3 264@10.6',
  line: '92@12.7 314@12.8',
  wind: '92@9.9 366@11.7',
  glass: '30@11 286@10.9 558@10.6',
  star: '198@10.4 422@9.8',
  serpent: '98@9.1 254@10.9 490@11.3',
  belt: '158@11.9 326@12.8 566@10.8',
  boom: '34@15.7 236@13.4 492@14.85',
  plate: '28@12.2 342@11.5 654@12.3',
  storm: '164@10.8 324@11.5 532@10.35 696@12.35',
  thrum: '66@10.85 336@11.05 486@11.3 670@11.4'
};
// Monday first. short: for the button. next: what tomorrow brings.
const KINDS = [
  { id: 'roads', name: 'Two roads day', short: 'Two roads', text: 'A gold ring costs a light and throws you to the high road.', next: 'a gold ring and a high road' },
  { id: 'rush', name: 'Rush day', short: 'Rush day', text: 'Faster, with rockets to dodge and powers to grab.', next: 'rockets to dodge' },
  { id: 'gear', name: 'Gear day', short: 'Gear day', text: '', next: 'gear on loan for all' },
  { id: 'night', name: 'Night day', short: 'Night day', text: 'The road after dark, with few lamps and the Hush behind you.', next: 'a road after dark' },
  { id: 'thief', name: 'Thief day', short: 'Thief day', text: 'A magpie flies ahead with a light. Run smoothly to catch it. It comes more than once.', next: 'a magpie to catch' },
  { id: 'giant', name: 'Giant day', short: 'Giant day', text: 'Something enormous wakes up near the end. Outrun it.', next: 'something enormous' },
  { id: 'wild', name: 'Wild day', short: 'Wild day', text: '', next: 'a road with a twist' }
];
const GEARS = ['silk', 'hook', 'stone', 'magnet', 'boots', 'comet', 'thistle'];
const roads = c => c.items.some(o => o.t === 'ring' && o.road), giant = c => !!(root.GiantChase && root.GiantChase.CHASES[c.id]);
// Which courses each kind may use.
const pool = {}, may = k => pool[k] || (pool[k] = Courses.list.slice(0, FIRST).map((c, i) => i).filter(i => { const c = Courses.list[i]; return k === 'roads' ? roads(c) : k === 'giant' ? giant(c) : k === 'rush' || k === 'thief' ? !giant(c) : k === 'wild' ? !c.hush : true; }));
const dow = day => (day + 3) % 7, week = day => Math.floor((day + 3) / 7);
// The seven courses of a week: no course twice in it, nor within four days of itself in the week before, nor the same kind of day on it again for five weeks. The scarcest kinds choose first.
const ORDER = [5, 0, 4, 1, 3, 2, 6], STEP = [3, 7, 5, 7, 4, 1, 2], weeks = {};
function plan(w) {
  if (weeks[w]) return weeks[w]; const out = [], past = []; for (let q = w - 1; q >= Math.max(week(START), w - 5); q--) past.push(plan(q));
  for (const k of ORDER) { const list = may(KINDS[k].id); let n = (w * STEP[k] + k) % list.length, tries = 0; while (tries++ < list.length && (out.includes(list[n]) || (past[0] || []).some((c, j) => c === list[n] && k + 7 - j < 5) || list.length > 9 && past.some(q => q[k] === list[n]))) n = (n + 1) % list.length; out[k] = list[n]; }
  return weeks[w] = out;
}
const kind = day => KINDS[dow(day)], old = Courses.daily, made = {};
// The road itself. Letters and flames stay on the ordinary courses, but keep their place in the list, because everything is known by its number.
function build(day) {
  if (made[day]) return made[day]; const k = kind(day), i = plan(week(day))[dow(day)], L = Courses.list[i], w = week(day); let C, name = k.name, text = k.text, gear = 'scarf';
  if (k.id === 'wild') { const t = w % Courses.TWIST.length; C = Courses.twisted(day, i, t, gear); text = `${C.twist}. ${C.text}`; }
  else {
    C = k.id === 'night' ? Courses.night(i) : k.id === 'roads' || k.id === 'gear' ? L : Courses.quick(i); if (k.id === 'gear') { gear = GEARS[w % GEARS.length]; text = `${Core.GEAR[gear].name}. ${Core.GEAR[gear].text}`; }
    const gone = o => ({ t: 'gone', x: o.x, y: o.y, id: o.id }), extra = (o, n) => k.id === 'thief' && n >= L.items.length && o.t !== 'thief' && o.t !== 'power';
    C = Object.assign({}, C, { items: C.items.map((o, n) => o.t === 'card' || o.t === 'wick' || o.t === 'tap' || o.t === 'hold' || extra(o, n) ? gone(o) : o) });
    // On Thief day it comes at the places and speeds in MAGPIE. The first takes the place of the one from the Rush ride.
    if (k.id === 'thief') { const t = C.items.find(o => o.t === 'thief'), was = C.items.indexOf(t); MAGPIE[L.id].split(' ').forEach((q, n) => { const [x, v] = q.split('@').map(Number), p = C.pieces.find(p => p.main && x >= p.x0 && x <= p.x1), id = n ? C.items.length : was; C.items[id] = Object.assign({}, t, { x, y: Core.surf(p, x, x), v, id }); }); Rush.ready(C); }
    Courses.index(C);
  }
  return made[day] = Object.assign(C, { id: L.id + '-day', day: L.id, daily: day, from: i, gear, twist: name, text, show: null, says: [], quick: false, week: true });
}
// was: the result saved for that day, if there is one. One saved before the week began on that player's phone goes with the older road.
const of = (day, was) => day < START || was && was.day === day && !was.week ? old(day) : build(day);
// Words for the page. Tomorrow never says which road, only what kind of day.
const short = day => day < START ? '' : kind(day).short, ahead = day => day + 1 < START ? 'a new road' : `${kind(day + 1).name}: ${kind(day + 1).next}`, cap = s => s[0].toUpperCase() + s.slice(1);
root.Week = { START, KINDS, GEARS, plan, kind, build, of, dow, short, ahead, cap }; Courses.daily = of;
})(globalThis);
