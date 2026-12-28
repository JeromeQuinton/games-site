// The practice yard behind the inn: straw foes as tough as your level, which cannot hurt you and always get back up. No loot, no levels.
(function (root) {
'use strict';
const C = root.Content;
C.foe({ id: 'straw', name: 'Straw Man', art: 'straw', hp: 300, dmg: 0, speed: 0, size: .4, xp: 0, sight: 30, blurb: 'Stands there. It’s what he’s for.', attacks: [] });
C.foe({ id: 'straw-small', name: 'Straw Nephew', art: 'straw', hp: 26, dmg: 0, speed: 0, size: .3, xp: 0, sight: 30, scale: .75, blurb: 'There are five. Good for anything that hits a crowd.', attacks: [] });
C.foe({ id: 'straw-swinger', name: 'Straw Aunt', art: 'straw-swinger', heavy: true, hp: 500, dmg: 6, speed: 0, size: .4, xp: 0, sight: 30, blurb: 'Swings slowly. Dodge it, or raise a shield just in time.', attacks: [{ do: 'swipe', range: 2.1, windup: 1, rest: 1.5 }] });
C.foe({ id: 'straw-thrower', name: 'Straw Uncle', art: 'straw-thrower', heavy: true, hp: 500, dmg: 5, speed: 0, size: .4, xp: 0, sight: 30, keep: 5, blurb: 'Throws turnips. They’re soft. He’s sorry.', attacks: [{ do: 'shoot', look: 'turnip', range: 8, count: 1, speed: 4.6, windup: .9, rest: 1.8 }] });
const MAP = ['TTTTTTTTTTTTTTTTTTTTTTTTTT', 'TTTTTTTTTTTTTTTTTTTTTTTTTT', 'TTTffffffffffffffffffffTTT', 'TT..n.n....w.....o......TT', 'TT...n..................TT', 'TT..n.n....m.......u....TT', 'TT......................TT', 'TT.......pppp...........TT', 'TT....@ppp..ppppppp.....TT', 'TTd.......m.............TT', 'TT................t.....TT', 'TT..w......o............TT', 'TTTffffffffffffffffffffTTT', 'TTTTTTTTTTTTTTTTTTTTTTTTTT', 'TTTTTTTTTTTTTTTTTTTTTTTTTT'];
const build = () => ({ id: 'yard', name: 'The Practice Yard', wide: true, bright: true, yard: true, theme: 'butterbank', level: root.Game ? root.Game.save.level || 1 : 1, music: 'camp', map: MAP, goals: [], events: [], marks: {
  '@': { start: true }, f: { prop: 'fence', name: '' }, d: { door: 'village', name: 'Back to the inn' }, m: { pack: ['straw'] }, n: { pack: ['straw-small'] }, u: { pack: ['straw-thrower'] }, t: { pack: ['straw-swinger'] }, w: { crate: 'water-barrel' }, o: { crate: 'oil-barrel' } } });
Object.defineProperty(C.areas, 'yard', { get: build, enumerable: false, configurable: true });
})(typeof window === 'undefined' ? globalThis : window);
// A guardian fought again from the inn's wall, as the party remembers it: the same fight at your own level, a little sharper and with one blow it never showed you before (`again` in foes.js), against the clock. Nothing is dropped or earned.
(function (root) {
'use strict';
const C = root.Content, W = 30, H = 24, LAND = { stag: ['canopy', 'm', 'water-barrel'], starter: ['butterbank', 'o', 'oil-barrel'], bell: ['reedwater', '~', 'water-barrel'], engine: ['orchard', 'o', 'water-barrel'], root: ['underbough', 'm', 'oil-barrel'] };
function remembered(id, level) {
  const src = Object.values(C.areas).flatMap(a => Object.values(a.marks || {})).find(m => m.guardian === id); if (!src) return null; const [theme, floor, barrel] = LAND[id] || LAND.stag;
  const M = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => { const r = Math.hypot((x - W / 2 + .5) / 12.4, (y - 11) / 9.2) + Math.sin(x * 2.1 + y * 1.7) * .035; return r < 1 ? r > .78 && (x * 7 + y * 3) % 11 < 3 ? floor : '.' : 'T'; }));
  for (const [x, y, c] of [[W / 2, 18, '@'], [W / 2, 8, 'G'], [6, 8, 'b'], [23, 8, 'b'], [6, 14, 'b'], [23, 14, 'b'], [11, 18, 'p'], [19, 18, 'p']]) M[y][x] = c === 'p' ? 'j' : c;
  return { id: 'remembered', name: src.name, wide: true, memory: id, theme, music: src.music || id, level, map: M.map(r => r.join('')), events: [], seed: 5,
    goals: [{ do: 'beat', foe: id, text: 'Calm ' + src.name.replace(/^The /, 'the ') + ' again' }], marks: { '@': { start: true }, G: { guardian: id, name: src.name, arena: 9, again: C.foes[id].again, music: src.music || id, then: [] }, b: { crate: barrel }, j: { crate: 'pot' } } };
}
root.Remembered = { area: remembered, mods: { hp: 1.1, dmg: 1.1, speed: 1.05 } };
})(typeof window === 'undefined' ? globalThis : window);
