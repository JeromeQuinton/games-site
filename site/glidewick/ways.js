// The ways to ride a course: by day, Rush, by night, a job or a race. Words and rules only; game.js shows them.
// They all work alike: choose one, read what it is, and the red button starts it. One that is not open yet can still be chosen, and says what opens it.
(function (root) {
const FAST = 'Rockets, a thief to catch and four power-ups.', DARK = 'It is faster, with the Hush behind you.', here = 'Opens when you deliver this course';
const small = w => w.replace(/^The /, 'the ');
// q: marks (0 to 3 held here), done (delivered), rush (null where there is none), night, job (null where there is none), race, storm (null where there is none, or before storms have turned up). seen: which ways have been looked at.
function list(q) {
  const out = [{ id: 'day', name: '☀ Day', open: true, note: `${q.marks} of 3`, go: q.done ? 'Ride by day' : 'Ride' }];
  if (q.rush) { const r = q.rush; out.push({ id: 'rush', name: '» Rush', open: r.open, fresh: r.open && !r.seen && !r.time, note: !r.open ? 'Locked' : r.time ? r.time : 'Untried', go: r.open ? 'Ride the Rush' : 'Rush is locked', tried: !!r.time, head: r.open ? 'The same road, faster' : here, text: r.open ? `${FAST} It keeps its own best time.` : `Then ride it faster. ${FAST}` }); }
  { const n = q.night, left = 2 - q.marks; out.push({ id: 'night', name: '☾ Night', open: n.open, fresh: n.open && !n.seen && !n.time, note: !n.open ? `${left} to go` : n.moon ? 'Won ✓' : n.time ? n.time : 'Untried', go: n.open ? 'Ride at night' : 'Night is locked', tried: !!n.time, head: n.open ? 'The same road in the dark' : `Opens with ${left === 1 ? 'one more mark' : 'two marks'} on this course`, text: n.open ? `${DARK} Bring 3 lights home for the moon mark.` : `The same road in the dark. ${DARK}` }); }
  if (q.job) { const j = q.job; out.push({ id: 'job', name: '✉ Job', open: j.open, fresh: j.open && !j.seen, note: !j.open ? 'Locked' : j.n ? 'Done ✓' : 'Waiting', go: j.open ? `Meet ${small(j.who)}` : 'Job is locked', who: j.open ? j.who : '', head: j.open ? `${j.who} needs ${j.item}` : here, text: j.open ? `${j.kind}. Pays ${j.n ? '20 sparks now.' : '80 sparks.'}` : `${j.who} will need ${j.item}.` }); }
  { const r = q.race, n = r.names.length, all = r.names.map((w, k) => k && k === n - 1 ? 'or ' + w : w).join(n > 2 ? ', ' : ' '); out.push({ id: 'race', name: '⚑ Race', open: true, fresh: r.fresh, note: !q.done ? 'A friend' : q.storm ? `${r.beaten} of ${r.of}` : `${r.beaten}/${r.of} won`, go: q.done ? 'Choose a rival' : 'Race a friend', head: q.done ? 'Outrun the Hush' + (n ? `, or race ${all}` : ', or race a friend') : 'Race a friend here', text: q.done ? r.next ? `${r.next.name} turns up once ${r.next.from} courses are delivered.` : 'You can race a friend here too.' : 'Rivals come out once you have delivered this course.' }); }
  if (q.storm) { const t = q.storm; out.push({ id: 'storm', name: '☂ Storm', open: t.open, fresh: t.open && !t.seen && !t.won, note: !t.open ? 'Locked' : `${t.won} of ${t.of}`, go: t.open ? 'Choose a storm' : 'Storm is locked', head: t.open ? 'The same road in a storm' : here, text: 'Gusts blow out your lights. Your rank and improved gear help here.' }); }
  return out;
}
// ---- After a ride: the best thing the player did, then the nearest thing within reach. Plain facts in, plain words out; test/lead.test.js checks the order.
const one = t => Math.round(t * 10) / 10, say = t => t.toFixed(1) + 's', NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'], num = n => NUM[n] || String(n), many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
// Praise for these alone sounds odd over a card full of slips.
const SMALL = new Set(['newmove', 'streak', 'moves', 'skim', 'sweet', 'smooth', 'air', 'feet']);
// Everything true and worth saying about a ride, best first. Each is [rank, key, words, a second line].
// Rank 1 is what the ride was for, 2 a first, 3 a record, 4 a feat, 5 something ordinary that still went well.
function leads(q) {
  const out = [], add = (rank, key, head, sub) => out.push({ rank, key, head, sub: sub || '' }), slips = q.falls + q.hits, rough = !!q.now && (slips > 3 || slips > 1 && q.lights < 2), had = q.was || [], got = k => !!(q.now && q.now[k]) && !had[k], r = q.race, moves = q.moves || [];
  // 1. What the ride was for.
  if (q.story) add(1, 'story', `You finished ${q.story}`);
  if (r && r.ok) r.id === 'hush' ? add(1, 'race', 'You outran the Hush', 'It never caught you.') : add(1, 'race', r.me && r.me === r.them && r.id !== 'friend' ? `A tie with ${r.name}, and it is yours` : `You beat ${r.name}${r.id === 'friend' && one(-r.gap) ? ' by ' + say(-r.gap) : ''}`);
  if (q.dare) add(1, 'dare', 'You met the challenge'); if (q.job === 'new') add(1, 'job', `Job done for ${small(q.who)}`);
  // 2. Firsts.
  if (q.vesper != null) add(2, 'vesper', `You beat Vesper${one(q.vesper) ? ' by ' + say(q.vesper) : ''}`, 'Her record is yours. She is pretending not to mind.');
  if (q.safe) add(2, 'safe', `${q.safe} is safe`, q.last ? 'That was the last road of all. There is more to find on every one.' : 'The Hush has gone quiet.');
  if (q.whole) add(2, 'whole', `${q.whole} is whole again`, 'All 36 lights are home.');
  if (q.turned) add(2, 'turned', 'You outran the Hush', 'It came back for you, and you kept ahead.');
  if (q.secret && q.first) add(2, 'secret', 'You found the way', `${q.name} was never meant to be crossed.`);
  if (q.delivered === 1 && q.first) add(2, 'delivery', 'Your first delivery', 'Every road has three marks to win. Marks bring prizes.');
  if (q.moon) add(2, 'moon', 'The moon mark is yours', 'Three lights home in the dark.');
  if (q.fresh) add(2, 'newmove', `Your first ${q.fresh}`, q.did || 'It is in your move book now.');
  if (got(2) && !slips) add(2, 'clean', q.night ? 'Clean in the dark' : q.cleans === 1 ? 'Your first clean ride' : q.first ? 'A clean first delivery' : 'First clean ride here', 'No falls and no hits.');
  if (got(1) && q.time <= q.swift) add(2, 'express', 'Express mark earned', one(one(q.swift) - one(q.time)) ? `${say(one(q.swift) - one(q.time))} to spare.` : 'Only just.');
  // 3. Records.
  const old = q.old || 0, by = old ? one(one(old) - one(q.time)) : 0;
  if (old && q.time < old) add(3, 'best', by ? `${q.quick ? 'Best Rush time' : 'New best time'}, by ${say(by)}` : `Your fastest ${q.quick ? 'Rush' : 'ride'} yet`, by ? `${say(q.time)}, down from ${say(old)}.` : 'By less than a tenth of a second.');
  if (got(0) && q.lights > 4) add(3, 'bright', 'Bright cargo earned', `${many(q.lights, 'light')} home.`);
  // 4. Feats.
  if (q.giant) add(4, 'giant', `You outran ${q.giant}`, 'It never touched you.');
  if (q.thief) add(4, 'thief', 'You caught the thief', 'That was worth 25 sparks.');
  if (q.streak > 2) add(4, 'streak', `${q.streak} perfect landings in a row`);
  if (q.now && !slips && !got(2)) r && !r.ok ? add(4, 'again', 'Not one slip, all the same', 'The delivery still counts.') : add(4, 'again', 'Clean from start to end', 'Nothing laid a finger on you.');
  if (q.practice && !slips) add(4, 'again', 'No slips at all');
  if (moves.length > 1) add(4, 'moves', `${num(moves.length)} named moves in one ride`);
  if (q.job === 'again') add(4, 'job', `Job done for ${small(q.who)}`);
  if (q.cap && q.lights >= q.cap) add(4, 'full', 'Every light brought home');
  if (q.skim > 2) add(4, 'skim', `${q.skim} near misses`, q.hits || r && !r.ok ? '' : 'Nothing touched you.');
  if (q.sweet > 3) add(4, 'sweet', `${q.sweet} perfect moments`);
  // 5. What still went well.
  if (q.quick && !q.old) add(5, 'rush', 'Your first Rush here', 'Now you have a time to beat.');
  if (q.first && q.name) add(5, 'here', q.night ? 'Home through the dark' : `${q.name} delivered`, slips > 2 ? `${num(slips)} slips, and you kept going.` : '');
  if (moves.length === 1) add(5, 'moves', `${moves[0]}, done`, 'A named move, and not an easy one.');
  if (q.sweet > 0 && q.sweet < 4) add(5, 'sweet', q.sweet === 1 ? 'One perfect moment' : `${num(q.sweet)} perfect moments`);
  if (q.now && q.lights > 0 && !(q.cap && q.lights >= q.cap)) add(5, 'lights', `${many(q.lights, 'light')} safely home`);
  if (q.skim > 0 && q.skim < 3) add(5, 'skim', q.skim === 1 ? 'One very near miss' : 'Two very near misses');
  if (q.smooth > 4) add(5, 'smooth', `${q.smooth} smooth landings`);
  if (!q.falls && q.hits) add(5, 'feet', 'Not one fall', 'You were hit, but you stayed up.');
  if (q.air >= 3) add(5, 'air', `${q.air.toFixed(1)} seconds in the air`, 'That was your longest flight.');
  add(5, 'home', 'You made it to the end', slips > 2 ? r && !r.ok ? 'That road argued the whole way.' : 'That road argued the whole way. You won.' : '');
  if (rough) for (const o of out) if (SMALL.has(o.key)) o.rank = 6;
  return out.map((o, i) => [o, i]).sort((a, b) => a[0].rank - b[0].rank || a[1] - b[1]).map(o => o[0]);
}
// The one line that leads. used: the keys that led the last two rides, newest last. Something that led lately gives way, but a feat never gives way to something ordinary, and what the ride was for always leads.
function lead(q, used = []) {
  const all = leads(q), top = all[0], had = used.slice(-2); if (top.rank === 1) return top;
  return all.find(o => !had.includes(o.key) && o.rank < 6 && (top.rank === 5 || o.rank < 5)) || all.find(o => o.key !== had[had.length - 1] && o.rank < 6 && (top.rank === 5 || o.rank < 5)) || top;
}
// The nearest thing within reach, or null. What the ride was for comes first, then the closest mark or time.
function near(q) {
  const r = q.race, d = q.missed, slips = q.falls + q.hits, had = q.held || [], all = [], add = (far, text) => all.push([far, text]), up = (v, k = 1) => Math.max(1 / k, Math.ceil(v * k - 1e-6) / k);
  if (r && !r.ok && r.id === 'friend' && r.gap >= 0 && r.gap < q.time * .15) return `${say(Math.max(.1, r.gap))} behind ${r.name}`;
  if (r && !r.ok && r.id !== 'friend' && r.id !== 'hush') { const n = r.them - r.me + 1; if (n > 0 && n <= (r.unit === 'lamps' ? 2 : Math.max(3, r.them * .15))) return `${n} more ${n === 1 ? r.unit.replace(/s$/, '') : r.unit} to beat ${r.name}`; }
  if (d) { const n = d.n - d.got; if (d.kind === 'time' && q.time - d.n < d.n * .15) return `${say(up(q.time - d.n, 10))} too slow for the challenge`; if (d.kind === 'thorn' && n <= 3) return `${many(n, 'more bounce')} to meet the challenge`; if (d.kind === 'motes' && n <= d.n * .15) return `${many(n, 'spark')} short of the challenge`; if (d.kind === 'air' && n < 2) return `${say(up(n, 10))} more in the air to meet the challenge`; }
  if (q.show > 0 && q.show < 4) return `${many(q.show, 'more perfect')} for ${small(q.who)}`;
  if (q.night) { const n = 3 - q.lights; if (!q.moonHeld && n > 0 && n < 3) add(n, `${many(n, 'light')} from the moon mark`); }
  else if (q.marks) {
    const l = 5 - q.lights, t = q.time - q.swift; if (!had[0] && l > 0 && l < 3 && q.cap > 4) add(l, `${many(l, 'light')} from Bright cargo`); if (!had[1] && t > 0 && t <= q.swift * .15) add(t / q.swift * 20, `${say(Math.max(.1, t))} from the Express mark`); if (!had[2] && slips > 0 && slips < 3) add(slips + .5, `${num(slips)} slip${slips > 1 ? 's' : ''} from the Clean mark`);
  }
  if (q.old && q.time > q.old && q.time <= q.old * 1.1) add(2 + (q.time / q.old - 1) * 20, `${say(Math.max(.1, one(one(q.time) - one(q.old))))} from your best ${q.quick ? 'Rush' : 'time'} here`);
  const top = all.sort((a, b) => a[0] - b[0])[0]; return top ? top[1] : null;
}
root.Ways = { list, leads, lead, near };
})(typeof window === 'undefined' ? globalThis : window);
