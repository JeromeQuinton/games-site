// Longer roads: every road goes on past the place where it used to end. The first half is the road as it always was, word for word; then the light changes and the second half begins.
// The short road stays exactly as it was, and everything else that uses it (Rush, night, jobs, races, storms, journeys, the daily road) still does.
(function (root) {
const { Courses, Drift } = root, ROADS = {}, made = {}, LOOK = 40, END = '-long';
// One road: cut is where the old road is left (it must be a place where a stretch of ground ended), road writes the rest, and at(name, d) remembers a place d from here.
function add(id, r) { ROADS[id] = r; }
const at = id => Courses.list.findIndex(c => c.id === id), has = i => !!(Courses.list[i] && ROADS[Courses.list[i].id]), key = C => C.campaignRev ? Courses.revisionKey(C.id, C.long, C.campaignRev) : C.long ? C.id + END : C.id;
// Writes the old road as far as the cut and drops the rest.
function first(w, f, cut, id) {
  let shut = false; const q = {}; for (const k in w) q[k] = k === 'here' ? w.here : (...a) => { if (!shut) w[k](...a); if (!shut && w.here().x >= cut - .01) { shut = true; if (Math.abs(w.here().x - cut) > .01) throw Error(id + ': no stretch ends at ' + cut); } return q; }; f(q);
}
function road(i) {
  if (made[i]) return made[i]; if (!has(i)) return null; const base = Courses.list[i], R = ROADS[base.id], [m, f, after] = Courses.source(i), marks = {}, spice = m.spice && Object.assign({}, m.spice, { to: R.thorns || R.cut });
  const C = Courses.Course(Object.assign({}, m, { long: 1, swift: R.swift || m.swift * 2, spice, hush: m.hush && Object.assign({}, m.hush, R.hush), show: m.show }), w => { first(w, f, R.cut, base.id); marks.half = w.here().x; R.road(w, (name, d = 0) => { marks[name] = w.here().x + d; }); });
  if (after) after(C); if (R.after) R.after(C, marks); C.half = marks.half; C.gate = marks.gate; C.home = marks.home; C.look = LOOK + i; C.base = m.theme; Drift.finish(C);
  // The six flames: those in the first half stay where they are, and the others have a new place further on.
  const own = base.items.filter(o => o.t === 'wick'), moved = R.flames || {}; for (const o of own) { const q = moved[o.set * 3 + o.n] || [o.x, o.y]; C.items.push({ t: 'wick', set: o.set, n: o.n, x: q[0], y: q[1], id: C.items.length }); } Courses.index(C); return made[i] = C;
}
// The names of its stretches between lamps, one more than there are lamps. id: with -long on the end.
const names = id => id.endsWith(END) && (ROADS[id.slice(0, -END.length)] || {}).names;
// What the village shows without building the road first.
const swift = c => ROADS[c.id] && ROADS[c.id].swift || c.swift;
// A long delivery counts for the road as a whole: its lights, a clean ride, and both times to beat. The short road's own best time is never touched. n: the long ride's record. t: the long road's times, [Express, Vesper].
function credit(save, id, n, t) {
  const was = save.best[id], b = save.best[id] = Object.assign({}, was); b.lights = Math.max(b.lights || 0, n.lights || 0); b.clean = !!b.clean || !!n.clean; b.sweet = Math.max(b.sweet || 0, n.sweet || 0); if (!was) { b.time = n.time; b.far = 1; }
  const k = save.kept[id] || [false, false]; save.kept[id] = [!!k[0] || n.time <= t[0], !!k[1] || !!t[1] && n.time < t[1]]; return b;
}
// The short road's best time, or nothing if only the long road has been ridden.
const near = b => b && b.time && !b.far ? b.time : 0;
root.Long = { ROADS, LOOK, add, has, at, key, road, swift, credit, near, names, END };
})(typeof window === 'undefined' ? globalThis : window);
