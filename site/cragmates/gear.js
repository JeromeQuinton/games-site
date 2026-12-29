// Gear: one thing each mate can carry. A piece changes what that mate does rather than how hard it hits, and its two pieces suit different towers. No drawing here, and it must load before core.js.
// Nothing is stored about which pieces are owned: they come from the stars and storm marks a save already holds, so they can't be lost or bought. "gear" in the save says who carries what.
(function (root) {
const SLOT = 3;   // the rank at which a mate can carry one
// In the order they are found. "kind" is the mate's place in MATES.
const LIST = [
  { id: 'mortar', kind: 0, name: 'Mortar pouch', tell: 'Boulders mend each stone they pass', best: 'Good with lots of stone' },
  { id: 'clay', kind: 2, name: 'Wet clay', tell: 'Critters it hits climb a little slower for 3 seconds, and can’t heal or grow', best: 'Good against Menders and Snowpuffs' },
  { id: 'boots', kind: 0, name: 'Big boots', tell: 'Stamps from any ledge, but boulders hit a tenth less', best: 'Good when critters get up high' },
  { id: 'skip', kind: 2, name: 'Skipping stones', tell: 'Each shot skips on to one more critter close by, at just over half strength', best: 'Good against crowds' },
  { id: 'sun', kind: 4, name: 'Sun bell', tell: 'Its ring hurries the mates it reaches, thaws them and tears webs', best: 'Good on Frozen Summit and in Webwood' },
  { id: 'hush', kind: 4, name: 'Hush bell', tell: 'Critters it rings can’t bite for a second', best: 'Good against Ramhorns and big bites' },
  { id: 'bramble', kind: 1, name: 'Long brambles', tell: 'Slows and pricks critters that climb past on either side of it', best: 'Good against fast critters' },
  { id: 'coals', kind: 5, name: 'Hot coals', tell: 'Every critter close by catches fire, not just the ones it aims at', best: 'Good against crowds' },
  { id: 'pan', kind: 9, name: 'Gold pan', tell: 'Its rocks shake 2 coins out of every critter they hit', best: 'Good for finishing your mates early' },
  { id: 'iron', kind: 8, name: 'Iron toecap', tell: 'Kicks hit bosses much harder and knock them down a little', best: 'Good against bosses' },
  { id: 'ivy', kind: 1, name: 'Ivy roots', tell: 'The stone it leaves mends itself and any stone beside it, and pricks whatever touches them', best: 'Good if you make lots of stone' },
  { id: 'kiln', kind: 5, name: 'Kiln bricks', tell: 'Stone beside it takes a third less from every bite', best: 'Good for building walls' },
  { id: 'shale', kind: 9, name: 'Split shale', tell: 'A rock that drops down a gap breaks in two and falls down the next column as well', best: 'Good on ledges with gaps' },
  { id: 'spring', kind: 8, name: 'Spring heels', tell: 'It lands so hard after a kick that critters on its ledge slip down a little', best: 'Good against crowds' }];
const MEND = .15, CLAY = 3, BOOTS = .9, SKIP = .6, HOP = 1.2, HUSH = 1, STICK = .87, WAKE = 1.4;
const SNAG = 1, THORN = 5, IVY = .05, CREEP = 1.5, COALS = 4, EMBER = 1.1, KILN = .67, OVEN = 1.6, SPLIT = 1, COINS = 2, PRICK = 1.5, IRON = 2, DENT = .5, LAND = .5;
// The first six arrive one for each new star or storm mark, the rest one for every second.
const FAST = 6, needs = i => i < FAST ? i + 1 : FAST + 2 * (i - FAST + 1);
// Storm levels answer gear: critters hold on a little tighter for each piece the team brought. It takes back part of what a piece gives, never all of it.
const STORM = 1.04, LOW = 1.02, load = g => (g.stage < 2 ? LOW : STORM) ** Object.keys(g.gear || {}).length;   // half as much on Dawn and Dusk, where most pieces give little back
const stars = save => Object.values(save.hero || {}).reduce((t, n) => t + (Number.isFinite(+n) ? +n : 0), 0);
const owned = save => LIST.filter((_, i) => needs(i) <= stars(save));
// How many more new stars or storm marks until the next find, or 0 when everything is found.
const more = save => { const i = LIST.findIndex((_, i) => needs(i) > stars(save)); return i < 0 ? 0 : needs(i) - stars(save); };
const has = (save, id) => owned(save).some(o => o.id === id);
// What the team takes into a run: only pieces that are owned, on the right mate, at the right rank.
const worn = (save, rank) => { const o = {}; for (const p of owned(save)) if ((save.gear || {})[p.kind] === p.id && rank(p.kind) >= SLOT) o[p.kind] = p.id; return o; };
function mend(save) { const g = save.gear; for (const k in g || {}) if (!LIST.some(p => String(p.kind) === k && p.id === g[k])) delete g[k]; return save; }
root.Gear = { SLOT, LIST, MEND, CLAY, BOOTS, SKIP, HOP, HUSH, STICK, WAKE, SNAG, THORN, IVY, CREEP, COALS, EMBER, KILN, OVEN, SPLIT, IRON, COINS, PRICK, DENT, LAND, needs, more, STORM, LOW, load, stars, owned, has, worn, mend };
if (typeof module !== 'undefined') module.exports = root.Gear;
})(globalThis);
