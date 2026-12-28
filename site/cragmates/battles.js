// Special battles, the calls bosses make, and Pinchpaw's numbers. No drawing, sound or storage. Loads before core.js.
(function (root) {
// One for each tower, open once that tower is won. Short, with a single twist and none of the land's usual weather unless it is the twist.
// "N" in a wave is a giant Nib. "lead" is said on the map, "hint" when the first wave is on its way.
const SPECIALS = [
  { id: 'giants', name: 'Giant trouble', lead: 'Huge Nibs burst into small ones when they fall. Knock a giant onto a crowd.', hint: 'Giants burst into small Nibs. Have someone below to catch them.', tough: 1.15, grow: 0.75, waves: ['nn N', 'N nnn', 'ss N nn', 'N nnn hh N', 'N ssss N nn', 'NN nnn ss NN', 'N ssss NN nnnn N ss NN'] },
  { id: 'dip', name: 'Lucky dip', lead: 'Nothing is for sale. Mates arrive for free, one at a time, and you make the best of them.', hint: 'A free mate arrives every few seconds. Coins are for upgrades.', gift: 8, tough: 1.6, grow: 2, waves: ['nn n', 'nnn ss', 'hn nnn m', 'rn ssss nnn', 'hh nnnn mm ss', 'rr nnnn hh ssss nnn', 'hhh rr nnnn mmm ssss hh nnnn'] },
  { id: 'dark', name: 'Lights out', lead: 'It’s pitch dark. Only lanterns and mates give light, but every knock-off pays double.', hint: 'Watch for eyes in the dark. Every mate lights up its ledge.', dark: true, tough: 1.5, grow: 0.9, waves: ['nn ss', 'mm nnn', 'jj ssss n', 'hh mmm nnn', 'rr jjj ssss', 'mmm nnnn hh jjj ssss', 'rrr mmm jjj ssss nnnn hh'] },
  { id: 'bugs', name: 'Goldbug fever', lead: 'Pip has the day off. Goldbugs are everywhere, and every tap shakes coins out of them.', hint: 'Tap every Goldbug you see. Each tap drops coins.', bugs: 3, drip: 20, tough: 1.4, grow: 1.1, waves: ['n p nn', 'pp ss n', 'nnn i ss', 'ppp nnn ss', 'ii pp nnnn', 'rr ppp ii ssss nnn', 'iii pppp rr nnnn ssss pp'] },
  { id: 'gale', name: 'Hold on tight', lead: 'A gale blows the whole tower every few seconds. Nothing freezes, and critters blown into stone are hurt badly.', hint: 'Put stone where the wind will blow them into it.', wind: 7, rows: 6, mild: true, crash: 2, tough: 1.7, grow: 1.0, waves: ['nn pp', 'nnn ss p', 'ii ppp nn', 'nnnn rr ss', 'ppp ii nnnn', 'rrr pppp iii nnnn', 'pppp nnnn rrr ssss iii nnnn'] },
  { id: 'nap', name: 'Nodding off', lead: 'Your mates are sleepy. Each one turns to stone by itself after 18 seconds, with a slam. They cost half as much.', hint: 'Mates slam and turn to stone after 18 seconds. Upgrade one to keep it awake.', nap: 18, half: true, tough: 1.7, grow: 1.6, waves: ['nn pp', 'nnn ss', 'ppp ii nn', 'nnnn jj ss', 'ii pppp rr', 'nnnn ppp jjj ssss rr', 'rrr pppp iii jjj nnnn ssss'] },
  { id: 'crackers', name: 'Firecrackers', lead: 'Fizzlers everywhere, and their blasts reach much further. Set off a chain.', hint: 'One Fizzler sets off the next. Let them bunch up.', blast: 1.8, tough: 2.0, grow: 1.2, waves: ['fff n', 'ffn nnf', 'ffff oo', 'nfnf fff ss', 'ffff oo fff', 'ofof ffff nfnf ffff rr', 'ffff ooo ffff rr nfnf ffff'] },
  { id: 'march', name: 'Marching steam', lead: 'Steam marches across the tower, one column after another. Plug it and cook a crowd.', hint: 'The steam always moves one column to the right. Get stone there first.', steam: 3.5, march: true, tough: 1.5, grow: 0.8, waves: ['nn ff', 'nnn oo', 'ffn ss nn', 'oo nnnn ff', 'hh nnnn oo ss', 'ooo nnnn rr ffff hh', 'rrr ffff ooo nnnn hh ssss'] },
  { id: 'parade', name: 'Boss parade', lead: 'All four bosses, one after another. Then they come back together.', hint: 'One boss at a time, to begin with. Save your power for the last wave.', tough: 0.45, grow: 0.2, waves: ['nn ss B', 'nnn Y', 'nnn Z ss', 'nnn W ss', 'B nnn ss Y', 'Z nnn W ss B'] },
  { id: 'tangle', name: 'Tangled up', lead: 'There’s a web in nearly every column. Critters swing all over the place, and boulders get caught.', hint: 'Keep tearing the webs, or shoot between them.', web: 3.2, tough: 1.2, grow: 0.5, waves: ['nn t', 'tt nnn', 'nnn ss tt', 'hh ttt nn', 'rr tttt ssss', 'tttt nnnn hh rr tt', 'rrr tttt nnnn ssss hh tttt'] }];
// A boss down to its last two notches calls for help, once. Not in Dawn, Heroic (helpers fed the player there: 35 wins of 60 became 48), Endless, score runs or special battles.
const CALLS = { B: 'h', Y: 'p', Z: 'f', W: 't' };
const calls = g => !g.lesson && !g.trial && !g.endless && !g.special && !g.heroic && g.stage > 0;
const GIANT = { grip: 5, speed: .72, bite: 2, pay: 4, small: 3 };
// Pinchpaw pinches this many coins at every ledge it reaches, and drops half as much again.
const PINCH = { take: w => 6 + w, back: 1.5 };
const BLOWN = 24;
root.Battles = { SPECIALS, CALLS, calls, GIANT, PINCH, BLOWN };
if (typeof module !== 'undefined') module.exports = root.Battles;
})(globalThis);
