// The ways to ride a course: by day, Rush, by night, a job or a race. Words and rules only; game.js shows them.
// They all work alike: choose one, read what it is, and the red button starts it. One that is not open yet can still be chosen, and says what opens it.
(function (root) {
const FAST = 'Rockets, a thief to catch and four power-ups.', DARK = 'It is faster, with the Hush behind you.', here = 'Opens when you deliver this course';
const small = w => w.replace(/^The /, 'the ');
// q: marks (0 to 3 held here), done (delivered), rush (null where there is none), night, job (null where there is none), race. seen: which ways have been looked at.
function list(q) {
  const out = [{ id: 'day', name: '☀ Day', open: true, note: `${q.marks} of 3`, go: q.done ? 'Ride by day' : 'Ride' }];
  if (q.rush) { const r = q.rush; out.push({ id: 'rush', name: '» Rush', open: r.open, fresh: r.open && !r.seen, note: !r.open ? 'Locked' : r.time ? r.time : 'Untried', go: r.open ? 'Ride the Rush' : 'Rush is locked', tried: !!r.time, head: r.open ? 'The same road, faster' : here, text: r.open ? `${FAST} It keeps its own best time.` : `Then ride it faster. ${FAST}` }); }
  { const n = q.night, left = 2 - q.marks; out.push({ id: 'night', name: '☾ Night', open: n.open, fresh: n.open && !n.seen, note: !n.open ? `${left} to go` : n.moon ? 'Won ✓' : n.time ? n.time : 'Untried', go: n.open ? 'Ride at night' : 'Night is locked', tried: !!n.time, head: n.open ? 'The same road in the dark' : `Opens with ${left === 1 ? 'one more mark' : 'two marks'} on this course`, text: n.open ? `${DARK} Bring 3 lights home for the moon mark.` : `The same road in the dark. ${DARK}` }); }
  if (q.job) { const j = q.job; out.push({ id: 'job', name: '✉ Job', open: j.open, fresh: j.open && !j.seen, note: !j.open ? 'Locked' : j.n ? 'Done ✓' : 'Waiting', go: j.open ? `Meet ${small(j.who)}` : 'Job is locked', who: j.open ? j.who : '', head: j.open ? `${j.who} needs ${j.item}` : here, text: j.open ? `${j.kind}. Pays ${j.n ? '20 sparks now.' : '80 sparks.'}` : `${j.who} will need ${j.item}.` }); }
  { const r = q.race, n = r.names.length, all = r.names.map((w, k) => k && k === n - 1 ? 'or ' + w : w).join(n > 2 ? ', ' : ' '); out.push({ id: 'race', name: '⚑ Race', open: true, fresh: r.fresh, note: !q.done ? 'A friend' : `${r.beaten} of ${r.of} won`, go: q.done ? 'Choose a rival' : 'Race a friend', head: q.done ? 'Outrun the Hush' + (n ? `, or race ${all}` : ', or race a friend') : 'Race a friend here', text: q.done ? r.next ? `${r.next.name} turns up once ${r.next.from} courses are delivered.` : 'You can race a friend here too.' : 'Rivals come out once you have delivered this course.' }); }
  return out;
}
root.Ways = { list };
})(typeof window === 'undefined' ? globalThis : window);
