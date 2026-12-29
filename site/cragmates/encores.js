// Second, harder versions of the ten special battles, each open once the first has been won. No drawing, sound or storage. Loads after battles.js and before core.js.
// Same critters, mates and lands, with one twist each. Most make stone worth having in a way the first version doesn't. In STAGES order; null is one that isn't ready.
// "stones" are there from the start: column, ledge and the mate whose stone it is.
(function (root) {
const PRIZE = 12;   // amber, once, for the first win. Nothing after that.
const ENCORES = [
  { id: 'giants2', name: 'Giant steps', lead: 'Slams hit harder along joined stone.', hint: 'Keep your stones touching, then slam at one end.', run: 3, rest: 8, stones: [[1, 1, 1], [2, 1, 1]], tough: 2, grow: 1.2, waves: ['nn N', 'nnn N', 'N ss N', 'NN nnn hh', 'N ssss NN rr', 'NN nnn hh NN', 'NN rrr NNN hhh NN ssss N'] },
  { id: 'dip2', name: 'Perfect match', lead: 'Stone pairs hit four times as hard.', hint: 'Tuff goes on Tuff’s stone, Pebble on Pip’s.', gift: 10, pairs: 4, stones: [[1, 1, 3], [3, 4, 0], [1, 4, 0], [3, 2, 3]], tough: 8, grow: 2.2, waves: ['nn n', 'nnn ss', 'hn nnn m', 'rn ssss nnn', 'hh nnnn mm ss', 'rr nnnn hh ssss nnn', 'hhh rr nnnn mmm ssss hh nnnn'] },
  { id: 'dark2', name: 'Glowstone', lead: 'It’s dark. Fight beside glowing stone.', hint: 'Light the way with stone, two together if you can, and fight beside it.', glow: .8, tough: 2.4, grow: 1.8, waves: ['nn ss', 'hh nnn', 'jj ssss n', 'hh mmm nnn', 'rr j ssss', 'mmm nnn hh jj ssss', 'rrr hhh jjj ssss nnnn hh rr jjj hh rr'] },
  null,   // Morning: a battle where every critter was a thief turned out to be a nuisance rather than an idea
  { id: 'gale2', name: 'Loose stone', lead: 'The gale throws bare stone about.', hint: 'Leave stone bare and the wind will throw it. Stone with a mate on top stays put.', wind: 7, rows: 6, mild: true, slide: 8, tough: 3.4, grow: 1.1, waves: ['nn pp', 'nnn ss p', 'ii ppp nn', 'rr nnnn ss', 'ppp ii rr', 'rrr pppp iii rr', 'pppp rrr iii ssss rrr pppp iii'] },
  { id: 'nap2', name: 'Wakey wakey', lead: 'Stone slams, then wakes up again.', hint: 'Slam as often as you like. They’ll be back.', wake: 7, tough: 1.6, grow: 1.4, waves: ['nn pp', 'nnn ss', 'ppp ii nn', 'nnnn jj ss', 'ii pppp rr', 'nnnn ppp jjj ssss rr', 'rrr pppp iii jjj nnnn ssss'] },
  { id: 'crackers2', name: 'Short fuse', lead: 'Fizzlers’ blasts make stone slam.', hint: 'Put stone where the Fizzlers will fall past it.', fuse: 50, rest: 5, stones: [[2, 2, 1]], tough: 3.4, grow: 1.2, waves: ['ff n', 'ffn nnf', 'fff oo ss', 'rr fff nnn', 'ffff oo hh', 'off rrr fnf ooo', 'ffff ooo rrr hhh ffff ooo rrr'] },
  { id: 'march2', name: 'Pressure cooker', lead: 'Two columns blow. Plug one with stone.', hint: 'Put the stone high up. It cooks everything below it, and in the columns beside it.', steam: 6, jets: 2, cork: 2.5, tough: 3.15, grow: 1.68, waves: ['nn ff', 'nnn oo', 'ffn s nn', 'oo nnn ff', 'hh nnnn oo ss', 'ooo nnnn rr ffff hh', 'rrr ffff ooo nnnn hh ssss'] },
  { id: 'parade2', name: 'Stare down', lead: 'Slam to bounce back small bosses’ stares.', hint: 'Put a cheap mate near it. When that mate is marked, turn it to stone yourself.', small: .13, bounce: .3, tough: 2.2, grow: 1.1, waves: ['nn n', 'nnn s', 'nnn b', 'b nnn hh', 'b ss nn h', 'rr nnn b hh b', 'b nnnn hh b ssss rr b nnn b hh b b rr'] },
  { id: 'tangle2', name: 'Puppet show', lead: 'Slams cut the threads critters hang by.', hint: 'Slam a crowd to cut all their threads at once. It hurts them badly too.', threads: true, snip: .3, regrip: .15, tough: 1.2, grow: .64, waves: ['nn n', 'n h', 'n r n', 'h j h n', 'r h r h', 'h r j h r j', 'r h r h j r h r h j'] }];
root.Encores = { ENCORES, PRIZE };
if (typeof module !== 'undefined') module.exports = root.Encores;
})(globalThis);
