// Second, harder versions of the ten special battles, each open once the first has been won. No drawing, sound or storage. Loads after battles.js and before core.js.
// Same critters, mates and lands, with one twist each. Most make stone worth having in a way the first version doesn't. In STAGES order; null is one that isn't ready.
// "stones" are there from the start: column, ledge and the mate whose stone it is.
(function (root) {
const PRIZE = 12;   // amber, once, for the first win. Nothing after that.
const ENCORES = [
  { id: 'giants2', name: 'Giant steps', lead: 'More giants, but stone rings. A slam runs three times as hard along stones that touch.', hint: 'Keep your stones touching, then slam at one end.', run: 3, rest: 8, stones: [[1, 1, 1], [2, 1, 1]], tough: 2, grow: 1.2, waves: ['nn N', 'nnn N', 'N ss N', 'NN nnn hh', 'N ssss NN rr', 'NN nnn hh NN', 'NN rrr NNN hhh NN ssss N'] },
  { id: 'dip2', name: 'Perfect match', lead: 'Free mates again, and old stone to put them on. A mate that makes a pair with its stone hits four times as hard.', hint: 'Tuff goes on Tuff’s stone, Pebble on Pip’s.', gift: 10, pairs: 4, stones: [[1, 1, 3], [3, 4, 0], [1, 4, 0], [3, 2, 3]], tough: 8, grow: 2.2, waves: ['nn n', 'nnn ss', 'hn nnn m', 'rn ssss nnn', 'hh nnnn mm ss', 'rr nnnn hh ssss nnn', 'hhh rr nnnn mmm ssss hh nnnn'] },
  null,
  null,
  { id: 'gale2', name: 'Loose stone', lead: 'The gale is strong enough to move stone. Bare stone slides along and flattens whatever is in its way.', hint: 'Leave stone bare and the wind will throw it. Stone with a mate on top stays put.', wind: 7, rows: 6, mild: true, slide: 8, tough: 3.4, grow: 1.1, waves: ['nn pp', 'nnn ss p', 'ii ppp nn', 'rr nnnn ss', 'ppp ii rr', 'rrr pppp iii rr', 'pppp rrr iii ssss rrr pppp iii'] },
  { id: 'nap2', name: 'Wakey wakey', lead: 'Stone wakes up. Turn a mate to stone and it slams, then climbs back out 7 seconds later, good as new.', hint: 'Slam as often as you like. They’ll be back.', wake: 7, tough: 1.6, grow: 1.4, waves: ['nn pp', 'nnn ss', 'ppp ii nn', 'nnnn jj ss', 'ii pppp rr', 'nnnn ppp jjj ssss rr', 'rrr pppp iii jjj nnnn ssss'] },
  { id: 'crackers2', name: 'Short fuse', lead: 'Stone goes off too. A Fizzler that bursts beside stone sets off a slam, and it runs along every stone it touches.', hint: 'Put stone where the Fizzlers will fall past it.', fuse: 50, rest: 5, stones: [[2, 2, 1]], tough: 3.4, grow: 1.2, waves: ['ff n', 'ffn nnf', 'fff oo ss', 'rr fff nnn', 'ffff oo hh', 'off rrr fnf ooo', 'ffff ooo rrr hhh ffff ooo rrr'] },
  null,
  null,
  null];
root.Encores = { ENCORES, PRIZE };
if (typeof module !== 'undefined') module.exports = root.Encores;
})(globalThis);
