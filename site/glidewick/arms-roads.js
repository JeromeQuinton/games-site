// The three shadow roads. Written left to right like every course; see CONTRACT.md for the words. ['arm', distance, height, which] and ['foe', distance, height, kind, sway or length].
(function (root) {
const { finish, LEG } = root.Arms, { Course } = root.Courses, BOW = 1, STAR = 2, BELL = 3, s = (d, h, a) => ['foe', d, h, 'snuff', a], shell = d => ['foe', d, 0, 'shell'], caster = (d, len) => ['foe', d, 0, 'caster', len];
const ROADS = [
[{ id: 'a-first', name: 'First Shadows', line: 'Meet the shadows. Find the Moonbow and Starfire.', theme: 3, song: 3, swift: 62, rush: .4, card: '' }, w => { w
  .g(12, 1).g(18, 5, .2, [['row', 4, 7]]).g(30, 1, 0, [s(22, 1.3)]).say('Shadows ahead. Jump them, or land on top', -20).g(22, 2, 0, [s(12, 1.3), ['row', 16, 3]])
  .g(24, 0, 0, [['beacon', 3], ['arm', 14, 2.3, BOW]]).g(26, 0, 0, [s(22, 3.6, .2)]).g(30, 2, 0, [s(12, 3.6, .2), s(26, 1.4, .1)])
  .g(26, 0, 0, [['row', 3, 3], s(18, 3.4, .2), s(20.6, 3.4, .2), s(23.2, 3.4, .2)]).say('One arrow goes through them all', -10).g(16, 0, 0, [['line', 14.6, .3]]).gap(8, 0, [['light', 4, 4]]).g(24, 2, .1, [s(14, 1.4, .1), ['row', 5, 3]])
  .g(20, 0, 0, [['beacon', 3], ['arm', 12, 2.3, BOW]]).g(34, 1, 0, [s(12, 5, .3), s(16, 5, .3), s(28, 1.5, .1), ['light', 32, 3.3]]).g(16, 0, 0, [['line', 14.6, .4]]).gap(9, 0, [s(16, 3.4, .2)]).g(30, 3, 0, [s(22, 3.4, 1.3), ['row', 4, 3]])
  .g(22, 0, 0, [['beacon', 4], ['arm', 14, 2.3, STAR]]).shot(6, 150, { zoom: 5, up: 1 }).g(36, 0, 0, [shell(17), shell(21), shell(25), ['light', 21, 7.4], ['bramble', 30]]).say('Hold on, and burn the road below', -20)
  .g(28, 0, 0, [['bramble', 4], ['bramble', 8], s(13, 1.2, .1), s(16, 1.2, .1), s(19, 1.2, .1), ['light', 24, 7]]).g(20, 0, 0, [['line', 18.4, .5]]).gap(11, 0, [['row', 2, 4, 6]]).g(22, 2, 0, [s(10, 1.3), ['row', 14, 3]])
  .g(22, 0, 0, [['beacon', 4], ['arm', 13, 2.3, STAR]]).g(56, 2, 0, [shell(10), shell(13), s(18, 3.6, .3), s(21, 1.2, .1), shell(24), ['light', 27, 7.4], ['bramble', 32], s(37, 1.2, .1), s(40, 3.4, .3), shell(44), shell(47)]).g(24, 3, 0, [['row', 6, 6]])
  .g(20, 0, 0, [['beacon', 4], ['arm', 13, 2.3, BOW]]).g(46, 2, 0, [s(14, 3.4, .2), s(17, 3.4, .2), s(20, 3.4, .2), s(23, 3.4, .2), s(36, 5, .2), s(39, 5, .2), ['light', 43, 1.6]]).g(24, 4, 0, [['row', 6, 8]]).g(46, 0, 0); }],
[{ id: 'a-gather', name: 'The Gathering Dark', line: 'Tougher shadows, some that throw back. Find the Thunderbell.', theme: 5, song: 5, swift: 66, rush: .9, card: '' }, w => { w
  .g(12, 1).g(20, 5, .2, [['row', 4, 7]]).g(24, 0, 0, [s(16, 1.3), s(20, 3.4, .3)])
  .g(24, 0, 0, [['beacon', 3], ['arm', 14, 2.3, BELL]]).g(30, 0, 0, [shell(18), shell(26)]).say('Their shells turn arrows. Slam them', -8).g(30, 1, 0, [shell(12), shell(15), shell(18), ['light', 25, 3.4]])
  .g(16, 0, 0, [['line', 14.6, .3]]).gap(8, 0).g(34, 2, 0, [s(12, 2.6, .3), shell(17), s(22, 2.6, .3), shell(27), ['row', 30, 3]])
  .g(20, 0, 0, [['beacon', 3], ['arm', 11, 2.3, BOW]]).g(80, 3, 0, [caster(0, 78), s(34, 1.4, .1), ['light', 40, 3.4], s(50, 3.4, .3), s(53, 3.4, .3), s(69, 5, .3), s(72, 5, .3)]).say('It throws the dark. Jump it, then shoot', -76).g(16, 0, 0, [['line', 14.6, .3]]).gap(8, 1).g(20, 2, 0, [s(12, 1.4), ['row', 14, 3]])
  .g(20, 0, 0, [['beacon', 3], ['arm', 11, 2.3, STAR]]).shot(4, 90, { zoom: 5, up: 1 }).g(58, 0, 0, [shell(10), shell(13), ['bramble', 17], shell(21), s(25, 3.4, .5), s(29, 1.2, .1), ['light', 32, 7.6], shell(36), ['bramble', 40], ['bramble', 44], shell(48), s(52, 5, .4)]).g(18, 0, 0, [['line', 16.6, .4]]).gap(9, 0, [['light', 4.5, 4.4]])
  .g(24, 2, 0, [['beacon', 6], ['arm', 17, 2.3, BELL]]).g(74, 2, 0, [caster(0, 70), shell(18), shell(34), s(47, 2.6, .3), shell(54), ['light', 60, 3.3]]).g(16, 0, 0, [['line', 14.6, .3]]).gap(8, 0).g(18, 2, 0, [['row', 6, 4]])
  .g(20, 0, 0, [['beacon', 3], ['arm', 11, 2.3, BOW]]).g(96, 4, 0, [caster(0, 90), s(20, 5, .3), s(23, 5, .3), s(42, 3.4, .3), s(45, 3.4, .3), s(61, 1.5, .1), s(76, 3.4, .3), ['light', 86, 3.3]]).g(26, 4, 0, [['row', 6, 8]]).g(46, 0, 0); }],
[{ id: 'a-eater', name: 'The Lampeater', line: 'It swallowed three lights. Get them back.', theme: 3, song: 5, swift: 48, rush: .7, card: '' }, w => { w
  .g(12, 1).g(20, 5, .2, [['row', 4, 7]]).g(30, 0, 0, [['light', 10, 1.6], s(18, 1.3), s(24, 3.4, .3)]).g(20, 0, 0, [['light', 6, 1.6], ['row', 9, 4]]);
  const go = (k, text) => { w.say(text, 8).g(30, 0, 0, [['beacon', 3], ['arm', 14, 2.3, k]].concat(k === BOW ? [['foe', 0, 0, 'eater']] : [])).g(24, 0, 0, [['row', 6, 3]]).g(30, 0, 0, [['arm', 6, 2.3, k]]).g(LEG - 84, 0, 0, [['row', 4, 5]]); };
  w.shot(0, LEG * 3, { zoom: 5, up: 1 }); go(BOW, 'The Lampeater! Shoot when it lines up'); go(STAR, 'It is charging. Fly over it and burn'); go(BELL, 'It has gone to ground. Slam near it');
  w.g(30, 4, 0, [['row', 6, 8]]).g(46, 0, 0); }]];
// need: deliveries before it opens; each also wants the one before it finished. free: shadows to set free for the second mark (for the Lampeater, its lights).
const NEED = [4, 7, 10], FREE = [30, 30, 3], made = [], road = n => made[n] || (made[n] = finish(Course(Object.assign({ pace: ROADS[n][0].rush, draws: {}, need: NEED[n], free: FREE[n], n }, ROADS[n][0]), ROADS[n][1])));
root.Arms.LIST = ROADS.map(([m], n) => ({ id: m.id, name: m.name, line: m.line, theme: m.theme, need: NEED[n], free: FREE[n] })); root.Arms.road = n => road(ROADS[n] ? n : 0); Object.defineProperty(root.Arms, 'roads', { get: () => ROADS.map((q, n) => road(n)) });
})(globalThis);
