// Everything the village says and sells. Numbers and words only.
(function (root) {
const C = root.Content || {};
const ITEMS = {
  carrot: ['Carrot', '#F08A3C'], mint: ['Mint', '#7CC98A'], pumpkin: ['Pumpkin', '#E8792B'], moonbean: ['Moonbean', '#B9A6E8'], pepper: ['Ember pepper', '#E2503F'],
  'nettlecombe-mint': ['Nettlecombe mint', '#A8E0C8'],
  mushroom: ['Mushroom', '#D9B48A'], honey: ['Honey', '#F2B632'], acorn: ['Acorn', '#A8743C'], minnow: ['Minnow', '#9FD6DD'], trout: ['Trout', '#7FA98C'], eel: ['Eel', '#56707A'] };
// n = quests finished. ch = chapters finished.
const SEEDS = [{ id: 'carrot', n: 0 }, { id: 'mint', n: 2 }, { id: 'pumpkin', n: 3 }, { id: 'moonbean', ch: 1 }, { id: 'pepper', ch: 2 }, { id: 'nettlecombe-mint', n: 99, as: 'mint', more: 2 }];
// The unlock text is also the sign on the empty plot.
const LOTS = [
  { id: 'inn', name: 'The Crooked Kettle', door: 'Four chairs. Six opinions.', x: 0.475, y: 0.615, s: 148, sign: '' },
  { id: 'forge', name: 'Forge', door: 'Bring the broken bits as well.', x: 0.28, y: 0.765, s: 88, sign: 'Needs a spark', soon: 'Stone cold. A spark will be along after your next outing.' },
  { id: 'board', name: 'Notice board', door: 'Several of these are urgent.', x: 0.675, y: 0.745, s: 64, sign: '' },
  { id: 'garden', name: 'Garden', door: 'Please ask before digging.', x: 0.11, y: 0.86, s: 98, sign: 'Needs a frog', soon: 'A garden, once somebody damp moves in. Look by the puddles on the Seed Path.' },
  { id: 'pool', name: 'Mill pool', door: 'The fish have been told.', x: 0.845, y: 0.865, s: 98, sign: 'After outing two', soon: 'There’s a fishing pool under those reeds. Come back after two outings.' },
  { id: 'mill', name: 'Bathhouse or school', door: '', x: 0.475, y: 0.9, s: 76, sign: 'Ask at the Millrace', soon: 'What stands here depends on what you do at the Millrace.' },
  { id: 'sanctuary', name: 'Sanctuary', door: 'No cages. Very few rules.', x: 0.1, y: 0.44, s: 76, sign: 'Needs a stag: Nettlecombe', soon: 'Somewhere safe, for creatures who’ll walk with you. The old stag at Nettlecombe comes first.' },
  { id: 'archive', name: 'Archive', door: 'Silence is optional. Accuracy isn’t.', x: 0.265, y: 0.44, s: 76, sign: 'Needs books: Glass Kiln', soon: 'Shelves, for every torn page you find. The books are at the Glass Kiln, in Cinder Orchard.' },
  { id: 'market', name: 'Market', door: 'Today’s catch includes a wardrobe.', x: 0.865, y: 0.44, s: 76, sign: 'Needs a ferry: Bell Barge', soon: 'Gear, swaps and a caravan. It ties up here after the Bell Barge, in Reedwater.' },
  { id: 'kiln', name: 'Kiln hall', door: 'Warm bricks. Warmer arguments.', x: 0.69, y: 0.44, s: 76, sign: 'Needs a potter: Cinder Orchard', soon: 'Three finds go in, one better comes out. It’s lit after the Orchard Engine, in Cinder Orchard.' }];
const OPENED = { kiln: 'The kiln hall is lit. Everyone has a mug they claim to have made.', inn: 'The windows lit themselves. Nobody has asked how.', forge: 'The forge is warm again. Something clanked.', garden: 'Moss has claimed the garden. Every puddle now has a name.', pool: 'The mill pool has cleared. The fish look smug.', sanctuary: 'The gate is open. It was never locked.', archive: 'Nim has alphabetised the shelves. And the dust.', market: 'The ferry market has tied up. It sells one oar.',
  bakery: ['Bread’s on the house. The house is over there.', 'It only wanders on Fridays now.', 'Mind the step. It moves.'],
  bathhouse: 'The bathhouse is open. Towels are compulsory. Pumpkins are banned.', school: 'The rescue school is open. First lesson: leaving.' };
// The cookbook. hint: said until a meal has been cooked, without naming what goes in. best: whoever loves it loves it more than anything, and has something else to say the next time.
const COOKBOOK = {
  broth: { hint: 'Something orange and pointed, and something green. Both from the garden.' },
  soup: { hint: 'A cool leaf, and something that grew in the damp.', best: 'Another Gerald. He’s very like his father.' },
  twice: { hint: 'One vegetable. Then the same vegetable.' },
  sticky: { hint: 'Something orange and pointed, and something your paws will regret.' },
  toffee: { hint: 'Something that grew in the damp, and something a bee would miss.', best: 'I looked in your hat. Somebody’s had it. It was me.' },
  pie: { hint: 'Something that grew in the damp, and a fish that winks.', best: 'I packed the enemy two slices. It’s only fair.' },
  proper: { hint: 'A cool leaf, and a fish that winks.', best: 'Seconds were proposed, and carried.' },
  small: { hint: 'The smallest fish there is. And its friend.' },
  contraband: { hint: 'Something far too big for a pie, and something sweet.' },
  stuffed: { hint: 'Something big, and something small to put inside it.', best: 'I checked the walls. Then I ate the walls.' },
  brittle: { hint: 'Something a squirrel would hide, and something sticky.' },
  tea: { hint: 'A cool leaf, and something picked by moonlight.', best: 'One cup, no sneezes. Again. I’m calling it science.' },
  moontoast: { hint: 'Something sticky, and something picked by moonlight.' },
  shout: { hint: 'Something very long from the pool, and something that bites back.' } };
// Two ingredients each. boost helps the whole party on the next outing, and whoever loves the dish gets twice as much.
const DISHES = [
  { id: 'broth', name: 'Garden broth', of: ['carrot', 'mint'], fav: 'sorrel', boost: { hp: .12 }, say: 'It tastes like being forgiven.' },
  { id: 'soup', name: 'Puddle soup', of: ['mint', 'mushroom'], fav: 'moss', boost: { water: .25 }, say: 'I named it Gerald. Then I ate him.' },
  { id: 'twice', name: 'Carrot, twice', of: ['carrot', 'carrot'], fav: 'purl', boost: { speed: .05 }, say: 'Finally. A chef with vision.' },
  { id: 'sticky', name: 'Sticky carrots', of: ['carrot', 'honey'], fav: 'kit', boost: { magnet: 1 }, say: 'My paws are stuck to the spoon. Ideal.' },
  { id: 'toffee', name: 'Toadstool toffee', of: ['honey', 'mushroom'], fav: 'kit', boost: { haste: .07 }, say: 'I’ve hidden some for later. In your hat.' },
  { id: 'pie', name: 'Riverbank pie', of: ['mushroom', 'trout'], fav: 'sorrel', boost: { power: .1 }, say: 'I packed a slice for the enemy.' },
  { id: 'proper', name: 'A proper supper', of: ['mint', 'trout'], fav: 'nim', boost: { hp: .18 }, say: 'Let the minutes show I had seconds.' },
  { id: 'small', name: 'A very small feast', of: ['minnow', 'minnow'], fav: 'kit', boost: { speed: .04 }, say: 'One each. I counted yours.' },
  { id: 'contraband', name: 'Contraband pie', of: ['honey', 'pumpkin'], fav: 'moss', boost: { power: .12 }, say: 'If the miller asks, it’s turnip.' },
  { id: 'stuffed', name: 'Stuffed pumpkin', of: ['mushroom', 'pumpkin'], fav: 'brass', boost: { hp: .15 }, say: 'Structurally excellent.' },
  { id: 'brittle', name: 'Acorn brittle', of: ['acorn', 'honey'], fav: 'brass', boost: { crit: .05 }, say: 'I broke a tooth. Lovely.' },
  { id: 'tea', name: 'Midnight tea', of: ['mint', 'moonbean'], fav: 'purl', boost: { spark: .3 }, say: 'I didn’t sneeze once. Write that down.' },
  { id: 'moontoast', name: 'Moon toast', of: ['honey', 'moonbean'], fav: 'nim', boost: { frost: .3 }, say: 'Lightly toasted by actual moonlight.' },
  { id: 'shout', name: 'Shouting stew', of: ['eel', 'pepper'], fav: 'brass', boost: { fire: .4 }, say: 'WHO TURNED THE STEW UP?' }];
const FISH = { minnow: { name: 'Minnow', say: 'It looked surprised. So did you.', ring: 1.5, kind: 'Quick little rings' }, trout: { name: 'Trout', say: 'It winked at Kit.', ring: 1.15, kind: 'Steady rings' }, eel: { name: 'Eel', say: 'It goes on for some time.', ring: .85, kind: 'Slow, wide rings' }, boot: { name: 'Somebody’s boot', say: 'Left foot. Still warm.', ring: 1, kind: 'Bubbles' } };
// One-off jobs. n = quests finished before it is pinned up.
const ERRANDS = [
  { id: 'baker-carrots', who: 'baker', n: 2, at: 'garden', need: { carrot: 2 }, pay: 80, ask: 'Two carrots, please. The oven has started asking for cake.', done: 'The cake is excellent. The oven had most of it.' },
  { id: 'owl-supper', who: 'owl', n: 2, need: { mushroom: 1, honey: 1 }, pay: 80, ask: 'One mushroom, one honey. I am convalescing loudly.', done: 'I am better. I may stay anyway.' },
  { id: 'miller-mint', who: 'miller', n: 3, at: 'garden', need: { mint: 2 }, pay: 80, ask: 'Mint, for the mill. It smells of wheel.', done: 'Now it smells of minty wheel.' },
  { id: 'cat-fish', who: 'worker', n: 3, need: { minnow: 2 }, pay: 80, ask: 'Two minnows for the cat. The cat wrote this.', done: 'The cat has reviewed you. Four paws.' },
  { id: 'secret-pumpkin', who: 'miller', n: 4, need: { pumpkin: 2 }, pay: 120, ask: 'Two pumpkins. Tell nobody. Especially me.', done: 'What pumpkins?' },
  { id: 'pie-stall', who: 'baker', n: 4, dish: 'pie', pay: 120, ask: 'Teach me riverbank pie. Cook one at the inn first.', done: 'I’ll call it my grandmother’s recipe. She’ll be furious.' },
  { id: 'trout-post', who: 'owl', n: 5, need: { trout: 2, acorn: 1 }, pay: 120, ask: 'Two trout, one acorn. The acorn is for appearances.', done: 'A balanced diet. Mostly.' },
  { id: 'moon-lamp', who: 'worker', ch: 1, need: { moonbean: 2 }, pay: 120, ask: 'Moonbeans for the lane. We keep walking into the stag.', done: 'He has asked us to dim them.' },
  { id: 'ferry-eel', who: 'ferryman', ch: 2, need: { eel: 2 }, pay: 120, ask: 'Two eels. They know what they did.', done: 'We talked it out. They’re crew now.' },
  { id: 'hot-lunch', who: 'worker', ch: 3, dish: 'shout', pay: 160, ask: 'The kiln crew want a loud lunch. Any stew that shouts.', done: 'WE CAN STILL HEAR IT. THANK YOU.' }];
// Each building can be made better twice: buttons, and for the second step things from the garden, the pool and the road. Step two waits for step one.
const UPGRADES = [
  { id: 'big-basket', name: 'Bigger basket', at: 'inn', step: 1, cost: 60, text: 'Bring home one more thing from every outing.', say: 'It takes two to carry. That’s the fun of it.' },
  { id: 'long-table', name: 'A longer table', at: 'inn', step: 2, cost: 900, need: { honey: 3, carrot: 3 }, text: 'Every supper helps a quarter more.', say: 'Room for everybody. And their elbows.' },
  { id: 'bellows', name: 'Better bellows', at: 'forge', step: 1, cost: 450, text: 'Improving anything costs a sixth less.', say: 'It wheezes, but with ambition.' },
  { id: 'anvil', name: 'A second anvil', at: 'forge', step: 2, cost: 900, need: { acorn: 3, mushroom: 3 }, text: 'The first job each homecoming is half price.', say: 'One for hitting. One for lunch.' },
  { id: 'big-can', name: 'Bigger watering can', at: 'garden', step: 1, cost: 60, text: 'Every bed gives one more.', say: 'Moss can sit in it. Moss is sitting in it.' },
  { id: 'greenhouse', name: 'A little greenhouse', at: 'garden', step: 2, cost: 900, need: { mint: 3, mushroom: 2 }, text: 'Room for one more bed.', say: 'Warm, damp and full of frog.' },
  { id: 'good-rod', name: 'A rod with string', at: 'pool', step: 1, cost: 60, text: 'Two more casts each time you come home.', say: 'The string was the missing part.' },
  { id: 'jetty', name: 'A small jetty', at: 'pool', step: 2, cost: 900, need: { acorn: 3, minnow: 2 }, text: 'Every fish you keep counts as two.', say: 'The boat came with it. Nobody asked.' },
  { id: 'tubs', name: { bathhouse: 'A bigger tub', school: 'A louder bell' }, at: 'mill', step: 1, cost: 450, text: { bathhouse: 'Another 5% health for everyone.', school: 'Even softer knocks for everyone.' }, say: 'Everybody heard about it. Quite loudly.' },
  { id: 'awning', name: { bathhouse: 'Towels for everybody', school: 'A climbing frame' }, at: 'mill', step: 2, cost: 900, need: { mint: 3, honey: 2 }, text: 'Everyone’s feet are 3% faster.', say: 'Kit has tried it. Kit is still trying it.' },
  { id: 'nest-boxes', name: 'Nest boxes', at: 'sanctuary', step: 1, cost: 250, text: 'Whoever walks with you helps half as much again.', say: 'Let straight away. There’s a waiting list.' },
  { id: 'stepping-stones', name: 'A pond with stepping stones', at: 'sanctuary', step: 2, cost: 900, need: { mushroom: 3, minnow: 2 }, text: 'A visitor leaves you a minnow each homecoming.', say: 'We don’t know who. They have small feet.' },
  { id: 'reading-lamp', name: 'A reading lamp', at: 'archive', step: 1, cost: 450, text: 'Everyone learns 5% faster out there.', say: 'Nim has asked it to hum more quietly.' },
  { id: 'telescope', name: 'A telescope', at: 'archive', step: 2, cost: 900, need: { acorn: 3, moonbean: 1 }, text: 'The board shows what’s hidden before you go.', say: 'It points at the inn. Nim says that’s an accident.' },
  { id: 'second-stall', name: 'A second stall', at: 'market', step: 1, cost: 700, text: 'One more piece for sale after every outing.', say: 'They’re in competition. They’re married.' },
  { id: 'crates', name: 'Bigger crates', at: 'market', step: 2, cost: 1400, need: { pumpkin: 2, trout: 2 }, text: 'The caravan brings one more of everything.', say: 'One of them is snoring.' },
  { id: 'log-pile', name: 'A proper log pile', at: 'kiln', step: 1, cost: 900, text: 'What you fire comes out already improved.', say: 'Stacked by size. Brass checked. Twice.' },
  { id: 'chimney', name: 'A second chimney', at: 'kiln', step: 2, cost: 1400, need: { acorn: 3, pepper: 2 }, text: 'What you fire comes out improved twice.', say: 'The first one was getting lonely.' }];
// The green, along the front of the village: seven places, and things to stand on them. Bought ones have a price; the rest are earned, and by says how.
const GREEN = [{ id: 'a', x: .028, y: .975 }, { id: 'b', x: .205, y: .975 }, { id: 'c', x: .3, y: .972 }, { id: 'd', x: .385, y: .972 }, { id: 'e', x: .575, y: .968 }, { id: 'f', x: .665, y: .972 }, { id: 'g', x: .957, y: .815 }];
const ORNAMENTS = [
  { id: 'toadstools', name: 'Toadstool seats', cost: 200, line: 'Reserved for small bottoms.' },
  { id: 'flower-cart', name: 'A flower cart', cost: 200, line: 'Help yourself. The bees have.' },
  { id: 'sundial', name: 'A sundial', cost: 200, line: 'It says “about lunch”. It always does.' },
  { id: 'swing', name: 'A swing', cost: 350, line: 'Sorrel says it’s for the children. Sorrel’s next.' },
  { id: 'beehive', name: 'A beehive', cost: 350, line: 'They’re very nice if you knock.' },
  { id: 'chess', name: 'Chess on a stump', cost: 350, line: 'Moss has been thinking since Tuesday.' },
  { id: 'well', name: 'A wishing well', cost: 500, line: 'Somebody down there is granting them.' },
  { id: 'windmill', name: 'A small windmill', cost: 500, line: 'It grinds one bun at a time.' },
  { id: 'fountain', name: 'A fountain', cost: 800, line: 'No swimming. Moss can’t read.' },
  { id: 'pumpkin', name: 'An absurd pumpkin', by: { errands: 5 }, how: 'Finish jobs from the board', line: 'If the miller asks, it’s a house.' },
  { id: 'chime-tree', name: 'A spoon tree', by: { dishes: 6 }, how: 'Cook different suppers', line: 'So that’s where the spoons went.' },
  { id: 'stone-stag', name: 'A small stone stag', by: { met: 3 }, how: 'Bring creatures home', line: 'He’s seen it. He says the nose is wrong.' },
  { id: 'moon-lamp', name: 'A moon on a stick', by: { deep: 9 }, how: 'Go deeper in the Deep Wood', line: 'For when the real one’s busy.' },
  { id: 'fox-statue', name: 'Sorrel, in stone', by: { wanted: 3 }, how: 'Catch faces from the Wanted board', line: 'Sorrel walks the long way round to avoid it.' },
  { id: 'bun-statue', name: 'The unknown bun', by: { wanted: 6 }, how: 'Catch faces from the Wanted board', line: 'Eaten in the line of duty.' },
  { id: 'trophy-post', name: 'A post full of posters', by: { wanted: 9 }, how: 'Catch faces from the Wanted board', line: 'All caught. One’s asked for a copy.' },
  { id: 'merry-go-round', name: 'A small merry-go-round', by: { road: 12 }, how: 'Meet surprises on the road', line: 'Only five would fit. One insists it’s a statue.' },
  { id: 'spark-jar', name: 'A jar of New Year', by: { newYear: 1 }, how: 'Set off a New Year firework', line: 'It’s still sparking. Nobody’s told it to stop.' },
  { id: 'supper-table', name: 'A table laid for supper', by: { dishes: 14 }, how: 'Fill the cookbook', line: 'There’s always room. Somebody just has to budge up.' }];
// New coats for the houses on the hill. A tap in arranging gives the next one; the first is how they came.
const COATS = [null, ['#FFF3D7', '#C9583F'], ['#CFE0F2', '#33506B'], ['#E3C6E0', '#7A3F6B'], ['#CFE0B0', '#3F7A4A'], ['#FFE1A3', '#B8582F'], ['#F7C6B6', '#8A2F4A'], ['#D8F0EA', '#2F6E72']];
const FURNISH = [
  { id: 'lanterns', name: 'String of lanterns', cost: 40 }, { id: 'flowers', name: 'Window boxes', cost: 40 }, { id: 'bunting', name: 'Bunting', cost: 40 }, { id: 'bench', name: 'A bench for two', cost: 40 }, { id: 'vane', name: 'Weather kettle', cost: 40 }, { id: 'cat', name: 'A cat, probably', cost: 40 }];
const PAINT = [
  { id: 'mossy', name: 'Moss green', cost: 120, wall: '#8FBF86', roof: '#2F5B45' }, { id: 'berry', name: 'Bramble berry', cost: 120, wall: '#E7A9B4', roof: '#6E2C4F' }, { id: 'lantern', name: 'Lantern gold', cost: 120, wall: '#FFD98A', roof: '#8A4B22' }];
// Firsts of any kind warm the Hearthstone. Nothing here can be bought or repeated.
const WARMTH = [
  { at: 3, id: 'bed2', short: '2nd garden bed', where: 'garden', name: 'A second garden bed', say: 'The stone hummed, and the ground softened.' },
  { at: 7, id: 'cast', short: '3rd cast', where: 'pool', name: 'A third cast at the pool', say: 'The water has warmed. The fish are chattier.' },
  { at: 12, id: 'bed3', short: 'new garden bed', where: 'garden', name: 'A third garden bed', say: 'Moss wept. Then named it.' },
  { at: 18, id: 'fireflies', short: 'Fireflies', name: 'Fireflies over the square', say: 'They followed the warmth home.' },
  { at: 25, id: 'gold', short: 'A golden kettle', name: 'A golden kettle for the sign', say: 'Kit says it was like that already.' },
  { at: 34, id: 'aurora', short: 'Northern lights', name: 'Lights over Kindlewick', say: 'The old keeper used to call this the good weather.' },
  { at: 48, id: 'stars', short: 'Falling stars', name: 'Falling stars', say: 'Everyone wishes for supper. Every time.' },
  { at: 64, id: 'rainbow', short: 'A rainbow', name: 'A rainbow that stays', say: 'It comes down behind the inn. We’ve checked.' }];
// Creatures that can be won over: notice it, bring what it needs, then meet it.
const CREATURES = [
  { id: 'stag', unit: 'stag', gives: '8% more health for everyone', name: 'Old Brambleback', when: { n: 1 }, spot: 'He sleeps facing the road.', need: { mint: 2 }, want: 'A bed of mint', met: 'He knows where to wait for you.' },
  { id: 'mite', unit: 'mite', gives: 'Loot comes to you from further off', name: 'Flour mite', when: { n: 4 }, spot: 'White footprints round the pantry.', need: { carrot: 1, honey: 1 }, want: 'Crumbs it is allowed to eat', met: 'It charges at guests, but politely.' },
  { id: 'beetle', unit: 'beetle', gives: 'Everyone takes softer knocks', name: 'Umbrella beetle', when: { ch: 1 }, spot: 'It stands outside in dry weather, waiting.', need: { mushroom: 2 }, want: 'Something to shelter under', met: 'It shares the umbrella now.' },
  { id: 'finch', unit: 'finch', gives: 'Fire hits harder', name: 'Soot finch', when: { ch: 2 }, spot: 'A black smudge on every clean sheet.', need: { acorn: 2 }, want: 'A chimney of its own', met: 'It sweeps up. Badly.' }];
// Torn pages: a sketch, a name and an object, in any order.
const LEGENDS = [
  { id: 'stag', torn: 'A page about a stag', name: 'The Stag Who Waited', bits: [['A sketch of antlers', { n: 2 }], ['The name Brambleback', { trophy: 'stag' }], ['A brass chime', { fish: 'boot' }]], tale: 'A village walked away one winter night. The stag was asleep. He has guarded the empty field ever since, in case they come back for him.' },
  { id: 'keeper', torn: 'A page about a keeper', name: 'The Last Keeper', bits: [['A sketch of the inn', { n: 1 }], ['A name in the guest book', { memories: 3 }], ['A kettle lid', { dishes: 4 }]], tale: 'Each night the keeper read the guest book aloud, so the Root would not forget. The last entry is in Sorrel’s handwriting.' },
  { id: 'pact', torn: 'A page about some houses', name: 'The Walking Houses', bits: [['A sketch of roots', { ch: 1 }], ['The name Alder', { ch: 2 }], ['A signed ribbon', { errands: 5 }]], tale: 'Every spring the houses walked, carrying their neighbours’ names to the next town. One hard winter, somebody made them stop.' },
  { id: 'foundry', torn: 'A page about a bear', name: 'The Bear on the Wall', bits: [['A shift board, washed blank', { ch: 2 }], ['The name Brass', { hero: 'brass' }], ['A tiny chair', { met: 2 }]], tale: 'In the drowned foundry there is a carving of a bear. It was made long before he was born. He says the ears are wrong.' }];
const TRADES = [
  { id: 'wardrobe', give: { carrot: 3 }, name: 'A wardrobe', get: { seed: 'moonbean' }, text: 'There are moonbeans in the pockets.' }, { id: 'jam', give: { mint: 2, mushroom: 2 }, name: 'Three jars of honey', get: { bag: { honey: 3 } }, text: 'Labelled “not jam”.' }, { id: 'nets', give: { trout: 2 }, name: 'A bag of acorns', get: { bag: { acorn: 3 } }, text: 'Two of them are buttons. Fine, one.' }];
const ROUTES = [
  { id: 'orchard', name: 'The orchard road', options: [{ bag: { pepper: 2 }, name: 'Two ember peppers' }, { bag: { honey: 3 }, name: 'Three honeys' }] }, { id: 'coast', name: 'The river road', options: [{ bag: { eel: 2 }, name: 'Two eels' }, { bag: { trout: 2, minnow: 1 }, name: 'A mixed net' }] }];
// Every choice on the road leaves something standing in the village. x, y are where it stands, line is what a tap says.
// Somebody who comes to the door with something to do, once each. Tapping the button opens that outing on the board.
const CALLS = [{ quest: 'sorrels-errand', name: 'Alder’s at the door', line: 'There’s something under that coat, and it’s glowing.', go: 'See what it is' }];
const MARKS = [
  { flag: 'quest-sorrels-errand', is: true, id: 'porch-light', name: 'Sorrel’s lantern', line: 'It’s home. Nobody’s allowed to blow it out.', x: .552, y: .637 },
  { flag: 'pouch', is: 'garden', id: 'bed', name: 'A bed for Nettlecombe', line: 'The label is in Moss’s best handwriting.', x: 0.025, y: 0.7 },
  { flag: 'pouch', is: 'merchant', id: 'lantern', name: 'The caravan’s lantern', line: 'They left theirs, so we’d know they’re coming back.', x: 0.965, y: 0.5 },
  { flag: 'ferry', is: 'share', id: 'stall', name: 'A travelling stall', line: 'It was next to the inn yesterday.', x: 0.95, y: 0.68 },
  { flag: 'ferry', is: 'harvest', id: 'sacks', name: 'The seed exchange', line: 'Take one, leave one. Kit has been spoken to.', x: 0.95, y: 0.68 },
  { flag: 'kiln', is: 'workshop', id: 'pots', name: 'Pots on the kiln hall step', line: 'The wobbly one is Brass’s favourite.', x: 0.61, y: 0.43 },
  { flag: 'kiln', is: 'shelter', id: 'blankets', name: 'Blankets at the kiln hall', line: 'Somebody small is asleep under the third one.', x: 0.61, y: 0.43 },
  { flag: 'marsh', is: 'ferry', id: 'boat', name: 'Doreen, by the water', line: 'Doreen is a marsh. She has a boat now.', x: 0.96, y: 0.95 },
  { flag: 'marsh', is: 'inn', id: 'reeds', name: 'Doreen, behind the inn', line: 'Doreen is a marsh. She hums at night.', x: 0.183, y: 0.56 },
  { flag: 'guild', is: 'with', id: 'banner', name: 'The guild’s banner', line: 'They argued about the colour for a week.', x: 0.015, y: 0.56 },
  { flag: 'guild', is: 'without', id: 'chair', name: 'One tiny chair', line: 'It’s outside the workshop, facing the sun.', x: 0.02, y: 0.6 },
  { flag: 'oven', is: 'sorry', id: 'card', name: 'A card on the bakery', line: '“Sorry about the oven. Love, Purl.”', x: 0.335, y: 0.93 },
  { flag: 'oven', is: 'fridays', id: 'ices', name: 'A sign for Fridays', line: '“Fridays: ices. Ask for the rabbit.”', x: 0.335, y: 0.93 },
  { flag: 'home', is: 'travel', id: 'cart', name: 'Packed, and ready to walk', line: 'Stopped for the night. The houses are stretching. Mind your toes.', x: 0.75, y: 0.95 },
  { flag: 'home', is: 'anchor', id: 'knot', name: 'A knot in the road', line: 'Every house tied its own. Nobody was asked twice.', x: 0.75, y: 0.95 },
  { flag: 'home', is: 'seasons', id: 'post', name: 'A signpost with two arms', line: 'Both arms say home.', x: 0.75, y: 0.95 },
  { flag: 'rounds', is: 'turns', id: 'rota', name: 'A rota on the inn door', line: 'Doors: Sorrel, Kit, Moss, Purl, Brass, Nim. Somebody has added “the cat”.', x: 0.435, y: 0.622 },
  { flag: 'rounds', is: 'together', id: 'flask', name: 'A flask by the door', line: 'Still warm. It’s for company, not for thirst.', x: 0.435, y: 0.622 },
  { flag: 'jar', is: 'shelf', id: 'jar', name: 'A small pond on the bar', line: 'The lid’s off. Please don’t drink the pond.', x: 0.52, y: 0.622 },
  { flag: 'chair', is: 'done', id: 'gran', name: 'Gran’s chair', line: 'Four legs, and room to grow. The cat got there first.', x: 0.352, y: 0.6 },
  { flag: 'chair', is: 'book', id: 'gran-book', name: 'Gran’s chair, nearly', line: 'Three legs and a very dull book. Brass is still working on it.', x: 0.352, y: 0.6 },
  { flag: 'auction', is: 'story', id: 'guest-story', name: 'Somebody small', line: 'Asleep in the kettle cupboard. They’ve asked for the pudding story twice.', x: 0.735, y: 0.625 },
  { flag: 'auction', is: 'coat', id: 'guest-coat', name: 'Somebody small', line: 'Asleep in the kettle cupboard, under Kit’s only coat.', x: 0.735, y: 0.625 }];
// Letters home, from people met on the road, saying what became of them. One every few homecomings, in this order, once each.
// needs: flags that must be set, so nobody hears from a stranger. beat: the area and mark of a champion who must have been beaten. by: the choice the words follow. gift: something small for the inn wall, only for looks.
// Each has to stay true whenever it is read, whatever happens later and whichever ending is chosen.
const LETTERS = [
  { id: 'tuft', from: 'Mr Tuft', face: 'passenger', needs: { tuft: true, 'quest-seed-path': true }, text: 'I’d have come round to say this, but I’m in a hedge. It’s a different one. Thank you for last time. I’ll be in touch about this time.' },
  { id: 'towels', from: 'the bathhouse regulars', needs: { mill: 'divert', 'quest-ferry-queue': true }, text: 'We came in a cart, in towels, and went home the same way. We’ve been back twice since. One of us left a sock with you. Please don’t send it on. It’s happier there.' },
  { id: 'drill', from: 'the Rescue School', needs: { mill: 'evacuate', 'quest-ferry-queue': true }, text: 'We have now evacuated a mill, a henhouse and ourselves. Everybody is well. The cat has asked not to be carried next time.' },
  { id: 'prefect', from: 'the Head Prefect', face: 'spirit', needs: { 'quest-nettlecombe': true }, beat: ['nettlecombe', 'U'], text: 'It’s been a quarter to nine every morning since you came. Somebody’s always late. I say good morning now. I still check behind the hedge. There’s nothing there. I’ve signed for it.', gift: { id: 'star', name: 'A gold star', line: 'From Nettlecombe school, for turning up. It’s the highest mark they give.' } },
  { id: 'merchant', from: 'the lost merchant', face: 'lost-merchant', needs: { 'quest-nettlecombe': true }, by: 'pouch', text: { garden: 'I set off to tell you this myself, but I went the long way. I’ve found my caravan. It was right behind me. Be kind to that mint. It was the last in the world.', merchant: 'Your light found my caravan. It was right behind me. I set off to tell you so myself, but I went the long way. It was a very nice long way.' } },
  { id: 'ferry', from: 'the ferrywoman', face: 'ferrywoman', needs: { 'quest-ferry-queue': true }, by: 'ferry', text: { share: 'The cottages got across, pet. They wiped their doorsteps first, as asked. One had a ticket for its shed. Some of the barley had to wait. It didn’t complain.', harvest: 'The barley got across, pet, and it’s dry. The houses went round on foot. They send me postcards. The last one only said “Mud”.' }, gift: { id: 'ticket', name: 'A ferry ticket', line: 'Good for one crossing. She’s written “or two” on the back.' } },
  { id: 'manager', from: 'the Under-Manager', needs: { 'quest-eel-locks': true }, beat: ['eel-locks', 'X'], text: 'I am not hiding. I am writing from further away. I have counted the towels, and I can see nothing wrong with the river from here. I can’t see the river from here.' },
  { id: 'doreen', from: 'Doreen', needs: { 'quest-marsh-garden': true }, by: 'marsh', plain: true, text: { ferry: 'It’s mostly a puddle, with a stamp on. There’s a reed folded up inside. It smells of the ferry on a nice afternoon.', inn: 'It came under the back door, from behind the inn. It’s mostly a puddle, with a stamp on. There’s a reed folded up inside.' }, gift: { id: 'reed', name: 'A folded reed', line: 'It’s from Doreen. It’s never quite dried out.' } },
  { id: 'plum', from: 'Mr Plum', face: 'passenger', needs: { 'quest-long-picnic': true }, by: 'picnic', text: { three: 'We all went on two! I still can’t believe it. I’ve been to a party since, and I left that as well. Do come to mine. Stay as long as you like. I shan’t mind if you go.', rain: 'What a shame about the rain! I’ve never been so happy to get wet. I’ve been to a party since, and I left that in the dry. Do come to mine. You can go whenever you like.' }, gift: { id: 'swan', name: 'A napkin swan', line: 'It’s been a swan for nine years. It’s stopped expecting pudding.' } },
  { id: 'leaves', from: 'the kiln apprentice', face: 'apprentice', needs: { 'quest-orchard-agreement': true }, text: 'Left has a new leaf. Right went quiet for a day, and now Right’s got one too. You did say you’d come by each autumn and be impressed. I’ve got it in writing.', gift: { id: 'leaves', name: 'One leaf each', line: 'From Left, and from Right. They’re exactly the same size. They had to be.' } },
  { id: 'kiln-bench', from: 'the kiln apprentice', face: 'apprentice', needs: { kiln: 'workshop', 'quest-glass-kiln': true }, text: 'Nobody’s asked anybody for a badge. People come in with a broken chair and go home with a chair. I’m allowed the big hammer now. I have to say “mind your heads” first.' },
  { id: 'kiln-bed', from: 'the astronomer', face: 'astronomer', needs: { kiln: 'shelter', 'quest-glass-kiln': true }, text: 'Thank you for the bed by the skylight. I’ve named every star you can see from it. One of them is called Gutter, after my house. It’s the one that drips.' },
  { id: 'stitch', from: 'the cottage you told to breathe', needs: { puffed: true, 'quest-glass-moor': true }, text: 'In through the letterbox, out through the chimney. It works. I ran past your village twice, to tell you. I’d have stopped, but nobody’s told me how.', gift: { id: 'band', name: 'A very big sweatband', line: 'It goes round a chimney. Kit wore it as a belt for a day.' } },
  { id: 'deckchair', from: 'somebody with a deckchair', face: 'passenger', needs: { bottles: true, 'quest-glass-moor': true }, text: 'I’m quite warm now, thank you. That engine left me forty-one hot-water bottles, and I’ve filled them all. It did look so pleased.' },
  { id: 'guild', from: 'the old guild', needs: { 'quest-old-guild': true }, by: 'guild', text: { with: 'Dear Brass. The bricks are holding. We’ve had a proper look at your gran’s mark, now it’s indoors. It’s very good. She still owes us her subs.', without: 'Dear Brass. We hear you did it without us, one brick at a time. We’ve held a meeting about it. We then held another. They’re very good bricks.' } },
  { id: 'bell', from: 'the cottage you woke up', needs: { rung: true, 'quest-high-street': true }, text: 'You rang our bell, and it gave us an idea. We’ve got a shop now. We only sell doorbells. Here’s one on the house. It was on the house. We’ve taken it off for you.', gift: { id: 'doorbell', name: 'A doorbell', line: 'It goes “ting”. Then everybody looks at the door.' } },
  { id: 'small', from: 'somebody small', face: 'spirit', needs: { 'quest-night-auction': true }, by: 'auction', text: { story: 'I pushed this out from under the cupboard door. Please can I have the pudding one again? I know how it ends. I like it when I know how it ends.', coat: 'I pushed this out from under the cupboard door. Is Kit cold? I’ve put one sleeve outside, in case. It can be Kit’s sleeve.' }, gift: { id: 'drawing', name: 'A drawing', line: 'Six people and a kettle. The kettle’s the big one.' } },
  { id: 'marrow', from: 'the house with the thin wall', needs: { 'quest-second-post': true }, text: 'We’ve talked about the marrow, through the wall. It took us a hundred years and about ten minutes. It was a very good marrow. We both said so.' },
  { id: 'alder', from: 'Alder', face: 'alder', needs: { 'quest-somebodys-home': true }, by: 'hartsease', text: { latch: 'Dear Sorrel. I left it on the latch, like you said. Somebody did walk straight in, very late, and sat down by the fire. It was only me. The kettle was on, though.', lamp: 'Dear Sorrel. You did Tuesday, so I sat down, like you said. I got up twice to look at the lamp. It was doing very well without me.' }, gift: { id: 'matches', name: 'A box of matches', line: 'There’s one left in it. Alder has written “in case” on the lid.' } },
  { id: 'constance', from: 'Constance', face: 'constance', needs: { 'quest-chose-to-stay': true }, by: 'gate', text: { table: 'It’s a better table than it was a gate. Twelve of us sat down to supper at it. I’ve put Tansy down as late. I’m keeping it warm.', lamp: 'Somebody knocked, after dark. I said “Who’s there?”, like you told me. It was only next door, wanting a spoon. We’ve had soup. I’ve put Tansy down as late.' } },
  { id: 'tansy', from: 'Tansy', face: 'tansy', needs: { 'quest-chose-to-stay': true }, text: 'There’s always ANOTHER HILL. Nobody told me. It’s the best news I’ve ever had. I’m going to look behind the next one. Please tell them I’ll be late.', gift: { id: 'conker', name: 'A conker', line: 'It’s been packed since Tansy was six. It’s glad of the air.' } }];
// One blank line on the inn sign fills in for each finished chapter.
// Tabs that arrive after chapter one, one a homecoming at each place, and the line each opens with the first time. The Deep Wood's page already says what it is.
const TABS = { board: ['deep', 'wanted', 'fair'], inn: ['guide', 'paint', 'wall'] };
const TAB_SAYS = { jobs: 'Small favours. Bring what they ask for and they pay in buttons.', deep: '', wanted: 'Troublemakers on roads you know. Catch one for something rare.', fair: 'Silly games, any day you like. There’s nothing to lose.', guide: 'Everybody you’ve met on the road, and how to calm them.', paint: 'Do up the inn, and stand things outside it.', wall: 'Keepsakes, trophies and memories, all on one wall.' };
const NAMES = ['Nettlecombe', 'Sallowmere', 'Cobbleash', 'Hartsease'];
const TROPHY = { stag: 'Old Brambleback', starter: 'The Sourdough Starter', bell: 'The Bell Barge', engine: 'The Orchard Engine', root: 'The Wilder-Root' };
const LINES = {
  sorrel: ['I’m not napping. I’m guarding the bench.', 'Sandwich? It was meant for a mite.'],
  kit: ['I’m returning this spoon. It’s better now.', 'Everything on this shelf is borrowed. Emotionally.', 'Doors like me. Locks don’t.'],
  moss: ['This puddle is Harriet. Be kind.', 'The carrots asked after you.', 'I had a dream the pond was a lake. It’s still blushing.'],
  purl: ['I am an arcanist. Magicians have rabbits.', 'Atch— no. No, it’s fine. Stand back.', 'The baker waved at me. I hid in a cupboard.'],
  brass: ['Mind the chair. The other chair. The tiny one.', 'If it squeaks, it’s speaking to you.', 'I carved you. It’s mostly ears.'],
  nim: ['Item one: you’re late. Item two: welcome.', 'I’ve minuted that sigh.', 'Any other business? There’s always other business.'],
  owl: ['My wing’s mended. My schedule isn’t.', 'Who? No, genuinely, who?'], baker: ['Fifty-eight buns. We don’t discuss the two.', 'She’s a good bakery. Just restless.'], miller: ['The wheel turns. I supervise.', 'I can hear you thinking about pumpkins.'], worker: ['We left in an orderly line. Twice.', 'The cat was last out. By choice.'] , stag: ['He breathes out. The windows mist.'] };
for (const id in C.moreTaps || {}) LINES[id].push(...C.moreTaps[id]);
// New Year's Eve: one line each, said the first time somebody is tapped. Any of them may be read in any year and after any ending.
const NEWYEAR = {
  light: 'Fireworks',
  hello: { eve: 'It’s New Year’s Eve! I found some fireworks. They’re the quiet sort.', day: 'Happy new year! There are fireworks left. They’re the quiet sort.', again: 'New Year again? Good. I saved some seeds.' },
  keep: 'One spark stayed behind. It’s yours to keep.',
  say: {
    sorrel: 'I’ve made a resolution. More naps, better guarded.', kit: 'I’m giving everything back this year. I’ve started a list. It’s long.', moss: 'I’ve told Harriet it’s a whole new year. She’s gone all ripply.', purl: 'They don’t bang. I checked. I checked four times.', brass: 'I made the scarves myself. Yours has a hinge.', nim: 'Item one: last year. Approved. Item two: this one.',
    baker: 'One bun each, for luck. Two, if you’re honest about last year.', miller: 'The wheel goes round. The year goes round. I’ve been saying.', worker: 'We’re seeing the old year out. In an orderly line.', owl: 'Midnight? That’s the middle of my morning.', knight: 'I challenged the old year. It left quietly.',
    stag: 'He’s staying up for it. His eyes are shut, but he’s staying up.', starter: 'It’s risen a little. For the occasion.', bell: 'It would like to ring at midnight. Just the once.', engine: 'Tick. Tick. For once, everybody’s counting along.', root: 'It’s turned over a new leaf. It wants you to look.',
    mite: 'It’s stayed up late. It thinks nobody’s noticed.', beetle: 'It’s put its umbrella up, in case of sparks.', finch: 'It likes the sparks. It’s named four of them.'
  }
};
// Camp conversations. "need" is how many outings the two have shared.
const talk = (pair, id, need, lines, kind, rival) => {
  if (C.scene) C.scene({ id: 'camp-' + id, place: 'camp', lines, ...(kind ? { choice: { ask: ['How do they settle it?', 'What happens next?', 'How does it end?', 'And then?'][[...id].reduce((n, c) => n + c.charCodeAt(0), 0) % 4], options: [
    { label: kind[0], sub: 'Side by side, both are harder to hurt.', set: { ['bond-' + pair]: 'kind' }, lines: [kind[1]] }, { label: rival[0], sub: 'Side by side, both hit faster.', set: { ['bond-' + pair]: 'rival' }, lines: [rival[1]] }] } } : {}) });
  return { id: 'camp-' + id, pair, need };
};
const TALKS = [
  talk('kit+sorrel', 'spoon', 2, [['sorrel', 'You reached for the lantern before the shield.', 'calm'], ['kit', 'The lantern doesn’t shout at me.', 'happy']], ['“I’ll shout less.”', ['sorrel', 'I’ll shout quietly. It’s a start.', 'calm']], ['“Then keep up.”', ['kit', 'Last one to the treeline does the washing-up.', 'happy']]),
  talk('moss+sorrel', 'pond', 2, [['sorrel', 'I had the situation under control.', 'cross'], ['moss', 'You were face down in a pond I had to invent.', 'calm']], ['“Good pond, though.”', ['moss', 'She’s called Beatrice. She likes you.', 'happy']], ['“I was resting.”', ['moss', 'Then I’ll invent a deeper one.', 'happy']]),
  talk('kit+moss', 'seeds', 2, [['moss', 'One of my seed packets is missing.', 'worried'], ['kit', 'Is it? This one was just lying in your bag.', 'surprised']], ['Kit gives it back', ['kit', 'I drew a carrot on it. So you’d know.', 'proud']], ['Kit plants it first', ['moss', 'It’s upside down. Best of three?', 'happy']]),
  talk('kit+purl', 'magician', 2, [['kit', 'Do the thing with the hat.', 'happy'], ['purl', 'I’m an arcanist. There is no hat.', 'cross']], ['Kit takes off the hat', ['purl', 'Thank you. It was a nice hat.', 'calm']], ['Kit does the trick', ['purl', 'That’s my handkerchief. That’s MY handkerchief!', 'surprised']]),
  talk('moss+purl', 'frozen', 2, [['purl', 'I froze Harriet. I’m so sorry.', 'sad'], ['moss', 'She always wanted to be a window.', 'calm']], ['Wait for the thaw together', ['purl', 'I’ll bring a blanket. For both of you.', 'happy']], ['Skating contest', ['moss', 'Frogs don’t skate. Watch me not skate.', 'proud']]),
  talk('purl+sorrel', 'oven', 2, [['purl', 'The baker looked at me today.', 'worried'], ['sorrel', 'She looks at everyone. It’s how eyes work.', 'calm']], ['Sorrel walks Purl there', ['sorrel', 'I’ll go in first. You carry the buns.', 'happy']], ['Race you to the bakery', ['purl', 'I only run when I’m frightened. So, constantly.', 'happy']]),
  talk('brass+sorrel', 'dent', 1, [['brass', 'Your shield has a dent shaped like a road.', 'calm'], ['sorrel', 'It’s an old dent. Leave that one.', 'sad']], ['Brass leaves it', ['brass', 'I’ll polish round it.', 'calm']], ['Brass adds another', ['sorrel', 'Now it looks like a crossroads. Cheeky.', 'happy']]),
  talk('brass+kit', 'chair', 1, [['kit', 'I found a very small chair.', 'happy'], ['brass', 'That was inside a locked box, inside my hat.', 'surprised']], ['Kit returns it, mended', ['brass', 'It never had a cushion before.', 'happy']], ['Kit hides it again', ['brass', 'It’s in the kettle. It’s always the kettle.', 'proud']]),
  talk('brass+moss', 'rust', 1, [['moss', 'You oiled my watering can.', 'surprised'], ['brass', 'It was crying.', 'calm']], ['Moss waters his hat', ['brass', 'There’s a daisy in it. I’m keeping that.', 'happy']], ['Who can pour straightest?', ['moss', 'I’m a frog. I’ve trained for this.', 'proud']]),
  talk('brass+purl', 'glass', 1, [['purl', 'You broke my ice wall.', 'cross'], ['brass', 'It broke very nicely.', 'calm']], ['Build one together', ['purl', 'Taller. No, thinner. No, perfect.', 'happy']], ['Break another', ['brass', 'Shouting “ice” first would help.', 'happy']]),
  talk('kit+nim', 'lunch', 1, [['kit', 'I only keep things people have forgotten.', 'calm'], ['nim', 'Then why is my lunch in your pocket?', 'cross']], ['They share it', ['nim', 'Minuted: the raccoon halves fairly.', 'happy']], ['Kit runs', ['nim', 'I can fly, Kit. This is not a contest.', 'proud']]),
  talk('brass+nim', 'quiet', 1, [['nim', 'You mended the bell without ringing it.', 'surprised'], ['brass', 'It was late. People were asleep.', 'calm']], ['Sit quietly', ['nim', 'No minutes tonight.', 'happy']], ['Ring it once', ['brass', 'Sorry, everyone. Worth it.', 'happy']]),
  talk('nim+sorrel', 'book', 1, [['nim', 'Here’s another entry in your handwriting.', 'calm'], ['sorrel', 'Lots of foxes have handwriting.', 'worried']], ['Nim closes the book', ['nim', 'When you’re ready, then.', 'calm']], ['Nim reads on', ['sorrel', 'Fine. But I’m correcting the spelling.', 'cross']]),
  talk('moss+nim', 'names', 1, [['nim', 'How many puddles, for the record?', 'calm'], ['moss', 'Forty-one. Forty, on hot days.', 'happy']], ['Write them all down', ['nim', 'Harriet. Beatrice. Gerald, deceased.', 'calm']], ['Nim names one', ['moss', '“Puddle Forty-Two”? We’ll work on it.', 'happy']]),
  talk('nim+purl', 'books', 1, [['nim', 'Every book about the Moor is upside down.', 'cross'], ['purl', 'It’s better if they can’t look out.', 'worried']], ['Leave them', ['nim', 'Then I’ll shelve them facing you. Safely.', 'calm']], ['Turn one over', ['purl', 'I’ll be under the table, monitoring.', 'worried']])];
// What a supper does, in words.
const BOOST = { hp: 'is tougher', power: 'hits harder', haste: 'hits faster', speed: 'runs faster', crit: 'lands more big hits', water: 'makes bigger splashes', spark: 'makes bigger sparks', frost: 'makes colder ice', fire: 'makes hotter fire', magnet: 'finds loot from further off' };
// What neighbours say to each other out loud. on: what it is about (quest:, tale:, calm:, home:, deep, set, meal, or nothing at all). The first speaker also says theirs when tapped.
const CHATS = [
  ['quest:seed-path', 'kit', 'I saved the fire. It’s in a spoon.', 'sorrel', 'That’s my shield, Kit.'], ['quest:seed-path', 'sorrel', 'One warm window. It’s a start.', 'kit', 'Can we get two?'],
  ['quest:flour-road', 'kit', 'I’ve never chased a bakery before.', 'sorrel', 'You said that like you’ve chased other things.'], ['quest:flour-road', 'moss', 'There’s flour in my ears.', 'kit', 'You haven’t got ears.'],
  ['quest:millrace', 'miller', 'She stopped at the very edge.', 'baker', 'She only wanted to look.'], ['quest:millrace&mill=divert', 'baker', 'She’s home. Slightly damp.', 'moss', 'Good. Damp is good.'], ['quest:millrace&mill=divert', 'moss', 'The river was very polite about it.', 'sorrel', 'It ate my sandwich.'],
  ['quest:nettlecombe', 'purl', 'He bowed. At me!', 'moss', 'I think he was eating a thistle.'],
  ['quest:cold-oven&oven=sorry', 'purl', 'I said sorry to an oven.', 'baker', 'She says thank you.'], ['quest:counting', 'kit', 'I found what I’d left behind.', 'sorrel', 'So did we.'], ['quest:mite-rodeo', 'baker', 'Who left the store open?', 'kit', 'Nobody saw anything. I checked.'],
  ['quest:ferry-queue', 'moss', 'That cottage had waited since Tuesday.', 'sorrel', 'It never pushed in once.'], ['quest:eel-locks', 'purl', 'I didn’t touch the river. Much.', 'moss', 'It’s still fizzing.'], ['quest:bell-barge', 'brass', 'It only wanted answering.', 'purl', 'I answered it. With my whole head.'],
  ['quest:missing-conductor', 'kit', 'Everything I borrow comes back better.', 'purl', 'It came back glowing.'], ['quest:marsh-garden&marsh=inn', 'moss', 'Doreen’s settling in.', 'brass', 'She’s in my toolbox.'], ['quest:reedwater-agreement', 'moss', 'They signed it. It’s nearly dry.', 'sorrel', 'That’s as dry as it gets, up there.'],
  ['quest:ash-nursery', 'moss', 'Left and Right are doing well.', 'brass', 'Which one’s which?'], ['quest:glass-kiln', 'brass', 'You can’t reason with a street.', 'kit', 'You can trip it, though.'], ['quest:glass-moor', 'brass', 'It only wanted to keep somebody warm.', 'moss', 'It can have a go at my feet.'],
  ['quest:skylight', 'purl', 'My window’s still there.', 'brass', 'Yes. I walked into it.'], ['quest:old-guild', 'brass', 'Gran never paid her subs.', 'nim', 'I’ve seen the file. It’s magnificent.'], ['quest:orchard-agreement', 'nim', 'It’s in writing now.', 'moss', 'I drew a leaf on it.'],
  ['quest:root-archive', 'nim', 'Everything down there was filed. Wrongly.', 'kit', 'You looked so happy.'], ['quest:high-street', 'sorrel', 'All those signs had nothing on them.', 'purl', 'We could think of some names.'], ['quest:hundred-year-table', 'sorrel', 'We left one chair empty.', 'kit', 'I got it a spoon.'], ['quest:quiet-street', 'nim', 'Two lamps out. Two lamps lit.', 'sorrel', 'You ticked it twice.'],
  ['tale:rescue', '{who}', 'Thanks for back there.', '{by}', 'You’d have done the same. Slower.'], ['tale:flung', '{by}', 'I didn’t see you standing there.', '{who}', 'I’ve still got a foe-shaped bruise.'], ['tale:yank', '{who}', 'You pulled one right into me.', '{by}', 'You’re welcome to it back.'],
  ['tale:combo', '{by}', 'We’re getting good at that.', '{who}', 'Shall we name it?'], ['tale:duo', '{by}', 'Did you see us?', '{who}', 'I was us.'], ['tale:narrow', '{by}', 'I was fine the whole time.', '{any}', 'You were the only one standing.'], ['tale:secret', '{by}', 'I found a place nobody knows about.', '{any}', 'You’ve told everyone.'], ['tale:last', '{by}', 'I had it all under control.', '{any}', 'Your hat was on fire.'],
  ['calm:stag', 'moss', 'He’s asleep on the mint again.', 'sorrel', 'You go and tell him, then.'], ['calm:starter', 'baker', 'I sing to the Starter at night.', 'kit', 'It sings back. We’ve all heard.'], ['calm:bell', 'purl', 'The bell hums when it’s happy.', 'moss', 'I thought that was you.'], ['calm:engine', 'brass', 'It’s warmed everybody’s socks.', 'kit', 'I wasn’t wearing mine.'], ['calm:root', 'moss', 'The Root’s been told a joke.', 'nim', 'It’ll laugh in the spring.'],
  ['deep', 'kit', 'It goes further down than that.', 'sorrel', 'It can stay there until after lunch.'], ['deep', 'nim', 'I’m drawing a map of the Deep Wood.', 'kit', 'It’s different every time.'], ['deep', 'moss', 'The trees down there don’t know me.', 'brass', 'Give them a week.'],
  ['set', 'kit', 'Hat, coat and charm. All matching.', 'purl', 'You look like a very small army.'], ['set', 'sorrel', 'It does something when I wear all three.', 'moss', 'Do it over there, please.'], ['home:market', 'kit', 'A wardrobe’s come up the river.', 'nim', 'It’s asked for a receipt.'], ['home:kiln', 'brass', 'Warm bricks. Listen to them.', 'purl', 'They’re arguing about jam.'], ['home:owl', 'sorrel', 'The owl’s moved into the kettle.', 'kit', 'Has anyone told the kettle?'],
  ['flag:home=travel', 'kit', 'Are we there yet?', 'nim', 'We are always there. That’s the arrangement.'], ['flag:home=travel', 'purl', 'When do we walk on?', 'sorrel', 'When every kettle’s off the boil.'], ['flag:home=travel', 'brass', 'The inn’s got a blister.', 'moss', 'I’ve put mint on it.'],
  ['flag:home=anchor', 'kit', 'The houses are staying put.', 'sorrel', 'I still checked.'], ['flag:home=anchor', 'purl', 'It’s so still at night now.', 'brass', 'I could make something creak.'], ['flag:home=anchor', 'nim', 'Address: the same as yesterday.', 'moss', 'The roots like that one.'],
  ['flag:home=seasons', 'nim', 'Two addresses. I’ve ruled a line.', 'kit', 'Which one’s got my spoons?'], ['flag:home=seasons', 'moss', 'We go when the leaves do.', 'purl', 'Do the leaves know?'], ['flag:home=seasons', 'brass', 'I’ve packed the big hammer.', 'sorrel', 'Not till the leaves go, Brass.'],
  ['flag:rounds=turns', 'kit', 'It’s my turn to check the doors.', 'sorrel', 'Check. Not open.'], ['flag:rounds=together', 'sorrel', 'I’m off round the doors. Coming?', 'kit', 'I’ve got the flask.'], ['flag:jar=poured', 'moss', 'My pond’s in the ground at Nettlecombe.', 'purl', 'It’s a very small pond with a very big view.'], ['flag:jar=shelf', 'moss', 'My pond’s on the bar.', 'kit', 'I nearly put a straw in it.'],
  ['flag:sneeze=closer', 'purl', 'You’re all standing very close.', 'moss', 'It’s warmer here. Then it’s much colder.'], ['flag:sneeze=back', 'purl', 'You all sneezed back.', 'brass', 'I was aiming for the bucket.'],
  ['quest:long-picnic', 'kit', 'Nine years. I can’t leave a party in ten minutes.', 'sorrel', 'You leave through the window.'], ['quest:long-picnic', 'moss', 'I’ve had a sandwich from that picnic.', 'purl', 'Is that why you’re green?'],
  ['quest:night-auction', 'kit', 'We went for a kettle and came home with a person.', 'sorrel', 'And a kettle.'], ['quest:night-auction', 'purl', 'I bought a wardrobe by accident.', 'brass', 'It’s a good wardrobe.'],
  ['flag:picnic=three', 'sorrel', 'I said on three. They went on two.', 'moss', 'They’d waited nine years.'], ['flag:picnic=rain', 'purl', 'That rain came from nowhere.', 'moss', 'It came from me.'],
  ['flag:auction=story', 'purl', 'What was the story about?', 'sorrel', 'A pudding. That’s all you’re getting.'], ['flag:auction=coat', 'sorrel', 'You’ve only got one coat now.', 'kit', 'I’ve only got one of me.'],
  ['flag:chair=done', 'brass', 'Somebody’s sat in it. It held.', 'purl', 'It was always going to hold.'], ['flag:chair=book', 'nim', 'My third-best book is under a chair.', 'brass', 'It’s never been so useful.'],
  ['flag:minutes=ink', 'nim', '“And Nim.” Nine volumes to go.', 'purl', 'Make this one bigger.'], ['flag:minutes=signed', 'nim', 'Volume six says “Nimm”.', 'kit', 'That was me. It’s got more of you in it.'],
  ['', 'kit', 'Is this your spoon?', 'sorrel', 'It was this morning.'], ['', 'sorrel', 'I was guarding the bench.', 'kit', 'With your eyes shut?'], ['', 'moss', 'Mind Harriet.', 'kit', 'That’s a puddle, Moss.'], ['', 'moss', 'The carrots are nervous.', 'sorrel', 'I haven’t said anything.'], ['', 'purl', 'Atch—', 'moss', 'Everybody down!'], ['', 'purl', 'Do I look like an arcanist?', 'brass', 'You look like you need a chair.'],
  ['', 'brass', 'That door squeaks in F.', 'purl', 'It was in E yesterday.'], ['', 'brass', 'I’ve made another tiny chair.', 'kit', 'Who keeps sitting in them?'], ['', 'nim', 'You’re four minutes early.', 'sorrel', 'I’ll come back.'], ['', 'nim', 'I’ve a list of your lists.', 'brass', 'Is it on a list?'], ['', 'baker', 'Fifty-eight buns.', 'kit', 'There were sixty. I mean, were there?'], ['', 'baker', 'She’s been good all week.', 'miller', 'She’s facing the road again.'],
  ['', 'miller', 'No pumpkins today.', 'moss', 'These are round carrots.'], ['', 'kit', 'I’ve tidied the pantry.', 'baker', 'Where is it?'], ['', 'worker', 'Practice at three. Orderly line.', 'sorrel', 'I’ll be at the back. Napping.'], ['', 'sorrel', 'Quiet, isn’t it?', 'moss', 'You’ve scared it off now.'], ...(C.afterChats || []), ...(C.moreChats || []), ...(C.lastChats || []),
  // resting places in the Deep Wood, the cookbook, and the lantern
  ['nook:pond', 'moss', 'I keep thinking about that mole and his pond.', 'sorrel', 'He’ll still be sitting there. Good for him.'], ['nook:kettle', 'kit', 'There’s a dormouse asleep in a teacup down there.', 'baker', 'And you left it alone? Good.'],
  ['nook:post', 'nim', 'I posted a leaf. It came back stamped.', 'purl', 'Is that good? It sounds good.'], ['nook:knitting', 'brass', 'How long’s that scarf by now, do you think?', 'moss', 'Longer than the wood. She’ll have to go round again.'], ['nook:moon', 'purl', 'I saw the moon in a bucket. With beetles on.', 'nim', 'I’ve put it down under “Boats”.'],
  ['dish:pie', 'sorrel', 'Is there any riverbank pie left?', 'kit', 'There’s some in my coat.'], ['dish:soup', 'moss', 'It’s Gerald for supper again.', 'sorrel', 'You’ve got to stop naming the soup.'], ['dish:tea', 'purl', 'Midnight tea, and I didn’t sneeze ONCE.', 'baker', 'I know, love. I’d moved all the plates.'],
  ['dish:proper', 'nim', 'The minutes show that I had seconds.', 'brass', 'They’re your minutes.'], ['dish:stuffed', 'brass', 'That pumpkin would hold up a roof.', 'miller', 'What pumpkin?'],
  ['quest:sorrels-errand', 'baker', 'I can see to lock up at night now.', 'sorrel', 'I’ll still check it.'], ['quest:sorrels-errand', 'purl', 'I walked home in the dark and it WASN’T.', 'moss', 'That’s the lantern. It’s very good at it.'],
  // whoever hangs the ribbons from the Guardian Trials
  ['ribbons:1', 'miller', 'I’ve hung your ribbon. The wall’s not straight.', 'sorrel', 'It never has been.'], ['ribbons:3', 'miller', 'Three ribbons. I’ve worn out a hammer.', 'brass', 'That was MY hammer.'],
  ['ribbons:5', 'miller', 'Could you win some smaller ribbons?', 'purl', 'We could lose a bit, if that helps.'], ['ribbons:9', 'miller', 'Somebody’s cut up my curtain.', 'kit', 'It looks ever so good on the wall.']].map(([on, a, x, b, y], i) => ({ id: i, on, say: [[a, x], [b, y]] }));
// Houses on the hill, one for everybody who was helped on the road. after: the quest that brings them. unit steps out when the house is tapped.
const HOMES = [
  { id: 'tuft', after: 'seed-path', unit: 'passenger', name: 'Mr Tuft', line: 'It’s a hedge with a front door. It felt right at the time.', x: .185, y: .335, wall: '#CFE0B0', roof: '#4C7C5C' },
  { id: 'merchant', after: 'nettlecombe', unit: 'lost-merchant', name: 'The lost merchant', line: 'He found the caravan. He still checks it’s there.', x: .347, y: .335, wall: '#E7D3F0', roof: '#7B5EA7' },
  { id: 'cottage', after: 'ferry-queue', unit: 'worker', name: 'A cottage from the queue', line: 'It waited its turn. This was its turn.', x: .61, y: .335, wall: '#FFF3D7', roof: '#C9583F' },
  { id: 'night', after: 'eel-locks', unit: 'worker', name: 'The night shift', line: 'Curtains shut. He’s asleep, at last. Shh.', x: .775, y: .335, wall: '#A9C3D6', roof: '#33506B' },
  { id: 'mrs-tuft', after: 'bell-barge', unit: 'passenger', name: 'Mrs Tuft', line: 'Next door to Mr Tuft. There’s a gate in the hedge.', x: .213, y: .272, wall: '#F3D9C0', roof: '#5FA35B' },
  { id: 'apprentice', after: 'ash-nursery', unit: 'apprentice', name: 'The kiln apprentice', line: 'One bucket of water by every door. Two by the bed.', x: .955, y: .335, wall: '#F0C9A0', roof: '#8A4B2F' },
  { id: 'astronomer', after: 'hundred-year-table', unit: 'astronomer', name: 'The astronomer', line: 'Blue door. Terrible gutters. Exactly how Nim wrote it down.', x: .638, y: .272, wall: '#D9DDF5', roof: '#3F4E8C', door: '#5C8FE0' },
  { id: 'deckchair', after: 'glass-moor', unit: 'passenger', name: 'Somebody with a deckchair', line: 'Forty-one hot-water bottles. All of them in use.', x: .75, y: .272, wall: '#F7C6B6', roof: '#B5485A' },
  { id: 'baker', after: 'high-street', unit: 'faceless', name: 'The baker from below', line: 'They hand you a bun. There’s a bun this time.', x: .93, y: .272, wall: '#E6D2A4', roof: '#6E5A8C' },
  { id: 'plum', after: 'long-picnic', unit: 'passenger', name: 'Mr Plum', line: 'Home by nine. He’s asked everybody round next week.', x: .368, y: .272, wall: '#E3C6E0', roof: '#7A3F6B' }];
// The evening after each guardian is calmed. Lines are said by whoever is there.
const EVENINGS = {
  stag: { name: 'Old Brambleback stays for supper', lines: [['sorrel', 'To everybody who walked home.'], ['purl', 'He’s eating the tablecloth.'], ['kit', 'Let him. I’ve had the napkins.']] },
  starter: { name: 'The bakery is home', lines: [['baker', 'Bread’s on the house. The house is over there.'], ['kit', 'It’s waving.'], ['sorrel', 'Wave back. It’s only polite.']] },
  bell: { name: 'The bell keeps quiet', lines: [['purl', 'I’ve brought it a cushion.'], ['kit', 'Can it hear us?'], ['moss', 'It’s humming. That’s a yes.']] },
  engine: { name: 'Hot-water bottles for everybody', lines: [['brass', 'It’s warmed all the plates.'], ['kit', 'And my hat. And my chair.'], ['sorrel', 'Leave it. It’s having a lovely time.']] },
  root: { name: 'One more chair', lines: [['nim', 'Present: everybody.'], ['kit', 'Even the Wilder-Root?'], ['sorrel', 'Especially the Wilder-Root.']] } };
// Guardians who were calmed doze on the grass by the sanctuary.
const CALMED = [
  { id: 'stag', x: .1, y: .475, s: 31, say: ['He breathes out. The windows mist.', 'There are flowers in his antlers. He grew them.'] }, { id: 'starter', x: .036, y: .6, s: 22, say: ['It’s asleep in its crock. Don’t say “sourdough”.', 'It burped. That means it likes you.'] }, { id: 'bell', x: .083, y: .6, s: 21, say: ['It hums one low note. It means hello.', 'It rings for dinner. Nobody asked it to.'] },
  { id: 'engine', x: .13, y: .605, s: 21, say: ['Tick. Tick. It’s keeping the nest warm.', 'Somebody has hung socks on it.'] }, { id: 'root', x: .178, y: .612, s: 21, say: ['A new leaf since yesterday. It’s very proud.', 'It’s holding somebody’s letter. Carefully.'] }];
// Where people can walk, in the same measure as the lots, and which spots join up.
const SPOTS = { a: [.05, .53], b: [.185, .54], c: [.345, .56], p: [.4, .77], q: [.54, .77], d: [.62, .545], e: [.77, .545], f: [.89, .6], h: [.585, .82], i: [.665, .94], j: [.735, .87], k: [.195, .95], l: [.185, .69], m: [.345, .965], n: [.565, .965] };
// Prickle, a polite knight from the road, takes a chair by the inn after six fair duels.
const KNIGHT = { after: 6, x: .632, y: .606, s: 36, name: 'Prickle has sat down', line: 'The chair was for sitting on after all.', say: ['I’ve never sat down before. It’s marvellous.', 'I’m off duty. I keep checking.', 'Is this biscuit anybody’s? It is now.', 'If the hedge asks, I’m resting.'] };
// The practice yard stands here from the first visit, clear of every path.
const YARD = { x: .795, y: .655 };
const WAYS = ['ab', 'bc', 'cp', 'pq', 'qd', 'de', 'ef', 'qh', 'hi', 'ij', 'in', 'hj', 'bl', 'lk', 'km', 'mn'];
// ---- "Where were we?": the card for somebody who has been away three days. All in Sorrel's words.
// at: where a place is, after "We left off". told: for each story, what we did (true however it was decided), then what is waiting (true before it has begun).
const BACK = {
  at: { 'seed-path': 'on the Seed Path', 'flour-road': 'on the Flour Road', millrace: 'at the Millrace', nettlecombe: 'in Nettlecombe', 'empty-house': 'at the empty house', 'errand-lantern': 'on the marsh, in the dark', 'ferry-queue': 'in the ferry queue', 'eel-locks': 'at the Eel Locks', 'bell-barge': 'on the Bell Barge', 'long-picnic': 'at the long picnic', 'ash-nursery': 'in the Ash Nursery', 'glass-kiln': 'at the Glass Kiln', 'glass-moor': 'on the Glass Moor', bidewell: 'at Bidewell', 'root-archive': 'in the Root Archive', 'high-street': 'in the Buried High Street', 'hundred-year-table': 'at the Hundred-Year Table', epilogue: 'on the last walk', 'night-auction': 'at the Night Auction', hartsease: 'in Hartsease', 'bidewell-spring': 'at Bidewell' },
  did: { fair: 'We’d been at the festival.', yard: 'We’d been hitting things in the practice yard.', cottage: 'We’d been out with the travelling cottage.', remembered: 'We’d been for a walk in an old memory.', daily: 'We’d been lending a hand in the day’s wood.' },
  told: {
    'seed-path': ['Old Brambleback’s calm, and the Hearth’s lit.', 'The lamp by the gate wants lighting.'],
    'flour-road': ['We kept up with a bakery. Just.', 'The bakery’s run off. We’re following the flour.'],
    millrace: ['We calmed the Sourdough Starter. It’s had a long day.', 'The bakery’s wading for the weir. We’re stopping it.'],
    nettlecombe: ['We rang the bell at a school nobody remembered.', 'The old stag wants to show us a school gate.'],
    'cold-oven': ['Purl had a word with the baker about that oven. It went well.', 'Purl’s been practising an apology. I said we’d come.'],
    'the-empty-house': ['We walked a little house home. It’s got a name now.', 'There’s a door banging in the woods. Nobody’s in to shut it.'],
    'mite-rodeo': ['We rounded up forty mites. I counted.', 'Somebody left the flour store open.'],
    counting: ['We looked in Kit’s best hiding place.', 'Kit left something on the Seed Path. We’re helping look.'],
    'putting-back': ['We put some things back. We’re not to mention it.', 'Kit’s unpacked. Some of it wants taking back.'],
    'ferry-queue': ['We rang for the ferry, and saw off some queue-jumpers.', 'A cottage has been queuing since Tuesday.'],
    'eel-locks': ['We opened the locks and kicked a pump.', 'Somebody’s shut the river. We’d better open it.'],
    'bell-barge': ['We found Mr Tuft, and let the bell rest.', 'There’s a barge ringing its own bell. We’re going to ask why.'],
    'missing-conductor': ['We got the lightning rod back off the eels.', 'Somebody’s had the lightning rod.'],
    'marsh-garden': ['We met a marsh. She’s called Doreen.', 'Moss has met a marsh, and wants us to meet it too.'],
    'reedwater-agreement': ['We’ve got Reedwater’s promise in writing.', 'We’re asking the ferry for a promise.'],
    'last-round': ['We did my round of the doors, as far as the ferry.', 'I’ve got doors to check, as far as the ferry. Come too.'],
    'jar-of-pond': ['Moss’s pond has got a proper place now.', 'Moss has some pond in a jar. It wants a home.'],
    'long-picnic': ['We ended a picnic. It had been nine years.', 'There’s a picnic nobody wants to leave first.'],
    'familiar-ears': ['We saw what Brass’s gran built.', 'Brass wants to see what his gran built.'],
    'harriets-day-out': ['We took a puddle on a day out.', 'Moss is taking a puddle to meet a marsh. We’re invited.'],
    'ash-nursery': ['We watered two saplings and cleared a road for some cottages.', 'Two saplings want watering. Mind the oil.'],
    'glass-kiln': ['We shut the kiln, and held a door.', 'There’s a street jogging towards a furnace.'],
    'glass-moor': ['We turned the Engine off. Gently.', 'There’s an engine on the moor. It’s trying to keep somebody warm.'],
    skylight: ['We got our lunch back from the clinkers.', 'Purl’s made a window. It’s in the way.'],
    'old-guild': ['Brass has given his old guild an answer.', 'Brass’s old guild has made him an offer. He’d like company.'],
    'orchard-agreement': ['We’ve got Cinder Orchard’s promise in writing.', 'We’re asking Cinder Orchard for a promise.'],
    'stand-back': ['We stood next to Purl for a very big sneeze.', 'Purl’s got a sneeze coming. We’re not leaving Purl to it.'],
    'one-leg-short': ['We found the wood for the last leg of Brass’s chair.', 'Brass has a chair with three legs. We’re finding the fourth.'],
    'shut-gate': ['We’ve been to Bidewell, and looked behind the gate.', 'There’s a village with its gate shut. I’d like to knock.'],
    'by-appointment': ['Purl sneezed for three people. By appointment.', 'Three people have booked a sneeze. Purl’s nervous.'],
    'root-archive': ['We rescued three guest books and closed the office.', 'There’s a staircase under the market square.'],
    'high-street': ['Nim read the old promise out. We kept everybody off.', 'There’s a street under the ground, with its lamps lit.'],
    'hundred-year-table': ['We sat down to supper, all of us.', 'There’s a table laid for a whole town.'],
    'quiet-street': ['We lit the two lamps that were out.', 'Two lamps are out by Quiet Street. Nim’s made a list.'],
    'errors-omissions': ['We put Nim’s name in the minutes, where it belongs.', 'There’s a name missing from Nim’s list. We’re looking.'],
    'other-promise': ['We found Bidewell in the archive, under Thank You.', 'Nim wants to see Bidewell in writing.'],
    'night-auction': ['We went to an auction and bought our own kettle.', 'Somebody’s selling our kettle. We’re going to bid.'],
    'somebodys-home': ['We checked the doors in Hartsease.', 'I’d like to check the doors in Hartsease.'],
    'second-post': ['We delivered some letters. A bit late.', 'There are letters to deliver. They’re a hundred years late.'],
    'sorrels-errand': ['We carried Sorrel’s lantern home. It’s on the hook by the door.', 'Alder’s brought Sorrel’s lantern back. It never got where it was going.'],
    'chose-to-stay': ['We went back to Bidewell and cut some houses loose.', 'Bidewell’s tied its houses down. I’d like to know why.'],
  },
  // Goals that aren't put as something to do, put that way.
  todo: { 'Somebody is waving from the nets': 'See who’s waving from the nets', 'Somebody has left a light on': 'See who’s left a light on', 'Don’t accept any returns': 'Send back the returns', 'Now ring the stone chime': 'Ring the stone chime' },
};
// ---- After the ending the village asks for nothing. Each evening it offers one small thing instead, named on the strip at the top. One tap, no prize, and one passed over simply comes round again.
// text: what the strip says ({who} is whoever it's about). Offered in this order the first time round, then whichever was longest ago.
const TONIGHT = {
  visitor: '{who} is here', supper: '{who} is here for supper', tale: 'Somebody wants that story again', yard: 'Brass has mended the dummy', fireworks: 'Kit wants New Year again', letter: 'An old letter from {who}',
  treat: 'Supper’s made. Sit down', fish: 'Moss says the fish are up', guardian: 'Another go at {who}', photo: 'Nim’s found a photograph', fair: 'The skittles are out',
};
// Said by whoever came down from the hill, and by everybody when a guardian comes back to supper.
const CALLERS = {
  tuft: 'I came out through the front door. It’s still a novelty.', merchant: 'I found my own way here. I’d like that written down.', cottage: 'Is this the queue? No? I’ll stand here anyway.', night: 'Is it evening? Good. I’ve only just got up.', 'mrs-tuft': 'Mr Tuft said go out and see people. So I have. Hello.',
  apprentice: 'Nothing’s on fire. I came to tell somebody.', astronomer: 'You get a better view of the stars from down here. Less gutter.', deckchair: 'I brought the chair. I always bring the chair.', baker: 'I’ve brought buns. You can all see them? Good.', plum: 'I can’t stop. Listen to that! I just SAID it.',
};
const BACKAGAIN = {
  stag: [['moss', 'I’ve laid him a place. It’s a bush.'], ['brass', 'He’s eaten the place.'], ['sorrel', 'Then he’s enjoyed it.']], starter: [['baker', 'Mind the crock. It’s had seconds.'], ['kit', 'Of what?'], ['baker', 'Of itself, I think.']], bell: [['nim', 'It rang once for pudding.'], ['purl', 'Nobody asked it to.'], ['moss', 'Nobody asked it not to.']],
  engine: [['kit', 'It’s toasted both sides of my toast.'], ['brass', 'That’s its party piece.'], ['purl', 'It’s doing my slippers next.']], root: [['kit', 'It’s passed me the salt.'], ['nim', 'From the other end of the table.'], ['sorrel', 'That’s just good manners.']],
};
const LANTERNS = ['One goes up on the hill for every three depths of the Deep Wood.', 'Kit hung it. It’s almost straight.', 'The hill can see its own feet now.', 'Moss has said goodnight to all of them, by name.', 'You could read a book up there. Nim has.'];
root.VillageData = { TONIGHT, CALLERS, BACKAGAIN, LANTERNS, BACK, COOKBOOK, NEWYEAR, KNIGHT, YARD, HOMES, EVENINGS, CHATS, CALMED, SPOTS, WAYS, BOOST, ITEMS, SEEDS, LOTS, OPENED, DISHES, FISH, ERRANDS, UPGRADES, GREEN, ORNAMENTS, COATS, FURNISH, PAINT, WARMTH, CREATURES, LEGENDS, TRADES, ROUTES, LINES, TALKS, CALLS, MARKS, LETTERS, NAMES, TROPHY, TABS, TAB_SAYS };
})(globalThis);
