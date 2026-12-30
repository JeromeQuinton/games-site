// Level-up cards. One card is picked from three at every level. Words and effects only; loads in Node.
(function (root) {
const C = root.Content = root.Content || {}; C.perks = C.perks || {}; const add = C.perk || (p => { C.perks[p.id] = p; });
const SKILLS = {
  sorrel: [['tap', 'Shield Bash', 'Bashes wider and harder, and comes back sooner.', ['bash-round', 'All Round', 'Shield Bash hits everything around you.'], ['bash-back', 'And Another', 'Foes knocked into others stun them too.']],
    ['brace', 'Shield Wall', 'A bigger wall that lasts longer.', ['brace-mirror', 'Return to Sender', 'Shield Wall sends shots back.'], ['brace-burst', 'That’s Quite Enough', 'The wall ends with a huge shove.']],
    ['leap', 'Drop In', 'A longer leap that lands harder.', ['leap-again', 'And Again', 'Drop In twice in a row, if you’re quick.'], ['leap-warm', 'Mind the Step', 'The landing leaves a warm ring that heals friends.']]],
  kit: [['hook', 'Hook', 'Hooks further and harder, and sooner.', ['hook-ring', 'Everyone Over Here', 'Hook drags in foes from every side.'], ['hook-purse', 'Light Fingers', 'Hooked foes drop buttons.']],
    ['decoy', 'Decoy', 'A tougher raccoon with a bigger pop.', ['decoy-two', 'A Second One', 'Leaves two decoys.'], ['decoy-oil', 'Badly Stuffed', 'The decoy pops into burning oil.']],
    ['switch', 'Switcheroo', 'Swaps from further off, and fools them longer.', ['switch-pop', 'Parting Gift', 'Kit leaves a purse behind. It pops.'], ['switch-all', 'Nobody Move', 'Everything near the swapped foe is fooled too.']]],
  moss: [['splash', 'Wave', 'A wider, stronger wave.', ['wave-ice', 'Cold Tap', 'The wave leaves ice behind.'], ['wave-back', 'Tide Goes Out', 'The wave comes back and hits again.']],
    ['sprout', 'Thicket', 'A bigger thicket that heals more.', ['thicket-bite', 'Mind the Thorns', 'The thicket hurts everything it holds.'], ['thicket-walk', 'Potted', 'The thicket follows Moss about.']],
    ['toads', 'Toadstools', 'Bouncier toadstools that last longer.', ['toads-sleep', 'Drowsy Sort', 'Flung foes land fast asleep.'], ['toads-soup', 'Edible Sort', 'Friends eat the toadstools and heal.']]],
  purl: [['spark', 'Chain Spark', 'Sparks jump further and hit harder.', ['spark-fork', 'Atch—OO!', 'Chain Spark starts from three foes at once.'], ['spark-stay', 'Static Cling', 'Sparked foes shock whoever they touch.']],
    ['frost', 'Frost Fan', 'A wider fan that hits harder.', ['frost-ring', 'Cold All Over', 'Frost Fan goes all the way round.'], ['frost-crack', 'Shatter', 'Frozen foes burst into icicles.']],
    ['ball', 'Glass Ball', 'A bigger ball that smashes harder.', ['ball-three', 'Seconds', 'The ball smashes into three small ones.'], ['ball-cold', 'Cold Glass', 'The ball leaves a trail of ice.']]],
  brass: [['mallet', 'Ground Slam', 'A wider slam that lands harder.', ['slam-again', 'Aftershock', 'A second, bigger thump follows.'], ['slam-lava', 'Hot Floor', 'The slam leaves the ground on fire.']],
    ['rivet', 'Rivet Turret', 'A faster turret with more rivets.', ['rivet-two', 'Matching Pair', 'Builds two turrets.'], ['rivet-fire', 'Hot Rivets', 'Rivets set foes alight.']],
    ['kettle', 'Runaway Kettle', 'A heavier kettle that hits harder.', ['kettle-oil', 'Leaky Spout', 'The kettle leaves burning oil behind it.'], ['kettle-boom', 'Off the Boil', 'The kettle ends in a big bang.']]],
  nim: [['call', 'Owl Flock', 'More owls, more often.', ['owls-stay', 'Any Volunteers', 'Two owls stay and fight on.'], ['owls-loot', 'Finders', 'Owls bring back buttons and hearts.']],
    ['hush', 'Hush', 'Reaches further and lasts longer.', ['hush-sleep', 'Lullaby', 'Small foes stay asleep until hit.'], ['hush-heal', 'Moment’s Peace', 'Everyone heals while it’s quiet.']],
    ['string', 'Red String', 'Stronger string that holds for longer.', ['string-tight', 'See Also', 'The string snaps tight and drags them together.'], ['string-long', 'Appendix', 'Ties up eight foes, for longer.']]] };
// The third skill comes from the hero's own quest. Two are carried at a time: see Loot.learnt and Loot.carried.
const FROM = { leap: 'last-round', switch: 'counting', toads: 'jar-of-pond', ball: 'stand-back', kettle: 'one-leg-short', string: 'errors-omissions' };
const list = [];
for (const hero in SKILLS) SKILLS[hero].forEach(([skill, name, text, ...twists]) => {
  list.push({ id: 'up-' + skill, kind: 'skill', hero, skill, name, text, max: 4 });
  for (const [id, n, t] of twists) list.push({ id, kind: 'twist', hero, skill, name: n, text: t, max: 1, after: 'up-' + skill });
});
// Whole-party cards. knack adds to Loot.kit().knacks, stat to its multipliers.
const all = (id, name, text, more, max = 3) => list.push({ id, kind: more.knack ? 'knack' : 'stat', name, text, max, ...more });
// Each hero's own thing (World.SIGNATURE) has two cards that change it. Only that hero gets the knack.
for (const [hero, knack, name, text] of [
  ['sorrel', 'sigParry', 'Good Timing', 'A longer moment to send a blow back.'],
  ['sorrel', 'sigFire', 'Twice as Warm', 'Every blow you guard counts for two.'],
  ['kit', 'sigPocket', 'Deep Pockets', 'Pockets sometimes have a heart in them.'],
  ['kit', 'sigThrow', 'Two for One', 'Thrown junk bounces to a second foe.'],
  ['moss', 'sigSoil', 'Green Fingers', 'Moss’s garden grows twice as fast.'],
  ['moss', 'sigBloom', 'Come Back Next Year', 'The bloom leaves its soil behind.'],
  ['purl', 'sigSniff', 'Pepper', 'A sneeze builds in two hits, not three.'],
  ['purl', 'sigTwice', 'Bless You Again', 'A full sneeze comes twice.'],
  ['brass', 'sigParts', 'Loose Screws', 'Parts come loose faster.'],
  ['brass', 'sigClank', 'Two of Them', 'Two clankers can stand at once.'],
  ['nim', 'sigNotes', 'Permanent Ink', 'Notes last until somebody reads them.'],
  ['nim', 'sigCopy', 'Carbon Copy', 'Nim’s notes on a beaten foe go to the nearest one.']])
  list.push({ id: 'sig-' + knack.slice(3).toLowerCase(), kind: 'sign', hero, knack, name, text, max: 1 });
all('p-spark', 'Static', 'Every fourth hit jumps to more foes.', { knack: 'sparkHit' });
all('p-burn', 'Embers', 'Your hits set foes alight.', { knack: 'burnHit' });
all('p-chill', 'Cold Snap', 'Your hits slow foes down.', { knack: 'chillHit' });
all('p-pop', 'Pop', 'Beaten foes burst and hurt the rest.', { knack: 'popKill' });
all('p-wet', 'Puddle Step', 'Dodging splashes water everywhere.', { knack: 'wetDash' });
all('p-leech', 'Second Helping', 'Your hits heal you a little.', { knack: 'leech' });
all('p-thorns', 'Prickles', 'Anything that hits you gets hurt.', { knack: 'thorns' });
all('p-shove', 'Mind Your Backs', 'Shoves send foes much further.', { knack: 'longShove' });
all('p-double', 'Double Helping', 'Some hits land twice.', { knack: 'doubleShot' });
all('p-tuck', 'Tucked In', 'Dodging gives you a small shield.', { knack: 'dashShield' });
all('p-spare', 'On a Roll', 'Beating foes readies your skills sooner.', { knack: 'spareSkill' });
all('p-up', 'One More Go', 'Get back up once, all by yourself.', { knack: 'secondWind' }, 1);
all('p-swift', 'Quick Paws', 'Everyone hits much faster.', { stat: { haste: .12 } });
all('p-light', 'Light Feet', 'Everyone runs faster.', { stat: { speed: .07 } }, 2);
all('p-water', 'High Water', 'Water hits far harder.', { stat: { water: .35 }, likes: ['moss'] });
all('p-storm', 'Storm Warning', 'Sparks hit far harder.', { stat: { spark: .35 }, likes: ['purl'] });
all('p-winter', 'Early Winter', 'Ice hits far harder.', { stat: { frost: .35 }, likes: ['purl'] });
all('p-kiln', 'Kiln Heart', 'Fire hits far harder.', { stat: { fire: .35 }, likes: ['brass', 'kit'] });
const DOES = { tap: 'Shoves and stuns whatever is in front.', brace: 'Blocks hits and draws foes in.', hook: 'Yanks foes to Kit, or Kit to a wall.', decoy: 'Foes chase the raccoon, then it pops.', splash: 'Soaks foes and carries them off.', sprout: 'Holds foes and heals friends inside.', spark: 'Jumps between foes, further if they’re wet.', frost: 'Slows foes. Wet ones freeze.', mallet: 'Hurts and shoves everyone close by.', rivet: 'Builds a turret that shoots by itself.', call: 'Owls swoop on whoever is near.', hush: 'Stops everything nearby for 2 seconds.', leap: 'Leaps onto a crowd, shield first, and stuns it.', switch: 'Swaps places with a foe. Its friends turn on it.', toads: 'Bouncy toadstools fling foes into each other.', ball: 'Rolls foes up and smashes on whatever’s big.', kettle: 'Charges off steaming and bounces off walls.', string: 'Ties foes together. Hurt one and you hurt them all.' };
list.forEach(p => add(p)); C.skills = Object.fromEntries(Object.entries(SKILLS).map(([hero, s]) => [hero, s.map(([id, name]) => ({ id, name, text: DOES[id], ...(FROM[id] ? { quest: FROM[id] } : {}) }))]));
})(typeof window === 'undefined' ? globalThis : window);
