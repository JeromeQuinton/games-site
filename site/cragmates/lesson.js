// The first run: a short script that stops the game and waits while the player tries each thing once.
// Each step lets critters climb, waits for "when", then freezes until "done". A step with no "say" never freezes.
(function (root) {
const R = root.Rules, all = g => !g.critters.length && !g.queue.length, low = y => g => g.critters.some(k => !k.fall && k.y > y), at = (g, c, r) => g.cells[r][c];
const has = (c, r) => g => !!at(g, c, r).mate;
const STEPS = [
  { when: g => g.critters.some(k => k.rush && k.y > 3.1), skip: g => g.charge < 1, say: 'They’re after your lanterns!', quake: true, cheer: 'Critters are cold. They crowd a lantern until it goes out.' },
  { after: all, send: ['1n'], when: low(1), say: 'Another one is on its way up to the lanterns. Tuff drops boulders on everything below.', card: 0, cell: [1, 5], cheer: 'Boulders only hit Tuff’s own column.' },
  { after: all, send: ['1nn'], when: low(-.2), say: 'Fern blocks the way and holds critters under Tuff’s boulders.', card: 1, cell: [1, 1], cheer: 'Critters bite mates that block them.' },
  { after: all, send: ['1nnnn'], when: g => g.critters.filter(k => !k.fall && k.y > -.4).length > 2, say: 'A beaten mate isn’t gone. It holds on to the tower as stone. Do it yourself and it slams everything nearby. It’s free!', tap: [1, 1], stone: true, cheer: 'Slam! And now there’s a wall in the way.' },
  { after: all, send: ['1nn'], text: 'Watch. They have to climb around stone, and Fern’s thorns still prick them.', when: all },
  { send: ['2nn'], when: low(-.3), say: 'You can build on stone, and a mate up there hits 40% harder. Pebble shoots in every direction, so put it on Fern’s stone.', card: 2, cell: [1, 1], cheer: 'Raised! Losing a mate can make your tower stronger.' },
  { after: all, when: all, say: 'Now you’re defended, grow some coins. Pip never fights, so always place Tuff or Pebble first.', card: 3, cell: [0, 1], cheer: 'Every stone keeps part of its mate’s job. Pip’s would still grow a few coins.' },
  { when: all, say: 'Spend spare coins on upgrades.', tap: [1, 5], cheer: 'Upgraded mates hit much harder.' },
  { send: ['0nn', '2nn', '4nn', '3ss'], when: g => g.queue.length === 0 && low(.9)(g), say: 'Too many at once? Knocking critters off fills Rockfall, which hits the whole tower.', quake: true, cheer: 'Knock several off together and each one pays more.' },
  { after: all, free: true, text: 'Your turn. Guard the columns with a red mark, then spend the rest.', send: ['4nn', '2nn', '3ss', '1nnn', '4nn'], slow: 3.2, when: all }];

function start(g) { g.lesson = { i: -1, held: false, begun: false }; R.rush(g); g.coins = 100; g.only = []; next(g); }
const step = g => STEPS[g.lesson.i];
function next(g) {
  const L = g.lesson; L.held = g.hold = false; L.begun = false; L.i++; g.only = []; g.spot = null; if (L.i >= STEPS.length) { g.only = null; R.finish(g, 'won'); }
}
// Called after every rules step, and while the game is frozen.
function run(g) {
  const L = g.lesson; if (!L || g.over) return; const s = step(g);
  if (L.held) { if (s.card !== undefined ? has(...s.cell)(g) : s.tap ? s.stone ? !!at(g, ...s.tap).stone : at(g, ...s.tap).mate.level > 1 : s.quake ? g.charge < 1 : L.ok) { L.ok = false; const cheer = s.cheer; next(g); L.cheer = cheer || ''; } return; }
  if (s.skip && s.skip(g)) { next(g); L.cheer = s.cheer; return; }
  if (!L.begun) { if (s.after && !s.after(g)) return; L.begun = true; if (s.free) { g.only = null; L.cheer = ''; g.coins = Math.max(g.coins, 240); } if (s.text) L.cheer = s.text; let t = .4; for (const q of s.send || []) { const c = +q[0]; g.events.push({ t: 'warn', c, wait: Math.max(0, t - .4) }); for (const type of q.slice(1)) { g.queue.push({ at: g.time + t, type, c }); t += type === 's' ? .45 : .8; } t += s.slow || .1; } g.queue.sort((a, b) => a.at - b.at); return; }
  if (!s.when(g) && !(s.say && s.send && all(g))) return; if (!s.say)   // carry on even if every critter was knocked off early
    return next(g);
  L.held = g.hold = true; L.cheer = '';
  if (s.card !== undefined) { g.only = [s.card]; g.spot = s.cell; g.coins = Math.max(g.coins, R.MATES[s.card].cost); }
  if (s.tap && !s.stone) g.coins = Math.max(g.coins, R.MATES[at(g, ...s.tap).mate.kind].up[0]); if (s.quake) g.charge = 1;
}
// What to tell the player right now, given the card in their hand and the panel they have open.
function prompt(g, pick, open) {
  const L = g.lesson, s = step(g); if (!s || !L.held) return s && L.cheer ? { text: L.cheer } : null;
  const name = s.card !== undefined && R.MATES[s.card].name; return { text: s.say, act: s.card !== undefined ? pick === s.card ? 'Now tap the glowing ledge.' : `Tap ${name} below.` : s.tap ? open ? s.stone ? 'Tap Turn to stone.' : 'Tap Upgrade.' : `Tap ${s.stone ? 'Fern' : 'Tuff'} on the tower.` : s.quake ? 'Tap Rockfall.' : '', button: s.button, card: pick === s.card ? undefined : s.card, cell: s.tap && !open ? s.tap : pick === s.card ? s.cell : null, quake: s.quake, high: (s.cell || s.tap || [0, 0])[1] > 2 };
}
root.Lesson = { STEPS, start, run, prompt, step };
if (typeof module !== 'undefined') module.exports = root.Lesson;
})(globalThis);
