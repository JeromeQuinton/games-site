// All music and sound, made from plain waves. Every tune is original.
// Seven songs a region: six courses, then its village. Each song has two eight-bar halves, A and B, played A B A B, in layers that join as flow builds.
// The music listens to the run: gliding lifts the drums away, the Hush muffles everything, and most effects are tuned to the chord and timed to the beat.
(function (root) {
const own = (o, q) => Object.prototype.hasOwnProperty.call(o, q);
const hz = m => 440 * 2 ** ((m - 69) / 12), lim = (v, a, b) => v < a ? a : v > b ? b : v;
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], DOR = [0, 2, 3, 5, 7, 9, 10], MIX = [0, 2, 4, 5, 7, 9, 10], LYD = [0, 2, 4, 6, 7, 9, 11], HAR = [0, 2, 3, 5, 7, 8, 11];

// --- Songs ---
// Leads are scale steps, one character per half beat: 0-9 then a-e for 10-14; "." rests. Chords (ch) are scale steps, one per bar.
// up: semitones added to the lead. bar: sixteenths in a bar (16, or 12 for a waltz). swing: how late the off beats fall, in sixteenths.
const SONGS = [
  // Sunleaf. The A halves are settled: do not change them.
  { bpm: 118, key: 62, sc: MAJ, ch: [0, 4, 5, 3, 0, 4, 3, 4], arp: [0, 2, 4, 7, 4, 2, 4, 9], lead: '4..2..4.7..6..4.5..4..2.3...4...4..2..4.7..9..8.7..5..4.6.......', kit: 0,
    chB: [5, 3, 0, 4, 5, 3, 1, 4], leadB: '7.9.7.5.7.5.3...4.7.9.7.8.6.4...9.7.9.a.a.7.5...8.a.8.5.6.8.b...' },
  { bpm: 126, key: 67, sc: MAJ, ch: [0, 3, 0, 4, 5, 3, 1, 4], arp: [0, 4, 7, 4, 2, 4, 9, 4], lead: '7.7.4...5.5.3...7.7.9...8...6...9.9.7...5.5.7...3.4.5.8.6.......', kit: 1,
    chB: [5, 3, 0, 4, 5, 3, 4, 4], leadB: '9.7.9...a.9.7.5.7.4.7.9.b.8.6...9.7.9...a.c.a.7.8.b.8.6.b...8...' },
  { bpm: 112, key: 57, sc: DOR, ch: [0, 0, 3, 0, 6, 3, 0, 4], arp: [0, 2, 4, 6, 7, 6, 4, 2], lead: '0..2..4...6.4...3..5..7...5.3...6..8..6...5.3...4.3.2.0.4.......', kit: 2,
    chB: [3, 0, 6, 0, 3, 0, 6, 4], leadB: '7.a.7.5.4...2...6.8.a.8.7...4...a.c.a.7.9...7...8.a.8.6.4.6.8...' },
  { bpm: 104, key: 61, sc: MIN, ch: [0, 5, 2, 6, 0, 5, 3, 4], arp: [0, 4, 7, 9, 11, 9, 7, 4], lead: '7...4..2......4.5...7..9....8...7...9..b......9.8...7..5....4...', kit: 3,
    chB: [3, 6, 2, 5, 3, 4, 0, 4], leadB: 'a...7.5.8...6...9...6.4.7...5...7.a.c...b...8...9.7.4...6...8...' },
  { bpm: 132, key: 64, sc: MIX, ch: [0, 6, 3, 0, 0, 6, 3, 4], arp: [0, 7, 4, 7, 2, 7, 4, 9], lead: '4.5.7...9.7.5...3.5.7...4.......4.5.7...9.a.9...7.5.3...8...6...', kit: 1,
    chB: [3, 0, 6, 0, 3, 0, 6, 4], leadB: 'a.9.7.5.7.4.7.9.8.6.8.a.9...7...a.c.a.9.b.9.7...a.8.6.8.b...8...' },
  { bpm: 140, key: 60, sc: MIN, ch: [0, 0, 5, 6, 0, 0, 3, 4], arp: [0, 0, 7, 0, 4, 0, 8, 7], lead: '7..7..6.7...4...5..5..7.8...6...7..7..9.b...9...a.9.7.5.8.......', kit: 4,
    chB: [5, 6, 0, 0, 5, 6, 3, 4], leadB: '7.7.9.7.8.8.a.8.9.b.9.7.4.7.9.b.c.a.9.7.d.b.a.8.a.7.5.7.8.b.d.b.' },
  { bpm: 84, key: 62, sc: MAJ, ch: [0, 5, 3, 4, 0, 2, 3, 4], arp: [0, 4, 7, 9, 7, 4, 2, 4], lead: '4...7...9..7..4.5...3...4.......4...6...9..8..7.5...3...4.......', kit: 5,
    chB: [3, 4, 0, 5, 3, 4, 0, 0], leadB: '5...7...8...6...9..7..4.7...5...a...9.7.8...6.8.7...........4...' },

  // Glasswind: bells and glass.
  // Lantern Lines: rosy dawn, a gentle swing.
  { bpm: 116, key: 65, sc: LYD, voice: 'glass', swing: .34, ch: [0, 1, 0, 4, 5, 1, 0, 4], arp: [0, 4, 7, 9, 7, 4, 2, 4], lead: '4.7.b.9.8...a.8.7.9.b.e.b...8...9.c.9.7.a...8.5.7.4.7.9.8.......', kit: 6,
    chB: [5, 4, 1, 0, 5, 4, 1, 4], leadB: 'c...9.7.b...8.6.a.8.a.c.b...9...c.e.c.9.b.d.b.8.a...c...b.d.....' },
  // Crosswind: high blue, wide open.
  { bpm: 126, key: 69, sc: MAJ, voice: 'glass', ch: [0, 2, 3, 4, 0, 2, 1, 4], arp: [0, 7, 4, 9, 7, 4, 2, 7], lead: '7..4..7.9..6..4.a..7..5.8...6...7..9..b.d..b..9.a..8..5.6...8...', kit: 7,
    chB: [5, 3, 0, 4, 5, 3, 4, 4], leadB: 'c.9.7...a.7.5...b.9.7.9.8.6.4...9.c.e...c.a.7...b.8.6.8.b.......' },
  // The Long Glass: brittle and urgent.
  { bpm: 134, key: 64, sc: MIN, voice: 'glass', ch: [0, 5, 2, 6, 0, 5, 3, 6], arp: [0, 7, 9, 7, 4, 7, 11, 7], lead: '7..9..b.9..a..9.9..b..d.d..b..8.e..d..b.c..9..7.a..9..7.8.......', kit: 8,
    chB: [3, 6, 2, 5, 3, 4, 5, 6], leadB: 'a.a.9.7.8.8.a.d.b.b.9.6.9...7...a.c.e.c.b.d.b.8.c.9.c.e.d...a...' },
  // Star Posts: a waltz, for turning round a star.
  { bpm: 142, key: 65, sc: MAJ, voice: 'glass', bar: 12, ch: [0, 5, 3, 4, 0, 2, 3, 4], arp: [0, 4, 7, 9, 7, 4], lead: '7.9.b.c.b.9.a.7.5.6.8...7.9.b.d.b.9.a.c.a.8.....', kit: 9,
    chB: [5, 4, 3, 0, 5, 4, 3, 4], leadB: 'c...9.b...8.a.9.7.9..7..c.e.c.d.b.8.a.c.e.d.....' },
  // Isinglass: northern lights, half time.
  { bpm: 98, key: 59, sc: MIN, voice: 'glass', ch: [0, 2, 5, 6, 0, 2, 3, 4], arp: [0, 4, 7, 11, 9, 7, 4, 2], lead: '4...9.7.6...4...7...9...8.a.8.6.7...b...d..b..9.a...7.9.8.......', up: 12, kit: 10,
    chB: [5, 6, 0, 0, 5, 6, 3, 4], leadB: 'c...9...d...a.8.b.9.7.4.7.......9..c..e.d..a..8.7.a.c...b...8...' },
  // Last Light Tower: the chase.
  { bpm: 146, key: 57, sc: MIN, voice: 'glass', ch: [0, 0, 5, 6, 0, 2, 3, 4], arp: [0, 7, 4, 7, 9, 7, 4, 7], lead: '7.7.b.7.9.7.4.7.c.9.7.9.d.a.8.a.e.b.9.b.d.b.9.6.a.7.a.c.b...8...', up: 12, kit: 11,
    chB: [5, 6, 0, 2, 5, 6, 4, 4], leadB: 'c.c.9.c.d.d.a.d.e.b.9.7.b.9.6.9.7.9.c.e.8.a.d.a.b.8.6.8.b.b.d.d.' },
  // Highglass: an old observatory waking up.
  { bpm: 88, key: 65, sc: LYD, voice: 'glass', ch: [0, 1, 5, 4, 0, 1, 4, 0], arp: [0, 4, 7, 11, 9, 7, 4, 7], lead: '4...7...8...5...9..7..5.6...4...b...9...a..8..5.6...8...7.......', kit: 5,
    chB: [5, 1, 0, 4, 5, 1, 4, 0], leadB: 'c...9...a...8...9..b..7.8.......c..9..7.8...a...b..8..6.7.......' },

  // Thunderworks: brass, engines and sparks.
  { bpm: 128, key: 61, sc: MIN, voice: 'thunder', ch: [0, 0, 5, 6, 0, 0, 3, 4], arp: [0, 7, 0, 4, 0, 7, 2, 4], lead: '7.7.4.7.9...7...7.5.7.9.8...6...7.7.b.9.7...4...5.7.a.7.8.......', up: 12, kit: 12,
    chB: [5, 6, 0, 0, 5, 6, 4, 4], leadB: '9.9.7.9.a.a.8.a.b...9.7.4...7...c.9.7.9.d.a.8.a.b.8.6.8.b.......' },
  { bpm: 116, key: 61, sc: DOR, voice: 'thunder', swing: .3, ch: [0, 0, 3, 0, 6, 3, 0, 4], arp: [0, 4, 0, 7, 0, 6, 4, 2], lead: '4..4..7.4..2..0.5..5..7.4.......6..8..a.a..7..5.7..4..2.4.6.8...', up: 12, kit: 13,
    chB: [3, 0, 3, 6, 3, 0, 6, 4], leadB: 'a.7.5.7.9...7...a.7.5.7.8...6...c.a.7.a.b.9.7...8.6.8.a.b...8...' },
  { bpm: 138, key: 65, sc: MIN, voice: 'thunder', ch: [0, 5, 3, 4, 0, 5, 6, 4], arp: [0, 4, 7, 4, 9, 4, 7, 4], lead: '7.b.9.7.c.9.7.9.a.7.5.7.8.b.8.6.7.9.b.e.c.e.c.9.d.a.8.a.b...8...', kit: 14,
    chB: [3, 3, 0, 0, 5, 6, 0, 4], leadB: 'a.a.c.a.7.a.c.e.b.9.b.9.7.4.7.9.c.9.c.e.d.a.d.a.b.e.b.9.b.8.d.b.' },
  { bpm: 104, key: 58, sc: MIN, voice: 'thunder', ch: [0, 0, 5, 5, 3, 3, 4, 4], arp: [0, 7, 4, 7, 2, 7, 4, 9], lead: '7...4...2..4..7.9...7...5.7.9...a...7...5..7..a.b...8...6.8.b...', up: 12, kit: 15,
    chB: [5, 6, 0, 2, 5, 6, 4, 4], leadB: 'c...9.7.d...a.8.b..9..7.d...b...c..9..7.a..8..6.b...d...b.......' },
  { bpm: 150, key: 67, sc: MIX, voice: 'thunder', ch: [0, 6, 3, 0, 0, 6, 3, 4], arp: [0, 4, 7, 4, 0, 4, 9, 4], lead: '7.7.9.b.a.8.6.8.7.a.c.a.b...9...e.b.9.b.d.a.8.a.c.a.7.a.b.8.....', kit: 16,
    chB: [3, 0, 3, 0, 6, 6, 4, 4], leadB: 'c.c.a.c.b...9...c.c.a.7.9...7...a.d.a.8.a.8.6.8.b.8.b.d.b.......' },
  { bpm: 152, key: 62, sc: HAR, voice: 'thunder', ch: [0, 5, 3, 4, 0, 5, 3, 4], arp: [0, 7, 4, 7, 9, 7, 4, 7], lead: '7.7.b.7.9.7.5.7.a.7.5.7.8.6.4.6.e.b.9.b.c.9.7.9.a.c.e.c.d...b...', up: 0, kit: 17,
    chB: [5, 3, 0, 4, 5, 3, 4, 4], leadB: 'c.9.c.e.c.a.7.a.b.9.7.9.b.8.6.8.e.c.9.c.e.c.a.c.d.b.8.b.d.d.d.d.' },
  { bpm: 92, key: 60, sc: DOR, voice: 'thunder', ch: [0, 3, 0, 6, 0, 3, 4, 0], arp: [0, 4, 7, 4, 9, 7, 4, 2], lead: '4..2..4.5...3...7..4..2.3...1...4..7..9.a..7..5.8...6...7.......', up: 12, kit: 5,
    chB: [3, 0, 6, 4, 3, 0, 4, 0], leadB: 'a...7...9..7..4.8...6...4...6...c..a..7.9...b...8..6..4.7.......' },

  // Silent Reach: a hollow flute and small bells, very quiet at first.
  { bpm: 112, key: 62, sc: DOR, voice: 'still', ch: [0, 3, 0, 4, 0, 6, 3, 4], arp: [0, 4, 7, 9, 7, 4, 2, 4], lead: '4...7.6.5...3...4.6.7.9.8...6...9...7.6.8...6.4.5.7.a.9.8.......', kit: 21,
    chB: [3, 0, 6, 4, 3, 6, 0, 4], leadB: 'a...c.a.9...7...8.a.8.6.b...8...a.c.a.9.8.6.8.a.9.7.4.7.8.6.8...' },
  // Chime Bridge: every bar a peal.
  { bpm: 124, key: 64, sc: MAJ, voice: 'still', ch: [0, 4, 5, 3, 0, 4, 3, 4], arp: [0, 4, 7, 11, 9, 7, 4, 7], lead: '7.9.b.9.8...b...9.c.9.7.a...7...7.9.b.e.d...b.8.a.c.a.7.8.......', kit: 22,
    chB: [5, 3, 0, 4, 5, 3, 1, 4], leadB: 'c.e.c.9.a...c...b.9.7.9.b...8...c.9.c.e.c.a.7.a.a.8.5.8.b.d.b...' },
  // Firefly Drift: a slow waltz, for floating.
  { bpm: 108, key: 65, sc: LYD, voice: 'still', bar: 12, ch: [0, 4, 1, 0, 5, 4, 1, 4], arp: [0, 4, 7, 9, 7, 4], lead: '4.7.9.8...6.a.8.5.7.....9.c.9.b...8.a.c.a.8.....', kit: 18,
    chB: [5, 1, 0, 4, 5, 1, 4, 0], leadB: 'c...9.a.8.a.b...9.8.6.8.c.e.c.a...8.b.d.b.9.....' },
  // The Pale Orchard: three trees humming.
  { bpm: 120, key: 57, sc: MIN, voice: 'still', ch: [0, 5, 2, 6, 3, 0, 5, 4], arp: [0, 7, 4, 9, 7, 4, 2, 7], lead: 'b...9.7.c...9...b.d.b.9.8...a...c.a.7.a.b...7...9.7.5.7.8.......', kit: 23,
    chB: [5, 6, 0, 2, 5, 6, 3, 4], leadB: 'c.c.e.c.d...a...b.9.7.9.b.d.9...e.c.9.c.d.a.8.a.c.a.c.e.d...b...' },
  // The Deep Quiet: something heard you.
  { bpm: 144, key: 59, sc: MIN, voice: 'still', ch: [0, 0, 5, 6, 0, 0, 3, 4], arp: [0, 7, 0, 4, 7, 0, 9, 7], lead: '7.7.9.7.b.9.7.4.9.9.c.9.8.a.8.6.7.9.b.9.e.b.9.7.a.c.a.7.8.b.8...', kit: 24,
    chB: [5, 6, 0, 0, 5, 6, 4, 4], leadB: 'c.9.c.e.d.a.d.8.b.9.b.e.b.9.7.9.c.c.e.c.d.d.a.8.b.8.b.d.b.d.b...' },
  // Hollow: he stands up.
  { bpm: 132, key: 57, sc: MIX, voice: 'still', ch: [0, 6, 3, 0, 0, 6, 3, 4], arp: [0, 4, 7, 11, 7, 4, 9, 7], lead: '4.7...9.8...a.8.a...c.a.b...9...7.9.b.c.d...a...c.a.7.a.b...8...', kit: 25,
    chB: [3, 0, 6, 0, 3, 0, 6, 4], leadB: 'a.c.e.c.b...e...d.c.a.8.9...b...c.a.c.e.e.b.9.7.a.8.a.d.b.d.b...' },
  // Candlemere: a town finding its voice.
  { bpm: 80, key: 60, sc: MAJ, voice: 'still', ch: [0, 2, 3, 0, 5, 3, 4, 0], arp: [0, 4, 7, 9, 7, 4, 2, 4], lead: '4...7.5.6...4...5..7..a.9...7...9..7..5.a...7.5.6..8..4.7.......', kit: 5,
    chB: [3, 4, 2, 5, 3, 1, 4, 0], leadB: 'c...a.7.b...8...9..b..6.7...9...a..c..a.8...5...6.8.b.8.7.......' }
];
// Journeys: one piece of music over three or four roads, in three parts, A B C. order says which parts each road plays, so the tune is only whole on the last one.
// The Backwards Clock's part B is its part A played from the end to the beginning. The First Letter is Maren's own tune.
Object.assign(SONGS, {
  'trip-dough': { trip: 1, bpm: 116, key: 60, sc: MAJ, swing: .2, kit: 1, arp: [0, 4, 7, 4, 9, 7, 4, 2], order: [[0, 0, 1], [0, 1, 2], [1, 0, 2, 2]], ans: 0, mate: 0,
    ch: [0, 3, 0, 4, 0, 3, 4, 0], lead: '2.4.7.4.5.7.5...4.7.9.7.8.6.4...4.7.9.b.a.9.7...8.9.8.6.7.......', chB: [5, 3, 0, 4, 5, 3, 4, 0], leadB: '9.9.b.9.a.7.5...4.7.b.9.8...6...9.b.c.b.a.9.7.5.6.8.b.8.7.......',
    chC: [0, 4, 5, 3, 0, 4, 3, 0], leadC: 'b.9.7.9.b.8.6.8.c.b.9.7.a.c.a...b.9.b.d.d.b.8.b.c.a.9.8.7.......' },
  'trip-kite': { trip: 1, bpm: 126, key: 60, sc: DOR, voice: 'glass', kit: 7, arp: [0, 7, 4, 9, 7, 4, 2, 7], order: [[0, 0, 1], [0, 1, 2], [1, 0, 2, 2]], ans: 3, mate: 1,
    ch: [0, 6, 3, 0, 0, 6, 4, 0], lead: '4.4.b.9.a.8.6...7.5.3.5.4...7...4.4.b.c.d.a.8...8.6.8.b.9...7...', chB: [3, 3, 0, 0, 6, 4, 3, 4], leadB: 'a.c.a.7.c...a...b.9.7.9.7...4...d.a.8.a.b.8.6.8.a.9.a.c.b...8...',
    chC: [0, 6, 3, 4, 0, 6, 4, 0], leadC: 'b.b.9.b.d...a...c.a.7.a.b.8.6...9.b.9.7.a.d.c.a.b.d.b.8.7...b...' },
  'trip-clock': { trip: 1, bpm: 120, key: 58, sc: MIN, voice: 'thunder', kit: 13, arp: [0, 7, 0, 7, 4, 7, 0, 7], order: [[0, 0, 1], [0, 1, 2], [1, 0, 2, 2]], ans: 4, mate: 4,
    ch: [0, 0, 5, 6, 0, 3, 4, 0], lead: '7.8.9.b.9.8.7.4.5.7.8.9.8.7.8.a.b.9.8.7.a.9.8.7.8.9.8.6.7...4.7.', chB: [0, 4, 3, 0, 6, 5, 0, 0], leadB: '7.4...7.6.8.9.8.7.8.9.a.7.8.9.b.a.8.7.8.9.8.7.5.4.7.8.9.b.9.8.7.',
    chC: [5, 6, 0, 0, 5, 6, 4, 0], leadC: 'c.b.9.7.d.b.a.8.b.9.7.9.b...7...c.9.c.d.d.a.8.a.b.a.8.6.7.......' },
  'trip-jar': { trip: 1, bpm: 108, key: 60, sc: MAJ, voice: 'still', bar: 12, kit: 18, arp: [0, 4, 7, 9, 7, 4], order: [[0, 0, 1], [0, 1, 2], [1, 0, 2, 2]], ans: 5, mate: 3,
    ch: [0, 0, 3, 0, 5, 3, 4, 4], lead: '4..2..4..7..5..7.54.....9..7.55..3..4.6.8.6.....', chB: [3, 0, 3, 0, 5, 1, 4, 0], leadB: '7..a..9..7..5.7.a.9.....c..b.9a..8..8.9.6.7.....',
    chC: [0, 4, 5, 0, 3, 0, 4, 0], leadC: 'b..9..b..8..c.b.9.b.....a.c.a.9..b..b.8.6.7.....' },
  'trip-letter': { trip: 1, bpm: 104, key: 62, sc: MAJ, voice: 'still', kit: 21, arp: [0, 4, 7, 9, 7, 4, 2, 4], order: [[0], [0, 1], [1, 0, 2], [2, 0, 1, 2]], ans: 2, mate: 2,
    ch: [0, 5, 0, 4, 5, 2, 4, 0], lead: '4..57.4.2.......4..57.9.8.......9..87.5.4.......4..24.8.7.......', chB: [3, 0, 3, 4, 5, 3, 4, 0], leadB: 'a..97.5.4...7...a..bc.a.b...8...c..b9.7.a...c...b..98.6.7.......',
    chC: [0, 5, 3, 4, 0, 5, 4, 0], leadC: 'b..cb.9.9...c...a..9a.c.b.......b..cb.9.c...9...b..9b.8.7.......' },
  // A giant behind you, one for each region. band: its own drums and bass, as in SECOND below; the first beat of each bar is a footfall.
  'giant-0': { giant: 1, bpm: 122, key: 60, sc: MIX, kit: 1, arp: [0, 4, 7, 4, 0, 4, 9, 7], ans: 1, mate: 0, ch: [0, 0, 6, 3, 0, 0, 6, 0], lead: '7.7.9.7.b...7...a.8.a.8.a.9.7.5.7.7.9.7.b.b.9.7.8.6.8.a.7.......', chB: [3, 0, 3, 6, 3, 0, 6, 0], leadB: 'a.a.c.a.b...9...c.a.7.a.a.8.6...a.a.c.a.b.9.7.9.d.a.8.6.7.......',
    band: { k: '9...6...9...6...', c: '....7.......7...', w: '..5...5...5.5.5.', h: '4.4.4.4.4.4.4.4.', b: '0..0..2.0..0..4.', arp: [0, .08] } },
  'giant-1': { giant: 1, bpm: 138, key: 57, up: 12, sc: MIN, voice: 'glass', kit: 7, arp: [0, 7, 4, 7, 9, 7, 4, 7], ans: 0, mate: 1, ch: [0, 0, 5, 5, 3, 3, 4, 4], lead: '78987.4.7.9.b...98789.c.c...9...a9a.c.a.7...a...b.a.8.6.8...b...', chB: [5, 6, 0, 0, 5, 6, 4, 0], leadB: 'c.bc.9.7d.cd.a.8b.9.7.9.b.......c.9.c.e.d.b.a.8.b.8.6.8.7...4...',
    band: { k: '9..9..9.9..9..9.', s: '....8.......8...', h: '6565656565656565', b: '0.000.2.0.004.2.', arp: [3, .07] } },
  'giant-2': { giant: 1, bpm: 126, key: 58, up: 12, sc: MIN, voice: 'thunder', kit: 13, arp: [0, 7, 0, 4, 0, 7, 2, 4], ans: 6, mate: 5, ch: [0, 0, 0, 6, 5, 5, 4, 4], lead: '7...7.7.9.7.4...7...7.9.a...8...c...c.b.9.7.5...b...b.a.8.6.4...', chB: [3, 3, 0, 0, 5, 6, 4, 0], leadB: 'a.7.a.c.a.......b.9.7.9.7.......9.9.c.9.a.a.d.a.b.8.b.d.7.......',
    band: { k: '9...9...9...9.9.', s: '....9.......9...', x: '..5...5...5...55', b: '0.0.0.0.0.0.2.4.', arp: [5, .07] } },
  'giant-3': { giant: 1, bpm: 112, key: 57, up: 12, sc: MIN, voice: 'still', kit: 21, arp: [0, 4, 7, 11, 9, 7, 4, 2], ans: 2, mate: 2, ch: [0, 6, 5, 6, 0, 6, 3, 4], lead: '7.....9.a...8...9.....b.a...6...7...b...d...a...c.a.9.7.b.......', chB: [5, 6, 0, 0, 3, 3, 4, 0], leadB: 'c...b.9.a...8.6.7...9.b.9.......a...c...a.9.7.5.8...b...7.......',
    band: { k: '9.....9.........', s: '........9.......', h: '..4...4...4...44', b: '0.....0.....4...', arp: [2, .09] } }
});
let road = 0, base = 0; // which road of a journey, and how far its key has climbed
// The part of the song playing in bar b: its chords and its tune.
const part = (g, b) => { const p = b >> 3; if (g.order) { const o = g.order[Math.min(road, g.order.length - 1)], q = o[p % o.length]; return q === 2 ? [g.chC, g.leadC] : q ? [g.chB, g.leadB] : [g.ch, g.lead]; } return p % 2 ? [g.chB || g.ch, g.leadB || g.lead] : [g.ch, g.lead]; };
const borrowed = {}, get = i => reel && reel.on && reel.id === i ? reel.g : SONGS[i] || borrowed[i] || (borrowed[i] = Object.assign({}, SONGS[i % 7], { key: SONGS[i % 7].key + (i / 7 | 0) % 3 * 2 - 1, voice: 'glass' }));
let dark = 0; // night runs sound three semitones lower
let moon = false; // a night run, with its own quiet arrangement of the same tune
let lifted = 0; // a played song can climb to a new key part way through
const deg = (s, d) => (s.take ? s.key : s.key - dark + lifted) + s.sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7), top = s => s.up != null ? s.up : s.key > 63 ? 0 : 12, at = c => c === '.' || !c ? -1 : parseInt(c, 36);

// Drum patterns, one character a sixteenth, 0-9 for strength. k kick, s snare, c clap, h hat, o open hat, x wood (glass) or anvil (thunder).
const KITS = {
  6: { k: '8.....5.8.......', c: '....6.......6...', h: '4.6.4.6.4.6.4.63', x: '...5......5.....' },
  7: { k: '9...9...9...9...', c: '....7.......7...', h: '3.3.3.3.3.3.3.33', o: '..6...6...6...6.', x: '.......4.....4..' },
  8: { k: '9..6..9...6.....', s: '....8.......8..3', h: '6363636363636363', x: '..5..5....5..5..' },
  9: { k: '9.......5...', c: '....5...6...', h: '4.5.4.5.4.5.', x: '......4.....' },
  10: { k: '9.........7.....', s: '........9.......', h: '..4...4...4...43', x: '.....4.......4..' },
  11: { k: '9...9...9...9.6.', s: '....9.......9...', h: '6464646464646464', o: '..5...5...5...5.' },
  12: { k: '9..69...9..69...', s: '....9.......9...', h: '5.545.545.545.54', x: '6.....4.6.....4.' },
  13: { k: '9.....7.9.......', s: '....9.......9..4', h: '5.6.5.6.5.6.5.6.', x: '..6......6..6...' },
  14: { k: '9..7..7.9.7..7..', s: '....9.......9...', h: '6363636363636363', x: '...5.......5..5.' },
  15: { k: '9.....6...9.....', s: '........9.......', h: '4...4...4...4.4.', x: '6.......4..6....' },
  16: { k: '9...9...9...9...', s: '....8..4....8.4.', h: '7447744774477447', o: '..5...5...5...5.' },
  18: { k: '9.....6.....', c: '....4...4...', h: '..3...3...3.', x: '6...5...4...' },
  21: { k: '9.......7.......', c: '........6.......', h: '..3...3...3...34', x: '...6.....4....5.' },
  22: { k: '9...9...9...9...', c: '....7.......7...', h: '4.5.4.5.4.5.4.55', x: '7..6..5...6..5..' },
  23: { k: '9.....7.9.......', s: '....8.......8...', h: '3.4.3.4.3.4.3.44', x: '..5.......5.....' },
  24: { k: '9..9..9.9..9..9.', s: '....9.......9..4', h: '5454545454545454', x: '....4.......4.4.' },
  25: { k: '9...9...9...9...', s: '....9.......9.9.', h: '5.7.5.7.5.7.5.75', o: '..5...5...5...5.', x: '6.....5...6.....' },
  // A played ride: a big, open beat that leaves room for the notes you catch.
  20: { k: '9...9...9...9..5', c: '....8.......8...', h: '4.5.4.5.4.5.4.55', o: '..6...6...6...6.' },
  17: { k: '9.6.9...9.6.9.6.', s: '....9.......9..5', h: '6464646464646464', x: '6...4...6...4...', o: '..4...4...4...4.' }
};

// --- Machinery ---
let ac, master, out, send, band, songOut, songEcho, fxOut, fxEcho, warnOut, soft, softEcho, firm, firmEcho, small = false, bus, room, drumG, padG, musG, veil, echo, hushG, on = true, level = 0, want = 0, song = 0, next = 0, n = 0, timer, noise, wind, windGain, thin, thinG, run = 0, last = 0, rush = 1;
let tellG = null, tellEnd = 0, tellO = [], tellQ = [], duckEnd = 0; let secret = false, dim = 0, dimWas = 0; let bend = 1, bendN = 0, shine = 0, sweet = 0, sweetT = -9; let live = 0, ahead = .18, late = 0, heart = 0, wide = 0, held = false, chain = 0, links = 0, chainT = -9, beats = [], bars = [], drum = {}, sets = new Map(), seen = null, seenX = 0, lastBeat = 0, beatLen = .5, endAt = 0;
// Two volumes, music and effects, each off, low, middle or full. Non-music audio is trimmed across all settings; timing calibration ignores the controls.
const FX_TRIM = .5;
const STEPS = [0, .28, .58, 1], WARN = [0, .75, .9, 1], volumes = [3, 3], WARNS = new Set(['rocketwarn', 'giantthrow', 'bridgewarn']);
const now = () => ac.currentTime, ready = () => ac && ac.state === 'running' && on;
function tone(to, type, f, t, len, vol, f2, cut, att = .005) {
  const o = ac.createOscillator(), a = ac.createGain(); const kept = tellG && to === tellG; if (!kept && live > 70 && vol < .06) return a; if (kept) tellO.push(o); else live++; o.onended = () => { if (!kept) live--; o.disconnect(); a.disconnect(); };
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len);
  a.gain.value = 0; a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(vol, t + att); a.gain.exponentialRampToValueAtTime(.0001, t + len);
  if (cut) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(cut, t); q.frequency.exponentialRampToValueAtTime(Math.max(120, cut * .35), t + len); o.connect(q); q.connect(a); } else o.connect(a);
  a.connect(to); o.start(t); o.stop(t + len + .02); return a;
}
function hiss(to, t, len, vol, cut, type = 'highpass', cut2) { const s = ac.createBufferSource(), a = ac.createGain(), q = ac.createBiquadFilter(); s.buffer = noise; q.type = type; q.frequency.setValueAtTime(cut, t); if (cut2) q.frequency.exponentialRampToValueAtTime(cut2, t + len); a.gain.value = 0; a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(vol, t + .002); a.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(q); q.connect(a); a.connect(to); s.start(t, Math.random() * .3, len + .05); }
// Drums are worked out once and replayed, which costs a phone far less than building each hit.
const S = Math.sin, fade = (t, T) => 10 ** (-4 * t / T), sweep = (a, b, T, t) => { const k = Math.log(b / a) / T, u = Math.min(t, T); return 6.283 * (a * (Math.exp(k * u) - 1) / k + b * (t - u)); };
const DRUMS = {
  kick: [.24, (t, r) => Math.min(1, t / .003) * (S(sweep(150, 44, .2, t)) * fade(t, .24) + .5 * S(sweep(520, 190, .05, t)) * fade(t, .09)) + r * .12 * fade(t, .012)],
  snare: [.2, (t, r, h) => h * .9 * fade(t, .19) + .8 * S(sweep(230, 140, .08, t)) * fade(t, .12)],
  clap: [.2, (t, r, h) => h * 1.1 * (t < .024 ? fade(t % .012, .03) : fade(t - .024, .2))],
  hat: [.05, (t, r, h) => h * fade(t, .05)], open: [.2, (t, r, h) => h * fade(t, .24)], crash: [1.3, (t, r, h) => h * fade(t, 1.9)],
  wood: [.1, t => S(sweep(1, .7, .09, t) * 620) * fade(t, .1)],
  glass: [.3, t => (S(t * 6.283 * 2093) + .6 * S(t * 6.283 * 5274) + .3 * S(t * 6.283 * 7902)) * .5 * fade(t, .3)],
  anvil: [.28, (t, r) => (S(t * 6.283 * 811) + .8 * S(t * 6.283 * 1373) + .6 * S(t * 6.283 * 2217) + .5 * S(t * 6.283 * 3491)) * .35 * fade(t, .28) + r * .3 * fade(t, .02)]
};
// Working these out was the heaviest moment the sound had, and it all came at the first touch. Now it is done a little at a time while the first screen is up, for the two usual rates, because a phone only says which it uses once the sound is awake.
// Whatever is left is finished then.
function* make(sr, kit) {
  const d = kit.noise = new Float32Array(sr * 1.3); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; yield;
  for (const name in DRUMS) { const [len, f] = DRUMS[name], d = new Float32Array(Math.ceil(sr * len)); let hp = 0, px = 0; for (let i = 0; i < d.length; i++) { const t = i / sr, r = Math.random() * 2 - 1; hp = .72 * (hp + r - px); px = r; d[i] = f(t, r, hp) * Math.min(1, (len - t) / .006); if (i % 6000 === 5999) yield; } kit[name] = d; }
}
const begin = sr => { const kit = {}; return { sr, kit, it: make(sr, kit) }; }; let jobs = [begin(48000), begin(44100)];
{ const some = () => { if (jobs.some(q => !q.it.next().done)) setTimeout(some, 30); }; if (root.document) setTimeout(some, 300); }
function bake() {
  const sr = ac.sampleRate, { kit, it } = jobs.find(q => q.sr === sr) || begin(sr); while (!it.next().done); jobs = [];
  for (const name in kit) { const b = ac.createBuffer(1, kit[name].length, sr); b.getChannelData(0).set(kit[name]); if (name === 'noise') noise = b; else drum[name] = b; }
}
function hit(name, t, vol, rate = 1, to = drumG) { const s = ac.createBufferSource(), a = ac.createGain(); s.buffer = drum[name]; s.playbackRate.value = rate; a.gain.value = vol; s.connect(a); a.connect(to); s.start(t); }
// Each kick pushes the chords down for a moment, so the whole song breathes with the beat.
const kick = (t, v = .55) => { hit('kick', t, v); if (level > 1) { padG.gain.setTargetAtTime(.5, t, .008); padG.gain.setTargetAtTime(1, t + .05, .07); } };
const snare = (t, v = .17) => hit('snare', t, v * 1.5), hat = (t, v = .06) => hit('hat', t, v * 1.5, .96 + Math.random() * .08), wood = (t, f) => hit('wood', t, .18, f / 620);
function drums(g, s, bar, t, c) {
  const kit = g.kit;
  if (kit === 0) { if (s % 4 === 0) kick(t); if (s === 4 || s === 12) snare(t, .12); if (s % 2 === 0) hat(t, s % 4 === 2 ? .08 : .035); if (s === 7 || s === 10) wood(t, 620); }
  else if (kit === 1) { if (s === 0 || s === 6 || s === 8 || s === 14) kick(t, .5); if (s === 4 || s === 12) snare(t); hat(t, s % 4 === 2 ? .08 : .03); if (s % 8 === 3) wood(t, 880); }
  else if (kit === 2) { if (s === 0 || s === 7 || s === 10) kick(t); if (s === 4 || s === 12) snare(t, .13); if (s % 3 === 0) wood(t, 380 + s * 22); if (s % 2) hat(t, .035); }
  else if (kit === 3) { if (s === 0 || s === 10) kick(t, .5); if (s === 8) snare(t, .16); if (s % 4 === 2) hat(t, .05); if (s === 5 || s === 13) wood(t, 1100); }
  else if (kit === 4) { if (s % 4 === 0) kick(t, .62); if (s === 4 || s === 12) snare(t, .22); hat(t, s % 2 ? .035 : .07); if (bar % 4 === 3 && s > 11) snare(t, .08 + (s - 11) * .03); }
  const K = KITS[kit]; if (K) {
    const v = c => c ? (+c[s] || 0) / 9 : 0; let a;
    if (a = v(K.k)) kick(t, a * .58); if (a = v(K.s)) snare(t, a * .2); if (a = v(K.c)) hit('clap', t, a * .3); if (a = v(K.h)) hat(t, a * .09); if (a = v(K.o)) hit('open', t, a * .13);
    if (a = v(K.x)) g.voice === 'thunder' ? hit('anvil', t, a * .2, [1, 1.12, .89][bar % 3]) : hit('glass', t, a * .1, hz(deg(g, (g.order ? c : g.ch[bar]) % 7) + 24) / 2093);
  }
  const L = g.bar || 16; if (kit !== 5 && level > 2 && bar === 7 && s >= L - 4) snare(t, .07 + (s - L + 4) * .035);
}
function bass(g, s, c, d, t) {
  const f = hz(deg(g, c) - 24), up = f < 62 ? 2 : 1, L = g.bar || 16; let hit, oct = 0, len = 2.4, vol = .2;
  if (!g.voice) { hit = g.kit === 4 ? s % 2 === 0 : g.kit === 3 ? s % 8 === 0 || s === 6 : s % 4 === 0 || s % 8 === 6 || s === 11; oct = s % 8 === 6 ? 1 : 0; }
  else if (g.voice !== 'thunder') { hit = L === 12 ? s % 4 === 0 : g.kit === 10 ? s === 0 || s === 6 || s === 10 : s % 4 === 2 || s === 0 || s === 11; oct = L === 12 ? s ? 1 : 0 : s % 8 === 6 ? 1 : 0; vol = .19; }
  else { hit = g.kit === 15 ? s % 8 === 0 || s % 8 === 3 || s === 14 : s % 4 !== 1; oct = s % 8 === 7 ? 1 : 0; len = 1.5; vol = .13; }
  if (!hit) return; tone(musG, 'sawtooth', f * up * 2 ** oct, t, d * len, vol, 0, g.voice === 'thunder' ? 1500 : 620);
}
const LEAD = {
  leaf(g, f, t, len) { tone(musG, 'triangle', f, t, len, .16).connect(echo); if (level > 2) tone(musG, 'square', f, t, len * .6, .035, 0, 2600).connect(echo); if (level > 3) tone(musG, 'sawtooth', f * 2, t, len * .5, .03, 0, 3200).connect(echo); },
  glass(g, f, t, len) { tone(musG, 'triangle', f, t, len, .125).connect(echo); tone(musG, 'sine', f * 3.01, t, .22, .05, 0, 0, .002).connect(echo); if (level > 2) tone(musG, 'triangle', f * 1.004, t, len * .8, .06); if (level > 3) tone(musG, 'sine', f * 2, t, len * .6, .05).connect(echo); },
  // Hollow and breathy, with a tiny bell on top of each note.
  still(g, f, t, len) { tone(musG, 'sine', f, t, len * 1.15, .155, 0, 0, .02).connect(echo); tone(musG, 'triangle', f * 2, t, .3, .05, 0, 0, .002).connect(echo); hiss(musG, t, .07, .02, 2400, 'bandpass'); if (level > 2) tone(musG, 'triangle', f, t, len, .08); if (level > 3) tone(musG, 'sawtooth', f * 1.004, t, len * .7, .035, 0, 3000).connect(echo); },
  thunder(g, f, t, len) { tone(musG, 'sawtooth', f, t, len * .8, .125, 0, 3600, .012).connect(echo); tone(musG, 'triangle', f, t, len, .13); if (level > 2) tone(musG, 'square', f / 2, t, len * .6, .045, 0, 2000); if (level > 3) tone(musG, 'sawtooth', f * 1.006, t, len * .7, .05, 0, 4200).connect(echo); }
};
// By night: the same notes, played softly. A round, slow voice for each region, a bass that holds, and hardly any drums. The day's second bands stay at home.
// A tune that never goes low is played a whole octave down; the rest would lose their bottom notes on a phone.
const high = g => g.high != null ? g.high : g.high = g.key + top(g) + Math.min(...[...g.lead + (g.leadB || '') + (g.leadC || '')].map(at).filter(d => d >= 0).map(d => g.sc[d % 7] + 12 * Math.floor(d / 7))) >= 76;
const NIGHT = {
  leaf(f, t, len) { tone(musG, 'triangle', f, t, len * 1.5, .125, 0, 2200, .025).connect(echo); tone(musG, 'sine', f, t, len * 1.8, .065, 0, 0, .04).connect(echo); },
  glass(f, t, len) { tone(musG, 'sine', f, t, len * 1.9, .15, 0, 0, .015).connect(echo); tone(musG, 'sine', f * 2, t, len * .9, .05, 0, 0, .01).connect(echo); tone(musG, 'sine', f * 4, t, len * .3, .014, 0, 0, .004); },
  still(f, t, len) { tone(musG, 'sine', f, t, len * 1.6, .15, 0, 0, .06).connect(echo); tone(musG, 'triangle', f, t, len * 1.3, .06, 0, 0, .06); hiss(musG, t, .14, .03, 2200, 'bandpass'); },
  thunder(f, t, len) { tone(musG, 'sawtooth', f, t, len * 1.4, .09, 0, 1900, .04).connect(echo); tone(musG, 'triangle', f, t, len * 1.6, .09, 0, 0, .04).connect(echo); },
  drums(g, s, bar, t, c, L) {
    if (s === 0 || s === L / 2 && bar % 2) kick(t, s ? .26 : .4); if (s % 4 === 2) hat(t, level > 2 ? .06 : .035); if (level > 2 && s === L - 4) hit('wood', t, .09, .66);
    if (level > 3 && s === L / 2) g.voice === 'thunder' ? hit('anvil', t, .06, .6) : tone(musG, 'sine', hz(deg(g, c + 7) + top(g)), t, .9, .05, 0, 0, .004).connect(echo);
  },
  bass(g, s, c, d, t, L) { if (s && s !== L / 2) return; const f = hz(deg(g, c + (s ? 4 : 0)) - 24), u = f < 85 ? f * 2 : f; tone(musG, 'sawtooth', u, t, d * L * .5, .16, 0, 520, .04); tone(musG, 'triangle', u * 2, t, d * L * .48, .09, 0, 0, .05); }
};
// How a ride is shaped, on top of the four layers. Flow goes on climbing long after the fourth layer has joined, so three more wait above it.
// Heat 1: a second instrument answers in the gaps of the tune. Heat 2: the tune gains a harmony. Heat 3: a bright octave on top.
// Halfway along, once, the drums step aside for a few bars and come back. The last stretch climbs two semitones and runs for home.
let near2 = 0, giantT = -9, before = null, roarT = -9; // how close a giant is, the song it broke into, and when it roared
let push = 0, pushT = -9, pushTempo = 0; // a comet or a thief: the whole band leans in, for as long as the game says so
let flowNow = 0, prog = 0, quietNow = true, heat = 0, arc = '', restDone = false, restEnd = 0, takes = {}, mate = 0;
const HEAT = [16, 28, 42];
function shape(abs, g, d, L, t) {
  if (endAt || want < 2) return; // the ending and the pause card keep the key they are in
  pushTempo = push > .3 && !quietNow ? .04 * push : 0;
  if (g.giant) { arc = ''; heat = near2 > .8 ? 3 : near2 > .62 ? 2 : near2 > .45 ? 1 : 0; return; }
  const soften = moon && !racing ? .4 : 1, was = heat, all = quietNow ? 0 : Math.max(g.trip ? Math.min(road, 2) : 0, HEAT.filter(f => flowNow >= f).length, Math.round(push * 3)), h = racing && push < .1 ? Math.min(all, arc === 'home' ? 2 : 1) : all; heat = h > was && push < .3 ? was + 1 : h; if (heat > was && arc !== 'rest') hit('crash', t, (.07 + heat * .02) * soften, 1.1);
  if (quietNow) { arc = ''; return; }
  if (arc === 'rest' && (abs >= restEnd || heart > .2 || level < 3 || push > .1)) { arc = ''; if (pull < .1) hit('crash', t, .16 * soften); }
  if (arc === 'home' ? prog < .7 : arc === '' && prog >= .8 && t >= duckEnd) { arc = arc ? '' : 'home'; if (arc) hit('crash', t, .16 * soften); }
  else if (!arc && !restDone && abs % 2 === 0 && prog >= .42 && prog < .66 && level > 2 && heart < .05 && push < .1) { restDone = true; arc = 'rest'; restEnd = abs + (d * L < 1.75 ? 4 : 2); }
}
// The second instruments. Each course has its own, and riding it again brings the next one.
const MATES = [
  (f, t, v) => { tone(musG, 'triangle', f, t, .22, v * 1.1, 0, 0, .002); tone(musG, 'sine', f * 4, t, .06, v * .5, 0, 0, .001); },
  (f, t, v) => { tone(musG, 'sawtooth', f, t, .4, v * .6, 0, 3200, .003).connect(echo); },
  (f, t, v) => { tone(musG, 'sine', f, t, .34, v * 1.15, 0, 0, .03).connect(echo); hiss(musG, t, .06, v * .12, 2600, 'bandpass'); },
  (f, t, v) => { tone(musG, 'sine', f * 2, t, .7, v * .8, 0, 0, .002).connect(echo); tone(musG, 'sine', f * 5.4, t, .1, v * .2, 0, 0, .001); },
  (f, t, v) => { tone(musG, 'square', f, t, .13, v * .5, 0, 2400, .003); tone(musG, 'triangle', f, t, .2, v * .7); },
  (f, t, v) => { tone(musG, 'sawtooth', f, t, .26, v * .45, 0, 1900, .03); tone(musG, 'triangle', f * 1.004, t, .3, v * .7, 0, 0, .02); }
];
// What it plays: two bars of sixteenths, as steps up the chord. It never lands on a note of the tune.
const ANSWERS = ['......2.3.4...3.....2.3...5.4...', '..3...2...4..3....5...4..3..2...', '....2..4....3.......5..4....3.2.', '...4.....5.....3...4..6....5....', '..2.3...2.4...3...2.3...5.4.3...', '......4...3.2.......5.4...3.....', '....3.....4.......2...4.........'];
// Sunleaf's second halves each have a band of their own, so the rides stop sounding like one long song. The first halves are as they always were.
// Drums as in KITS, with w for wood. b: bass, as steps up the chord. arp: which of the second instruments plays the running notes, and how loud.
const SECOND = [
  { k: '8.....5.8.......', c: '....7.......7...', o: '..5...5...5...5.', h: '4...4...4...4...', b: '0...0...2...0.2.', arp: [4, .07] },
  { k: '9..6..8...6.....', c: '........7.......', w: '..7..5..7..5.7..', b: '0..7..0...4..7..', arp: [1, .075] },
  { k: '9.....6...7.....', s: '........9.......', w: '5.3.6.3.5.3.6.36', b: '0.....0...4...7.', arp: [0, .1] },
  { k: '8...............', h: '..3...3...3...33', w: '......4.......4.', b: '0.......4.......', arp: [3, .06] },
  { k: '9...9...9...9...', s: '....7.......7..3', o: '..6...6...6...6.', b: '0.0.7.0.0.0.4.7.', arp: [2, .09] },
  { k: '9..9....9..9....', s: '....9..3....9.35', h: '6464646464646464', b: '0.000.0.0.004.7.', arp: [5, .08] }
];
// A giant's feet, heard before anything else and heavier as it gains. The knock above 300 Hz is what a phone can play. They tell you how near it is, so they are an effect, not music. A recording is fullest from 300 to 450 Hz, so over one the knock starts higher and is louder.
function feet(s, t) { if (s === 0 || s === 8) { const w = .35 + near2 * .65, m = s ? .6 : 1; hit('kick', t, .5 * w * m, .72, fxOut); if (reel && reel.on) tone(fxOut, 'triangle', 600, t, .2, (s ? .24 : .31) * w, 120); else tone(fxOut, 'triangle', 390, t, .17, .2 * w * m, 110); hiss(fxOut, t, .14, .07 * w * m, 900, 'lowpass', 240); } }
function second(B, g, s, c, d, t) {
  if (g.giant) { feet(s, t); if (near2 < .12) return; }
  const v = p => p ? (+p[s] || 0) / 9 : 0; let a; if (a = v(B.k)) kick(t, a * .58); if (a = v(B.s)) snare(t, a * .2); if (a = v(B.c)) hit('clap', t, a * .3); if (a = v(B.h)) hat(t, a * .09); if (a = v(B.o)) hit('open', t, a * .13); if (a = v(B.x)) hit('anvil', t, a * .2); if (a = v(B.w)) hit('wood', t, a * .24, [1, 1.32, .8][s % 3]);
  const q = at(B.b[s]); if (q >= 0) { const f = hz(deg(g, c + q) - 24); tone(musG, 'sawtooth', f < 62 ? f * 2 : f, t, d * (B.b.length > 8 && s % 8 === 0 && B.b[s + 2] === '.' ? 3.4 : 2.2), .2, 0, 640); }
}
function step(g, s, bar, half, t, d, L, abs) {
  if (gone && t > gone) return; // the old road, once a relay's lantern has changed hands
  if (g.take) return along(g, s, t, d, bar);
  if (s === 0 && !g.plan) shape(abs, g, d, L, t);
  const Q = g.plan && g.plan[Math.min(abs, g.plan.length - 1)]; if (Q) { lifted = Q.up || 0; level = want > 1 ? Q.lv : Math.min(Q.lv, want); if (Q.call && s === 0) call(t); } else if (s === 0) lifted = (arc === 'home' ? 2 : 0) + base; if (push > .1 && want > 1 && !Q && !quietNow) level = 4; else if (racing && !Q && !g.giant && !quietNow) level = Math.min(level, flowNow >= HEAT[1] ? 3 : 2);
  const rest = arc === 'rest' && push < .1, busy = !Q && level > 2, B = g.giant ? (level > 1 ? g.band : null) : (!moon && half && level > 1 && !secret && !quietNow ? SECOND[song] : null), M = moon && !Q && !g.giant, down = M && high(g) ? .5 : 1, far = g.giant && near2 < .25;
  const c = Q ? Q.ch : part(g, abs)[0][bar], v = secret ? (g.voice === 'still' ? 'glass' : 'still') : g.voice || 'leaf', lead = Q ? g.lead : part(g, abs)[1];
  if (s === 0) { bars.push([t, c]); if (bars.length > 4) bars.shift(); }
  if (s % 4 === 0) { beats.push(t); if (beats.length > 4) beats.shift(); beatLen = d * 4; }
  if (heart > .2 && (s === 0 || s === 3 || s === 8 || s === 11)) { const q = s % 8 ? .6 : 1; tone(fxOut, 'triangle', 190, t, .16, .3 * heart * q, 70); hiss(fxOut, t, .07, .06 * heart * q, 420, 'lowpass'); }
  if (reel && !reel.on && !reel.fell) return; // a recording is on its way
  // With the music off the beat is still counted, for the lights and the effects that follow it, but no notes are made.
  if (!volumes[0]) { if (g.giant && level > 1) feet(s, t); return; }
  if (level <= 0) return; if (sky && skyV > 0 && want > 1) SKY[sky].fall(g, s, t, d, skyV, bar);
  if (push > .1 && want > 1 && !Q && !quietNow) { hat(t, s % 2 ? .055 * push : .03); if (s % 4 === 2) hit('open', t, .08 * push); if (s % 2 === 0) tone(musG, 'sawtooth', hz(deg(g, c + (s % 4 ? 7 : 0))) , t, d * 1.5, .06 * push, 0, 2400); }
  // High up, a thin airy layer opens above the tune.
  if (wide > .25 && s % 8 === 0) for (const q of [4, 7]) tone(padG, 'sine', hz(deg(g, c + q)) * 2, t, d * 9, .05 * Math.min(1, wide), 0, 0, .12).connect(echo);
  if (s === 0) for (const k of [0, 2, 4]) tone(padG, v === 'glass' ? 'triangle' : 'sawtooth', hz(deg(g, c + k)) * (1 + (k - 2) * .0015), t, d * (L + .5), v === 'glass' ? .07 : v === 'thunder' ? .058 : .054, 0, M ? 620 + level * 90 : 700 + level * 220, M ? .4 : .25);
  if (M) { const on = s % 4 === (bar % 2 ? 2 : 0); if (on || level > 2 && s % 2 === 0 && !rest) { let f = hz(deg(g, c + g.arp[((s >> 1) + (bar % 2) * 4) % g.arp.length])); if (f > 900) f /= 2; tone(padG, 'triangle', f, t, on ? .7 : .4, on ? .085 : .06, 0, 1800, .015).connect(echo); if (held) tone(musG, 'triangle', f * 2, t, .3, .06).connect(echo); } }
  const fast = level > 1 && L === 16; if (!M && (fast || s % 2 === 0)) {
    const f = hz(deg(g, c + g.arp[(fast ? s : s >> 1) % g.arp.length]) + (level > 2 ? 12 : 0)); if (B) { if (!fast || s % 2 === 0 || level > 2) MATES[B.arp[0]](B.arp[0] === 3 || f > 900 ? f / 2 : f, t, B.arp[1] * .8); } else tone(padG, v === 'thunder' ? 'square' : v === 'glass' ? 'sine' : 'triangle', f, t, v === 'glass' ? .3 : .22, v === 'thunder' ? .04 : .1, 0, v === 'thunder' ? 1800 : 0).connect(echo);
    if (held) tone(musG, 'triangle', f * 2, t, .16, .07).connect(echo);
    // A secret course has a music box running through it.
    if (secret && s % 2 === 0) tone(musG, 'sine', f * (f < 700 ? 4 : 2), t, .34, .045, 0, 0, .002).connect(echo);
  }
  if (s % 2 === 0) { const q = Q || far ? -1 : at(lead[bar * L / 2 + (s >> 1)]); if (Q && Q.lv > 3) { const e = at(Q.lead[s >> 1]); if (e >= 0) tone(musG, 'triangle', hz(deg(g, e) + top(g) - 12), t, d * 3, .07).connect(echo); } if (q >= 0) { if (M && level > 3) tone(musG, 'sine', hz(deg(g, q) + top(g)) * 2 * down, t, d * 5, .04, 0, 0, .03).connect(echo); if (M) NIGHT[v](hz(deg(g, q) + top(g)) * down, t, d * 5); else LEAD[v](g, hz(deg(g, q) + top(g)), t, d * 5, d); if (t < shine) { tone(musG, 'sine', hz(deg(g, q + 2) + top(g)) * 2 * down, t, d * 4, .05, 0, 0, .004).connect(echo); tone(musG, 'triangle', hz(deg(g, q + 4) + top(g)) * down, t, d * 3, .05).connect(echo); } } }
  if (Q && Q.roll && s >= 8) snare(t, .04 + (s - 8) * .022);
  if (busy && (heat || rest) && !(M && rest)) { const e = at(ANSWERS[g.ans != null ? g.ans : song % 7][(abs % 2) * 16 + s]); if (e >= 0 && (s % 2 || at(lead[bar * L / 2 + (s >> 1)]) < 0)) { let f = cn(e, t); if (f > 2100) f /= 2; (carry && !g.giant ? (f, t, v) => via(musG, echo, () => RIVALS[RUN[carry - 1]].sing(f, t, .22, v / .16)) : MATES[mate])(f, t, rest ? .1 : .075); } }
  if (busy && heat > 1 && s % 2 === 0) { const q = at(lead[bar * L / 2 + (s >> 1)]); if (q >= 0) { let e = q - 2; while (e > q - 5 && ![0, 2, 4].includes(((e - c) % 7 + 7) % 7)) e--; const h = hz(deg(g, e) + top(g)) * down; tone(musG, 'triangle', M && h < 300 ? h * 2 : h, t, d * 4, .06); if (heat > 2) tone(musG, 'sine', hz(deg(g, q) + top(g)) * 2 * down, t, d * 3, .045, 0, 0, .003).connect(echo); } }
  if (arc === 'home' && busy && M) { if (s % 4 === 2) hat(t, .05); if (s % 8 === 4) tone(musG, 'sine', hz(deg(g, c + 7) + top(g)), t, .7, .055, 0, 0, .006).connect(echo); } else if (arc === 'home' && busy) { hat(t, s % 2 ? .05 : .03); if (s % 8 === 4) hit('clap', t, .13); if (s % 4 === 2) hit('open', t, .07); if (s % 4 === 0) tone(musG, 'sawtooth', hz(deg(g, c + (s % 8 ? 7 : 4))), t, d * 2.6, .055, 0, 2600).connect(echo); }
  if (rest && level > 1) { if (s % 4 === 2 && !M) hat(t, .05); if (s === 0) tone(musG, 'triangle', hz(deg(g, c) - 12), t, d * 7, .13); if (abs === restEnd - 1 && s >= L / 2) snare(t, (.04 + (s - L / 2) / L * .26) * (M ? .4 : 1)); }
  else if (B) { second(B, g, s, c, d, t); if (level > 2 && bar === 7 && s >= L - 4) snare(t, .07 + (s - L + 4) * .035); }
  else if (M && level > 1) { NIGHT.bass(g, s, c, d, t, L); NIGHT.drums(g, s, bar, t, c, L); }
  else if (level > 1) { bass(g, s, c, d, t); if (!secret || level > 2 || s % 8 === 0) drums(g, s, bar, t, c); }
  if (level > 3 && s % 2 === 1 && !rest && !M) hat(t, .05);
}
// Weather: a steady bed of filtered noise, and small things that fall in tune with the chord. Always under the music.
const SKY = {
  rain: { bed: [3200, .5, .055], fall(g, s, t, d, v) { for (let i = 0; i < 2; i++) if (Math.random() < v * .55) { const f = cn(3 + Math.floor(Math.random() * 6), t); tone(padG, 'sine', f * 1.25, t + d * Math.random(), .07, .035 + .03 * Math.random(), f, 0, .002); } } },
  snow: { bed: [900, .6, .035], fall(g, s, t, d, v) { if (s % 4 === 2 && Math.random() < v * .5) tone(padG, 'sine', cn(6 + Math.floor(Math.random() * 4), t), t, .9, .075, 0, 0, .004).connect(echo); } },
  petals: { bed: [1500, .7, .045], fall(g, s, t, d, v) { if (s % 2 === 0 && Math.random() < v * .3) hiss(padG, t, .16, .11, 1800 + Math.random() * 1600, 'bandpass', 900); if (s === 6 && Math.random() < v * .5) tone(padG, 'triangle', cn(5, t), t, .3, .08).connect(echo); } },
  mist: { bed: [420, .8, .07], fall(g, s, t, d, v, bar) { if (s === 0 && bar % 2 === 0) for (const c of [0, 2]) tone(padG, 'sine', cn(c, t), t, d * 24, .035 * v, 0, 0, d * 9).connect(echo); } },
  starfall: { bed: [6000, .5, .008], fall(g, s, t, d, v, bar) { if (s % 8 === 4 && Math.random() < v * .45) { const c = 8 + Math.floor(Math.random() * 3); for (let i = 0; i < 4; i++) tone(padG, 'sine', cn(c - i, t), t + i * d * .5, .4, .08 - i * .013, 0, 0, .002).connect(echo); } } }
};
let sky = '', skyV = 0, skyF = null, skyG = null;
function bed() { if (!ac) return; const B = sky && SKY[sky] && SKY[sky].bed; if (B) { skyF.frequency.value = B[0]; skyF.Q.value = B[1]; } set(skyG.gain, B && want > 1 ? B[2] * skyV : 0, .4); }
// The great whale's voice: two long low slides with a high answer, far away.
function call(t) { for (const [w, a, b, len, v] of [[0, 98, 147, 1.5, .2], [1.25, 147, 82, 1.9, .2], [2.4, 392, 587, 1.1, .05]]) { const f = 2 ** (lifted / 12), x = tone(out, 'sine', a * f, t + w, len, v, b * f, 0, .35); x.connect(echo); tone(out, 'triangle', a * f * 2, t + w, len, v * .3, b * f * 2, 0, .4).connect(echo); } }
// Keeps a played song and its road together. beat: where the runner is in the tune, in beats. Small gaps close gently; after a fall it jumps to the right bar.
// How long a sound takes to reach the ear, in seconds. Measured by the player if they have, otherwise what the browser says.
let set1 = null; const lag = () => set1 != null ? set1 : ac ? Math.min(.2, ac.outputLatency || 0) : 0;
function tie(beat) { const g = get(song); if (!g.plan || !next) return; const T = now(), B = 60 / g.bpm, D = beat + lag() / B, e = D - (n / 4 - (next - T) / B); if (Math.abs(e) > .6) { const k = Math.max(0, Math.ceil((D + .05 / B) * 4)); n = k; next = T + (k / 4 - D) * B; bendN = 0; bars = []; } else { bend = 1 - lim(e / 3, -.06, .06); bendN = 2; } }
const s4 = v => v % 4 === 0;
// The giant is gone: back to the road's song, at the start of the part it was in.
function shake() { if (!before) return; [song, base, mate] = before; n = before[3] - before[3] % ((get(song).bar || 16) * 8); before = null; near2 = 0; bars = []; bendN = 0; heat = 0; lifted = base; }
// --- Recorded tunes ---
// tunes.js lists them, by song. Each has been made perfectly steady and starts on a bar line, so the beat is still known to the millisecond, and its key and chords were measured, so the effects still fit.
// While one plays, the song made in code is silent and only lends the recording its voice for effects. If the file is missing or late, the song made in code plays, and a late recording takes over on a bar line.
// A whole tune is 30 to 50 MB once unpacked, so it is unpacked eight seconds at a time, a little ahead of being heard. An MP3 is made of small frames: each piece starts WARM frames early, because a frame leans on those before it, and runs TAIL frames long. EARLY is the silence every decoder adds, in samples.
const TUNES = {}, SCALES = { MAJ, MIN, DOR, MIX, LYD, HAR }, WAIT = 2.5, PIECE = 8, JOIN = .02, WARM = 10, TAIL = 3, EARLY = 1105, LEADIN = .12, TURN = .42;
const RATE = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], HERTZ = [44100, 48000, 32000];
const files = {}, place = {}; let reel = null, gliding = false, soon = null, opening = null; // opening: the first piece of a chase's recording, unpacked before the giant roars
const rests = i => typeof i === 'number' && i % 7 === 6; // a village
function enlist(id, T) {
  const o = id === 'story' ? {} : SONGS[id], key = 57 + ((T.key - 57) % 12 + 12) % 12; if (!o || !SCALES[T.sc]) return;
  const L = T.beats === 3 ? 12 : 16; TUNES[id] = { T, g: { take: 1, bpm: T.bpm, key, sc: SCALES[T.sc], ch: [...T.ch].map(Number), voice: o.voice, kit: 5, giant: o.giant, trip: o.trip, order: o.order, ans: o.ans, mate: o.mate, lead: '', arp: o.arp, bar: L, half: T.beats === 3 ? 12 : 8, end: T.to * L, span: (T.to - T.from) * L } };
}
function frames(buf) {
  const b = new Uint8Array(buf), l = []; let i = b[0] === 73 && b[1] === 68 && b[2] === 51 ? 10 + (b[6] << 21 | b[7] << 14 | b[8] << 7 | b[9]) : 0, hertz = 0;
  while (i + 4 < b.length && b[i] === 255 && (b[i + 1] & 254) === 250) { const r = RATE[b[i + 2] >> 4], h = HERTZ[b[i + 2] >> 2 & 3]; if (!r || !h || hertz && h !== hertz) break; hertz = h; l.push(i); i += Math.floor(144000 * r / h) + (b[i + 2] >> 1 & 1); }
  if (l.length < 100) throw Error('not a tune'); l.push(Math.min(i, b.length)); return { buf, l, hertz };
}
function load(id) {
  if (files[id]) return files[id]; const keep = Object.keys(files).filter(q => q !== String(song) && !(reel && q === String(reel.id))); while (keep.length > 2) delete files[keep.shift()];
  const p = files[id] = fetch(TUNES[id].T.file).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(frames); p.catch(() => { if (files[id] === p) delete files[id]; }); return p;
}
// Unpacks len seconds from x on. What comes back starts early by .skip.
function unpack(f, x, len, ctx = ac) {
  const one = 1152, X = Math.round(x * f.hertz) + EARLY, last = f.l.length - 1, a = Math.max(0, Math.floor(X / one) - WARM), z = Math.min(last - 1, Math.ceil((X + len * f.hertz) / one) + TAIL); // frame 0 only describes the file
  return new Promise((ok, no) => { const p = ctx.decodeAudioData(f.buf.slice(f.l[1 + a], f.l[1 + z]), ok, no); if (p && p.catch) p.catch(no); }).then(b => { const skip = (X - a * one) / f.hertz; if (b.duration < skip + len - .02) throw Error('short'); return { b, skip }; });
}
function open(id) {
  const G = ac.createGain(), F = ac.createBiquadFilter(), { T, g } = TUNES[id], d = 15 / T.bpm, r = { id, T, g, d, G, F, born: now(), on: false, fell: false, bad: false, f: null, piece: null, asked: false, nodes: new Set(), n: 0, next: 0, due: 0, at: Math.min(place[id] || 0, T.to - 1) * g.bar * d };
  G.gain.value = 0; F.type = 'lowpass'; F.Q.value = .3; F.frequency.value = 18000; F.connect(G); G.connect(musG); load(id).then(f => { r.f = f; }, () => { r.bad = true; }); return r;
}
function drop(tau = .08) {
  const r = reel, t = now(); reel = null; if (!r) return; sets.delete(r.G.gain); sets.delete(r.F.frequency); if (r.on || r.over) { if (!r.over) place[r.id] = Math.floor(r.n / r.g.bar); if (!endAt) { n = 0; next = 0; bars = []; } }
  r.G.gain.cancelScheduledValues(t); r.G.gain.setTargetAtTime(0, t, tau); for (const s of r.nodes) try { s.stop(t + tau * 6); } catch (e) { } setTimeout(() => r.G.disconnect(), 3000);
}
function put(r, t) {
  const { b, skip } = r.piece, len = r.len, late = Math.max(0, t + .02 - r.due), first = !r.on, s = ac.createBufferSource(), a = ac.createGain(), w = r.due + late, end = r.due + len; r.piece = null; r.asked = false;
  if (late < len) { s.buffer = b; s.connect(a); a.connect(r.F); a.gain.value = 0; a.gain.setValueAtTime(0, w); a.gain.linearRampToValueAtTime(1, w + (first && r.at ? .3 : JOIN)); a.gain.setValueAtTime(1, Math.max(w + .3, end)); a.gain.linearRampToValueAtTime(0, Math.max(w + .3, end) + JOIN); s.start(w, skip + late, len - late + JOIN); r.nodes.add(s); s.onended = () => { r.nodes.delete(s); s.disconnect(); a.disconnect(); }; }
  r.due = end; r.at += len; if (r.at > r.g.end * r.d - .01) r.at = (r.g.end - r.g.span) * r.d;
}
// Looks after the recording, 25 times a second: starts it, keeps it fed, and hands over to the song made in code if it can't be played.
function roll(t) {
  if (endAt && reel) { if (t > endAt + .25 && !reel.over) { reel.over = true; for (const s of reel.nodes) s.stop(t); } return; } /* it still says which key we are in */ const id = !endAt && on && volumes[0] && TUNES[song] && own(TUNES, song) ? song : null; if (reel && (reel.over || reel.id !== id)) drop(); if (id == null) return; const r = reel || (reel = open(id)); if (r.bad) { if (r.on) { const m = r.n; r.G.gain.setTargetAtTime(0, t, .2); r.on = false; n = m; bars = []; } r.fell = true; return; }
  if (r.on && (n !== r.n || next !== r.next)) { n = r.n; next = r.next; } // a retry leaves the tune where it is
  if (!r.on && !r.fell && t - r.born > (r.g.giant ? .4 : WAIT)) r.fell = true; // a chase can't wait
  if (r.f && !r.asked && !r.piece && (!r.on || r.due - t < 3.5)) { const left = r.g.end * r.d - r.at; r.len = left < PIECE * 1.5 ? left : PIECE; r.asked = true; const o = opening, now1 = () => unpack(r.f, LEADIN + r.at, r.len + JOIN); if (r.g.giant) opening = null; (o && o.id === r.id && !r.at && r.len === PIECE ? o.p.catch(now1) : now1()).then(p => { r.piece = p; }, () => { r.bad = true; }); }
  if (r.piece && !r.on) { r.due = r.fell && next ? barLine(t + .06) : Math.max(t + .06, r.g.giant ? roarT + TURN : 0); if (r.due > t + .3) return; const from = Math.round(r.at / r.d); put(r, t); r.on = true; r.n = n = from; r.next = next = r.due - r.len; bars = []; bendN = 0; } else if (r.piece) put(r, t);
  if (!r.on) return; const g = r.g, calmer = want < 2 && !rests(r.id), far = g.giant ? near2 : 1;
  set(r.F.frequency, calmer ? g.trip ? 3200 : 1500 : g.giant ? 3500 + 14500 * far : moon ? 5200 : gliding ? 6000 : quietNow || want > 2 || rests(r.id) ? 18000 : 11000, gliding ? .12 : .2, t); set(r.G.gain, (r.T.gain || 1) * (want <= 0 ? 0 : calmer ? .5 : g.giant ? .65 + .35 * far : gliding ? .8 : want > 2 || rests(r.id) ? 1 : .9), r.near ? .15 : .01, t); r.near = true;
}
// What the ride adds to a recording: a cymbal as the flow climbs and as the last stretch begins, quick hats behind a comet or a thief, a giant's feet, and the weather.
// Halfway along a long road, where the light changes, and again where the last stretch begins, the music lifts: the air is drawn in for up to a bar and a half, and on the bar line the whole chord opens.
// After the first, bells run through the tune for eight bars. After the second, drums push all the way home. It is music, so it keeps to the Music volume.
let lifter = null, lifts = 0, glow = 0, home2 = 0;
function lift(t, T, last) {
  const q = six(), L = get(song).bar || 16, near = barLine(t + Math.max(.6, T) - L * q / 2), B = near < t + .5 ? near + L * q : near, len = B - t, s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain();
  s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(7500, B); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(.16, B - .03); a.gain.linearRampToValueAtTime(0, B); s.connect(f); f.connect(a); a.connect(out); s.start(t); s.stop(B + .02); s.onended = () => { s.disconnect(); f.disconnect(); a.disconnect(); };
  for (let i = 1; i < 5; i++) if (B - i * q > t) hit('snare', B - i * q, .17 - i * .03, 1, out); hit('kick', B, .5, 1, out); hit('crash', B, .22, 1, out);
  [0, 1, 2, 3, 4].forEach((c, i) => { const w = tone(out, i ? 'sawtooth' : 'triangle', cn(c, B) / (i ? 1 : 2), B + i * .01, L * q * 1.1, i ? .05 : .13, 0, i ? 3600 : 0, .02); w.connect(echo); }); for (let i = 0; i < 8; i++) { const w = B + i * q; let h = cn(i, w); while (h > 3000) h /= 2; tone(out, 'triangle', h, w, .34, .12, 0, 0, .003).connect(echo); }
  if (last) home2 = B; else glow = B + 8 * L * q;
}
function along(g, s, t, d, bar) {
  const v = g.ch[Math.floor(n / g.half) % g.ch.length] || 0; if (s === 0) { bars.push([t, v]); if (bars.length > 4) bars.shift(); } if (s % 4 === 0) { beats.push(t); if (beats.length > 4) beats.shift(); beatLen = d * 4; } level = want;
  if (heart > .2 && (s === 0 || s === 3 || s === 8 || s === 11)) { const q = s % 8 ? .6 : 1; tone(fxOut, 'triangle', 190, t, .16, .3 * heart * q, 70); hiss(fxOut, t, .07, .06 * heart * q, 420, 'lowpass'); }
  if (g.giant && level > 1) feet(s, t); if (level < 2 || endAt) return; if (sky && skyV > 0) SKY[sky].fall(g, s, t, d, skyV, bar); if (push > .1 && !quietNow) { hat(t, s % 2 ? .05 * push : .025); if (s % 4 === 2) hit('open', t, .07 * push); }
  if (!g.giant && t < glow && s % 2 === 0) { let f = cn([0, 2, 4, 5, 7, 5, 4, 2][s / 2 % 8], t); while (f < 900) f *= 2; while (f > 2800) f /= 2; tone(out, 'sine', f, t, .3, .05 * Math.min(1, (glow - t) / (16 * d)), 0, 0, .003).connect(echo); }
  if (!g.giant && home2 && t >= home2 - .01) { if (s % 4 === 0) hit('kick', t, .24); if (s % 4 === 2) hit('open', t, .06); if (s % 8 === 4) hit('clap', t, .09); }
  if (s === 0 && !g.giant) { const was = heat, home = prog >= .8 && !quietNow; heat = quietNow ? 0 : HEAT.filter(f => flowNow >= f).length; if (heat > was || home && arc !== 'home') hit('crash', t, moon ? .06 : .12, 1.1); arc = home ? 'home' : ''; }
}
function schedule() { if (ac && ac.state === 'running') via(songOut, songEcho, count); }
function count() {
  const T = now(); roll(T); const g = get(song), L = g.bar || 16, d = 60 / (g.bpm * (g.take ? 1 : rush)) / 4; while (tellQ.length && tellQ[0][0] < T + 1) tellQ.shift()[1]();
  // If the phone stalled, skip the missed steps so the beat never drifts, and look further ahead from then on.
  if (next < T) { const k = Math.ceil((T + .03 - next) / d); if (!next || k > 64 && !g.take) next = T + .06; else { n += k; next += k * d; if (g.take) while (n >= g.end) n -= g.span; if (++late > 2) ahead = .34; } }
  while (next < T + ahead) {
    if (endAt && next > endAt - .01) { if (s4(n)) { beats.push(next); if (beats.length > 4) beats.shift(); } n++; next += d; continue; }
    const s = n % L, b = Math.floor(n / L); if (s === 0) level = want; else if (want > level && s % 4 === 0) level = want;
    const q = bendN > 0 ? d * bend : d; if (bendN > 0) bendN--; step(g, s, b % 8, (b >> 3) % 2, next + (s % 4 === 2 ? (g.swing || 0) * q : 0), q, L, b); n++; next += q; if (g.take && n >= g.end) n -= g.span;
  }
  if (g.take && reel) { reel.n = n; reel.next = next; }
}
// Moves a volume or filter smoothly, and only when it really changes, because phones choke on sixty changes a second.
function set(p, v, tau, t = now()) { if (!isFinite(v)) return; const o = sets.get(p); if (o != null && Math.abs(v - o) <= Math.max(Math.abs(o), Math.abs(v)) * .05) return; sets.set(p, v); p.setTargetAtTime(v, t, tau); }

// --- Effects that know the music ---
// The chord at any moment, including bars that have not been played yet, so a long effect can move with the song.
const chord = t => { const g = get(song); let c = 0; if (g.take) { if (endAt && t >= endAt - .03) return 0; let m = n + Math.floor((t - next) / six() + .05); if (m >= g.end) m -= g.span; else if (m < 0) m = 0; c = g.ch[Math.floor(m / g.half)] || 0; return c > 3 ? c - 7 : c; } for (const b of bars) if (b[0] <= t + .03) c = b[1]; if (next && !endAt && t >= next - .001) { const b = Math.floor((n + Math.floor((t - next) / six() + .05)) / (g.bar || 16)); c = g.plan ? g.plan[Math.min(b, g.plan.length - 1)].ch : part(g, b)[0][b % 8]; } return c > 3 ? c - 7 : c; };
// The first bar line at or after t.
const barLine = t => { if (!next) return t; const L = get(song).bar || 16, q = six(), u = next + ((L - n % L) % L) * q; return u + Math.ceil((t - u) / (L * q) - .01) * L * q; };
// The i-th note of the chord sounding now, in the tune's register.
const cn = (i, t) => { const g = get(song); return hz(deg(g, chord(t) + [0, 2, 4][((i % 3) + 3) % 3] + 7 * Math.floor(i / 3)) + top(g)); };
const k = d => hz(deg(get(song), d) + top(get(song)));
// The next slot on the beat grid: sixteenths split by `cut`.
const grid = (t, cut = 1) => { const q = six() / cut; if (!next) return t; const u = next - Math.floor((next - t - .004) / q) * q; return u - t > q ? t : u; };
const six = () => { const g = get(song); return 15 / (g.bpm * (g.take ? 1 : rush)); };
// Good moves in a row climb the chord; a slip starts again at the bottom.
// links is the same count without a ceiling: foley.js lets a long chain bloom. A time before the song began breaks the chain.
const combo = t => { if (t < 0) { chain = links = 0; chainT = -9; return 0; } links = t - chainT < 3 ? links + 1 : 0; chain = Math.min(links, 6); chainT = t; return chain; };
// A short dip never cuts a long one short, and nothing brings the song back over a tune that has the stage.
const duck = (t, v = .55, hold = .16) => { if (!volumes[1]) return; if (volumes[1] < 3 && out !== warnOut) v = 1 - (1 - v) * WARN[volumes[1]]; if (small) v = 1 - (1 - v) * .4; if (reel && reel.on) v = 1 - (1 - v) * .55; /* a recording ducks drums and all, so by less */ v = 1 - (1 - v) * FX_TRIM; if (tellG && t < tellEnd || t + hold < duckEnd) return; duckEnd = t + hold; musG.gain.setTargetAtTime(v, t, .01); musG.gain.setTargetAtTime(1, t + hold, .12); };
const ping = (f, t, len, vol, type = 'triangle') => { const a = tone(out, type, f, t, len, vol); const v = get(song).voice; if (v === 'glass') tone(out, 'sine', f * 3.01, t, len * .4, vol * .3, 0, 0, .002); else if (v === 'thunder') tone(out, 'sawtooth', f, t, len * .6, vol * .25, 0, 2600); return a; };
const run4 = (t, from, count, cut, vol, len) => { const u = grid(t, cut), q = six() / cut; for (let i = 0; i < count; i++) { const w = i ? u + i * q : Math.min(u, t + .06); ping(cn(from + i, w), w, len, vol); } };
// Each named move has its own short tune, always in the chord of the moment: steps up the chord, and lengths in half-sixteenths. It is shaped like the move.
const MOVE = { needle: [[6, 1], [1, 1], [6, 3]], silk: [[1, 1], [4, 3], [3, 1], [2, 1]], song: [[1, 1], [3, 1], [1, 1], [4, 1], [1, 1], [5, 2]], gold: [[3, 2], [4, 2], [6, 3]], cloud: [[1, 1], [2, 1], [4, 1], [5, 1], [7, 3]], star: [[3, 1], [5, 1], [3, 1], [1, 1], [3, 1], [6, 2]], chase: [[1, 1], [1, 1], [4, 1], [4, 1], [7, 3]], weave: [[1, 1], [3, 1], [2, 1], [4, 1], [3, 1], [5, 1], [7, 3]] }; let tune = '';
const phrase = (P, t) => { const q = six() / 2, u = grid(t, 2); let at = 0; P.forEach(([d, len], i) => { const w = i ? u + at * q : Math.min(u, t + .06); ping(cn(d, w), w, .16 + len * .1, .16); at += len; }); };
const zip = (t, v) => { hiss(out, t, .035, .2 * v, 6500, 'bandpass'); hiss(out, t + .01, .11, .42 * v, 6800, 'bandpass', 900); tone(out, 'sawtooth', 2100, t, .12, .12 * v, 520, 5200, .002); };
// The rare moves are answered: a rush of air, the same tune's last note thrown up an octave, and a chord that rings on.
const RARE = new Set(['cloud', 'star', 'chase', 'weave']);
const grand = (t, P) => { const u = grid(t, 2), q = six() / 2, at = u + P.reduce((a, b) => a + b[1], 0) * q; duck(t, .3, at - t + .5); hiss(out, u, at - u, .14, 700, 'bandpass', 6000); hit('kick', at, .4, 1, out); hit('crash', at, .24, 1, out); [3, 5, 7, 9].forEach((c, i) => { let f = cn(c, at); while (f > 2600) f /= 2; tone(out, i ? 'triangle' : 'sawtooth', f, at + i * .03, 1.5, .09, 0, i ? 0 : 2400, .004).connect(echo); }); };
const FX = {
  jump: t => { tone(out, 'triangle', 330, t, .13, .15, 620); hiss(out, t, .08, .05, 2500); ping(cn(2, t) / 2, t, .16, .08); },
  // Paper turning over twice in the wind, and then a hand.
  letter: t => { duck(t, .7, .3); const u = grid(t + .16, 2); [0, .055, .1, .15].forEach((w, i) => hiss(out, t + w, .05, .24 - i * .03, 2400 + (i % 2) * 1700, 'bandpass', 3600 - (i % 2) * 1500)); hit('clap', u, .12, 1.5, out); ping(cn(4, u), u, .18, .15, 'sine'); ping(cn(6, u), u + six() / 2, .45, .17, 'sine'); },
  hop: t => { tone(out, 'triangle', 520, t, .14, .17, 980); ping(cn(4, t), t + .02, .16, .08, 'sine'); },
  dash: t => { hiss(out, t, .26, .26, 900, 'bandpass', 4200); tone(out, 'sawtooth', 220, t, .2, .1, 1200, 3000); ping(cn(5, t), grid(t, 2), .2, .12); },
  land: t => { tone(out, 'sine', 170, t, .1, .26, 70); hiss(out, t, .06, .08, 900, 'lowpass'); },
  clean: t => { const c = combo(t), u = grid(t, 2); hiss(out, t, .25, .11, 3000); tone(out, 'sine', 220, t, .1, .18, 90); ping(cn(c, t), t, .2, .14); ping(cn(c + 1, t), u, .22, .12); ping(cn(c + 2, t), u + six() / 2, .28, .11); },
  vault: t => { hiss(out, t, .1, .12, 1200, 'bandpass'); tone(out, 'triangle', 240, t, .09, .1, 330); },
  bounce: t => { const c = combo(t); tone(out, 'triangle', 200, t, .26, .3, 760); ping(cn(c + 1, t), t + .02, .25, .13); ping(cn(c + 3, t), grid(t + .04), .3, .1); },
  stomp: t => { const c = combo(t); tone(out, 'triangle', 400, t, .18, .22, 900); hiss(out, t, .16, .1, 4000); ping(cn(c + 2, t), t, .22, .14); ping(cn(c + 4, t), grid(t + .04), .24, .09); },
  // Last-moment timing rings a bell that climbs, and brings a second voice into the tune for a while.
  // On a landing it also opens a held chord over a knock on wood, and the band holds its breath. Nothing ordinary has a chord in it.
  perfect: t => { if (t - (recent.clean ?? -1) < .05) { duck(t, .4, .22); hit('wood', t, .3, .8, out); [3, 5, 7].forEach((c, i) => { let f = cn(c, t); while (f > 1700) f /= 2; tone(out, 'triangle', f, t + .012, .95, .085 - i * .012, 0, 0, .004).connect(echo); }); }
    sweet = t - sweetT < 5 ? Math.min(sweet + 1, 6) : 0; sweetT = t; shine = t + 32 * six(); let f = cn(3 + sweet, t), h = cn(5 + sweet, t); if (f > 2400) f /= 2; if (h > 4800) h /= 2; tone(out, 'sine', f * 2, t, .5, .13, 0, 0, .002); tone(out, 'sine', f * 5.4, t, .12, .03, 0, 0, .002); ping(h, grid(t + .03, 2), .4, .1, 'sine'); },
  move: t => { duck(t, .5, .3); const u = grid(t); shine = t + (RARE.has(tune) ? 96 : 48) * six(); phrase(MOVE[tune] || MOVE.weave, t); if (RARE.has(tune)) return grand(t, MOVE[tune]); [0, 1, 2].forEach(i => tone(out, 'sawtooth', cn(i, t), u + 2 * six(), .8, .05, 0, 2800).connect(echo)); hit('crash', u + 2 * six(), .14, 1, out); },
  tick: t => { tone(out, 'square', 990, t, .05, .05); }, lost: t => { [5, 3, 1].forEach((d, i) => ping(k(d), t + i * .11, .3, .13)); },
  gust: t => { duck(t, .6, .25); hiss(out, t, .55, .35, 700, 'bandpass', 2200); tone(out, 'triangle', 170, t, .6, .2, 700); },
  launch: t => { hiss(out, t, .3, .16, 900, 'bandpass', 2400); tone(out, 'triangle', 260, t, .25, .12, 520); ping(cn(1, t), grid(t, 2), .3, .09); },
  draft: t => { hiss(out, t, .6, .17, 700, 'bandpass', 2600); ping(cn(2, t), grid(t), .5, .07, 'sine'); },
  tail: t => { duck(t, .7, .2); hiss(out, t, .8, .24, 500, 'bandpass', 3600); run4(t, 1, 4, 2, .09, .3); },
  hook: t => { const c = combo(t); hiss(out, t, .05, .16, 5200); tone(out, 'square', 1240, t, .05, .05, 980); ping(cn(c + 1, t), t, .4, .15); ping(cn(c + 2, t), grid(t, 2), .3, .1); },
  off: t => { hiss(out, t, .3, .15, 1000, 'bandpass', 3000); tone(out, 'triangle', cn(1, t) / 2, t, .22, .14, cn(1, t)); },
  ring: t => { combo(t); duck(t, .4, .2); tone(out, 'sawtooth', 200, t, .4, .1, 1400, 2400); hiss(out, t, .35, .14, 1200, 'bandpass', 5000); run4(t, 0, 6, 2, .18, .3); },
  light: t => { [7, 9, 11].forEach((d, i) => ping(k(d), t + i * .05, .4, .18)); tone(out, 'sine', k(14), t + .15, .6, .1); },
  wick: t => { duck(t, .5, .25); [4, 7, 9, 11, 14].forEach((d, i) => ping(k(d), t + i * .055, .5, .17)); tone(out, 'sine', k(16), t + .28, .7, .09); },
  card: t => [7, 11, 9, 14].forEach((d, i) => ping(k(d), t + i * .09, .4, .17)),
  hoop: t => { combo(t); run4(t, 2, 4, 2, .17, .4); },
  // A near miss is over before you know it: the band catches its breath, something whips past your ear and drops in pitch, and one tiny high note says you got away with it.
  skim: t => { combo(t); duck(t, .3, .13); zip(t, 1); let f = cn(6, t) * 2; if (f > 4200) f /= 2; tone(out, 'sine', f, t + .13, .2, .13, 0, 0, .002); },
  close: t => { duck(t, .5, .1); zip(t, .7); },
  chime: t => { duck(t, .6, .2); const u = grid(t, 2), q = six() / 2; [7, 5, 6, 4, 3, 2].forEach((c, i) => { const f = cn(c, t); tone(out, 'sine', f, i ? u + i * q : t, 1.1, .1, 0, 0, .002).connect(echo); tone(out, 'sine', f * 2.76, i ? u + i * q : t, .3, .03, 0, 0, .002); }); },
  rouse: t => ping(cn(combo(t) + 1, t), grid(t, 2), .35, .08, 'sine'),
  swarm: t => { hiss(out, t, .7, .1, 1800, 'bandpass', 5200); run4(t, 2, 6, 2, .1, .35); }, unswarm: t => { hiss(out, t, .35, .13, 4200, 'bandpass', 1500); run4(t, 4, 3, 2, .11, .3); },
  thorn: t => { combo(t); tone(out, 'sawtooth', 150, t, .22, .16, 520, 1800); hiss(out, t, .06, .14, 3000); ping(cn(3, t), t + .03, .2, .13); },
  hit: t => { chain = 0; chainT = -9; duck(t, .3, .22); hiss(out, t, .2, .3, 700, 'lowpass'); tone(out, 'square', 240, t, .2, .1, 90, 1200); tone(out, 'triangle', 330, t, .18, .16, 150); },
  fall: t => { chain = 0; chainT = -9; tone(out, 'triangle', 520, t, .5, .22, 110); hiss(out, t, .4, .12, 800, 'bandpass'); },
  again: t => { ping(cn(0, t), t, .2, .13); ping(cn(2, t), grid(t, 2), .3, .11); }, saved: t => FX.gust(t), noring: t => tone(out, 'square', 220, t, .1, .06, 150),
  crack: t => { hiss(out, t, .07, .16, 2200, 'bandpass'); hiss(out, t + .09, .05, .12, 1800, 'bandpass'); },
  beacon: t => { const u = grid(t); ping(cn(1, t), t, .5, .1, 'sine'); ping(cn(3, t), u, .7, .12, 'sine'); ping(cn(5, t), u + six(), .7, .09, 'sine'); },
  level: t => { const u = grid(t); hit('crash', u, .13, 1, out); run4(t, 0, 4, 2, .1, .25); },
  rival: t => { duck(t, .5, .35); const u = grid(t); [0, 0, 1, 2, 4].forEach((c, i) => ping(cn(c + 1, t), u + [0, 1, 2, 3, 5][i] * six(), i > 3 ? .7 : .18, .17)); hit('crash', u + 5 * six(), .12, 1, out); },
  done: t => { duck(t, .5, .4); [0, 4, 7, 9, 11, 14].forEach((d, i) => ping(k(d), t + i * .1, .7, .18)); hit('crash', t, .14, 1, out); },
  deliver: t => ping(k([7, 8, 9, 11, 13, 14][FX.i++ % 6]), t, .5, .2), i: 0,
  // Thunderworks: cannons, magnets, rods and plates. Small phone speakers lose anything low, so every thump has a voice above 300 as well.
  load: t => { hit('anvil', t, .3, .6, out); tone(out, 'triangle', 420, t, .16, .22, 210); hiss(out, t + .05, .3, .05, 1400, 'bandpass', 3800); ping(cn(0, t), grid(t, 2), .18, .08); },
  boom: t => { combo(t); duck(t, .35, .24); hit('kick', t, .5, .8, out); tone(out, 'triangle', 520, t, .34, .26, 120); hiss(out, t, .4, .26, 1800, 'lowpass', 300); run4(t, 0, 5, 2, .15, .35); hit('crash', t, .1, 1.1, out); },
  fizz: t => { chain = 0; chainT = -9; hiss(out, t, .4, .14, 2600, 'bandpass', 500); [0, 1, 2].forEach(i => tone(out, 'triangle', 480 - i * 90, t + i * .09, .1, .13, 330 - i * 80)); },
  swap: t => { const c = combo(t); hit('anvil', t, .13, 1.25, out); tone(out, 'square', 180, t, .07, .05, 720, 2600); ping(cn(c + 2, t), t, .14, .12); ping(cn(c + 1, t), grid(t, 2), .16, .08); },
  stick: t => { hit('anvil', t, .32, .8, out); tone(out, 'triangle', 300, t, .12, .24, 460); tone(out, 'sawtooth', cn(0, t) / 2, t + .03, .5, .07, 0, 900, .05); ping(cn(2, t), grid(t, 2), .24, .1); },
  drop: t => { hit('anvil', t, .08, 1.5, out); tone(out, 'triangle', 640, t, .16, .14, 330); ping(cn(1, t), t, .14, .07); },
  bolt: t => { hiss(out, t, .16, .2, 3000, 'bandpass', 6500); tone(out, 'sawtooth', 500, t, .14, .11, 2600, 5200); ping(cn(3, t), t, .16, .14); },
  strike: t => { const c = combo(t); duck(t, .6, .14); hiss(out, t, .22, .26, 5200, 'bandpass', 700); hit('anvil', t, .2, 1, out); ping(cn(c + 2, t), t, .36, .2); ping(cn(c + 4, t), grid(t, 2), .34, .14); },
  // Old Thrum's heart starts: two beats, a breath, two more, and the whole chord comes up under them.
  thrum: t => { const u = grid(t), q = six(), B = barLine(u + 6 * q), L = get(song).bar || 16; duck(t, .3, B - t + .8); for (const [w, v] of [[u, .5], [u + 2 * q, .34], [B, .55], [B + 2 * q, .38]]) { hit('kick', w, v, 1, out); tone(out, 'triangle', 420, w, .16, v * .4, 140); }
    [0, 2, 3, 4, 5].forEach((c, i) => tone(out, 'sawtooth', cn(c, B) / (i ? 1 : 2), B, L * q, .055, 0, 3400, 5 * q).connect(echo)); [3, 5, 6, 8].forEach((c, i) => ping(cn(c, B), B + (6 + i) * q, i > 2 ? .8 : .24, .15)); hit('crash', B + 9 * q, .16, 1, out); },
  // The giants. Heard as the courier passes through what they left behind; Mossback is heard in person.
  whale: t => { duck(t, .6, 1.2); const f = cn(0, t) / 2, h = cn(1, t) / cn(0, t), v = cn(2, t) / cn(0, t); for (const [w, a, b, len, vol] of [[0, 1, v, 1.2, .21], [1, v, h, 1.3, .19], [2, v * 2, h * 2, .9, .06]]) { tone(out, 'sine', f * a, t + w, len, vol, f * b, 0, .3).connect(echo); tone(out, 'triangle', f * a * 2, t + w, len, vol * .45, f * b * 2, 0, .34).connect(echo); } },
  skin: t => { const u = grid(t, 2), q = six() / 2; [3, 5, 7, 8, 9, 8, 10, 11, 12].forEach((c, i) => { const f = cn(c, i ? u + i * q : t); if (f > 3600) return; tone(out, 'sine', f, i ? u + i * q : t, .9, .07, 0, 0, .002).connect(echo); tone(out, 'sine', f * 1.007, i ? u + i * q : t, .9, .05, 0, 0, .002); if (i % 3 === 0) tone(out, 'sine', f * 2.76, u + i * q, .25, .02, 0, 0, .002); }); hiss(out, t, .9, .04, 6000, 'bandpass', 9000); },
  pipe: t => { duck(t, .75, .8); const u = grid(t), q = six(); const B = barLine(t + .3), part = B < t + 1.5 ? [[t, B - t + .1], [B, 1.3]] : [[t, 1.7]]; for (const [w, len] of part) [[0, .5], [2, 1], [1, 1]].forEach(([c, o]) => { tone(out, 'sawtooth', cn(c, w) * o, w, len, .06, 0, 1300, len * .26); tone(out, 'triangle', cn(c, w) * o * 1.005, w, len, .07, 0, 0, len * .26); }); for (const w of [4, 6]) { tone(out, 'triangle', 360, u + w * q, .14, .15, 130); hit('anvil', u + w * q, .05, .5, out); } },
  antler: t => { const q = six(), u = grid(t, 2); [[0, 5], [1.5, 7], [2, 6], [3.5, 9], [5, 7], [5.5, 8], [7, 6], [8.5, 10], [9, 8], [11, 9]].forEach(([w, c], i) => { const f = cn(c, u + w * q); if (f < 4200) tone(out, 'sine', f, u + w * q, .5 + (i % 3) * .15, .085, f * 1.012, 0, .03).connect(echo); }); tone(out, 'triangle', cn(1, t), t, 1.5, .06, 0, 0, .4).connect(echo); },
  // One of Maren's old posts: the first line of her tune, in the key of the road. The fifth note is a bell.
  old: t => { duck(t, .55, 1); const u = grid(t), q = six(); [[0, 2, 3], [2, 1, 2], [3, 3, 4], [6, 2, 3]].forEach(([w, c, l]) => breath(cn(c, u + w * q), u + w * q, l * q * 1.15, .13)); bell(cn(4, u + 8 * q), u + 8 * q, .13); },
  lamp: t => { tone(out, 'sine', k(7), t, 1.6, .13, 0, 0, .01).connect(echo); tone(out, 'sine', k(14), t + .02, .9, .045, 0, 0, .004).connect(echo); }, morning: t => { run4(t, 1, 5, 1, .1, .5); tone(out, 'sine', k(14), grid(t) + 5 * six(), 1.2, .07, 0, 0, .004).connect(echo); },
  dropped: t => { duck(t, .5, .4); [5, 4, 2, 0].forEach((c, i) => ping(cn(c, t), t + i * .1, i > 2 ? .5 : .16, .12 - i * .012)); tone(out, 'triangle', 380, t, .12, .15, 170); },
  smash: t => { duck(t, .5, .4); hiss(out, t, .3, .2, 5000); for (let i = 0; i < 7; i++) hit('glass', t + i * i * .012, .16 - i * .017, [1, 1.31, .84, 1.52, 1.13, .71, 1.77][i], out); [4, 2, 0].forEach((c, i) => ping(cn(c, t), t + .16 + i * .11, .3, .1)); },
  bravo: t => { duck(t, .55, .4); run4(t, 2, 4, 2, .14, .3); const u = grid(t, 2) + 2 * six(); [3, 5, 6].forEach(c => ping(cn(c, t), u, .6, .09)); for (let i = 0; i < 6; i++) hit('clap', u + i * six() / 2, .1 - i * .012, 1 + (i % 2) * .12, out); },
  // Rockets. The warning has to cut through anything on a small speaker: two rising pips, the second on the beat grid.
  rocketwarn: t => { duck(t, .5, .34); const u = grid(t + .07, 2); let lo = 0; [[t, 4], [u, 6]].forEach(([w, c]) => { let f = cn(c, w); while (f < Math.max(900, lo * 1.1)) f *= 2; lo = f; tone(out, 'square', f, w, .17, .15, 0, 6500, .002); tone(out, 'triangle', f, w, .2, .27, 0, 0, .002); }); },
  rocket: t => { hiss(out, t, .16, .24, 700, 'bandpass', 3400); hiss(out, t + .12, .42, .34, 3400, 'bandpass', 420); tone(out, 'sawtooth', 880, t + .04, .46, .13, 230, 2600, .06); },
  burst: t => { const c = combo(t); duck(t, .5, .14); hit('kick', t, .32, 1.3, out); hiss(out, t, .22, .2, 2600, 'lowpass', 500); tone(out, 'triangle', 640, t, .18, .25, 190); ping(cn(c + 2, t), t + .02, .24, .18); const u = grid(t + .04, 2); ping(cn(c + 4, u), u, .26, .12); hit('glass', t + .03, .07, 1.4, out); },
  // The thief. A tiptoe with a hiccup in it, off the beat.
  thief: t => { duck(t, .45, .6); const u = grid(t, 2), q = six(); [[0, 4, 1], [1, 3, 1], [1.5, 4, 1], [3, 5, 1], [3.5, 2, 1], [5, 6, 0]].forEach(([w, c, dry], i) => { const at = i ? u + w * q : t, f = cn(c, at); tone(out, 'square', f, at, dry ? .09 : .26, .07, dry ? f * .94 : f * 1.5, 3800, .003); tone(out, 'triangle', f, at, dry ? .11 : .28, .16, dry ? f * .94 : f * 1.5, 0, .003); }); },
  thiefnear: t => { const u = grid(t, 2), q = six() / 2; [3, 5, 3, 5].forEach((c, i) => { const w = i ? u + i * q : t; ping(cn(c, w), w, .12, .14 + i * .015); }); },
  thiefcaught: t => { duck(t, .35, .9); const u = grid(t), q = six(); [[0, 2], [1, 2], [2, 4], [3, 5]].forEach(([w, c]) => ping(cn(c, u + w * q), u + w * q, .16, .17)); const e = u + 4 * q; for (const c of [3, 4, 5, 6]) { tone(out, 'sawtooth', cn(c, e), e, .7, .045, 0, 3400, .01).connect(echo); ping(cn(c, e), e, .8, .08); } hit('crash', e, .15, 1, out); ping(cn(8, e + 2 * q), e + 2 * q, .6, .1, 'sine'); },
  thiefaway: t => { duck(t, .65, .3); const u = grid(t, 2), q = six(); [[0, 4, .14], [1, 2, .14], [2.5, 3, .3]].forEach(([w, c, len], i) => { const at = i ? u + w * q : t; ping(cn(c, at), at, len, .12); }); },
  // Four pick-ups, told apart by shape: the bubble wobbles up, the comet tears past, the lodestar pulls to one note, the wings flutter.
  // The giants that chase. Huge and out of breath, never cruel: a roar that bends up like a question, a thing sailing over, a soft bump, and the best win in the game.
  // The roar turns over at TURN, and a chase's recording waits for just that moment, so its first beat falls there.
  giant: t => { roarT = t; duck(t, .3, 1.1); const f = cn(0, t) / 2; for (const [w, a, b, len, v] of [[0, 1, 1.5, .5, .24], [TURN, 1.5, .75, .95, .22]]) { tone(out, 'sawtooth', f * a, t + w, len, v * .5, f * b, 1500, .07).connect(echo); tone(out, 'triangle', f * a * 2, t + w, len, v, f * b * 2, 0, .07); tone(out, 'sine', f * a * 1.01, t + w, len, v, f * b, 0, .07); } hiss(out, t, 1.2, .16, 1100, 'bandpass', 380); hit('kick', t, .5, .7, out); hit('kick', t + TURN, .35, .7, out); },
  giantthrow: t => { duck(t, .6, .3); hiss(out, t, .22, .2, 500, 'bandpass', 2600); tone(out, 'triangle', 330, t, .3, .2, 990, 0, .01); tone(out, 'sine', 1500, t + .3, .72, .12, 420, 0, .05).connect(echo); hiss(out, t + .3, .7, .06, 3200, 'bandpass', 700); },
  giantbump: t => { duck(t, .25, .8); hit('kick', t, .55, .65, out); tone(out, 'triangle', 400, t, .32, .28, 120, 0, .004); hiss(out, t, .3, .14, 1000, 'lowpass', 240); tone(out, 'sine', 300, t + .16, .3, .16, 520, 0, .03); const u = grid(t + .34), q = 2 * six(); [3, 1].forEach((c, i) => { const w = u + i * q; ping(cn(c, w), w, i ? .6 : .2, .1); }); },
  // Right behind you: a hot breath rushing past, low and falling where a thrown thing whistles, and one short note. It is over before a throw could land, and gives way to one just thrown.
  giantnear: t => { const v = t - (recent.giantthrow ?? -9) < .5 ? .5 : 1, w = t + .05; duck(t, .6, .1); hiss(out, t, .22, .5 * v, 2400, 'bandpass', 700); tone(out, 'sawtooth', 300, t, .16, .12 * v, 130, 1500, .012); const f = near1(cn(1, w), 1500); tone(out, 'triangle', f, w, .21, .2 * v, 0, 0, .004); tone(out, 'sine', f * 2, w, .12, .05 * v, 0, 0, .002); },
  giantpast: t => { if (before) shake(); duck(t, .28, 2.2); const u = grid(t), q = six(), f = cn(0, t) / 2; tone(out, 'triangle', f * 3, t, 1.5, .16, f, 0, .2).connect(echo); hiss(out, t, 1.6, .16, 500, 'bandpass', 5000);
    [[0, 1], [1, 2], [2, 3], [4, 4], [5, 5], [6, 6], [8, 7]].forEach(([w, c]) => ping(cn(c, u + w * q), u + w * q, w > 7 ? 1.4 : .24, .17)); for (const [w, len, v] of [[4, .5, .04], [8, 1.8, .055]]) for (const c of [2, 3, 4, 5]) tone(out, 'sawtooth', cn(c, u + w * q), u + w * q, len, v, 0, 3600, .012).connect(echo);
    for (const [w, v] of [[4, .4], [8, .55]]) { hit('kick', u + w * q, v, 1, out); hit('crash', u + w * q, v * .34, 1, out); } [8, 9, 10, 11].forEach((c, i) => { const w = u + (10 + i) * q, h = cn(c, w); if (h < 3800) tone(out, 'sine', h, w, .7, .08, 0, 0, .002).connect(echo); }); if (own(CALLS, beast)) speak(beast, 'won', u + 16 * q, q); },
  giantaway: t => { duck(t, .5, .5); const u = grid(t, 2), q = six(); [[0, 1], [.5, 3], [1, 4], [2, 6], [3, 8]].forEach(([w, c], i) => { const at = i ? u + w * q : t; ping(cn(c, at), at, i > 2 ? .8 : .2, .15); }); hiss(out, t, .7, .08, 700, 'bandpass', 4200); },
  giantcaught: t => { duck(t, .3, .9); hit('kick', t, .5, .7, out); tone(out, 'triangle', 360, t, .3, .24, 90); hiss(out, t, .4, .12, 1100, 'lowpass', 240); [3, 1, 0].forEach((c, i) => { const w = t + .25 + i * .22; ping(cn(c, w), w, i > 1 ? .7 : .22, .1); }); },
  power1: t => { duck(t, .55, .3); [0, 1, 2, 3].forEach(i => { const w = t + i * .085, f = cn(1 + i, w); tone(out, 'sine', f * .72, w, .13, .19, f * 1.25, 0, .004); }); tone(out, 'sine', cn(5, t + .34), t + .34, .5, .12, 0, 0, .01).connect(echo); },
  power2: t => { duck(t, .45, .4); hiss(out, t, .5, .2, 700, 'bandpass', 6800); tone(out, 'sawtooth', 240, t, .42, .1, 1900, 4200); const u = grid(t, 4), q = six() / 4; for (let i = 0; i < 8; i++) { const w = u + i * q; ping(cn(1 + i, w), w, .1, .1); } hit('crash', u + 8 * q, .11, 1.2, out); },
  power3: t => { duck(t, .5, .45); hit('anvil', t, .16, 1.5, out); const u = grid(t, 2), q = six(); [[0, 1], [0, 7], [1, 2], [1, 6], [2, 3], [2, 5], [3, 4]].forEach(([w, c]) => ping(cn(c, u + w * q), u + w * q, w > 2 ? .8 : .16, w > 2 ? .2 : .1, 'sine')); tone(out, 'triangle', cn(4, u + 3 * q) / 2, u + 3 * q, .7, .09, 0, 0, .02).connect(echo); },
  power4: t => { duck(t, .55, .35); for (let i = 0; i < 7; i++) { const w = t + i * .06; tone(out, 'sine', cn(i % 2 ? 6 : 4 + (i > 3 ? 1 : 0), w), w, .1, .12, 0, 0, .008).connect(echo); hiss(out, w, .045, .05, 3000, 'bandpass'); } breath(cn(7, t + .44), t + .44, .6, .12); },
  powerout: t => { const u = grid(t, 1), q = six(); [5, 4, 3].forEach((c, i) => { const w = i ? u + i * 2 * q : t; tone(out, 'triangle', cn(c, w), w, .16, .21 - i * .03, 0, 0, .003); tone(out, 'square', cn(c, w), w, .06, .03, 0, 4000, .003); }); },
  // A rocket that hit you: a dull bang and two notes down, where a smashed one rings upwards.
  struck: t => { duck(t, .35, .3); hit('kick', t, .42, .8, out); hiss(out, t, .3, .24, 1500, 'lowpass', 300); tone(out, 'triangle', 520, t, .26, .24, 110, 0, .003); [2, 0].forEach((c, i) => { const w = t + .12 + i * .13; tone(out, 'triangle', cn(c, w), w, .22, .13, 0, 1800, .004); }); },
  pop: t => { duck(t, .5, .2); tone(out, 'sine', 420, t, .07, .3, 1500, 0, .002); hiss(out, t, .05, .2, 2200); for (let i = 0; i < 4; i++) tone(out, 'sine', cn(6 - i, t) * 1.5, t + .05 + i * .035, .1, .07 - i * .01, cn(6 - i, t) * 1.9, 0, .003); const u = grid(t + .1, 2); ping(cn(3, u), u, .35, .11); },
  // The postcard album. Paper first, then a little of the tune's own chord. A card slides in and is patted flat. A page is lifted and laid down. A kept card comes up on two soft bells.
  // The prize waits for the card that won it to go in, so the two can be asked for together.
  cardin: t => { hiss(out, t, .13, .2, 1500, 'bandpass', 4200); hit('wood', t + .13, .16, .8, out); tone(out, 'triangle', 420, t + .13, .07, .1, 300, 0, .002); [2, 4].forEach((c, i) => tone(out, 'sine', near1(cn(c, t + .17), 1100 + i * 350), t + .17 + i * .08, .3, .07, 0, 0, .003).connect(echo)); },
  page: t => { hiss(out, t, .12, .22, 2600, 'bandpass', 5200); hiss(out, t + .09, .1, .28, 3600, 'bandpass', 1300); hit('wood', t + .17, .1, 1.3, out); },
  cardout: t => { hiss(out, t, .08, .14, 1800, 'bandpass', 4800); [1, 3].forEach((c, i) => tone(out, 'sine', near1(cn(c, t), 880 + i * 330), t + .04 + i * .07, .42, .062 - i * .01, 0, 0, .006).connect(echo)); },
  prize: t => { const u = t + .3; [2, 3, 4, 6].forEach((c, i) => { const w = u + i * .09, f = near1(cn(c, w), 780 + i * 260), last = i > 2; tone(out, 'triangle', f, w, last ? .75 : .2, .1, 0, 0, .003).connect(echo); tone(out, 'sine', f * 2, w, last ? .5 : .12, .035, 0, 0, .002); }); for (let i = 0; i < 4; i++) hiss(out, u + .3 + i * .07, .05, .035, 5200 + i * 500, 'bandpass'); },
  tap: t => tone(out, 'triangle', 700, t, .05, .1, 500), buy: t => [2, 4, 7, 9].forEach((d, i) => ping(k(d), t + i * .06, .25, .16)), grow: t => [0, 2, 4, 7, 9, 11, 14].forEach((d, i) => ping(k(d), t + i * .08, .8, .14))
};
// Outrun the Hush. It takes sound away: while it is close the song sinks under it and the drums thin out. pull is how far, from 0 to 1.
let pull = 0, chasing = false, racing = false; const SOFT = .35, FIRM = .55, CALM = .62, LIFT = 1.25; // racing: a course with rockets, where the band waits for something to happen
const HUSH = {
  go(t) { duck(t, .35, .5); hiss(out, t, 1.1, .12, 1600, 'bandpass', 260); for (const [w, c] of [[0, 2], [.32, 1], [.64, 0]]) tone(out, 'triangle', cn(c, t + w) / 2, t + w, .5, .13, 0, 700, .04); },
  close(t) { pull = Math.max(pull, .6); duck(t, .3, .35); tone(out, 'triangle', 420, t, .55, .17, 150, 0, .03); hiss(out, t, .6, .1, 1300, 'bandpass', 240); },
  clear(t) { pull = 0; const u = grid(t, 2), q = six() / 2; [2, 4, 6].forEach((c, i) => { const w = i ? u + i * q : t; ping(cn(c, w), w, i > 1 ? .7 : .22, .13); }); tone(out, 'sine', cn(6, u + 2 * q) * 2, u + 2 * q, .8, .045, 0, 0, .003).connect(echo); hiss(out, t, .4, .06, 900, 'bandpass', 5200); },
  // Never a scolding: three soft steps down to the home of the chord, and the song comes back by itself.
  caught(t) { pull = 0; chasing = false; duck(t, .3, 1); hiss(out, t, .9, .09, 900, 'bandpass', 220); [4, 2, 0].forEach((c, i) => { const w = t + .12 + i * .26; breath(cn(c, w), w, i > 1 ? 1 : .34, .12); }); },
  // Waits for the last chord of the ride, then answers it.
  away(t) { pull = 0; chasing = false; const q = six(), u = endAt > t ? endAt + 6 * q : grid(t); [[0, 7], [1, 9], [2, 11], [4, 14]].forEach(([w, d]) => { ping(k(d), u + w * q, w > 3 ? 1.1 : .24, .15); }); for (const d of [9, 11]) ping(k(d), u + 4 * q, .9, .08); hit('crash', u + 4 * q, .1, 1.1, out); }
};
// Maren's voice: a breathy flute, and a bell for the note she always held back.
function breath(f, t, len, vol, to = out) { const a = tone(to, 'sine', f, t, len, vol, 0, 0, .03); if (to === out) a.connect(echo); tone(to, 'triangle', f, t, len * .9, vol * .45, 0, 0, .04); hiss(to, t, .09, vol * .14, 2400, 'bandpass'); }
function bell(f, t, vol, to = out) { for (const [m, len, v] of [[1, 1.8, 1], [2, 1.1, .4], [2.76, .5, .22], [5.4, .16, .1]]) if (f * m < 7000) { const a = tone(to, 'sine', f * m, t, len, vol * v, 0, 0, .002); if (to === out) a.connect(echo); } }
// Her whole tune: four lines of scale steps in D major with lengths in quarter seconds. Each line ends on its fifth note, the bell. The last line is the way home.
const AIR = [[[4, 3], [5, 1], [7, 2], [4, 2], [2, 4]], [[4, 3], [5, 1], [7, 2], [9, 2], [8, 4]], [[9, 3], [8, 1], [7, 2], [5, 2], [4, 4]], [[4, 3], [2, 1], [4, 2], [8, 2], [7, 7]]], AIRCH = [[0, 5], [0, 4], [5, 2], [0, 4, 0]];
const RIVALS = {
  // Steps up the chord and lengths in half-sixteenths. Brisk whistles, Mallow drifts, Wren says as little as possible.
  brisk: { go: [[1, 2], [1, 1], [2, 1], [3, 2], [2, 2], [4, 4]], up: [[2, 1], [3, 1], [5, 3]], down: [[4, 1], [3, 1], [1, 3]], sing(f, t, len, v = 1, to = out) { tone(to, 'triangle', f, t, len * .7, .17 * v); tone(to, 'square', f * 2, t, .07, .03 * v, 0, 5000); } },
  mallow: { go: [[2, 3], [4, 3], [3, 2], [5, 3], [4, 5]], up: [[3, 2], [5, 2], [6, 4]], down: [[5, 2], [4, 2], [2, 4]], sing(f, t, len, v = 1, to = out) { for (const [m, l, q, a] of [[1, 1.8, .14, .04], [2.005, 1.2, .05, .05]]) { const n = tone(to, 'sine', f * m, t, len * l, q * v, 0, 0, a); if (to === out) n.connect(echo); } } },
  // Anyone else, such as a friend: a call with room left for an answer.
  friend: { go: [[1, 2], [3, 2], [2, 2], [4, 6]], up: [[3, 1], [4, 1], [6, 3]], down: [[4, 2], [3, 1], [2, 3]], sing(f, t, len, v = 1, to = out) { if (to === out) ping(f, t, len, .16 * v); else tone(to, 'triangle', f, t, len, .16 * v); const n = tone(to, 'sine', f * 2, t, len * .6, .05 * v); if (to === out) n.connect(echo); } },
  wren: { go: [[3, 6], [2, 2], [4, 6]], up: [[4, 3], [5, 4]], down: [[3, 3], [2, 4]], sing(f, t, len, v = 1, to = out) { breath(f, t, len * 1.5, .115 * v, to); } }
};
// Arrivals: what each doorstep does with the light. Everything is in the last chord of the ride, starts half a second after the firework, when the drawing moves, and is over before the card opens.
// A door is [kind, height]; the scene is given its start and how many lights came home, 1 to 6, so a full lantern sounds fuller.
const DOORS = {
  wood: (t, h) => { tone(out, 'triangle', 520 * h, t, .08, .32, 330 * h, 0, .002); hiss(out, t, .045, .24, 1700 * h, 'bandpass'); tone(out, 'sawtooth', 460 * h, t + .1, .24, .07, 620 * h, 2600, .05); },
  cloth: t => { hiss(out, t, .14, .34, 900, 'bandpass', 2600); hiss(out, t + .14, .2, .26, 2600, 'bandpass', 900); },
  metal: (t, h) => { for (let i = 0; i < 7; i++) hiss(out, t + i * .05, .035, .3 - i * .018, (1700 + i * 170) * h, 'bandpass'); tone(out, 'square', 520 * h, t + .37, .08, .12, 380 * h, 2600, .002); },
  glass: (t, h) => { tone(out, 'sine', 1900 * h, t, .12, .17, 0, 0, .002); hiss(out, t + .02, .24, .17, 2600, 'bandpass', 4200); },
  hush: t => { tone(out, 'triangle', 440, t, .08, .12, 330, 0, .008); hiss(out, t + .32, .28, .07, 3800, 'bandpass', 3000); }
};
const each = (n, f) => { for (let i = 0; i < n; i++) f(i); }, UP = [4, 7, 9, 11, 14, 16], twinkle = (d, t, v = .1) => { tone(out, 'sine', k(d), t, .3, v, 0, 0, .004).connect(echo); if (k(d) < 2400) tone(out, 'sine', k(d) * 2, t, .1, v * .35, 0, 0, .004); }, glass = (f, t, v) => { tone(out, 'sine', f, t, .9, v, 0, 0, .003).connect(echo); tone(out, 'sine', f * 2.76, t, .3, v * .3, 0, 0, .002); }, slide = (a, b, t, len, v, type = 'sine') => tone(out, type, k(a), t, len, v, k(b), 0, .03);
const SCENES = {
  light: [['wood', 1.3], (t, n) => each(n * 2, i => twinkle([7, 11, 9, 14, 11, 16][i % 6], t + i * .11 + (i % 3) * .02, .115))],
  dew: [['wood', .9], (t, n) => { each(n, i => chink(out, d => k(d - 7), t + i * .13 + (i % 2) * .03, .14)); hiss(out, t, 1, .07, 3200, 'bandpass', 5200); }],
  fork: [['cloth'], (t, n) => each(n, i => { const w = t + i * .2, d = UP[i % 3 + 1]; tone(out, 'triangle', k(d - 3), w, .17, .18, k(d)); tone(out, 'triangle', k(d), w + .17, .09, .14, 0, 0, .002); })],
  moth: [['hush'], t => [[9, 0], [7, .4], [4, .8]].forEach(([d, a]) => tone(out, 'sine', k(d), t + .1 + a, .6, .06, 0, 0, .09))],
  bough: [['wood', .8], t => { bell(k(7), t, .16); bell(k(4), t + .75, .1); }],
  fall: [['cloth'], (t, n) => { hiss(out, t, .55, .14, 600, 'bandpass', 2400); [0, .16, .3].forEach((a, i) => [7, 9, 11].slice(0, 1 + Math.ceil(n / 3)).forEach(d => tone(out, 'triangle', k(d) * .94, t + .35 + a, i > 1 ? .5 : .1, .09, k(d), 0, .015))); }],
  line: [['wood', 1], t => { each(6, i => hiss(out, t - .5 + i * (.1 + i * .012), .035, .08, 1300, 'bandpass')); [0, .22].forEach(a => { tone(out, 'sine', k(14), t + .1 + a, .8, .13, 0, 0, .002).connect(echo); tone(out, 'sine', k(14) * 2.76, t + .1 + a, .15, .035, 0, 0, .002); }); }],
  wind: [['wood', 1.1], (t, n) => { hiss(out, t, 1.2, .26, 700, 'bandpass', 2400); let w = t, g = .15; each(n * 2 + 2, i => { tone(out, 'triangle', k(UP[i % 3 + 1]), w, .09, .2, 0, 0, .003); w += g; g = Math.max(.055, g * .87); }); }],
  glass: [['glass', 1], (t, n) => each(n, i => glass(k([4, 7, 9, 11, 14, 16][i]), t + i * .13, .11))],
  star: [['metal', .8], (t, n) => each(n, i => { const S = [7, 11, 9, 14, 11, 16]; twinkle(S[i], t + i * .19, .12); if (i < n - 1) slide(S[i], S[i + 1], t + i * .19 + .04, .17, .05); })],
  serpent: [['glass', .7], (t, n) => each(n, i => slide(UP[i] - 2, UP[i], t + i * .16, .5, .095))],
  tower: [['glass', 1.1], (t, n) => { each(2, i => { hiss(out, t + i * .62, .3, .07, 1200, 'bandpass', 4200); }); [4, 7, 11].forEach((d, i) => glass(k(d), t + i * .16, .08 + n * .008)); hiss(out, t + .55, .3, .1, 3000, 'bandpass', 900); }],
  belt: [['metal', .7], (t, n) => { each(n, i => tone(out, 'triangle', k(4 + i % 3), t + i * .05, .24, .13, k(9 + i % 3))); each(n, i => { hiss(out, t + .7 + i * .06, .05, .17, 1100 + i * 160, 'bandpass'); }); hit('anvil', t + 1.1, .12, 1.2, out); }],
  boom: [['wood', .85], (t, n) => { tone(out, 'triangle', 480, t, .16, .24, 120, 0, .002); hiss(out, t, .22, .16, 1600, 'lowpass', 400); each(8, i => hiss(out, t + .18 + i * .07, .05, .06, 3800 + i % 3 * 900, 'bandpass')); each(n, i => twinkle(UP[i], t + .3 + i * .1, .08)); }],
  // A cuckoo, twice. The hands are already ticking: see arrive().
  plate: [['wood', 1.2], t => [0, .6].forEach(a => { [[11, 0, .16], [9, .2, .3]].forEach(([d, b, len]) => { tone(out, 'sine', k(d), t + a + b, len, .15, 0, 0, .012); tone(out, 'triangle', k(d), t + a + b, len, .06, 0, 1800, .012); hiss(out, t + a + b, .04, .03, 2200, 'bandpass'); }); })],
  lode: [['metal', 1.1], t => { hit('anvil', t - .15, .16, .7, out); [0, 4].forEach(d => tone(out, 'sawtooth', k(d) * .97, t, 1.3, .06, k(d), 1500, .3)); each(2, i => slide(7 + i * 2, 11 + i * 3, t + .3 + i * .22, .8, .08)); }],
  storm: [['wood', .75], (t, n) => each(n, i => { const w = t + i * .15 + (i % 2) * .03, f = k(UP[(i * 2) % 5]); hiss(out, w, .05, .22, 4200, 'bandpass', 1800); tone(out, 'square', f * 1.5, w, .1, .09, f, 5000, .002); tone(out, 'triangle', f, w + .02, .24, .14, 0, 0, .002); })],
  thrum: [['metal', .9], (t, n) => { each(n, i => glass(k([11, 7, 14, 9, 16, 4][i]), t + i * .09, .09)); each(3, i => { tone(out, 'triangle', k(7), t + i * .4, .12, .17, k(4), 0, .003); hit('anvil', t + i * .4, .07, .8, out); }); }],
  shore: [['wood', .7], (t, n) => [0, 4, 7, 9, 11].slice(0, 2 + Math.ceil(n / 2)).forEach((d, i) => [0, .75].forEach((a, j) => tone(out, 'triangle', k(d), t + a + i * .03, .85, j ? .055 : .075, 0, 1900, .3).connect(echo)))],
  // Small to large, just as they hang.
  chime: [['glass', .9], (t, n) => each(n, i => { const f = k([16, 14, 11, 9, 7, 4][i]); tone(out, 'sine', f, t - .1 + i * .13, 1.1, .115, 0, 0, .002).connect(echo); tone(out, 'sine', f * 2.4, t - .1 + i * .13, .25, .035, 0, 0, .002); })],
  drift: [['wood', 1.15], (t, n) => { each(4, i => { tone(out, 'sine', k(14), t - .1 + i * .13, .35, .1, 0, 0, .002); tone(out, 'sine', k(14) * 2.76, t - .1 + i * .13, .08, .04, 0, 0, .002); }); each(n + 2, i => twinkle([7, 9, 11, 9, 7, 4, 7, 9][i], t + .5 + i * .1, .08)); }],
  pale: [['hush'], t => [[11, 0], [9, .3], [7, .6], [4, .95]].forEach(([d, a]) => tone(out, 'sine', k(d), t + a, .5, .06, 0, 0, .06).connect(echo))],
  deep: [['wood', .65], (t, n) => { each(n, i => twinkle(UP[n - 1 - i], t + i * .08, .09)); const w = t + n * .08 + .06; hiss(out, w, .5, .12, 700, 'bandpass', 3600); [0, 4, 7, 11].forEach(d => tone(out, 'triangle', k(d), w, 1, .09, 0, 0, .06).connect(echo)); }],
  hollow: [['wood', .8], (t, n) => { [4, 7, 9].forEach((d, i) => breath(k(d), t + i * .22, i > 1 ? .9 : .35, .12)); each(n, i => twinkle([16, 14, 11, 14, 11, 9][i], t + .5 + i * .14, .07)); }]
};
// The lantern relay: one tune in four short lines, each in the voice of the runner who carries the light. Scale steps, and lengths in units of an eighth of a second.
// Every line but the last leaves a question for the next runner to answer. carry: whose stretch it is, from 1, or 0 when there is no relay.
const RUN = ['brisk', 'mallow', 'wren', 'friend'], RELAY = [[[7, 1], [9, 1], [8, 1], [9, 1], [11, 2]], [[12, 2], [11, 1], [9, 1], [8, 2]], [[9, 2], [11, 2], [8, 2]], [[8, 1], [9, 1], [11, 1], [9, 1], [7, 2]]]; let carry = 0, given = 0, gone = 0, ahead2 = null;
const line = (who, f, t, v, to) => { let at = 0; for (const [d, len] of RELAY[who]) { RIVALS[RUN[who]].sing(f(d), t + at * .125, len * .125 + .08, v, to); at += len; } return at * .125; };
// A quiet moment for a tune of its own: the song steps back, and comes back when the tune is over. Anything that starts a new song ends it.
function tell(secs, dip = .06) { hush(); tellG = ac.createGain(); tellG.gain.value = 1; tellG.connect(songOut); tellG.connect(songEcho); duckEnd = 0; const t = now(); tellEnd = t + secs; musG.gain.cancelScheduledValues(t); musG.gain.setTargetAtTime(dip, t, .12); drumG.gain.setTargetAtTime(0, t, .05); musG.gain.setTargetAtTime(1, tellEnd, .5); drumG.gain.setTargetAtTime(1, tellEnd, .5); return tellG; }
function hush() { if (!tellG) return; const g = tellG, t = now(); tellG = null; tellQ = []; duckEnd = 0; g.gain.setTargetAtTime(0, t, .04); for (const o of tellO) try { o.stop(t + .3); } catch (e) { } tellO = []; setTimeout(() => g.disconnect(), 4000); if (t < tellEnd) { for (const p of [musG.gain, drumG.gain]) { p.cancelScheduledValues(t); p.setTargetAtTime(1, t, .05); sets.delete(p); } } tellEnd = 0; }
// The six job stories. Each has a tune in four lines, one for each part, so a story and its tune are finished together. No line but the last comes to rest.
// lines: scale steps and lengths, like Maren's. ch and part: the chords under a line, and how long each lasts. sig: a small sound of its own, given its start; at the end it says how the story turned out.
const chink = (G, D, w, v = .1) => { tone(G, 'sine', D(18), w, .22, v, 0, 0, .001); tone(G, 'sine', D(18) * 1.51, w, .09, v * .5, 0, 0, .001); };
const reed = (G, f, t, len, vol) => { tone(G, 'sawtooth', f, t, len, vol * .55, 0, 2200, .03); tone(G, 'triangle', f, t, len, vol, 0, 0, .02); }, pluck = (G, f, t, len, vol) => { tone(G, 'triangle', f, t, Math.min(len, .3), vol * 1.3, 0, 0, .002); tone(G, 'square', f, t, .07, vol * .22, 0, 2600, .002); };
const TALES = {
  // Three short, one long.
  star: { q: .19, sing: (G, f, t, len) => bell(f, t, .13, G), sig(G, D, w, end) { [0, 1, 2, 3].forEach(i => tone(G, 'sine', D(14), w + i * .17, i > 2 ? .8 : .12, .11, 0, 0, .004)); if (end) [0, 1, 2, 3].forEach(i => tone(G, 'sine', D(11), w + 1.15 + i * .17, i > 2 ? 1.1 : .12, .12, 0, 0, .004)); return end ? 2.4 : 1; },
    lines: [[[4, 3], [7, 3], [6, 2], [5, 1], [4, 3]], [[4, 3], [7, 3], [8, 2], [9, 1], [8, 3]], [[9, 3], [11, 3], [10, 2], [9, 1], [7, 3]], [[9, 1], [9, 1], [9, 1], [11, 3], [8, 3], [7, 3]]], ch: [[0, 4], [0, 4], [0, 3], [0, 4, 0]], part: [[6, 6], [6, 6], [6, 6], [6, 3, 3]] },
  // A cup set down; at the end, twelve of them. The last line begins as Maren's own tune does.
  cup: { q: .18, v: 1.4, sing: (G, f, t, len) => { tone(G, 'triangle', f, t, len * 1.1, .17, 0, 0, .02); tone(G, 'sine', f * 2, t, len * .6, .04, 0, 0, .02); }, sig(G, D, w, end) { for (let i = 0; i < (end ? 12 : 2); i++) chink(G, D, w + i * (end ? .13 : .16), end && i > 10 ? .15 : .085); return end ? 2 : .5; },
    lines: [[[2, 1], [4, 1], [7, 2], [7, 1], [8, 1], [6, 2], [4, 4]], [[3, 1], [5, 1], [8, 2], [8, 1], [9, 1], [7, 2], [5, 4]], [[9, 2], [7, 1], [9, 1], [10, 2], [9, 2], [8, 4]], [[4, 3], [5, 1], [7, 2], [8, 2], [7, 4]]], ch: [[0, 4], [1, 5], [0, 4], [0, 4, 0]], part: [[6, 6], [6, 6], [6, 6], [6, 2, 4]] },
  // Tricks, and marks out of ten. The last line has ten notes, and then the crowd.
  ten: { q: .15, v: 1.35, sing: (G, f, t, len) => pluck(G, f, t, len, .16), sig(G, D, w, end) { [[0, 7], [.11, 9]].forEach(([a, d]) => pluck(G, D(d), w + a, .2, .13)); if (end) for (let i = 0; i < 26; i++) hiss(G, w + .2 + i * .06 + (i * 7 % 5) * .008, .05, .035 + .035 * Math.sin(i / 25 * Math.PI), 1500 + i * 137 % 900, 'bandpass'); return end ? 2 : .35; },
    lines: [[[4, 1], [4, 1], [5, 1], [4, 1], [7, 2], [9, 2], [8, 4]], [[4, 1], [4, 1], [5, 1], [4, 1], [8, 2], [10, 2], [9, 4]], [[9, 1], [9, 1], [10, 1], [9, 1], [12, 2], [9, 2], [8, 4]], [[7, 1], [8, 1], [9, 1], [10, 1], [11, 1], [9, 1], [8, 1], [6, 1], [8, 1], [7, 4]]], ch: [[0, 4], [4, 0], [5, 4], [0, 4, 0]], part: [[8, 4], [8, 4], [8, 4], [4, 4, 5]] },
  // Somebody who ought to sit down. It ends asleep.
  round: { q: .2, sing: (G, f, t, len) => breath(f, t, len * 1.1, .15, G), sig(G, D, w, end) { (end ? [9, 7, 4] : [7, 5]).forEach((d, i) => tone(G, 'sine', D(d), w + i * .5, .7, .12 - i * .02, D(d - 1), 0, .12)); return end ? 2 : 1.1; },
    lines: [[[7, 2], [6, 1], [7, 2], [5, 1], [4, 6]], [[7, 2], [6, 1], [7, 2], [9, 1], [8, 6]], [[9, 2], [8, 1], [9, 2], [7, 1], [5, 6]], [[4, 2], [5, 1], [6, 2], [8, 1], [7, 6]]], ch: [[5, 0], [0, 4], [0, 3], [4, 0]], part: [[6, 6], [6, 6], [6, 6], [6, 6]] },
  // One stroke of the bell, or all six.
  bell: { q: .17, sing: (G, f, t, len) => { tone(G, 'triangle', f, t, len, .18, 0, 0, .015); tone(G, 'sawtooth', f, t, len * .8, .035, 0, 1800, .03); }, sig(G, D, w, end) { for (let i = 0; i < (end ? 6 : 1); i++) bell(D(7), w + i * .55, .2, G); return end ? 4.4 : .8; },
    lines: [[[2, 2], [4, 2], [7, 2], [6, 2], [4, 4]], [[3, 2], [5, 2], [7, 2], [5, 2], [4, 4]], [[5, 2], [7, 2], [9, 2], [8, 2], [6, 4]], [[7, 2], [9, 2], [8, 2], [6, 2], [7, 4]]], ch: [[0, 4], [3, 0], [5, 4], [0, 4, 0]], part: [[6, 6], [6, 6], [6, 6], [4, 4, 4]] },
  // Half a tune of five notes, then the other half, then an argument about the fifth note, then both players together.
  duet: { q: .19, sing(G, f, t, len, line, j) { const B = line === 1 || line === 2 && j === 5; if (B) bell(f, t, .15, G); else reed(G, f, t, len, .14); if (line === 3) bell(f * 2, t, .06, G); }, sig(G, D, w, end) { reed(G, D(8), w, .3, .1); bell(D(end ? 8 : 10), w + (end ? 0 : .3), .11, G); if (end) { reed(G, D(9), w + .35, .9, .1); bell(D(11), w + .35, .11, G); } return end ? 1.6 : 1; },
    lines: [[[4, 1], [5, 1], [7, 2], [9, 2], [8, 6]], [[10, 1], [9, 1], [8, 2], [6, 2], [7, 6]], [[4, 1], [5, 1], [7, 2], [9, 2], [8, 3], [10, 3]], [[4, 1], [5, 1], [7, 2], [9, 2], [8, 2], [6, 2], [7, 4]]], ch: [[0, 4], [4, 0], [0, 4], [0, 4, 0]], part: [[6, 6], [6, 6], [6, 6], [6, 4, 4]] }
};
// The major scale nearest to the song that is playing, for a tune told over it.
const homely = () => { const sc = get(song).sc, up = [0, 5, 10, 3, 7, 2, 8].find(u => MAJ.every(d => sc.includes((d + u) % 12))) || 0, home = 57 + ((get(song).key + up - 57 + (get(song).take ? 0 : lifted - dark)) % 12 + 12) % 12; return d => hz(home + MAJ[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7)); };
// The lullaby of the village the sky forgot: what it sings to whoever is still out after dark. Four bars of three. Each part of the village is one voice of it, and each voice is whole by itself.
// air: scale step, beat, length in beats. It only comes home when all four are there; until then it ends looking up.
const LULL = { air: [[4, 0, 1], [7, 1, 1.5], [8, 2.5, .5], [9, 3, 1], [7, 4, 1], [4, 5, 1], [8, 6, 1], [4, 7, 1], [6, 8, 1]], ch: [[0, 2, 4], [-2, 0, 2], [-3, -1, 1], [0, 2, 4]] };
// The voices. Bells and somebody humming; a warm chord; wood, like a shutter and a gate; and one low steady note, with enough above it for a phone to play.
const hum = (G, f, t, len, v) => { tone(G, 'sine', f, t, len * 1.15, v, 0, 0, Math.min(.12, len * .3)); tone(G, 'triangle', f, t, len, v * .35, 0, 1500, Math.min(.14, len * .3)); };
const lullBell = (G, f, t, v) => { tone(G, 'sine', f, t, 1.3, v, 0, 0, .003); tone(G, 'sine', f * 2, t, .7, v * .35, 0, 0, .002); tone(G, 'sine', f * 5.4, t, .1, v * .07, 0, 0, .001); };
const warm = (G, D, ch, t, len, v = .062) => { for (const d of ch) { tone(G, 'triangle', D(d + 7), t, len * 1.12, v, 0, 1500, Math.min(.25, len * .25)); tone(G, 'sawtooth', D(d + 7) * 1.002, t, len, v * .2, 0, 900, .3); } };
const latch = (G, D, d, t, v) => { hit('wood', t, v, 1.05, G); tone(G, 'triangle', D(d), t, .13, v * .5, 0, 0, .002); };
const ground = (G, D, t, len, v = .1) => { tone(G, 'triangle', D(-7), t, len, v * 1.5, 0, 0, .3); tone(G, 'sine', D(0), t, len, v, 0, 0, .35); };
// In a Rush the everyday sounds step back, so the big ones and the band can be heard. They still play, more quietly, and dip the music less.
// The three that say you did something special step back less.
const SPECIAL = new Set(['skim', 'perfect', 'move']), SMALL = new Set('step touch jump land clean bounce stomp hop hoop vault launch draft gust crack hook off tail beacon close old whale'.split(' '));
const via = (a, e, f) => { const full = out, ring = echo; out = a; echo = e; try { return f(); } finally { out = full; echo = ring; } }, quieter = f => { small = true; try { via(soft, softEcho, f); } finally { small = false; } }, special = f => via(firm, firmEcho, f);
// What happens on the doorstep has a volume of its own, so a card opened early can fade it.
let porch = null; const atEnd = (f, music) => { if (!porch) { porch = [fxOut, fxEcho, songOut, songEcho].map(to => { const g = ac.createGain(); g.connect(to); return g; }); } via(porch[music ? 2 : 0], porch[music ? 3 : 1], f); };
const leave = () => { if (!porch) return; const p = porch; porch = null; for (const g of p) g.gain.setTargetAtTime(0, now(), .04); setTimeout(() => p.forEach(g => g.disconnect()), 5000); };
// The four giants that chase, each with a voice of its own. far: heard from a long way off as it first shows on the skyline, about three seconds before it roars, under the music and mostly echo.
// won: what it says when you get clean away, a bar after the fanfare. A giant only ever calls once in a ride.
const near1 = (f, want) => { while (f < want * .72) f *= 2; while (f > want * 1.45) f /= 2; return f; };
const far1 = (a, wet = 1) => { if (wet) { a.connect(echo); const more = ac.createGain(); more.gain.value = wet; a.connect(more); more.connect(echo); } return a; };
const CALLS = {
  // Mossback: a huge soft voice that bends up at the end, as if she were asking. Then she hums like somebody pleased.
  mossback: { far(t) { const f = near1(cn(0, t), 330); for (const [w, a, b, len, v] of [[0, 1, 1.5, .75, .2], [.85, 1.12, 1.68, 1.05, .15]]) { far1(tone(out, 'triangle', f * a, t + w, len, v, f * b, 0, .16)); far1(tone(out, 'sine', f * a * 2, t + w, len * .8, v * .35, f * b * 2, 0, .2)); } },
    won(u, q) { [[0, 2, 3], [3, 1, 1], [4, 2, 2], [6, 3, 6]].forEach(([w, c, l], i) => { const at = u + w * q, f = near1(cn(c, at), 420); tone(out, 'triangle', i > 2 ? f * .84 : f, at, l * q * 1.1, .24, f, 0, .05).connect(echo); tone(out, 'sawtooth', f, at, l * q, .05, 0, 1300, .06); }); } },
  // Isinglass: glass bending, two threads a hair apart so that they shimmer. Then the same two threads in a curl.
  isinglass: { far(t) { const f = near1(cn(4, t), 880); for (const [w, a, b, len, v] of [[0, 1.12, 1, .6, .085], [.5, 1, 1.335, 1.3, .1]]) for (const m of [1, 1.006]) { far1(tone(out, 'sine', f * a * m, t + w, len, v, f * b * m, 0, .12)); if (m < 1.001) far1(tone(out, 'sine', f * a * 3.01, t + w, len * .6, v * .2, f * b * 3.01, 0, .08)); } },
    won(u, q) { [[0, 5, 1], [1, 6, 1], [2, 7, 1], [3, 6, 1], [4, 5, 1], [5, 7, 1], [6, 8, 6]].forEach(([w, c, l]) => { const at = u + w * q, f = near1(cn(c, at), c > 6 ? 1500 : 1150); for (const m of [1, 1.006]) tone(out, 'sine', f * m, at, l * q * 1.4, .11, 0, 0, .012).connect(echo); tone(out, 'sine', f * 3.01, at, .16, .03, 0, 0, .002); }); } },
  // The hand: a key being wound, quicker and quicker, and a sprung brass note. Then it raps with its knuckles and plays the note twice.
  hand: { far(t) { let w = 0; for (let i = 0; i < 9; i++) { hiss(out, t + w, .03, .3, 2300 + i * 130, 'bandpass'); far1(tone(out, 'square', 700 + i * 45, t + w, .03, .12, 0, 3000, .001), .3); w += .15 - i * .011; } const f = near1(cn(0, t + w), 440); far1(tone(out, 'sawtooth', f * .94, t + w, .8, .12, f, 2400, .02)); far1(tone(out, 'triangle', f * .94, t + w, .8, .1, f, 0, .02)); },
    won(u, q) { [0, 1, 2].forEach(i => hit('anvil', u + i * q, .16, 1 + i * .12, out)); [[4, 2, 2], [6, 3, 6]].forEach(([w, c, l]) => { const at = u + w * q, f = near1(cn(c, at), 620); tone(out, 'sawtooth', f * .92, at, l * q, .14, f, 3000, .012).connect(echo); tone(out, 'triangle', f * .92, at, l * q, .13, f, 0, .012); }); } },
  // Hollow: a breath as wide as the sky, a long note falling through it, and one star. Then the note climbs back up, with three.
  hollow: { far(t) { const f = near1(cn(4, t), 620); const s = ac.createBufferSource(), a = ac.createGain(), q = ac.createBiquadFilter(); s.buffer = noise; q.type = 'bandpass'; q.Q.value = 1.4; q.frequency.setValueAtTime(420, t); q.frequency.linearRampToValueAtTime(900, t + .6); q.frequency.linearRampToValueAtTime(380, t + 1.25); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.12, t + .6); a.gain.linearRampToValueAtTime(0, t + 1.25); s.connect(q); q.connect(a); a.connect(out); far1(a, .5); s.start(t); s.stop(t + 1.28); far1(tone(out, 'sine', f, t + .25, 1.7, .15, f * .667, 0, .4)); far1(tone(out, 'sine', f * 2, t + .3, 1.3, .035, f * 1.334, 0, .4)); far1(tone(out, 'sine', near1(cn(4, t + 1.5), 2300), t + 1.5, .7, .05, 0, 0, .003)); },
    won(u, q) { [[0, 1, 4], [4, 2, 4], [8, 4, 8]].forEach(([w, c, l], i) => { const at = u + w * q * .75, f = near1(cn(c, at), 560 + i * 110); breath(f, at, l * q * .9, .15); tone(out, 'sine', near1(cn(c + 1, at), 2300 + i * 250), at + q, .8, .06, 0, 0, .002).connect(echo); }); } }
};
// How loud each is from far off, set so that in the quiet part of a Rush it stays a few decibels under the band; and how loud when it says goodbye.
const FAROFF = { mossback: .22, isinglass: .15, hand: .27, hollow: .19 }, GOODBYE = .65;
const speak = (id, what, t, q) => { const v = what === 'far' ? FAROFF[id] : GOODBYE, g = [out, echo].map(to => { const a = ac.createGain(); a.gain.value = v; a.connect(to); return a; }); via(g[0], g[1], () => CALLS[id][what](t, q)); setTimeout(() => g.forEach(a => a.disconnect()), 12000); };
let beast = '', called = null;
const recent = {};
function calm() { held = gliding = false; heart = 0; wide = 0; seen = null; if (!ac) return; set(room.gain, 1, .2); if (!tellG || now() >= tellEnd) set(drumG.gain, 1, .05); set(send.gain, .35, .1); set(veil.frequency, 18000, .08); set(hushG.gain, 0, .2); }
function build(ctx) {
  ac = ctx; const guard = ac.createDynamicsCompressor(), G = v => { const a = ac.createGain(); a.gain.value = v; return a; }, [m, f] = volumes;
  master = G(on ? 1.05 : 0); master.connect(guard); guard.connect(ac.destination); out = fxOut = G(STEPS[f] * FX_TRIM); songOut = G(STEPS[m]); warnOut = G(WARN[f] * FX_TRIM); for (const q of [fxOut, songOut, warnOut]) q.connect(master); bus = G(.6); band = G(STEPS[m]); band.connect(bus); veil = ac.createBiquadFilter(); veil.type = 'lowpass'; veil.Q.value = .3; veil.frequency.value = 18000; soft = G(SOFT); soft.connect(out); softEcho = G(SOFT); firm = G(FIRM); firm.connect(out); firmEcho = G(FIRM); room = G(1); bus.connect(room); room.connect(veil); veil.connect(master);
  drumG = G(1); padG = G(1); musG = G(1); drumG.connect(band); padG.connect(musG); musG.connect(band);
  send = G(.35); echo = fxEcho = G(STEPS[f] * FX_TRIM); songEcho = G(STEPS[m]); fxEcho.connect(send); songEcho.connect(send); softEcho.connect(echo); firmEcho.connect(echo); const dl = ac.createDelay(1), fb = G(.38), lp = ac.createBiquadFilter(); dl.delayTime.value = .36; lp.type = 'lowpass'; lp.frequency.value = 2400; send.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(bus);
  bake();
  const w = ac.createBufferSource(); w.buffer = noise; w.loop = true; wind = ac.createBiquadFilter(); wind.type = 'bandpass'; wind.Q.value = .8; windGain = G(0); w.connect(wind); wind.connect(windGain); windGain.connect(out); thin = ac.createBiquadFilter(); thin.type = 'bandpass'; thin.Q.value = 7; thinG = G(0); w.connect(thin); thin.connect(thinG); thinG.connect(out);
  const h = ac.createBiquadFilter(); h.type = 'lowpass'; h.frequency.value = 320; h.Q.value = 2; hushG = G(0); w.connect(h); h.connect(hushG); hushG.connect(out); skyF = ac.createBiquadFilter(); skyF.type = 'bandpass'; skyG = G(0); w.connect(skyF); skyF.connect(skyG); skyG.connect(out); w.start(); bed();
}
root.Sound = { SONGS, FX, KITS, RIVALS, AIR, SKY, TALES, SCENES, CALLS, tap: () => veil, kit: { tone, hiss, k, cn, grid, ping, hit, duck, combo, six, barLine, links: () => links, out: () => out, echo: () => echo, ctx: () => ac, noise: () => noise, fx: () => fxOut, landing: () => endAt, mus: () => musG },
  wake() { if (!ac) { const A = root.AudioContext || root.webkitAudioContext; if (!A) return; build(new A()); timer = setInterval(schedule, 40); } if (ac.state !== 'running') ac.resume().catch(() => {}); },
  sleep() { if (ac) ac.suspend().catch(() => {}); },
  // The courier will land in T seconds: lean on the tempo, never by more than an eighth, so that a beat falls just there.
  lead(T) { if (!ready() || !next || endAt || get(song).take || !(T > .3 && T < 3)) return 0; const d = six(), at = now() + T; let m = Math.round((at - next) / d), best = 0, gap = 9; for (let j = m - 3; j <= m + 3; j++) if (j > 1 && (n + j) % 2 === 0) { const e = Math.abs(next + j * d - at) + ((n + j) % 4 ? .05 : 0); if (e < gap) { gap = e; best = j; } } if (!best) return 0; bend = lim((at - next) / (best * d), .875, 1.125); bendN = best; return next + best * d * bend - now(); },
  move(id) { tune = id; this.play('move'); },
  // A race with Brisk, Mallow or Wren. what: 'go' as it starts, then 'won', 'ahead', 'lost' or 'behind' as the race says.
  rival(id, what) {
    if (id === 'hush') { if (what === 'go') chasing = true; if (ready() && own(HUSH, what)) HUSH[what](now()); return; }
    const R = own(RIVALS, id) ? RIVALS[id] : RIVALS.friend; if (!ready()) return; const t = now(), P = what === 'go' ? R.go : what === 'won' || what === 'ahead' ? R.up : R.down, q = six() / 2, u = grid(t + (what === 'go' ? .25 : 0), 2); let at = 0; duck(t, .6, .3);
    for (const [c, len] of P) { R.sing(cn(c, u + at * q), u + at * q, len * q + .08); at += len; } if (P === R.up) { ping(k(9), u + at * q, .4, .13); ping(k(11), u + (at + 1) * q, .5, .13); }
  },
  // Somebody opens a door, and then does something with the light. id: the course; what: 'door' just after the line, 'light' as finale() lands; lights: how many came home. The relay ends with its own tune, so it only opens the door.
  arrive(id, what, lights) {
    const q = own(SCENES, id) ? SCENES[id] : null; if (!ready() || !q) return; const t = now();
    if (what === 'door') atEnd(() => { const [d, h = 1] = q[0]; DOORS[d](t, h); if (id === 'plate' && endAt > t) for (let i = 0, w = t + .35; w < endAt - .1 && i < 12; i++, w += .16) { tone(out, 'square', i % 2 ? 900 : 1150, w, .03, .05, 0, 4000, .001); } });
    if (what === 'light' && !carry && lights > 0) atEnd(() => q[1](t + .5, lim(Math.round(lights), 1, 6)));
  },
  // The lantern relay. leg: whose stretch it is, 0 Brisk, 1 Mallow, 2 Wren, 3 you. what: 'go' just after song() as a stretch begins, 'near' when the next runner comes into view, 'hand' as a handover begins,
  // 'light' for each light that lands and 'last' for the last of them, 'home' just after finale(). A new song ends it. 'hand' returns how long it lasts, and expects the next road's song after about 2.4 seconds. to: that song.
  relay(leg, what, to) {
    leg = lim(leg | 0, 0, 3); if (what === 'go') carry = leg + 1; if (!ready()) return 0; const t = now(), f = d => k(d);
    if (what === 'go') { if (!leg) this.rival('brisk', 'go'); return 0; }
    if (what === 'near') { if (leg > 2) return 0; const V = RIVALS[RUN[leg + 1]], q = six() / 2, u = grid(t, 2); let at = 0; duck(t, .7, .3); for (const [c, len] of V.up) { V.sing(cn(c, u + at * q), u + at * q, len * q + .08, leg > 1 ? 1.2 : .8); at += len; } return at * q; }
    if (what === 'hand') {
      if (leg > 2) return 0; const s0 = own(SONGS, to) ? to : song, rec = volumes[0] && own(TUNES, s0), n = rec ? TUNES[s0].g : get(s0), up = n.key - (n.take ? 0 : dark) + top(n), next = d => hz(up + n.sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7)), G = tell(8, .3); given = 0; gone = t + 1.1; ahead2 = next; if (rec) load(s0).catch(() => {}); via(songOut, songEcho, () => line(leg, f, t + .04, 1, G));
      // The old road is gone before the new key is heard, so the two never rub.
      musG.gain.setTargetAtTime(0, t + 1.1, .07); for (const d of [4, 6, 8]) tone(G, 'triangle', next(d - 7), t + 1.45, 1.05, .06, 0, 1800, .05); via(songOut, songEcho, () => line(leg + 1, next, t + 1.45, 1, G)); return 2.4;
    }
    if (what === 'light' || what === 'last') { const w = [4, 5, 7, 8, 9, 11][Math.min(given++, 5)], wet = tellG && t < tellEnd, f = d => gone && t > gone + .28 ? ahead2(d) : k(d), one = (f, t, len, v) => { const a = tone(out, 'sine', f, t, len, v, 0, 0, .002); if (wet) a.connect(echo); }; one(f(w), t, .26, .13); one(f(w) * 2, t, .16, .05); if (what === 'last') one(f(11) * 2, t + .06, .3, .07); return 0; }
    // Home: two notes from each friend in turn, then all four together on the last chord.
    if (what === 'home') { let end = 0; atEnd(() => { const u = (endAt > t ? endAt : t) + 6 * six(), q = .16; [[0, 7], [0, 9], [1, 12], [1, 11], [2, 9], [2, 8]].forEach(([w, d], i) => RIVALS[RUN[w]].sing(f(d), u + i * q, q + .08, i < 2 ? 1.5 : 1)); [[0, 11], [1, 9], [2, 7], [3, 14]].forEach(([w, d]) => RIVALS[RUN[w]].sing(f(d), u + 6 * q, 1, .75)); end = u + 6 * q + 1 - t; }, true); return end; } return 0;
  },
  // The lead over the Hush in seconds, once a step if you like. Without it, 'close' and 'clear' do the same in one move.
  chase(gap) { if (chasing && isFinite(gap)) pull = lim((2.6 - gap) / 2.4, 0, 1) * .8; },
  // One road of a journey: id, the road counted from 0, and the same mood as song(). Each road starts a whole tone higher than the last.
  trip(id, leg, mood) { const s = 'trip-' + id, was = road; if (!SONGS[s]) return false; road = Math.max(0, leg | 0); const up = road * 2 + (mood && mood !== 'secret' ? 3 : 0); this.song(s, 2, mood); if (road !== was) { n = 0; bars = []; } base = up; if (endAt || !n) lifted = up; mate = SONGS[s].mate; return true; },
  // The same tune by the fire: no drums, no bass, in the key of the road just ridden. leg: the road that comes next.
  camp(id, leg) { const s = 'trip-' + id; if (!SONGS[s]) return false; road = Math.max(0, (leg | 0) - 1); this.song(s, 1); base = road * 2; if (!n) lifted = base; mate = SONGS[s].mate; return true; },
  // A giant behind you. near: 0 far off, 1 right behind. zone: the region, 0 to 3. Once a step. Its song breaks in, and a third of a second after the last call the road's own song comes back.
  giant(near, zone) {
    if (!ready() || endAt || !SONGS['giant-' + zone]) return; const s = 'giant-' + zone, t = now(); near2 = lim(+near || 0, 0, 1); giantT = t;
    if (song !== s) { if (!get(song).giant) before = [song, base, mate, n]; delete place[s]; song = s; n = 0; bars = []; bendN = 0; next = Math.max(next, t + .05); base = lifted = 0; heat = 0; arc = ''; mate = SONGS[s].mate; hit('crash', t, .1, .8, songOut); }
    want = near2 > .5 ? 4 : near2 > .25 ? 3 : 2;
  },
  // level: 0 to 1, once a step while a comet or a thief chase is on. Fades out by itself a third of a second after the last call.
  rush(level) { if (!ready() || endAt) return; push = lim(+level || 0, 0, 1); pushT = now(); },
  // Something in a village is put right. i: which of its eight changes, 0 to 7. Each brings back one bar of that village's own tune; the last plays the end of it and comes home.
  grow(i, zone) {
    if (!ready()) return 0; const at0 = lim(i | 0, 0, 7), s = zone == null ? song : zone * 7 + 6, r = get(s), g = r.take ? Object.assign({}, SONGS[s], { key: r.key, up: r.up, sc: r.sc }) : r; if (at0 !== i || g.plan || !volumes[0]) { this.play('grow'); return 0; }
    const from = i === 7 ? 6 : i, L = (g.bar || 16) / 2, q = 30 / g.bpm, bars = i - from + 1, was = dark; dark = 0; const f = d => hz(deg(g, d) + top(g)), G = tell(bars * L * q + (i === 7 ? 1.4 : .5)), t = now() + .16;
    for (let b = 0; b < bars; b++) { const c = g.ch[from + b]; for (const e of [0, 2, 4]) tone(G, 'triangle', hz(deg(g, c + e)), t + b * L * q, L * q * 1.1, .07, 0, 1800, .05);
      for (let j = 0; j < L; j++) { const d = at(g.lead[(from + b) * L + j]); if (d < 0) continue; const w = t + (b * L + j) * q; tone(G, 'triangle', f(d), w, q * 3, .2); tone(G, 'sine', f(d) * 2, w, q * 2, .07, 0, 0, .002); } }
    [0, 2, 4, 7].forEach((e, j) => tone(G, 'sine', f(g.ch[from] + e), t - .12 + j * .04, .6, .06, 0, 0, .002));
    if (i === 7) { const w = t + bars * L * q; [0, 2, 4, 7, 9, 11].forEach((d, j) => tone(G, 'triangle', f(d), w + j * .05, 1.6, .1)); hit('crash', w, .12, 1, G); } dark = was; return bars * L * q;
  },
  // Maren's tune, one line for each camp found and all four for her last letter. lines: 1 to 4. Returns how long it lasts.
  // A job story. id: the story; k: the part, from 0. how: 'ask' on the job card, 'turn' when a part is told, 'wait' when an earlier part has to come first, 'end' for the closing letter,
  // 'read' on the story's own page, where k is how many parts have been told. Returns how long it lasts. hush() stops it.
  tale(id, k, how) {
    const T = own(TALES, id) ? TALES[id] : null; if (!ready() || !T) return 0; k = lim(k | 0, 0, how === 'read' ? 4 : 3); const all = how === 'end' || how === 'read' && k > 3, q = T.q * (how === 'read' ? 1.1 : 1), sum = L => L.reduce((a, b) => a + (b.length ? b[1] : b), 0);
    const D = homely(), from = all || how === 'read' ? 0 : k, to = how === 'wait' ? from : how === 'read' ? k : all ? 4 : k + 1;
    let len = 3; for (let i = from; i < to; i++) len += (how === 'ask' ? T.part[i][0] : sum(T.lines[i])) * q; if (how === 'end') len += 3; const G = tell(len, how === 'ask' || how === 'wait' ? .3 : .06); G.gain.value = (T.v || 1) * (how === 'wait' && id === 'bell' ? .65 : 1) * (how === 'ask' || how === 'read' ? .8 : 1);
    let w = now() + .25; if (how !== 'end') w += T.sig(G, D, w, false);
    for (let i = from; i < to; i++) { const stop = how === 'ask' ? T.part[i][0] : 1e3, w0 = w, line = () => { let w = w0, c0 = w, at = 0; T.ch[i].forEach((c, j) => { if (how === 'ask' && j) return; const l = T.part[i][j] * q; for (const e of [0, 2, 4]) tone(G, 'triangle', D((c > 3 ? c - 7 : c) + e), c0, l * 1.1, .055, 0, 1500, .1); c0 += l; });
      for (let j = 0; j < T.lines[i].length && at < stop; j++) { const [d, l] = T.lines[i][j]; T.sing(G, D(d), w, l * q, i, j); w += l * q; at += l; } }; if (i > from) tellQ.push([w0, line]); else line(); w += (how === 'ask' ? stop : sum(T.lines[i])) * q; }
    if (how === 'wait') { const v = D(8); tone(G, 'triangle', v, w, .5, .12, 0, 0, .02); w += .5; } if (how === 'end') { const at = w + .1; tellQ.push([at, () => T.sig(G, D, at, true)]); w += { star: 2.4, bell: 4.4, duet: 1.6 }[id] || 2; } return w - now();
  },
  // The forgotten village. what: a number, the parts known so far added together (1 its song, 2 its people, 4 its buildings, 8 its place), plays one phrase, under six seconds, with those voices; 0 is only a hint.
  // 'rise': the nine seconds in which it comes back, or its last phrase alone when calm. 'letter': a caught envelope, in a ride. Returns how long the tune lasts. hush() stops it.
  homeward(what, calm) {
    if (what === 'letter') { this.play('letter'); return 0; } if (!ready()) return 0; const D = homely(), full = what === 'rise', m = full ? 15 : lim(what | 0, 0, 15);
    if (full) {
      const cut = calm ? 7 : 0, G = tell(calm ? 5.2 : 13), t = now() + .02, at = (w, f) => { if (w >= cut - .001) f(t + w - cut); }, air = (d, w, len, v = 1) => at(w, u => { hum(G, D(d), u, len, .12 * v); if (w >= 3) lullBell(G, D(d + 7), u, .075 * v); });
      // First the place, and two notes nobody can quite put a name to. Then the glow, and people.
      at(0, u => ground(G, D, u, 5)); air(4, .1, .55, .7); air(7, .75, .9, .7); at(1.5, u => warm(G, D, [0, 2, 4], u, 1.6)); air(4, 1.5, .5, .85); air(8, 2, .95, .85);
      // The windows, one after another, and the buildings behind them.
      [4, 7, 9, 7, 9, 12].forEach((d, i) => at(3 + i * .5, u => { latch(G, D, d, u, i % 3 ? .1 : .19); tone(G, 'sine', D(d + 7) * (d > 8 ? 1 : 2), u + .25, .4, .045, 0, 0, .002); }));
      for (const [d, b, len] of LULL.air.slice(0, 6)) air(d, 3 + b * .5, len * .5); at(3, u => warm(G, D, LULL.ch[0], u, 1.5)); at(4.5, u => warm(G, D, LULL.ch[1], u, 1.5));
      // The name, at the top of the tune; and then the way home.
      at(4.6, u => ground(G, D, u, 5.4, .11)); at(6, u => warm(G, D, [0, 2, 4], u, 1.5, .07)); air(9, 6, .5); air(11, 6.5, 1, 1.25); at(6.5, u => [7, 9, 11, 14].forEach((d, i) => lullBell(G, D(d + 7) / 2, u + i * .06, .07))); if (calm) at(7, u => { warm(G, D, [0, 2, 4], u, .55); ground(G, D, u, 3.4); hum(G, D(9), u, .5, .1); });
      at(7.5, u => warm(G, D, LULL.ch[2], u, 1.5, .07)); air(8, 7.5, .5); air(4, 8, .5); air(6, 8.5, .5); for (const w of [6, 6.5, 7, 7.5, 8, 8.5]) at(w, u => latch(G, D, 4, u, w % 1.5 ? .07 : .15));
      // You are in, and the door is shut.
      at(9, u => { hum(G, D(7), u, 2.3, .12); lullBell(G, D(14), u, .05); warm(G, D, [0, 2, 4], u, 2.4, .05); ground(G, D, u, 2.8, .09); hit('wood', u, .22, .62, G); tone(G, 'triangle', D(0), u, .22, .16, D(-7), 0, .002); }); return calm ? 4.8 : 11.8;
    }
    const q = .42, G = tell(m ? 5.9 : 2.6, .12), t = now() + .06;
    if (!m) { hum(G, D(4), t, .7, .06); hum(G, D(7), t + .75, 1.3, .06); return 2.4; }
    if (m & 1) { for (const [d, b, len] of LULL.air) { hum(G, D(d), t + b * q, len * q, .1); lullBell(G, D(d + 7), t + b * q, .085); } const d = m === 15 ? 7 : 9; hum(G, D(d), t + 9 * q, 1.3, .11); lullBell(G, D(d + 7), t + 9 * q, .085); }
    if (m & 2) LULL.ch.forEach((c, i) => warm(G, D, c, t + i * 3 * q, 3 * q * (i > 2 ? 1.1 : 1), m === 2 ? .1 : .066));
    if (m & 4) for (let b = 0; b < 10; b++) { const c = LULL.ch[Math.floor(b / 3)]; latch(G, D, c[b % 3] + 7, t + b * q, (b % 3 ? .17 : .28) * (m & 3 ? .8 : 1.9)); if (b % 3 === 2) latch(G, D, c[1] + 7, t + (b + .5) * q, m & 3 ? .07 : .16); }
    if (m & 8) { for (const b of [0, 3, 6, 9]) { ground(G, D, t + b * q, b > 8 ? 1.7 : 4 * q, m & 3 ? .07 : .12); if (!(m & 3)) tone(G, 'sine', D(7), t + b * q, 3.6 * q, .09, 0, 0, .2); } }
    return 5.7;
  },
  maren(lines = 4) {
    if (!ready()) return 0; const m = lim(lines | 0, 1, 4), D = d => hz(62 + MAJ[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7)), q = m === 4 ? .27 : .24; let len = 0; for (let i = 0; i < m; i++) for (const [, l] of AIR[i]) len += l; const G = tell(len * q + .8); let w = now() + .3;
    for (let i = 0; i < m; i++) { const span = AIR[i].reduce((a, [, l]) => a + l, 0) * q, ch = AIRCH[i], part = ch.length > 2 ? [4, 4, 7] : [6, 6]; let c0 = w; ch.forEach((c, j) => { for (const e of [0, 2, 4]) tone(G, 'triangle', D((c > 3 ? c - 7 : c) + e), c0, part[j] * q * 1.15, .055, 0, 1500, .12); c0 += part[j] * q; });
      AIR[i].forEach(([d, l], j) => { if (j < 4) breath(D(d + 7), w, l * q * 1.15, .15, G); else { bell(D(d + 7), w, .15, G); if (i === 3) breath(D(d), w, l * q, .1, G); } w += l * q; }); }
    return len * q;
  },
  // kind: rain, snow, petals (or leaves), mist or starfall; anything else is silent. strength: 0 to 1. Call it once, or as often as it changes. Stops at the end of a ride and with a new song.
  weather(kind, strength = 1) { const q = kind === 'leaves' ? 'petals' : own(SKY, kind) ? kind : '', v = q ? lim(+strength || 0, 0, 1) : 0; if (q === sky && Math.abs(v - skyV) < .03) return; sky = q; skyV = v; bed(); },
  // Lets the song come back early, for a card that is closed before its tune is over.
  hush() { if (ac) hush(); },
  // The storyteller is speaking over a ride: the song steps back for this many seconds.
  aside(secs) { if (ready()) tell(secs, .3); },
  // The first ride begins by one lamp. v: 1 in the dark, 0 when the road has opened out.
  dawn(v) { if (!ready()) return; dim = lim(v, 0, 1); if (dim && !dimWas) this.play('lamp'); if (dimWas > .35 && dim <= .35) this.play('morning'); dimWas = dim; },
  // The end of a delivery: the tune walks up to a beat, lands on its home chord and stops. Returns the seconds until it lands.
  finale() { return via(songOut, songEcho, () => this.land()); },
  land() {
    if (room) set(room.gain, 1, .1);
    if (before) shake();
    pull = push = pushTempo = 0; if (ac) { set(veil.frequency, 18000, .08); set(hushG.gain, 0, .2); }
    this.weather('');
    if (!ready() || !next) return 1.3; const t = now(), q = six(); let u = next + ((4 - n % 4) % 4) * q; while (u < t + 1.15) u += 4 * q; endAt = u; bars.push([u, 0]); if (bars.length > 4) bars.shift();
    [[4, 4], [5, 3], [6, 2], [8, 1]].forEach(([d, b]) => { ping(k(d), u - b * q, .2, .16); snare(u - b * q, .1 + (4 - b) * .03); });
    musG.gain.setTargetAtTime(0, u - .03, .025); [-7, -3, 0, 2, 4, 7].forEach((d, i) => { const a = tone(out, 'sawtooth', k(d), u, 4.6, .045, 0, 3000, .012); a.connect(echo); tone(out, 'triangle', k(d), u + i * .012, 5, .08); });
    tone(out, 'sine', k(0) / 4, u, 2.6, .22, k(0) / 8 * 1.98); hit('kick', u, .55, 1, out); hit('crash', u, .18, 1, out); [7, 9, 11, 14].forEach((d, i) => ping(k(d), u + (i + 1) * q, 1.1, .13)); return u - t;
  },
  // mood: true or 'night' for a night run, 'secret' for a secret course.
  // The recordings, from tunes.js: { song: { file, gain, bpm, key, sc, from, to, ch } }. from and to are bars; ch is one chord for each half bar. beats: 3 makes it a waltz, with one chord for each bar.
  tunes(list) { if (typeof fetch === 'function') for (const id in list) enlist(id, list[id]); },
  // The quiet tune under the storyteller, for a player with a sound context of its own (scenes.js). old: the tune made in code, played if the recording is missing or late. It answers to start, page, hold and stop, as the old one does. Nothing if there is no recording.
  bed(ctx, to, old) {
    if (!own(TUNES, 'story')) return null; const { T, g } = TUNES.story, d = 15 / T.bpm, out = ctx.createGain(), nodes = new Set(); out.gain.value = T.gain || 1; out.connect(to); let f = null, at = 0, due = 0, busy = false, timer = 0, born = 0, use = null, turned = null, held = false, over = false;
    const give = () => { if (over || use) return; use = old || {}; clearInterval(timer); if (use.start) { use.start(); if (turned) use.page(...turned); if (held) use.hold(true); } };
    const feed = () => { const t = ctx.currentTime; if (over || use || held) return; if (!f) { if (t - born > WAIT) give(); return; } if (busy || due && due - t > 3.5) return; busy = true; const left = g.end * d - at, len = left < PIECE * 1.5 ? left : PIECE;
      unpack(f, LEADIN + at, len + JOIN, ctx).then(({ b, skip }) => { if (over || use) return; const t = ctx.currentTime, first = !due, w0 = first ? t + .06 : due, w = Math.max(w0, t + .02), late = w - w0, s = ctx.createBufferSource(), a = ctx.createGain(); due = w0 + len; busy = false; at += len; if (at > g.end * d - .01) at = (g.end - g.span) * d; if (late >= len) return;
        s.buffer = b; s.connect(a); a.connect(out); a.gain.value = 0; a.gain.setValueAtTime(0, w); a.gain.linearRampToValueAtTime(1, w + (first ? .4 : JOIN)); a.gain.setValueAtTime(1, Math.max(w + .4, due)); a.gain.linearRampToValueAtTime(0, Math.max(w + .4, due) + JOIN); s.start(w, skip + late, len - late + JOIN); nodes.add(s); s.onended = () => { nodes.delete(s); s.disconnect(); a.disconnect(); }; }, () => { if (due) { due = 0; } give(); }); };
    return { start() { born = ctx.currentTime; load('story').then(q => { f = q; feed(); }, give); timer = setInterval(feed, 250); }, page(...a) { turned = a; if (use && use.page) use.page(...a); }, hold(v) { held = v; if (use && use.hold) use.hold(v); else v ? ctx.suspend() : ctx.resume(); }, stop() { if (over) return; over = true; clearInterval(timer); if (use && use.stop) use.stop(); const t = ctx.currentTime; out.gain.setTargetAtTime(0, t, .12); for (const s of nodes) try { s.stop(t + .8); } catch (e) { } setTimeout(() => out.disconnect(), 1500); }, get recorded() { return !use && !!due; } };
  },
  get reel() { return reel ? { id: reel.id, on: reel.on, fell: reel.fell, n: reel.n, next: reel.next, due: reel.due, nodes: reel.nodes.size, files: Object.keys(files) } : null; },
  fetch(i) { if (volumes[0] && own(TUNES, i)) load(i).catch(() => {}); }, // brings a tune in before it is wanted
  song(i, v, mood) { if (i !== (before ? before[0] : song)) opening = null; if ((i !== song || endAt) && !rests(i)) delete place[i]; const night = mood && mood !== 'secret', hid = mood === 'secret'; if (gone || i !== song || endAt || hid !== secret || !!night !== !!dark) hush(); if (i !== song || endAt) this.weather(''); before = null; near2 = 0; base = 0; carry = gone = 0; leave(); if (!get(i).order) road = 0; flowNow = prog = heat = pull = push = pushTempo = 0; chasing = racing = false; if (i !== song || endAt) lifted = 0; quietNow = true; arc = ''; restDone = false; if (v > 1 && typeof i === 'number') { takes[i] = (takes[i] || 0) + 1; mate = (i % 7 + takes[i] - 1) % MATES.length; } dim = dimWas = 0; if (hid !== secret) { secret = hid; n = 0; bars = []; } if (endAt) { endAt = 0; next = 0; musG.gain.cancelScheduledValues(0); musG.gain.setTargetAtTime(1, now(), .02); i === song && (n = 0); } if (i !== song || !!night !== !!dark) { song = i; n = 0; bars = []; } dark = night ? 3 : 0; moon = !!night; want = v; duckEnd = 0; if (sky) bed(); rush = night ? 1.05 : 1; chain = 0; bend = 1; bendN = 0; shine = 0; sweetT = -9; calm(); }, level(v) { const was = want; want = before && v > 1 ? want < 2 ? 2 : want : v; if (v < 2) calm(); if (sky && was > 1 !== v > 1) bed(); }, get shape() { return { song, road, near: near2, push, pull, heat, arc, mate, level, half: (Math.floor(n / (get(song).bar || 16)) >> 3) % 2 }; }, get state() { return ac ? ac.state : 'none'; },
  // Close to the road the air is only a breath. It opens as you leave the ground, brightens with speed, and high up a thin whistle joins it. A line you hang from sings instead.
  wind(speed, air) {
    if (!ready()) return; const hi = air ? Math.max(0, wide) : 0, v = Math.max(0, speed - 7), sing = held && speed > 7; set(wind.frequency, 300 + speed * 70 + (air ? 350 + hi * 900 : 0), .1); set(windGain.gain, air ? Math.min(.15, v * (.015 + hi * .008)) : Math.min(.075, v * .0085), air ? .16 : .05);
    set(thin.frequency, sing ? 620 + speed * 55 : 1500 + hi * 1100 + speed * 45, .12); set(thinG.gain, sing ? .1 : hi > .15 && speed > 7 ? Math.min(.09, hi * .05 + v * .003) : 0, sing ? .05 : .25);
  },
  toggle(v) { on = v; if (master) master.gain.value = on ? 1.05 : 0; },
  // How loud the music and the effects are: 0 off, 1 low, 2 middle, 3 full. Anything else counts as full. Can be called before the first touch.
  mix(music, effects) {
    [music, effects].forEach((v, i) => { volumes[i] = typeof v === 'number' && isFinite(v) ? lim(Math.round(v), 0, 3) : 3; }); if (!ac) return; const [m, f] = volumes, t = now();
    for (const [g, v] of [[band, STEPS[m]], [songOut, STEPS[m]], [songEcho, STEPS[m]], [fxOut, STEPS[f] * FX_TRIM], [fxEcho, STEPS[f] * FX_TRIM], [warnOut, WARN[f] * FX_TRIM]]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(v, t, .03); }
  },
  add(id, g) { SONGS[id] = g; }, tie(beat) { if (ready() && !endAt) tie(beat); },
  // A caught note of a played ride: the tune itself, loud and clear. It is both music and effect, so it takes the louder of the two.
  tune(q, up) { if (!ready()) return; if (STEPS[volumes[0]] >= STEPS[volumes[1]] * FX_TRIM) return via(songOut, songEcho, () => this.note(q, up)); this.note(q, up); },
  note(q, up) { const g = get(song), was = lifted; lifted = up || 0; const f = hz(deg(g, q) + top(g)), t = now(); lifted = was; tone(out, 'triangle', f, t, .62, .2, 0, 0, .004).connect(echo); tone(out, 'sine', f * 2, t, .34, .07).connect(echo); tone(out, 'sine', f * 3.01, t, .16, .035, 0, 0, .002); tone(out, 'sawtooth', f, t, .3, .035, 0, 2600).connect(echo); },
  get lag() { return lag(); }, set lag(v) { set1 = v == null ? null : lim(v, 0, .5); }, get clock() { return ac ? ac.currentTime : 0; },
  quiet(v) { if (ac) bus.gain.setTargetAtTime(v ? 0 : .6, now(), .05); },
  click(at, high) { if (!ready()) return; tone(master, 'triangle', high ? 1760 : 1320, at, .07, .3 * FX_TRIM, 0, 0, .002); tone(master, 'square', high ? 880 : 660, at, .03, .08 * FX_TRIM, 0, 0, .001); },
  // more: anything after the name goes to the sound itself, such as how grand a finish is.
  play(name, ...more) { if (!ready() || typeof FX[name] !== 'function' || name === 'done' && carry && carry < 4) return; // a relay's stretch ends with the runner's own line
    const t = now(); if (t - (recent[name] || -1) < .04) return; recent[name] = t; if (racing && SMALL.has(name)) quieter(() => FX[name](t, ...more)); else if (racing && SPECIAL.has(name)) special(() => FX[name](t, ...more)); else if (WARNS.has(name)) via(warnOut, echo, () => FX[name](t, ...more)); else FX[name](t, ...more); if (racing && name === 'rocketwarn') { for (const [g, v] of [[soft, SOFT], [firm, FIRM]]) { g.gain.setTargetAtTime(v * .2, t, .008); g.gain.setTargetAtTime(v, t + .36, .08); } } },
  mote() { if (!ready()) return; const t = now(); run = t - last > .9 ? 0 : run + 1; last = t; const p = [0, 1, 2, 4, 5][run % 5] + 7 * Math.min(2, Math.floor(run / 5) % 3); const ring = () => { ping(k(p), t, .16, .12); tone(out, 'sine', k(p) * 2, t, .1, .05); }; if (racing) quieter(ring); else ring(); },
  // Called once a frame during a run. Reads the courier and never changes anything. True when something was only just missed.
  follow(S, C, view) {
    if (!ready()) return false; if (before && now() - giantT > (S.mode === 'back' ? 1.2 : .33)) shake(); const px = seen === S ? seenX : S.x; seen = S; seenX = S.x; flowNow = S.flow || 0; quietNow = !!(S.gentle || C.played); racing = !!C.rockets; moon = !!C.night && !racing && !C.secret; prog = lim((S.x - (C.x0 || 0)) / ((C.end || 1e9) - (C.x0 || 0)), 0, 1); if (push && now() - pushT > .3) push = 0; const dusk = C.night || C.quick && C.theme % 6e3 > 99; rush = (dusk ? 1.05 : 1) * (1 + (quietNow ? 0 : pushTempo)); dark = dusk ? 3 : 0; secret = !!C.secret;
    const back = S.mode === 'back', hang = S.rope >= 0 || !!S.swing || !!S.carry, free = S.on < 0 && !hang && !S.ride, glide = free && S.down && S.vy > 0 && S.vy < 8 && S.airT > .25; gliding = glide;
    const near = C.hush && S.x > C.hush.from && S.x < C.hush.to && S.mode === 'run' ? lim((8 - (S.x - S.hx)) / 7, 0, 1) : 0, lost = back && S.why === 'hush';
    // view: how far the camera is pulled out (up to 1) or in (down to -1). Without it, height above the road stands in.
    held = hang && !back; heart = Math.max(near, pull * .8); wide = back ? 0 : lim(view != null ? view : (root.Core.mainY(C, S.x) - S.y - 5) / 10, -1, 1); if (!isFinite(wide) || (view == null && wide < 0)) wide = 0;
    set(drumG.gain, (back ? .2 : glide ? .4 : 1) * (1 - pull * .75), glide ? .12 : .03); set(send.gain, wide < 0 ? .35 + wide * .2 : Math.max(glide || hang ? .55 : .35, .35 + wide * .3), .15);
    set(room.gain, before ? .8 + near2 * .8 : racing && !quietNow ? push < .1 ? CALM : LIFT : 1, before ? .15 : push > .1 ? .04 : .45);
    set(veil.frequency, lost ? 160 : back ? 500 : (moon ? 9000 : 18000) * (520 / 18000) ** Math.max(near, dim, pull * .75), back ? .05 : .09); set(hushG.gain, lost ? .5 : Math.max(near, pull * .7) * .45, .1);
    // The courier passes the place where a giant first shows, 31 before its stretch begins.
    if (C.giant && soon !== C) { soon = C; const g = 'giant-' + C.giant.region; if (volumes[0] && own(TUNES, g)) load(g).catch(() => {}); } beast = C.giant ? C.giant.giant : ''; if (own(CALLS, beast) && !S.big && called !== S && S.mode === 'run') { const x = C.giant.from - (C.giant.early || 34) + 3; if (px <= x && S.x > x && S.x - px < 3) { called = S; speak(beast, 'far', now()); const id = 'giant-' + C.giant.region; if (volumes[0] && own(TUNES, id) && !(opening && opening.id === id)) { const o = opening = { id, p: load(id).then(f => unpack(f, LEADIN, PIECE + JOIN)) }; o.p.catch(() => { if (opening === o) opening = null; }); } } }
    if (lifter !== S) { lifter = S; lifts = glow = home2 = 0; } if (C.long && S.mode === 'run' && !quietNow && next && !endAt && !before && near < .2 && !(tellG && now() < tellEnd)) [C.gate, C.home].forEach((x, i) => { const T = x > S.x ? (x - S.x) / Math.max(8, S.vx) : 9; if (T < 2.4 && !(lifts >> i & 1)) { lifts |= 1 << i; via(songOut, songEcho, () => lift(now(), T, i)); } });
    const giant = !C.daily && root.Giants && root.Giants.find && root.Giants.find(C); if (giant && S.mode === 'run' && S.x - px < 3) { const x = giant[1] - 5.4; if (px <= x && S.x > x) root.Sound.play(giant[0]); }
    if (S.ev) for (const e of S.ev) if (e[0] === 'strike' && C.items[e[1]] && C.items[e[1]].heart) root.Sound.play('thrum');
    let close = false; if (S.mode === 'run' && !S.ride && S.x > px && S.x - px < 3) for (const i of root.Core.near(C, S.x).items) {
      const o = C.items[i]; if (o && o.old && px < o.x && o.x <= S.x) root.Sound.play('old'); if (!o || S.got[i] || o.x <= px || o.x > S.x) continue; const cy = S.y - .8; let gap = 9;
      if (o.t === 'bell') gap = cy < o.y ? o.y - 1.6 - cy : cy - o.y - 1.4; else if (o.t === 'burr') gap = Math.abs(cy - .2 - o.y) - o.r - .55; else if (o.t === 'moth') gap = Math.abs(cy - root.Core.mothY(o, S.x)) - 1.15;
      if (gap > 0 && gap < .9) close = true;
    }
    if (close) root.Sound.play('close'); return close;
  },
  // 1 on the beat, fading to 0 before the next. For lights that glow in time; never for rules.
  pulse() { if (!ready() || !beats.length) return 0; const t = now(); let b = 0; for (const q of beats) if (q <= t) b = q; return b ? lim(1 - (t - b) / beatLen, 0, 1) : 0; }
};
})(globalThis);
