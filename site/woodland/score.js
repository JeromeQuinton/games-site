// The tunes. Needs instruments.js first; sound.js plays them.
(function (root) {
'use strict';
const { KIT } = root.Sound._;
/* ---------- the score ----------
   One token per step: 1-7 scale notes, ' up an octave, , down, # and b sharpen and flatten, - holds, . rests, a space between bars is | .
   ~4 is four silent bars. p tracks pick notes from the chord (b is its root below); x X o are drum hits.
   l is the danger level a part joins at, lx the last level it plays, f the number of warm Hearthstone faces, c the number of chimes rung.
   s and sx are the first and last stage of a guardian's fight a part plays in: 0 to begin with, one more each time it changes its mind. */
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], DOR = [0, 2, 3, 5, 7, 9, 10], MIX = [0, 2, 4, 5, 7, 9, 10];
const T1 = "1 - - 3 - -|2 - - - 5, 6,|1 - - 3 - 5|6 - 5 3 - -|4 - 3 2 - 1|3 - - 1 - -|2 - 3 4 - 2|5, - - - 5, 6,",
  T2 = "1 - - 3 - -|2 - - - 5, 6,|1 - - 3 - 5|1' - 7 6 - 5|4 - 3 2 - 4|3 - 5 1' - 5|2 - - - - -", // and there it stops, one note short
  TB = "6 - - 4 - 6|5 - - 2 - -|5 - 3 1 - 3|6 - - - - 1'|1' - 6 4 - 6|5 - 3 1 - 3|4 - 2 1 - 2|5 - - - 5, 6,",
  C1 = 'F C/E Dm Bb Gm F/A Gm7 C', C2 = 'F C/E Dm Bb Gm F/A C7 F', CB = 'Bb C F/A Dm Bb F/A Gm7 C';
// The title tune: a fifth up, a step down and back, like someone calling a name across a wood. H1 asks, H2 warms, H3 goes home.
const H1 = "6, - 3 2 - 3|5 - 3 2 - -|6, - 3 4 - 3|1 - - - 5, 6,|6, - 3 2 - 3|5 - 6 7 - 5|6 - 5 4 - 2|3 - - - - -",
  H2 = "1' - 7 1' - 5|7 - 6 5 - -|6 - 5 4 - 6|5 - - 3 - -|4 - 3 4 - 6|5 - 3 1 - 2|2 - 3 2 - 7,|3 - - - - -",
  H3 = "6, - 3 2 - 3|5 - 3 2 - -|6, - 3 4 - 3|1 - - - 5, 6,|6, - 3 2 - 3|5 - 3 2 - 7,|4 - 3 2 - 7,|6, - - - - -",
  H4A = "1 - 6 5 - 6|5 - 3 2 - -|6 - 3 2 - 3|4 - 6 4 - -|2 - 6 5 - 6|5 - 3 1 - -|2 - 4 5 - 7|1' - - - - -", // the same call, fitted to the last fight
  H4 = `6, - 3 2 - 3|5 - 3 2 - -|1 - 6 5 - 6|6 - 5 3 - -|2 - 6 5 - 6|1' - 7 6 - -|6 - 4 2 - 4|5 - - - - -|${H4A}|1' - 6 5 - 6|7 - 5 2 - -|1' - 5 4 - 5|6 - 3 1 - -|4 - 1' 7 - 1'|5 - 3 1 - -|2 - 6 5 - 6|5 - - - 5 6|${H4A}`,
  CH1 = 'Dm C Bb F Dm C Gm Am', CH2 = 'F C Bb F/A Gm F/A C Am', CH3 = 'Dm C Bb F Dm C Gm Dm';
const home = (spm, x) => Object.assign({ spm, bar: 6, key: 65, sc: MAJ, ch: `${C1} ${C2} ${CB} ${C2}` }, x);
const SONGS = {
  title: { g: 1.1, spm: 236, bar: 6, key: 65, sc: MAJ, rev: .46, ch: `Dm Dm ${CH1} ${CH3} ${CH2} ${CH3} F C/E Dm Bb Gm C`, tr: [
    { i: 'harp', o: 0, v: .8, n: `~2|${H1}|~24|~6` }, { i: 'glock', o: 1, v: .3, n: `~2|${H1}|~24|~6` },
    { i: 'whistle', o: 0, v: .46, n: `~10|${H3}|~8|${H3}|~6` }, { i: 'reed', o: 0, v: .54, n: `~18|${H2}|~14` },
    { i: 'thumb', o: 1, v: .46, n: `~26|${H3}|~6` }, { i: 'cello', o: -1, v: .6, n: `~34|1 - - 3 - -|2 - - - 5, 6,|1 - - 3 - 5|6 - 5 3 - -|2 - - - - -|~1` },
    { i: 'chime', v: .3, n: "6 - - - - -|~7|~1|3 - - - - -|~7|6 - - - - -|~8|6 - - - - -|~7|3 - - - - -|~4|5 - - - - -" },
    { i: 'harp', v: .24, p: '0 . 2 3 . 2|0 2 3 4 . 2', b: 50 }, { i: 'cello', v: .15, hold: 1, b: 45, one: 1 },
    { i: 'pluck', v: .36, p: 'b . . . 1 .|b . . 2 . .', b: 41, from: 10 }, { i: 'tap', v: .1, p: '. . o . . x|. o . . x .', from: 6 }, { i: 'drum', v: .3, p: 'x . . o . .|x . o . . o', from: 18 }, { i: 'shake', v: .1, p: 'o . o x . o', from: 18 },
    { i: 'choir', v: .1, hold: 1, b: 57, from: 26 }, { i: 'horn', v: .13, hold: 1, b: 50, one: 1, from: 26 }] },
  village: home(204, { g: 1.2, rev: .3, ch: `${C1} ${C2} ${CB} ${C2} ${CH3}`, tr: [
    { i: 'thumb', o: 0, v: .3, n: `~32|${H3}` }, { i: 'glock', o: 1, v: .1, n: `~32|${H3}` },
    { i: 'harp', o: 0, v: .5, n: `${T1}|${T2}|. . . . . .|~8|${T2}|. . . . . .|~8` },
    { i: 'thumb', o: 0, v: .34, n: `~8|${T2}|. . . . . .|~24` },
    { i: 'cello', o: -1, v: .34, n: `~16|${TB}|~16` }, { i: 'whistle', o: 0, v: .22, n: `~24|${T2}|. . . . . .|~8` },
    { i: 'chime', o: 0, v: .3, n: "~15|1' - - - - -|~15|1' - - - - -|~8" },
    { i: 'harp', v: .22, p: '0 2 3 4 3 2', b: 53 }, { i: 'pluck', v: .34, p: 'b . . 1 . .', b: 41 },
    { i: 'lid', v: .16, p: '. . . x . o|. . . x . .|. . o x . o|. . . x . .' }, { i: 'shake', v: .1, p: 'o . o x . o', f: 1 },
    { i: 'reed', v: .1, hold: 1, b: 57, f: 1 }, { i: 'glock', v: .13, p: '. . 5 . 4 .|. . 3 . 4 .', b: 65, f: 2 }, { i: 'cello', v: .16, hold: 1, b: 48, f: 3, one: 1 }, { i: 'drum', v: .2, p: 'x . . o . o', f: 3 }, { i: 'choir', v: .12, hold: 1, b: 60, f: 4 }] }),
  opening: { spm: 150, bar: 6, key: 65, sc: MAJ, rev: .4, ch: 'Dm Bb C Dm Bb F/A Gm A Dm Bb Gm A Dm Bb C Dm', tr: [
    { i: 'cello', o: -1, v: .5, n: ". . . . 5, 6,|1 - - 3 - -|2 - - - - -|. . . . . .|. . . . 5, 6,|1 - - 3 - 5|4 - - 2 - -|3 - - - - -|6 - - 5 - 3|4 - - 3 - 1|2 - - - 1 7,|3, - - - 5, 6,|1 - - 3 - -|2 - - 4 - 3|2 - - - - -|. . . . . ." },
    { i: 'harp', v: .3, p: '. . . 3 . .|. . 5 . . .', b: 62 }, { i: 'tap', v: .07, p: '. o . . . o' },
    { i: 'low', v: .5, p: 'x o . . . .', l: 1 }, { i: 'pluck', v: .42, p: 'b . . b . 1', b: 41, l: 1 },
    { i: 'harp', v: .24, p: '0 2 3 4 3 2', b: 55, l: 2 }, { i: 'shake', v: .13, p: 'x o o x o o', l: 2 }, { i: 'cello', v: .2, p: '0 . 0 0 . 0', b: 50, l: 2, short: 1 },
    { i: 'drum', v: .42, p: 'X . o x . x', l: 3 }, { i: 'choir', v: .15, hold: 1, b: 58, l: 3 }] },
  butterbank: { spm: 360, bar: 6, key: 65, sc: MAJ, rev: .2, ch: 'Dm Dm C C Bb F Gm A Dm Dm C G Bb C Dm A', tr: [
    { i: 'thumb', v: .52, n: "6, - 1 3 - 1|6, - 1 3 2 1|2 - 1 7, - 5,|2 - - - 1 2|4 - 3 4 - 6|5 - 3 1 - 3|2 - 4 6 - 4|3 - - #5 - 3|6 - 3 1 - 3|6 - 3 1 2 3|2 - 5 7 - 5|#4 - 2 6, - 2|4 - 6 1' - 6|5 - 7 2' - 7|6 - 3 1 - 6,|7, - 3 #5 - -" },
    { i: 'harp', v: .24, p: '0 . 2 3 . 2', b: 53 }, { i: 'tap', v: .13, p: 'x . . o . o' },
    { i: 'pluck', v: .5, p: 'b . . 1 . b', b: 41, l: 1 }, { i: 'shake', v: .16, p: 'x o o x o x', l: 1 }, { i: 'drum', v: .4, p: 'x . . . . o|x . . x . .', l: 1, lx: 1 },
    { i: 'whistle', v: .28, n: "~8|6 - 3 1 - 3|6 - 3 1 2 3|2 - 5 7 - 5|#4 - 2 6, - 2|4 - 6 1' - 6|5 - 7 2' - 7|6 - 3 1 - 6,|7, - 3 #5 - -", l: 1 },
    { i: 'drum', v: .55, p: 'X . o x . x', l: 2 }, { i: 'cello', v: .3, p: '0 . 0 1 . 0', b: 50, l: 2, short: 1 }, { i: 'tock', v: .2, p: '. . x . x .', l: 2 },
    { i: 'reed', v: .16, p: '. . 0 . . 1', b: 60, l: 3, short: 1 }, { i: 'reed', v: .12, p: '. . 1 . . 2', b: 60, l: 3, short: 1 }, { i: 'low', v: .5, p: 'X . . x . .', l: 3 }, { i: 'glock', v: .16, p: '3 . 4 5 . 4', b: 65, l: 3 }] },
  bakery: { spm: 400, bar: 7, key: 60, sc: MIX, rev: .16, ch: 'C C Bb F C C Bb G Am F C G Am F Bb G', tr: [ // a house on four roots walks in sevens
    { i: 'reed', v: .52, n: "5 - 5 3 1 - 3|5 - 6 5 3 - -|4 - 4 2 7, - 2|4 - 6 4 1 - -|5 - 5 3 1 - 3|5 - 1' 5 3 - -|4 2 7, 2 4 - 6|5 - - 2 #7, - 2|1' - 6 3 1' - 6|4 - 6 1' 6 - 4|5 - 3 1 3 - 5|2 - 5 #7 5 - -|1' - 6 3 1' - 3'|2' - 1' 6 4 - 6|7 - 6 4 2 - 4|5 - #7 2' 5 - ." },
    { i: 'pluck', v: .55, p: 'b . 1 . b . 2', b: 41 }, { i: 'stamp', v: .3, p: 'x . o . x . .' }, { i: 'tap', v: .12, p: '. x . x . x x' },
    { i: 'harp', v: .24, p: '. 2 . 3 . 4 3', b: 55, l: 1 }, { i: 'shake', v: .15, p: 'x o x o x o o', l: 1 },
    { i: 'thumb', v: .4, n: "~8|1' - 6 3 1' - 6|4 - 6 1' 6 - 4|5 - 3 1 3 - 5|2 - 5 #7 5 - -|1' - 6 3 1' - 3'|2' - 1' 6 4 - 6|7 - 6 4 2 - 4|5 - #7 2' 5 - .", o: 1, l: 1 },
    { i: 'drum', v: .5, p: 'X . x . X . x', l: 2 }, { i: 'cello', v: .3, p: '0 . 0 . 0 0 1', b: 48, l: 2, short: 1 }, { i: 'lid', v: .13, p: '. . . . x . o', l: 2 },
    { i: 'low', v: .5, p: 'X . . . X . .', l: 3 }, { i: 'glock', v: .16, p: '3 . 4 . 5 4 3', b: 64, l: 3 }, { i: 'horn', v: .2, hold: 1, b: 53, l: 3, one: 1 }] },
  fair: { g: 1, spm: 396, bar: 6, key: 62, sc: MAJ, rev: .3, ch: 'D D G A D Bm G A D D G A Bm A D D G D A Bm G D Em A G D A Bm G A D D', tr: [ // the village band at dusk, one more player joining for every good throw
    { i: 'reed', v: .56, n: "1 3 5 1' 5 3|5 - 3 5 - 3|4 6 1' 6 4 6|5 - 2 2 - 5|1 3 5 1' 5 3|6 - 3 6 - 1'|1' 7 6 4 5 6|5 - - 5 6 7|1' 5 3 1 3 5|5 - 3 5 - 3|4 6 1' 6 4 6|5 - 2 2 - 5|6 3 6 1' - 6|7 5 7 2' - 7|1' 5 3 5 3 1|1 - - 1 - .|~16" }, { i: 'whistle', v: .4, n: "~16|1' - 6 4 - 6|5 3 5 1' - -|2' - 7 5 - 7|6 1' 3' 1' - -|4' 3' 1' 6 - 1'|3' 1' 5 3 - 5|4 2 4 6 - 4|5 - - 5 6 7|1' - 6 4 - 6|5 3 5 1' - -|2' - 7 5 - 7|6 1' 3' 1' - -|4' 3' 1' 6 4 6|7 5 7 2' 7 5|1' 5 3 5 3 1|1 - - 1 - ." },
    { i: 'thumb', v: .3, n: "~16|1' - 6 4 - 6|5 3 5 1' - -|2' - 7 5 - 7|6 1' 3' 1' - -|4' 3' 1' 6 - 1'|3' 1' 5 3 - 5|4 2 4 6 - 4|5 - - 5 6 7|1' - 6 4 - 6|5 3 5 1' - -|2' - 7 5 - 7|6 1' 3' 1' - -|4' 3' 1' 6 4 6|7 5 7 2' 7 5|1' 5 3 5 3 1|1 - - 1 - ." }, { i: 'pluck', v: .5, p: 'b . . 1 . .|b . . 2 . .', b: 38 }, { i: 'harp', v: .22, p: '. 2 3 . 2 3', b: 50 }, { i: 'tap', v: .15, p: 'x . o x . o' }, { i: 'stamp', v: .26, p: 'x . . x . .' },
    { i: 'shake', v: .13, p: 'x o o x o o', l: 1 }, { i: 'drum', v: .32, p: 'x . o x . .|x . o x o o', l: 1 },
    { i: 'cello', v: .26, p: '0 . 0 1 . 0', b: 50, l: 2, short: 1 }, { i: 'whistle', o: 1, v: .13, n: "1 3 5 1' 5 3|5 - 3 5 - 3|4 6 1' 6 4 6|5 - 2 2 - 5|1 3 5 1' 5 3|6 - 3 6 - 1'|1' 7 6 4 5 6|5 - - 5 6 7|1' 5 3 1 3 5|5 - 3 5 - 3|4 6 1' 6 4 6|5 - 2 2 - 5|6 3 6 1' - 6|7 5 7 2' - 7|1' 5 3 5 3 1|1 - - 1 - .|~16", l: 2 }, { i: 'lid', v: .12, p: '. . x . . x', l: 2 },
    { i: 'glock', v: .16, p: '3 . 4 5 . 4', b: 62, l: 3 }, { i: 'low', v: .42, p: 'X . . x . .', l: 3 }, { i: 'horn', v: .16, hold: 1, b: 50, one: 1, l: 3 }] },
  millrace: { g: .8, spm: 366, bar: 6, key: 67, sc: MIX, rev: 0.24, ch: 'G F G D G C F G Em D C G Am C D G', tr: [ // the race turns the wheel, the wheel turns the tune
    { i: 'thumb', v: .6, n: "5 5 6 5 - 3|4 4 5 4 - 2|3 - 5 1' - 6|5 - 2 - - -|5 5 6 5 - 3|1' 1' 2' 1' - 6|7 - 6 4 - 2|3 - 2 1 - -|6 - - - 5 3|#7 - - - 5 2|1' - - - 6 4|5 - 3 5 - -|6 6 7 6 - 4|1' 1' 7 6 - 4|5 - 4 2 - #7,|1 - - - 3 4" },
    { i: 'harp', v: .24, p: '0 2 3 4 3 2', b: 52 },
    { i: 'pluck', v: .46, p: 'b . . 1 . .|b . . 2 . 1', b: 43 },
    { i: 'brush', v: .15, p: 'o . x o . x' },
    { i: 'tock', v: .13, p: 'x . . . . .' },
    { i: 'whistle', v: .24, n: "~8|6 - - - 5 3|#7 - - - 5 2|1' - - - 6 4|5 - 3 5 - -|6 6 7 6 - 4|1' 1' 7 6 - 4|5 - 4 2 - #7,|1 - - - 3 4", l: 1 },
    { i: 'drum', v: .56, p: 'x . . x . o', l: 1 },
    { i: 'shake', v: .2, p: 'x o o x o x', l: 1 },
    { i: 'cello', v: .28, p: '0 . 0 1 . 0', b: 50, l: 2, short: 1 },
    { i: 'drum', v: .36, p: 'X . o x . x', l: 2 },
    { i: 'low', v: .5, p: 'X . . x . .', l: 3 },
    { i: 'glock', v: .15, p: '3 . 4 5 . 4', b: 64, l: 3 },
    { i: 'tock', v: .17, p: '. x x . x x', l: 3 }] },
  picnic: { g: 1.12, spm: 324, bar: 6, key: 65, sc: MAJ, rev: 0.3, ch: 'F Bb F C F Bb C F Dm Gm C F Bb F/A C7 C7', tr: [ // a waltz nobody likes to be the first to leave, so it never quite ends
    { i: 'reed', v: .44, n: "1 - 6 - 5 -|5 - 4 - - -|1 - 5 - 3 -|3 - 2 - - -|1 - 6 - 5 -|5 - 4 - 6 -|7 - 2' - 5 -|4 - 3 - - -|6 5 6 - 1' -|2' - 1' - 6 -|5 4 5 - 7 -|1' - 5 - 3 -|4 3 4 - 6 -|5 - 3 - 1 -|2 - - - 3 4|5 - 4 - 2 -" },
    { i: 'harp', v: .24, p: '. . 2 . 3 .', b: 52 },
    { i: 'pluck', v: .46, p: 'b . . . . .', b: 41 },
    { i: 'glock', v: .16, p: '. . . . 4 .|. . 5 . . .', b: 62 },
    { i: 'lid', v: .1, p: '. . o . x .' },
    { i: 'thumb', v: .4, n: "~8|6 5 6 - 1' -|2' - 1' - 6 -|5 4 5 - 7 -|1' - 5 - 3 -|4 3 4 - 6 -|5 - 3 - 1 -|2 - - - 3 4|5 - 4 - 2 -", l: 1 },
    { i: 'drum', v: .62, p: 'x . o . o .', l: 1 },
    { i: 'shake', v: .24, p: 'x o x o x o', l: 1 },
    { i: 'cello', v: .28, p: '0 . 1 . 1 0', b: 50, l: 2, short: 1 },
    { i: 'drum', v: .36, p: 'X . x . x o', l: 2 },
    { i: 'low', v: .5, p: 'X . . . x .', l: 3 },
    { i: 'glock', v: .15, p: '3 . 4 . 5 .', b: 64, l: 3 },
    { i: 'tock', v: .17, p: '. x . x . x', l: 3 }] },
  kiln: { g: .975, spm: 248, bar: 8, key: 69, sc: MIN, rev: 0.4, ch: 'Am Am F G Am Dm E E C G F Am Dm Am E Am', tr: [ // hot glass, and somebody singing on the far side of it
    { i: 'whistle', v: .34, n: "5 - - 6 5 - 3 -|1 - - - - - 3 2|3 - - 4 3 - 1 -|2 - - - - - 4 3|5 - - 6 5 - 1' -|6 - - 5 4 - 1 -|#7 - - - 2' - 5 -|5 - - - - - . .|7 - - 1' 7 - 5 -|4 - - 5 4 - 2 -|6 - 1' - 3' - 1' -|1' - - 7 5 - - -|4 - 6 5 4 - 1 -|3 - 5 4 3 - 1 -|2 - - 1 #7, - 2 -|1 - - - - . 3 4" },
    { i: 'harp', v: .24, p: '0 . 2 3 . 2 4 .', b: 52 },
    { i: 'pluck', v: .46, p: 'b . . 1 . . b .', b: 38 },
    { i: 'glock', v: .17, p: '. 3 . 4 . 5 . 4', b: 64 },
    { i: 'clank', v: .09, p: '. . . . x . . .' },
    { i: 'harp', v: .5, n: "~8|7 - - 1' 7 - 5 -|4 - - 5 4 - 2 -|6 - 1' - 3' - 1' -|1' - - 7 5 - - -|4 - 6 5 4 - 1 -|3 - 5 4 3 - 1 -|2 - - 1 #7, - 2 -|1 - - - - . 3 4", l: 1 },
    { i: 'drum', v: .62, p: 'x . . x . . x .', l: 1 },
    { i: 'shake', v: .24, p: 'x o x o x o x o', l: 1 },
    { i: 'cello', v: .28, p: '0 0 . 0 0 . 1 0', b: 50, l: 2, short: 1 },
    { i: 'drum', v: .36, p: 'X . o x . o x x', l: 2 },
    { i: 'low', v: .5, p: 'X . . X . . x .', l: 3 },
    { i: 'glock', v: .15, p: '3 4 5 4 3 4 5 4', b: 64, l: 3 },
    { i: 'tock', v: .17, p: '. . x . . x . x', l: 3 }] },
  auction: { g: .93, spm: 300, bar: 8, key: 62, sc: MIN, rev: 0.26, ch: 'Dm Dm A A A A Dm Dm Gm Dm A Dm Bb Gm A Dm', tr: [ // everybody watching everybody, on tiptoe
    { i: 'reed', v: .54, n: "5 - 5 #4 5 - 1' -|5 - 3 - 1 . . .|5 - 5 #4 5 - 2' -|#7 - 5 - 2 . . .|2' - 2' b2' 2' - 5 -|#7 - 5 - #7 - 2' -|3' - 2' - 1' - 5 -|1' - - - . . . .|4 . 6 . 4 - - -|5 . 1' . 5 - - -|#7 . 2' . #7 - - -|1' . 3' 2' 1' - 5 -|6 - 6 5 6 - 1' -|4' - 3' - 1' - 6 -|2' - #7 - 5 - 2 -|1' - 5 - 1 . . #4" },
    { i: 'harp', v: .24, p: '. . 2 . . . 3 .', b: 52 },
    { i: 'pluck', v: .46, p: 'b . . 1 b . 1 .', b: 38 },
    { i: 'tock', v: .16, p: 'x . . x x . x .' },
    { i: 'tap', v: .12, p: '. . o . . o . o' },
    { i: 'thumb', v: .5, n: "~8|4 . 6 . 4 - - -|5 . 1' . 5 - - -|#7 . 2' . #7 - - -|1' . 3' 2' 1' - 5 -|6 - 6 5 6 - 1' -|4' - 3' - 1' - 6 -|2' - #7 - 5 - 2 -|1' - 5 - 1 . . #4", l: 1 },
    { i: 'drum', v: .64, p: 'x . . x . . x .', l: 1 },
    { i: 'shake', v: .26, p: 'x o x o x o x o', l: 1 },
    { i: 'cello', v: .28, p: '0 0 . 0 0 . 1 0', b: 50, l: 2, short: 1 },
    { i: 'drum', v: .36, p: 'X . o x . o x x', l: 2 },
    { i: 'low', v: .5, p: 'X . . X . . x .', l: 3 },
    { i: 'glock', v: .15, p: '3 4 5 4 3 4 5 4', b: 64, l: 3 },
    { i: 'tock', v: .17, p: '. . x . . x . x', l: 3 }] },
  highstreet: { g: .92, spm: 276, bar: 6, key: 67, sc: MIN, rev: 0.5, ch: 'Gm F Gm Eb Cm Gm F D Eb F Gm D Cm Gm D Gm', tr: [ // the village tune, as a street remembers it after a hundred years underground
    { i: 'thumb', v: .66, n: "1 - - 3 - -|2 - - - 5, 6,|1 - - 3 - 5|6 - 5 3 - -|4 - 3 2 - 1|3 - - 1 - -|2 - 3 4 - 2|5, - - - 5, 6,|6 - - 3 - 6|4 - - 2 - -|5 - 3 1 - 3|2 - - - . .|1' - 6 4 - 6|5 - 3 1 - 3|4 - 2 #7, - 2|1 - - - 5, 6," },
    { i: 'glock', o: 1, v: .13, n: "1 - - 3 - -|2 - - - 5, 6,|1 - - 3 - 5|6 - 5 3 - -|4 - 3 2 - 1|3 - - 1 - -|2 - 3 4 - 2|5, - - - 5, 6,|6 - - 3 - 6|4 - - 2 - -|5 - 3 1 - 3|2 - - - . .|1' - 6 4 - 6|5 - 3 1 - 3|4 - 2 #7, - 2|1 - - - 5, 6," },
    { i: 'harp', v: .24, p: '0 . 2 3 . 2', b: 52 },
    { i: 'pluck', v: .46, p: 'b . . 1 . .|b . . 2 . 1', b: 43 },
    { i: 'choir', v: .13, hold: 1, b: 57 },
    { i: 'tap', v: .08, p: 'x . . . . o' },
    { i: 'whistle', v: .27, n: "~8|6 - - 3 - 6|4 - - 2 - -|5 - 3 1 - 3|2 - - - . .|1' - 6 4 - 6|5 - 3 1 - 3|4 - 2 #7, - 2|1 - - - 5, 6,", l: 1 },
    { i: 'drum', v: .66, p: 'x . . x . o', l: 1 },
    { i: 'shake', v: .24, p: 'x o o x o x', l: 1 },
    { i: 'cello', v: .28, p: '0 . 0 1 . 0', b: 50, l: 2, short: 1 },
    { i: 'drum', v: .36, p: 'X . o x . x', l: 2 },
    { i: 'low', v: .5, p: 'X . . x . .', l: 3 },
    { i: 'glock', v: .15, p: '3 . 4 5 . 4', b: 64, l: 3 },
    { i: 'tock', v: .17, p: '. x x . x x', l: 3 }] },
  longtable: { g: .97, spm: 252, bar: 6, key: 60, sc: MAJ, rev: .42, ch: 'Am G F C Am G Dm Em C G F C/E Dm C/E G Em Am G F C Am G Dm Am', tr: [ // the title tune, sung low to somebody who has waited a very long time
    { i: 'cello', o: 0, v: .5, n: `${H1}|~8|${H3}` }, { i: 'reed', v: .46, n: `~8|${H2}|~8` }, { i: 'choir', v: .12, hold: 1, b: 57 },
    { i: 'harp', v: .24, p: '0 . 2 3 . 2', b: 50 }, { i: 'pluck', v: .46, p: 'b . . 1 . .', b: 38 }, { i: 'chime', v: .2, p: '. . . . . .|. . . 4 . .|. . . . . .|. . . . . .', b: 64 },
    { i: 'reed', v: .3, n: `~16|${H3}`, l: 1 }, { i: 'drum', v: .56, p: 'x . . x . o', l: 1 }, { i: 'tap', v: .22, p: 'x . o x . o', l: 1 }, { i: 'cello', v: .28, p: '0 . 0 1 . 0', b: 50, l: 2, short: 1 }, { i: 'drum', v: .36, p: '. . x . x x', l: 2 },
    { i: 'low', v: .5, p: 'X . . x . .', l: 3 }, { i: 'horn', v: .18, hold: 1, b: 50, one: 1, l: 3 }, { i: 'glock', v: .15, p: '3 . 4 5 . 4', b: 64, l: 3 }] },
  wanted: { g: 1, spm: 392, bar: 8, key: 62, sc: MIN, rev: .16, ch: 'Dm Dm A A Gm Dm A Dm Dm Dm A A Bb Gm A Dm', tr: [ // somebody large who thinks nobody has noticed
    { i: 'reed', v: .8, n: "1 . 3 . 5 #4 5 .|3 . 1 . 5, . . .|#7, . 2 . 5 #4 5 .|2 . #7, . 5, . . .|4 . 6 . 1' 7 6 .|5 . 3 . 1 2 3 .|2 3 2 #7, 5, . #7, .|1 . 5, . 1 . . .|5 . 1' . 5 #4 5 .|3 . 1 . 5, . . .|5 . 2' . 5 #4 5 .|2 . #7, . 5, . . .|6 . 3 . 6 5 3 .|4 . 1 . 4 3 1 .|2 3 2 #7, 5, . #7, .|1 . 5, . 1 . . ." },
    { i: 'pluck', v: .55, p: 'b . . . 1 . . .|b . 1 . b . 1 .', b: 38 }, { i: 'tock', v: .16, p: '. . x . . . x .' }, { i: 'stamp', v: .26, p: 'x . . . x . . .' }, { i: 'thumb', v: .24, p: '. . 1 . . . 2 .', b: 57 },
    { i: 'drum', v: .44, p: 'x . . x x . . .', l: 1 }, { i: 'shake', v: .13, p: 'x . x o x . x o', l: 1 }, { i: 'horn', o: -1, v: .3, p: 'b . . . . . b .', b: 50, l: 2 }, { i: 'cello', v: .26, p: '0 . 0 . 1 . 0 .', b: 50, l: 2, short: 1 },
    { i: 'low', v: .5, p: 'X . . X X . . x', l: 3 }, { i: 'glock', v: .15, p: '3 . 4 . 5 . 4 .', b: 64, l: 3 }] },
  duel: { g: 1.12, spm: 440, bar: 8, key: 67, sc: MAJ, rev: .2, ch: 'G D G C G D Em D G D G C Am D G G Em Bm C G Am D G D', tr: [ // a very small knight with very good manners
    { i: 'harp', v: .7, n: "1 - 3 5 1' - 5 -|7 - 6 5 2 - 5 -|3 - 5 3 1 - 3 -|4 - 3 4 6 - - -|5 - 3 5 1' - 5 -|7 - 5 7 2' - 7 -|1' 7 6 5 6 - 3 -|5 - - - 2 - . .|1 - 3 5 1' - 5 -|7 - 6 5 2 - 5 -|3 - 5 3 1 - 3 -|4 - 6 1' 6 - 4 -|2 - 4 6 1' - 6 -|7 - 6 5 2 - 7, -|1 - 5, - 1 - 3 -|1 - - - . . . .|~8" },
    { i: 'reed', v: .46, n: "~16|6 - 6 5 3 - 6 -|7 - 7 5 3 - 7 -|1' - 6 4 6 - 1' -|5 - 3 1 3 - 5 -|4 - 2 4 6 - 4 -|5 - 2 5 7 - 5 -|1' - 5 3 1 - 3 -|2 - 5, - 2 - . ." },
    { i: 'glock', v: .16, n: "~8|1 - 3 5 1' - 5 -|7 - 6 5 2 - 5 -|3 - 5 3 1 - 3 -|4 - 6 1' 6 - 4 -|2 - 4 6 1' - 6 -|7 - 6 5 2 - 7, -|1 - 5, - 1 - 3 -|1 - - - . . . .|~8" },
    { i: 'pluck', v: .5, p: 'b . . . 1 . . .|b . . . 2 . 1 .', b: 43 }, { i: 'thumb', v: .2, p: '. . 1 . . . 2 .', b: 57 }, { i: 'tap', v: .2, p: 'x . . . x . o o' }, { i: 'drum', v: .3, p: 'x . . . x . . .|x . . . x . o o' },
    { i: 'cello', v: .22, p: '0 . 0 . 1 . 0 .', b: 50, l: 2, short: 1 }, { i: 'shake', v: .12, p: '. . x . . . x .', l: 2 }, { i: 'low', v: .4, p: 'X . . . x . . .', l: 3 }, { i: 'tock', v: .16, p: '. . x . x . x x', l: 3 }] },
  starter: { g: .85, spm: 384, bar: 7, key: 60, sc: MIN, rev: .2, ch: 'Cm Cm Ab Eb Fm Cm Db G Cm Eb Ab Fm Cm Ab G Cm', tr: [ // the bakery's walk again, by something too big for the kitchen
    { i: 'reed', v: .95, n: "1 - 1 3 1 - 5,|1 - 2 3 5 - -|6 - 6 5 3 - 1|3 - 5 7 5 - -|4 - 4 6 4 - 1|3 - 2 1 5, - -|b2 - 4 6 4 - b2|2 - #7, 5, #7, - 2|1 - 1 3 1 - 5,|3 - 5 7 1' - 7|6 - 1' 6 3 - 1|4 - 6 1' 6 - 4|5 - 3 1 5, - 1|6, - 1 3 6 - 5|5 - 4 2 #7, - 2|1 - 5, - 1 - ." },
    { i: 'horn', v: .24, p: 'b . . 1 b . .', b: 48 }, { i: 'pluck', v: .55, p: 'b . 1 . b . b', b: 41 }, { i: 'low', v: .5, p: 'X . . . x . .' }, { i: 'lid', v: .11, p: '. . x . . x o', sx: 0 },
    { i: 'stamp', v: .26, p: 'x . o . x . x', l: 1 }, { i: 'cello', v: .28, p: '0 . 0 . 0 0 1', b: 48, l: 1, short: 1 },
    { i: 'thumb', v: .66, o: 1, n: "~8|1 - 1 3 1 - 5,|3 - 5 7 1' - 7|6 - 1' 6 3 - 1|4 - 6 1' 6 - 4|5 - 3 1 5, - 1|6, - 1 3 6 - 5|5 - 4 2 #7, - 2|1 - 5, - 1 - .", l: 2 }, { i: 'drum', v: .5, p: 'X . x . X . x', l: 2 }, { i: 'tock', v: .15, p: '. x . x . x x', l: 2 },
    { i: 'drum', v: .4, p: '. x . X . x X', l: 3 }, { i: 'glock', v: .15, p: '3 . 4 . 5 4 3', b: 64, l: 3, sx: 0 }, { i: 'horn', v: .2, hold: 1, b: 53, l: 3, one: 1 },
    { i: 'whistle', o: 1, v: .3, n: "5 . . 5 . 4 3|1 . . . 3 4 5|6 . . 6 . 5 3|5 . . . 7 6 5|4 . . 4 . 6 1'|5 . . . 5 4 3|4 . . 4 . 6 4|2 . . . 5 4 2|5 . . 5 . 4 3|3 . . . 5 6 7|6 . . 6 . 1' 6|4 . . . 1' 7 6|5 . . 5 . 4 3|1 . . . 3 5 6|5 . . 4 . 2 #7,|1 . 5, . 1 . .", s: 1 }, { i: 'lid', v: .24, p: 'x . x x . x x', s: 1 }, { i: 'clank', v: .16, p: '. . . . x . .|. . . . x . x', s: 1 }] },
  stag: { g: 1, spm: 236, bar: 8, key: 67, sc: MIN, rev: .38, ch: 'Gm Gm Eb D Gm Cm Eb D Eb Bb Cm Gm Eb F Gm D', tr: [
    { i: 'horn', o: -1, v: .5, n: "1 - - - 3 - 2 -|. . . . . . 5, 7,|1 - - 2 3 - 1 -|2 - - - - - . .|5 - - 4 3 - 2 -|4 - - 3 1 - - -|3 - - 2 1 - 6, -|#7, - - - - - . .|3 - 5 - 6 - 5 -|5 - - - 3 - 7, -|4 - - 3 4 - 6 -|5 - - - 3 - 1 -|6 - 5 - 3 - 1 -|2 - - - 4 - 7 -|5 - - - 3 - 2 -|2 - - - . . . ." },
    { i: 'low', v: .5, p: 'X . . x . . x .' }, { i: 'cello', v: .22, hold: 1, b: 43, one: 1 }, { i: 'harp', v: .22, p: '. . 2 . 3 . 4 .', b: 55 },
    { i: 'chime', v: .3, n: "~3|. . . . 5 - - -|~3|. . . . 5 - - -|~3|. . . . 5 - - -|~3|. . . . 5 - - -", c: 1 }, { i: 'chime', v: .3, n: "1' - - - - - - -|~3|1' - - - - - - -|~6|1' - - - - - - -|~2|1' - - - - - - -|~1", c: 2 }, { i: 'choir', v: .16, hold: 1, b: 58, c: 1 },
    { i: 'drum', v: .4, p: '. . o x . o x o', l: 1 }, { i: 'cello', v: .26, p: '0 0 . 0 0 . 0 0', b: 50, l: 1, short: 1 },
    { i: 'tock', v: .24, p: 'x . x x . x x .', l: 2, sx: 0 }, { i: 'cello', v: .3, n: "~8|3 - 5 - 6 - 5 -|5 - - - 3 - 7, -|4 - - 3 4 - 6 -|5 - - - 3 - 1 -|6 - 5 - 3 - 1 -|2 - - - 4 - 7 -|5 - - - 3 - 2 -|2 - - - #7, - - -", l: 2 }, { i: 'pluck', v: .5, p: 'b . . b . . b 1', b: 43, l: 2 },
    { i: 'drum', v: .5, p: 'X o x X o x X x', l: 3, sx: 1 }, { i: 'horn', v: .26, p: '. . . . 0 . 1 .', b: 55, l: 3 }, { i: 'shake', v: .16, p: 'x x x x x x x x', l: 3 },
    { i: 'horn', v: .3, n: "5, - - 5, 1 - 5, -|1 - - 1 3 - 5 -|3 - - 3 1 - 6, -|2 - - 2 5, - - -|5, - - 5, 1 - 5, -|1 - - 1 4 - 1 -|3 - - 3 1 - 3 -|2 - - 2 #7, - 5, -|1 - - 1 3 - 1 -|7, - - 7, 3 - 5 -|4 - - 4 1 - 6, -|5, - - 5, 1 - 3 -|3 - - 3 1 - 6, -|2 - - 2 4 - 2 -|1 - - 1 5, - 1 -|2 - - 2 #7, - 2 -", s: 1, sx: 1, pan: .5 }, { i: 'tap', v: .3, p: 'x . x x x . x x', s: 1, sx: 1 },
    { i: 'whistle', v: .22, n: "5 - - - - - 4 -|3 - - - - - 2 -|1 - - - 3 - - -|2 - - - - - - -|5 - - - 1' - - -|6 - - - 4 - - -|6 - - - 5 - 3 -|5 - - - #7 - - -|1' - - - - - - -|5 - - - 7 - - -|6 - - - 4 - - -|5 - - - 3 - - -|1' - - - 6 - - -|7 - - - 4 - - -|5 - - - - - - -|2 - - - 5 - - -", s: 2 }, { i: 'chime', v: .2, p: '5 . . 4 . . 3 .', b: 62, s: 2, pan: -.5 }, { i: 'stamp', v: .5, p: 'X . . X . . X .', s: 2 }] },
  camp: { g: 1.4, spm: 156, bar: 6, key: 65, sc: MAJ, rev: .34, ch: 'F C/E Dm Bb F/A Gm7 C C Dm Am Bb F Gm F/A Bb C', tr: [
    { i: 'harp', v: .46, n: "5 - 3 1 - -|2 - - 5, - -|1 - 3 6 - 5|4 - - - - -|3 - 5 1' - -|6 - 4 2 - 4|5 - - - - -|2 - - - 3 4|6 - - 5 - 3|5 - - 3 - -|4 - 3 4 - 6|5 - - - - -|4 - 2 6, - 2|3 - 1 5, - 1|2 - - 1 - 6,|2 - - - - -" },
    { i: 'harp', v: .2, p: '0 . 2 . 3 .|0 . 2 . 4 .', b: 48 }, { i: 'cello', v: .22, hold: 1, b: 45, one: 1 }, { i: 'tap', v: .05, p: '. . o . . .|. o . . . o|. . . . o .' },
    { i: 'whistle', v: .15, n: "~8|. . . 1' - 7|7 - - 5 - -|6 - - 1' - -|1' - - - - .|. . . 4 - 6|5 - - 3 - -|4 - - 2 - -|5 - - - - .", l: 1 }, { i: 'choir', v: .12, hold: 1, b: 57, l: 2 }, { i: 'drum', v: .38, p: 'x . . x . o', l: 1 }, { i: 'pluck', v: .45, p: 'b . . b . 1', b: 41, l: 1 }, { i: 'shake', v: .14, p: 'x o o x o x', l: 2 }, { i: 'low', v: .5, p: 'X . . X . .', l: 3 }] },
  road: home(276, { rev: .24, tr: [
    { i: 'whistle', v: .26, n: `${T1}|${T2}|. . . . . .|~8|${T2}|. . . . . .` }, { i: 'reed', v: .2, n: `~16|${TB}|~8` },
    { i: 'harp', v: .28, p: '0 . 2 3 . 2', b: 53 }, { i: 'pluck', v: .45, p: 'b . . 1 . .|b . . 2 . 1', b: 41 }, { i: 'tock', v: .15, p: 'x . . o . o' }, { i: 'shake', v: .13, p: 'x . o x . o' }, { i: 'drum', v: .3, p: 'x . . . . o|. . . x . .' },
    { i: 'thumb', v: .24, p: '. . 3 . 4 .|. . 4 . 3 .', b: 65, l: 1 }, { i: 'cello', v: .2, hold: 1, b: 48, one: 1, l: 2 }] }),
  sad: { g: 0.88, spm: 132, bar: 6, key: 65, sc: MAJ, rev: .45, ch: 'Dm Am Bb F Gm Dm Gm A', tr: [
    { i: 'cello', o: -1, v: .42, n: "6 - - 5 - 3|3 - - - - -|4 - - 3 - 1|1 - - - 5, 6,|2 - - 4 - 2|1 - - 6, - -|2 - 1 2 - 4|3 - - - - -" }, { i: 'harp', v: .26, p: '0 . 2 . 3 .', b: 53 }, { i: 'choir', v: .1, hold: 1, b: 57 }] },
  canopy: { g: 1.05, spm: 348, bar: 6, key: 64, sc: DOR, rev: .46, ch: 'Em Em D A Em G A Em C G Am Em C D D Em', tr: [ // chimes over empty nests, and a bar left open for the one that is missing
    { i: 'whistle', v: .33, n: "5 - - 4 - 3|1 - - - - -|2 - - 4 - 2|1 - - 6, - -|1 - 3 5 - 7|7 - 5 3 - -|4 - - 6 - 4|5 - - - - -|3 - 5 b6 - 5|5 - 3 2 - -|4 - - 3 - 1|3 - - 1 - -|1 - 3 5 - -|4 - - 2 - -|2 - - - - -|. . . . . ." },
    { i: 'harp', v: .26, p: '0 . 2 . 3 .|. . 4 . 3 .', b: 52 }, { i: 'chime', v: .14, p: '. . . . . .|. . . 4 . .|. . . . . .|. 3 . . . .', b: 64, pan: .5 },
    { i: 'pluck', v: .45, p: 'b . . b . 1', b: 40, l: 1 }, { i: 'tap', v: .2, p: 'x . o . x .', l: 1 }, { i: 'shake', v: .13, p: '. . x . . x', l: 1 },
    { i: 'drum', v: .48, p: 'X . o x . o', l: 2 }, { i: 'cello', v: .28, p: '0 . 0 1 . 0', b: 52, l: 2, short: 1 }, { i: 'thumb', v: .2, p: '3 2 4 3 2 4', b: 59, l: 2 },
    { i: 'low', v: .55, p: 'X . . X . x', l: 3 }, { i: 'horn', v: .22, hold: 1, b: 52, one: 1, l: 3 }, { i: 'tock', v: .22, p: '. x x . x x', l: 3 }] },
  reedwater: { spm: 288, bar: 6, key: 62, sc: DOR, rev: .24, ch: 'Dm C G Dm F C Dm Am Dm C G G F C Am Dm', tr: [
    { i: 'reed', v: .48, n: "1 - 5 - 4 3|2 - - 7, 1 2|4 - 6 - 5 4|3 - 1 - - -|3 - 5 - 7 -|4 - 2 - 7, -|1 - 3 - 5 3|5 - - 2 - -|1' - 5 - 6 7|7 - 4 - 5 6|6 - 4 - 1' 6|4 - - - 3 4|5 - 3 - 7 5|4 - 2 - 4 7|5 - 7 5 2 4|1 - - - . ." },
    { i: 'harp', v: .26, p: '0 2 3 4 3 2', b: 50 }, { i: 'pluck', v: .48, p: 'b . . . 1 .', b: 38 },
    { i: 'brush', v: .14, p: '. . x . x .', l: 1 }, { i: 'drum', v: .42, p: 'x . . . o .', l: 1 }, { i: 'thumb', v: .22, p: '. . 3 . 4 5|. . 5 . 4 3', b: 62, l: 1 },
    { i: 'cello', v: .3, n: "~8|1 - - - - -|7, - - - - -|6, - - - 1 -|4 - - - - -|3 - - - - -|2 - - - 4 -|5 - - - 2 -|1 - - - . .", o: 0, l: 2 }, { i: 'tock', v: .2, p: 'x . x x . x', l: 2 }, { i: 'drum', v: .35, p: '. . x . . x', l: 2 },
    { i: 'low', v: .55, p: 'X . . x . .', l: 3 }, { i: 'cello', v: .26, p: '0 0 1 0 1 0', b: 50, l: 3, short: 1 }, { i: 'glock', v: .15, p: '4 . 3 . 5 .', b: 62, l: 3 }] },
  barge: { spm: 232, bar: 8, key: 62, sc: MIN, rev: .36, ch: 'Dm Dm Bb C Dm F Gm A Dm C Bb A Gm Dm A Dm', tr: [
    { i: 'chime', o: 0, v: .3, p: '1 . . . . . . .|. . . . . . . .', b: 62, pan: -.8, sx: 0 }, { i: 'chime', v: .3, p: '. . . . . . . .|3 . . . . . . .', b: 62, pan: .8, sx: 0 },
    { i: 'reed', v: .46, n: "1 - 1 2 3 - 1 -|5 - - 4 3 - 2 -|6 - - 5 3 - 1 -|2 - 4 - 7 - - -|1' - 7 5 3 - 5 -|5 - 3 - 7 - 5 -|4 - - 6 1' - 6 -|5 - - - #7 - - -|1' - - 5 3 - 5 -|7 - - 4 2 - 4 -|6 - - 3 1 - 3 -|2 - 5 - #7, - 2 -|4 - 1 - 6, - 1 -|3 - 1 - 5, - 1 -|2 - - #7, 5, - #7, -|1 - - - . . . ." },
    { i: 'pluck', v: .5, p: 'b . . 1 . . b .', b: 38 }, { i: 'low', v: .45, p: 'x . . . o . . .' }, { i: 'drum', v: .4, p: '. . x . . x . x', l: 1 }, { i: 'harp', v: .24, p: '0 2 3 2 4 3 2 3', b: 50, l: 1 },
    { i: 'cello', v: .28, p: '0 0 . 0 0 . 1 0', b: 50, l: 2, short: 1 }, { i: 'clank', v: .12, p: '. . . . x . . .', l: 2 }, { i: 'horn', v: .24, hold: 1, b: 50, one: 1, l: 2 }, { i: 'drum', v: .5, p: 'X . x X . x X x', l: 3 }, { i: 'glock', v: .15, p: '3 4 5 4 3 4 5 6', b: 62, l: 3, sx: 0 },
    { i: 'chime', v: .2, p: '7 . 5 . 3 . 1 .|6 . 4 . 2 . 0 .|6 . 7 . 5 . 3 .|4 . 2 . 0 . 1 .', b: 58, s: 1, sx: 1, pan: -.7 }, { i: 'chime', v: .2, p: '. 6 . 4 . 2 . 0|. 7 . 5 . 3 . 1|. 4 . 2 . 0 . 1|. 6 . 7 . 5 . 3', b: 58, s: 1, sx: 1, pan: .7 }, { i: 'brush', v: .2, p: 'x . . o . . x o', s: 1 } /* a full peal, passed from bank to bank */,
    { i: 'chime', v: .3, p: 'b . . . . . . .', b: 50, s: 2, pan: -.6 }, { i: 'chime', v: .26, p: '. . . . 1 . . .', b: 57, s: 2, pan: .6 }, { i: 'whistle', o: 1, v: .19, n: "5, - - - 1 - - -|3 - - - 2 1 - -|1 - - - 6, - - -|2 - - - 7, - - -|3 - - - 1 - - -|5 - - - 3 - - -|4 - - - 1 - - -|2 - - - #7, - - -|5 - - - 3 - - -|4 - - - 2 - - -|3 - - - 1 - - -|2 - - - 5 - - -|4 - - - 1 - - -|3 - - - 1 - - -|2 - - - #7, - - -|1 - - - - - . .", s: 2 }, { i: 'stamp', v: .4, p: 'X . . . X . x .', s: 2 }] },
  cinder: { spm: 224, bar: 8, key: 64, sc: MIN, rev: .2, ch: 'Em Em Am Em C D Em B Am Em F Em C Am B B', tr: [
    { i: 'cello', o: -1, v: .42, n: "1 - 2 3 - 2 1 -|5, - - 1 - - 7, 1|4 - 3 4 - 6 5 4|3 - - 1 - - . .|3 - 5 6 - 5 3 -|2 - 4 7 - 4 2 -|1 - 3 5 - 3 1 -|2 - - #7, - - . .|1' - 6 4 - 6 1' -|5 - 3 1 - 3 5 -|6 - 4 b2 - 4 6 -|5 - - 3 - - 4 5|6 - 5 3 - 1 3 -|4 - 3 1 - 6, 1 -|2 - 4 #7 - 4 2 -|#7, - 2 5, - - . ." },
    { i: 'pluck', v: .5, p: 'b . . 1 . . b .', b: 40 }, { i: 'clank', v: .12, p: '. . x . . . x .' }, { i: 'brush', v: .14, p: 'o . . o . . o .' },
    { i: 'thumb', v: .26, p: '. 3 2 . 4 3 . 2', b: 57, l: 1 }, { i: 'drum', v: .45, p: 'x . . x . . x .', l: 1 }, { i: 'reed', v: .15, p: '. . 1 . . . 2 .', b: 59, l: 2, short: 1 }, { i: 'reed', v: .15, p: '. . 0 . . . 1 .', b: 59, l: 2, short: 1 }, { i: 'shake', v: .16, p: 'x o x x o x x o', l: 2 },
    { i: 'whistle', v: .2, n: "~8|1' - 6 4 - 6 1' -|5 - 3 1 - 3 5 -|6 - 4 b2 - 4 6 -|5 - - 3 - - 4 5|6 - 5 3 - 1 3 -|4 - 3 1 - 6, 1 -|2 - 4 #7 - 4 2 -|#7, - 2 5, - - . .", l: 2 },
    { i: 'low', v: .55, p: 'X . . X . . X x', l: 3 }, { i: 'clank', v: .16, p: 'x . . x . . x .', l: 3 }, { i: 'glock', v: .14, p: '3 . 4 . 5 . 4 .', b: 64, l: 3 }] },
  engine: { g: 0.8, spm: 256, bar: 8, key: 64, sc: MIN, rev: .2, ch: 'Em Em G A C B Em Em Am Em C B Em G F B', tr: [
    { i: 'thumb', v: .32, p: '0 3 2 3 0 3 4 3', b: 52, sx: 1 }, { i: 'clank', v: .15, p: 'x . . . x . o .', sx: 0 }, { i: 'pluck', v: .55, p: 'b b . b b . b 1', b: 40 },
    { i: 'horn', o: -1, v: .4, n: "5 - - - 3 - - -|1 - - 2 3 - 4 -|5 - - - 7 - - -|4 - - - #6 - - -|6 - - 5 3 - - -|2 - - - #7, - - -|1 - 2 - 3 - 5 -|5 - - - - - - -|1' - - - 6 - 4 -|5 - - - 3 - 1 -|3 - - 5 6 - 3 -|5 - - - #7 - - -|1' - - - 5 - 3 -|7 - - - 5 - 3 -|6 - - - 4 - b2 -|2 - - - #7, - - -" },
    { i: 'drum', v: .45, p: 'x . . x x . . .', l: 1 }, { i: 'shake', v: .15, p: 'x o x o x o x o', l: 1 }, { i: 'cello', v: .3, p: '0 0 0 0 1 1 0 0', b: 52, l: 2, short: 1 }, { i: 'tock', v: .22, p: '. . x . . x . x', l: 2 }, { i: 'low', v: .55, p: 'X . . X X . . x', l: 3 }, { i: 'reed', v: .16, hold: 1, b: 59, l: 3 }, { i: 'glock', v: .15, p: '5 . 4 . 3 . 4 .', b: 64, l: 3 },
    { i: 'whistle', v: .24, n: "~1|5 - . 5 - - - -|~1|1' - . 1' - - - -|~1|#7 - . #7 - - - -|~1|1' - . 1' - - - -|~1|5 - . 5 - - - -|~1|#7 - . #7 - - - -|~1|7 - . 7 - - - -|~1|2' - . 2' - - - -", s: 1, sx: 1 }, { i: 'whistle', v: .2, n: "~1|3 - . 3 - - - -|~1|#6 - . #6 - - - -|~1|5 - . 5 - - - -|~1|5 - . 5 - - - -|~1|3 - . 3 - - - -|~1|5 - . 5 - - - -|~1|5 - . 5 - - - -|~1|#7 - . #7 - - - -", s: 1, sx: 1 }, { i: 'clank', v: .2, p: 'x . x x x . x x', s: 1, sx: 1 }, { i: 'brush', v: .3, p: 'X . o . X . o .', s: 1, sx: 1 } /* up to speed, and whistling */,
    { i: 'cello', v: .3, n: "3 - 2 - 1 - - -|5 - - - 4 - 3 -|3 - - - 2 - 7, -|1 - - - 4 - - -|3 - - - 1 - - -|2 - - - 5 - - -|5, - - - 5 - - -|3 - 2 - 1 - - -|4 - - - 6 - - -|5 - - - 3 - - -|6 - - - 3 - - -|5 - - - 2 - - -|3 - - - 1 - - -|5 - - - 3 - - -|4 - - - 6 - - -|5 - - - 2 - - -", s: 2 }, { i: 'thumb', v: .28, p: '0 3 5 0 3 5 0 4', b: 52, s: 2 }, { i: 'clank', v: .22, p: 'X . . X . . X .', s: 2 }, { i: 'brush', v: .34, p: '. . X . . X . X', s: 2 } /* a wheel short, and only cold */] },
  moor: { g: 1.15, spm: 228, bar: 8, key: 62, sc: MIN, rev: .55, ch: 'Dm Bb Gm A Dm F Bb C Gm Dm Bb A', tr: [
    { i: 'glock', o: 0, v: .62, n: "1 - - - 5 - - -|3 - - - 1 - 6, -|4 - - 3 1 - - -|2 - - - #7, - - -|1 - 3 - 5 - - -|7 - - - 5 - 3 -|6 - - 5 3 - - -|4 - - - 2 - - -|4 - 6 - 1' - - -|5 - - - 3 - 1 -|3 - - 4 6 - 3 -|5 - - - - - - -" }, { i: 'choir', v: .13, hold: 1, b: 57 }, { i: 'harp', v: .2, p: '. . 2 . . 4 . .', b: 50 },
    { i: 'pluck', v: .45, p: 'b . . b . . 1 .', b: 38, l: 1 }, { i: 'tap', v: .17, p: 'x . x . . x . o', l: 1 }, { i: 'cello', v: .28, p: '0 . 0 0 . 0 0 .', b: 50, l: 2, short: 1 }, { i: 'drum', v: .48, p: 'X . . x . . x o', l: 2 }, { i: 'low', v: .55, p: 'X . . X . . X .', l: 3 }, { i: 'thumb', v: .24, p: '3 4 5 4 3 4 5 4', b: 57, l: 3 }] },
  foundry: { spm: 232, bar: 8, key: 62, sc: MIN, rev: .34, ch: 'Dm Gm Dm A F C Gm Dm Bb F Gm A', tr: [ // a waterwheel turning in the dark
    { i: 'thumb', v: .3, p: '0 2 3 0 2 3 0 2', b: 50 }, { i: 'tock', v: .15, p: 'x . . x . . x .' }, { i: 'horn', o: -1, v: .38, n: "1 - - 5, - 1 3 -|4 - - - 1 - - -|3 - - 1 - 3 5 -|2 - - - #7, - - -|5 - - 3 - 5 7 -|7 - - - 4 - 2 -|6 - 4 - 1 - 4 -|3 - 1 - - - - -|6 - - 3 - 1 3 -|5 - - - 3 - - -|4 - 6 - 1' - 6 -|5 - - - #7 - - -" },
    { i: 'pluck', v: .5, p: 'b . . b . . b 1', b: 38, l: 1 }, { i: 'clank', v: .13, p: '. . . . x . . .', l: 1 }, { i: 'drum', v: .46, p: 'X . . x . . x .', l: 1 }, { i: 'cello', v: .28, p: '0 0 1 0 0 1 0 0', b: 50, l: 2, short: 1 }, { i: 'shake', v: .16, p: 'x o o x o o x o', l: 2 }, { i: 'low', v: .55, p: 'X . . X . . X x', l: 3 }, { i: 'reed', v: .16, hold: 1, b: 57, l: 3 }, { i: 'glock', v: .15, p: '3 4 5 3 4 5 3 4', b: 62, l: 3 }] },
  underbough: { spm: 228, bar: 10, key: 69, sc: MIN, rev: .42, ch: 'Am F C G Am F Dm E F C Dm E', tr: [
    { i: 'thumb', v: .66, n: "1 - 3 - 5 - - 3 2 -|1 - - - 6, - 1 - - -|5, - 3 - 5 - - 4 3 -|2 - - - 7, - 2 - - -|1 - 3 - 5 - - 1' 7 -|6 - - - 3 - 1 - - -|4 - 6 - 1' - - 6 4 -|5 - - - #7 - 2 - - -|6 - 1' - 3' - - 1' 6 -|5 - - - 3 - 5 - - -|4 - - 3 4 - 6 - 4 -|2 - - - #7, - - - . ." },
    { i: 'choir', v: .2, hold: 1, b: 57 }, { i: 'pluck', v: .42, p: 'b . . . 1 . b . . .', b: 40 }, { i: 'harp', v: .24, p: '0 2 3 4 3 2 0 2 3 2', b: 52, l: 1 }, { i: 'drum', v: .4, p: 'x . . . o . x . . o', l: 1 },
    { i: 'cello', v: .3, n: "~8|6, - - - - - 1 - 6, -|5, - - - - - 3 - - -|4 - - - - - 1 - 4 -|2 - - - #7, - - - . .", l: 2 }, { i: 'tock', v: .2, p: '. x . x . x . x x .', l: 2 }, { i: 'cello', v: .26, p: '0 . 0 0 . 0 1 . 0 0', b: 52, l: 2, short: 1 },
    { i: 'low', v: .55, p: 'X . . x . . X . x .', l: 3 }, { i: 'glock', v: .16, p: '5 . 4 . 3 . 4 . 5 .', b: 64, l: 3 }, { i: 'horn', v: .2, hold: 1, b: 52, one: 1, l: 3 }] },
  finale: home(330, { g: 0.92, rev: .34, ch: `Dm C F/A Bb Gm Dm Gm C ${C2} ${CB} ${C2}`, tr: [
    { i: 'cello', o: -1, v: .44, n: `${T1}|~16|${T2}|. . . . . .` }, { i: 'horn', o: -1, v: .36, n: `~8|${T2}|. . . . . .|${TB}|~8` },
    { i: 'harp', v: .28, p: '0 2 3 4 3 2', b: 53, sx: 1 }, { i: 'pluck', v: .4, p: 'b . . 1 . .', b: 41 }, { i: 'low', v: .4, p: 'x . . o . .' }, { i: 'choir', v: .16, hold: 1, b: 58 },
    { i: 'drum', v: .42, p: 'x . o x . o', l: 1 }, { i: 'whistle', v: .22, n: `~8|${T2}|. . . . . .|~8|${T2}|. . . . . .`, l: 1, sx: 1 }, { i: 'cello', v: .26, p: '0 . 0 1 . 0', b: 48, l: 2, short: 1 }, { i: 'shake', v: .15, p: 'x o o x o o', l: 2 },
    { i: 'chime', v: .3, n: "~15|1' - - - - -|~15|1' - - - - -", l: 2 }, { i: 'glock', v: .16, p: '3 . 4 5 . 4', b: 65, l: 3 }, { i: 'drum', v: .4, p: 'X . x X x x', l: 3, sx: 0 },
    { i: 'reed', v: .26, n: "6, - 1 - 3 -|2 - 7, - 5, -|5, - 1 - 3 -|4 - 1 - 6, -|6, - 2 - 4 -|3 - 1 - 6, -|4 - 2 - 6, -|5, - 7, - 2 -|3 - 5 - 3 -|2 - 5 - 2 -|1 - 3 - 6 -|4 - 6 - 4 -|6 - 4 - 2 -|5 - 3 - 1 -|2 - 4 - 7, -|1 - 3 - 5 -|6 - 4 - 1 -|5 - 2 - 7, -|3 - 5 - 1 -|6 - 3 - 1 -|4 - 1 - 4 -|3 - 5 - 3 -|2 - 4 - 6 -|5 - 4 - 2 -|5 - 3 - 1 -|5 - 2 - 7, -|6 - 3 - 1 -|6 - 4 - 1 -|4 - 2 - 6, -|3 - 1 - 5 -|4 - 2 - 7, -|1 - - - - -", s: 1, sx: 1 }, { i: 'drum', v: .5, p: 'X . X . X .|X . X . X x', s: 1, sx: 1 }, { i: 'stamp', v: .3, p: 'X . x . x .', s: 1, sx: 1 } /* three against two: everybody it forgot, walking in */,
    { i: 'whistle', v: .23, n: `${H4}`, s: 2 }, { i: 'glock', o: 1, v: .11, n: `${H4}`, s: 2 }, { i: 'harp', v: .22, p: '0 3 5 7 5 3', b: 53, s: 2 }, { i: 'chime', v: .15, p: '3 . . . . .|. . . 4 . .', b: 60, s: 2 }, { i: 'drum', v: .33, p: 'X . x X . x|X x x X x x', s: 2 }, { i: 'choir', v: .08, hold: 1, b: 65, s: 2 } /* and the title tune's call, over the top of it all */] }),
  // One-off pieces. "then" names the music that follows.
  // A guardian changes its mind (-turn, one bar, sometimes only its second half) and is calmed (-rest, its own first phrase at home at last).
  'stag-turn': { spm: 236, bar: 8, key: 67, sc: MIN, rev: .38, once: 1, ch: 'D', tr: [{ i: 'horn', o: -1, v: .5, n: "5, - - - 5, - - -" }, { i: 'horn', o: -1, v: .34, n: "5 - - - 5 - - -" }, { i: 'low', v: .5, p: 'X . . . X . . x' }, { i: 'drum', v: .55, p: 'x . . x . x X X' }, { i: 'chime', v: .3, p: '3 . . . 4 . . .', b: 62 }] },
  'starter-turn': { g: .85, spm: 384, bar: 7, key: 60, sc: MIN, rev: .2, once: 1, ch: 'G', tr: [{ i: 'horn', o: -1, v: .5, n: "5 - - - 5 - -" }, { i: 'low', v: .5, p: 'X . . . X . .' }, { i: 'stamp', v: .5, p: 'X . x . X . X' }, { i: 'lid', v: .3, p: '. x . x x x x' }, { i: 'clank', v: .2, p: 'x . . . x . x' }] },
  'barge-turn': { spm: 232, bar: 8, key: 62, sc: MIN, rev: .36, once: 1, ch: 'A', tr: [{ i: 'horn', o: -1, v: .5, n: "5 - - - 5 - - -" }, { i: 'chime', v: .4, p: '1 . . . . . . .', b: 57, pan: -.8 }, { i: 'chime', v: .4, p: '. . . . 2 . . .', b: 57, pan: .8 }, { i: 'low', v: .5, p: 'X . . . X . . .' }, { i: 'drum', v: .5, p: '. . x . . x x X' }, { i: 'brush', v: .3, p: 'x . . . x . o x' }] },
  'engine-turn': { g: .8, spm: 256, bar: 8, key: 64, sc: MIN, rev: .2, once: 1, ch: 'B', tr: [{ i: 'horn', o: -1, v: .5, n: "5, - - - 5, - - -" }, { i: 'reed', o: -1, v: .3, n: "5 - - - #7 - - -" }, { i: 'low', v: .5, p: 'X . . . X . . .' }, { i: 'clank', v: .3, p: 'X . . x X . x x' }, { i: 'brush', v: .4, p: '. . x . . x X X' }] },
  'finale-turn': home(330, { g: .92, rev: .34, once: 1, ch: 'C7', tr: [{ i: 'horn', o: -1, v: .5, n: "5 - - 5 - -" }, { i: 'cello', o: -1, v: .4, n: "5, - - 5, - -" }, { i: 'low', v: .5, p: 'X . . X . .' }, { i: 'drum', v: .55, p: 'X . x X x X' }, { i: 'choir', v: .2, n: "2 - - 4 - -" }] }),
  'stag-rest': { g: 1.02, spm: 212, bar: 2, key: 67, sc: MAJ, rev: .42, once: 1, ch: 'G Em G/D D7 G G G G', tr: [
    { i: 'horn', o: -1, v: .46, n: "1 -|- -|3 -|2 -|1 -|- -|- -|. ." }, { i: 'cello', o: -1, v: .26, n: "1, -|6, -|5, -|- -|1, -|- -|- -|. ." }, { i: 'choir', v: .16, n: "5, -|- -|- -|- -|5, -|- -|- -|. ." }, { i: 'choir', v: .16, n: "3, -|- -|- -|4, -|3, -|- -|- -|. ." },
    { i: 'harp', v: .3, p: '0 2|3 4|2 3|4 5|0 2|3 4|6 .|. .', b: 55 }, { i: 'chime', v: .26, n: "~4|1' -|- -|5 -|- -" }] },
  'starter-rest': { g: 1.2, spm: 290, bar: 7, key: 60, sc: MAJ, rev: .3, once: 1, ch: 'C G7 C', tr: [
    { i: 'reed', v: .34, n: "1 - 1 3 1 - 5,|2 - 2 3 2 - 7,|1 - - - - - ." }, { i: 'thumb', o: 1, v: .4, n: "1 - 1 3 1 - 5,|2 - 2 3 2 - 7,|1 . 5, . 1 . ." }, { i: 'horn', v: .22, p: 'b . . 1 . . .|b . . 1 . . .|b . . . . . .', b: 48 }, { i: 'harp', v: .28, p: '0 . 2 . 3 . 2|0 . 2 . 3 . 2|0 2 3 4 5 . .', b: 55 }, { i: 'choir', v: .16, n: "3 - - - - - -|4 - - - - - -|3 - - - - - ." }, { i: 'lid', v: .1, p: '. . . . . . .|. . . . . . .|. . . . x . .' }] },
  'barge-rest': { g: 1.2, spm: 212, bar: 2, key: 62, sc: MAJ, rev: .42, once: 1, ch: 'D D/F# Bm A7 D D D D', tr: [
    { i: 'reed', v: .3, n: "1 -|1 2|3 -|2 -|1 -|- -|- -|. ." }, { i: 'chime', o: 1, v: .3, n: "1 .|1 2|3 .|2 .|1 .|. .|. .|. ." }, { i: 'cello', o: -1, v: .28, n: "1 -|3 -|6, -|5, -|1 -|- -|- -|. ." }, { i: 'choir', v: .14, n: "3 -|- -|- -|7, -|1 -|- -|- -|. ." },
    { i: 'harp', v: .3, p: '0 2|3 2|0 2|3 2|0 2|3 4|5 .|. .', b: 50 }, { i: 'chime', v: .2, p: '. .|. .|. .|. .|. .|1 .|. .|. .', b: 57, pan: -.7 }, { i: 'chime', v: .2, p: '. .|. .|. .|. .|. .|. .|2 .|. .', b: 57, pan: .7 }] },
  'engine-rest': { g: 1.02, spm: 212, bar: 2, key: 64, sc: MAJ, rev: .36, once: 1, ch: 'E C#m A B7 E E E E', tr: [
    { i: 'horn', o: -1, v: .42, n: "5 -|3 -|1 2|3 2|1 -|- -|- -|. ." }, { i: 'thumb', v: .4, n: "5 .|3 .|1 2|3 2|1 .|. .|. .|. ." }, { i: 'cello', o: -1, v: .26, n: "1 -|6, -|4, -|5, -|1 -|- -|- -|. ." }, { i: 'choir', v: .16, n: "5, -|- -|6, -|- 7,|1 -|- -|- -|. ." },
    { i: 'harp', v: .28, p: '0 2|3 2|0 2|3 2|0 2|3 4|5 .|. .', b: 52 }, { i: 'glock', v: .14, p: '. .|. .|. .|. .|3 .|4 .|5 .|. .', b: 64 }, { i: 'brush', v: .16, p: 'x .|o .|x .|o .|x .|. .|. .|. .' }] },
  'finale-rest': home(270, { g: .9, bar: 3, rev: .42, once: 1, ch: 'F Dm Gm7 C7 F F F', tr: [ // the tune's first line, and for once the note it was waiting for
    { i: 'cello', o: -1, v: .42, n: "1 - -|3 - -|2 - -|- 5, 6,|1 - -|- - -|. . ." }, { i: 'horn', o: -1, v: .3, n: "1 - -|3 - -|2 - -|- 5, 6,|1 - -|- - -|. . ." }, { i: 'harp', v: .3, p: '0 2 3|0 2 3|0 2 3|2 3 4|0 2 3|4 5 6|. . .', b: 53 }, { i: 'cello', o: -2, v: .13, n: "1' - -|6 - -|2' - -|5 - -|1' - -|- - -|. . ." },
    { i: 'choir', v: .18, n: "5, - -|6, - -|- - -|7, - -|1 - -|- - -|. . ." }, { i: 'choir', v: .16, n: "3 - -|- - -|4 - -|- - -|3 - -|- - -|. . ." }, { i: 'chime', v: .4, n: "~4|1' - -|- - -|- - -" }] }),
  relight: { spm: 180, bar: 6, key: 65, sc: MAJ, rev: .45, once: 1, then: 'village', ch: 'Bb C7 F Bb F/A Gm7 C F F', tr: [
    { i: 'cello', o: -1, v: .55, n: "5, 6, 1 - 3 -|2 - - - - -|1 - - - - -|~6" }, { i: 'chime', v: .55, n: "~2|1' - - - - -|~4|1' - - - - -|~1" }, { i: 'chime', v: .3, n: "~2|1 - - - - -|~6" },
    { i: 'harp', v: .42, n: "~1|5, 7, 2 4 5 7|1' 3' 5' 1'' . .|~6" }, { i: 'harp', v: .32, p: '. . . . . .|. . . . . .|0 2 3 4 5 6|0 2 3 4 3 2|0 2 3 4 3 2|0 2 3 4 3 2|0 2 3 4 5 6|0 2 3 4 5 6|. . . . . .', b: 53 },
    { i: 'whistle', v: .26, n: "~3|1 - - 3 - 5|1' - 7 6 - 5|4 - 3 2 - 4|2 - - - - -|~2" }, { i: 'choir', v: .24, hold: 1, b: 60, from: 2 }, { i: 'cello', v: .26, hold: 1, b: 46, one: 1, from: 3 }, { i: 'drum', v: .3, p: '. . . . . .|. . . . . .|X . . x . .|x . . o . o|x . . o . o|x . . o . o|x . x x x x|X . . . . .|. . . . . .' }, { i: 'glock', v: .2, p: '. . . . . .|. . . . . .|5 . 6 . 7 .|3 . 4 . 5 .|5 . 4 . 3 .|3 . 4 . 5 .|5 6 5 6 7 6|7 . . . . .|. . . . . .', b: 65 }] },
  win: { spm: 330, bar: 6, key: 65, sc: MAJ, rev: .35, once: 1, ch: 'Bb C F F', tr: [{ i: 'whistle', v: .3, n: "5, 6, 1 - 3 -|2 - 3 5 - -|1' - - - - -|~1" }, { i: 'harp', v: .4, p: '0 1 2 3 4 5|0 1 2 3 4 5|0 2 3 4 5 6|. . . . . .', b: 58 }, { i: 'reed', v: .16, hold: 1, b: 60 }, { i: 'chime', v: .4, n: "~2|1' - - - - -|~1" }, { i: 'pluck', v: .5, p: 'b . . b . .|b . . b . .|b . . . . .|. . . . . .', b: 41 }, { i: 'drum', v: .45, p: 'x . . x . .|x . x x x x|X . . . . .|. . . . . .' }] },
  lose: { g: 1.35, spm: 190, bar: 6, key: 65, sc: MAJ, rev: .4, once: 1, ch: 'Gm F/A Bb Bb', tr: [{ i: 'harp', v: .42, n: "4 - 2 1 - 6,|5, - - - 5, 6,|2 - - - - -|~1" }, { i: 'cello', v: .3, hold: 1, b: 46, one: 1 }] }, // kind, and still waiting for its last note
  memory: { g: 1.35, spm: 250, bar: 6, key: 65, sc: MAJ, rev: .4, once: 1, ch: 'Bb F/A C F', tr: [{ i: 'thumb', v: .4, n: "4 - 6 . . .|3 - 5 . . .|2 - 5 - 7 -|1' - - - - -" }, { i: 'harp', v: .36, n: ". . . 1' - 6|. . . 1' - 5|. . . 2' - -|3' - - - - -" }, { i: 'cello', v: .26, hold: 1, b: 48, one: 1 }] },
  calm: { g: 0.68, spm: 150, bar: 6, key: 67, sc: MAJ, rev: .42, ch: 'G D/F# Em C G/B Am7 D D Em Bm C G Am G/B D7 G', tr: [ // the stag stops running: a slow answer in the light, with its last note
    { i: 'horn', o: -1, v: .36, n: "5 - 3 1 - -|2 - - 5, - -|1 - 3 6 - 5|4 - - - - -|3 - 5 1' - -|6 - 4 2 - 4|5 - - - - -|. . . . . .|6 - - 5 - 3|5 - - 2 - -|4 - 3 4 - 6|5 - - - - -|4 - 2 6, - 2|3 - 1 5, - 1|2 - - - - -|1 - - - - -" },
    { i: 'harp', v: .28, p: '0 . 2 3 . 2', b: 55 }, { i: 'choir', v: .14, hold: 1, b: 60 }, { i: 'chime', v: .24, n: "1 - - 5 - -|~7|3 - - - - -|~6|1' - - - - -" }] }
};
SONGS.ending = home(228, { g: .95, rev: .34, ch: SONGS.village.ch, tr: SONGS.village.tr.map(T => Object.assign({}, T, { f: 0 })).concat({ i: 'horn', o: -1, v: .3, n: `~8|${T2}|1 - - - - -|~8|${T2}|1 - - - - -|~8` }, { i: 'low', v: .4, p: 'x . . o . .' }) });
Object.assign(root.Sound._, { SONGS, MIN, DOR });
})(globalThis);
