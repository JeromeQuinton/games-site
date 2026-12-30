// The Hollow King's road, the fifth Shadows ride: one for each weapon, on the same ground. It is not in Arms.roads, whose rides have arrangements that take turns. Here the player chooses, and what is chosen goes where the turn would. w: 1 bow, 2 fire, 3 bell, 4 glass.
(function (root) {
const A = root.Arms, { Course } = root.Courses, s = (d, h, a) => ['foe', d, h, 'snuff', a], shell = d => ['foe', d, 0, 'shell'], FLY = { zoom: 7, up: 2 }, LEN = 178, made = {};
const NAMES = ['', 'Moonbow', 'Starfire', 'Thunderbell', 'Moonglass'];
// What he does, by place. F a fist falls, V his face leans in, C his crown falls, d a shard falls, l an arm sweeps low, h an arm sweeps high. F, V and C leave an opening.
const KIND = { F: 'fist', V: 'face', C: 'crown', d: 'shard', l: 'low', h: 'high' };
const PLAN = {
  arms: [[5, '30F 52F 72F 104F 122F 136F 160F'], [3, '26l 42h 60V 72V 84l 100V 114h 128V 142l 160V'], [3, '24d 33d 42d 58C 74C 90d 98d 108h 122C 134l 144C 156d 168C']],
  glass: [[5, '52F 112F 140F', '26l 41l 66l 74l 98l 124l 152l 162q'], [4, '34l 58h 104l 142h', '24l 46l 70l 78l 92l 118q 130l 154l 164l'], [5, '24d 33d 56d 104d 112d 148d', '44q 66l 74l 90l 97q 122q 130l 138l 158q 166l']]
};
const items = (n, plan) => plan.split(' ').map(q => ['foe', parseFloat(q), 0, KIND[q.slice(-1)], n]);
A.King.PLAN = PLAN; A.King.LEN = LEN;
A.King.road = k => made[k] || (made[k] = A.King.finish(Object.assign(Course({ id: 'a-king', name: 'The Hollow King', line: 'He wears every lamp he ever put out.', theme: 5, song: 'giant-2', swift: 60, rush: 1, pace: 1, draws: {}, need: 15, free: 3, n: 4, turn: k - 1, hard: 1, card: '' }, w => {
  const P = k === 4 ? PLAN.glass : PLAN.arms; w.g(12, 1).g(18, 3, .2, [['row', 4, 6]])
  .g(20, 0, 0, [['beacon', 3], ['arm', 11, 2.3, k]]).g(64, 2, 0, k === 4 ? [['foe', 0, 0, 'juggler', 60, 2, '24l 40l 54l', 12]] : k === 1 ? [s(18, 3.4, .2), s(21, 3.4, .2), s(40, 1.4, .1), s(54, 3.4, .2)] : k === 2 ? [shell(14), s(18, 1.2, .1), shell(30), s(42, 1.2, .1), shell(54)] : [shell(16), s(30, 1.4, .1), shell(42), shell(54)]).say(['', 'Something is coming. Warm up your bow', 'Something is coming. Warm up the fire', 'Something is coming. Warm up the bell', 'Something is coming. Turn what it throws'][k], -58);
  [0, 1, 2].forEach(n => { w.shot(0, LEN + 34, FLY).g(14, 0, 0, [['beacon', 2], ['arm', 9, 2.3, k]]).g(LEN, 0, 0, items(n, P[n][1]).concat([['arm', 80, 2.3, k]], P[n][2] ? [['foe', 0, 0, 'palm', n, 99, P[n][2], 13.5]] : [])).g(20, 1, 0, [['row', 3, 5]]); });
  w.g(40, 3, 0, [['row', 6, 10]]).g(46, 0, 0); }), { w: k, kingPlan: { plan: P0(k) } })));
// The bow strikes from afar, so he takes one more from it in each stage.
function P0(k) { return (k === 4 ? PLAN.glass : PLAN.arms).map((q, n) => [q[0] + (k === 1 ? 1 : 0), LEN]); }
Object.defineProperty(A, 'kings', { get: () => [1, 2, 3, 4].map(A.King.road), configurable: true });
})(globalThis);
