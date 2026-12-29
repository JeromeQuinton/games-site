// Places to rest in the Deep Wood: which one stands in the clearing round a tall lamp, what is said there, and which ones have been seen. Words and rules only, no gifts or strength; loads in Node after deep.js.
// Drawings are in art-nooks.js by the same id. A run keeps its choices in run.nooks = { 5: 'pond' }. Kept for good: save.nooks = { seen: { pond: 2 }, last: 'pond' }, which old saves do not have.
// Every opening line goes with every answer, whoever is there. No quests, no neighbours from the story, no way to walk in words: the map is turned on the screen.
(function (root) {
'use strict';
const DEEP = 10; // the ones marked low are only ever found past this depth
const NOOKS = [
  { id: 'pond', name: 'The patient pond', use: 'Tap the float', note: 'A mole in waders, fishing. Nobody has told the fish.',
    first: { sorrel: 'Caught anything?', kit: 'What are you using for bait?', moss: 'That’s good pond, that is.', purl: 'There is no hook on that line.', brass: 'Nice stool.', nim: 'How long has he been here?' },
    reply: { sorrel: 'Quietly. He’s busy.', kit: 'The fish just looked at me. I think it won.', moss: 'I don’t think he wants the fish. He just likes the sitting.', purl: 'One fish, and it seems to be in charge.', brass: 'Shh. This is the good bit.', nim: 'I shall put down “no catch, everybody happy”.' } },
  { id: 'kettle', name: 'The hollow tree', use: 'Lift the lid', note: 'A kettle on the boil, and a dormouse who isn’t getting up for it.',
    first: { sorrel: 'Somebody’s left the kettle on.', kit: 'Is this anybody’s tea?', moss: 'There’s a dormouse in the cup.', purl: 'A kettle, in a tree. Perfectly sound.', brass: 'That lid wants a new knob.', nim: 'Steam observed. Nobody in charge.' },
    reply: { sorrel: 'Leave it as we found it. Lid on, voices down.', kit: 'It turned over. We’re fine. Nobody breathe.', moss: 'Let it sleep. It’s got the whole tree tucked in round it.', purl: 'It’s asleep in the only cup. That settles that.', brass: 'It’s snoring. In time with the kettle.', nim: 'I move that we whisper.' } },
  { id: 'post', name: 'The wrong post box', use: 'Post a leaf', note: 'A post box with a wren in it. She sends everything back.',
    first: { sorrel: 'Who’d post a letter down here?', kit: 'I bet it’s full of birthday money.', moss: 'Somebody’s nesting in it.', purl: 'The next collection is “later”.', brass: 'Good solid box. Somebody polishes that knob.', nim: 'At last. A proper system.' },
    reply: { sorrel: 'It came straight back. She doesn’t mess about.', kit: 'Returned to sender. I’ve never felt so organised.', moss: 'She’s read it, mind. Both sides.', purl: 'She has corrected it. There’s a small tick.', brass: 'Not enough stamps on it, I expect.', nim: 'She has stamped it. I may cry.' } },
  { id: 'knitting', name: 'The long scarf', use: 'Hold the wool', note: 'A spider knitting a scarf. She hasn’t said who it’s for. It’s very long.',
    first: { sorrel: 'Is that a scarf or a road?', kit: 'Two needles, eight legs. That’s showing off.', moss: 'Mind the wool, everybody.', purl: 'She hasn’t looked down once.', brass: 'Lovely tight stitches.', nim: 'Has anybody asked who it’s for?' },
    reply: { sorrel: 'I’ve held shields that pulled less than this.', kit: 'I only held it for a second. I’m in the scarf now.', moss: 'She says thank you. I think. She waved a few of them.', purl: 'I believe she started it before the tree did.', brass: 'You could keep a whole bridge warm with that.', nim: 'She’s dropped one stitch. I’ve decided not to mention it.' } },
  { id: 'well', name: 'The well that answers', use: 'Say hello', note: 'You say hello, and it says hello back, eventually. There’s a bat in the roof.',
    first: { sorrel: 'Hello down there.', kit: 'Hello! Got any treasure?', moss: 'Hello, well. You’re looking deep.', purl: 'Hello. This is a test.', brass: 'Hello. Bucket’s a bit loose.', nim: 'Hello. Is this a good time?' },
    reply: { sorrel: 'It said hello back. It’s got better manners than most.', kit: 'It answered in a different voice. I’m choosing to like that.', moss: 'Aw. It’s been saving that up.', purl: 'That echo was late. I think it was thinking.', brass: 'The bat heard it too. The bat’s not bothered.', nim: 'Let it show that the well spoke last.' } },
  { id: 'post-lamp', low: true, name: 'The lamp post nobody put up', use: 'Pull the chain', note: 'No road, no wires, one lamp post. The moths have never missed a night.',
    first: { sorrel: 'There’s no road here. Why’s there a lamp post?', kit: 'Did somebody lose a street?', moss: 'It’s got leaves. I looked twice.', purl: 'It isn’t joined to anything at all.', brass: 'I didn’t make it. I’d have signed it.', nim: 'It isn’t on any list. I’ve checked the lists.' },
    reply: { sorrel: 'Well, it’s doing its job. Good lad.', kit: 'The moths went round twice. I think that was applause.', moss: 'Moths like it. That’s reason enough to be a lamp.', purl: 'A new colour each time. It’s showing off for the moths.', brass: 'Whoever did it, they did the chain properly.', nim: 'I’m starting a list, just so it can be on one.' } },
  { id: 'moon', low: true, name: 'The moon in a bucket', use: 'Tip the bucket', note: 'Two beetles in a walnut shell, rowing across the moon.',
    first: { sorrel: 'You can’t see the sky from here. So whose moon is that?', kit: 'Somebody’s caught the moon. In a bucket.', moss: 'There’s beetles on it. In a boat.', purl: 'That moon is the wrong way round.', brass: 'Good bucket, that. Doesn’t leak a drop.', nim: 'One moon. Slightly damp.' },
    reply: { sorrel: 'It’s gone back together. Carry on, you two.', kit: 'I made waves on the moon. Me. Personally.', moss: 'They’ve started rowing again. Sorry, both.', purl: 'It broke, and it mended. I’d like to know how.', brass: 'Set it down gently. That’s somebody’s sea.', nim: 'For the record, the crew kept their hats on.' } },
  { id: 'crickets', low: true, name: 'The small orchestra', use: 'Tap the stand', note: 'Three crickets on toadstools. They’ve been tuning up for some time.',
    first: { sorrel: 'Are they waiting for us?', kit: 'Is there an interval? I’m very good at intervals.', moss: 'They’ve all got their own toadstool.', purl: 'They’ve been tuning up since we got here.', brass: 'That fiddle’s been mended. Nicely, too.', nim: 'I haven’t got my good hat on.' },
    reply: { sorrel: 'That was very good. It was very short.', kit: 'I’d pay for that again. With somebody else’s buttons.', moss: 'One of them bowed. I’ve gone all warm.', purl: 'Four bars, and every one of them on purpose.', brass: 'Best seats in the wood. Bit damp.', nim: 'I counted one wrong note. It was the best one.' } }
];
const of = id => NOOKS.find(n => n.id === id), plain = v => !!v && typeof v === 'object' && !Array.isArray(v), num = v => Number.isInteger(v) && v > 0 ? v : 0;
// Dealt like a pack of cards by the run's seed: none comes round again before the others, and never the same twice running.
function pack(list, seed, i) {
  const rng = s => { let x = (s % 2147483646 + 2147483646) % 2147483646 + 1; for (let n = 0; n < 6; n++) x = x * 16807 % 2147483647; return () => (x = x * 16807 % 2147483647) / 2147483647; };
  const turn = k => { const R = rng(seed * 37 + k * 11 + 3), l = [...list]; for (let j = l.length; --j > 0;) { const q = Math.floor(R() * (j + 1)); [l[j], l[q]] = [l[q], l[j]]; } return l; };
  const n = list.length, k = Math.floor(i / n), l = turn(k); if (k > 0 && l[0] === turn(k - 1)[n - 1]) [l[0], l[1]] = [l[1], l[0]]; return l[i % n];
}
// The place at the tall lamp of this depth. From the third lamp on, every other one is a place that is only found that far down. last: the place seen most recently, in whichever run.
function choose(run, depth, last) {
  const seed = Math.abs(Math.floor(run.seed)) || 1, i = Math.max(0, Math.round(depth / root.Deep.EVERY) - 1), low = depth > DEEP && i % 2 === 0, list = NOOKS.filter(n => !!n.low === low).map(n => n.id), at = low ? (i - 2) / 2 : i < 2 ? i : 2 + (i - 3) / 2, id = pack(list, seed, at);
  return id !== last ? id : list[(list.indexOf(id) + 1 + seed % (list.length - 1)) % list.length];
}
function kept(save) { const k = plain(save.nooks) ? save.nooks : {}, seen = {}; if (plain(k.seen)) for (const n of NOOKS) if (num(k.seen[n.id])) seen[n.id] = k.seen[n.id]; return { seen, last: of(k.last) ? k.last : '' }; }
// Coming to a tall lamp in your own wood. Going home and back finds the same place, and counts once.
function arrive(save, run, depth) {
  if (!plain(run.nooks)) run.nooks = {}; const k = save.nooks = kept(save); const here = run.nooks[depth]; if (of(here)) { if (!k.seen[here]) { k.seen[here] = 1; k.last = here; } return here; }
  const id = run.nooks[depth] = choose(run, depth, k.last); k.seen[id] = (k.seen[id] || 0) + 1; k.last = id; return id;
}
// Who talks: two of those present, a different two from lamp to lamp. Somebody on their own says both.
function talk(id, party, turn) { turn = Math.abs(Math.floor(turn)) || 0; const n = of(id), who = party.filter(h => n.first[h]); if (!who.length) return []; if (who.length < 2) who.push(who[0]); const a = turn % who.length, b = (a + 1 + Math.floor(turn / who.length) % (who.length - 1)) % who.length; return [[who[a], n.first[who[a]], 'calm'], [who[b], n.reply[who[b]], 'happy']]; }
// Puts the place into the clearing Deep.clearing made: beside the path, before the lamp, so nobody has to go round it. The first line comes on the way past, the answer once it's been touched.
function place(area, id, party, turn) { const n = of(id), y = area.map.findIndex(r => r.includes('@')); if (!n || y < 1) return area; const row = area.map[y - 1]; area.map[y - 1] = row.slice(0, 16) + 'en' + row.slice(18); const [first, answer] = talk(id, party, turn); if (first) area.marks.e = { enter: 3.2, then: [{ do: 'say', lines: [first] }] }; area.marks.n = { prop: 'nook', nook: id, name: '', use: n.use, then: answer ? [{ do: 'say', lines: [answer] }] : [] }; return area; }
// For the Guide: the ones seen, in the order of the list, and how many there are.
const found = save => { const k = kept(save); return { of: NOOKS.length, low: NOOKS.some(n => n.low && !k.seen[n.id]), list: NOOKS.filter(n => k.seen[n.id]).map(n => ({ id: n.id, name: n.name, note: n.note, times: k.seen[n.id] })) }; };
root.Nooks = { NOOKS, DEEP, of, choose, arrive, kept, talk, place, found };
if (typeof module !== 'undefined') module.exports = root.Nooks;
})(typeof window === 'undefined' ? globalThis : window);
