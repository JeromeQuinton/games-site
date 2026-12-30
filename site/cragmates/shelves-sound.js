// The falling shelves' sounds, on the game's own stone and wood (sound.js). Loads after sound.js.
(function (root) {
const { FX, note, kit } = root.Sound._, { tone, hiss, swell, boom, splinter, duck, chordNote, carved } = kit, o = () => kit.out;
// Two ropes part one after the other, each with a twang, and then the air rushes. More stone falls with a deeper rush.
FX.shelfcut = (t, stone = 0) => { for (const [d, m] of [[0, 67], [.15, 60]]) { note('snap', 60, t + d, .9); note('pluck', m, t + d, .8, .25, o(), -7); hiss(o(), t + d, .07, .5, 2600, 'bandpass', 900); } note('squeeze', 55, t + .03, .3, .16, o(), -6); carved('whoosh', t + .18, .8, 1.05 - Math.min(5, stone) * .06); swell(t + .18, .3, .42, .5, 900, 220); };
// Each one it meets on the way down is a step up the chord, a little lighter each time.
FX.shelfhit = (t, n = 1) => { const i = Math.min(12, n) - 1, v = .7 - i * .03; tone(o(), 'sine', 170, t, .2, v * .6, 45); note('log', 48 + i, t, v * .8, .2); note('stomp', 56, t, v * .7, .2); note('marimba', chordNote(i, 0), t, v * .8, .3); if (i % 3 === 0) carved('crackle', t, .3, 1.3, .2); };
FX.shelfland = (t, n = 0) => { const v = Math.min(1, .55 + n * .05); duck(t, .35, .5); boom(t, v, .7); carved('boulder', t, v, .82); carved('rubble', t + .12, v * .7, 1); splinter(t + .02, 8, .5, .035); for (const [d, m] of [[0, 45], [.09, 50], [.2, 47]]) note('log', m, t + d, v * .8); if (n > 4) [0, 1, 2].forEach(i => note('horn', chordNote(i * 2, 0), t + .1 + i * .07, .4, .35)); };
// A winch: a ratchet clicking up, with the rope creaking round it.
FX.winch = t => { for (let i = 0; i < 12; i++) { note('tock', 58 + i * .8, t + i * .2, .4); note('block', 50 + i * .5, t + i * .2 + .02, .22); if (i % 4 === 1) note('squeeze', 50 + i, t + i * .2, .1, .3, o(), 2); } };
FX.shelfhung = t => { note('lid', 52, t, .5); note('log', 50, t, .8); note('log', 57, t + .08, .5); note('block', 69, t + .1, .3); };
})(globalThis);
