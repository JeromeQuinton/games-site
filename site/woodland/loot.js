// Loot, levels and what a hero is worth in a fight. Rules and numbers only: no drawing, no storage, loads in Node.
(function (root) {
const C = root.Content = root.Content || {};
const HEROES = ['sorrel', 'kit', 'moss', 'purl', 'brass', 'nim'], SLOTS = ['weapon', 'hat', 'coat', 'charm'], MAX = 30, BAG = 30;
const RARITY = [{ name: 'Plain', colour: '#E6D2A4', mult: 1 }, { name: 'Fine', colour: '#8FD694', mult: 1.22 }, { name: 'Rare', colour: '#6FC3FF', mult: 1.45 }, { name: 'Storied', colour: '#FFB347', mult: 1.75 }];
// n is a strength: 1 is one full helping, and the fighting code decides what that does.
const KNACKS = {
  sparkHit: { name: 'Static', text: 'Every fourth hit jumps to more foes.' }, burnHit: { name: 'Embers', text: 'Hits set foes alight.' }, chillHit: { name: 'Cold Snap', text: 'Hits slow foes down.' }, popKill: { name: 'Pop', text: 'Beaten foes burst and hurt the rest.' },
  wetDash: { name: 'Puddle Step', text: 'Dodging splashes water.' }, leech: { name: 'Second Helping', text: 'Hits heal you a little.' }, thorns: { name: 'Prickles', text: 'Anything that hits you gets hurt.' }, longShove: { name: 'Mind Your Backs', text: 'Shoves send foes further.' },
  doubleShot: { name: 'Double Helping', text: 'Some hits land twice.' }, dashShield: { name: 'Tucked In', text: 'Dodging gives you a shield.' }, magnet: { name: 'Sticky Paws', text: 'Loot comes to you.' }, spareSkill: { name: 'On a Roll', text: 'Beating foes readies your skills.' }, secondWind: { name: 'One More Go', text: 'Get back up once, all by yourself.' },
  // These change what a hero does. They come on Rare and Storied gear only, never on cards.
  dodgeDecoy: { name: 'It Wasn’t Me', text: 'Dodge at the last moment and a straw fox takes your place.' }, heavyWave: { name: 'Aftershock', text: 'Heavy blows send a wave along the ground.' }, guardSkill: { name: 'Everyone In', text: 'Using a skill shields the whole party for a moment.' },
  growHeal: { name: 'Good Compost', text: 'Beaten foes sometimes leave a patch that heals.' }, coldShove: { name: 'Thin Ice', text: 'Frozen foes fly twice as far, then burst.' }, longChain: { name: 'Pass It On', text: 'Sparks jump to two more foes.' },
  // Only named gear has these. One with a skill needs that skill, and is only found once somebody has learnt it.
  leapGong: { name: 'Dinner Time', text: 'Drop In rings like a gong and stuns a wider ring of foes.', skill: 'leap', named: true }, switchCrit: { name: 'Sleight of Paw', text: 'After a Switcheroo, Kit’s next three hits are big ones.', skill: 'switch', named: true },
  toadDash: { name: 'Spores', text: 'Moss’s dodges leave a toadstool behind.', skill: 'toads', named: true }, ballHit: { name: 'Fore!', text: 'Hit the Glass Ball and it rolls off again.', skill: 'ball', named: true },
  kettleTea: { name: 'Anyone for Tea?', text: 'The kettle heals every friend it passes.', skill: 'kettle', named: true }, stringShare: { name: 'Shared Minutes', text: 'While foes are tied, they take half of what hits Nim.', skill: 'string', named: true },
  coinHeal: { name: 'Finder’s Fee', text: 'Buttons you pick up heal you a little.', named: true }, mirrorDash: { name: 'Good Reflexes', text: 'Dodge through a shot and it goes back.', named: true },
  // The six special weapons, one for each hero. The fighting rules give each its effect.
  heirSorrel: { name: 'Front Door', text: 'Send a blow back and the shield flies at three foes.', named: true, heir: true }, heirKit: { name: 'Found You', text: 'Foes you dodge through get dragged along with you.', named: true, heir: true }, heirMoss: { name: 'Topped Up', text: 'Every third strike spills pond. Friends mend, foes get wet.', named: true, heir: true }, heirPurl: { name: 'Pardon Me', text: 'A heavy blow is fire, frost and sparks at once.', named: true, heir: true }, heirBrass: { name: 'Left Over', text: 'A heavy blow always builds a clanker.', named: true, heir: true }, heirNim: { name: 'Section Nine', text: 'Every third strike puts a note on everybody near.', named: true, heir: true },
  // A hero's own thing, changed by level-up cards.
  sigParry: { name: 'Good Timing', text: 'A longer moment to send a blow back.', named: true, sign: true }, sigFire: { name: 'Twice as Warm', text: 'Every blow you guard counts for two.', named: true, sign: true }, sigPocket: { name: 'Deep Pockets', text: 'Pockets sometimes have a heart in them.', named: true, sign: true }, sigThrow: { name: 'Two for One', text: 'Thrown junk bounces to a second foe.', named: true, sign: true }, sigSoil: { name: 'Green Fingers', text: 'Moss’s garden grows twice as fast.', named: true, sign: true }, sigBloom: { name: 'Come Back Next Year', text: 'The bloom leaves its soil behind.', named: true, sign: true }, sigSniff: { name: 'Pepper', text: 'A sneeze builds in two hits, not three.', named: true, sign: true }, sigTwice: { name: 'Bless You Again', text: 'A full sneeze comes twice.', named: true, sign: true }, sigParts: { name: 'Loose Screws', text: 'Parts come loose faster.', named: true, sign: true }, sigClank: { name: 'Two of Them', text: 'Two clankers can stand at once.', named: true, sign: true }, sigNotes: { name: 'Permanent Ink', text: 'Notes last until somebody reads them.', named: true, sign: true }, sigCopy: { name: 'Carbon Copy', text: 'A beaten foe’s notes go to the nearest one.', named: true, sign: true },
  // Only a finished set gives these.
  stormCall: { name: 'Stormweaver', text: 'Sparks on a wet foe call down lightning.', set: true }, armedDecoy: { name: 'Clockwork', text: 'Your straw foxes shoot, and turrets fire twice as fast.', set: true },
  oilDash: { name: 'Wildfire', text: 'Dodging leaves oil, and burning foes light it. It never burns you.', set: true }, deepFreeze: { name: 'Frostwarden', text: 'Hit a slowed foe and it freezes. Break one and the next freezes.', set: true } };
// Sets: a hat, a coat and a charm that anyone can wear. Two pieces already work together; the third changes how you fight.
const SETS = [
  { id: 'stormweaver', name: 'Stormweaver', colour: '#8FB8FF', give: ['wetDash', 'sparkHit'], full: 'stormCall', two: 'Dodging splashes water, and every fourth hit sparks.', short: ['Splash, then spark', 'Lightning finds wet foes'] },
  { id: 'clockwork', name: 'Clockwork', colour: '#E8B45A', give: ['dodgeDecoy', 'spareSkill'], full: 'armedDecoy', two: 'Dodge late to leave a straw fox. Beating foes readies your skills.', short: ['Late dodges leave a straw fox', 'Your straw foxes shoot'] },
  { id: 'wildfire', name: 'Wildfire', colour: '#FF8A5A', give: ['burnHit', 'popKill'], full: 'oilDash', two: 'Hits set foes alight, and beaten foes burst.', short: ['Foes burn, then burst', 'Your dodges leave oil'] },
  { id: 'frostwarden', name: 'Frostwarden', colour: '#BFEBFF', give: ['chillHit', 'coldShove'], full: 'deepFreeze', two: 'Hits slow foes, and frozen foes fly twice as far.', short: ['Slow them, then shove', 'Slowed foes freeze solid'] }];
const setOf = id => SETS.find(s => s.id === id);
// How well a knack goes with the rest of what a hero has: 1 is ordinary, and the words are for the offer. c: {hero, k, on, party}.
const quick = c => c.k.haste >= 1.2, iced = c => c.party.includes('purl') || c.k.frost > 1.1 || c.on.chillHit, sparky = c => c.hero === 'purl' || c.k.spark > 1.1 || c.on.sparkHit, shover = c => ['sorrel', 'moss', 'brass'].includes(c.hero) || c.on.longShove;
const carries = (c, id, why) => (c.k.skills || []).some(s => s.id === id) ? [1.9, why] : [0];
const SUITS = {
  longChain: c => sparky(c) ? [1.8, 'Your sparks jump further'] : [0], coldShove: c => !iced(c) ? [0] : shover(c) ? [1.8, 'Shove a frozen foe and it bursts'] : [.8],
  heavyWave: c => ['brass', 'sorrel'].includes(c.hero) ? [1.7, 'Your heavy blows reach further'] : [1.1], dodgeDecoy: c => c.hero === 'kit' ? [1.7, 'A free decoy when you dodge late'] : [1.1],
  guardSkill: c => ['sorrel', 'nim'].includes(c.hero) ? [1.6, 'Your skills shield your friends'] : [1.1], growHeal: c => c.hero === 'moss' ? [1.6, 'More green patches that heal'] : [1.1],
  leapGong: c => carries(c, 'leap', 'Your Drop In stuns far more'), switchCrit: c => carries(c, 'switch', 'Swap, then three big hits'), toadDash: c => carries(c, 'toads', 'A toadstool with every dodge'), ballHit: c => carries(c, 'ball', 'Keep the Glass Ball rolling'), kettleTea: c => carries(c, 'kettle', 'Your kettle heals as it goes'), stringShare: c => carries(c, 'string', 'Tied foes take your knocks'),
  coinHeal: c => c.k.magnet > 1.1 ? [1.7, 'More loot reach, more healing'] : [1.2], mirrorDash: c => c.hero === 'kit' ? [1.5, 'Quick feet send shots back'] : [1.2],
  longShove: c => shover(c) ? [1.5, 'Your shoves go further'] : [.9], thorns: c => ['sorrel', 'brass'].includes(c.hero) ? [1.4, 'You’re in front. Now it stings them'] : [.9],
  sparkHit: c => c.party.includes('moss') ? [1.4, 'Sparks love Moss’s puddles'] : [1], wetDash: c => c.party.includes('purl') ? [1.4, 'Wet foes, ready for Purl'] : [1], chillHit: c => c.party.includes('moss') ? [1.4, 'Cold hits freeze wet foes'] : [1],
  burnHit: c => c.k.fire > 1.1 ? [1.4, 'Your fire burns hotter already'] : [1], doubleShot: c => quick(c) ? [1.4, 'Fast hits, and some land twice'] : [1], leech: c => quick(c) ? [1.4, 'Fast hits, so more healing'] : [1], spareSkill: c => ['nim', 'purl'].includes(c.hero) ? [1.3, 'Your skills come round sooner'] : [1],
  stormCall: () => [2.2], armedDecoy: c => [['kit', 'brass'].includes(c.hero) ? 2.6 : 2.2], oilDash: () => [2.2], deepFreeze: () => [2.2] };
const suit = (id, c) => KNACKS[id] && KNACKS[id].heir ? [1.8] : SUITS[id] ? SUITS[id](c) : [1];
const W = (hero, id, name, tilt) => ({ id, slot: 'weapon', hero, name, tilt }), P = (slot, id, name, tilt) => ({ id, slot, name, tilt });
const BASES = [
  W('sorrel', 'round-shield', 'Round shield', { power: 1 }), W('sorrel', 'pan-lid', 'Pan lid', { power: .82, haste: .18 }), W('sorrel', 'door', 'Half a door', { power: 1.25, haste: -.14, push: .3 }),
  W('kit', 'lantern-hook', 'Lantern hook', { power: .95, fire: .25 }), W('kit', 'two-spoons', 'Two bent spoons', { power: .75, haste: .3 }), W('kit', 'umbrella', 'Borrowed umbrella', { power: 1.05, crit: .06 }),
  W('moss', 'reed-staff', 'Reed staff', { power: 1 }), W('moss', 'watering-can', 'Watering can', { power: .85, haste: .15, water: .3 }), W('moss', 'oar', 'Old oar', { power: 1.3, haste: -.16 }),
  W('purl', 'lolly-wand', 'Star wand', { power: .95, spark: .25 }), W('purl', 'toast-fork', 'Toasting fork', { power: .9, crit: .1 }), W('purl', 'whisk', 'Whisk', { power: .72, haste: .28, frost: .2 }),
  W('brass', 'mallet', 'Mallet', { power: 1 }), W('brass', 'anvil', 'Anvil on a stick', { power: 1.4, haste: -.2 }), W('brass', 'ladle', 'Foundry ladle', { power: .9, haste: .05, fire: .3 }),
  W('nim', 'hand-bell', 'Hand bell', { power: 1 }), W('nim', 'gavel', 'Gavel', { power: 1.2, haste: -.1 }), W('nim', 'quill', 'Very sharp quill', { power: .8, haste: .16, crit: .06 }),
  P('hat', 'acorn-cap', 'Acorn cap', { hp: 1 }), P('hat', 'chef-hat', 'Chef’s hat', { hp: .7, haste: .06 }), P('hat', 'pumpkin-helm', 'Pumpkin helm', { hp: 1.35, speed: -.04 }), P('hat', 'straw-hat', 'Straw hat', { hp: .7, speed: .06 }), P('hat', 'wizard-hat', 'Not a wizard hat', { hp: .6, spark: .2, frost: .2 }), P('hat', 'bobble-hat', 'Bobble hat', { hp: .8, crit: .04 }),
  P('coat', 'leaf-cloak', 'Leaf cloak', { hp: .8, armour: .05, speed: .03 }), P('coat', 'raincoat', 'Yellow raincoat', { hp: 1, armour: .06, water: .15 }), P('coat', 'pan-mail', 'Saucepan mail', { hp: 1.1, armour: .13, speed: -.05 }), P('coat', 'patch-coat', 'Patched coat', { hp: 1.3, armour: .04 }), P('coat', 'scarf', 'Extremely long scarf', { hp: .6, armour: .04, haste: .07 }),
  P('charm', 'odd-button', 'Odd button', { crit: .05, power: .2 }), P('charm', 'fish-hook', 'Lucky fish hook', { crit: .08, magnet: .5 }), P('charm', 'tiny-chair', 'Tiny chair', { hp: .6, cool: .12 }), P('charm', 'bee', 'A bee that likes you', { haste: .1, hp: .4 }), P('charm', 'postcard', 'Old postcard', { speed: .07, hp: .3 }), P('charm', 'warm-pebble', 'Warm pebble', { power: .3, fire: .2 })];
// The special weapons. Each comes from its hero's own quest, never from a drop, a shop or the kiln. like: the everyday piece it looks like until its own picture (Art look id) exists.
const HEIRS = [
  { hero: 'sorrel', quest: 'last-round', knack: 'heirSorrel', like: 'round-shield', tilt: { power: 1.25, push: .2 }, name: 'Last One Up', glow: '#FFC46B', say: 'All the doors are checked. You can sit down now.' },
  { hero: 'kit', quest: 'counting', knack: 'heirKit', like: 'lantern-hook', tilt: { power: 1.15, fire: .25, crit: .05 }, name: 'Ninety-Nine, a Hundred', glow: '#FFE08A', say: 'Found you.' },
  { hero: 'moss', quest: 'jar-of-pond', knack: 'heirMoss', like: 'reed-staff', tilt: { power: 1.2, haste: .06, water: .3 }, name: 'Pond, All Of It', glow: '#7FE3C4', say: 'Topped up. Please don’t shake it.' },
  { hero: 'purl', quest: 'stand-back', knack: 'heirPurl', like: 'lolly-wand', tilt: { power: 1.15, spark: .25, crit: .05 }, name: 'Bless You', glow: '#D9B8FF', say: 'Say it before, to be on the safe side.' },
  { hero: 'brass', quest: 'one-leg-short', knack: 'heirBrass', like: 'mallet', tilt: { power: 1.3, push: .15 }, name: 'The Spare Leg', glow: '#FFB56B', say: 'There’s always one left over.' },
  { hero: 'nim', quest: 'errors-omissions', knack: 'heirNim', like: 'quill', tilt: { power: 1.05, haste: .16, crit: .06 }, name: 'The Small Print', glow: '#B9A6FF', say: 'They really should have read it.' }];
for (const x of HEIRS) { x.id = x.base = 'heir-' + x.hero; x.own = { id: x.id, slot: 'weapon', hero: x.hero, name: x.name, tilt: x.tilt }; }
const STORIED = [
  { id: 'susan', base: 'pumpkin-helm', name: 'Susan', knack: 'popKill', glow: '#FF9A3C', say: 'Three-time champion. She’s come back for more.' },
  { id: 'the-bakery-door', base: 'door', name: 'The Bakery’s Other Door', knack: 'longShove', glow: '#FFD98A', say: 'It keeps trying to go home.' },
  { id: 'good-spoons', base: 'two-spoons', name: 'The Good Spoons', knack: 'doubleShot', glow: '#DDF3FF', say: 'For guests only. Kit is always a guest.' },
  { id: 'harriet', base: 'watering-can', name: 'Harriet, Portable', knack: 'wetDash', glow: '#77D7E8', say: 'A puddle with somewhere to be.' },
  { id: 'last-toast', base: 'toast-fork', name: 'The Last Toast', knack: 'burnHit', glow: '#FF7A4A', say: 'Golden. Then briefly not.' },
  { id: 'quiet-anvil', base: 'anvil', name: 'The Quiet Anvil', knack: 'sparkHit', glow: '#FFC94A', say: 'It has never once been quiet.' },
  { id: 'final-minutes', base: 'gavel', name: 'Any Other Business', knack: 'spareSkill', glow: '#C9A8FF', say: 'There is always other business.' },
  { id: 'stag-cloak', base: 'leaf-cloak', name: 'What the Stag Shed', knack: 'thorns', glow: '#9BE58A', say: 'It rustles when someone is lying.' },
  { id: 'lost-scarf', base: 'scarf', name: 'The Rest of the Scarf', knack: 'dashShield', glow: '#FFA0B8', say: 'Nobody has found the other end.' },
  { id: 'returned-hook', base: 'fish-hook', name: 'The One That Came Back', knack: 'magnet', glow: '#8FE3D0', say: 'You let it go. It brought friends.' },
  { id: 'hot-pebble', base: 'warm-pebble', name: 'A Piece of the Hearth', knack: 'leech', glow: '#FFB347', say: 'Warm on the side that faces home.' },
  { id: 'first-snow', base: 'bobble-hat', name: 'First Snow', knack: 'chillHit', glow: '#BFEBFF', say: 'It’s always just about to start.' },
  { id: 'someone-elses-hat', base: 'straw-hat', name: 'Somebody Else’s Hat', knack: 'dodgeDecoy', glow: '#FFE08A', say: 'You were never here. Neither was the hat.' },
  { id: 'second-opinion', base: 'mallet', name: 'The Second Opinion', knack: 'heavyWave', glow: '#FFB56B', say: 'They’ll hear it in the next field.' },
  { id: 'room-for-one-more', base: 'round-shield', name: 'Room for One More', knack: 'guardSkill', glow: '#FFE6A8', say: 'There is always room for one more.' },
  { id: 'was-a-stick', base: 'reed-staff', name: 'It Was a Stick on Tuesday', knack: 'growHeal', glow: '#A5E887', say: 'Please stop watering it.' },
  { id: 'stiff-peaks', base: 'whisk', name: 'Stiff Peaks', knack: 'coldShove', glow: '#CFF1FF', say: 'Do not stop whisking.' },
  { id: 'another-thing', base: 'lolly-wand', name: 'And Another Thing', knack: 'longChain', glow: '#D9B8FF', say: 'It was not finished talking.' },
  { id: 'dinner-gong', base: 'pan-lid', name: 'The Dinner Gong', knack: 'leapGong', glow: '#FFD27A', say: 'Everybody comes running. That’s the idea.' },
  { id: 'not-my-umbrella', base: 'umbrella', name: 'Not My Umbrella', knack: 'switchCrit', glow: '#B7A6FF', say: 'It wasn’t Kit’s when it went in, either.' },
  { id: 'big-stirrer', base: 'oar', name: 'The Big Stirrer', knack: 'toadDash', glow: '#FF9FB2', say: 'Please don’t ask what’s in the pond.' },
  { id: 'croquet-champion', base: 'lolly-wand', name: 'The Croquet Champion', knack: 'ballHit', glow: '#A9F0FF', say: 'Four hoops, one peg, no rules.' },
  { id: 'tea-round', base: 'ladle', name: 'The Tea Round', knack: 'kettleTea', glow: '#FFC08A', say: 'Two sugars. Nobody asked.' },
  { id: 'cross-reference', base: 'quill', name: 'The Cross Reference', knack: 'stringShare', glow: '#FF8F8F', say: 'See page four. See page nine. Ow.' },
  { id: 'finders-fee', base: 'odd-button', name: 'The Finder’s Fee', knack: 'coinHeal', glow: '#FFE27A', say: 'A magpie signed for it.' },
  { id: 'seven-years', base: 'pan-mail', name: 'Seven Years’ Good Luck', knack: 'mirrorDash', glow: '#D6F4FF', say: 'Somebody polished it. Somebody is very proud.' },
  { id: 'chance-of-rain', set: 'stormweaver', base: 'wizard-hat', name: 'A Small Chance of Rain', say: 'It is never a small chance.' }, { id: 'long-forecast', set: 'stormweaver', base: 'raincoat', name: 'The Long Range Forecast', say: 'Wet, then loud.' }, { id: 'loose-weather', set: 'stormweaver', base: 'odd-button', name: 'Loose Weather', say: 'It came off something enormous.' },
  { id: 'wound-tight', set: 'clockwork', base: 'acorn-cap', name: 'Wound Too Tight', say: 'Please don’t ask it the time.' }, { id: 'some-assembly', set: 'clockwork', base: 'pan-mail', name: 'Some Assembly Required', say: 'There were two screws left over.' }, { id: 'spare-part', set: 'clockwork', base: 'tiny-chair', name: 'The Spare Part', say: 'Nobody knows what it’s spare from.' },
  { id: 'burnt-bit', set: 'wildfire', base: 'chef-hat', name: 'The Burnt Bit', say: 'The best bit, according to Kit.' }, { id: 'slightly-on-fire', set: 'wildfire', base: 'scarf', name: 'Slightly on Fire', say: 'It’s fine. It’s meant to do that.' }, { id: 'told-you-hot', set: 'wildfire', base: 'warm-pebble', name: 'I Told You It Was Hot', say: 'Everyone picks it up anyway.' },
  { id: 'ear-frost', set: 'frostwarden', base: 'bobble-hat', name: 'Both Ears Frozen', say: 'Pardon?' }, { id: 'cold-shoulder', set: 'frostwarden', base: 'leaf-cloak', name: 'The Cold Shoulder', say: 'It hasn’t spoken to you since Tuesday.' }, { id: 'good-icicle', set: 'frostwarden', base: 'fish-hook', name: 'One Good Icicle', say: 'You’ve carried it all this way.' }];
for (const s of STORIED) if (s.set) { s.glow = setOf(s.set).colour; s.knack = ''; }
// What each base looks like on a figure: [look, tint, off-hand]. An empty look keeps the hero's own weapon.
const LOOK = { 'round-shield': ['', '', 'shield'], 'pan-lid': ['', '', 'lid'], door: ['', '', 'door'], 'lantern-hook': ['hook', '', 'lantern'], 'two-spoons': ['spoon'], umbrella: ['umbrella'], 'reed-staff': ['staff'], 'watering-can': ['can'], oar: ['oar'], 'lolly-wand': ['wand'], 'toast-fork': ['fork'], whisk: ['whisk'], mallet: ['hammer'], anvil: ['anvil'], ladle: ['spoon', '#C98A4B'], 'hand-bell': ['bell'], gavel: ['gavel'], quill: ['quill'],
  'acorn-cap': ['acorn'], 'chef-hat': ['chef'], 'pumpkin-helm': ['pumpkin'], 'straw-hat': ['straw'], 'wizard-hat': ['witch'], 'bobble-hat': ['bobble'], 'leaf-cloak': ['cape', '#5FA35B'], raincoat: ['raincoat'], 'pan-mail': ['mail'], 'patch-coat': ['cloth'], scarf: ['scarf'], 'odd-button': ['button'], 'fish-hook': ['fishhook'], 'tiny-chair': ['chair'], bee: ['bee'], postcard: ['postcard'], 'warm-pebble': ['pebble'] };
const painted = (id, off) => !!(root.ArtGear && (root.ArtGear[off ? 'OFF' : 'WEAPON'] || {})[id]);
const seen = it => { const x = it.heir && heirOf(it.base), [look, tint, off] = x ? (painted(x.id, LOOK[x.like][2]) ? (LOOK[x.like][2] === 'shield' ? ['', '', x.id] : [x.id, '', LOOK[x.like][2]]) : LOOK[x.like]) : LOOK[it.base] || [it.base], t = tint ? { tint } : {}; return { look: look || off, rarity: it.rarity, ...t, ...(off ? { off, main: look } : {}) }; };
const heirOf = id => HEIRS.find(x => x.id === id), base = id => BASES.find(b => b.id === id) || (heirOf(id) || {}).own, storied = id => STORIED.find(s => s.id === id) || heirOf(id), round = (x, d) => Math.round(x * d) / d;
// Everything this file keeps. Missing parts are filled in, so any older save works.
let last = null;
function ready(save) { last = save; for (const [k, v] of Object.entries({ level: 1, xp: 0, buttons: 0, bag: [], worn: {}, perks: {} })) if (save[k] === undefined || save[k] === null) save[k] = v; const l = save.loot || (save.loot = {}); for (const [k, v] of Object.entries({ next: 1, dry: 0, seen: 0, met: {}, learned: {}, sold: [], owed: 0 })) if (l[k] === undefined) l[k] = v; if (l.heirs) keepUp(save); return l; }
const everything = save => [...save.bag, ...Object.values(save.worn).flatMap(w => Object.values(w || {}))].filter(Boolean);
// A special weapon is always as strong as the party's level, and shows its newest name and picture.
function keepUp(save) { for (const it of everything(save)) if (it.heir) { const s = storied(it.storied); if (s && (it.level !== save.level || it.name !== s.name || it.look !== seen(it).look)) { it.level = save.level; refresh(it); } } }

// Something built at home (VillageData.UPGRADES).
const built = (save, id) => !!((save.village || {}).upgrades || {})[id];

// ---- levels and cards
const need = level => 60 * level;
// How much of what is learnt sticks. at: the level of the place. Somebody following the story is never ahead of it, so gets everything; every level beyond that halves it, down to an eighth. The last areas start a level sooner, so the last cards come near the last guardian.
const ahead = (save, at) => Math.max(0, save.level - (Math.round(at * 1.2 + 3) - (at > 20))), sticks = (save, at) => at ? Math.max(.125, .5 ** ahead(save, at)) : 1;
function xp(save, n, at) { const l = ready(save), levels = []; if (sticks(save, at) < 1) { l.part = (l.part || 0) + n * sticks(save, at); n = Math.floor(l.part); l.part -= n; } if (built(save, 'reading-lamp')) { l.spare = (l.spare || 0) + n * .05; const m = Math.floor(l.spare); l.spare -= m; n += m; } if (save.level < MAX) { save.xp += n; while (save.level < MAX && save.xp >= need(save.level)) { save.xp -= need(save.level); levels.push(++save.level); l.owed++; } if (save.level >= MAX) save.xp = 0; } return { levels }; }
let only = { knacks: null, twists: true };
// A trick for named gear or a hero's own cards waits until the fighting rules list it in World.TRICKS, so nothing is found that does not work yet.
const works = k => (!only.knacks || only.knacks.includes(k)) && !(KNACKS[k] && KNACKS[k].named && root.World && !(root.World.TRICKS || []).includes(k)), cards = () => Object.values(C.perks || {}), perk = id => C.perks[id], rankOf = (save, id) => (save.perks || {})[id] || 0;
const party = save => (save.party && save.party.length ? save.party : save.heroes && save.heroes.length ? save.heroes : HEROES.slice(0, 1));
// ---- skills. Everyone knows two; the third is learnt in the hero's own quest. Two are carried, in button order.
const skillsOf = hero => (C.skills || {})[hero] || [], ruled = id => !(root.World && root.World.SKILLS) || !!root.World.SKILLS[id];
const learnt = (save, hero) => skillsOf(hero).filter(s => !s.quest || ((save.flags || {})['quest-' + s.quest] && ruled(s.id))).map(s => s.id);
function carried(save, hero) { const know = learnt(save, hero), want = ((save.slots || {})[hero] || []).slice(0, 2).map((id, i, all) => know.includes(id) && all.indexOf(id) === i ? id : ''), spare = know.filter(id => !want.includes(id)); return [0, 1].map(i => want[i] || spare.shift()).filter(Boolean); }
// Puts a skill on button 0 or 1. If it is already on the other button, the two change places.
function carry(save, hero, i, id) { const now = carried(save, hero); if (!learnt(save, hero).includes(id) || !now[i]) return false; const at = now.indexOf(id); if (at >= 0) now[at] = now[i]; now[i] = id; (save.slots || (save.slots = {}))[hero] = now; return true; }
// A skill that has been learnt but not looked at yet.
const newSkill = (save, hero) => learnt(save, hero).find(id => skillsOf(hero).find(s => s.id === id).quest && !((save.loot || {}).shown || {})[id]) || '';
// The quest that teaches a hero's third skill, while it is still to be done.
const teaches = (save, hero) => { const s = skillsOf(hero).find(s => s.quest && ruled(s.id)); return s && !(save.flags || {})['quest-' + s.quest] ? s.quest : ''; };
const sawSkill = (save, hero) => { const id = newSkill(save, hero); if (id) (ready(save).shown || (save.loot.shown = {}))[id] = true; return id; };
function canTake(save, p) {
  if (p.skill && !learnt(save, p.hero).includes(p.skill)) return false;
  if (rankOf(save, p.id) >= p.max || (p.knack && !works(p.knack)) || (p.hero && !(save.heroes && save.heroes.length ? save.heroes : party(save)).includes(p.hero))) return false;
  if (p.likes && !p.likes.some(h => party(save).includes(h))) return false;
  return p.kind !== 'twist' || (only.twists && rankOf(save, p.after) > 0 && !cards().some(q => q.kind === 'twist' && q.skill === p.skill && rankOf(save, q.id)));
}
// Three different cards: one that changes a skill, one for the whole party, one of anything. Never three for the same hero.
function perks(save, rng = Math.random, hero) {
  ready(save); const pool = cards().filter(p => canTake(save, p) && (!p.skill || carried(save, p.hero).includes(p.skill)) && ((Object.keys(save.perks).length > 1 && (p.kind !== 'sign' || save.outings > 0)) || (p.kind !== 'sign' && !['water', 'spark', 'frost', 'fire'].some(k => p.stat && p.stat[k])))), out = [], here = party(save);
  const weight = p => (p.hero ? (p.hero === hero ? 3 : here.includes(p.hero) ? 1.5 : .2) : 1) * (p.kind === 'twist' ? 3 : p.kind === 'sign' ? 1.4 : p.kind === 'knack' ? 1.6 : 1) * (rankOf(save, p.id) ? .7 : 1);
  const pick = test => { const from = pool.filter(p => !out.includes(p) && test(p) && !(p.hero && out.filter(q => q.hero === p.hero).length >= 2) && !(p.hero && !here.includes(p.hero) && out.some(q => q.hero && !here.includes(q.hero))) && !out.some(q => q.skill && q.skill === p.skill && q.kind !== p.kind)); if (!from.length) return; let x = rng() * from.reduce((a, p) => a + weight(p), 0); out.push(from.find(p => (x -= weight(p)) <= 0) || from[from.length - 1]); };
  pick(p => p.hero); pick(p => p.kind === 'knack'); pick(() => true); while (out.length < 3 && out.length < pool.length) { const n = out.length; pick(() => true); if (out.length === n) { const left = pool.find(p => !out.includes(p)); if (left) out.push(left); else break; } }
  return out.map(p => ({ ...p, rank: rankOf(save, p.id) + 1 }));
}
function learn(save, id) { const l = ready(save), p = perk(id); if (!p || !canTake(save, p)) return false; save.perks[id] = rankOf(save, id) + 1; l.owed = Math.max(0, l.owed - 1); return true; }
// Cards can be handed back at the inn, for nothing. They are owed again straight away.
function unlearn(save) { const l = ready(save); l.owed += Object.values(save.perks).reduce((a, b) => a + b, 0); save.perks = {}; return l.owed; }

// ---- items
const GROW = { weapon: { power: L => 3 + 1.3 * L, hp: L => 5 + 2.5 * L }, hat: { power: L => 1.5 + .6 * L, hp: L => 6 + 3 * L }, coat: { power: L => 1.5 + .6 * L, hp: L => 8 + 4 * L }, charm: { power: L => 2 + .9 * L, hp: L => 5 + 3 * L } };
const effective = it => it.level + (it.up || 0) * 1.5;
function statsOf(it) { const b = base(it.base), m = RARITY[it.rarity].mult, L = effective(it), roll = .92 + .16 * it.roll, out = {}; for (const [k, v] of Object.entries(b.tilt)) out[k] = k === 'power' || k === 'hp' ? Math.max(1, Math.round(GROW[b.slot][k](L) * v * m * roll)) : round(v < 0 ? v : v * (.7 + .3 * m) * roll * (1 + .15 * (it.up || 0)), 100); return out; }
const refresh = it => { const b = base(it.base), s = it.storied && storied(it.storied); it.name = s ? s.name : b.name; it.slot = b.slot; it.hero = b.hero || ''; { const v = seen(it); it.look = v.look; if (v.tint) it.tint = v.tint; else delete it.tint; } it.stats = statsOf(it); it.knacks = it.knack ? [{ id: it.knack, n: s ? 1.8 : 1 }] : []; if (s) { it.glow = s.glow; it.say = s.say; if (s.set) it.set = s.set; } return it; };
function make(save, { level = 1, rarity = 0, rng = Math.random, hero, slot, heroes: who, base: want, set } = {}) {
  const l = ready(save), heroes = save.heroes && save.heroes.length ? save.heroes : who && who.length ? who : party(save), roll = a => a[Math.min(a.length - 1, Math.floor(rng() * a.length))], knacks = Object.keys(KNACKS).filter(k => works(k) && !KNACKS[k].set && !KNACKS[k].named); let s, b = !set && want && base(want);
  if (set) { s = nextPiece(save, rng, set); if (s) { b = base(s.base); rarity = 3; } }
  if (rarity === 3 && !s) { const ok = STORIED.filter(x => !x.set && (!b || x.base === b.id) && works(x.knack) && (!KNACKS[x.knack].skill || learnt(save, base(x.base).hero).includes(KNACKS[x.knack].skill)) && (!base(x.base).hero || heroes.includes(base(x.base).hero))), fresh = ok.filter(x => !l.met[x.id]); s = roll(fresh.length ? fresh : ok); if (s) b = base(s.base); else rarity = 2; }
  if (!b) { const kind = slot || roll(['weapon', 'weapon', 'hat', 'coat', 'charm']), pool = BASES.filter(x => x.slot === kind && (!x.hero || heroes.includes(x.hero))), mine = pool.filter(x => x.hero && x.hero === hero); b = roll(mine.length && rng() < .5 ? mine : pool); }
  // A Rare never comes with something nobody here could use.
  const useful = () => { const who = b.hero ? [b.hero] : heroes, ok = knacks.filter(k => who.some(x => suitOf(save, x, k)[0] >= .5)); return roll(ok.length ? ok : knacks); };
  return refresh({ uid: l.next++, base: b.id, rarity, level: Math.max(1, Math.round(level)), roll: round(rng(), 100), knack: s ? s.knack : rarity === 2 ? useful() : '', ...(s ? { storied: s.id } : {}) });
}
// Gives any special weapon that has been earned, with the forge work already done on the weapon it replaces: once each, and again only if a save has somehow lost it. They take no room in the bag. Returns the heroes who got one.
function heirs(save) {
  const l = ready(save), got = []; for (const x of HEIRS) { if (!works(x.knack) || !(save.flags || {})['quest-' + x.quest] || !(save.heroes && save.heroes.length ? save.heroes : party(save)).includes(x.hero) || everything(save).some(it => it.storied === x.id)) continue;
    const again = (l.heirs || {})[x.hero]; save.bag.push(refresh({ uid: l.next++, base: x.id, rarity: 3, level: save.level, roll: 1, knack: x.knack, storied: x.id, heir: true, up: (worn(save, x.hero).weapon || {}).up || 0, ...(again ? {} : { fresh: true }) })); (l.heirs || (l.heirs = {}))[x.hero] = true; if (!again) got.push(x.hero); }
  return got;
}
const heir = (save, hero) => (ready(save), everything(save).find(it => it.heir && it.hero === hero)) || null, kept = save => save.bag.filter(x => x.rarity >= 3 && !x.heir && !outdone(save, x)).length,
  room = save => save.bag.filter(x => !x.heir).length - Math.max(0, kept(save) - 15); // named pieces are never sold to make room, so past the fifteenth they take none, or a collector's bag would shut for good
// Everything someone owns from each set, worn or carried. A new piece is usually one that is missing from a set already begun.
const owned = save => [...save.bag, ...Object.values(save.worn).flatMap(w => Object.values(w))].filter(x => x && x.set);
function nextPiece(save, rng, want) { const have = owned(save).map(x => x.storied), all = STORIED.filter(x => x.set && works(setOf(x.set).full) && (want === true || x.set === want)), begun = all.filter(x => !have.includes(x.id) && have.some(id => storied(id).set === x.set)), missing = all.filter(x => !have.includes(x.id)), from = begun.length && rng() < .65 ? begun : missing.length && rng() < .7 ? missing : all; return from[Math.min(from.length - 1, Math.floor(rng() * from.length))]; }
// Another copy of the same piece that is at least as good.
const outdone = (save, it) => !!it.set && owned(save).some(x => x !== it && x.storied === it.storied && (effective(x) > effective(it) || (effective(x) === effective(it) && x.uid > it.uid)));
// Set pieces come from guardians, and from the Deep Wood (pass deep: true), once a hero is level 4.
const SETS_FROM = { boss: .5, deep: { foe: .02, crate: 0, elite: .16, chest: .16, boss: 1 } };
// foe: about one item a pack. Elites and chests: Fine or better for certain. Guardians: three, the first Rare or better.
const ODDS = { foe: [.62, .32, .057, .003], crate: [.7, .28, .02, 0], elite: [0, .73, .24, .03], chest: [0, .74, .235, .025], boss: [0, .35, .52, .13] }, RATE = { foe: .15, crate: .03, elite: 1.4, chest: 1, boss: 3 };
// Far along the road most places on most heroes are well filled, so some of what elites, chests and guardians leave is a named or set piece that somebody can use. The level is the place's own.
const LATE = 20, CHOICE = { foe: .02, elite: .26, chest: .26, boss: .26 };
function choice(save, level, rng) {
  const heroes = (save.heroes || party(save)).filter(h => HEROES.includes(h)), names = STORIED.filter(x => !x.set && works(x.knack)), have = everything(save).map(x => x.storied); let top = null, most = 0;
  for (let i = 0; i < 10; i++) { const fresh = names.filter(x => !have.includes(x.id)), from = fresh.length && i < 7 ? fresh : names, want = from[Math.min(from.length - 1, Math.floor(rng() * from.length))], it = make(save, i % 3 === 2 || !want ? { level, rng, set: true } : { level, rng, rarity: 3, base: want.base }); if (!it.storied) continue; const g = Math.max(...heroes.map(h => gain(save, h, it) / score(kit(save, h)))); if (g > most) { most = g; top = it; } if (g > .04) break; }
  return top;
}
function drop(save, o) {
  // Loot.drop({...}) works on the save last used; it can also come first, or as o.save.
  if (!o) { o = save; save = o.save || last || {}; } const l = ready(save), rng = o.rng || Math.random, from = ODDS[o.from] ? o.from : 'foe', level = o.level || save.level, out = [], more = 1 + (level - 1) * .1;
  const n = from === 'foe' ? (rng() < .4 ? 1 + rng() * 2 : 0) : from === 'crate' ? (rng() < .7 ? 1 + rng() * 2 : 0) : { elite: 8, chest: o.big ? 22 : 10, boss: 40 }[from] * (.8 + .4 * rng()); if (n) { let left = Math.max(1, Math.round(n * more)); for (let k = Math.min(left, { elite: 6, chest: 8, boss: 14 }[from] || 1); k > 0; k--) { const c = Math.ceil(left / k); left -= c; out.push({ kind: 'buttons', n: c }); } }
  if (rng() < { foe: .05, crate: .08, elite: .6, chest: .25, boss: 1 }[from]) out.push({ kind: 'heart', n: .25 });
  const luck = o.luck || o.loot || 1, rate = RATE[from] * (from === 'boss' ? Math.min(luck, 2.5) : luck) + (o.big ? 1 : 0); let count = Math.floor(rate) + (rng() < rate % 1 ? 1 : 0);
  // A new game's first item falls by the third foe and is a weapon for whoever is fighting.
  const first = !l.seen; if (first && from === 'foe' && !count) { l.waited = (l.waited || 0) + 1; if (l.waited >= 3) count = 1; }
  for (let i = 0; i < count; i++) { let x = rng(), r = 0; if (o.finds > 1) x = 1 - (1 - x) / o.finds; const odds = ODDS[from]; while (r < 3 && x >= odds[r]) x -= odds[r++]; if (from === 'boss' && !i) r = Math.max(2, o.first ? 3 : r); if (l.dry >= 14) r = Math.max(2, r); l.dry = r >= 2 ? 0 : l.dry + 1; l.seen++; out.push({ kind: 'item', item: make(save, { level: level + (rng() < .25 ? 1 : 0), rarity: r, rng, hero: o.hero, heroes: o.heroes, base: i ? '' : o.item, slot: first && !i ? 'weapon' : '' }) }); }
  if (level >= LATE && !o.deep) for (const d of out) if (d.kind === 'item' && !d.item.storied && rng() < (CHOICE[from] || 0)) { const it = choice(save, level, rng); if (it) d.item = it; }
  const chance = save.level < 4 || first ? 0 : o.deep ? SETS_FROM.deep[from] : SETS_FROM[from] || 0; if (chance && rng() < chance) { const it = { kind: 'item', item: make(save, { level, rng, set: true }) }, at = out.map(d => d.kind).lastIndexOf('item'); if (at > 0) out[at] = it; else out.push(it); l.dry = 0; }
  return out;
}

// The prize for a wanted foe, caught for the first time: Rare or better, and named about one time in three. It suits somebody in the party and beats what they have on.
// Only makes it. Dropping it, or putting it in the bag, is up to whoever asks. id is whose poster it was; every poster pays the same.
function bounty(save, id, rng = Math.random) {
  ready(save); const here = party(save).filter(h => HEROES.includes(h)), who = here.length ? here : HEROES.slice(0, 1), have = everything(save).map(x => x.storied);
  const gains = it => Math.max(...who.map(h => fits(it, h) && (!it.knack || suitOf(save, h, it.knack)[0] >= .5) ? gain(save, h, it) : -999)); let top = null, most = -Infinity;
  const attempt = o => { const it = make(save, { rng, ...o }), n = gains(it); it.prize = true; if (n > most) { top = it; most = n; } return n > 0 && it; };
  if (rng() < 1 / 3) for (let i = 0; i < 24; i++) { const it = attempt({ level: save.level + (i >> 3), rarity: 3 }); if (it && it.storied && !have.includes(it.storied)) return it; }
  // Then a Rare for one hero and one place at a time. Somebody very well dressed gets a slightly higher level, up to four, and the best of those if none beats what they have.
  const places = who.flatMap(h => SLOTS.map(s => [h, s])).map(x => [rng(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  for (let up = 0; up < 5; up++) for (const [h, slot] of places) { const all = BASES.filter(b => b.slot === slot && (!b.hero || b.hero === h)), it = all.length && attempt({ level: save.level + up, rarity: up > 2 ? 3 : 2, base: all[Math.min(all.length - 1, Math.floor(rng() * all.length))].id }); if (it) return it; }
  return top;
}

// What home gives you on the road: tonight's supper, the bathhouse or school, a creature at your side, and how two friends settled things.
const TAGALONG = { stag: { hp: .08 }, mite: { magnet: 1 }, beetle: { armour: .05 }, finch: { fire: .25 } };
function home(save, hero) {
  const out = {}, put = (o, k = 1) => { for (const s in o || {}) out[s] = (out[s] || 0) + o[s] * k; }, pr = save.projects || [], v = save.village || {}, fl = save.flags || {};
  if (save.meal && save.meal.boost) put(save.meal.boost, save.meal.hero === hero ? 2 : 1); const tubs = built(save, 'tubs'); if (pr.includes('bathhouse')) put({ hp: tubs ? .15 : .1 }); if (pr.includes('rescue-school')) put({ armour: tubs ? .08 : .06 }); if (built(save, 'awning')) put({ speed: .03 }); put(TAGALONG[v.follower], built(save, 'nest-boxes') ? 1.5 : 1);
  for (const f in fl) if (f.startsWith('bond-')) { const two = f.slice(5).split('+'); if (two.includes(hero) && two.every(x => party(save).includes(x))) put(fl[f] === 'rival' ? { haste: .04 } : { armour: .03 }); }
  return out;
}

// ---- wearing
const worn = (save, hero) => (save.worn || {})[hero] || {}, fits = (it, hero) => !it.hero || it.hero === hero;
// Loot.sets(worn): what is being worn, as sets. n is how many of the three; two and three say what each step does.
function sets(on) { return SETS.map(s => ({ id: s.id, name: s.name, colour: s.colour, n: new Set(Object.values(on || {}).filter(x => x && x.set === s.id).map(x => x.storied)).size, two: s.two, three: KNACKS[s.full].text, short: s.short })).filter(s => s.n); }
const ONES = ['haste', 'speed', 'water', 'spark', 'frost', 'fire', 'push', 'cool', 'magnet'];
function skillInfo(save, hero, id) { const s = skillsOf(hero).find(x => x.id === id), r = 1 + rankOf(save, 'up-' + s.id), t = cards().find(p => p.kind === 'twist' && p.hero === hero && p.skill === s.id && rankOf(save, p.id)); return { id: s.id, name: s.name, rank: r, twist: t && only.twists ? t.id : '', power: 1, cool: round(Math.pow(.9, r - 1), 100), size: round(1 + .1 * (r - 1), 100) }; }
function kit(save, hero, swap) {
  ready(save); const on = { ...worn(save, hero), ...(swap || {}) }, k = { hp: 100 + 14 * (save.level - 1), power: 10 + 1.2 * (save.level - 1), crit: .05, armour: 0 }, knacks = {}; for (const s of ONES) k[s] = 1;
  const add = (id, n) => { knacks[id] = knacks[id] ? Math.max(knacks[id], n) + Math.min(knacks[id], n) * .5 : n; }, look = { glow: '' }; { const s = scarfOf(save, hero); if (s) look.scarf = s; }
  for (const slot of SLOTS) { const it = on[slot]; if (!it) continue; for (const s in it.stats) k[s] += it.stats[s]; for (const x of it.knacks) add(x.id, x.n); const v = seen(it), tint = v.tint ? { tint: v.tint } : {}; if (slot === 'weapon') { if (v.off) look.off = { look: v.off, rarity: it.rarity, ...(v.main ? {} : tint) }; if (!v.off || v.main) look.weapon = { look: v.main || v.look, rarity: it.rarity, ...tint }; } if (slot === 'hat') look.head = { look: v.look, rarity: it.rarity, ...tint }; if (slot === 'coat') look.body = { look: v.look, rarity: it.rarity, ...tint }; if (it.glow && !look.glow) { look.glow = it.glow; look.charm = { tint: it.glow }; } }
  const full = sets(on); for (const s of full) { if (s.n > 1) for (const g of setOf(s.id).give) if (works(g)) add(g, 1); if (s.n > 2) add(setOf(s.id).full, 1); }
  for (const p of cards()) { const r = rankOf(save, p.id); if (!r) continue; if (p.knack && works(p.knack) && (!p.hero || p.hero === hero)) add(p.knack, 1 + .5 * (r - 1)); for (const s in p.stat || {}) k[s] += p.stat[s] * r; }
  const h = home(save, hero); for (const s in h) k[s] = s === 'hp' || s === 'power' ? k[s] * (1 + h[s]) : k[s] + h[s];
  // cool is how quickly skills come back; the kit gives it as a multiplier on the wait.
  k.cool = round(1 / k.cool, 100); k.hp = Math.round(k.hp); k.power = round(k.power, 10); k.crit = Math.min(.6, round(k.crit, 100)); k.armour = Math.min(.6, round(k.armour, 100)); k.haste = Math.max(.65, Math.min(2.4, round(k.haste, 100))); k.speed = Math.max(.85, Math.min(1.35, round(k.speed, 100))); for (const s of ['water', 'spark', 'frost', 'fire', 'push', 'magnet']) k[s] = round(k[s], 100);
  k.skills = carried(save, hero).map(id => skillInfo(save, hero, id));
  k.knacks = Object.entries(knacks).map(([id, n]) => ({ id, n: round(n, 1000) })); const c = { hero, k, on: knacks, party: party(save) }; k.suits = k.knacks.map(x => { const [fit, why] = suit(x.id, c); return { id: x.id, fit, why: why || '' }; }); k.sets = full; k.look = look; return k;
}
const suitOf = (save, hero, id) => { const k = kit(save, hero); return suit(id, { hero, k, on: Object.fromEntries([...k.knacks.map(x => [x.id, x.n])]), party: party(save) }); };
// One number for "better or worse": damage dealt against damage taken, with a little for everything else. A knack counts for more when it suits the hero.
const score = k => Math.round(3 * Math.sqrt(k.power * k.haste * (1 + k.crit) * k.hp / (1 - k.armour)) * (1 + .045 * k.suits.reduce((a, x) => a + x.fit, 0) + .5 * (k.speed - 1) + .12 * (k.water + k.spark + k.frost + k.fire - 4) + .1 * (k.push - 1) + .4 * (1 - k.cool) + .02 * (k.magnet - 1)));
const gain = (save, hero, it) => fits(it, hero) ? score(kit(save, hero, { [it.slot]: it })) - score(kit(save, hero)) : -999;
// What changes when a hero puts something on, worked out from the whole kit so it matches the numbers in the bag.
// uids: anything worn with it. up and down: { id, n, part } with the biggest change first; part says n is a percentage. fresh and lost: named effects.
const DAMAGE = k => Math.round(k.power * k.haste * 2), PARTS = { armour: 1, speed: 1.5, crit: .5, cool: .8, water: .12, spark: .12, frost: .12, fire: .12, push: .1, magnet: .02 };
function changes(save, hero, it, uids = [it.uid]) {
  const swap = {}; for (const u of uids) { const x = u === it.uid ? it : find(save, u); if (x) swap[x.slot] = x; } swap[it.slot] = it; const a = kit(save, hero), b = kit(save, hero, swap), all = [];
  const put = (id, n, big, part) => { if (n) all.push({ id, n, big: Math.abs(big), ...(part ? { part: true } : {}) }); }; put('damage', DAMAGE(b) - DAMAGE(a), DAMAGE(b) / DAMAGE(a) - 1); put('hp', b.hp - a.hp, b.hp / a.hp - 1);
  for (const [id, w] of Object.entries(PARTS)) { const d = id === 'cool' ? a.cool - b.cool : b[id] - a[id]; put(id, Math.round(d * 100), d * w, true); } all.sort((x, y) => y.big - x.big);
  const ids = k => k.knacks.map(x => x.id), had = ids(a), has = ids(b); return { up: all.filter(x => x.n > 0), down: all.filter(x => x.n < 0), fresh: has.filter(x => !had.includes(x)), lost: had.filter(x => !has.includes(x)) };
}
// A set piece may be worth wearing together with others from the bag. Returns the best way to put it on: which pieces, and what it gains.
function outfit(save, hero, it) {
  const one = { uids: [it.uid], gain: gain(save, hero, it) }; if (!it.set || !fits(it, hero)) return one; const now = worn(save, hero), was = score(kit(save, hero)), mates = {};
  for (const x of save.bag) if (x.set === it.set && x.slot !== it.slot && !(now[x.slot] && now[x.slot].set === it.set) && (!mates[x.slot] || effective(x) > effective(mates[x.slot]))) mates[x.slot] = x;
  const m = Object.values(mates); return [one, ...m.map(x => [it, x]), ...(m.length > 1 ? [[it, ...m]] : [])].map(o => o.uids ? o : { uids: o.map(x => x.uid), gain: score(kit(save, hero, Object.fromEntries(o.map(x => [x.slot, x])))) - was }).sort((a, b) => b.gain - a.gain)[0];
}
const wearAll = (save, hero, uids) => uids.map(u => wear(save, hero, u)).some(Boolean);
// The best this hero could wear from the bag, trying each set as well as each piece by itself.
function plan(save, hero) {
  ready(save); const now = worn(save, hero), was = score(kit(save, hero)), mine = save.bag.filter(x => fits(x, hero)), tops = SETS.map(s => { const o = {}; for (const x of [...Object.values(now), ...mine]) if (x && x.set === s.id && (!o[x.slot] || effective(x) > effective(o[x.slot]))) o[x.slot] = x; return o; }).filter(o => Object.keys(o).length > 1);
  let top = { gain: 0, uids: [] }; for (const start of [{}, ...tops]) { const on = { ...start }; let best = score(kit(save, hero, on)); for (let pass = 0; pass < 2; pass++) for (const slot of SLOTS) for (const x of mine) if (x.slot === slot && x !== on[slot]) { const v = score(kit(save, hero, { ...on, [slot]: x })); if (v > best) { best = v; on[slot] = x; } } if (best - was > top.gain) top = { gain: best - was, uids: SLOTS.map(s => on[s]).filter(x => x && x !== now[x.slot]).map(x => x.uid) }; }
  return top;
}
// Heroes in the party come first, so an offer is for someone you can see.
const best = (save, it) => { const rank = hs => hs.map(hero => ({ hero, ...(it.set ? outfit(save, hero, it) : { gain: gain(save, hero, it), uids: [it.uid] }) })).sort((a, b) => b.gain - a.gain)[0], here = rank(party(save)); if (here && here.gain > 0) return here; const rest = (save.heroes || []).filter(h => !party(save).includes(h)), other = rest.length ? rank(rest) : null; return other && other.gain > here.gain ? other : here; };
const find = (save, uid) => save.bag.find(x => x.uid === uid), anywhere = (save, uid) => find(save, uid) || Object.values(save.worn).flatMap(w => Object.values(w)).find(x => x && x.uid === uid);
function wear(save, hero, uid) { ready(save); const it = find(save, uid); if (!it || !fits(it, hero)) return false; const w = save.worn[hero] || (save.worn[hero] = {}), old = w[it.slot]; save.bag = save.bag.filter(x => x !== it); if (old) save.bag.push(old); w[it.slot] = it; delete it.fresh; return true; }
function off(save, hero, slot) { ready(save); const w = worn(save, hero); if (!w[slot] || (!w[slot].heir && room(save) >= BAG)) return false; save.bag.push(w[slot]); delete w[slot]; return true; }
function wearBest(save, hero) { return plan(save, hero).uids.filter(u => wear(save, hero, u)).length; }

// ---- saved parties. Three slots in save.parties: who goes, who leads, what each wears (by uid, with its name for when it has gone) and the two skills each carries.
const PARTIES = 3, PARTY_NAMES = ['The usual', 'Big hitters', 'Soft paws', 'Bad weather', 'Deep Wood', 'Best hats', 'Plan B', 'Don’t ask'];
// Anything unreadable in an old or odd save counts as an empty slot.
function parties(save) {
  const was = Array.isArray(save.parties) ? save.parties : [], ok = p => p && Array.isArray(p.party) && p.party.some(h => HEROES.includes(h));
  return save.parties = Array.from({ length: PARTIES }, (_, i) => { const p = was[i]; if (!ok(p)) return null; p.party = [...new Set(p.party)].filter(h => HEROES.includes(h)).slice(0, 3); p.name = PARTY_NAMES.includes(p.name) ? p.name : PARTY_NAMES[i]; if (!p.party.includes(p.lead)) p.lead = p.party[0]; for (const k of ['worn', 'skills']) if (!p[k] || typeof p[k] !== 'object') p[k] = {}; return p; });
}
const wayOf = (save, h) => { const S = root.Styles && root.Styles.chosen(save, h); return S ? S.id : ''; }, wayIn = (p, h) => p.styles && typeof p.styles === 'object' && typeof p.styles[h] === 'string' ? p.styles[h] : null; // how each of them fights; a party saved before there was a choice says nothing about it
function saveParty(save, i) {
  ready(save); const all = parties(save), who = party(save).slice(0, 3); if (!(i in all)) return null; const used = all.map((p, k) => k !== i && p && p.name);
  return all[i] = { name: all[i] ? all[i].name : [PARTY_NAMES[i], ...PARTY_NAMES].find(n => !used.includes(n)), party: who.slice(), lead: who.includes(save.lead) ? save.lead : who[0], worn: Object.fromEntries(who.map(h => [h, Object.fromEntries(Object.entries(worn(save, h)).filter(([, it]) => it).map(([s, it]) => [s, { uid: it.uid, name: it.name }]))])), skills: Object.fromEntries(who.map(h => [h, carried(save, h)])), ...(root.Styles && root.Styles.open(save) ? { styles: Object.fromEntries(who.map(h => [h, wayOf(save, h)])) } : {}) };
}
function nameParty(save, i, name) { const p = parties(save)[i]; if (!p || !PARTY_NAMES.includes(name)) return false; p.name = name; return true; }
const dropParty = (save, i, old) => { parties(save)[i] = old || null; };
// Puts a saved party on. Pieces only ever change places, so nothing is copied or lost. A piece worn by somebody outside the party stays with them.
// Where a saved piece has gone, or nothing was saved, the hero keeps what they have on. Returns { absent: heroes, gone: names, taken: [{ name, by }] }, or null.
function useParty(save, i) {
  ready(save); const p = parties(save)[i], have = save.heroes && save.heroes.length ? save.heroes : party(save); if (!p) return null; const who = p.party.filter(h => have.includes(h)), r = { absent: p.party.filter(h => !have.includes(h)), gone: [], taken: [] }; if (!who.length) return r; const done = new Set();
  for (const h of who) { const mine = save.worn[h] || (save.worn[h] = {}); for (const slot of SLOTS) { const w = (p.worn[h] || {})[slot]; if (!w || done.has(w.uid)) continue; done.add(w.uid); if (mine[slot] && mine[slot].uid === w.uid) continue;
    const it = find(save, w.uid); if (it) { if (it.slot === slot) wear(save, h, w.uid); continue; }
    const by = Object.keys(save.worn).find(x => (save.worn[x][slot] || {}).uid === w.uid); if (!by) { r.gone.push(w.name || 'something'); continue; } if (!who.includes(by)) { r.taken.push({ name: w.name, by }); continue; }
    const theirs = save.worn[by], got = theirs[slot], old = mine[slot]; if (!fits(got, h)) continue; delete theirs[slot]; mine[slot] = got; if (old) { if (fits(old, by)) theirs[slot] = old; else save.bag.push(old); } } }
  for (const h of who) if (Array.isArray(p.skills[h]) && p.skills[h].length) (save.slots || (save.slots = {}))[h] = p.skills[h].filter(id => learnt(save, h).includes(id));
  for (const h of who) if (root.Styles && wayIn(p, h) !== null) root.Styles.choose(save, h, wayIn(p, h));
  save.party = who; save.lead = who.includes(p.lead) ? p.lead : who[0]; return r;
}
// Part of a saved party, so never sold as a spare or to make room.
const packed = (save, it) => (Array.isArray(save.parties) ? save.parties : []).some(p => p && Object.values(p.worn || {}).some(w => Object.values(w || {}).some(x => x && x.uid === it.uid)));
// Is this the party as it stands? A slot that was empty when saved can hold anything.
function onParty(save, i) { const p = parties(save)[i], who = party(save); return !!p && p.party.length === who.length && p.party.every(h => who.includes(h)) && p.lead === (who.includes(save.lead) ? save.lead : who[0]) && p.party.every(h => SLOTS.every(s => !(p.worn[h] || {})[s] || p.worn[h][s].uid === (worn(save, h)[s] || {}).uid) && carried(save, h).join() === (p.skills[h] || []).join() && (wayIn(p, h) === null || wayIn(p, h) === wayOf(save, h))); }
// What could not be put on, in one line.
function partyNote(r, name = x => x) {
  const out = [], some = (a, one, many) => a.length === 1 ? one(a[0]) : a.length ? many(a.length) : ''; if (!r) return ''; const lost = r.gone.length + r.taken.length;
  if (r.absent.length) out.push(r.absent.map(name).join(' and ') + (r.absent.length > 1 ? ' aren’t' : ' isn’t') + ' here yet.');
  if (lost > 2) out.push(lost + ' pieces missing, including ' + (r.gone[0] || r.taken[0].name) + '.'); else { out.push(some(r.gone, n => n + ' has gone.', () => r.gone.join(' and ') + ' have gone.')); for (const t of r.taken) out.push(name(t.by) + ' is wearing ' + t.name + '.'); } return out.filter(Boolean).join(' ');
}

// ---- scarves. Looks only: each dare done opens the next one, and everybody can wear any that are open. save.scarf holds one per hero.
const SCARVES = [['moss', 'Moss', '#6FA85A'], ['ember', 'Ember', '#F0803C'], ['sky', 'Sky', '#6FB9E8'], ['plum', 'Plum', '#8E4F9E'], ['gold', 'Gold', '#F2B930'], ['stripe', 'Stripy', '#E2503F']].map(([id, name, colour]) => ({ id, name: name + ' scarf', colour }));
const daresDone = save => Object.values(save.dares && typeof save.dares === 'object' ? save.dares : {}).filter(Boolean).length, scarves = save => SCARVES.slice(0, daresDone(save));
const scarfOf = (save, hero) => { const id = (save.scarf || {})[hero]; return id && scarves(save).some(s => s.id === id) ? id : ''; };
function tie(save, hero, id) { if (id && !scarves(save).some(s => s.id === id)) return false; if (!save.scarf || typeof save.scarf !== 'object') save.scarf = {}; if (id) save.scarf[hero] = id; else delete save.scarf[hero]; return true; }

// ---- buttons
const worth = it => Math.round((2 + it.level * .8) * [1, 2, 5, 14][it.rarity]) + (it.paid || 0);
const pay = (save, n, key) => { save.buttons = (save.buttons || 0) + n; const g = save.ledger || (save.ledger = []), was = g.find(l => l.key === key && !l.back); if (was) was.n += n; else g.push({ key, n }); }; // one line for each kind, or the saved game grows for ever
// The bag never blocks a find: the weakest piece that is not Storied or kept is sold to make room.
// better is only true when it is worth a tap: at least 2% stronger.
const makeRoom = save => { if (room(save) < BAG) return null; const it = save.bag.filter(x => (x.rarity < 3 || outdone(save, x)) && !x.keep && !x.heir && !packed(save, x)).sort((a, b) => outdone(save, b) - outdone(save, a) || a.rarity - b.rarity || a.level - b.level)[0]; if (it) { sell(save, it.uid); const l = save.loot; l.auto = [it.uid, ...(l.auto || [])].slice(0, BAG); } return it; };
// What a full bag has sold since the player last looked. Bought back, a piece is kept, so the next find can't sell it again.
const sold = save => { const l = ready(save); return (l.auto || []).map(u => l.sold.find(x => x.uid === u)).filter(Boolean); }, soldSeen = save => { delete ready(save).auto; };
function unsold(save) { const was = sold(save); let n = 0; for (const it of was.sort((a, b) => worth(b) - worth(a))) if (unsell(save, it.uid, true)) { it.keep = true; n++; } save.loot.auto = sold(save).map(x => x.uid); return n; }
function take(save, d) {
  const l = ready(save), it = d.item || d; if (d.kind === 'buttons') { pay(save, d.n, 'found'); return { better: false }; } if (!it.uid) return { better: false }; const sold = makeRoom(save);
  it.fresh = true; it.uid = l.next++; save.bag.push(it); if (it.storied) l.met[it.storied] = true; const b = best(save, it), prize = it.prize; delete it.prize; const on = worn(save, b.hero)[it.slot], worthIt = prize ? 0 : score(kit(save, b.hero)) * ((it.set ? 0 : .02) + .01 * ((on && on.up) || 0)); return { item: it, better: b.gain > worthIt && party(save).includes(b.hero), hero: b.hero, gain: b.gain, uids: b.uids, ...(sold ? { sold } : {}) };
}
function sell(save, uid) { const l = ready(save), it = find(save, uid); if (!it || it.keep || it.heir) return 0; save.bag = save.bag.filter(x => x !== it); const n = worth(it); pay(save, n, 'sold'); if (it.knack) l.learned[it.knack] = true; l.sold = [it, ...l.sold].slice(0, BAG); return n; }
// Undoes one whole sale, dearest first, as far as the purse and the bag allow. Returns how many came back.
const unsellAll = (save, uids) => ready(save).sold.filter(x => uids.includes(x.uid)).sort((a, b) => worth(b) - worth(a)).filter(x => unsell(save, x.uid, true)).length;
function unsell(save, uid, back) { const l = ready(save), it = l.sold.find(x => x.uid === uid); if (!it || save.buttons < worth(it) || (!back && room(save) >= BAG)) return false; pay(save, -worth(it), 'sold'); l.sold = l.sold.filter(x => x !== it); save.bag.push(it); return true; }
// Plain and Fine pieces that would help nobody, and Rare ones left far behind: a fifth weaker than what everybody wears.
const behind = (save, it) => it.rarity === 2 && !it.set && !it.storied && (save.heroes || party(save)).every(h => gain(save, h, it) < -.2 * score(kit(save, h)));
const spare = save => (ready(save), save.bag.filter(it => !it.keep && !it.heir && !packed(save, it) && (outdone(save, it) || it.rarity < 2 || behind(save, it)) && !(save.heroes || party(save)).some(h => gain(save, h, it) > 0)));

// ---- the forge
const upCost = it => Math.round((6 + it.level * 2.4) * (1 + (it.up || 0) * .6)), fitCost = it => 15 + it.level * 4, learned = save => Object.keys(ready(save).learned).filter(works);
function improve(save, uid, due) { ready(save); const it = anywhere(save, uid), c = it && (due == null ? upCost(it) : due); if (!it || (it.up || 0) >= 5 || save.buttons < c) return false; if (c) pay(save, -c, 'forge'); it.up = (it.up || 0) + 1; it.paid = (it.paid || 0) + Math.floor(c / 2); refresh(it); return true; }
// Selling a Rare teaches the forge its knack for good. It can then go on any Fine or Rare piece.
function fitKnack(save, uid, k) { ready(save); const it = anywhere(save, uid); if (!it || it.storied || it.rarity < 1 || it.knack === k || !learned(save).includes(k) || save.buttons < fitCost(it)) return false; pay(save, -fitCost(it), 'forge'); it.knack = k; refresh(it); return true; }

// The kiln: three pieces of one kind of rarity become one of the next. It keeps the slot if all three share it.
function fuse(save, uids, rng = Math.random) { const l = ready(save), its = [...new Set(uids)].map(u => find(save, u)); if (its.length !== 3 || its.some(x => !x || x.keep || x.heir) || its[0].rarity > 2 || its.some(x => x.rarity !== its[0].rarity)) return null; const same = its.every(x => x.slot === its[0].slot); save.bag = save.bag.filter(x => !its.includes(x)); for (const x of its) if (x.knack) l.learned[x.knack] = true; const it = make(save, { level: Math.max(...its.map(x => x.level)), rarity: its[0].rarity + 1, rng, slot: same ? its[0].slot : '' }); it.up = built(save, 'chimney') ? 2 : built(save, 'log-pile') ? 1 : 0; if (it.up) refresh(it); it.fresh = true; save.bag.push(it); if (it.storied) l.met[it.storied] = true; return it; }
// The market stall: three pieces, changed after every outing. What is there is fixed, so closing the game changes nothing.
function stock(save) { const l = ready(save), at = save.outings || 0; if (!l.stock || l.stock.at !== at) { let x = (at + 3) * 7919 % 2147483647; const rng = () => (x = x * 16807 % 2147483647) / 2147483647; rng(); l.stock = { at, items: [1, 2, 2, ...(built(save, 'second-stall') ? [2] : [])].map(rarity => make(save, { level: save.level + 1, rarity, rng })) }; } return l.stock.items; }
const moreStock = save => { const s = stock(save); s.push(make(save, { level: save.level + 1, rarity: 2 })); return s; };
const price = it => Math.round((2 + it.level * .8) * [3, 8, 20, 60][it.rarity]);
function buy(save, uid) { const it = stock(save).find(x => x.uid === uid); if (!it || save.buttons < price(it) || room(save) >= BAG) return false; pay(save, -price(it), 'market'); save.loot.stock.items = save.loot.stock.items.filter(x => x !== it); it.fresh = true; save.bag.push(it); return true; }

// A pedlar on the road: three pieces picked to help whoever is walking, one each where it can. The same pedlar keeps the same three until you next finish an outing.
const seedOf = t => { let n = 7; for (const c of String(t)) n = (n * 31 + c.charCodeAt(0)) % 2147483647; return n || 1; };
function pack(save, key = 'pedlar', level) {
  const l = ready(save), at = save.outings || 0; if (!l.packs || l.packs.at !== at) l.packs = { at }; if (l.packs[key]) return l.packs[key];
  let x = seedOf(key + at); const rng = () => (x = x * 16807 % 2147483647) / 2147483647, who = party(save), items = []; for (let i = 0; i < 5; i++) rng();
  for (const [i, rarity] of [1, 2, 2].entries()) { const hero = who[i % who.length], tries = Array.from({ length: 6 }, () => make(save, { level: (level || save.level) + 1, rarity, rng, hero, heroes: who })).filter(t => fits(t, hero) && !items.some(o => o.base === t.base || (o.for === hero && o.slot === t.slot))); const top = tries.sort((a, b) => gain(save, hero, b) - gain(save, hero, a))[0] || make(save, { level: (level || save.level) + 1, rarity, rng, slot: 'charm' }); top.for = hero; items.push(top); }
  return l.packs[key] = items;
}
// Buys and puts it on in one go. What was worn goes in the bag, and handing it back undoes everything.
function packBuy(save, key, uid) { const it = pack(save, key).find(x => x.uid === uid); if (!it || it.gone || save.buttons < price(it)) return false; makeRoom(save); const old = worn(save, it.for)[it.slot], own = { ...it, stats: { ...it.stats } }; delete own.for; own.uid = ready(save).next++; pay(save, -price(it), 'market'); save.bag.push(own); wear(save, it.for, own.uid); it.gone = { uid: own.uid, old: old ? old.uid : 0 }; return own; }
function packBack(save, key, uid) { const it = pack(save, key).find(x => x.uid === uid); if (!it || !it.gone) return false; const w = worn(save, it.for); if (!w[it.slot] || w[it.slot].uid !== it.gone.uid) return false; const old = it.gone.old && find(save, it.gone.old); delete w[it.slot]; if (old) wear(save, it.for, old.uid); pay(save, price(it), 'market'); delete it.gone; return true; }

root.Loot = Object.assign(root.Loot || {}, { moreStock, built, learnt, carried, carry, teaches, newSkill, sawSkill, skillInfo, SETS, setOf, sets, outfit, packed, wearAll, plan, owned, HEROES, SLOTS, RARITY, KNACKS, BASES, STORIED, MAX, BAG, room, base, storied, ready, need, xp, perks, perk, learn, unlearn, progress: save => (ready(save), save.level >= MAX ? 1 : save.xp / need(save.level)), rankOf, make, refresh, statsOf, home, fuse, stock, price, buy, pack, packBuy, packBack, HEIRS, heirs, heir, SCARVES, daresDone, scarves, scarfOf, tie, suitOf, drop, bounty, worn, fits, kit, score, gain, best, find, wear, off, PARTY_NAMES, parties, saveParty, nameParty, dropParty, useParty, onParty, partyNote, changes, wearBest, worth, take, sell, unsell, unsellAll, sold, soldSeen, unsold, spare, upCost, improve, fitCost, learned, fitKnack, party, only: o => { only = { ...only, ...o }; } });
})(typeof window === 'undefined' ? globalThis : window);
