// Sunleaf, the second halves. Rules and road only; how they look is in long-show.js. x, y and the words are those of courses.js.
(function (root) {
const { Long, Drift } = root, { rise, sink, dock, bridge, ferry, ease, WATER } = Drift, SWIFT = { belt: 9, haste: 5, look: 'swift' }, FRAIL = { frail: .8, look: 'bough' };

// First Light: the sun comes up, the mist burns off and the road runs down through the first village.
Long.add('light', { cut: 387.5, names: 'Out the Gate|The Easy Mile|First Thorns|Over the Mist|Sunrise Hill|Rising Stones|The Village Road|Home by Daylight', road(w, at) { at('gate', 20); w
  .g(14, 2, 0, [['row', 2, 5]]).g(20, 5, .3, [['light', 10, 1.4], ['row', 12, 4]]).say('The sun is up. Keep going', -18)
  .g(16, 2, 0, [['beacon', 6], ['line', 14.2, .3]]).gap(9, 1).g(20, 4, .2, [['row', 6, 6]]).g(14, 1, 0, [['line', 12.2, .14]]).gap(6.5, -1).g(14, 0, 0, [['line', 12.2, .14]]).gap(6.5, -1).g(16, 2, 0, [['light', 9, 3.2], ['row', 11, 3]])
  .g(22, 10, .6, [['row', 2, 11]]).g(9, 1, -.5, [['free', 7.4, 9, 15]]).gap(26, 5, [['light', 13, 6]]).g(22, 5, .2, [['beacon', 9]])
  .g(14, 0, 0, [['line', 12.2, .5]]).gap(9, 0, [], rise(12)).g(16, 2, 0, [['row', 8, 4]]).g(22, 1, 0, [['bramble', 11], ['line', 7.8, .15], ['line', 20.2, .5]]).gap(9, 1, [], rise(-12)).g(20, 3, .1, [['light', 9, 3.4], ['row', 11, 4]])
  .g(16, 0, 0, [['beacon', 4], ['line', 14.2, 9]]).shot(0, 34, { zoom: 6, up: 2 }).gap(24, 1, [['row', 7, 6, 3]]).g(20, 5, .2, [['row', 6, 6]])
  .g(18, 0, 0, [['bramble', 9], ['line', 5.8, .15]]).g(14, 0, 0, [['line', 12.2, .14]]).gap(6, 0, [], sink(1.8)).g(12, 0, 0, [['line', 10.2, .14]]).gap(6, 0, [], sink(1.8)).g(12, 0, 0, [['line', 10.2, .4]]).gap(8, 0).g(18, 4, .3, [['beacon', 6]])
  .g(14, 1, 0, [['line', 12.2, .14]]).gap(6.5, 0).g(14, 1, 0, [['row', 6, 4]]).g(30, 17, .7, [['row', 2, 15]]).g(10, 1.2, -.6, [['free', 8, 9, 16]]).shot(-8, 70, { zoom: 11, up: 3 })
  .gap(52, 9, [['hoop', 13, 3.4], ['draft', 20, 12, 26, 9], ['light', 26, 13], ['hoop', 38, 10]]).g(22, 5, .1, [['row', 6, 7]]).g(46, 0, 0); } });

// Dewdrop Descent: the dew runs together into a stream, and the road with it. The last flower stands over the falls.
Long.add('dew', { cut: 353.5, names: 'Wet Grass|Flower Steps|Two Thorns|The New Stream|Sinking Steps|Three Flowers|The Quick Water|Under the Bell|Over the Falls', road(w, at) { w
  .g(14, 2, 0, [['row', 2, 6]]).g(14, 1, 0, [['veil', 9, 14, 4]]).say('The dew has made a stream', -12); at('gate', -3.5); w
  .gap(0, 0, [], WATER).g(48, 25, .45, [['row', 5, 7], ['light', 21, 1.5], ['bramble', 35], ['line', 30.8, .16]]).g(11, 1, -.5, [['free', 9.6, .5, 15]]).gap(15, 2, [['light', 8, 3.8]]).g(18, 3, 0, [['beacon', 9], ['row', 3, 3]])
  .g(10, 0, 0, [['line', 8.3, .14]]).gap(12, 1, [['flower', 6, 15, -1]], sink(2)).g(14, 0, 0, [['line', 12.2, .14]]).gap(12, -1, [['flower', 6, 16, -1], ['light', 9.4, 6.4]], sink(2)).g(14, 1, 0, [['row', 5, 4], ['line', 12.2, .5]]).gap(9, 0).g(16, 4, .3, [['beacon', 6]])
  .g(12, 1, 0, [['row', 2, 4]]).shot(-4, 44, { zoom: 8, up: 3 }).gap(42, -6, [['flower', 6, 16.5, -1], ['flower', 17, 17, .6], ['flower', 28.5, 17, 2], ['light', 22.6, 7]], dock(20)).g(20, 3, 0, [['row', 6, 5]]).g(14, 2, 0, [['bramble', 7], ['line', 3.8, .15]])
  .g(12, 1, 0, [['beacon', 5], ['line', 10.2, .3]]).gap(8, 1, [], WATER).g(46, 20, .45, [['row', 3, 4], ['bramble', 15], ['line', 11, .16], ['bramble', 28], ['line', 23.9, .16], ['bramble', 41], ['line', 36.8, .16]]).g(12, 1, 0)
  .g(14, 0, 0, [['flower', 8, 19], ['free', 7, 9, 11]]).ledge(4, -8, 26, 1, [['row', 3, 4], ['light', 12, 1.3], ['bramble', 19], ['light', 19, 4.2]]).g(34, 3, 0, [['bell', 16, 3.4], ['bramble', 25], ['line', 21.8, .15], ['beacon', 31]])
  .g(14, 0, 0, [['line', 12.2, .14]]).gap(6.5, 0, [], FRAIL).g(12, 0, 0, [['line', 10.2, .14]]).gap(7, -2, [], rise(14)).g(14, 0, 0, [['line', 12.2, .14]]).gap(7, -2, [], rise(14)).g(14, 0, 0, [['light', 8, 3.4], ['line', 12.2, .5]]).gap(9, 1).g(24, 6, .3, [['beacon', 4], ['bramble', 15], ['line', 11.6, .15]])
  .g(14, 1, 0, [['line', 12.2, .5]]).gap(32, -1, [['flower', 7, 16, -1], ['moth', 16.5, 2.6, .4, 1], ['burr', 22, 9.6, 1.1], ['moth', 25, 2.4, .4, 3]]).g(20, 6, .4, [['row', 5, 7]]).g(18, 1, 0, [['bramble', 11, 3.4], ['line', 7.2, .3]])
  .gap(0, 0, [], WATER).g(42, 20, .5, [['row', 3, 4], ['bramble', 18], ['line', 13.8, .16], ['row', 27, 6]]).g(10, 1, -.5, [['free', 8.4, .6, 16]]).shot(-10, 84, { zoom: 11, up: 3 })
  .gap(62, 8, [['flower', 13, 19, 2], ['hoop', 24, 14.5], ['light', 31, 13], ['burr', 34.5, 6.4, 1.1], ['flower', 42, 18, 3], ['hoop', 52, 10.5]]).g(22, 6, .1, [['row', 6, 7]]).g(46, 1, 0); } });

// Canopy Fork: up in the crown the branches change places. Now the low one is the short cut, and the way back up is a flower.
Long.add('fork', { cut: 380, names: 'The Gold Way Up|Thorn and Moth|The Middle Branch|Three Rings|Over the Top|The High Nest|Thin Branches|The Way Under|Crown Drafts|The Last Steps|The Parting Rings', road(w, at) { at('gate', 26); w
  .g(16, 3, 0, [['row', 3, 6]]).g(24, 11, .5, [['row', 2, 10]]).say('Over the top. The branches change places', -22).g(10, 1, -.5, [['free', 8.4, 1, 15]]).gap(19, 1, [['light', 10, 6.4]]).g(18, 4, 0, [['beacon', 7]])
  .g(12, 0, 0, [['line', 10.2, 9]]).shot(-2, 46, { zoom: 8, up: -2 }).ledge(6, 7, 22, 1, [['light', 5, 1.3], ['bell', 10, 3.4], ['row', 7, 5], ['light', 14.5, 1.3], ['flower', 19.5, 19]], { look: 'bough' }).gap(38, 0, [['moth', 12, 1.6, .4, 0], ['moth', 21.5, 2, .4, 2], ['moth', 31, 2.2, .4, 4]]).g(18, 4, .2, [['row', 6, 5]])
  .g(16, 1, 0, [['bell', 6, 3.4], ['bramble', 12.6], ['line', 9.4, .14], ['beacon', 1.5]]).g(14, 0, 0, [['line', 12.2, .14]]).gap(6, 0, [], FRAIL).g(9, 0, 0, [['line', 7.2, .14]]).gap(6, 1, [], FRAIL).g(9, 0, 0, [['light', 4.6, 3.3], ['line', 7.2, .5]]).gap(9, 0).g(18, 3, 0, [['row', 5, 5]])
  .g(12, 0, 0, [['beacon', 3], ['line', 10, .7]]).gap(10, 0, [['ring', 3.4, 4.8, [17, -5, 11, 0], 'wild']], sink(2.2)).ledge(9, -7.6, 15, 0, [['light', 6, 1.4], ['row', 8, 3]]).ledge(29, -7.4, 9, 0, [['row', 2, 3]], { frail: .7 }).ledge(43, -6.8, 18, 3, [['light', 5, 1.4], ['bramble', 11], ['light', 11, 4.3]])
  .g(48, 3, 0, [['bramble', 22.5], ['line', 19.3, .14], ['bell', 32.5, 3.4], ['row', 34.5, 3], ['bramble', 41.5], ['line', 38.3, .14]]).gap(7, .5).g(18, 3, .1, [['moth', 10, 1.2, 1], ['line', 6.3, .4]]).g(14, 1, 0, [['row', 5, 3], ['line', 12.2, .5]])
  .gap(9, -1, [], rise(14)).g(16, 0, 0, [['beacon', 5], ['line', 14.2, .3]]).gap(8, -2, [], rise(14)).g(18, 2, 0, [['bell', 9, 3.4], ['row', 11, 3]]).g(24, 11, .5, [['row', 2, 10]]).g(16, 1.5, 0, [['bramble', 9, 3.6], ['line', 5.2, .3]])
  .g(12, 0, 0, [['line', 10.2, 9]]).shot(-2, 50, { zoom: 8, up: -2 }).ledge(5, 7.4, 12, 0, [['light', 6, 1.3], ['line', 10.2, .16]], { look: 'bough', frail: .9 }).ledge(23, 8, 16, 0, [['row', 3, 4], ['flower', 12, 19]], { look: 'bough' }).gap(42, 0, [['draft', 5, 7, 22, 9], ['burr', 20, 9, 1.2], ['draft', 24, 8, 24, 9], ['light', 33, 9.6], ['burr', 35.5, 14.2, 1.1]]).g(26, 5, .2, [['beacon', 3], ['bramble', 15], ['line', 11.7, .15]])
  .g(14, 0, 0, [['line', 12.2, .14]]).gap(6.5, .5, [], FRAIL).g(9, 0, 0, [['line', 7.2, .14]]).gap(6.5, .5, [], FRAIL).g(9, 0, 0, [['line', 7.2, .5]]).gap(9, 1).g(38, 1, 0, [['bramble', 24], ['line', 20.8, .15]]).gap(8, 0).g(14, 0, 0, [['light', 7, 3.3], ['line', 12.2, .4]]).gap(8, 1).g(30, 2, 0, [['bell', 20, 3.4], ['row', 22, 3], ['beacon', 4]]).g(20, 7, .4, [['row', 4, 7]])
  .g(14, 0, 0, [['line', 12, .6]]).say('Three rings again. This time they part', -10)
  .shot(2, 86, { zoom: 11, up: 5 }).gap(66, 6, [['ring', 3, 4.8, [17, -4, 11, -3], 'fast'], ['ring', 23, 10.6, [17, -3, 11, -3], 'fast'], ['ring', 43, 15, [16, 0, 12, 0], 'fast'], ['draft', 9, 10, 22, 9], ['flower', 30, 17, 1], ['hoop', 38, 8.4], ['draft', 40, 10, 26, 10], ['moth', 47, 3, .4], ['light', 57, 7.4]]).ledge(-6, -17.1, 26, 3, [['row', 3, 12], ['light', 22, 1.4]], SWIFT)
  .g(46, 11, .3, [['light', 14, 1.4], ['row', 16, 5], ['bramble', 32], ['line', 28.2, .15]]).g(46, 0, 0); } });

// High Bough: the climb ends, and the way down the far side begins. No wind to lift you there; then Mossback comes back.
const UP = 24, STAIRS = [[12, 25], [40, 53], [66, 79]];
// She climbs in three heaves with you aboard, and holds still between them, because ground that rises eats a jump. The next gap is written from the height she ends at.
const climb = len => ({ look: 'ray', drift: 'ray', lift(px) { const a = this.x0, u = ease((px - a + 30) / 30); return (1 - u) * 26 + Math.sin((px - a) * .13) * 1.1 * u * (1 - ease((px - a - len + 16) / 12)) - STAIRS.reduce((n, [d, e]) => n + ease((px - a - d) / (e - d)), 0) * UP / STAIRS.length; } });
Long.add('bough', { cut: 479, names: 'First Updraft|Burr Branch|Thorn Bough|The Bell Knot|Flower Fork|The Tall Drafts|Down the Stream|The Breaking Bridge|Sinking Branches|Flower Bank|Under the Bough|The Long Run|She Heard You|The Wind Returns', after(C) { C.ray2 = C.pieces.find(q => q.drift === 'ray'); }, road(w, at) { w
  .g(18, 2, 0, [['row', 3, 4], ['veil', 13, 16, 4]]).say('Halfway. Now down the far side', -14).shot(0, 66, { zoom: 7, up: 1 }); at('gate', -3.5); w.gap(0, 0, [], WATER).g(54, 36, .55, [['row', 5, 6], ['light', 20, 1.5], ['bramble', 39], ['line', 34.6, .16]]).g(12, 1, -.5, [['free', 11, .5, 16]]).gap(17, 2, [['light', 9, 3.6]]).g(20, 3, 0, [['row', 5, 3], ['beacon', 13]])
  .say('Run. It will not hold', -2); bridge(w, [[14, 6], [11, 6, [['light', 5.5, 3.2]], -3], [11, 6], [11, 11]]).g(22, 2, 0, [['bell', 14, 3.4], ['row', 16, 3]])
  .g(12, 0, 0, [['beacon', 2], ['line', 10, .7]]).gap(9, 0, [['ring', 3.2, 4.8, [24, -6.8, 11, 0], 'wild']], sink(2.4)).ledge(12, -7.8, 15, 0, [['light', 7, 3.2]]).ledge(30, -7.6, 8, 0, [['row', 2, 3]], { frail: .7 }).ledge(41, -7.2, 16, 2, [['light', 5, 1.4], ['bramble', 10.5], ['light', 10.5, 4.3], ['row', 7, 5, 3.4]])
  .g(20, 0, 0, [['row', 8, 4], ['line', 18.6, .3]]).gap(7, -.4, [], sink(2.4)).g(15, 0, 0, [['light', 7, 3.3], ['line', 13.6, .4]]).gap(8, 0, [], rise(15)).g(20, 1, 0, [['bramble', 14], ['line', 10.8, .14]]).g(14, 2, 0, [['beacon', 6]])
  .g(12, 0, 0, [['line', 10.4, .15]]).shot(0, 40, { zoom: 7, up: 2 }).gap(35, -4, [['flower', 6, 15, -1], ['moth', 15.5, 2.6, .4, 1], ['flower', 26, 16, .6], ['light', 20.5, 8]], dock(24)).g(18, 2, 0, [['row', 6, 4]]).gap(8, -3, [], rise(-15)).g(18, 3, .2, [['light', 9, 3.4], ['row', 11, 3]])
  .g(14, 2, 0, [['beacon', 4], ['line', 12.2, .7]]).gap(9, 0, [['ring', 3, 4.8, [23, -6, 13, 1], 'fast']]).ledge(9, -7, 40, 16, [['row', 4, 18], ['light', 36, 1.4]], Object.assign({ end: .4 }, SWIFT))
  .g(26, 5, .2, [['bramble', 17], ['line', 13.6, .15]]).g(20, 0, 0, [['row', 5, 3], ['line', 18.2, .14]]).gap(6.5, 0, [], FRAIL).g(9, 0, 0, [['line', 7.2, .14]]).gap(6.5, 0, [], FRAIL).g(9, 0, 0, [['line', 7.2, .4]]).gap(8, 1).g(34, 1, 0, [['bramble', 24], ['line', 20.8, .15]]).gap(8, 0, [], sink(1.8)).g(14, 0, 0, [['light', 7, 3.3], ['line', 12.2, .4]]).gap(8, 1).g(20, 3, .1, [['row', 6, 6], ['beacon', 3]])
  .g(28, 14, .5, [['row', 3, 4], ['bell', 24, 3.6], ['row', 25.5, 1]]).g(10, 1, -.5, [['free', 8, 1.6, 15]]).say('She heard you', 2)
  .gap(20, 2, [], climb(92)).g(10, -1, 0).g(72, 0, 0, [['beacon', 2], ['row', 7, 8], ['bramble', 27], ['line', 23.8, .16], ['bell', 38, 3.6], ['row', 40, 3], ['bramble', 49], ['line', 45.8, .5], ['light', 54.5, 5], ['row', 60, 5]]).g(10, .5, -.45, [['free', 9, 9, 15]])
  // The wind returns for the last leap: dive for the low hoop, or miss it, then hold and be carried over the top.
  .shot(-6, 78, { zoom: 11, up: 2 }).gap(66, 8 - UP, [['hoop', 12, 28.6], ['hoop', 24, 5.7], ['light', 27, 2.5], ['draft', 33, 16, 34, 14], ['light', 41, 6.6], ['burr', 46, 5.4, 1.1], ['hoop', 55, 14.7], ['light', 59, 11.7]]).g(22, 6, .15, [['beacon', 10]]).g(46, 0, 0); } });

})(typeof window === 'undefined' ? globalThis : window);
