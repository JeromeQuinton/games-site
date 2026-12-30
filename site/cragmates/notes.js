// The Book's one line about each critter: what it does, then what stops it. Words only; the rules are in core.js, and the longer lines said in a fight are "tell" there.
// Each has to fit on one line at 360 pixels wide: test/notes.js checks it.
(function (root) {
const NOTES = {
  n: 'Bites mates. Boulders knock it off.', s: 'Climbs fast. Block its way with a mate.', h: 'Shrugs off small shots. Use boulders.', r: 'Smashes stone. Hit it with boulders.',
  m: 'Flies past boulders. Pebble can hit it.', d: 'Heals its friends. Pebble hits it first.', j: 'Leaps stone. Put a mate on a bare ledge.', p: 'Grows as it climbs. Hit it low down.',
  i: 'Splits into two Shards. Guard both sides.', x: 'Small and quick. Boulders knock it off.', f: 'Bursts as it falls. Stone shields mates.', o: 'Every hit speeds it up. Hit it hard.',
  t: 'Catches itself once. Knock it off twice.', c: 'Steals coins. Drop it to get them back.', q: 'Shoves stone. Tap it and it lets go.', l: 'Climbs over stone. Hit it on its ladder.', u: 'Rams stone. Level 3 stone stops it.',
  W: 'Webs stop boulders. Hit it from the side.', Z: 'Sets off steam. Plug it with stone.', Y: 'Freezes a row. Mates on stone are safe.', B: 'Turns a mate to stone. Upgrade it first.' };
root.Notes = NOTES;
if (typeof module !== 'undefined') module.exports = NOTES;
})(globalThis);
