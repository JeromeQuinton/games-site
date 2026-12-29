// Glasswind Pass, the second halves. Rules and road only. x, y and the words are those of courses.js.
(function (root) {
const { Long, Drift } = root, { rise, sink, dock, bridge, ferry, swell, ease, WATER } = Drift, SWIFT = { belt: 9, haste: 5, look: 'swift' }, PANE = { frail: 1, look: 'pane' };
// Lantern Lines: night falls, the lines are lit, and lantern boats rock underneath them.
{ const BOAT = { look: 'boat', drift: 'swell', lift(px) { return Math.sin((px - this.x0) * .16) * .9 * ease((px - this.x0 + 2) / 8); } };
Long.add('line', { cut: 433, names: 'First Line|Two Lines|Thorns Below|Under the Hoop|Nightfall|The First Boat|Off and On|The Rising Boat|Crane Water|Three in the Dark|The Lantern Boat', look: { name: 'lantern night', sky: ['#0a0c38', '#2b2070', '#8a3f90', '#ff9a8a'], sun: [.7, .2, 40, '#fff4d8'], far: ['#6a4aa0', '#432f7c', '#271d58'], mist: '#c890d8', grass: '#8f7bff', lip: '#efe2ff', soil: '#3a2c80', deep: '#1f1852', leaf: ['#ffb84a', '#fff0b0', '#5a62d8'], bloom: '#ff6f9f', style: 'glass', glass: 1, stars: 1, late: ['#070a30', '#3a2a88', '#c0609a'], flash: '#ffe6b8' }, road(w, at) { w
  .g(24, 11, .55, [['row', 3, 10]]).say('Night is falling. Follow the lit lines', -20); at('gate', -4); w.g(10, 1, -.5, [['free', 8, 1.6, 15]]).gap(20, 3, [['light', 10, 6.4]]).g(18, 4, 0, [['beacon', 8], ['row', 10, 4]])
  // One line, then a boat.
  .g(12, 0, 0, [['line', 10, 9]]).rope(-1, -5.2, 26, 5, .45, -.55, [['row', 3, 11, -1.8]]).gap(34, 5, [], BOAT).g(38, 1, 0, [['light', 7, 1.4], ['bramble', 24], ['line', 20.8, .15]]).gap(9, 1).g(18, 4, .2, [['beacon', 6]])
  // Let go before the thorns, and catch the next one.
  .g(16, 1, 0, [['line', 13.6, 9]]).say('Off one, on to the next', -12).shot(0, 62, { zoom: 8 }).rope(-1, -5.2, 26, 6, .5, -.4, [['row', 3, 8, -1.8], ['burr', 30, .2, 1.2]]).rope(36, 5.5, 24, 5, .5, -.6, [['row', 3, 10, -1.8], ['light', 13, -1.8]]).gap(67, 14.5, [], BOAT).g(36, 1, 0, [['bramble', 24], ['line', 20.8, .15]]).g(18, 3, .1, [['beacon', 4], ['row', 6, 6]])
  // Boats that rise with you.
  .g(14, 0, 0, [['line', 12.2, .14]]).gap(7, 0, [], Object.assign(ferry(9, 30), { look: 'boat' })).g(38, 0, 0, [['row', 6, 8], ['light', 34, 3.3], ['line', 36, .5]]).gap(9, -9).g(18, 3, .1, [['beacon', 5]])
  // The quiet water: a rest, then a thorn and a bell.
  .g(16, 1, 0, [['moth', 10, 1.1, .4], ['line', 6.4, .4]]).gap(9, 1, [], BOAT).g(44, 2, 0, [['light', 6, 3.3], ['bramble', 21, 1.2, 1.3, 2], ['line', 17.8, .15], ['bell', 33, 3.4], ['row', 35, 4]])
  // Up to the high line, over the boats.
  .g(12, 0, 0, [['line', 10, .5]]).gap(9, 0, [['ring', 3, 4.8, [22, -6.5, 13, 1], 'wild']], sink(2)).ledge(9, -7.4, 24, 2, [['light', 6, 1.4], ['bramble', 13], ['light', 13, 4.3], ['light', 20, 1.4]]).g(56, 3, 0, [['bramble', 41], ['line', 37.8, .15]]).g(18, 4, .2, [['beacon', 6]])
  // Three in a row in the dark, thorns between.
  .g(12, 1, 0, [['line', 10, 9]]).shot(0, 98, { zoom: 9 }).say('Three in the dark', -10).rope(-1, -5.2, 24, 8, .7, -.4, [['row', 3, 8, -1.8], ['burr', 28, 0, 1.2]]).rope(34, 6.2, 24, 8, .7, -.4, [['row', 3, 9, -1.8], ['light', 12, -1.8], ['burr', 28, 0, 1.2]]).rope(69, 17.6, 26, 8, .7, -.7, [['row', 3, 12, -1.8]]).gap(102, 28, [], BOAT).g(60, 2, 0, [['light', 7, 1.4], ['bramble', 22], ['line', 18.8, .15], ['bell', 33, 3.4], ['bramble', 45, 1.2, 1.3, 1], ['line', 41.8, .15], ['line', 58.2, .5]]).gap(9.5, -2.5, [], BOAT).g(50, 1, 0, [['bramble', 20, 1.2, 1.3, 1], ['line', 16.8, .15], ['bramble', 36, 3.2], ['line', 32.3, .3]]).g(16, 3, .1, [['beacon', 3], ['light', 12, 3.4]])
  // The last lines, down to the lantern boat.
  .g(24, 12, .6, [['row', 2, 11]]).g(10, 1, -.55, [['free', 8, 9, 16]]).say('Let go on to the lantern boat', -6).shot(-6, 120, { zoom: 11, up: 5 })
  .rope(27, 0, 26, 8, .5, -.4, [['row', 3, 9, -1.8], ['burr', 30, .2, 1.2]]).rope(63, 13.5, 26, 6, .6, -.7, [['row', 3, 12, -1.8]]).gap(104, 27.5, [['hoop', 13, 3], ['light', 60, 9], ['hoop', 95, 13]], BOAT).g(52, 1, 0, [['row', 5, 6], ['bramble', 26], ['line', 22.8, .15], ['bell', 38, 3.4], ['row', 40, 4]]).g(20, 5, .1, [['light', 9, 1.4]]).g(46, 0, 0); } }); }
// Crosswind: the wind turns right round. It blows against you first and lets you go after, and the way home is one long climb.
Long.add('wind', { cut: 506, names: 'Into the Wind|The Lean|Burr Gap|Bell Gale|Rope in the Wind|The Turning|Up and Away|Two Thorns and a Bell|The Wind Wall|Line into Wind|The Quiet Shelf|Three Winds|The Long Climb|The Drop|The Glass Bridge Home', look: { name: 'turning wind', sky: ['#3a2a90', '#c05a90', '#ffa870', '#fff0c0'], sun: [.24, .44, 84, '#fff4d0'], far: ['#e89a98', '#b0689c', '#6c4488'], mist: '#ffe0c8', grass: '#2fd0b8', lip: '#e0fff0', soil: '#5a3a90', deep: '#352262', leaf: ['#ffd23f', '#fff2b0', '#3f7ad8'], bloom: '#ff4f7a', style: 'glass', glass: 1, late: ['#2a2070', '#e07080', '#ffd890'], flash: '#fff4e0' }, road(w, at) { w
  .g(22, 10, .5, [['row', 2, 10]]).say('The wind is turning', -14); at('gate', -4); w.g(10, 1, -.5, [['free', 8, 1.4, 15]]).gap(19, 2, [['light', 10, 6.4]]).g(18, 4, 0, [['beacon', 8], ['row', 10, 3]])
  // Against it, up, then with it, away.
  .g(12, 0, 0, [['line', 10, 9]]).say('Climb, then fly', -10).shot(0, 76, { zoom: 9, up: 6 }).gap(74, 2, [['wind', 3, 17, 30, -1, 8], ['wind', 22, 42, 34, 1, 4], ['burr', 42, 24.6, 1.3], ['light', 30, 13], ['row', 48, 5, 9]]).g(24, 5, .2, [['beacon', 9], ['row', 11, 5]])
  .g(46, 3, 0, [['bramble', 11], ['line', 7.8, .15], ['bell', 21, 3.4], ['light', 29, 1.4], ['bramble', 35, 3.4], ['line', 31.4, .3]]).g(12, 0, 0, [['beacon', 3], ['line', 10, 9]])
  // The wall of wind, with thorns in it.
  .shot(-4, 36, { zoom: 8, up: 7 }).gap(30, -16, [['wind', 3, 24, 36, -1, 9], ['burr', 14, 10.4, 1.2], ['light', 20, 20]]).g(20, 4, 0, [['row', 8, 5]]).g(28, 1, 0, [['bramble', 9, 1.2, 1.3, 1], ['line', 5.8, .15], ['bell', 19, 3.4]]).g(16, 4, .2, [['beacon', 5]])
  .g(12, 0, 0, [['line', 10, 9]])
  // Star to wind: a line into the draught.
  .rope(-1, -5.2, 24, 4, .5, -.7, [['row', 3, 11, -1.8]]).shot(20, 38, { zoom: 8, up: 7 }).gap(56, -10, [['wind', 28, 22, 34, -1, 6], ['burr', 41, 12, 1.1], ['light', 45, 19]]).ledge(4, -8, 22, 2, [['light', 6, 1.4], ['light', 16, 1.4]]).g(76, 3, 0, [['bramble', 14], ['line', 10.8, .15], ['row', 38, 5], ['bell', 53, 3.4], ['bramble', 65, 1.2, 1.3, 1], ['line', 61.8, .15]]).g(16, 4, .2, [['beacon', 5]])
  .g(14, 0, 0, [['line', 12.2, .14]]).gap(7, -1, [], PANE).g(8, 0, 0, [['line', 6.3, .14]]).gap(7, -1, [], PANE).g(8, 0, 0, [['line', 6.3, .14]]).gap(7, -1, [], PANE).g(8, 0, 0, [['line', 6.3, .5]]).gap(10.5, -2.5).g(56, 2, 0, [['light', 7, 3.3], ['bramble', 21, 1.2, 1.3, 2], ['line', 17.8, .15], ['bell', 31.5, 3.4], ['bramble', 43, 1.6], ['line', 39.8, .15]])
  // It drops, and drops again.
  .g(12, 0, 0, [['beacon', 3], ['line', 10, 9]]).shot(0, 92, { zoom: 9, up: 4 }).gap(92, 6, [['wind', 3, 30, 28, 1, 8], ['burr', 28, 6, 1.3], ['wind', 42, 14, 32, -1, 9], ['light', 48, 13], ['wind', 60, 26, 32, 1, 8], ['burr', 70, 4, 1.3], ['burr', 74, 19.2, 1.3], ['row', 76, 5, 8]]).g(24, 5, .1, [['beacon', 9], ['row', 11, 6]])
  .g(73, 2, 0, [['bramble', 14, 3.6], ['line', 10.2, .3], ['bramble', 39, 1.2, 1.3, 2], ['line', 35.8, .15], ['bell', 50, 3.4], ['bramble', 61], ['line', 57.8, .15], ['line', 71.2, .5]]).gap(9.5, -2.6).g(18, 0, 0, [['line', 16, 9]])
  // One long climb into the wind, then the drop.
  .say('One long climb. Weave through the thorns', -9).shot(0, 162, { zoom: 11, up: 7 }).gap(46, -30, [['wind', 3, 38, 60, -1, 10], ['burr', 14, 8.8, 1.2], ['light', 23, 20], ['burr', 30, 23, 1.2]]).g(18, 1, 0, [['row', 8, 4], ['beacon', 4], ['line', 16.2, .5]]).gap(9.5, -2.6).g(20, 12, .7, [['row', 2, 8]]).g(9, 1, -.5, [['free', 7.5, 9, 16]])
  .gap(72, 30, [['hoop', 14, 7], ['wind', 24, 40, 30, 1, 2], ['hoop', 34, 12], ['burr', 44, 18, 1.3], ['burr', 44, 4.5, 1.3], ['light', 50, 15], ['hoop', 60, 21]]).g(50, 5, .1, [['beacon', 8], ['row', 11, 5], ['bramble', 26, 3.6], ['line', 22.2, .3], ['bell', 41, 3.4], ['line', 48.2, .14]]).gap(7, -1.4, [], PANE).g(8, 0, 0, [['line', 6.3, .14]]).gap(7, -1.4, [], PANE).g(8, 0, 0, [['light', 4, 3.4], ['line', 6.3, .14]]).gap(7, -1.4, [], PANE).g(8, 0, 0, [['line', 6.3, .5]]).gap(10.5, -2.6).g(18, 4, .1, [['row', 7, 5]]).g(46, 0, 0); } });
// The Long Glass: the bridge goes over the edge, and so do you, along the underside. Then the whole sheet breaks.
{
const H = 13, AGAIN = { frail: 1, look: 'pane' }, DASH = { frail: .75, look: 'pane', belt: 3, haste: 4 };
// Along an underside: in through rising water, out through falling water, with the road waiting below the way out.
const over = (w, segs, zoom = 5) => { const T = segs.reduce((n, s) => n + s[0] + s[1], 0); return w.g(13, 0, 0, [['up', 10, H + 3], ['row', 2, 4]]).shot(-12, T + 2, { zoom, up: 3 }).gap(T - 11, 0, [['under', -6, H, segs], ['down', T - 9, H + 3]]); };
Long.add('glass', { cut: 569, names: 'Clear Going|One Thorn|Line over Glass|Thin Ice|The Glass Ring|Bell Line|Over the Edge|The Underside|Loose Panes|Quick Water|Thorns Overhead|Drifting Glass|The Whole Sheet|The Last Pane',
  look: { name: 'under the glass', sky: ['#2a0b3a', '#96204e', '#ff6a48', '#ffd680'], sun: [.64, .4, 90, '#fff2c0'], far: ['#c0506a', '#842c5c', '#4a1846'], mist: '#ffc49a', grass: '#35dfe6', lip: '#e8ffff', soil: '#2c4aa6', deep: '#1c2a6e', leaf: ['#8ff4f0', '#ffe08a', '#3a78d8'], bloom: '#ffd23f', style: 'glass', glass: 1, late: ['#1c0838', '#a02a60', '#ff9a58'], flash: '#eefcff' },
  road(w, at) {
  w.g(12, 1, 0, [['row', 4, 4], ['light', 9, 1.4]]).say('Where the water rises, so do you', -14); at('gate', 10);
  over(w, [[0, 38, 0, [['row', 14, 3], ['spur', 24, 1.2, 1], ['leap', 20.9, .14], ['light', 32, 1.8]]]]).g(24, 2, 0, [['row', 5, 3], ['beacon', 7], ['bramble', 18, 1.2, 1.1], ['line', 14.8, .15]]).say('Up here you fall upwards', -40);
  over(w, [[0, 23, 0, [['row', 13, 3], ['leap', 21.6, .14]]], [7, 15, 0, [['light', 7, 1.8], ['leap', 13.6, .14]]], [7, 30, 0, [['row', 6, 3], ['spur', 18, 1.3, 1.1], ['leap', 14.9, .14]]]]).g(18, 2, 0, [['row', 5, 4], ['beacon', 12]]);
  w.g(10, 0, 0, [['line', 8.4, .14]]).gap(6.5, .5, [], AGAIN).g(8, 0, 0, [['line', 6.3, .14]]).gap(6.5, 0, [], AGAIN).g(8, 0, 0, [['light', 4, 3.3], ['line', 6.3, .5]]).gap(9, 0, [], rise(12)).g(28, 1, 0, [['bramble', 20, 1.9, 1.4], ['line', 16.6, .15]]).gap(7, 0).g(16, 2, 0, [['beacon', 6], ['row', 8, 4]]);
  w.g(12, 1, 0, [['veil', 7, 14, 4]]).gap(0, 0, [], WATER).g(36, 20, .5, [['row', 4, 5], ['light', 14, 1.5], ['bramble', 25], ['line', 20.8, .16]]).g(9, 1, -.5, [['free', 7.6, .5, 15]]).gap(14, 2, [['light', 7, 4]]).g(29, 3, 0, [['beacon', 5], ['row', 7, 5], ['bramble', 22, 1.9, 1.4], ['line', 18.4, .15]]);
  over(w, [[0, 64, 0, [['row', 13, 3], ['spur', 24], ['leap', 20.9, .14], ['light', 31, 1.8], ['spur', 38], ['leap', 34.9, .14], ['spur', 52], ['leap', 48.9, .14]]]]).g(24, 2, 0, [['beacon', 6], ['row', 8, 3], ['bramble', 18], ['line', 14.8, .15]]);
  over(w, [[0, 23, 0, [['row', 13, 3], ['leap', 21.6, .14]]], [7, 16, 0, [['light', 7, 1.8], ['leap', 14.6, .3]], rise(-13)], [8, 16, 0, [['row', 5, 3], ['leap', 14.6, .4]], rise(12), 3], [9, 44, 0, [['row', 6, 3], ['spur', 19], ['leap', 15.9, .14], ['spur', 33], ['leap', 29.9, .14]]]], 6).g(25, 2, 0, [['row', 5, 4], ['beacon', 6], ['bramble', 19, 1.4, 1.2], ['line', 15.8, .15]]);
  w.g(10, 1, 0, [['line', 8, .3]]).say('All of it. Run', -4).shot(-4, 132, { zoom: 6, up: 1 });
  const go = (hole, dy = 0, h = .14, list = []) => w.gap(hole, dy, [], DASH).g(8, .6, 0, []).gap(0, 0, [], DASH).g(8, .6, 0, [['line', 6.2, h], ...list]);
  const hop = (hole, dy, h = .14, list = []) => w.gap(hole, dy, [], DASH).g(9.5, .5, 0, [['line', 7.8, h], ...list]);
  const thorn = (hole, dy, h = .14) => w.gap(hole, dy, [], DASH).g(9, .4, 0, []).gap(0, 0, [], DASH).g(9, .4, 0, [['bramble', 5, 1.6, 1.3], ['line', 1.4, .15]]).gap(0, 0, [], DASH).g(9, .4, 0, [['line', 7.2, h]]);
  go(6.5, 0, .3, [['light', 3, 1.4]]); go(6.5, 0); thorn(7, .5); hop(7, .5); thorn(7, .5); hop(7, .5, .14, [['light', 4, 3.2]]); thorn(7, .5, .5);
  w.gap(9.5, .5).g(26, 7, .4, [['beacon', 5], ['bramble', 21.5, 1.4, 1.2], ['line', 18, .15], ['row', 7, 4]]).g(14, 8, .6, [['row', 2, 7]]).g(9, 1, -.55, [['free', 7, 9, 16]]).shot(-8, 72, { zoom: 10, up: 3 })
   .gap(57, 8, [['hoop', 13, 7], ['wind', 15, 41, 26, 1, 8], ['light', 28, 6], ['burr', 36, 11.1, 1.2], ['burr', 36, -3, 1.2], ['hoop', 46, 6], ['light', 53, 4.6]]).g(18, 5, .15, [['row', 5, 7]]).g(46, 0, 0); } });
}
// Star Posts: the sky itself starts to drift. Islands rise, glide and sink between the stars, and the last stars step down like a falling one.
{
const FALL = 20, LEAP = 104;
// The last leap goes down a long way. Its depth is told star by star, so that the picture stays with the rider instead of looking at the bottom from the start.
const stepped = (C, m) => { let main = C.main; const a = m.stars, y0 = C.pieces.find(p => p.main && p.x1 === a).ys.slice(-1)[0]; Object.defineProperty(C, 'main', { enumerable: true, get: () => main, set(v) { main = v.map((y, i) => { const d = C.x0 + i * 2 - a; return d > 0 && d < LEAP ? y0 + FALL * Math.min(1, (d + 5) / LEAP) : y; }); } }); };
const DUSTY = { frail: 1.1, look: 'pane' };
Long.add('star', { cut: 566, names: 'First Post|Post to Post|Moth and Post|Crossing Winds|Burr Post|The Four Posts|Before Dawn|Rising Ground|The Slow Lift|Sinking Stars|Moth Field|Two Stars Apart|Loose Sky|The Falling Star',
  look: { name: 'drifting sky', sky: ['#0a0636', '#3a1a8c', '#c8468e', '#ffb878'], sun: [.7, .52, 60, '#fff0c8'], far: ['#8a4aa0', '#552c80', '#2c1858'], mist: '#ffb0c0', grass: '#ffc84a', lip: '#fff4c0', soil: '#46329c', deep: '#251a60', leaf: ['#7ff0e0', '#ff8ac0', '#6a5cf0'], bloom: '#7ff0e0', stars: 1, aurora: ['#ffd98a', '#ff9ad0', '#9ab8ff'], style: 'glass', glass: 1, late: ['#1a0c4c', '#a03a90', '#ffa088'], flash: '#fff2d8' },
  after: stepped, road(w, at) {
  w.g(10, 1, 0, [['row', 3, 4]]).g(24, 12, .55, [['row', 1, 4], ['bramble', 14, 1.4, 1.2], ['line', 10.2, .15]]).g(9, 1, -.5, [['free', 7.6, .5, 15]]); at('gate', 0); w.gap(15, 2, [['light', 8, 4.2]]).say('The sky has started to drift', -4).g(26, 3, 0, [['beacon', 6], ['row', 8, 4], ['bramble', 19, 1.4, 1.2], ['line', 15.8, .15]]);
  // Rising ground.
  w.g(10, 0, 0, [['line', 8, .5]]).gap(24, 0, [['post', 8, 5.2]], rise(16)).g(17, 1, 0, [['row', 6, 3], ['line', 15, .5]]).gap(24, 0, [['post', 8, 5.2], ['light', 16, 9]], rise(-16)).g(30, 2, 0, [['beacon', 8], ['row', 10, 4], ['bramble', 21], ['line', 17.6, .15]]);
  // The slow lift.
  w.gap(7, 0, [], ferry(12, 26)).g(34, 0, 0, [['row', 7, 4], ['light', 18, 1.4], ['row', 21, 4], ['line', 32, .5]]).shot(-4, 48, { zoom: 8, up: 1 }).gap(40, -10, [['post', 8, 5], ['post', 24, 6], ['light', 17, 10]], dock(24)).g(28, 3, 0, [['beacon', 7], ['row', 9, 5], ['bramble', 20], ['line', 16.8, .15]]);
  // Sinking stars.
  w.gap(6.5, 0, [], sink(2.6)).g(14, 0, 0, [['light', 7, 3.3], ['line', 12, .5]]).gap(22, 1, [['post', 8, 4]], sink(2)).g(16, 0, 0, [['row', 5, 3], ['line', 14, .5]]).gap(22, 1, [['post', 8, 4]], rise(14)).g(18, 2, 0, [['beacon', 6], ['row', 8, 4]]);
  // Moth field: a rest.
  w.gap(8, 1).g(34, 2, 0, [['moth', 20, 1.1, .4], ['line', 16, .4], ['light', 28, 1.4]]).gap(24, 1, [['flower', 6, 16, -1], ['flower', 16.5, 17, 0], ['light', 11.5, 6.6]]).g(28, 3, 0, [['beacon', 7], ['row', 9, 5], ['bramble', 20], ['line', 16.8, .15]]);
  // Two stars apart.
  w.g(12, 0, 0, [['line', 10, .5]]).shot(0, 60, { zoom: 8, up: 2 }).gap(58, 0, [['post', 8, 5], ['burr', 16, 1, 1.2], ['post', 24, 5], ['burr', 32, 1, 1.2], ['post', 40, 5], ['light', 32, 11]], dock(-24)).g(33, 2, 0, [['beacon', 9], ['bramble', 26, 1.5, 1.3], ['line', 22.8, .15], ['row', 11, 4]]);
  // Loose sky: everything moves.
  w.gap(6.5, 0, [], Object.assign({}, DUSTY)).g(9, 0, 0, [['line', 7.2, .5]]).gap(24, -1, [['post', 8, 5]], rise(16)).g(28, 1, 0, [['light', 7, 3.3], ['bramble', 18, 1.9, 1.5], ['line', 14.7, .15], ['line', 26.4, .14]]).gap(6.5, -.5, [], rise(-14)).g(28, 1, 0, [['bramble', 17.5, 1.7, 1.4], ['line', 14.3, .15], ['line', 26, .5]]).gap(24.5, 0, [['post', 8, 5]], sink(2.8)).g(30, 0, 0, [['bramble', 21, 1.9, 1.5], ['line', 17.6, .15], ['row', 5, 3], ['line', 28.4, .14]]).gap(6.5, 1.6).g(30, 4, .3, [['beacon', 6], ['bramble', 21, 1.9, 1.5], ['line', 17.6, .15]]);
  // The falling star: stay on the stars for the ring, or let go of the third and take the low road.
  w.g(12, 6, 0, [['row', 1, 5], ['line', 10.4, .14]]).gap(6.5, .5, [], Object.assign({}, DUSTY)).g(9, 0, 0, [['line', 7.2, .5]]).say('Star after star, all the way down', -8).shot(0, 52, { zoom: 11, up: 3 }).shot(52, 52, { zoom: 11, up: 1 }); at('stars'); w
   .ledge(58, 18.5, 32, 0, [['row', 3, 15], ['light', 16, 1.4]], SWIFT)
   .gap(LEAP, FALL, [['post', 8, 5], ['post', 24, 5], ['burr', 32, 2, 1.3], ['post', 40, 5], ['burr', 48, 2, 1.3], ['post', 56, 5], ['burr', 64, .5, 1.3], ['post', 72, 5], ['light', 32, 11], ['light', 64, 11], ['hoop', 86, 7], ['light', 95, 5]]).g(20, 5, .1, [['row', 6, 6]]).g(46, 0, 0); } });
}
// Isinglass: the northern lights thin out into morning, and she comes back for you. Longer than before, and this time she dives and climbs with you aboard.
{
// heaves: [from, to, how far down (or up, below nothing)], measured from her tail. She holds still between them, and nothing sharp stands where she climbs.
const HEAVES = [[10, 29, 13], [83, 102, -9], [152, 171, 14], [216, 232, -9]], FALL = 26, DEEP = HEAVES.reduce((n, h) => n + h[2], 0), heave = s => HEAVES.reduce((n, [a, b, d]) => n + d * ease((s - a) / (b - a)), 0), drop = (d, below) => (FALL + DEEP) * d / 86 - DEEP - below;
// Her neck goes first and you follow: the back ahead shows half of what is coming. Before you are near she counts as already there, so that whatever stands on her is put in its place. Once you have leapt she sinks away.
const back = len => ({ look: 'serpent', isin: len, bend(x, px) { const a = this.x0, b = a + len; if (px < a - 60) px = x; const u = Math.min(1, Math.max(0, (x - a) / 9), Math.max(0, (b - x) / 9)); return Math.sin((x - a) * .17 + (px - a) * .09) * .8 * u + (1 - ease((px - a + 36) / 34)) * 24 + heave((x + px) / 2 - a) + 30 * ease((px - b - 3) / 34); } });
const THIN = { frail: .8, look: 'pane' };
Long.add('serpent', { cut: 619, names: 'Tail End|Scales|Bell Hollow|Moth Rest|The Long Coil|Gold Eye|The Rope Back|Over Her Head|The Pale Wind|Thin Morning|Two Stars Left|The Gold Shelf|Cloud Edge|Last of the Glass|Down She Goes|Past Her Eye|Good Morning',
look: { name: 'pale morning', sky: ['#3a3fb0', '#8f7fe8', '#ffb0cc', '#fff1c4'], sun: [.68, .44, 74, '#fffbe6'], far: ['#b9a6ec', '#8d7fd0', '#6058b0'], mist: '#ffe6f0', grass: '#ffcf4a', lip: '#fff6c8', soil: '#4a4fb0', deep: '#2c2f78', leaf: ['#ff8fb0', '#ffe39a', '#4fb8d8'], bloom: '#ff4f8b', style: 'glass', glass: 1, aurora: ['#fff2a8', '#ff9fd0', '#8fe8ff'], late: ['#4a50c8', '#c8a0e8', '#ffd0a0'], flash: '#fff4e0' },
after(C) { const p = C.pieces.find(q => q.isin); C.ray2 = p; for (const o of C.items) if (o.x > p.x0 && o.x < p.x1 && o.t !== 'hoop') o.on = p; },
road(w, at) { at('gate', 34); w
  .gap(20, 6).g(18, 5, .2, [['beacon', 8], ['row', 9, 5]]).say('She has gone under. Morning is coming', -10)
  .g(11, 0, 0, [['line', 9, 9]]).rope(-1, -5.2, 26, 5, .5, -.6, [['row', 3, 11, -1.8]]).gap(36, 5, [['light', 29, 7]]).g(38, 4, 0, [['bramble', 21], ['line', 17.8, .14], ['bramble', 34], ['line', 30.8, .14]]).g(14, 2, 0, [['bramble', 9, 3.6], ['line', 5.4, .3], ['beacon', 12.5]])
  .g(12, 1, 0, [['line', 10, 9]]).gap(52, 4, [['wind', 3, 40, 26, 1, 9], ['burr', 22, 10.5, 1.3], ['burr', 34, 2.5, 1.3], ['burr', 34, 12, 1.3], ['light', 43, 6]]).g(18, 5, .2, [['beacon', 7], ['row', 9, 5]])
  .g(10, 0, 0, [['line', 8.4, .14]]).gap(7, .5, [], THIN).g(8, 0, 0, [['line', 6.2, .14]]).gap(7, 0, [], THIN).g(8, 0, 0, [['line', 6.2, .14]]).gap(7, .5, [], THIN).g(8, 0, 0, [['light', 4, 3.4], ['line', 6.2, .5]]).gap(9, 1).g(52, 3, 0, [['bramble', 21.5, 3.6], ['line', 17.7, .3], ['bramble', 35], ['line', 31.8, .14], ['beacon', 42], ['line', 50, .5]])
  .shot(0, 44, { zoom: 8, up: 2 }).gap(42, -1, [['post', 8, 4], ['burr', 16.5, 0, 1.2], ['post', 25, 4], ['light', 33, 8]]).g(18, 4, 0, [['beacon', 10]]).g(10, 0, 0, [['line', 8.4, .5]]).gap(9, 0, [['ring', 3, 4.8, [23, -6.5, 13, 1], 'fast']]).ledge(9, -7.6, 36, 3, [['row', 4, 16], ['light', 30, 1.4]], SWIFT).g(66, 5, 0, [['bramble', 17], ['line', 13.8, .14], ['bramble', 30, 3.6], ['line', 26.4, .3], ['bramble', 43], ['line', 39.8, .14], ['moth', 56, 1, .3], ['line', 52.4, .4], ['beacon', 62]])
  .g(12, 1, 0, [['line', 10, 9]]).rope(-1, -5.2, 26, 5, .4, -.3, [['row', 3, 11, -1.8]]).gap(30, 5, [['light', 28, 6]], sink(2.6)).g(14, 0, 0, [['line', 12.2, .14]]).gap(7, 1, [], sink(2.6)).g(12, 0, 0, [['line', 10.2, .14]]).gap(7, 1, [], sink(2.6)).g(12, 0, 0, [['line', 10.2, .14]]).gap(7, 1).g(48, 5, 0, [['bramble', 17], ['line', 13.8, .14], ['bramble', 32, 3.6], ['line', 28.4, .3], ['line', 46, .14]])
  .gap(7, .5, [], THIN).g(8, 0, 0, [['beacon', .5], ['line', 6.2, .14]]).gap(7, -.8, [], THIN).g(8, 0, 0, [['line', 6.2, .14]]).gap(7, -.8, [], THIN).g(8, 0, 0, [['line', 6.2, .14]]).gap(7, -.8, [], THIN).g(8, 0, 0, [['line', 6.2, .14]]).gap(7, 1, [], THIN).g(8, 0, 0, [['line', 6.2, .14]]).gap(7, 1).g(28, 8, .5, [['bramble', 16], ['line', 12.8, .14], ['row', 21, 4]]).g(10, 1, -.5, [['free', 8, 2, 15]]).say('Here she comes. Hold on tight', -6)
  .gap(20, 3, [], back(242)).g(232, 0, 0, [['beacon', 4], ['row', 9, 11], ['bramble', 39], ['line', 35.8, .14], ['bramble', 51.5, 3.6], ['line', 47.9, .3], ['bramble', 64], ['line', 60.8, .14], ['moth', 77, 1, .3], ['line', 73.4, .4], ['row', 88, 9], ['bramble', 112], ['line', 108.8, .14], ['bramble', 125, 3.6], ['line', 121.4, .3], ['light', 125, 4.6], ['bramble', 138], ['line', 134.8, .14], ['moth', 150, 1, .3], ['line', 146.4, .4], ['row', 153, 9], ['beacon', 172], ['bramble', 183.5], ['line', 180.3, .14], ['bramble', 196.5, 3.6], ['line', 192.9, .3], ['bramble', 210], ['line', 206.8, .14], ['row', 213, 10]]).g(10, .5, -.5, [['free', 8.6, 9, 16]])
  // Items over the last leap are placed by how far below her brow they are: she has moved since the road was written.
  .shot(-14, 102, { zoom: 12, up: 2 }).gap(86, FALL + DEEP, [['hoop', 11, drop(11, 0)], ['post', 25, drop(25, 1)], ['burr', 39, drop(39, 9.5), 1.6], ['light', 38, drop(38, -4)], ['post', 51, drop(51, 3)], ['burr', 62, drop(62, 11), 1.8], ['hoop', 70, drop(70, 4)]]).g(18, 4, .1, [['beacon', 9], ['light', 14, 1.4]]).g(46, 0, 0); } });
}
// Last Light Tower: Isinglass sets you down at the foot of the tower, and the way up is on the outside, in the storm. The Hush rests while you look up, then comes after you to the top.
{
const THIN = { frail: .8, look: 'pane' };
const T = d => [['bramble', d], ['line', d - 3.2, .14]], W = d => [['bramble', d, 3.6], ['line', d - 3.6, .3]], M = d => [['moth', d, 1, .3], ['line', d - 3.6, .4]];
const greatlamp = (g, o, S, t, time) => {
  const { disc, poly, halo, CREAM, INK, LIGHT } = root.Art, on = ease((S.x - o.x + 3) / 7), y = o.y; g.save(); g.lineCap = g.lineJoin = 'round';
  if (on > 0) { const a = time * .5; for (const k of [0, Math.PI]) { g.save(); g.translate(o.x, y - 8.6); g.rotate(a + k); const q = g.createLinearGradient(0, 0, 34, 0); q.addColorStop(0, '#fff2b8cc'); q.addColorStop(1, '#fff2b800'); g.globalAlpha = on * .8; poly(g, [[0, -.6], [34, -5.5], [34, 5.5], [0, .6]], q); g.restore(); } halo(g, o.x, y - 8.6, 6 + 12 * on, LIGHT, on); }
  for (const [w, c] of [[.5, INK], [0, '#5a3f8a']]) poly(g, [[o.x - 2.6 - w, y + .3], [o.x - 1.7 - w, y - 5.6 - w], [o.x + 1.7 + w, y - 5.6 - w], [o.x + 2.6 + w, y + .3]], c); poly(g, [[o.x - 2.6, y + .3], [o.x - 1.7, y - 5.6], [o.x - .5, y - 5.6], [o.x - .9, y + .3]], '#7d5fb8');
  g.fillStyle = INK; g.beginPath(); g.roundRect(o.x - .8, y - 2.6, 1.6, 2.9, .8); g.fill(); g.fillStyle = CREAM; g.fillRect(o.x - 3, y - 6.2, 6, .7);
  g.fillStyle = INK; g.beginPath(); g.roundRect(o.x - 2.3, y - 11.2, 4.6, 5, .5); g.fill(); g.fillStyle = on > .5 ? '#fff6d0' : '#2f4a74'; g.beginPath(); g.roundRect(o.x - 1.95, y - 10.9, 3.9, 4.5, .3); g.fill(); disc(g, o.x, y - 8.6, 1.15, on > .1 ? LIGHT : '#7f86a8'); disc(g, o.x, y - 8.6, .6, on > .1 ? CREAM : '#a8aec8'); g.strokeStyle = INK; g.lineWidth = .16; g.beginPath(); for (const d of [-1, 1]) { g.moveTo(o.x + d, y - 11); g.lineTo(o.x + d, y - 6.4); } g.stroke();
  poly(g, [[o.x - 3.2, y - 10.9], [o.x, y - 14.4], [o.x + 3.2, y - 10.9]], INK); poly(g, [[o.x - 2.5, y - 11.2], [o.x, y - 13.8], [o.x + 2.5, y - 11.2]], '#ff5d6e'); disc(g, o.x, y - 14.6, .45, on > .1 ? LIGHT : CREAM); g.restore();
};
Long.add('tower', { cut: 707, hush: { to: 1810, lull: [700, 800] }, names: 'Tower Road|Thorn and Line|Two Posts|The Quiet Yard|Burr Wall|Ring Landing|Windy Ledge|Everything at Once|Empty Stair|The Last Bell|The Outer Stair|Into the Storm|Thorn Landing|The First Bridge|Broken Windows|The Quick Ledge|The Long Lean|The Storm Stair|Halfway Step|The High Bridge|The Last Windows|The Lamp Stair|Lamp Room',
look: { name: 'storm', sky: ['#0b1838', '#1f3f6e', '#4f86a8', '#cfe6d8'], sun: [.3, .3, 40, '#eafcff'], far: ['#4a6f98', '#31507c', '#1d3358'], mist: '#b8dce0', grass: '#ff6f5a', lip: '#ffd8b8', soil: '#33407c', deep: '#1a2150', leaf: ['#5fe0e8', '#e0ffff', '#3a6fc0'], bloom: '#ffd23f', style: 'glass', glass: 1, late: ['#141c4a', '#5a5a9a', '#ffb070'], flash: '#eafcff' },
// The lamp at the top. It wakes as you reach it.
after(C) { C.draws = { greatlamp } },
road(w, at) {
  // One stair: each step comes up out of the cloud as you reach the one before it.
  const stair = (n, len, up, o, last = .14, lamp = -1) => { for (let i = 0; i < n; i++) w.gap(6.5, -up, [], o(i)).g(len, 0, 0, [['line', len - 1.8, i < n - 1 ? .14 : last], ...(i === lamp ? [['beacon', 1.5]] : [])]); return w; };
  at('gate', 36); w
  .gap(16, 4).g(22, 4, 0, [['beacon', 6], ['row', 10, 6]]).say('The tower. The stairs are on the outside', -12).g(16, 0, 0, [['row', 4, 5], ['line', 14.2, .14]])
  stair(3, 13, 1.8, () => rise(15), .5); w.gap(9, 1).g(37, 2, 0, [['beacon', 3], ...T(22.5), ['line', 35.2, 9]])
  .gap(30, -9, [['wind', 4, 22, 30, -1, 9], ['burr', 15, 3, 1.2], ['light', 18, 7]]).g(34, 4, 0, [['beacon', 6], ...T(22), ['line', 32.2, .5]]).gap(9, -1).g(38, 2, 0, [...W(23), ['beacon', 30]]).say('Run. It will not hold', -8);
  bridge(w, [[12, 6], [11, 6, [['light', 5.5, 3.2]], -3], [11, 6, [], -3], [11, 9]]).g(50, 2, 0, [['beacon', 3], ...T(21), ...W(35), ['line', 48.2, .14]])
  .gap(7, -1, [], PANE).g(8, 0, 0, [['line', 6.2, .14]]).gap(7, .5, [], PANE).g(8, 0, 0, [['light', 4, 3.4], ['line', 6.2, .14]]).gap(7, -1, [], PANE).g(8, 0, 0, [['line', 6.2, .5]]).gap(9, 1)
  .g(42, 3, 0, [['beacon', 3], ...T(23), ['line', 40, .5]]).gap(9, 0, [['ring', 3, 4.8, [23, -6.5, 13, 1], 'fast']]).ledge(9, -7.6, 40, 3, [['row', 4, 18], ['light', 34, 1.4]], SWIFT).g(68, 5, 0, [...T(18), ...W(31), ...M(46), ['beacon', 53], ['line', 66, 9]])
  .shot(0, 54, { zoom: 8, up: 2 }).gap(52, -13, [['wind', 4, 18, 30, -1, 9], ['burr', 14, 2, 1.2], ['wind', 30, 17, 34, -1, 10], ['burr', 38, 4, 1.2], ['light', 27, 9]]).g(51, 5, 0, [['beacon', 6], ...T(23), ...T(37), ['line', 49.2, .14]]);
  stair(3, 11, 1.8, i => i % 2 ? rise(15) : PANE, .5, 1); w.gap(9, 1).g(52, 2, 0, [...T(23), ...W(37), ['beacon', 44]]);
  bridge(w, [[12, 6], [10, 6, [], -3], [10, 6, [['light', 5, 3.2]], -3], [11, 6], [11, 9]]).g(61, 2, 0, [['beacon', 3], ...T(21), ...W(34), ...T(47), ['line', 59.2, .14]]);
  stair(3, 8, 1.8, () => THIN, .5); w.gap(9, 1).g(58, 3, 0, [...T(24), ...W(38), ['beacon', 45], ['light', 38, 4.6], ['line', 56, 9]]).say('One more climb. The lamp is up there', -14)
  .shot(0, 60, { zoom: 10, up: 3 }).gap(56, -20, [['wind', 4, 18, 32, -1, 9], ['burr', 15, 4, 1.2], ['wind', 28, 24, 40, -1, 6], ['burr', 36, 6, 1.3], ['hoop', 44, 9], ['light', 24, 10]]).g(20, 2, 0, [['beacon', 9]]).g(48, 0, 0, [['greatlamp', 4, .01]]); } });
}
})(typeof window === 'undefined' ? globalThis : window);
