// The fourth shadow road, The Night Jugglers. Written like the others in arms-roads.js, which reads it from Arms.MORE. A juggler: ['foe', distance, 0, 'juggler', length, hits, throws, how far ahead]; each throw is the place it meets you and l (low), q (low and quick), h (high) or H (high and quick).
// Three arrangements, t = 0, 1, 2, on the very same ground. The first is the one everybody meets first.
(function (root) {
const A = root.Arms, STAR = 2, BELL = 3, GLASS = 4, FLY = { zoom: 5, up: 1 };
const s = (d, h, a) => ['foe', d, h, 'snuff', a], shell = d => ['foe', d, 0, 'shell'], caster = (d, len) => ['foe', d, 0, 'caster', len], lamp = (k, h = 11) => [['beacon', 3], ['arm', h, 2.3, k]];
const juggler = (d, len, hp, th, ahead) => ['foe', d, 0, 'juggler', len, Math.max(1, Math.round(hp * A.HARD[3])), th, ahead];
// What to say about each kind of juggler. The throws are written for the place they are used in, clear of the shells there.
const PAIRS = 'Two at a time. One tap for each', HIGH = 'High ones pass over. Stay down', QUICK = 'These come quicker';
A.MORE = (A.MORE || []).concat([[{ id: 'a-glass', name: 'The Night Jugglers', line: 'They throw the dark. Find the Moonglass and send it back.', again: ['', 'New throws. The quick ones come early.', 'New throws. High ones come early.'], theme: 5, song: 'trip-clock', swift: 116, rush: 1, card: '' }, (w, t) => {
  const by = (...v) => v[t], one = by([7, '24l 44l 52l 72l 80l 98l 106q 122l', PAIRS], [6, '24q 42q 62l 70q 80q 98q 108l 120q', QUICK], [5, '24l 40h 63l 72h 80l 99l 107h 121l', HIGH]),
    two = by([6, '24l 42h 58l 74h 82l 98l 106h 120l 132l', HIGH], [7, '24l 44l 52l 74l 82l 100l 108q 126l', PAIRS], [7, '24q 42q 60l 70q 84q 100q 116l 126q', QUICK]),
    three = by([7, '24q 42q 60l 68q 86q 94q 110l 118q', QUICK], [5, '24l 41h 57l 79l 88h 98l 106l 122l', HIGH], [6, '24l 44l 52l 83l 91l 104l 112q 123l', PAIRS]);
  const burn = [shell(12), shell(15), ['bramble', 20], s(25, 1.2, .1), s(28, 3.4, .4), shell(32), ['light', 36, 7.4], shell(41), ['bramble', 46], shell(51), s(56, 1.2, .1)], ring = [shell(12), shell(16), s(24, 2.6, .3), shell(31), shell(35), ['bramble', 41], shell(49), s(55, 1.4, .1)];
  w.g(12, 1).g(20, 4, .2, [['row', 4, 7]]).g(28, 0, 0, [s(16, 1.3), s(21, 3.4, .3)])
  // One at a time.
  .shot(10, 150, FLY).g(26, 0, 0, lamp(GLASS, 14)).g(116, 3, 0, [juggler(0, 112, 3, by('26l 47l 66l 84l 102l', '26l 45l 63l 81l 99l', '26l 48l 66l 85l 104l')), ['arm', 56, 2.3, GLASS], ['row', 91, 4]]).say(by('Not yet. Tap as it reaches you', 'They have new throws', 'They have new throws'), -98)
  .g(16, 0, 0, [['line', 14.6, .3]]).gap(8, 0, [['light', 4, 4]]).g(26, 2, 0, [s(13, 1.4, .1), ['row', 16, 4]])
  .shot(6, 160, FLY).g(20, 0, 0, lamp(GLASS)).g(136, 2, 0, [juggler(0, 132, one[0], one[1]), shell(53), shell(88), ['arm', 62, 2.3, GLASS], ['light', 90, 3.3], ['row', 112, 4]]).say(one[2], -108)
  .g(16, 0, 0, [['line', 14.6, .4]]).gap(9, 0, [['row', 2, 3, 5]]).g(24, 2, 0, [s(11, 1.3), s(15, 3.6, .3)])
  .shot(6, 170, FLY).g(20, 0, 0, lamp(GLASS)).g(146, 3, 0, [juggler(0, 142, two[0], two[1]), ['row', 48, 3], ['arm', 66, 2.3, GLASS], ['light', 90, 1.6]]).say(two[2], -114)
  .g(16, 0, 0, [['line', 14.6, .3]]).gap(8, 0).g(18, 2, 0, [['row', 5, 5]]);
  // A breath with an old friend.
  if (t !== 1) w.shot(4, 90, FLY); w.g(20, 0, 0, lamp(by(STAR, BELL, STAR))).g(66, 2, 0, by(burn, ring.concat([shell(60), ['light', 38, 3.3]]), burn)).g(18, 0, 0, [['line', 16.6, .4]]).gap(10, 0, [['light', 5, 4.4]]).g(22, 2, 0, [['row', 6, 4]])
  // The old throwers can be answered too.
  .shot(4, 120, FLY).g(20, 0, 0, lamp(GLASS)).g(94, 2, 0, [caster(0, 90), shell(47), s(68, 1.4, .1), ['light', 78, 1.6]]).say('Any dark can be turned', -84)
  .g(16, 0, 0, [['line', 14.6, .3]]).gap(8, 0).g(20, 2, 0, [s(10, 1.3), ['row', 12, 4]]);
  w.shot(6, 160, FLY).g(20, 0, 0, lamp(GLASS)).g(134, 3, 0, [juggler(0, 130, three[0], three[1]), shell(69), ['light', 74, 1.6], ['arm', 76, 2.3, GLASS], ['row', 100, 4]]).say(three[2], -112)
  .g(16, 0, 0, [['line', 14.6, .3]]).gap(9, 0, [['light', 4.5, 4]]).g(20, 2, 0, [['row', 5, 4]]);
  if (t === 1) w.shot(4, 90, FLY); w.g(20, 0, 0, lamp(by(BELL, STAR, BELL))).g(62, 2, 0, by(ring, burn.slice(0, 6).concat([shell(41), ['bramble', 46], shell(51)]), ring)).g(16, 0, 0, [['line', 14.6, .3]]).gap(8, 0).g(18, 2, 0, [['row', 5, 5]]);
  // Two of them, taking turns.
  w.shot(4, 260, { zoom: 7, up: 1 }).g(22, 0, 0, lamp(GLASS)).g(118, 2, 0, [juggler(0, 226, 7, by('24l 48l 72l 79l 104l 130l 137l 156h 172l 192l 206l 213q', '24l 48h 60l 80l 87l 112l 136q 144l 160l 184h 196l 213l', '24q 46l 66l 90l 97l 120h 134l 156l 163l 186l 204q 212l'), 12), juggler(0, 226, 7, by('36l 55l 64h 90l 97l 116h 148l 164l 180q 199l 220l', '36l 54l 70q 98l 105l 124h 151l 168l 176l 204l 221l', '34l 55h 76l 83l 106l 127l 143h 170l 178l 195h 220l'), 17), ['light', 68, 1.6]]).say('Two of them!', -110)
  .g(14, 0, 0, [['arm', 8, 2.3, GLASS]]).g(100, 2, 0, [['light', 44, 1.6]]).g(28, 4, 0, [['row', 6, 8]]).g(46, 0, 0); }, A.Glass.finish]]);
})(globalThis);
