// Rules of the defence game. No drawing, sound or storage, so it can be tested on its own.
// Columns run 0 to 4. Heights are in ledges: a critter at y = 2.5 is halfway up the third ledge.
(function (root) {
const { SPECIALS, CALLS, calls, GIANT, PINCH, BLOWN } = root.Battles || require('./battles.js'), { ENCORES } = root.Encores || require('./encores.js'), Thirds = root.Thirds || require('./thirds.js'), Ranks = root.Ranks || require('./ranks.js'), Longer = root.Longer || require('./longer.js'), Gear = root.Gear || require('./gear.js'), { TRICK, make } = root.Tricks || require('./tricks.js'), Wreck = root.Wreck || require('./wreck.js'), { GLOW, make: dim } = root.Hollow || require('./hollow.js'), Climb = root.Climb || require('./climb.js'), Shelves = root.Shelves || require('./shelves.js'), Treasure = root.Treasure || require('./treasure.js'), Finale = root.Finale || require('./finale.js'), { SIEGE, make: besiege } = root.Siege || require('./siege.js');
const COLS = 5, ROWS = 6, BEAT = 60 / 128, DT = 1 / 60, LIGHTS = 5;
// Mates act on the beat: "every" is counted in beats of the music.
// "fights" marks the mates that can hold a column. "paths" is the choice of two at level 3; "key" is the unlock that brings a mate.
const MATES = [
  { name: 'Tuff', cost: 100, hp: 70, every: 4, power: 27, up: [90, 190], fights: true, job: 'Rocks', tell: 'Boulders hit everything below', two: '70% stronger', paths: [['Wide load', 'Boulders split into the next columns'], ['Big one', 'One huge boulder that never slows']] },
  { name: 'Fern', cost: 50, hp: 260, every: 1, power: 3, up: [50, 110], job: 'Blocks', tell: 'Holds critters back, leaves thick stone', two: 'tougher, sharper thorns', paths: [['Evergreen', 'Keeps healing itself'], ['Bramble coat', 'Hurts biters far more']] },
  { name: 'Pebble', cost: 70, hp: 55, every: 1, power: 5, up: [70, 150], fights: true, job: 'Shoots', tell: 'Quick shots in every direction', two: 'hits two targets', paths: [['Triple shot', 'Hits three at once'], ['Long shot', 'Reaches further and cracks armour']] },
  { name: 'Pip', cost: 50, hp: 45, every: 10, power: 10, up: [60, 130], job: 'Coins', tell: 'Grows coins but never fights. More on the two lowest ledges. Only your best two grow in full', two: '70% more coins', paths: [['Big harvest', 'Even more coins'], ['Power patch', 'Fewer coins, but fills your power']] },
  { name: 'Toll', key: 'toll', cost: 90, hp: 90, every: 6, power: 6, up: [80, 160], fights: true, job: 'Shoves', tell: 'Rings nearby critters back down', two: '70% stronger', paths: [['Hard shove', 'Sends them much further down'], ['Wide ring', 'Reaches further, slows for longer']] },
  { name: 'Cinder', key: 'cinder', cost: 90, hp: 90, every: 1, power: 9, up: [80, 160], fights: true, job: 'Burns', tell: 'Burns critters close by, and keeps mates beside it warm', two: '70% stronger', paths: [['Bonfire', 'Burns four at once'], ['Slow burn', 'Critters stay on fire']] },
  { name: 'Twine', key: 'twine', cost: 60, hp: 80, every: 4, power: 12, up: [70, 140], job: 'Pulls', tell: 'Pulls critters into its own column. Put it under Tuff', two: 'pulls two at once', paths: [['Three ropes', 'Pulls three at once'], ['Tight knots', 'Ties up what it pulls']] },
  { name: 'Thrum', key: 'thrum', cost: 70, hp: 80, every: 2, power: 0, up: [80, 150], job: 'Hurries', tell: 'Drums so the mates and stone around it act faster', two: 'a faster beat', paths: [['Loud drum', 'Reaches two ledges each way'], ['Hard beat', 'Mates around it also hit harder']] },
  { name: 'Lob', key: 'lob', cost: 80, hp: 140, every: 3, power: 50, up: [80, 160], fights: true, job: 'Kicks', tell: 'Boots one critter beside it into the others', two: '70% stronger', paths: [['Double kick', 'Kicks two at once'], ['Wrecking kick', 'Kicked critters hit others much harder']] },
  { name: 'Marl', key: 'marl', cost: 90, hp: 110, every: 4, power: 33, up: [80, 170], fights: true, job: 'Rolls', tell: 'Rolls rocks along its ledge until they drop down a gap. Swipe bare stone sideways and Marl shoves it', two: '70% stronger', paths: [['Twin rocks', 'Rolls one each way'], ['Big shove', 'Shoved stone hits twice as hard']] },
  { name: 'Glimmer', key: 'glimmer', cost: 70, hp: 80, every: 6, power: 0, up: [70, 140], job: 'Marks', tell: 'Lights up the toughest critter nearby. Everything hurts it more, and Pebble, Cinder and Lob aim at it first', two: 'the light hurts more', paths: [['Two lamps', 'Lights up two at once'], ['Bounty', 'Lit critters pay double']] }];
// What each mate's stone keeps doing. It gets stronger with the stone's level: 1, 1.5, then 2 times.
const STONES = [{ short: 'Splits boulders', tell: 'splits boulders from above into the columns beside it' }, { short: 'Thorns', tell: 'pricks critters that bite it or squeeze past' }, { short: 'Slow shots', tell: 'still fires the odd pebble' }, { short: 'Grows coins', tell: 'still grows a few coins' }, { short: 'Slows', tell: 'chimes and slows critters that squeeze past' }, { short: 'Keeps warm', tell: 'keeps mates beside it from freezing' }, { short: 'Snares', tell: 'ties up a critter that squeezes past, every few seconds' }, { short: 'Soft beat', tell: 'still hurries the mates beside it a little' }, { short: 'Springs', tell: 'flicks passing critters back down, every few seconds' }, { short: 'Drops rocks', tell: 'still drops a small rock on critters below it' }, { short: 'Faint glow', tell: 'lights up passing critters, so they’re hurt more' }];
// One of these goes with you into a run. They all fill the same way.
const POWERS = [{ id: 'rockfall', name: 'Rockfall', tell: 'Hits every critter hard' }, { id: 'flood', name: 'Flood', tell: 'Washes every critter down and slows them' }, { id: 'song', name: 'Stone Song', tell: 'All your stone slams at once, then mends' }, { id: 'rope', name: 'Wrecking Stone', tell: 'Hold, then let go to swing it across a crowd' }];
// New mates and powers arrive as you play: one step for each run, two for a win. Cinder waits on Frozen Summit.
const UNLOCKS = [{ id: 'toll', at: 1 }, { id: 'flood', at: 2 }, { id: 'rope', at: 3 }, { id: 'lob', at: 4 }, { id: 'twine', at: 6 }, { id: 'song', at: 8 }, { id: 'thrum', at: 10 }], TEAM = 6;
const might = k => .5 + k.level * .5, LOW = 2;
const LEVEL = [0, 1, 1.7, 2.7], REACH = 2.35, RING = 1.7, KICK = 1.35;
const CRITTERS = {
  n: { name: 'Nib', grip: 30, speed: .52, bite: 9, pay: 6, tell: 'Nibs bite mates, but climb around stone' },
  s: { name: 'Skitter', grip: 17, speed: 1.15, bite: 5, pay: 5, tell: 'Skitters are quick. Get something in their way' },
  h: { name: 'Shellback', grip: 78, speed: .36, bite: 13, pay: 13, armour: 4, tell: 'Shellbacks shrug off small shots. Use boulders' },
  r: { name: 'Ramhorn', grip: 95, speed: .44, bite: 34, pay: 15, ram: true, tell: 'Ramhorns smash stone instead of going round it' },
  m: { name: 'Duskwing', grip: 26, speed: .5, bite: 0, pay: 9, fly: true, tell: 'Duskwings fly past mates and stone. Boulders miss them, so use Pebble, Toll or your power' },
  d: { name: 'Mender', grip: 38, speed: .42, bite: 4, pay: 13, mend: 7, tell: 'Menders heal the critters around them. Pebble aims at them first' },
  j: { name: 'Hopper', grip: 44, speed: .6, bite: 9, pay: 12, hop: true, tell: 'Hoppers leap right over stone. Meet them with a mate on a bare ledge' },
  p: { name: 'Snowpuff', grip: 26, speed: .42, bite: 8, pay: 9, swell: .16, tell: 'Snowpuffs grow as they climb. Hit them low down' },
  i: { name: 'Shardback', grip: 62, speed: .4, bite: 12, pay: 11, shatter: true, tell: 'Shardbacks shatter into two runners in the columns beside them' },
  x: { name: 'Shard', grip: 13, speed: .85, bite: 4, pay: 3, tell: 'Shards are small and quick' },
  f: { name: 'Fizzler', grip: 25, speed: .56, bite: 7, pay: 8, burst: true, tell: 'Fizzlers burst when they fall. The blast hurts critters, and mates that aren’t on stone' },
  o: { name: 'Hothead', grip: 60, speed: .34, bite: 14, pay: 13, temper: true, tell: 'Hotheads speed up each time they’re hit. A few big hits beat lots of small ones' },
  t: { name: 'Dangler', grip: 32, speed: .55, bite: 8, pay: 10, tether: true, tell: 'Danglers catch themselves on a thread the first time. Knock them off twice' },
  c: { name: 'Pinchpaw', grip: 46, speed: .5, bite: 6, pay: 10, pinch: true, tell: 'Pinchpaws steal coins at every ledge. Knock one off and you get them back, and half as much again' },
  q: { name: 'Nudgeling', grip: 170, speed: .5, bite: 7, pay: 10, nudge: true, tell: 'Nudgelings shove stone where the arrows show. Tap one, or knock it off, and it lets go' },
  l: { name: 'Rungler', grip: 100, speed: .46, bite: 6, pay: 9, crew: 'ladder', tell: 'Runglers climb your stone by ladder. Knock both off and it sweeps the column' },
  u: { name: 'Thudder', grip: 110, speed: .42, bite: 8, pay: 10, crew: 'log', tell: 'Thudders ram stone down a level at a time. Stone at level 3 throws the log back at them' },
  W: { name: 'Loomlegs', grip: 840, speed: .2, bite: 50, pay: 140, ram: true, boss: true, weave: true, tell: 'Loomlegs hangs a web that catches boulders. Hit it from the side, or tear the web with bigger rocks' },
  Z: { name: 'Grumblepot', grip: 860, speed: .2, bite: 52, pay: 130, ram: true, boss: true, boil: true, tell: 'Grumblepot sets off the steam in your busiest column. Plug it with stone' },
  Y: { name: 'Brumble', grip: 900, speed: .2, bite: 50, pay: 140, ram: true, boss: true, frost: true, tell: 'Brumble freezes a whole row. Mates on stone are safe' },
  B: { name: 'Stonegaze', grip: 820, speed: .2, bite: 55, pay: 120, ram: true, boss: true, tell: 'Stonegaze marks the nearest mate, then turns it to stone. Upgrade it first, or slam with it' } };
// Which mates suit which critter, best first, and which are little use. Measured by test/match.js, which also checks them.
const BADGES = { n: { best: [0, 9, 5] }, s: { best: [5, 9, 0] }, h: { best: [9, 0, 8], poor: [2] }, r: { best: [9, 0, 8] }, m: { best: [5, 2], poor: [0, 8, 9] }, d: { best: [0, 5, 2] }, j: { best: [9, 0, 8] }, p: { best: [9, 0, 5] }, i: { best: [9, 0, 8] }, x: { best: [0, 5, 8] }, f: { best: [0, 9, 5] }, o: { best: [9, 0, 8] }, t: { best: [9, 0, 5] }, c: { best: [0, 9, 8] }, q: { best: [0, 9, 8] }, l: { best: [0, 9, 8] }, u: { best: [0, 9, 8] }, W: { best: [8, 5] }, Z: { best: [8, 5] }, Y: { best: [5] }, B: { best: [8] } };
// Ledges are listed from the lowest row up.
const MAPS = [{ name: 'Forgotten Temple', ledges: ['#.#.#', '#####', '##.##', '.###.', '#####', '##.##'] }, { name: 'Frozen Summit', ledges: ['##.##', '#.#.#', '#####', '.#.#.', '##.##', '#####'] }, { name: 'Kettle Peak', ledges: ['#.#.#', '##.##', '.###.', '#####', '##.##', '#####'] }, { name: 'Webwood', ledges: ['##.##', '#####', '#.#.#', '##.##', '#####', '.###.'] }, { name: 'The Giant', ledges: ['##.##', '.###.', '#####', '##.##', '.###.', '#####'] }];
// Each letter is a critter. Letters together climb the same column; "!" sends them up a column nothing guards.
// Grip starts at "tough" times normal and rises by "grow" with each wave. "wind" is the seconds between gusts and "rows" how many rows each one sweeps.
const STAGES = [
  { map: 0, name: 'Dawn', tough: 1, grow: .7, waves: ['n n nn', 'nn !ss', 's nnn ss', 'nnn ss !nnn h', 'hn nnn !sss nn', 'hnn sss r nnnn !ss', 'rn nnnn !rs sss hn', 'nnnn hh !ssss rn nnn', 'rr nnnn hh !sss nnnn ssss r', 'nnn B nnnn !sss hh rr nnnn !ss'] },
  { map: 0, name: 'Dusk', show: 'bell', tough: 1.05, grow: .42, waves: ['nn nn !s', 'nnn m ss n', 'nnd mm nnn', 'hnd sss m !nn', 'r nnnd mm !rs', 'ssss nnnn mmm hd', 'hhd rr nnnn mm !sss', 'nnnd B sss mm rr', 'hhhd ssss rr mmm !nnnn j', 'mmm B nnnd hh B ssss rrj'] },
  { map: 0, name: 'Midnight', tough: 1.15, grow: .33, waves: ['nnn ss j', 'jn hn !sss', 'mmm nnnd jj', 'hhd ssss c mm !n', 'B nnnd jj', 'rrr sssss hhd !j', 'mmmm c nnnnd jj ss', 'rr B hhd !ssss jj', 'nnnnd mmmm cc rrj sssss hh', 'B hhd mmm B jjj ssss B nnnnd'] },
  { map: 1, name: 'Morning', tough: 1, grow: .6, wind: 17, rows: 2, waves: ['n p nn', 'pp nn !ss', 'nnn i ss', 'pp nnn !sss i', 'i pp nnn i', 'rr ppp ss !nnn', 'ii nnnn pp sss', 'ppp mm i rr !ss', 'iii nnnn ppp ssss mm', 'ppp Y nnn ii ss rr'] },
  { map: 1, name: 'Whiteout', show: 'snow', tough: 1.1, grow: .75, wind: 13, rows: 2, waves: ['pp nn !s', 'nnd pp ss', 'ii mm nnn', 'ppd sss !i', 'jj nnnn pp', 'iid rr ssss !pp', 'mmm ppp jj nnnn', 'Y nnnd ii !sss', 'pppd rrr iii ssss mm', 'jjj Y pppd ii mmm ssss !ii'] },
  { map: 1, name: 'Long Night', tough: 1.2, grow: .42, wind: 11, rows: 3, waves: ['ppp ii', 'jj nnd !sss', 'iid mmm pp', 'pppp c rr !jj', 'Y nnnd ss', 'iiid ssss jjj', 'pppd mmmm cc rrr !ii', 'B ppp jj ssss', 'iiid ppppd rrrr mmm !sss', 'Y nnnnd B jjj iiid Y ppp ssss'] },
  // "steam" is the seconds between eruptions and "jets" how many columns blow each time.
  { map: 2, name: 'Simmer', tough: 1.15, grow: .85, steam: 15, jets: 1, waves: ['n f nn', 'ff nn !ss', 'nfn o ss', 'fnf nnn !sss o', 'oo fnn nnnf', 'rr fff ss !nnn', 'nfnf oo mm sss', 'fff h oo rr !ss', 'ofo nnnn ffnn ssss mm', 'nfn Z nnn oo ss fff rr'] },
  { map: 2, name: 'Rolling Boil', show: 'boil', tough: 1.25, grow: 1, steam: 12, jets: 1, waves: ['ff nn !s', 'nfn oo ss', 'hf mm nnn', 'offo sss !jj', 'jj nfnf dd', 'ood rr ssss !ff', 'mmm fff jj nfnf', 'Z nnnd oo !sss', 'fnfn rrr ooo ssss mm', 'jjj Z ofod hh mmm ssss !oo'] },
  { map: 2, name: 'Eruption', tough: 1.35, grow: .85, steam: 10, jets: 2, waves: ['fff oo', 'jj nfd !sss', 'ood mmm ff', 'fnfn c rr !jj', 'Z nnfd ss', 'oood ssss jjj', 'fofd mmmm cc rrr !oo', 'B fff jj ssss', 'oohd nfnfd rrrr mmm !sss', 'Z nnfnd Y jjj oood B fff ssss'] },
  // "web" is the seconds between webs. Loomlegs hangs more of them while climbing.
  { map: 3, name: 'The Loom', tough: 1.1, grow: .6, hero: 2.6, web: 14, waves: ['n t nn', 'tt nn !ss', 'ntn h ss', 'tnt mm !sss', 'W nnn tt', 'rr ttt ss d', 'tntn jj mm sss', 'ttt hh rr !ss', 'tjt nnnn ttnn ssss mm', 'nnn W ttt jj sss rr d'] },
  // "hollow" is the dark: mates only see what stands in light (hollow.js). "stones" are there from the start.
  { map: 4, name: 'Hollow Mountain', hollow: true, stones: [[2, 1, 2]], tough: 1.1, grow: .6, waves: ['n nn n', 'nn ss nn', 'nnn h !ss', 'jj nnn ssss h', 'mm hh nnn jj', 'rr sss nnnd !jj', 'hhd jj mm nnnn', 'rrr hhh ssss !nnn j', 'jjj mmm hhd nnnn !rr', 'nnn B hhd jj ssss rrr mm'] }];
const BOSS = ['B', 'Y', 'Z', 'W', 'B'];
// What this run follows: its stage, or the stage's special battle.
// Wave 7 of an ordinary run is a pack: tough critters close together, with Menders among them. Shots can't keep up with the healing, but one slam hits them all. The Ramhorns at the back are there because players who ignored stone won more runs without them: the mates they lost left stone that helped against the boss. In STAGES order. Not in Heroic, score runs, specials or Endless.
const HERD = { wave: 7, near: .5, lists: ['hhhhr hhhhr', 'hhddhh hhdhh', 'hhhdddhhh hhddhh', 'iiddiir iidiir', 'iiddiir iidiir', 'hhhdddhhhr iiidddiiirr', 'oodoo oo', 'oodoo ooo', 'ooddoo odo', 'hhddhh ttt', 'hhddhh hhdh'] };
const herd = (g, w) => g.long && Longer.pack(g.stage, w) ? plan(g).waves[w - 1] : w === HERD.wave && !g.heroic && !g.trial && !g.special && !g.endless && !g.lesson ? HERD.lists[g.stage] : null;
const plan = g => g.special === Climb.ID ? Climb.PLAN : g.special ? (g.special === 2 ? ENCORES : g.special === Thirds.ID ? Thirds.THIRDS : SPECIALS)[g.stage] : g.long ? Longer.plan(STAGES[g.stage], g.stage) : STAGES[g.stage];
const mapOf = g => MAPS[STAGES[g.stage].map];
const SHOP = [
  { id: 'purse', name: 'Deep pockets', tell: 'Start with 30 more coins', cost: [3, 6, 10] },
  { id: 'boulder', name: 'Heavier boulders', tell: 'Tuff hits 20% harder', cost: [3, 7, 12] },
  { id: 'paws', name: 'Sharper pebbles', tell: 'Pebble hits 20% harder', cost: [3, 7, 12] },
  { id: 'stone', name: 'Stronger stone', tell: 'Statues last 40% longer', cost: [2, 5, 9] },
  { id: 'roots', name: 'Deep roots', tell: 'Pip grows 2 more coins each time', cost: [4, 8, 14] },
  { id: 'quake', name: 'Stronger powers', tell: 'Every power hits 30% harder', cost: [2, 5, 9] },
  { id: 'mason', name: 'Harder slams', tell: 'Making stone on purpose hits 40% harder', cost: [3, 6, 10] },
  { id: 'drum', name: 'Longer beat', tell: 'Fast Beat lasts 3 seconds longer', cost: [3, 6, 10] },
  { id: 'friends', name: 'Old friends', tell: 'Start with one more stone on the tower', cost: [5, 10, 16] },
  { id: 'keeper', name: 'Spare lantern', tell: 'Start with one more lantern. A boss still puts out all of them, except early in Endless', cost: [8, 18] }];

// Optional extra trouble for a stage you have already won. Each pays more amber if you win.
const STYLES = [{ id: 'plain', name: 'Sandstone', cost: 0 }, { id: 'jade', name: 'Jade', cost: 12 }, { id: 'night', name: 'Moonstone', cost: 20 }, { id: 'gold', name: 'Solid gold', cost: 35 }];
// ---------- endless mode ----------
// Every third wave the tower rests and the player picks one keepsake for the rest of the run. Each can be taken up to three times.
const KEEPSAKES = [
  { id: 'might', name: 'Whetstone', tell: 'Every mate hits 15% harder' }, { id: 'quick', name: 'Quick step', tell: 'Every mate acts 10% faster' }, { id: 'domino', name: 'Dominoes', tell: 'Falling critters hit others 50% harder' },
  { id: 'thorn', name: 'Thorny walls', tell: 'Every stone pricks what touches it' }, { id: 'rise', name: 'Proud stone', tell: 'Beaten mates leave stone one level higher' }, { id: 'slam', name: 'Big finish', tell: 'Slams hit 40% harder and reach further' },
  { id: 'purse', name: 'Loose change', tell: 'Knock-offs pay 20% more coins' }, { id: 'spark', name: 'Spark jar', tell: 'Your power fills 30% faster' }, { id: 'heal', name: 'Warm soup', tell: 'Mates slowly heal' }, { id: 'lamp', name: 'Matches', tell: 'Light one more lantern now' },
  // Bold ones change how you play. You can hold one of each, and a rest offers one at most, from the second rest on.
  { id: 'echo', bold: true, name: 'Echo', tell: 'Every slam you choose strikes again a moment later' }, { id: 'grudge', bold: true, name: 'Grudge', tell: 'A beaten mate goes out with a slam of its own' }, { id: 'slide', bold: true, name: 'Landslide', tell: 'A tumble of four or more drops a boulder down every column' },
  { id: 'glass', bold: true, name: 'Glass hammers', tell: 'Mates hit 40% harder, but bites hurt them far more' }, { id: 'saver', bold: true, name: 'Piggy bank', tell: 'Each cleared wave pays a fifth of the coins you kept, up to 200' }], REST = 3;
const THEMES = [{ name: 'Swarm', types: 'ns' }, { name: 'Stampede', types: 'rn' }, { name: 'Flock', types: 'mn', from: 6 }, { name: 'Shell wall', types: 'hd', from: 6 }, { name: 'Leapfrog', types: 'js', from: 8 }, { name: 'Avalanche', types: 'pi', from: 8 }, { name: 'Fireworks', types: 'fn', map: 2 }, { name: 'Puppet show', types: 'tn', map: 3 }, { name: 'Bad tempers', types: 'of', map: 2, from: 6 }];
const POOL = [['n', 1, 1], ['s', 1, 2], ['p', 1.6, 3], ['h', 2.4, 4], ['m', 1.6, 4], ['r', 2.8, 5], ['i', 2.4, 6], ['d', 2, 7], ['j', 2, 7], ['f', 1.4, 2, 2], ['o', 2.2, 4, 2], ['t', 1.5, 2, 3]];
const kept = (g, id) => g.keep ? g.keep[id] || 0 : 0;
function endlessWave(g, w) { // spends a growing budget on groups of critters; a boss every fifth wave, a themed wave in between
  const pick = l => l[Math.floor(g.rand() * l.length)], map = STAGES[g.stage].map, themes = THEMES.filter(t => (!t.from || w >= t.from) && (t.map === undefined || t.map === map)), theme = w % 5 === 3 ? pick(themes) : null, pool = POOL.filter(([t, , from, on]) => (on === undefined || on === map) && (w > 10 && w % 10 === 2 ? 'nsj'.includes(t) : theme ? theme.types.includes(t) : w >= from)), out = []; let left = 3 + w * 1.7 + Math.max(0, w - 10) * .6;
  while (left > 0 && out.length < 16) { const [t, cost] = pick(pool), n = Math.max(1, Math.min(t === 's' || t === 'n' ? 4 : 3, 1 + Math.floor(g.rand() * (1 + w / 4)))); out.push((w > 2 && out.length && g.rand() < .16 && t !== 'm' ? '!' : '') + t.repeat(n)); left -= cost * n; }
  if (w % 5 === 0) { const first = BOSS[map], other = first === 'B' ? 'Y' : 'B', list = w === 5 ? [first] : w === 10 ? [other] : [first, other]; for (let i = 0; i < Math.floor((w - 15) / 10); i++) list.push(pick([first, other])); list.forEach((b, i) => out.splice(1 + i * 2, 0, b)); }
  g.theme = theme && theme.name; g.dark = w % 10 === 7; g.rich = w > 10 && w % 10 === 2; if (g.dark) g.theme = 'Lights low'; if (g.rich) g.theme = 'Gold rush'; return out.join(' ');
}
// Gusts that look for a crowd help whoever is defending a little, so critters on the snowy towers hold on a little tighter. Not in score runs.
// What keeps a long run tense. From wave 9 the critters set off closer together, down to "least" of the usual wait from wave 16, when their grip also starts to grow faster. The first eight waves are as gentle as ever.
// "g.brisk" marks a run that plays by this. A run saved before version 27 comes back without it and finishes on the curve it started with.
const BRISK = { from: 8, step: .05, least: .6, steep: 15, grow: 1.2 };
const bunched = g => g.brisk ? Math.max(BRISK.least, 1 - BRISK.step * Math.max(0, g.wave - BRISK.from)) : 1, steeper = g => g.brisk ? BRISK.grow ** Math.max(0, g.wave - BRISK.steep) : 1;
// Early in Endless a boss that reaches the top takes a few lanterns and goes home. A boss that set off after wave "until" puts out every one, as it does everywhere else. What counts is the wave it came in, because the next one has often begun by the time it arrives.
// It never takes the last lantern unless that is the only one lit.
const MERCY = { until: 10, cost: 3, leave: 1 }, lenient = (g, k) => g.endless && (k ? k.came : g.wave) <= MERCY.until;
// Ordinary towers a save has "firm", those it keeps as they were (they rise with the ranks, by less than the ranks give), and the storm levels above Heroic 3. Score runs, special battles and Endless never use any of these.
const harder = g => g.trial || g.special || g.endless || g.lesson ? 1 : rankOf(g) > 3 ? Ranks.STORMS[rankOf(g) - 4] * Ranks.EACH[g.stage] * Gear.load(g) : g.heroic ? 1 : g.firm ? Ranks.FIRM[g.stage] : Ranks.keptUp(g.ranks, g.stage);
const GUSTY = 1.04, toughness = g => harder(g) * tough(g), tough = g => g.endless ? (1 + .5 * Math.max(0, g.wave - 2)) * 1.1 ** Math.max(0, g.wave - 9) * steeper(g) * (STAGES[g.stage].map === 2 ? 1.25 : 1) : (g.heroic ? (STAGES[g.stage].hero || 2) * (rankOf(g) > 2 ? RANKS.grip : 1) : 1) * plan(g).tough * (g.special === Climb.ID ? Climb.fit(g.up, g.wave) : 1) * (plan(g).wind && !g.trial && !g.special ? GUSTY : 1) * (1 + plan(g).grow * Math.max(0, (g.long ? Longer.steep(g.stage, g.wave) : g.wave) - 2));
// ---------- putting a run away and picking it up again. Score runs are left out, so everyone's stay fair ----------
// An Endless run is saved when a wave is cleared, with nothing left climbing. Any other run can be saved in the middle of a fight, critters and all. "rand" is where the random numbers had got to, so the same waves follow.
const PACK = 1, KEPT = ['stage', 'up', 'team', 'bring', 'steam', 'loom', 'keep', 'rest', 'offer', 'theme', 'time', 'coins', 'lights', 'full', 'driveCost', 'wind', 'wave', 'gap', 'paid', 'lost', 'charge', 'nextId', 'seen', 'leaks', 'shoveAt', 'tally', 'cells', 'told', 'brisk', 'runs', 'ranks', 'gear'], KEPT2 = ['firm', 'dares', 'special', 'heroic', 'rank', 'gift', 'giftAt', 'bag', 'show', 'dug', 'sore', 'long', 'calm', 'critters', 'queue', 'webs', 'list', 'drive', 'bug', 'bugAt', 'crews', 'shelves'];   // the second list is for runs with an end
const canPack = g => !g.trial && !g.over && !g.lesson && g.wave > 0 && (!g.endless || g.paid === g.wave && !g.critters.length && !g.queue.length);
function pack(g) { if (!canPack(g)) return null; const s = { v: PACK, rand: g.rand.at() }; for (const k of g.endless ? KEPT : KEPT.concat(KEPT2)) s[k] = g[k]; if (!g.endless) s.critters = g.critters.filter(k => !k.fall).map(k => ({ ...k, at: spotOf(k.at), aim: spotOf(k.aim), also: spotOf(k.also), touched: null })); if (g.rope) { s.bring = 'rockfall'; s.rope = 1; } return JSON.parse(JSON.stringify(s)); }   // a run with the stone is written so that a copy from before it carries on with Rockfall
const spotOf = v => v && v.mate !== undefined ? { cell: [v.c, v.r] } : v, cellOf = (g, v) => v && v.cell ? cell(g, ...v.cell) : v, sane = k => k && CRITTERS[k.type] && [k.x, k.y, k.grip].every(Number.isFinite);
function unpack(s) { // null if the saved run is damaged or from rules that no longer fit
  try {
    if (!s || s.v !== PACK || !STAGES[s.stage] || !(s.wave > 0) || !Number.isFinite(s.coins) || !(s.lights > 0) || s.cells.length !== ROWS || ['steam', 'loom', 'wind', 'keep', 'seen', 'leaks', 'tally'].some(k => s[k] !== undefined && (!s[k] || typeof s[k] !== 'object')) || !POWERS.some(p => p.id === s.bring) || s.offer && !(s.offer.length && s.offer.every(id => KEEPSAKES.some(k => k.id === id)))) return null; const ends = s.dares !== undefined; if (ends && (!Array.isArray(s.dares) || !s.dares.every(id => DARES.some(d => d.id === id)) || !Array.isArray(s.bag) || s.special && plan(s).gift && (!s.gift || typeof s.gift !== 'object') || s.long && !Longer.has(s.stage) || s.wave > plan(s).waves.length || !['critters', 'queue', 'webs'].every(k => Array.isArray(s[k])) || !s.critters.every(sane) || !s.queue.every(q => CRITTERS[q.type] || /^[NRJQb]$/.test(q.type)))) return null; s = JSON.parse(JSON.stringify(s)); if (s.rope) s.bring = 'rope'; const g = start(s.stage, s.up, s.rand, [], { team: s.team, power: s.bring, endless: !ends, special: ends && s.special, heroic: ends && s.rank, long: ends && !!s.long });
    if (!Shelves.match(g, s.shelves) || !g.cells.every((row, r) => row.every((q, c) => !q === !s.cells[r][c] && (!q || (!s.cells[r][c].mate || MATES[s.cells[r][c].mate.kind]) && (!s.cells[r][c].stone || STONES[s.cells[r][c].stone.look]))))) return null;
    for (const k of ends ? KEPT.concat(KEPT2) : KEPT) if (s[k] !== undefined) g[k] = s[k]; if (!ends && !s.brisk) delete g.brisk; g.rand = rng(s.rand); { let one = false; for (const q of g.cells.flat()) if (q && q.mate && q.mate.champ) { if (one || q.mate.level !== 3) delete q.mate.champ; else one = true; } } if (ends) for (const k of g.critters) { k.at = cellOf(g, k.at); k.aim = cellOf(g, k.aim); k.also = cellOf(g, k.also); } if (!(Array.isArray(g.runs) && g.runs.every(o => o && Number.isFinite(o.d) && o.key && Number.isFinite(o.key.n) && Array.isArray(o.list) && o.list.every(a => a && Number.isFinite(a.t) && a.n > 0)))) delete g.runs; g.hold = !!g.offer; return g;
  } catch { return null; }
}
// Dawn's boss used to end runs that had gone perfectly, because nobody had met one. A small one at wave 5 shows its stare and how it loses its footing, and only puts out one lantern.
// Score runs, Heroic and special battles keep the list as written.
const SMALL = { stage: 0, wave: 5, list: 'hn b nnn !ss nn', grip: .22, out: 1, slip: 20, pay: .6 };
// Long Night comes before the lands whose winners walk through its last waves, yet a half-built tower only just survives them. So its giant Hoppers ("J") answer strength, on waves 8 to 10: one for "need" mates at level 3 and one more for every "per" after that, "most" at most. Stone doesn't stop them, and they pay no more than any Hopper. Measured with a dozen or more extra ordinary flyers and Hoppers instead: those still died at the first ledge.
// Below seven finished mates they cost the simplest player wins. Each one takes the place of a group in "swap" while there is one, so they don't add coins, and joins the list at "at" after that. Not in Heroic, score runs, special battles or Endless.
const NIGHT = { stage: 5, from: 8, to: 10, need: 7, per: 2, most: 3, grip: 6, swap: { 8: ['ppp', 'jj', 'ssss'], 9: ['rrrr'], 10: ['ppp'] }, at: [1, 3, 5] };
const finished = g => g.cells.flat().filter(q => q && q.mate && q.mate.level === 3).length;
const leapers = (g, n) => { if (g.stage !== NIGHT.stage || n < NIGHT.from || n > NIGHT.to || g.heroic || g.trial || g.special || g.endless || g.lesson) return 0; const done = g.cells.flat().filter(q => q && q.mate && q.mate.level === 3).length; return done < NIGHT.need ? 0 : Math.min(NIGHT.most, 1 + Math.floor((done - NIGHT.need) / NIGHT.per)); };
const night = (g, n) => { let left = leapers(g, n); if (!left) return null; const list = plan(g).waves[n - 1].split(' '); for (const o of NIGHT.swap[n]) if (left) { list[list.indexOf(o)] = 'J'; left--; } for (const i of NIGHT.at.slice(0, left)) list.splice(i, 0, 'J'); return list.join(' '); };
const long = (g, n) => { const more = g.long && n > Longer.FIRST && n <= plan(g).waves.length ? Longer.extra(g, n, finished(g)) : ''; if (!more) return null; const list = plan(g).waves[n - 1].split(' '); [...more].forEach((k, i) => list.splice(1 + i * 2, 0, k)); return list.join(' '); };
const waveOf = (g, n) => long(g, n) || herd(g, n) || night(g, n) || (g.stage === SMALL.stage && n === SMALL.wave && !g.trial && !g.heroic && !g.special ? SMALL.list : plan(g).waves[n - 1]);
const lastWave = g => g.endless ? Infinity : plan(g).waves.length, isBoss = g => /[BYZW]/.test(g.list || '');
function offer(g) { const open = KEEPSAKES.filter(k => !k.bold && (k.id === 'lamp' ? g.lights < g.full : kept(g, k.id) < 3)), bold = g.rest > REST ? KEEPSAKES.filter(k => k.bold && !kept(g, k.id)) : [], three = bold.length ? [bold[Math.floor(g.rand() * bold.length)].id] : []; while (three.length < 3 && open.length) three.push(open.splice(Math.floor(g.rand() * open.length), 1)[0].id); g.rest += plan(g).rests || REST; if (!three.length) return; g.offer = three; g.hold = true; say(g, 'offer', {}); }
function choose(g, id) { if (!g.offer || !g.offer.includes(id)) return false; g.keep[id] = kept(g, id) + 1; if (id === 'lamp') g.lights = Math.min(g.full, g.lights + 1); g.offer = null; g.hold = false; g.gap = 4; say(g, 'kept', { id }); return true; }

// ---------- the Goldbug: nothing on the tower can hit it, only the player's finger ----------
const BUG = { taps: 5, pay: 30 };
// It comes in waves 4, 7, 10 and so on. If a boss is due in that wave or the next, it comes one wave sooner. Not in score runs.
const bugWave = g => { const w = g.wave, due = n => n > 3 && n % 3 === 1, boss = n => g.endless ? n % 5 === 0 : g.heroic && n === 5 || /[BYZWb]/.test(waveOf(g, n) || ''); near = n => boss(n) || boss(n + 1); return g.trial ? due(w) : due(w) && !near(w) || due(w + 1) && near(w + 1); };
function bugStep(g) {
  const fever = plan(g).bugs; if (fever && !g.bug && !g.bugAt && g.wave) g.bugAt = g.time + 2.5;
  if (g.bugAt && g.time >= g.bugAt) { g.bugAt = 0; g.bug = { x0: 1 + g.rand() * 2, x: 2, y: -.6, left: fever || BUG.taps, t: 0, hit: 9 }; say(g, 'bug', {}); }
  const b = g.bug; if (!b) return; b.t += DT; b.hit += DT; b.y += (b.hit < .25 ? .1 : .85) * DT; b.x = b.x0 + Math.sin(b.t * 2.1) * .9; if (b.y > ROWS) { g.bug = null; say(g, 'bugaway', { x: b.x }); }
}
function tapBug(g, x, y) { const b = g.bug; if (!b || g.over || g.hold || Math.hypot(b.x - x, b.y - y) > .85) return false; const drip = plan(g).drip || 0; b.hit = 0; b.left--; if (b.left > 0) { if (drip) earn(g, drip); say(g, 'bugtap', { x: b.x, y: b.y, left: b.left, pay: drip }); } else { g.bug = null; g.tally.bugs++; earn(g, BUG.pay); say(g, 'bugout', { x: b.x, y: b.y, pay: BUG.pay }); } return true; }

const DARES = [{ id: 'one', name: 'Last lantern', tell: 'Start with one' }, { id: 'eat', name: 'Stone eaters', tell: 'Nibs smash stone' }, { id: 'fast', name: 'Quick climb', tell: '20% faster' }, { id: 'nopip', name: 'No Pips', tell: 'Earn it all' }, { id: 'bare', name: 'Bare hands', tell: 'No workshop help, no ranks' }], DARE_PAY = 4;
// A score run: the same team, power, upgrades, waves and columns for everybody, whatever they have earned. Only play changes the score.
// "rules" goes in every code a player sends a friend (dare.js). Raise it by one whenever a change here or to a mate, critter or wave could change a score run, so that scores from different rules are never compared. test/dare.test.js fails if that is forgotten.
const TRIAL = { rules: 1, up: { purse: 2, boulder: 2, paws: 2, stone: 2, roots: 1, quake: 1, mason: 1, toll: 1, cinder: 1, glimmer: 1 }, power: 'rockfall', teams: [[0, 1, 2, 3, 4], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 5, 10], [0, 1, 2, 3, 4, 5]], amber: [2, 3, 5], names: ['Bronze', 'Silver', 'Gold'], lantern: 500, clear: 50, send: 10, knock: 10,
  marks: [[10, 23.5, 28], [11, 24, 30.5], [10, 22, 32], [10, 26, 38], [10, 26, 39.5], [10, 34, 46], [11, 22, 30], [8.5, 24, 38], [10, 28, 42], [9, 20, 34], [10, 22, 34]].map(l => l.map(n => n * 1000)),
  // The marks up to version 64. A medal earned under them is kept (save.medal in game.js), and none is paid for twice.
  before: [[8, 20, 28], [10, 24, 34], [10, 22, 32], [10, 26, 38], [10, 26, 42], [10, 28, 46], [8, 22, 30], [10, 28, 38], [10, 28, 42], [8, 20, 34], [9, 20, 34]].map(l => l.map(n => n * 1000)) };
const medal = (stage, score, marks = TRIAL.marks) => marks[stage].filter(n => score >= n).length, points = (g, n) => { if (g.trial) g.score += n; };
const won = g => g.over === 'won';
const GOALS = [
  { id: 'chosen', tell: 'Make a stone on purpose', amber: 2, test: g => g.tally.chosen > 0 }, { id: 't5', tell: 'Make a ×5 tumble', amber: 3, test: g => g.tally.best >= 5 },
  { id: 'slam', tell: 'Hit 3 critters with one slam', amber: 3, test: g => g.tally.slam >= 3 }, { id: 'summit', tell: 'Reach wave 5 on Frozen Summit', amber: 3, test: g => STAGES[g.stage].map === 1 && g.wave >= 5 },
  { id: 'drive', tell: 'Use Fast Beat 3 times in a run', amber: 3, test: g => g.tally.drives >= 3 }, { id: 'high', tell: 'Put a mate on level 3 stone', amber: 3, test: g => g.tally.high },
  { id: 'dusk', tell: 'Win Dusk', amber: 5, test: g => won(g) && g.stage === 1 }, { id: 'lights', tell: 'Win with every lantern lit', amber: 4, test: g => won(g) && g.lights === g.full && g.full > 1 },
  { id: 'thaw', tell: 'Thaw 8 mates in a run', amber: 3, test: g => g.tally.thawed >= 8 }, { id: 'frost', tell: 'Win Morning on Frozen Summit', amber: 6, test: g => won(g) && g.stage === 3 },
  { id: 'dare', tell: 'Win with a dare', amber: 5, test: g => won(g) && g.dares.length > 0 }, { id: 't9', tell: 'Make a ×9 tumble', amber: 5, test: g => g.tally.best >= 9 },
  { id: 'k150', tell: 'Knock off 150 critters in a run', amber: 5, test: g => g.tally.off >= 150 }, { id: 'midnight', tell: 'Win Midnight', amber: 8, test: g => won(g) && g.stage === 2 },
  { id: 'five', tell: 'Win with 8 statues standing', amber: 6, test: g => won(g) && g.cells.flat().filter(q => q && q.stone).length >= 8 }, { id: 'white', tell: 'Win Whiteout', amber: 8, test: g => won(g) && g.stage === 4 },
  { id: 'kick', need: 'lob', tell: 'Kick 15 critters with Lob in a run', amber: 3, test: g => g.tally.kicks >= 15 }, { id: 'pull', need: 'twine', tell: 'Pull 25 critters with Twine in a run', amber: 3, test: g => g.tally.pulls >= 25 },
  { id: 'song5', need: 'song', tell: 'Knock off 5 with one Stone Song', amber: 4, test: g => g.tally.song >= 5 }, { id: 'top4', tell: 'Get 4 mates to level 3 in a run', amber: 4, test: g => g.tally.tops >= 4 },
  { id: 'bug', tell: 'Catch a Goldbug by tapping it', amber: 2, test: g => g.tally.bugs > 0 }, { id: 'e10', tell: 'Reach wave 10 in Endless', amber: 5, test: g => g.endless && g.wave >= 10 },
  { id: 'e15', tell: 'Reach wave 15 in Endless', amber: 8, test: g => g.endless && g.wave >= 15 }, { id: 'e20', tell: 'Reach wave 18 in Endless', amber: 12, test: g => g.endless && g.wave >= 18 },
  { id: 'pair', tell: 'Make a stone pair', amber: 2, test: g => g.tally.pairs.length > 0 }, { id: 'pair3', tell: 'Make 3 different stone pairs in a run', amber: 4, test: g => g.tally.pairs.length >= 3 },
  { id: 'peak', tell: 'Reach wave 5 on Kettle Peak', amber: 3, test: g => STAGES[g.stage].map === 2 && g.wave >= 5 }, { id: 'cook', tell: 'Cook 12 critters with plugged steam in a run', amber: 4, test: g => g.tally.cooked >= 12 },
  { id: 'simmer', tell: 'Win Simmer', amber: 6, test: g => won(g) && g.stage === 6 }, { id: 'boil', tell: 'Win Rolling Boil', amber: 8, test: g => won(g) && g.stage === 7 }, { id: 'erupt', tell: 'Win Eruption', amber: 12, test: g => won(g) && g.stage === 8 },
  { id: 'hero', tell: 'Win any stage on Heroic', amber: 8, test: g => won(g) && g.heroic }, { id: 'all4', tell: 'Win with four dares at once', amber: 12, test: g => won(g) && g.dares.length >= 4 }, { id: 'shove', tell: 'Shove a stone sideways', amber: 3, need: 'marl', test: g => g.tally.shoves > 0 }, { id: 'loom', tell: 'Win The Loom', amber: 8, test: g => won(g) && g.stage === 9 }, { id: 'hollow', tell: 'Win Hollow Mountain', amber: 8, test: g => won(g) && g.stage === 10 }, { id: 'cut', tell: 'Tear down 8 webs in a run', amber: 3, test: g => g.tally.webs >= 8 }, { id: 'mark', need: 'glimmer', tell: 'Knock off 20 lit critters in a run', amber: 3, test: g => g.tally.lit >= 20 }, { id: 'crash', tell: 'Blow 8 critters into stone with the wind in a run', amber: 3, test: g => g.tally.crashed >= 8 }, { id: 'pinch', tell: 'Knock off 3 Pinchpaws in a run', amber: 3, test: g => g.tally.by.c >= 3 }, { id: 'special', tell: 'Win a special battle', amber: 4, test: g => won(g) && !!g.special }, { id: 'night', tell: 'Win Long Night', amber: 12, test: g => won(g) && g.stage === 5 }];

const rng = seed => { const f = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.at = () => seed; return f; };
const cell = (g, c, r) => g.cells[r] && g.cells[r][c];
const say = (g, t, d) => { g.events.push({ t, ...d }); };
const power = q => LEVEL[q.mate.level] * (q.stone ? 1 + .4 * q.stone.level : 1);

// What a mate's rank from earlier runs gives it. The rank is written on the mate when it is placed, so a run put away keeps it. None in score runs, special battles, the lesson or with Bare hands.
const gain = m => Ranks.strength(m.rk), body = m => Math.round(MATES[m.kind].hp * (1 + .6 * (m.level - 1)) * gain(m));
function start(stage = 0, up = {}, seed = 1, dares = [], kit = {}) {
  if (kit.trial) { up = { ...TRIAL.up }; dares = []; seed = 4100 + stage; kit = { trial: true, heroic: true, team: TRIAL.teams[STAGES[stage].map], power: TRIAL.power }; }
  if (dares.includes('bare')) up = Object.fromEntries(Object.entries(up).filter(([k]) => !SHOP.some(o => o.id === k)));
  if (kit.special) dares = [];
  const full = dares.includes('one') ? 1 : LIGHTS + (up.keeper || 0), g = { stage, up, trial: !!kit.trial, special: kit.special === Climb.ID ? Climb.ID : kit.special === 2 && ENCORES[stage] ? 2 : kit.special === Thirds.ID && Thirds.THIRDS[stage] ? Thirds.ID : !!kit.special, gift: null, giftAt: 0, bag: [], score: 0, team: kit.team || null, bring: kit.power || 'rockfall', endless: !!kit.endless, heroic: !!kit.heroic, rank: Math.min(Ranks.most, +kit.heroic || 0), ranks: kit.trial || kit.special || dares.includes('bare') ? {} : { ...kit.ranks }, gear: kit.trial || kit.special || dares.includes('bare') ? {} : { ...kit.gear }, firm: !!kit.firm, sore: !!kit.sore, dug: 0, steam: { t: 15, cols: [], last: [] }, webs: [], loom: { t: 12, aim: null }, keep: {}, rest: REST, offer: null, theme: null, list: '', bug: null, bugAt: 0, rand: rng(seed), time: 0, ...(kit.trial ? { lane: rng(seed + 1), sky: rng(seed + 2), luck: rng(seed + 10) } : {}), coins: 220 + 30 * (up.purse || 0), lights: full, full, dares, drive: 0, driveCost: 60, wind: { t: 16, dir: 0, row: 0 }, wave: 0, queue: [], gap: 3.5, charge: 0, over: null,
    critters: [], rocks: [], shots: [], events: [], nextId: 1, seen: {}, leaks: [], hold: false, only: null, spot: null, lesson: null, shoveAt: 0, tally: { by: {}, shoves: 0, webs: 0, lit: 0, off: 0, best: 0, stones: 0, chosen: 0, bugs: 0, cooked: 0, pairs: [], kicks: 0, pulls: 0, song: 0, tops: 0, slam: 0, drives: 0, thawed: 0, high: false, coins: 0 },
    cells: MAPS[STAGES[stage].map].ledges.map((row, r) => [...row].map((ch, c) => ch === '#' ? { c, r, mate: null, stone: null } : null)) };
  if (kit.long !== false && !g.endless && !g.special && !g.heroic && !g.trial && Longer.has(stage)) g.long = 1;
  if (plan(g).shelves) g.shelves = Shelves.make(plan(g).shelves); if (plan(g).rests) { g.rest = plan(g).rests; g.coins += plan(g).purse; } if (g.endless) g.brisk = 1; if (g.bring === 'rope') g.rope = Wreck.make();
  if (plan(g).gift) { g.gift = { 0: 2, 2: 1, 1: 1 }; g.giftAt = plan(g).gift; } if (plan(g).dark) g.dark = g.rich = true;
  for (const [c, r, look, level = 1] of plan(g).stones || []) g.cells[r][c].stone = newStone(g, look, level, level); if (plan(g).glow || plan(g).hollow) g.dark = true;
  for (let i = 0; i < (up.friends || 0); i++) { const open = g.cells.slice(1, 4).flat().filter(q => q && !q.stone), q = open[Math.floor(g.rand() * open.length)]; q.stone = newStone(g, [1, 3, 2][i], 1, 1); }
  return g;
}
const newStone = (g, look, level, mateLevel) => { const max = (look === 1 ? 260 : 140) * (1 + .5 * (level - 1)) * (1 + .3 * (mateLevel - 1)) * (1 + .4 * (g.up.stone || 0)); return { look, level, hp: max, max, born: g.time, hurt: 9, act: 9, wait: BEAT * 4 }; };
const has = (g, kind) => !(kind === 3 && (g.dares && g.dares.includes('nopip') || g.special && (plan(g).bugs || plan(g).gift))) && (!MATES[kind].key || !!g.up[MATES[kind].key]) && (!g.team || g.team.includes(kind));
// Why a mate can't go here, in words for the player; an empty string means it can.
const count = (g, f) => g.cells.flat().filter(q => q && q.mate && f(q.mate.kind)).length, fights = kind => !!MATES[kind].fights;
const soil = (g, q) => (MATES[3].power + 2 * (g.up.roots || 0)) * power(q) * (q.r < LOW ? 1.5 : 1) * (q.mate.level === 3 && q.mate.path === 1 ? best(g).patch : 1);
// The two best Pips grow in full. Any others share thinner soil, so a farm of four can't outrun the tower.
// Heroic has three ranks, each opened by winning the one before. The second tires Pip's soil: after so many coins in a wave Pips grow a quarter, until the next wave starts. The third adds to that.
const HERO_PAY = 10, RANKS = { soil: 300, tired: .25, grip: 1.25, pay: [0, HERO_PAY, 16, 24, ...Ranks.STORM_PAY] }, rankOf = g => g.heroic && !g.trial ? g.rank : 0, tired = g => rankOf(g) > 1 && g.dug >= RANKS.soil;
const PATCH = 2, THIN = .5, harvest = (g, q) => { const mine = soil(g, q), ahead = g.cells.flat().filter(o => o && o !== q && o.mate && o.mate.kind === 3 && (soil(g, o) > mine || soil(g, o) === mine && (o.r < q.r || o.r === q.r && o.c < q.c))).length; return Math.round(mine * (ahead < PATCH ? 1 : THIN) * (tired(g) ? RANKS.tired : 1)); };
const pipFull = g => count(g, k => k === 3) >= 2 * count(g, fights);   // each fighter can look after two Pips
// What a mate costs in this run. In Lucky dip it's free, if you have been given one.
const price = (g, kind) => g.gift ? 0 : plan(g).half ? MATES[kind].cost / 2 : MATES[kind].cost, HAND = 4;
function deal(g) { // the next free mate comes out of a shuffled bag of your team, so nobody is missing for long
  if (!g.gift || g.lesson || g.time < g.giftAt) return; g.giftAt = g.time + plan(g).gift; if (Object.values(g.gift).reduce((a, b) => a + b, 0) >= HAND) return;
  if (!g.bag.length) g.bag = MATES.map((m, k) => k).filter(k => k !== 7 && k !== 10 && has(g, k)).concat(0, 2); const kind = g.bag.splice(Math.floor(g.rand() * g.bag.length), 1)[0]; g.gift[kind] = (g.gift[kind] || 0) + 1; say(g, 'gift', { kind });
}
function whyNot(g, kind, c, r) {
  if (g.over || g.treasure || !has(g, kind)) return 'Not now';
  if (g.only && !g.only.includes(kind)) return 'Follow the lesson for now';
  if (kind === 3 && !g.only && pipFull(g)) return count(g, fights) ? 'Two Pips for each fighter. Add a Tuff or Pebble first' : 'Pip can’t fight. Place Tuff or Pebble first';
  if (g.gift && !g.gift[kind]) return 'Wait until another one arrives';
  if (g.coins < price(g, kind)) return 'Not enough coins yet';
  if (c === undefined) return ''; const q = cell(g, c, r); if (!q || q.mate) return 'Choose an empty ledge'; return g.spot && (g.spot[0] !== c || g.spot[1] !== r) ? 'Use the glowing ledge' : '';
}
const canPlace = (g, kind, c, r) => !whyNot(g, kind, c, r);
// Can anything on the tower hit what climbs this column?
// Marl guards the columns its rocks reach: along its ledge as far as the first gap.
const rolls = (g, q, c) => { for (let i = q.c; ; i += Math.sign(c - q.c)) { if (i === c) return true; if (!cell(g, i, q.r)) return false; } };
const guarded = (g, c, flying) => g.cells.flat().some(q => q && q.mate && (q.mate.kind === 2 && Math.abs(q.c - c) <= 2 || (q.mate.kind === 4 || q.mate.kind === 5) && Math.abs(q.c - c) <= 1 || !flying && q.mate.kind === 8 && Math.abs(q.c - c) <= 1 || !flying && q.mate.kind === 9 && rolls(g, q, c) || !flying && q.mate.kind === 0 && (q.c === c || extra(g).lone && paired(q, 'slide') && Math.abs(q.c - c) === 1 || Math.abs(q.c - c) <= (q.r < LOW ? 2 : q.mate.level === 3 && !q.mate.path ? 1 : 0))));
function place(g, kind, c, r) {
  if (!canPlace(g, kind, c, r)) return false;
  const M = MATES[kind], q = cell(g, c, r); (g.tally.placed ||= {})[kind] = 1; g.coins -= price(g, kind); if (g.gift) g.gift[kind]--;
  if (plan(g).loose && !q.stone) q.stone = { ...newStone(g, kind, 1, 1), own: true };
  q.mate = { kind, level: 1, hp: M.hp, max: M.hp, wait: BEAT * Math.min(2, M.every), act: 9, hurt: 9, born: g.time, spent: price(g, kind), nap: plan(g).nap }; if (g.ranks && g.ranks[kind] && !g.lesson) { q.mate.rk = g.ranks[kind]; q.mate.hp = q.mate.max = body(q.mate); } say(g, 'place', { c, r, kind, raised: q.stone ? q.stone.level : 0 }); { const p = pairFor(kind, q); if (p) { if (!g.tally.pairs.includes(p.id)) g.tally.pairs.push(p.id); say(g, 'pair', { c, r, id: p.id }); } } if (q.stone && q.stone.level === 3) g.tally.high = true; return true;
}
const CROWD = 40, grown = g => g.cells.flat().filter(q => q && q.mate && q.mate.level === 3).length, upCost = (m, g) => m.level < 3 ? MATES[m.kind].up[m.level - 1] + (g && m.level === 2 ? CROWD * grown(g) : 0) : 0;
function upgrade(g, c, r, path = 0) { // path picks one of the two choices at level 3
  const q = cell(g, c, r), m = q && q.mate, cost = m && upCost(m, g); if (!cost || g.coins < cost || g.over) return false;
  const spied = g.critters.filter(k => k.type === 'B' && marked(g, k).some(o => o.q === q && !o.safe)); g.coins -= cost; m.level++; if (m.level === 3) { m.path = path ? 1 : 0; g.tally.tops++; } m.max = m.rk ? body(m) : MATES[m.kind].hp * (1 + .6 * (m.level - 1)); m.hp = m.max; m.nap = plan(g).nap; if (!g.trial) m.fresh = g.time; say(g, 'upgrade', { c, r, level: m.level, kind: m.kind, path: m.path }); if (g.critters.some(k => CRITTERS[k.type].frost && marked(g, k).some(o => o.q === q && !o.safe))) say(g, 'frosty', {}); const eluded = spied.filter(k => !marked(g, k).some(o => o.q === q)); if (eluded.length) { for (const k of eluded) k.gaze = TELL.B; say(g, 'dodge', { c, r }); } return true;
}
// ---------- one champion a run ----------
// From wave 5 a level 3 mate can be made champion, one at a time. It keeps its level 3 choice and works "fast" times as fast. Thrum has nothing to hurry but others, so its beat is "drum" times as strong instead. Fern only pricks what bites it, so three times as fast did nothing for most of a tower: as champion its thorns reach everything within "thorns" ledges.
// When it turns to stone, beaten or not, it leaves level 3 stone and another may be made at the same price. Not in the lesson or a score run.
const CHAMPION = { cost: 400, from: 5, fast: 3, drum: 2, thorns: 1.5 };
const champion = g => g.cells.flat().find(q => q && q.mate && q.mate.champ) || null;
const canCrown = (g, c, r) => { const q = cell(g, c, r); return !g.over && !g.trial && !g.lesson && g.wave >= CHAMPION.from && g.coins >= CHAMPION.cost && !!q && !!q.mate && q.mate.level === 3 && !champion(g) && !Shelves.champ(g); };
function crown(g, c, r) {
  if (!canCrown(g, c, r)) return false; const m = cell(g, c, r).mate; g.coins -= CHAMPION.cost; m.champ = 1; m.hp = m.max; m.nap = plan(g).nap; m.fresh = g.time; g.tally.champs = (g.tally.champs || 0) + 1; say(g, 'crown', { c, r, kind: m.kind, path: m.path }); return true;
}
// A slam nobody chose: an Echo or a Grudge.
function blast(g, c, r, d, why) { const chain = { n: 0 }, near = g.critters.filter(k => !k.fall && Math.hypot(k.x - c, k.y - r - .3) < SLAM + .3 * kept(g, 'slam')); say(g, 'slam', { c, r, n: near.length, key: chain, why }); hollow.lit(() => { for (const k of near) { hurt(g, k, d, true, chain); if (!k.fall && !k.boss) k.y = Math.max(-.5, k.y - .5); k.slow = 1.2; } }); }
function echoes(g) { if (!g.echo || !g.echo.length) return; for (const o of g.echo) if ((o.t -= DT) <= 0) blast(g, o.c, o.r, o.d, 'echo'); g.echo = g.echo.filter(o => o.t > 0); }
// A beaten mate leaves level one stone. Done on purpose, the stone is stronger and the mate goes out with a slam.
function petrify(g, c, r, why = 'beaten') {
  const q = cell(g, c, r), m = q && q.mate; if (!m) return false; const chosen = why === 'chosen', eyes = chosen && plan(g).bounce ? g.critters.filter(k => k.small && foretell(g, k) === q) : [];
  const level = Math.min(3, Math.max((q.stone ? q.stone.level : 0) + 1, chosen || m.champ ? 1 + m.level : 1 + kept(g, 'rise')));
  q.stone = { ...newStone(g, m.kind, level, m.level), mine: chosen }; if (plan(g).wake) Object.assign(q.stone, { wake: plan(g).wake, was: m.level, path: m.path, spent: m.spent }); q.mate = null; g.tally.stones++; say(g, 'stone', { c, r, why, level, look: m.kind, ...(m.champ ? { champ: true } : {}) });
  if (!chosen && kept(g, 'grudge')) blast(g, c, r, 20 * LEVEL[m.level] * gain(m) * toughness(g) ** .35, 'grudge');
  if (chosen) {
    if (kept(g, 'echo')) (g.echo ||= []).push({ c, r, t: BEAT, d: 34 * LEVEL[m.level] * gain(m) * (1 + .4 * (g.up.mason || 0)) * (1 + .4 * kept(g, 'slam')) * Math.sqrt(toughness(g)) });
    g.tally.chosen++; const near = g.critters.filter(k => !k.fall && Math.hypot(k.x - c, k.y - r - .3) < SLAM + .3 * kept(g, 'slam')), chain = { n: 0, slam: near.length > 1 }; g.tally.slam = Math.max(g.tally.slam, near.length); if (chain.slam) { chain.slam = false; loosen(g, chain); chain.slam = true; } say(g, 'slam', { c, r, n: near.length, key: chain }); for (const w of g.webs) if (Math.hypot(w.c - c, w.r - r - .3) < SLAM + .3 * kept(g, 'slam')) tear(g, w, 9);
    // A slam knocks critters down a row, except those a coming gust is about to throw into stone: they stay in its way.
    const aimed = new Set(g.trial ? [] : flung(g).filter(f => f.stone).map(f => f.k)), was = g.tally.off; stare(g, eyes, chain); hollow.lit(() => { for (const k of near) { snip(g, k, chain); hurt(g, k, 34 * LEVEL[m.level] * gain(m) * (1 + .4 * (g.up.mason || 0)) * (1 + .4 * kept(g, 'slam')), true, chain); if (!k.fall && !k.boss && !aimed.has(k)) k.y = Math.max(-.5, k.y - .7); k.slow = 1.2; } }); g.tally.slammed = (g.tally.slammed || 0) + g.tally.off - was;
    runOn(g, c, r, 34 * LEVEL[m.level] * gain(m) * (1 + .4 * (g.up.mason || 0)) * (1 + .4 * kept(g, 'slam')), chain);
  }
  return true;
}
// In a battle where stares bounce, a mate you turn to stone while a small Stonegaze has it marked sends the stare back.
function stare(g, eyes, chain) { for (const k of eyes) { if (k.fall) continue; say(g, 'bounced', { x: k.x, y: k.y }); hurt(g, k, k.max * plan(g).bounce, true, chain); k.aim = null; k.gaze = 6.5; } }
// In a battle on threads, a slam cuts the thread of whatever it hits, which loses this share of a full grip on top of the slam.
function snip(g, k, chain) { const S = plan(g); if (!S.threads || k.fall || k.rush || k.boss) return; k.snapped = true; hurt(g, k, k.max * (S.snip || 0), true, chain); }
// ---------- a slam runs along touching stone ----------
// A slam you choose passes to every stone touching it (beside, above or below), then on to the next, hitting harder at each step. Each stone then rests. Not in score runs.
// "share" is the first answer's part of the slam, "grow" what each further step adds to it, "step" the seconds between stones and "rest" the seconds before a stone can answer again.
const CHAIN = { share: .5, grow: 1, step: .16, rest: 20, push: .25 };
// The stones that would answer a slam here: how many steps away each is, and which ledge passes it on.
function answers(g, c, r) {
  const seen = new Set([c + ',' + r]), out = []; let edge = [{ c, r }];
  for (let n = 1; edge.length; n++) { const next = []; for (const o of edge) for (const [a, b] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) { const q = cell(g, o.c + a, o.r + b); if (!q || !q.stone || q.stone.rest > 0 || seen.has(q.c + ',' + q.r)) continue; seen.add(q.c + ',' + q.r); next.push({ c: q.c, r: q.r, n, from: [o.c, o.r] }); } out.push(...next); edge = next; }
  return out;
}
function runOn(g, c, r, d, key) {
  if (g.trial) return; const list = answers(g, c, r), rest = plan(g).rest || CHAIN.rest; cell(g, c, r).stone.rest = rest; if (!list.length) return; for (const o of list) { o.t = o.n * CHAIN.step; cell(g, o.c, o.r).stone.rest = rest; }
  (g.runs ||= []).push({ d: d * CHAIN.share * (plan(g).run || 1), key, list, done: 0 }); say(g, 'run', { c, r, list });
}
function running(g) {
  if (!g.runs || !g.runs.length) return;
  for (const o of g.runs) for (const a of o.list) {
    if (a.t <= 0 || (a.t -= DT) > 0) continue; a.t = 0; const q = cell(g, a.c, a.r); if (!q || !q.stone) continue; const was = g.tally.off, aimed = new Set(flung(g).filter(f => f.stone).map(f => f.k)), near = g.critters.filter(k => !k.fall && Math.hypot(k.x - a.c, k.y - a.r - .3) < SLAM); q.stone.act = 0; g.tally.run = Math.max(g.tally.run || 0, ++o.done);
    say(g, 'answer', { c: a.c, r: a.r, n: o.done, far: a.n, hit: near.length, key: o.key }); for (const w of g.webs) if (Math.hypot(w.c - a.c, w.r - a.r - .3) < SLAM) tear(g, w, 9);
    hollow.lit(() => { for (const k of near) { snip(g, k, o.key); hurt(g, k, o.d * (1 + CHAIN.grow * (a.n - 1)), true, o.key); if (!k.fall && !k.boss && !aimed.has(k)) k.y = Math.max(-.5, k.y - CHAIN.push); k.slow = 1.2; } }); g.tally.slammed = (g.tally.slammed || 0) + g.tally.off - was;
  }
  g.runs = g.runs.filter(o => o.list.some(a => a.t > 0));
}
// ---------- sliding stone ----------
// With Marl on the tower, bare stone can be shoved one ledge sideways. It hits whatever is in the way. Shoved into a gap, it falls and flattens the column.
const SHOVE = 4, marls = g => g.cells.flat().filter(q => q && q.mate && q.mate.kind === 9 && !(q.mate.ice > 0));
function canShove(g, c, r, dir) { const q = cell(g, c, r), to = c + dir; if (g.over || g.lesson || !q || !q.stone || q.mate || g.time < g.shoveAt || !marls(g).length || to < 0 || to >= COLS) return false; const o = cell(g, to, r); return !o || !o.mate && !o.stone; }
function shove(g, c, r, dir) {
  if (!canShove(g, c, r, dir)) return false; const q = cell(g, c, r), o = cell(g, c + dir, r), s = q.stone, strong = marls(g).some(m => m.mate.level === 3 && m.mate.path === 1), chain = { n: 0 }, d = 40 * might(s) * (strong ? 2 : 1) * (1 + .4 * (g.up.mason || 0)); q.stone = null; g.shoveAt = g.time + SHOVE; g.tally.shoves++;
  const near = g.critters.filter(k => !k.fall && k.type !== 'm' && Math.min(Math.abs(k.x - c), Math.abs(k.x - c - dir)) < .6 && k.y > r - .5 && k.y < r + .8); say(g, 'shove', { c, r, dir, strong, drop: !o, look: s.look, key: chain }); for (const w of g.webs) if (w.r === r && (w.c === c || w.c === c + dir)) tear(g, w, 9);
  for (const k of near) { hurt(g, k, d, true, chain); if (!k.fall) k.slow = 1.2; }
  if (o) { o.stone = s; s.act = 0; } else g.rocks.push({ x: c + dir, y: r + .3, v: 2, d: d * 1.6, met: {}, big: 5, keep: true, chain, stone: true });
  return true;
}
// A gale that moves stone: bare stone slides one ledge along, or drops down a gap, and hits whatever is there.
function drift(g, c, r, dir) {
  const q = cell(g, c, r), to = c + dir; if (!q || !q.stone || q.mate || to < 0 || to >= COLS) return; const o = cell(g, to, r); if (o && (o.mate || o.stone)) return;
  const s = q.stone, chain = { n: 0 }, d = 40 * might(s) * toughness(g) ** .8 * plan(g).slide, near = g.critters.filter(k => !k.fall && k.type !== 'm' && Math.min(Math.abs(k.x - c), Math.abs(k.x - to)) < .6 && k.y > r - .5 && k.y < r + .8); q.stone = null;
  say(g, 'shove', { c, r, dir, strong: false, drop: !o, look: s.look, key: chain, wind: true }); for (const k of near) { hurt(g, k, d, true, chain); if (!k.fall) k.slow = 1.2; }
  if (o) { o.stone = s; s.act = 0; } else g.rocks.push({ x: to, y: r + .3, v: 2, d: d * 1.6, met: {}, big: 5, keep: true, chain, stone: true });
}
const hollow = dim({ COLS, ROWS, DT, say, plan }), siege = besiege({ cell, say, hurt, spawn, lit: f => hollow.lit(f), CRITTERS, ROWS, DT }), tricks = make({ cell, say, hurt, might, toughness, plan, COLS, DT });
const SLAM = 1.8, carveCost = s => s.level < 3 ? 70 * s.level : 0;
function carve(g, c, r) { // coins make a stone stronger
  const q = cell(g, c, r), s = q && q.stone, cost = s && carveCost(s); if (!cost || g.coins < cost || g.over) return false;
  g.coins -= cost; q.stone = { ...newStone(g, s.look, s.level + 1, 1), wait: s.wait, mine: s.mine }; if (q.mate && q.stone.level === 3) g.tally.high = true; say(g, 'carve', { c, r, level: q.stone.level }); return true;
}
// ---------- pairs: some mates do something extra on a particular mate's stone ----------
const PAIRS = [{ id: 'slide', mate: 0, stone: 0, name: 'Rockslide', tell: 'drops boulders down the busier column beside it as well' }, { id: 'lucky', mate: 2, stone: 3, name: 'Lucky shots', tell: 'critters it knocks off pay extra' }, { id: 'scorch', mate: 5, stone: 1, name: 'Burning thorns', tell: 'burns much harder, and the thorns set critters alight' },
  { id: 'bell', mate: 7, stone: 4, name: 'Booming bell', tell: 'every drumbeat slows the critters around it' }, { id: 'hook', mate: 8, stone: 6, name: 'Hook and boot', tell: 'kicks critters from two columns away' }, { id: 'rope', mate: 6, stone: 5, name: 'Hot ropes', tell: 'whatever it pulls catches fire' }, { id: 'skittle', mate: 9, stone: 8, name: 'Skittles', tell: 'its rocks bounce critters back down a ledge' }, { id: 'eyes', mate: 2, stone: 10, name: 'Sharp eyes', tell: 'its shots light up whatever they hit' }];
// What the pairs add. Score runs keep the first set, so everyone's old scores still compare.
const EXTRA = [{ scorch: 1.6, lucky: 1, eyes: .35, secs: 1.6 }, { scorch: 2, lucky: 2, eyes: .45, secs: 2.2, lone: .35 }], extra = g => EXTRA[g.trial ? 0 : 1];
// Level 3 figures, evened out so that both choices are worth taking: how far Hard shove rings, how long Wide ring slows, what each Triple shot and Long shot does, and how much Power patch still grows. Score runs keep the old ones.
const TOP = [{ ring: RING, slow: 2.4, three: .75, far: .9, patch: .7 }, { ring: 2.2, slow: 1.8, three: .95, far: .75, patch: .85 }], best = g => TOP[g.trial ? 0 : 1];
const pairFor = (kind, q) => q && q.stone && !q.stone.own && PAIRS.find(p => p.mate === kind && p.stone === q.stone.look) || null, paired = (q, id) => { const p = q.mate && pairFor(q.mate.kind, q); return !!p && p.id === id; };
// ---------- steam on Kettle Peak ----------
// A column blows from the bottom. Its lowest stone is a plug: everything under the plug is cooked, everything above it is safe. With no stone the jet runs to the top, scalds the mates and lifts the critters.
const plugOf = (g, c) => { for (let r = 0; r < ROWS; r++) { const q = cell(g, c, r); if (q && q.stone) return q; } return null; };
// Toughness of second forms on each tower, in STAGES order, set so Heroic 2 and 3 stay about as hard as with first forms.
const SECOND = [.65, .8, 1.15, 1, 1, 1.1, 1.25, 1.2, 1.08, 1.1, 1.1];
const RISE = 1.1;   // how far Grumblepot's second form rides its own steam
function erupt(g, c) {
  const plug = plugOf(g, c), top = plug ? plug.r : ROWS, chain = { n: 0 }, was = g.tally.off; say(g, 'steam', { c, top, plug: !!plug, key: chain });
  for (const k of g.critters.slice()) { if (k.fall || k.rush || Math.abs(k.x - c) > .5) continue;
    if (plug && k.y < plug.r + .25) { hurt(g, k, 36 * toughness(g) ** .8 * (k.boss ? 2 : 1), true, chain); if (!k.fall) { k.slip = k.boss ? .5 : 1.6; k.slow = 1.5; k.to = null; } }
    else if (!plug) k.leap = Math.max(0, Math.min(k.boss ? k.second ? RISE : .5 : 1.7, 5.1 - k.y)); }
  for (let r = 0; r < top; r++) { const q = cell(g, c, r), m = q && q.mate; if (m && m.kind !== 5) { hitCell(g, q, m.max * .45); say(g, 'scald', { c, r }); } }
  if (plug && plan(g).cork && plug.stone.mine) say(g, 'sideways', { c, top });
  if (plug && plan(g).cork && plug.stone.mine) for (const k of g.critters.slice()) if (!k.fall && !k.rush && Math.abs(Math.abs(k.x - c) - 1) < .5 && k.y < plug.r + .25) { hurt(g, k, 36 * toughness(g) ** .8 * plan(g).cork, true, chain); if (!k.fall && !k.boss) { k.slip = 1; k.slow = 1.5; k.to = null; } }
  if (plug) { g.tally.cooked += g.tally.off - was; hitCell(g, plug, plug.stone.max * .15); }
}
function boiling(g) {
  const S = plan(g), w = g.steam; if (!S.steam || g.lesson) return; w.t -= DT;
  if (S.march && w.t <= 3.5 && !w.cols.length) { w.cols = [w.last.length ? (w.last[0] + 1) % COLS : 0]; say(g, 'steamwarn', { cols: w.cols }); }
  if (w.t <= 3.5 && !w.cols.length) { const open = [0, 1, 2, 3, 4].filter(c => !w.last.includes(c)); while (w.cols.length < (g.endless && g.wave > 9 ? 2 : S.jets)) w.cols.push(open.splice(Math.floor((g.sky || g.rand)() * open.length), 1)[0]); say(g, 'steamwarn', { cols: w.cols }); }
  if (w.t > 0) return; for (const c of w.cols) erupt(g, c); w.last = w.cols; w.cols = []; w.t = g.endless ? Math.max(9, S.steam - g.wave * .3) : S.steam;
}

// ---------- webs in the Webwood ----------
// A web hangs across one column. It catches boulders dropped from above, and swings critters into the weaker column beside it, once each.
// Heavy things tear it: boulders, rolling rocks, falling critters, slams and powers. Cinder burns it. It can't hang where there is stone.
const WEB = { hp: 3, life: 18 }, tear = (g, w, n) => { if (w.hp <= 0) return; w.hp -= n; w.hurt = 0; if (w.hp <= 0) { g.tally.webs++; say(g, 'torn', { c: w.c, r: w.r, dir: w.dir }); } };
const strength = (g, c) => g.cells.flat().reduce((t, q) => t + (q && q.mate && fights(q.mate.kind) ? power(q) * (q.c === c ? 1 : Math.abs(q.c - c) === 1 ? .35 : 0) : 0), 0);
function webSpot(g, over) { // over: hang it above this critter if there is room, otherwise across your strongest column
  let best = null, top = -1e9; const s = [0, 1, 2, 3, 4].map(c => strength(g, c)), stone = (c, r) => { const q = cell(g, c, r); return q && q.stone; };
  if (over) { const c = Math.round(over.x), r = Math.floor(over.y) + 2, dir = c === 0 ? 1 : c === COLS - 1 ? -1 : s[c + 1] < s[c - 1] ? 1 : -1; if (r > 0 && r < ROWS && !stone(c, r)) return { c, r, dir }; }
  for (let c = 0; c < COLS; c++) for (const dir of [-1, 1]) for (const r of [1, 2, 3]) { const to = c + dir; if (to < 0 || to >= COLS || stone(c, r) || stone(to, r) || g.webs.some(w => w.c === c || w.c === to && w.r === r)) continue; const v = s[c] - s[to] + g.rand() * 1.2; if (v > top) { top = v; best = { c, r, dir }; } }
  return best;
}
function hang(g, aim) { if (!aim) return; g.webs = g.webs.filter(w => w.c !== aim.c); g.webs.push({ ...aim, id: g.nextId++, hp: WEB.hp, t: WEB.life, born: g.time, hurt: 9 }); say(g, 'web', aim); }
function weaving(g) {
  const S = plan(g), l = g.loom; for (const w of g.webs) { w.t -= DT; w.hurt += DT; } g.webs = g.webs.filter(w => w.hp > 0 && w.t > 0); if (!S.web || g.lesson) return;
  if (!g.wave || g.critters.some(k => k.type === 'W' && !k.fall)) { l.aim = null; l.t = Math.max(l.t, 5); return; } l.t -= DT;
  if (l.t <= 2.5 && !l.aim) { l.aim = webSpot(g); if (l.aim) say(g, 'webwarn', l.aim); }
  if (l.t <= 0) { hang(g, l.aim); l.aim = null; l.t = g.endless ? Math.max(8, S.web - g.wave * .3) : S.web; }
}
// The second Loomlegs swings into the next column along the web it has just hung, unless stone stands there.
function swing(g, k) { const a = k.aim, c = Math.round(k.x); return k.second && a && a.c === c && !k.push && !(cell(g, c + a.dir, Math.floor(k.y + .2)) || {}).stone && c + a.dir >= 0 && c + a.dir < COLS ? a.dir : 0; }
function knit(g, k) { // Loomlegs hangs a web of its own every few seconds
  k.gaze -= DT; if (k.gaze <= 2 && !k.aim) { k.aim = webSpot(g, k); if (k.aim) say(g, 'webwarn', k.aim); }
  if (k.gaze <= 0) { const to = swing(g, k); hang(g, k.aim); if (to) { k.push = to; k.to = null; k.biting = false; } k.aim = null; k.gaze = 6; }
}

const DRIVE = 7.5, canDrive = g => !g.over && !g.lesson && !g.drive && g.wave > 3 && g.coins >= g.driveCost;
function overdrive(g) { if (!canDrive(g)) return false; g.coins -= g.driveCost; g.driveCost += 30; g.drive = DRIVE + 3 * (g.up.drum || 0); g.tally.drives++; say(g, 'drive', {}); return true; }
// ---------- cold ----------
const warm = (g, q) => !!q.stone || g.cells.flat().some(o => o && Math.abs(o.c - q.c) < 2 && Math.abs(o.r - q.r) < 2 && (o.mate && o.mate.kind === 5 || o.stone && o.stone.look === 5));
function freezeRow(g, r, secs) { for (const q of g.cells[r]) if (q && q.mate) { if (warm(g, q)) say(g, 'warm', { c: q.c, r }); else { q.mate.ice = secs; say(g, 'freeze', { c: q.c, r }); } } }
function thaw(g, c, r) { const q = cell(g, c, r); if (!q || !q.mate || !(q.mate.ice > 0)) return false; q.mate.ice = 0; g.tally.thawed++; say(g, 'thaw', { c, r }); return true; }
// Where the coming gust will throw each critter: the ledge beside it, and whether stone is waiting there. Rows are where they will be when it blows.
const swept = (g, k, t) => Math.floor(k.y + (k.biting || k.held > 0 ? 0 : k.speed * (k.slow > 0 ? .45 : 1) * Math.max(0, t)) + .2);
function flung(g) {
  const w = g.wind; if (!w.dir) return []; return g.critters.filter(k => !k.fall && !k.boss && !k.rush && k.type !== 'm').map(k => ({ k, r: swept(g, k, w.t), c: Math.round(k.x) + w.dir })).filter(f => f.r >= w.row && f.r < w.row + w.rows && f.c >= 0 && f.c < COLS).map(f => { const q = cell(g, f.c, f.r); return { ...f, stone: !!(q && q.stone) }; });
}
// Ordinary gusts look for a crowd, so there is somebody to throw. Score runs keep the old gusts, so their medal marks still hold.
function crowded(g, row, rows) {
  let best = row, top = 0; const at = g.critters.filter(k => !k.fall && !k.boss && !k.rush && k.type !== 'm').map(k => swept(g, k, 3));
  for (let i = 0; i <= ROWS - rows; i++) { const r = (row + i) % (ROWS - rows + 1), n = at.filter(a => a >= r && a < r + rows).length; if (n > top) { top = n; best = r; } } return best;
}
function weather(g) {
  const S = plan(g), w = g.wind; if (!S.wind || g.lesson) return; w.t -= DT;
  if (w.t <= 3 && !w.dir) { const sky = g.sky || g.rand; w.dir = sky() < .5 ? -1 : 1; w.row = Math.floor(sky() * (ROWS - S.rows + 1)); if (!g.trial) w.row = crowded(g, w.row, S.rows); w.rows = S.rows; say(g, 'windwarn', { dir: w.dir, row: w.row, rows: S.rows }); }
  if (w.t > 0) return;
  // Stone in the way stops a critter dead, and it hurts. So stone on the far side of a crowd turns the wind into a weapon.
  const chain = { n: 0 }; for (const k of g.critters.slice()) { const r = Math.floor(k.y + .2), c = Math.round(k.x) + w.dir, q = cell(g, c, r); if (k.fall || k.boss || k.rush || r < w.row || r >= w.row + S.rows || c < 0 || c >= COLS) continue; if (!(q && q.stone)) { k.push = w.dir; k.to = null; } else if (k.type !== 'm' && !g.trial) { g.tally.crashed = (g.tally.crashed || 0) + 1; say(g, 'crash', { x: k.x + w.dir * .4, y: k.y, dir: w.dir }); hurt(g, k, BLOWN * (S.crash || 1) * toughness(g) ** .8, true, chain); if (!k.fall) k.slow = 1.5; } }
  if (S.slide) for (let r = w.row; r < w.row + S.rows; r++) for (let i = 0; i < COLS; i++) drift(g, w.dir > 0 ? COLS - 1 - i : i, r, w.dir);
  if (!S.mild) for (let r = w.row; r < w.row + S.rows; r++) freezeRow(g, r, 5);
  say(g, 'gust', { dir: w.dir, row: w.row, rows: S.rows }); w.dir = 0; w.t = g.endless ? Math.max(10, S.wind - g.wave * .4) : S.wind;
}
const canUnleash = g => g.rope ? Wreck.ready(g) : g.charge >= 1 && !g.over && (g.bring !== 'song' || g.critters.some(k => k.rush && !k.fall) || g.cells.flat().some(q => q && q.stone));
// What a falling shelf needs from the rules.
const hanger = { say: (g, t, e) => say(g, t, e), hurt: (...a) => hollow.lit(() => hurt(...a)), tear: (...a) => tear(...a), toughness: g => toughness(g), tell: k => TELL[k.type] + .4, reel: (g, k, part) => reel(g, k, part) }, cutRope = (g, id) => Shelves.cut(g, id, hanger);
// What the wrecking stone needs from the rules.
const swinger = { say: (g, t, e) => say(g, t, e), hurt: (...a) => hollow.lit(() => hurt(...a)), tear: (...a) => tear(...a), toughness: g => toughness(g), boost: g => 1 + .3 * (g.up.quake || 0), winding: g => 1 + .3 * kept(g, 'spark'), reel: (g, k, part) => reel(g, k, part) };
function reel(g, k, part = 1) { if (g.trial || !(k.y > 0)) return; k.y = Math.max(0, k.y - FIGHT.knock * part * help(g) * FIGHT.tire ** (k.reels || 0)); k.reels = (k.reels || 0) + part; k.to = null; say(g, 'reel', { x: k.x, y: k.y }); }
function unleash(g, low) {
  if (g.rope) { const off = Wreck.free(g, swinger, low); if (off) hollow.flare(g); return off; }
  if (!canUnleash(g)) return false; const boost = 1 + .3 * (g.up.quake || 0), chain = { n: 0 }, all = g.critters.filter(k => !k.fall), was = g.tally.off; g.charge = 0; g.pouring = true; hollow.flare(g); say(g, g.bring, { chain }); for (const w of g.webs) tear(g, w, 9);
  for (const k of all) if (k.rush) hurt(g, k, 99, true, chain);
  if (g.bring === 'rockfall') for (const k of all) { hurt(g, k, 48 * boost, true, chain); if (!k.fall && !k.boss) k.y = Math.max(-.5, k.y - .8); }
  if (g.bring === 'flood') for (const k of all) { hurt(g, k, 20 * boost, true, chain); if (!k.fall) { k.slip = k.boss ? .8 : 3; k.to = null; k.slow = 4; } }
  if (g.bring === 'song') { for (const q of g.cells.flat()) if (q && q.stone) { q.stone.hp = q.stone.max; q.stone.act = 0; say(g, 'sing', { c: q.c, r: q.r }); for (const k of all) if (Math.hypot(k.x - q.c, k.y - q.r - .3) < SLAM) { hurt(g, k, 30 * might(q.stone) * boost, true, chain); k.slow = 1.5; } } g.tally.song = Math.max(g.tally.song, g.tally.off - was); }
  g.pouring = false; for (const k of all) if (k.boss && !k.fall) reel(g, k);
  return true;
}

// Every run opens with a pack already racing for the lanterns and the power ready. If the player waits too long the tower shakes them off by itself.
const RUSH = 7, RUSH_PAY = 10;
function rush(g) {
  const seen = { ...g.seen }; g.coins -= RUSH * RUSH_PAY; g.charge = 1; g.gap = 5.2;
  [2, 1, 3, 2, 0, 4, 2].forEach((c, i) => { const k = spawn(g, STAGES[g.stage].map === 1 ? 'x' : i % 3 === 1 ? 's' : STAGES[g.stage].map === 2 ? 'o' : 'n', c); k.rush = true; k.grip = k.max = 20; k.y = 1.1 - i * .3; k.speed = 1.02 + i * .03; }); g.events = g.events.filter(e => e.t !== 'new'); g.seen = seen; say(g, 'rush', {});
}
const SORE = .75;   // the boss of a tower that has already beaten you there comes back weaker
function spawn(g, type, c, luck = g.rand) {   // "luck" is how a score run gives everyone's critters the same pace
  const giant = type === 'N', champ = type === 'R', small = type === 'b'; if (giant) type = 'n'; if (small) type = 'B'; if (champ) type = 'r'; const leaper = type === 'J'; if (leaper) type = 'j'; const nudger = type === 'Q'; if (nudger) type = 'q'; const K = CRITTERS[type], tough = toughness(g),grip = K.grip * tough * (giant ? GIANT.grip : champ ? CHAMPS.grip : leaper ? NIGHT.grip : nudger ? TRICK.big.grip : small ? plan(g).small || SMALL.grip : 1);
  const k = { id: g.nextId++, type, x: c, y: -.7, grip, max: grip, speed: K.speed * (g.dares.includes('fast') ? 1.2 : 1) * (.94 + luck() * .12), boss: !!K.boss, push: 0, leap: 0, mend: 1, start: grip, wait: .4, slow: 0, held: 0, burn: 0, hit: 9, slip: 0, gaze: 5, fall: null, biting: false, to: null, side: luck() < .5 ? -1 : 1 };
  if (giant) { k.giant = true; k.speed *= GIANT.speed; } if (small) k.small = true; if (k.boss && g.endless) k.came = g.wave; if (champ) k.giant = 'ram'; if (leaper) k.giant = 'leap'; if (nudger) { k.giant = 'nudge'; k.speed *= TRICK.big.speed; } if (K.nudge) k.tries = TRICK.tries; if (K.pinch) { k.sack = 0; k.high = 0; } if (g.wave > 0 && g.wave < 3 && !g.trial) k.early = g.wave; if (k.boss && g.stage && !g.trial && !g.special && !g.endless && !g.heroic) { k.grip *= FIGHT.grip; k.max = k.start = k.grip; } if (g.sore && k.boss && !small) { k.grip *= SORE; k.max = k.start = k.grip; } if (k.boss && doubled(g, type)) { k.second = true; k.grip = k.max = k.start = grip * (rankOf(g) > 1 ? SECOND[g.stage] : 1); } if (k.boss && plan(g).bosses) { const [hold, pace] = plan(g).bosses[type]; k.grip = k.max = k.start = grip * hold; k.speed *= pace; } g.critters.push(k); const kind = small ? 'b' : type; if (!g.seen[kind]) { g.seen[kind] = 1; say(g, 'new', { type, small }); } if (K.crew) siege.enlist(g, k); return k;
}
// Heroic: tougher critters, an extra group each wave that hunts for open columns, and a boss at wave 5 as well as the end.
// Who climbs in the next two waves, in order of first appearance: [type, how many]. Endless makes its waves up as it goes, so it has no list.
function coming(g) { if (g.endless || g.lesson) return []; return [1, 2].map(n => g.wave + n).filter(w => w <= lastWave(g)).map(w => { const raw = waveOf(g, w), list = g.heroic ? heroicWave({ stage: g.stage, wave: w }, raw) : g.trial ? raw.replace(/ c+/g, '') : raw, n = new Map(); for (const t of list) if (CRITTERS[t] || t === 'N' || t === 'Q' || t === 'b') n.set(t, (n.get(t) || 0) + 1); return { wave: w, who: [...n] }; }); }
function heroicWave(g, list) { const map = STAGES[g.stage].map, w = g.wave; if (w > 1) list += ' !' + 'jiftj'[map].repeat(Math.min(4, 1 + Math.floor(w / 3))); return w === 5 && !/[BYZW]/.test(list) ? BOSS[map] + ' ' + list : list; }
// Three towers have a showpiece: something huge on the wall from wave 5. Three big tumbles or crowded slams work it loose, and then one tap brings it down on every critter, once a run. Not in Endless or a score run.
const SHOW = { from: 5, hits: 3 };
function loosen(g, chain) { const s = g.show; if (!s || !s.left || chain.slam || chain.show) return; chain.show = true; s.left--; say(g, 'loosen', { kind: s.kind, left: s.left }); }
const canBring = g => !!g.show && !g.show.left && !g.show.go && !g.over && !g.hold;
function bring(g) { if (!canBring(g)) return false; g.show.go = true; g.show.t = .35; say(g, 'bring', { kind: g.show.kind }); return true; }
function showpiece(g) {
  const s = g.show; if (!s || !s.go || (s.t -= DT) > 0) return; s.chain = s.chain || { n: 0, show: true }; const tough = toughness(g) ** .85, all = g.critters.filter(k => !k.fall && !k.rush);
  if (s.kind === 'boil') { const c = s.n = (s.n ?? -1) + 1; say(g, 'steam', { c, top: ROWS, key: s.chain, show: true }); for (const k of all) if (Math.abs(k.x - c) <= .5) { hurt(g, k, 85 * tough, true, s.chain); if (!k.fall) { k.slip = k.boss ? 1.5 : 4; k.slow = 4; k.to = null; } } s.t = .2; if (c < COLS - 1) return; }
  else { say(g, 'showfall', { kind: s.kind, n: all.length }); for (const k of all) { hurt(g, k, (s.kind === 'bell' ? 85 : 60) * tough, true, s.chain); if (!k.fall) { k.slip = k.boss ? 1.5 : 4; k.to = null; k.slow = 4; if (s.kind === 'snow' && !k.boss) (k.held = 3, k.knot = false); } } }
  g.tally.show = s.chain.n; g.show = null;
}
// A tower with finished mates draws giant Ramhorns ("R") on waves 6 to 9 of the first Heroic level: one for every three mates at level 3, two at most. They hunt for open columns and pay no more than any Ramhorn, so they don't feed the player.
// They answer strength, so a half-built tower hardly ever meets one. The second and third levels are left alone: their tired soil already keeps purses thin, and giants there cost up to three wins in ten. Not in score runs, special battles or Endless.
const CHAMPS = { from: 6, to: 9, per: 3, most: 2, grip: 4 };
const champs = g => rankOf(g) !== 1 || g.special || g.endless || g.wave < CHAMPS.from || g.wave > CHAMPS.to ? 0 : Math.min(CHAMPS.most, Math.floor(g.cells.flat().filter(q => q && q.mate && q.mate.level === 3).length / CHAMPS.per));
function startWave(g) {
  const lane = g.lane || g.rand; let at = 0, last = -1; g.wave++; const pack = herd(g, g.wave), near = pack ? HERD.near : plan(g).near || bunched(g); g.dug = 0; g.list = g.endless ? endlessWave(g, g.wave) : waveOf(g, g.wave); if (g.trial) g.list = g.list.replace(/ c+/g, ''); if (g.heroic) g.list = heroicWave(g, g.list) + ' !R'.repeat(champs(g)); const list = g.list.split(' '); if (!g.special && bugWave(g)) g.bugAt = g.time + (g.wave % 3 === 1 ? 5 : 2);
  for (let group of list) {
    const sneak = group[0] === '!'; if (sneak) { group = group.slice(1); at += 1.5; }   // "!" picks a column nothing guards, with a longer warning
    let c; do c = Math.floor(lane() * COLS); while (c === last); if (g.luck) last = c;   // in a score run the next column never depends on where an ambush went, or the columns after it would differ from player to player
     if (/[BYZWb]/.test(group)) c = 1 + Math.floor(lane() * 3); if (sneak) { const open = [0, 1, 2, 3, 4].filter(c => !guarded(g, c)), luck = g.luck && g.luck(); if (open.length) c = open[Math.floor((luck ?? g.rand()) * open.length)]; } if (!g.luck) last = c;
    say(g, 'warn', { c, wait: at, sneak, type: { N: 'n', R: 'r', J: 'j', Q: 'q', b: 'B' }[group[0]] || group[0], giant: 'NRJQ'.includes(group[0]), champ: group[0] === 'R', leaper: group[0] === 'J', small: group[0] === 'b' }); if (sneak) at += 2;
    for (const type of group) { g.queue.push({ at: g.time + 1.1 + at, type, c }); at += (type === 's' ? .42 : .75) * near; } at += Math.max(.7, 1.9 - g.wave * .1) * near;
  }
  const own = plan(g).show; if (own && !g.endless && !g.trial && g.wave === SHOW.from) { g.show = { kind: own, left: SHOW.hits, t: 0 }; say(g, 'show', { kind: own }); }
  g.gap = 13; say(g, 'wave', { n: g.wave, theme: g.endless ? g.theme : pack ? 'A pack' : null, next: herd(g, g.wave + 1) });
}
// Endless and the Boss Climb stop every few waves for a keepsake.
const stops = g => g.endless || !!plan(g).rests, doubled = (g, type) => rankOf(g) > 1 || !!plan(g).second && plan(g).second.includes(type);   // "doubled": does this boss come in its second form here?
const canSend = g => !g.over && !g.treasure && !g.lesson && g.wave > 0 && g.wave < lastWave(g) && !g.queue.length && !(stops(g) && g.wave >= g.rest);
const sendPay = g => 5 + Math.round(Math.max(0, g.gap) * 1.5);
function send(g) { if (!canSend(g)) return false; points(g, TRIAL.send * sendPay(g)); earn(g, sendPay(g)); startWave(g); return true; }
// Two helpers for the boss, and one more on the later stages, up the columns beside it.
function call(g, k) {
  if (k.called || k.small || !calls(g) && plan(g).call !== k.type) return; k.called = true; const type = CALLS[k.type], x = Math.round(k.x), cols = [x - 1, x + 1, x - 2, x + 2].filter(c => c >= 0 && c < COLS).slice(0, 2 + (g.stage % 3 > 1 ? 1 : 0));
  say(g, 'call', { x: k.x, y: k.y, type, boss: k.type }); cols.forEach((c, i) => { say(g, 'warn', { c, wait: .4 + i * .5, type }); g.queue.push({ at: g.time + 1.5 + i * .5, type, c }); }); g.queue.sort((a, b) => a.at - b.at);
}
function earn(g, n) { g.coins += n; g.tally.coins += n; }
const hoard = { say, earn, DT, ROWS }, tapThief = (g, x, y) => Treasure.tap(g, x, y, hoard);   // for treasure.js

// A boss fight always gives the player something to do. Each hit on a boss fills the power a little ("fill" is what a whole boss is worth), and a power knocks it back down by "knock" ledges, a little less each time ("tire") so that nobody can hold one there for ever. "grip" makes ordinary bosses after Dawn a little stronger, so that this help doesn't make the game easier for good players. Dawn's small boss gives half the fill ("small"). While a boss is in the top two rows, the power also fills by "rise" a second, because by then there may be nothing left to hit it with. Not in score runs.
const FIGHT = { fill: .6, knock: .8, hard: .3, tire: .75, grip: 1.05, small: .5, rise: .05 }, help = g => rankOf(g) > 1 ? FIGHT.hard : 1;   // Heroic 2 and 3 get only part of the help
const grand = { say, earn, hurt, light, toughness, lastWave, rankOf, CRITTERS, DT }, finisher = { pick: (g, i) => Finale.pick(g, i, grand), tap: g => Finale.tap(g, grand) };   // for finale.js
function hurt(g, k, d, heavy, chain) {
  if (k.fall || Finale.held(g, k)) return; const A = CRITTERS[k.type].armour; if (A && !heavy) d = Math.max(1, d - A);
  if (k.mark > 0) d *= 1 + k.glow; if (k.shove) d *= TRICK.weak; d *= hollow.through(g, k); const before = k.grip, K = CRITTERS[k.type]; k.grip -= d; k.hit = 0; if (k.boss && !g.trial && !g.pouring) g.charge = Math.min(1, g.charge + FIGHT.fill * (k.small ? FIGHT.small : 1) * help(g) * Math.min(d, Math.max(0, before)) / k.max * (1 + .3 * kept(g, 'spark')));
  if (k.boss) { const seg = k.max / 5; if (k.grip > 0 && Math.ceil(before / seg) > Math.ceil(k.grip / seg)) { k.slip = 1.3; if (K.frost) k.push = k.x < 1 ? 1 : k.x > COLS - 2 ? -1 : k.side; if (K.weave) { let to = Math.round(k.x); for (let c = Math.max(0, to - 2), e = Math.min(COLS - 1, to + 2); c <= e; c++) if (strength(g, c) < strength(g, to)) to = c; k.push = to - k.x; k.to = null; } const pay = k.small ? SMALL.slip : 25; earn(g, pay); say(g, 'slip', { x: k.x, y: k.y, pay }); if (k.grip <= seg * 2) call(g, k); } }
  if (K.temper && k.grip > 0) k.speed = Math.min(K.speed * 2.6, k.speed * 1.1);
  if (k.grip > 0) { if (heavy) say(g, 'thud', { x: k.x, y: k.y }); return; }
  if ((K.tether || plan(g).threads && !k.rush && !k.boss) && !k.snapped) { k.snapped = true; k.grip = k.max * (plan(g).regrip || .4); k.slip = 1.3; k.push = 0; k.to = null; k.biting = false; say(g, 'dangle', { x: k.x, y: k.y }); return; }
  if (Finale.due(g, k, grand)) return Finale.begin(g, k, chain, grand);
  chain = chain || { n: 0 }; chain.n++; if (chain.n === 3) loosen(g, chain);
  if (chain.n === 4 && !chain.slid && kept(g, 'slide')) { chain.slid = true; const more = { n: 0, slid: true }; say(g, 'slide', {}); for (let c = 0; c < COLS; c++) g.rocks.push({ x: c, y: ROWS - .1, v: 2, d: 30 * Math.sqrt(toughness(g)), met: {}, big: 3, chain: more }); }
  const times = Math.min(5, chain.n), pay = k.rush ? RUSH_PAY : Math.round(CRITTERS[k.type].pay * (k.giant === true ? GIANT.pay : k.small ? SMALL.pay : 1) * times * (g.rich ? 2 : 1) * (k.mark > 0 && k.bounty ? 2 : 1) * (1 + .2 * kept(g, 'purse'))); earn(g, pay);
  k.fall = { v: 2.6, dx: (g.rand() - .5) * .5, chain, met: {} }; k.biting = false;
  if (!k.rush) g.charge = Math.min(1, g.charge + (k.boss ? .5 : .045 + .015 * (times - 1)) * (1 + .3 * kept(g, 'spark'))); if (!k.rush) points(g, TRIAL.knock * CRITTERS[k.type].pay * times); g.tally.off++; if (k.boss && plan(g).rests) g.tally.down = [...Climb.down(g), { type: k.type, t: g.time }]; if (k.mark > 0) g.tally.lit++; if (!k.rush && !k.small) g.tally.by[k.type] = (g.tally.by[k.type] || 0) + 1; if (!k.rush) g.tally.best = Math.max(g.tally.best, chain.n);
  say(g, 'off', { x: k.x, y: k.y, type: k.type, chain: chain.n, pay, key: chain, rush: !!k.rush, big: !!k.giant });
  if (k.sack) { const back = Math.round(k.sack * PINCH.back); earn(g, back); say(g, 'sack', { x: k.x, y: k.y, pay: back }); k.sack = 0; }
  if (k.giant === true) for (let i = 0; i < GIANT.small; i++) { const o = spawn(g, 'n', Math.max(0, Math.min(COLS - 1, Math.round(k.x) + i - 1))); o.y = Math.max(-.5, k.y - .4); o.slip = .5; o.early = k.early; }
  if (K.burst) { const wide = plan(g).blast || 1, d = 20 * wide * toughness(g) ** .75; say(g, 'fizz', { x: k.x, y: k.y }); for (const o of g.critters.slice()) if (o !== k && !o.fall && !o.rush && Math.hypot(o.x - k.x, o.y - k.y) < 1.25 * wide) hurt(g, o, d, true, chain); for (const q of g.cells.flat()) if (q && q.mate && !q.stone && Math.hypot(q.c - k.x, q.r + .3 - k.y) < 1.1) hitCell(g, q, 14);
    if (plan(g).fuse) for (const q of g.cells.flat()) if (q && q.stone && !(q.stone.rest > 0) && Math.hypot(q.c - k.x, q.r + .3 - k.y) < 1.3) { const d = plan(g).fuse * toughness(g) ** .75; runOn(g, q.c, q.r, d / CHAIN.share, chain); blast(g, q.c, q.r, d, 'fuse'); } }
  if (K.shatter) for (const s of [-1, 1]) { const o = spawn(g, 'x', Math.max(0, Math.min(COLS - 1, Math.round(k.x) + s))); o.y = k.y; o.early = k.early; }
}

// How far a mate reaches, in ledges.
const reachOf = (m, g = {}) => m.kind === 2 ? m.level === 3 && m.path ? 3 : REACH : m.kind === 4 ? m.level === 3 ? m.path ? 2.5 : best(g).ring : RING : m.kind === 5 ? 1.75 : m.kind === 6 ? 2.4 : m.kind === 7 ? m.level === 3 && !m.path ? 2 : 1 : m.kind === 10 ? 2.8 : 0;
// The best drumbeat reaching this ledge. Beats don't add up.
let drums = [];
function drum(q) { let pace = 0, hard = 1; for (const o of drums) { const d = Math.max(Math.abs(o.c - q.c), Math.abs(o.r - q.r)), m = o.mate; if (!d) continue; if (m && m.kind === 7 && !(m.ice > 0) && d <= reachOf(m)) { pace = Math.max(pace, (.22 + .12 * m.level) * (o.stone ? 1 + .15 * o.stone.level : 1) * (m.champ ? CHAMPION.drum : 1) * (1 + Ranks.DRUM * (m.rk || 0))); if (m.level === 3 && m.path) hard = 1.3; } if (o.stone && o.stone.look === 7 && d <= 1) pace = Math.max(pace, .1 * might(o.stone)); } return { pace, hard }; }
// In a battle where stone wakes up, a mate comes back as it was, with its health full.
function wakes(g, q) { const s = q.stone, M = MATES[s.look], hp = M.hp * (1 + .6 * (s.was - 1)); q.stone = null; q.mate = { kind: s.look, level: s.was, path: s.path, hp, max: hp, wait: BEAT * Math.min(2, M.every), act: 9, hurt: 9, born: g.time, spent: s.spent }; say(g, 'wake', { c: q.c, r: q.r, kind: s.look }); }
function stoneActs(g, q) {
  const s = q.stone; s.hurt += DT; s.act += DT; if (s.rest > 0) s.rest -= DT; if (s.wake !== undefined && !q.mate && (s.wake -= DT) <= 0) { wakes(g, q); return; } s.wait -= DT * (g.drive ? 1.6 : 1) * (1 + drum(q).pace); if (s.wait > 0) return; s.wait = 0;
  if (s.look === 3) { const pay = Math.round(4 * might(s) * (q.r < LOW ? 1.5 : 1)); s.wait = BEAT * 10; s.act = 0; earn(g, pay); say(g, 'grow', { c: q.c, r: q.r, pay, stone: true }); }
  if (s.look === 9 && g.critters.some(k => !k.fall && k.type !== 'm' && k.y < q.r && Math.abs(k.x - q.c) < .5)) { s.wait = BEAT * 8; s.act = 0; g.rocks.push({ x: q.c, y: q.r - .1, v: 1, d: 14 * might(s), met: {}, big: 0, chain: { n: 0 } }); }
  if (s.look === 2) { const cy = q.r + .3, k = g.critters.filter(k => !k.fall && k.y > -.4 && Math.hypot(k.x - q.c, k.y - cy) < 1.7).sort((a, b) => b.y - a.y)[0]; if (k) { s.wait = BEAT * 4; s.act = 0; g.shots.push({ x: q.c, y: cy, to: k, d: 6 * might(s) }); } }
}
// A critter bites this stone or squeezes past it.
function touch(g, q, k) {
  const s = q.stone; if (!s || k.fall) return;
  if (kept(g, 'thorn')) { hurt(g, k, 8 * kept(g, 'thorn') * Math.sqrt(toughness(g)), true); say(g, 'prick', { x: k.x, y: k.y }); if (k.fall) return; }
  if (wears(g, 1, 'ivy') && g.cells.flat().some(o => o && o.stone && o.stone.look === 1 && Math.hypot(o.c - q.c, o.r - q.r) < Gear.CREEP)) { say(g, 'prick', { x: k.x, y: k.y }); hurt(g, k, 9 * might(s) * Gear.PRICK, true); if (k.fall) return; }
  if (s.look === 1) { s.act = 0; k.slow = Math.max(k.slow, .6); say(g, 'prick', { x: k.x, y: k.y }); hurt(g, k, 9 * might(s), true); if (!k.fall && paired(q, 'scorch')) { k.burn = 3; k.sear = 11 * power(q); k.blue = false; } }
  if (s.look === 4) { s.act = 0; k.slow = Math.max(k.slow, 1.5 + might(s)); say(g, 'chime', { c: q.c, r: q.r }); }
  if (s.look === 10) { s.act = 0; light(g, k, 2 + might(s), .4); }
  if (s.look === 6 && s.wait <= 0 && !k.boss) { s.act = 0; s.wait = 4; (k.held = 1 + might(s), k.knot = false); say(g, 'snare', { x: k.x, y: k.y }); }
  if (s.look === 8 && s.wait <= 0) { s.act = 0; s.wait = 3; say(g, 'spring', { c: q.c, r: q.r }); hurt(g, k, 10 * might(s), true); if (!k.fall && !k.boss) { k.slip = 1 + .4 * might(s); k.to = null; } }
}
// A lit critter takes more damage from everything for a while.
function light(g, k, secs, glow, bounty) { if (!(k.mark > 0)) { k.bounty = false; k.glow = 0; say(g, 'lit', { x: k.x, y: k.y }); } k.mark = Math.max(k.mark || 0, secs); k.glow = Math.max(k.glow, glow); if (bounty) k.bounty = true; }
// Stone that glows: whatever climbs close to it is lit, so everything hurts it more, and more again beside a second stone.
const GLOWS = 2;
function glowing(g) { const s = g.cells.flat().filter(q => q && q.stone); for (const k of g.critters) { if (k.fall || k.rush) continue; const n = Math.min(GLOWS, s.filter(q => Math.hypot(k.x - q.c, k.y - q.r - .3) < 1.5).length); if (!n) continue; if (k.mark > 0 && k.mark <= .3) { k.glow = 0; k.bounty = false; } light(g, k, .3, plan(g).glow * n); } }
const wears = (g, kind, id) => !!g.gear && g.gear[kind] === id;   // gear.js
const lit = k => k.mark > 0 ? 1 : 0, rank = k => k.type === 'd' ? 2 : k.type === 'm' ? 1 : 0;
// Long brambles reach one column to each side of Fern, along its own ledge.
const snagged = (q, k) => !k.fall && !k.rush && k.type !== 'm' && Math.abs(Math.abs(k.x - q.c) - 1) < .5 && k.y > q.r - .5 && k.y < q.r + .5;
function matesAct(g) {
  const ivy = wears(g, 1, 'ivy') ? g.cells.flat().filter(q => q && q.stone && q.stone.look === 1) : [];
  drums = g.cells.flat().filter(q => q && (q.mate && q.mate.kind === 7 || q.stone && q.stone.look === 7));
  for (const row of g.cells) for (const q of row) {
    if (!q) continue; if (ivy.length && q.stone && q.stone.hp < q.stone.max && ivy.some(o => Math.hypot(o.c - q.c, o.r - q.r) < Gear.CREEP)) q.stone.hp = Math.min(q.stone.max, q.stone.hp + q.stone.max * Gear.IVY * DT); if (q.stone) stoneActs(g, q); const m = q.mate; if (!m) continue;
    const M = MATES[m.kind], beat = drum(q), p = power(q) * gain(m) * (plan(g).pairs && pairFor(m.kind, q) ? plan(g).pairs : 1) * beat.hard * (1 + .15 * kept(g, 'might')) * (kept(g, 'glass') ? 1.4 : 1), alt = m.level === 3 && m.path === 1, top = m.level === 3 && !alt; m.act += DT; m.hurt += DT; if (m.nap !== undefined && (m.nap -= DT) <= 0) { petrify(g, q.c, q.r, 'chosen'); continue; } if (m.ice > 0) { m.ice -= DT; continue; } if (m.dizzy > 0) { m.dizzy -= DT; continue; } m.wait -= DT * (g.drive ? 1.6 : 1) * (1 + beat.pace) * (1 + .1 * kept(g, 'quick')) * (m.champ && m.kind !== 7 ? CHAMPION.fast : 1); if (kept(g, 'heal') && m.hp < m.max) m.hp = Math.min(m.max, m.hp + m.max * .012 * kept(g, 'heal') * DT); if (m.wait > 0) continue;
    const cy = q.r + .45; let did = false;
    const mortar = m.kind === 0 && wears(g, 0, 'mortar'), boots = m.kind === 0 && wears(g, 0, 'boots');
    if (m.kind === 0 && (q.r < LOW || boots)) {   // low down, Tuff also stamps: a rumble along its own ledge row
      const row = g.critters.filter(k => !k.fall && k.type !== 'm' && Math.abs(k.x - q.c) < 2.4 && k.y > q.r - .4 && k.y < q.r + .9);
      if (row.length) { const chain = { n: 0 }; did = true; say(g, 'rumble', { c: q.c, r: q.r }); for (const k of row) { k.slow = .7; hurt(g, k, M.power * p * .6 * (1 + .2 * (g.up.boulder || 0)), true, chain); } }
    }
    if (m.kind === 0 && g.critters.some(k => !k.fall && k.type !== 'm' && k.y < cy && Math.abs(k.x - q.c) < .55)) {
      const d = M.power * p * (1 + .2 * (g.up.boulder || 0)) * (alt ? 1.5 : 1) * (boots ? Gear.BOOTS : 1), chain = { n: 0 }; g.rocks.push({ x: q.c, y: cy, v: 3, d, met: {}, mortar, big: alt ? 5 : m.level, keep: alt, chain, look: alt ? 'big' : top ? 'wide' : undefined }); did = true; if (alt || top) say(g, 'show3', { c: q.c, r: q.r, look: alt ? 'big' : 'wide' });
      if (paired(q, 'slide')) { const busy = s => q.c + s < 0 || q.c + s >= COLS ? -1 : g.critters.filter(k => !k.fall && k.y < cy && Math.abs(k.x - q.c - s) < .55).length, s = busy(1) > busy(-1) ? 1 : -1; if (busy(s) > 0) g.rocks.push({ x: q.c + s, y: cy, v: 2, d, met: {}, mortar, big: 2, chain }); }
      if (top) for (const s of [-1, 1]) if (q.c + s >= 0 && q.c + s < COLS) g.rocks.push({ x: q.c + s, y: cy, v: 2, d: d * .5, met: {}, mortar, big: 0, chain, look: 'wide' });
    }
    if (extra(g).lone && paired(q, 'slide') && !g.critters.some(k => !k.fall && k.type !== 'm' && k.y < cy && Math.abs(k.x - q.c) < .55)) {   // nothing below it, so the second boulder goes alone
      const busy = s => g.critters.filter(k => !k.fall && k.type !== 'm' && k.y < cy && Math.abs(k.x - q.c - s) < .55).length, s = busy(1) > busy(-1) ? 1 : -1; if (busy(s)) { g.rocks.push({ x: q.c + s, y: cy, v: 2, d: M.power * p * extra(g).lone * (1 + .2 * (g.up.boulder || 0)) * (boots ? Gear.BOOTS : 1), met: {}, mortar, big: 1, chain: { n: 0 } }); did = true; }
    }
    if (m.kind === 1) { did = true; if (wears(g, 1, 'bramble')) for (const k of g.critters) if (snagged(q, k)) hurt(g, k, M.power * p * Gear.THORN, true); if (top && m.hp < m.max) { m.hp = Math.min(m.max, m.hp + 4); if (g.time >= (m.shown || 0)) { m.shown = g.time + 2; say(g, 'show3', { c: q.c, r: q.r, look: 'bloom' }); } } if (alt && g.critters.some(k => k.biting && k.at === q)) say(g, 'show3', { c: q.c, r: q.r, look: 'thorn' }); for (const k of g.critters) if (k.biting && k.at === q || m.champ && !k.fall && !k.rush && Math.hypot(k.x - q.c, k.y - cy) < CHAMPION.thorns) { hurt(g, k, M.power * p * (alt ? 2.5 : 1), true); k.slow = .8; } }
    if (m.kind === 2) {
      const near = g.critters.filter(k => !k.fall && k.y > -.4 && Math.hypot(k.x - q.c, k.y - cy) < reachOf(m)).sort((a, b) => lit(b) - lit(a) || rank(b) - rank(a) || b.y - a.y);
      for (const k of near.slice(0, alt ? 2 : m.level)) { if (alt || top) say(g, 'show3', { c: q.c, r: q.r, x: k.x, y: k.y, look: alt ? 'far' : 'triple' }); g.shots.push({ x: q.c, y: cy, to: k, clay: wears(g, 2, 'clay'), skip: wears(g, 2, 'skip'), look: alt ? 'far' : top ? 'triple' : undefined, heavy: alt, bright: paired(q, 'eyes'), lucky: paired(q, 'lucky'), d: M.power * p * (alt ? best(g).far : top ? best(g).three : m.level > 1 ? .75 : 1) * (1 + .2 * (g.up.paws || 0)) }); did = true; m.face = k.x < q.c ? -1 : 1; }
    }
    if (m.kind === 3) { const pay = harvest(g, q), was = tired(g); g.dug += pay; if (!was && tired(g)) say(g, 'tired', {}); earn(g, pay); if (alt) g.charge = Math.min(1, g.charge + .06); did = true; say(g, 'grow', { c: q.c, r: q.r, pay }); }
    if (m.kind === 9) { const n = [-1, 1].map(s => rollWay(g, q, s)), go = top ? [-1, 1].filter((s, i) => n[i]) : n[0] + n[1] ? [n[1] >= n[0] ? 1 : -1] : [], chain = { n: 0 }; for (const s of go) { did = true; m.face = s; g.rocks.push({ x: q.c, y: q.r + .22, r: q.r, roll: s, v: 0, d: M.power * p * (1 + .2 * (g.up.boulder || 0)), met: {}, big: m.level - 1, bounce: paired(q, 'skittle'), pan: wears(g, 9, 'pan'), shale: wears(g, 9, 'shale'), chain, look: top ? 'twin' : undefined }); } if (did) say(g, 'roll', { c: q.c, r: q.r }); }
    if (m.kind === 4) { const near = g.critters.filter(k => !k.fall && k.y > -.4 && Math.hypot(k.x - q.c, k.y - cy) < reachOf(m, g)), close = o => Math.hypot(o.c - q.c, o.r - q.r) < reachOf(m, g), woken = near.length && wears(g, 4, 'sun') ? g.cells.flat().filter(o => o && o.mate && o !== q && close(o)) : [], iced = wears(g, 4, 'sun') ? g.cells.flat().filter(o => o && o.mate && o.mate.ice > 0 && close(o)) : [], torn = wears(g, 4, 'sun') ? g.webs.filter(w => w.hp > 0 && close(w)) : []; for (const o of woken) o.mate.wait -= BEAT * Gear.WAKE; if (woken.length) say(g, 'sunny', { at: woken.map(o => [o.c, o.r]) }); for (const o of iced) thaw(g, o.c, o.r); for (const w of torn) tear(g, w, 1); if (near.length || iced.length || torn.length) { did = true; say(g, 'ring', { c: q.c, r: q.r, wide: alt, reach: reachOf(m, g) }); for (const k of near) { hurt(g, k, M.power * p, true); k.slow = alt ? best(g).slow : 1; if (wears(g, 4, 'hush')) { if (k.biting && !(k.hush > 0)) say(g, 'hush', { x: k.x, y: k.y }); k.hush = Gear.HUSH; } if (!k.fall && !k.boss) k.y = Math.max(-.5, k.y - (top ? 1.15 : .45 + .15 * Math.min(2, m.level))); } } }
    if (m.kind === 5) for (const w of g.webs) if (w.hp > 0 && Math.hypot(w.c - q.c, w.r - q.r - .3) < 1.75) { did = true; say(g, 'burn', { c: q.c, r: q.r, x: w.c, y: w.r }); tear(g, w, 1); break; }
    if (m.kind === 5) { const near = g.critters.filter(k => !k.fall && k.y > -.5 && Math.hypot(k.x - q.c, k.y - cy) < 1.75).sort((a, b) => lit(b) - lit(a) || b.y - a.y).slice(0, top ? 4 : 2); if (near.length) { did = true; for (const k of near) { say(g, 'burn', { c: q.c, r: q.r, x: k.x, y: k.y }); hurt(g, k, M.power * p * (paired(q, 'scorch') ? extra(g).scorch : 1), true); if (alt) { k.burn = 3; k.sear = M.power * p * .3; k.blue = true; } } } if (wears(g, 5, 'coals')) for (const k of g.critters) if (!k.fall && k.y > -.5 && Math.hypot(k.x - q.c, k.y - cy) < 1.75 && !near.includes(k) && !(k.burn > .5)) { did = true; k.burn = Gear.COALS; k.sear = M.power * p * Gear.EMBER; k.blue = false; } }
    if (m.kind === 6) { // drags the highest critters nearby into its own column, unless stone is in the way there
      const near = g.critters.filter(k => !k.fall && !k.rush && !k.push && k.y > -.4 && (k.boss || Math.abs(k.x - q.c) > .5) && Math.hypot(k.x - q.c, k.y - cy) < reachOf(m) && !(cell(g, q.c, Math.floor(k.y + .2)) || {}).stone).sort((a, b) => b.y - a.y);
      for (const k of near.slice(0, top ? 3 : Math.min(2, m.level))) { did = true; m.face = k.x < q.c ? -1 : 1; g.tally.pulls++; say(g, 'pull', { c: q.c, r: q.r, k }); hurt(g, k, M.power * p, true); if (k.boss) k.slow = .7; else if (!k.fall) { if (paired(q, 'rope')) { k.burn = 3; k.sear = M.power * p * .7; k.blue = false; } k.push = q.c - k.x; k.to = null; k.y = Math.max(-.5, k.y - .8); k.slow = 1.6; if (alt) { k.held = 1.8; k.knot = true; }; } }
    }
    if (m.kind === 10) { const near = g.critters.filter(k => !k.fall && !k.rush && k.y > -.4 && Math.hypot(k.x - q.c, k.y - cy) < reachOf(m)).sort((a, b) => lit(a) - lit(b) || b.grip - a.grip); for (const k of near.slice(0, top ? 2 : 1)) { did = true; m.face = k.x < q.c ? -1 : 1; light(g, k, BEAT * 9, (.25 + .15 * m.level) * (1 + Ranks.GLOW * (m.rk || 0)) * (q.stone ? 1 + .2 * q.stone.level : 1) * beat.hard, alt); say(g, 'beam', { c: q.c, r: q.r, k }); } }
    if (m.kind === 7) { did = true; say(g, 'thrum', { c: q.c, r: q.r, reach: reachOf(m) }); if (paired(q, 'bell')) for (const k of g.critters) if (!k.fall && Math.hypot(k.x - q.c, k.y - cy) < 1.9) { k.slow = Math.max(k.slow, 1.1); } }
    if (m.kind === 8) { // one big boot. Whatever comes loose flies up and over into the busier side
      const near = g.critters.filter(k => !k.fall && k.type !== 'm' && k.y > -.4 && Math.abs(k.x - q.c) < (paired(q, 'hook') ? 2.2 : 1.2) && Math.abs(k.y - q.r) < KICK).sort((a, b) => lit(b) - lit(a) || b.biting - a.biting || b.y - a.y);
      for (const k of near.slice(0, top ? 2 : 1)) { did = true; const busy = s => g.critters.filter(o => !o.fall && Math.sign(o.x - q.c) === s && Math.abs(o.x - q.c) < 1.6).length, side = q.c === 0 ? 1 : q.c === COLS - 1 ? -1 : busy(1) - busy(-1) || k.side; m.face = Math.sign(k.x - q.c) || Math.sign(side); g.tally.kicks++; say(g, 'kick', { c: q.c, r: q.r, x: k.x, y: k.y }); hurt(g, k, M.power * p * (k.boss && wears(g, 8, 'iron') ? Gear.IRON : 1), true, { n: 0 }); if (k.fall) { k.fall.v = 8; k.fall.dx = Math.sign(side) * 1.25; k.fall.wreck = alt ? 2.2 : 1.2; } else { k.slow = 1; if (!k.boss) { k.slip = 1.5; k.to = null; } else if (wears(g, 8, 'iron')) k.slip = Gear.DENT; } }
      if (did && wears(g, 8, 'spring')) for (const k of g.critters) if (!k.fall && !k.rush && !k.boss && k.type !== 'm' && !(k.slip > Gear.LAND) && Math.abs(k.x - q.c) < 2.4 && Math.abs(k.y - q.r) < 1) { k.slip = Gear.LAND; k.to = null; k.slow = Math.max(k.slow, 1); }
    }
    if (did) { if (m.kind !== 1) m.act = 0; m.wait += BEAT * M.every; } else m.wait = 0;
  }
}
// The open column nearest to x in this row: one with no stone in it.
function wayRound(g, k, r) { let best = null, far = 9; for (let c = 0; c < COLS; c++) { const q = cell(g, c, r); if (q && q.stone && !siege.over(g, c, r)) continue; const d = Math.abs(c - k.x) - (Math.sign(c - k.x) === k.side ? .1 : 0); if (d < far) { far = d; best = c; } } return best; }
// Where a critter climbing column c ends up if this ledge holds stone: the nearest open columns, or none when it has to bite its way through. "open" is a column about to lose its stone.
function detour(g, c, r, open) { const free = [0, 1, 2, 3, 4].filter(i => i !== c && (i === open || !(cell(g, i, r) || {}).stone)), d = Math.min(...free.map(i => Math.abs(i - c))); return free.filter(i => Math.abs(i - c) === d); }
const rams = (g, k) => !!(CRITTERS[k.type].ram || k.type === 'n' && g.dares.includes('eat'));
const baked = (g, q) => !!q.stone && wears(g, 5, 'kiln') && g.cells.flat().some(o => o && o.mate && o.mate.kind === 5 && Math.hypot(o.c - q.c, o.r - q.r) < Gear.OVEN);
function nip(g, q, k) { const K = CRITTERS[k.type], ram = rams(g, k); return (baked(g, q) ? Gear.KILN : 1) * K.bite * (k.giant === true ? GIANT.bite : 1) * .5 * (1 + (g.endless ? .06 * g.wave : .25 * Math.min(5, g.stage))) * (ram && q.stone ? 1.6 : 1) * (k.boss && plan(g).bosses ? plan(g).bosses[k.type][2] : 1); }
// The stones that will break within "secs" if nothing changes, each with the time it has left. For the last warning only: it changes nothing.
const LAST = 1.8;
function failing(g, secs = LAST) {
  const out = []; if (g.over) return out;
  for (const q of g.cells.flat()) if (q && q.stone) {
    let hp = q.stone.hp; const bites = []; for (const k of g.critters) { if (k.fall || k.held > 0 || k.push || k.to !== null) continue; let at = -1; if (k.biting && k.at === q) at = Math.max(0, k.wait); else if (rams(g, k) && Math.round(k.x) === q.c && k.y < q.r && !(k.slip > 0)) { const lone = !g.cells.some((row, r) => r < q.r && r > k.y - .5 && row[q.c] && (row[q.c].mate || row[q.c].stone)); if (lone) at = (q.r - .2 - k.y) / (k.speed * (k.slow > 0 ? .45 : 1)) + Math.max(0, k.wait); } if (at >= 0) for (; at <= secs; at += .5) bites.push([at, nip(g, q, k)]); }
    for (const [at, d] of bites.sort((a, b) => a[0] - b[0])) if ((hp -= d) <= 0) { out.push({ q, left: at }); break; }
  }
  for (const o of siege.breaking(g)) if (o.left <= secs && !out.some(p => p.q === o.q)) out.push(o);
  return out;
}
function hitCell(g, q, d) {
  if (q.stone) { q.stone.hp -= d; q.stone.hurt = 0; if (q.stone.hp <= 0) { say(g, 'smash', { c: q.c, r: q.r, look: q.stone.look }); q.stone = null; } }
  else if (q.mate) { q.mate.hp -= d * (kept(g, 'glass') ? 2.5 : 1); q.mate.hurt = 0; if (q.mate.hp <= 0) petrify(g, q.c, q.r); }
}
function climb(g, k) {
  if (k.rush) { k.y += k.speed * DT; return; }
  const K = CRITTERS[k.type]; k.slow = Math.max(0, k.slow - DT); k.biting = false; if (K.nudge && tricks.act(g, k)) return; if (k.boss && k.y > ROWS - 2 && !g.trial && !g.pouring && !g.lesson) g.charge = Math.min(1, g.charge + FIGHT.rise * help(g) * DT);
  if (k.slip > 0) { const d = Math.min(k.slip, 5 * DT); k.slip -= d; k.y = Math.max(-.3, k.y - d); return; }
  if (k.held > 0 && !k.push) { k.held -= DT; return; }
  if (k.push) { const d = Math.sign(k.push) * Math.min(Math.abs(k.push), 4 * DT); k.x = Math.max(0, Math.min(COLS - 1, k.x + d)); k.push -= d; if (Math.abs(k.push) < 1e-6) { k.push = 0; if (!K.fly) k.x = Math.round(k.x); } return; }
  if (k.leap > 0) { const d = Math.min(k.leap, 2.6 * DT); k.leap -= d; k.y += d; return; }
  if (siege.rungs(g, k) || K.crew && siege.act(g, k)) return;
  if (K.swell && !(k.clay > 0) && k.max < k.start * 3.2) { const d = k.start * K.swell * DT; k.max += d; k.grip += d; }
  if (K.mend && !(k.clay > 0) && (k.mend -= DT) <= 0) { k.mend = 1; let any = false; for (const o of g.critters) if (o !== k && !o.fall && !(o.clay > 0) && o.grip < o.max && Math.hypot(o.x - k.x, o.y - k.y) < 1.6) { o.grip = Math.min(o.max, o.grip + K.mend * k.start / K.grip * (o.boss ? 2 : 1)); any = true; } if (any) say(g, 'mend', { x: k.x, y: k.y }); }
  const v = k.speed * (k.slow ? .45 : 1) * (k.clay > 0 ? Gear.STICK : 1) * DT, ram = K.ram || k.type === 'n' && g.dares.includes('eat');
  if (!K.fly && !k.boss && wears(g, 1, 'bramble') && !(k.slow > 0) && [-1, 1].some(s => { const q = cell(g, Math.round(k.x) + s, Math.floor(k.y + .5)); return q && q.mate && q.mate.kind === 1; })) k.slow = Gear.SNAG;
  if (K.fly) { k.y += v; k.x = Math.max(0, Math.min(COLS - 1, k.x + Math.sin(g.time * 1.6 + k.id) * .9 * DT)); return; }
  if (!k.boss && !k.push) for (const w of g.webs) if (w.hp > 0 && Math.abs(k.x - w.c) < .12 && k.y >= w.r - .32 && k.y < w.r + .25 && !(k.rode && k.rode[w.id]) && !(cell(g, w.c + w.dir, w.r) || {}).stone) { k.rode = { ...k.rode, [w.id]: 1 }; k.x = w.c; k.push = w.dir; k.to = null; w.hurt = 0; say(g, 'swing', { c: w.c, r: w.r, dir: w.dir }); return; }
  if (K.weave) knit(g, k); else if (K.boil) grumble(g, k); else if (K.frost) breath(g, k); else if (K.boss) gaze(g, k);
  if (k.to !== null) { const d = k.to - k.x, s = v * 1.5; if (Math.abs(d) > s) { k.x += Math.sign(d) * s; return; } k.x = k.to; k.to = null; }
  if (!ram && !K.crew && siege.queues(g, k)) return;
  const r = Math.floor(k.y + .2), c = Math.round(k.x), q = cell(g, c, r), low = k.y < r + .3;
  if (q && low && q.stone && !ram && siege.over(g, c, r)) { k.rungs = SIEGE.rungs; g.tally.climbed = (g.tally.climbed || 0) + 1; return; }
  if (q && low && q.stone && K.hop) { k.leap = 1.15; say(g, 'hop', { x: k.x, y: k.y }); touch(g, q, k); return; }
  if (q && low && q.stone && !ram) { const c2 = wayRound(g, k, r); if (c2 !== null) { k.to = c2; if (k.touched !== q.stone) { k.touched = q.stone; g.tally.turned = (g.tally.turned || 0) + 1; say(g, 'turn', { c: q.c, r, to: c2, x: k.x, y: k.y, mine: !!q.stone.mine }); touch(g, q, k); } return; } }
  if (q && (low && q.stone || q.mate && !q.stone && k.y < r + .55)) {
    k.biting = true; k.at = q; if (k.hush > 0) return; k.wait -= DT; if (k.wait <= 0) { k.wait = .5; say(g, 'bite', { c: q.c, r: q.r, stone: !!q.stone }); if (q.stone) { touch(g, q, k); if (k.fall) return; } hitCell(g, q, nip(g, q, k)); } return;
  }
  k.y += v; if (K.pinch && Math.floor(k.y) > k.high) { k.high = Math.floor(k.y); const n = Math.min(g.coins, PINCH.take(g.wave)); if (n > 0) { g.coins -= n; k.sack += n; say(g, 'pinch', { x: k.x, y: k.y, n }); } }
}
// Bosses show where they will strike this many seconds ahead. Stonegaze and Brumble settle on it later, so until then this is what they would pick now.
const TELL = { B: 2.4, Y: 2.4, Z: 2.4, W: 2 };
const fullest = g => { const n = r => g.cells[r].filter(q => q && q.mate).length; let best = 0; for (let r = 1; r < ROWS; r++) if (n(r) > n(best)) best = r; return best; };
// Stonegaze looks past a mate for a few seconds after it is upgraded, unless there is no other.
const FRESH = { secs: 6 }, fresh = (g, q) => !!q && !!q.mate && q.mate.fresh !== undefined && g.time - q.mate.fresh < FRESH.secs * help(g), looked = g => { const all = g.cells.flat().filter(q => q && q.mate), old = all.filter(q => !fresh(g, q)); return old.length ? old : all; };
const watched = (g, k) => looked(g).sort((a, b) => Math.hypot(a.c - k.x, a.r - k.y) - Math.hypot(b.c - k.x, b.r - k.y)), unshielded = all => all.slice(1).find(q => !q.stone) || null, beside = (g, r) => { const n = r => r < 0 || r >= ROWS ? -1 : g.cells[r].filter(q => q && q.mate).length; return n(r + 1) >= n(r - 1) ? r + 1 : r - 1; };
// Second forms, met on Heroic 2 and 3: Stonegaze's second head turns another mate unless it stands on stone, Brumble freezes two rows, Grumblepot rides the steam in its own column, and Loomlegs swings along its web.
// The other mate or row a second form strikes, or null.
function second(g, k) { const at = foretell(g, k); if (!k.second || at == null) return null; if (k.also != null) return k.also; if (k.aim != null) return null; const K = CRITTERS[k.type]; return K.frost ? beside(g, at) : K.boil || K.weave ? null : unshielded(watched(g, k)); }
// Where this boss will strike, or null. Changes nothing.
function foretell(g, k) { if (!k.boss || k.fall || k.gaze > TELL[k.type]) return null; if (k.aim != null) return k.aim; const K = CRITTERS[k.type]; return K.frost ? fullest(g) : K.boil || K.weave ? null : watched(g, k)[0] || null; }
// The mates it would hit, and whether each is safe. Loomlegs hits a place, not a mate.
function marked(g, k) {
  const at = foretell(g, k), K = CRITTERS[k.type]; if (at == null || K.weave) return [];
  if (K.boil) { const plug = plugOf(g, at); return g.cells.map(row => row[at]).filter(q => q && q.mate).map(q => ({ q, safe: q.mate.kind === 5 || !!plug && q.r >= plug.r })); }
  const also = second(g, k), all = also == null ? [at] : [at, also];
  if (K.frost) return all.flatMap(r => g.cells[r]).filter(q => q && q.mate).map(q => ({ q, safe: warm(g, q) }));
  return all.filter(q => q.mate).map(q => ({ q, safe: q === also && !!q.stone }));
}
function breath(g, k) { // Brumble picks the busiest row, warns, then freezes it
  k.gaze -= DT;
  if (k.gaze <= 1.8 && k.aim == null) { const n = r => g.cells[r].filter(q => q && q.mate).length; let best = 0; for (let r = 1; r < ROWS; r++) if (n(r) > n(best)) best = r; k.aim = best; if (k.second) k.also = beside(g, best); say(g, 'aim', { type: k.type }); }
  if (k.gaze <= 0) { for (const r of k.also == null ? [k.aim] : [k.aim, k.also]) { freezeRow(g, r, 6); say(g, 'breath', { row: r }); } k.aim = k.also = null; k.gaze = 7; }
}
function grumble(g, k) { // Grumblepot picks the column with most to lose, warns, then sets off its steam
  k.gaze -= DT;
  if (k.gaze <= 2.4 && k.aim == null) { const n = c => g.cells.filter((row, r) => row[c] && row[c].mate && !(plugOf(g, c) && r >= plugOf(g, c).r)).length; let best = Math.round(k.x); for (let c = 0; c < COLS; c++) if (n(c) > n(best)) best = c; if (k.second) best = Math.round(k.x); k.aim = best; say(g, 'aim', { type: k.type }); }
  if (k.gaze <= 0) { erupt(g, k.aim); k.aim = null; k.gaze = 7.5; }
}
function gaze(g, k) { // the boss picks a mate, warns, then turns it to stone
  k.gaze -= DT;
  if (k.gaze <= 1.3 && !k.aim) { const all = watched(g, k); if (!all.length) { k.gaze = 3; return; } k.aim = all[0]; if (k.second) k.also = unshielded(all); k.aimed = g.time; say(g, 'aim', { type: k.type }); }
  // Upgrading a marked mate turns its eye elsewhere, with a whole new warning. Only an upgrade made after the mark counts.
  const spared = q => fresh(g, q) && q.mate.fresh >= (k.aimed || 0);
  if (k.aim && !k.aim.mate) { if (spared(k.also)) { say(g, 'dodge', { c: k.also.c, r: k.also.r }); k.also = null; } }
  else if (spared(k.aim) || spared(k.also)) { const all = watched(g, k); if (!fresh(g, all[0])) { const q = spared(k.aim) ? k.aim : k.also; say(g, 'dodge', { c: q.c, r: q.r }); k.aim = all[0]; k.also = k.second ? unshielded(all) : null; k.aimed = g.time; k.gaze = TELL.B; } }
  if (k.gaze <= 0) { for (const q of [k.aim, k.also]) if (q && q.mate && !(q === k.also && q.stone)) petrify(g, q.c, q.r, 'gaze'); k.aim = k.also = null; k.gaze = 6.5; }
}
const bounce = (g, f, v, side) => { f.v = v; f.dx = (side || (g.rand() < .5 ? -1 : 1)) * (.9 + g.rand() * .6); };
function critters(g) {
  for (const k of g.critters) {
    k.hit += DT; if (k.mark > 0) k.mark -= DT; if (k.clay > 0) k.clay -= DT; if (k.hush > 0) k.hush -= DT;
    if (!k.fall && k.burn > 0) { const n = Math.ceil(k.burn * 2); k.burn -= DT; if (Math.ceil(k.burn * 2) < n) { say(g, 'sear', { x: k.x, y: k.y }); hurt(g, k, k.sear, true); } }
    if (!k.fall) { climb(g, k); if (k.y >= ROWS) { k.gone = true; if (CRITTERS[k.type].pinch) { say(g, 'fled', { x: k.x, n: k.sack }); continue; } const from = k.early || g.wave; if (from < 3 && !k.boss && (k.early ? g.lost >= from : g.lost === from)) { say(g, 'spare', { x: k.x }); continue; }   // the first two waves can only put out one lantern each, even if the third is called early, so one open column can't end a run. A boss is never let off
      g.lost = from; const took = k.boss && !k.small && lenient(g, k) ? Math.min(MERCY.cost, Math.max(1, g.lights - MERCY.leave)) : 0, n = took || (k.small ? SMALL.out : k.boss ? 99 : 1); g.lights = Math.max(g.lesson ? 1 : 0, g.lights - n); g.leaks.push({ type: k.type, c: Math.round(k.x), open: !guarded(g, Math.round(k.x), k.type === 'm'), ...k.small && { small: true }, ...took && { took } }); if (took && g.lights) g.tally.mercy = (g.tally.mercy || 0) + 1; say(g, 'leak', { x: k.x, type: k.type, small: k.small, ...k.came && { came: k.came }, ...took && { took } }); } continue; }
    const f = k.fall, y0 = k.y; f.v -= 22 * DT; k.y += f.v * DT; k.x += f.dx * DT; if (k.x < 0 || k.x > COLS - 1) { k.x = Math.max(0, Math.min(COLS - 1, k.x)); f.dx *= -1; }
    const row = Math.floor(k.y - .55) + 1, q = cell(g, Math.round(k.x), row);   // stone works like a bumper, once per critter
    if (f.v < 0 && q && q.stone && y0 > row + .55 && k.y <= row + .55 && !f.met['s' + q.c + row]) { f.met['s' + q.c + row] = 1; bounce(g, f, 5); say(g, 'bump', { x: k.x, y: k.y }); } if (k.y < -1.2) { k.gone = true; say(g, 'land', { x: k.x, type: k.type }); }
    if (f.v < 0) for (const w of g.webs) if (w.c === Math.round(k.x) && y0 > w.r && k.y <= w.r && !f.met['w' + w.id]) { f.met['w' + w.id] = 1; tear(g, w, 1); }
    if (f.v < 0) for (const o of g.critters) if (o !== k && !o.fall && !f.met[o.id] && o.type !== 'm' && Math.abs(o.x - k.x) < .6 && Math.abs(o.y - k.y) < .38) { f.met[o.id] = 1; say(g, 'bump', { x: o.x, y: o.y }); hollow.lit(() => hurt(g, o, (12 + k.max * .45) * (f.wreck || 1) * (1 + .5 * kept(g, 'domino')), true, f.chain)); bounce(g, f, 3, Math.sign(k.x - o.x)); }
  }
  g.critters = g.critters.filter(k => !k.gone);
}
// Marl's rocks roll along a row, then fall when they reach a gap. A rock that meets no gap rolls off the side.
function rollWay(g, q, dir) { let n = 0, c = q.c; for (; c >= 0 && c < COLS; c += dir) { const gap = !cell(g, c, q.r); n += g.critters.filter(k => !k.fall && k.type !== 'm' && Math.abs(k.x - c) < .5 && (gap ? k.y < q.r + .8 : k.y > q.r - .4 && k.y < q.r + .9)).length; if (gap) break; } return n; }
const pan = (g, b, k) => { if (!b.pan) return; earn(g, Gear.COINS); say(g, 'pan', { x: k.x, y: k.y, pay: Gear.COINS }); };   // Marl's Gold pan
function missiles(g) {
  const born = []; for (const b of g.rocks) {
    if (b.roll) {
      b.x += b.roll * 4.6 * DT; for (const w of g.webs) if (w.r === b.r && Math.abs(w.c - b.x) < .3 && !b.met['w' + w.id]) { b.met['w' + w.id] = 1; tear(g, w, 1 + b.big); } for (const k of g.critters) if (!k.fall && k.type !== 'm' && !b.met[k.id] && Math.abs(k.x - b.x) < .45 && k.y > b.r - .45 && k.y < b.r + .95) { b.met[k.id] = 1; pan(g, b, k); hurt(g, k, b.d, true, b.chain); if (b.bounce && !k.fall && !k.boss) k.slip = Math.max(k.slip || 0, 1); }
      const c = Math.round(b.x); if (c < 0 || c >= COLS) { if (b.x < -.8 || b.x > COLS - .2) b.y = -9; } else if (!cell(g, c, b.r) && Math.abs(b.x - c) < .08) { if (b.shale) { const s = c + b.roll < 0 || c + b.roll >= COLS ? -b.roll : b.roll; born.push({ x: c + s, y: b.y, v: 2, d: b.d * Gear.SPLIT, met: {}, big: 0, chain: b.chain }); } b.x = c; b.roll = 0; b.v = 2; b.met = {}; } continue;
    }
    b.v += 20 * DT; const y0 = b.y; b.y -= b.v * DT; for (const w of g.webs) if (w.c === Math.round(b.x) && y0 > w.r && b.y <= w.r && !b.met['w' + w.id]) { b.met['w' + w.id] = 1; tear(g, w, Math.max(1, b.big)); if (w.hp > 0) { b.y = -9; say(g, 'caught', { c: w.c, r: w.r }); } }
    if (b.y < -5) continue;
    const row = Math.floor(b.y - .45) + 1, q = cell(g, b.x, row);
    if (b.mortar && q && q.stone && y0 > row + .45 && b.y <= row + .45 && q.stone.hp < q.stone.max) { q.stone.hp = Math.min(q.stone.max, q.stone.hp + q.stone.max * Gear.MEND); say(g, 'patch', { c: q.c, r: q.r }); }
    if (!b.split && q && q.stone && q.stone.look === 0 && y0 > row + .45 && b.y <= row + .45) {   // Tuff's stone breaks a boulder into the columns beside it
      const d = b.d * .6 * might(q.stone); b.split = true; b.d *= .6; b.big = 0; q.stone.act = 0; say(g, 'split', { c: q.c, r: q.r });
      for (const s of [-1, 1]) if (b.x + s >= 0 && b.x + s < COLS) born.push({ x: b.x + s, y: b.y, v: 2, d, mortar: b.mortar, met: {}, big: 0, chain: b.chain, split: true });
    }
    for (const k of g.critters) if (!k.fall && k.type !== 'm' && !b.met[k.id] && Math.abs(k.x - b.x) < .55 && k.y < y0 + .3 && k.y > b.y - .3) { b.met[k.id] = 1; pan(g, b, k); hurt(g, k, b.d, true, b.chain); if (!b.keep) b.d *= .8; }
  }
  g.rocks = g.rocks.filter(b => b.y > -1.2).concat(born);
  const hop = []; for (const s of g.shots) {
    if (s.to.gone || s.to.fall) { s.done = true; continue; } const dx = s.to.x - s.x, dy = s.to.y - s.y, d = Math.hypot(dx, dy), v = 11 * DT;
    if (d <= v) { s.done = true; if (s.clay) { if (!(s.to.clay > 0) && (CRITTERS[s.to.type].swell || s.to.grip < s.to.max)) say(g, 'clay', { x: s.to.x, y: s.to.y }); s.to.clay = Gear.CLAY; } if (s.skip) { const o = g.critters.filter(o => o !== s.to && !o.fall && !o.rush && o.y > -.4 && Math.hypot(o.x - s.to.x, o.y - s.to.y) < Gear.HOP).sort((a, b) => Math.hypot(a.x - s.to.x, a.y - s.to.y) - Math.hypot(b.x - s.to.x, b.y - s.to.y))[0]; if (o) hop.push({ x: s.to.x, y: s.to.y, to: o, heavy: s.heavy, d: s.d * Gear.SKIP }); } if (s.bright) light(g, s.to, extra(g).secs, extra(g).eyes); hurt(g, s.to, s.d, !!s.heavy); if (s.lucky && s.to.fall) { const pay = CRITTERS[s.to.type].pay * extra(g).lucky; earn(g, pay); say(g, 'lucky', { x: s.to.x, y: s.to.y, pay }); } say(g, 'tick', { x: s.to.x, y: s.to.y, armour: s.to.type === 'h' }); } else { s.x += dx / d * v; s.y += dy / d * v; }
  }
  g.shots = g.shots.filter(s => !s.done).concat(hop);
}
function step(g) {
  if (g.over || g.hold) return; if (g.treasure) return Treasure.step(g, hoard); if (g.finale) return Finale.step(g, grand); g.time += DT;
  while (g.queue.length && g.queue[0].at <= g.time) { const s = g.queue.shift(); spawn(g, s.type, s.c, g.luck); }
  g.drive = Math.max(0, g.drive - DT); deal(g); weather(g); boiling(g); weaving(g); bugStep(g); hollow.beat(g); hollow.among(g, () => matesAct(g)); if (plan(g).glow) glowing(g); missiles(g); critters(g); siege.step(g); echoes(g); running(g); showpiece(g); if (g.rope) Wreck.step(g, swinger, DT); if (g.shelves) Shelves.step(g, hanger, DT); if (g.critters.some(k => k.rush && !k.fall && k.y > (g.rope ? 4.6 : 5.1)) && !(g.rope && g.rope.swing)) { g.charge = 1; unleash(g); }
  if (g.long && g.wave >= Longer.ANSWER.from) Longer.watch(g);
  if (g.lights <= 0) return finish(g, 'lost');
  if (g.queue.length || g.lesson) return;
  const waves = lastWave(g), clear = !g.critters.length;
  if (clear && g.wave && g.paid !== g.wave) { g.paid = g.wave; if (g.long) Longer.settle(g); const pay = 15 + g.wave * 5; earn(g, pay); points(g, TRIAL.clear * g.wave); say(g, 'clear', { n: g.wave, pay }); if (kept(g, 'saver')) { const more = Math.min(200, Math.floor(g.coins * .2)); if (more) { earn(g, more); say(g, 'saved', { pay: more }); } } g.gap = Math.min(g.gap, 3); if (stops(g) && g.wave >= g.rest && g.wave < waves) return offer(g); }
  if (clear && Treasure.due(g, waves)) return Treasure.start(g, hoard);   // the bonus wave
  if (g.wave >= waves) { if (clear) finish(g, 'won'); return; }
  if (g.endless && g.wave >= g.rest && !clear && g.gap < -25 + DT * 2) { startWave(g); return; }   // the tower rests until the wall is clear, but not for ever
  if (stops(g) && g.wave >= g.rest && !clear) { g.gap -= DT; return; }
  g.gap -= DT; if (g.gap <= 0) startWave(g);
}
// One line on the main reason a run was lost, most useful first.
// The column most of them came up, said after a loss. A boss is named with its own column.
const SIDE = ['far left', 'left', 'middle', 'right', 'far right'];
function fell(g) { const boss = g.leaks.find(l => CRITTERS[l.type].boss && !l.small), n = {}; for (const l of g.leaks) if (l.c >= 0) n[l.c] = (n[l.c] || 0) + 1; if (boss) return boss.c >= 0 ? ` ${CRITTERS[boss.type].name} climbed the ${SIDE[boss.c]} column.` : ''; const c = Object.keys(n).sort((a, b) => n[b] - n[a])[0]; const bare = c !== undefined && !g.cells.some(row => row[c] && (row[c].mate || row[c].stone)) ? ', which had nothing left in the way' : ''; return c === undefined || n[c] * 2 <= g.leaks.length ? '' : g.leaks.length === 1 ? ` What got through came up the ${SIDE[c]} column${bare}.` : ` ${n[c]} of the ${g.leaks.length} that got through came up the ${SIDE[c]} column${bare}.`; }
function reason(g) {
  const n = g.leaks.length, open = g.leaks.filter(l => l.open).length, tally = {}; for (const l of g.leaks) { if (l.took) continue; const k = l.small ? 'b' : l.type; tally[k] = (tally[k] || 0) + 1; }
  if (!count(g, fights) && g.cells.flat().some(q => q && q.stone && [0, 2, 5, 8, 9].includes(q.stone.look))) return `Your last fighter was beaten. ${has(g, 1) ? 'Put Fern low to guard it, and raise' : 'Raise'} fighters on stone.`;
  if (!count(g, fights)) return 'No mate was fighting. Pip grows coins and Fern blocks, so start with Tuff or Pebble.';
  const last = g.leaks[n - 1]; if (last && last.took) return `${CRITTERS[last.type].name} reached the top and took your last lantern. Save your power for a boss, and upgrade the mates around its column.`;
  if (tally.B || tally.Y || tally.Z || tally.W) return `${tally.B ? 'Stonegaze' : tally.Y ? 'Brumble' : tally.W ? 'Loomlegs' : 'Grumblepot'} reached the top, and a boss puts out every lantern. ${g.charge >= 1 ? `${POWERS.find(p => p.id === g.bring).name} was ready, so ${g.rope ? 'swing' : 'drop'} it when the boss is near the top.` : tally.B ? 'Upgrade the mates around its column, and slam it with the one it marks.' : 'Save your power for it, and upgrade the mates around its column.'}`;
  if (tally.m > n / 2) return 'Duskwings flew past. Boulders miss them, so add Pebble or Toll, or save your power.';
  if (n && open >= n / 2) return `${open} of the ${n} that got through climbed a column nothing was guarding. Put Tuff at the top of it, or Pebble nearby.`;
  if (g.coins >= 200) return `You had ${g.coins} coins left. Upgrade the mates in your busiest column.`;
  const worst = Object.keys(tally).sort((a, b) => tally[b] - tally[a])[0];
  const why = { b: 'The small Stonegaze got through. Upgrade the mates around its column, and slam it with the one it marks.', n: 'Nibs got past your guards. Put Fern low in the column to hold them under Tuff’s boulders.', s: 'Skitters were too quick. Put Fern in their way so Tuff and Pebble have time.', h: 'Shellbacks shrugged off the pebbles. Tuff’s boulders hurt them most.', r: 'Ramhorns smashed through. Upgrade Tuff in their column, or save your power.' , m: 'Duskwings flew past. Add another Pebble.', d: 'Menders kept healing the others. Pebble aims at them first, so add another.', j: 'Hoppers leapt over your stone. Put Fern on a bare ledge in their way.', p: 'Snowpuffs grew too big. Hit them near the bottom, with a low Tuff or Pebble.', i: 'Shardbacks got through. Leave guards in the columns on each side of them.', f: 'Fizzlers got through. Knock them off in a crowd and the blast does the work.', o: 'Hotheads outran you. Hit them hard with Tuff or a slam, and keep small shots off them.', t: 'Danglers caught themselves and came back. Keep a second mate hitting the same column.', l: 'Runglers climbed over your stone. Knock off both and their ladder clears the column.', u: 'Thudders broke through. Carve a stone to level 3 and it throws their log back.', x: 'Shards slipped past. Guard the columns beside each Shardback.' }[worst] || 'Too many got through. Guard every column before you save up.';
  return has(g, 1) ? why : why.replace('Put Fern', 'Bring Fern next time and put it');   // Fern may have been left behind
}
const PAY = [0, 4, 8, 4, 8, 12, 6, 10, 14, 6, 10];
// Getting past the first boss pays 1 more, every ten waves cleared pays a bonus, and stopping by choice pays the same as being beaten.
const endlessPay = g => 1 + Math.floor(g.wave * .9) + (g.wave > 5 ? 1 : 0) + 5 * Math.floor(Math.max(0, g.wave - 1) / 10);
// What stone did in this run, in a line for the player. Empty when it did nothing.
function deeds(g) { const n = g.tally.turned || 0, s = g.tally.slammed || 0, many = k => `${k} critter${k === 1 ? '' : 's'}`; return n && s ? `Your stone turned ${many(n)} aside, and your slams knocked off ${s}.` : n ? `Your stone turned ${many(n)} aside.` : s ? `Your slams knocked off ${many(s)}.` : ''; }
function finish(g, how) { g.over = how; if (how === 'won') points(g, TRIAL.lantern * g.lights); g.reason = how === 'lost' ? reason(g) + fell(g) : ''; g.amber = g.lesson ? 3 : g.trial ? 1 + Math.floor(g.wave / 2) : g.special === Climb.ID ? Climb.amber(g) : g.special === 2 || g.special === Thirds.ID ? 0 : g.special ? (how === 'won' ? 3 + Math.min(5, g.lights) + Math.floor(PAY[g.stage] / 3) : Math.floor(g.wave / 2)) : g.endless ? endlessPay(g) : how === 'won' ? 7 + Math.min(5, g.lights) + Longer.pay(g) + PAY[g.stage] + RANKS.pay[rankOf(g)] + DARE_PAY * g.dares.length : 1 + Math.floor(g.wave / 2) + Math.floor(PAY[g.stage] / 4); say(g, how, {}); }
root.Rules = { GLOW, hollow, failing, LAST, NIGHT, leapers, HERD, herd, FIGHT, FRESH, CHAMPS, champs, SMALL, SORE, CHAIN, answers, BRISK, bunched, flung, SECOND, TELL, RISE, second, swing, foretell, marked, deeds, ENCORES, THIRDS: Thirds.THIRDS, SPECIALS, plan, price, GIANT, PINCH, CALLS, BOSS, RANKS, rankOf, tired, BADGES, coming, SHOW, loosen, bring, canBring, TRIAL, medal, pack, unpack, canPack, detour, WEB, webSpot, hang, tear, light, strength, shove, canShove, marls, SHOVE, PATCH, THIN, CROWD, harvest, grown, endlessPay, PAIRS, pairFor, plugOf, erupt, HERO_PAY, COLS, ROWS, BEAT, DT, LIGHTS, LOW, MATES, STONES, CRITTERS, STAGES, SHOP, MAPS, mapOf, DARES, DARE_PAY, GOALS, SLAM, DRIVE, LEVEL, carve, carveCost, overdrive, canDrive, thaw, warm, REACH, RING, start, rush, RUSH, RUSH_PAY, STYLES, KEEPSAKES, BUG, REST, kept, choose, tapBug, lastWave, isBoss, endlessWave, toughness, POWERS, UNLOCKS, TEAM, KICK, reachOf, step, has, canPlace, whyNot, pipFull, guarded, finish, reason, place, upgrade, upCost, petrify, unleash, canUnleash, send, canSend, sendPay, cell, spawn, power };
Object.assign(root.Rules, { SIEGE, siege, cutRope, stops, doubled, swinger, TRICK, tricks, MERCY, lenient, CHAMPION, champion, canCrown, crown, tapThief, finisher });
if (typeof module !== 'undefined') module.exports = root.Rules;
})(globalThis);
