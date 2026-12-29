// The best moment in a lost bag's story: which of the things that really happened to it is the funniest, a short line about it, and a small painted scene. Nothing here is saved, nothing is made up, and no dice are rolled.
((root) => {
  const C = root.Core || (typeof require === 'function' ? require('./core.js') : null), WEIGHT = 5; // what a lost bag weighs on the floor (see core.js)
  // ---- every way of being caught that the game can write down: [how funny, 0 to 100, how it joins on to a name, what the picture shows, the picture].
  // Joining on: '' he sneezed, 'was' he was heard, 'had' he had hiccups, 'own' his phone rang, ':' the words as they stand.
  // A building in its own file: (window.Mishaps = window.Mishaps || []).push({ 'Its own words': [70, '', 'on a bouncy castle', k => { k.me(0); }] }). See K below for what k can draw.
  const SET = {
    // anywhere
    'Sneezed in a wardrobe': [82, '', 'in a wardrobe, mid-sneeze', k => { k.torch(); k.wardrobe(-26); k.bang(52, -56, 'ATCHOO!'); }],
    'Stopped for a selfie': [84, '', 'smiling at a phone while a torch comes closer', k => { k.torch(); k.me(-8); k.glow(-46, -44, 30, '200,240,255', 0.9); k.item('phone', -46, -42, 1.5, 0.2); k.rays(-46, -42, 17); }],
    'Tripped on own cape': [74, '', 'flat out in the air, tangled in a cape', k => { k.torch(); k.sack(64, -26, 0.5); k.P('M-74 0 C-60 -24 -34 -34 -12 -30 L-4 -12 C-24 -14 -40 -8 -46 0Z', '#a3233a', [['M-62 -3 C-48 -18 -30 -24 -14 -22', '#e06a7c', 2]]); k.me(-36, { y: -12, rot: 1.25, face: 'side', run: 1, sack: 0 }); k.rays(-20, 0, 14); }],
    'Forgot the way out': [66, '', 'under a signpost that points both ways', k => { k.torch(); k.signs(-54); k.me(6); k.mark(30, -62, '?'); k.mark(-12, -70, '?', 0.7); }],
    'Bag was too squeaky': [72, 'own', 'on tiptoe with a sack that squeaks', k => { k.torch(); k.me(4, { face: 'side', run: 1, sack: 0 }); k.sack(-34, 0, 0); k.bang(-84, -48, 'SQUEAK!'); k.rays(-34, -20, 24); }],
    'Waved at a guard': [86, '', 'waving cheerfully at a guard', k => { k.guard(74); k.me(-34); k.hand(-14, -46); k.mark(74, -68, '!'); }],
    'Shoes were too loud': [64, 'own', 'in very loud shoes', k => { k.torch(); k.me(-14, { y: -5, face: 'side', run: 1, sack: 0 }); k.clogs(-14); k.bang(-86, -26, 'CLOMP!'); k.bang(40, -20, 'CLOMP!', 0.8); }],
    'Hiccups. Loud ones': [78, 'had', 'bouncing off the floor with hiccups', k => { k.torch(); k.me(-20, { y: -13 }); k.bang(40, -52, 'HIC!'); k.bang(-74, -34, 'HIC!', 0.72); k.rays(-20, 0, 16); }],
    'Went back for a phone': [70, '', 'running back to a phone, straight at a guard', k => { k.guard(92); k.item('phone', 48, -10, 1.3); k.rays(48, -10, 17); k.me(-34, { face: 'side', run: 1, sack: 9 }); }],
    'Fell asleep hiding': [76, '', 'asleep behind a pot plant', k => { k.torch(); k.me(-14, { rot: -0.12 }); k.plant(-4); k.zzz(12, -56); }],
    'Hid behind a mop': [90, '', 'hiding behind one thin mop', k => { k.guard(88); k.me(-26); k.mop(-26); k.bucket(-66); }],
    'Phone started ringing': [80, 'own', 'with a ringing phone', k => { k.torch(); k.me(-30); k.item('phone', -2, -30, 1.4, 0.25); k.bang(54, -52, 'RING!'); k.rays(-2, -30, 18); }],
    // the Grand Hotel
    'Too greedy with cheese': [74, 'was', 'hugging far too much cheese', k => { k.torch(); k.me(-14); k.item('cheese', -50, -10, 1.3); k.item('cheese', 20, -10, 1.4); k.item('cheese', -14, -20, 1.2, -0.1); k.item('cheese', 24, -34, 1, 0.2); }],
    'Tried the minibar': [70, '', 'lit up by an open minibar', k => { k.torch(); k.minibar(-46); k.me(14, { flip: 1, face: 'side', sack: 0 }); k.bottle(34, 0); k.bottle(48, 0, 1); }],
    'Played the piano': [83, '', 'giving a concert at a piano', k => { k.torch(); k.me(-24); k.item('piano', -24, -18, 1.7); k.notes(20, -56); k.notes(-76, -50); }],
    'Petted the poodle': [68, '', 'and a very happy guard poodle', k => { k.torch(); k.me(-34); k.dog(20); k.hearts(8, -48); }],
    'Ordered room service': [88, '', 'waiting beside a trolley with a silver dish', k => { k.torch(); k.me(-52); k.trolley(12); k.mark(-26, -66, '♪'); }],
    // the Night Museum
    'Hugged the mummy': [85, '', 'hugging a surprised mummy', k => { k.torch(); k.owner('mummy', 4); k.me(-20, { face: 'side', sack: 0 }); k.hearts(-6, -66); }],
    'Rode the dinosaur': [92, '', 'riding a dinosaur skeleton', k => { k.torch(); k.me(6, { y: -23, sack: 0 }); k.owner('rex', -16, { s: 1.15 }); k.mark(48, -58, '!'); }],
    'Touched everything': [66, '', 'among handprints on everything', k => { k.torch(); k.item('statue', -72, -14, 1.7); k.me(-22); k.item('vase', 26, -14, 1.7); for (const [x, y, s] of [[-46, -52, 1], [4, -66, 0.8], [56, -48, 1], [-96, -56, 0.8]]) k.print(x, y, s); }],
    'Read every label': [72, '', 'reading a long row of labels', k => { k.torch(); for (const x of [-98, -52, 34]) k.label(x); k.me(-14); k.label(80); }],
    'Sat on a sculpture': [79, '', 'sitting on a sculpture that has snapped', k => { k.torch(); k.plinth(-14, 40, 18); k.me(-14, { y: -14, rot: -0.1 }); k.P('M-40 -18 L-30 -27 L-18 -20 L-6 -27 L6 -19 L12 -18Z', '#cfc9d8', [['M-34 -20 H8', '#8f88a0', 1.4]]); k.P('M28 0 C28 -10 42 -12 46 -4 L46 0Z M54 0 L58 -8 L66 0Z', '#cfc9d8'); k.rays(-14, -20, 32); }],
    // the Toy Factory
    'Hit by a toy train': [82, 'was', 'sent flying by a toy train', k => { k.torch(); k.train(-44); k.me(32, { y: -20, rot: 0.6 }); k.rays(10, -18, 18); k.stars(38, -72); }],
    'Woke the teddy': [73, '', 'and a giant teddy, wide awake', k => woke(k, 'bear')],
    'Rode the belt twice': [74, '', 'enjoying a ride on a conveyor belt', k => { k.torch(); k.belt(-10, 170); k.me(-16, { y: -14 }); k.mark(26, -62, '♪'); k.item('robot', 48, -24, 1); k.item('robot', -72, -24, 1); }],
    'Stuck in a gift box': [89, 'was', 'inside a gift box with only the eyes showing', k => { k.torch(); k.gift(-14, 1.25); k.stars(-14, -76); k.rays(-14, -26, 38); }],
    'Wound up the wrong dog': [70, '', 'and a wind-up dog in a bad mood', k => { k.me(-46, { face: 'side', run: 1, flip: 1, sack: 9 }); k.dog(30, { loc: 'factory', s: 1.3 }); k.mark(30, -54, '!'); }],
    // the Ocean Liner
    'Slid into the pool': [80, '', 'landing in the pool', k => { k.torch(); k.me(-14, { y: 6, rot: -0.2, sack: 0 }); k.water(-14, 74); k.splash(-14); }],
    'Seasick. Very seasick': [77, 'was', 'leaning on the rail, looking green', k => { k.porthole(48, -50); k.me(-18, { rot: 0.16, sack: 0 }); k.green(-18); k.rail(); k.mark(18, -62, '~'); }],
    'Argued with a ghost': [84, '', 'nose to nose with a ghost pirate', k => { k.owner('pirate', 30); k.me(-26, { face: 'side', sack: 0 }); k.bang(-86, -52, 'NO!', 0.8); k.bang(92, -52, 'YES!', 0.8); }],
    'Flattened by a barrel': [82, 'was', 'squashed flat behind a rolling barrel', k => { k.torch(); k.me(-42, { sx: 1.7, sy: 0.3 }); k.stars(-42, -30); k.barrel(28); }],
    'Looked for the brakes': [86, '', 'at a ship’s wheel, looking for the brakes', k => { k.torch(); k.me(-26); k.wheel(16); k.mark(-58, -62, '?'); k.mark(52, -66, '?', 0.7); }],
    // the Royal Theatre
    'Took a bow too soon': [81, '', 'taking a bow in the spotlight', k => { k.stage(); k.spot(-10); k.me(-14, { rot: 0.42, face: 'side', sack: 0 }); k.rose(30); k.rose(46, 0.4); }],
    'Fell down a trapdoor': [83, '', 'halfway down a trapdoor', k => { k.stage(); k.spot(-10); k.hole(-10, 46); k.under(() => k.me(-10, { y: 30, sack: 0 })); k.mark(20, -44, '!'); }],
    'Sneezed in the silence': [82, '', 'sneezing on a silent stage', k => { k.stage(); k.spot(-34); k.me(-34); k.bang(36, -46, 'ATCHOO!'); }],
    'Joined in the chorus': [78, '', 'dancing in a line of ballerinas', k => { k.stage(); for (const x of [-92, -50, 32, 74]) k.owner('ballerina', x, { s: 0.85 }); k.me(-8, { y: -4 }); k.notes(-28, -68); }],
    'Waited for applause': [87, '', 'alone on a stage, waiting for applause', k => { k.stage(); k.spot(-10); k.me(-10); k.rose(20); k.mark(28, -58, '…'); }],
    // the Royal Palace
    'Ran on the carpet': [60, '', 'running on a long red carpet', k => { k.carpet(); k.guard(92); k.me(-24, { face: 'side', run: 1, sack: 9 }); k.puff(-62); }],
    'Curtsied too long': [76, '', 'still curtsying to the queen', k => { k.carpet(); k.owner('queen', 42); k.me(-24, { rot: 0.3, sy: 0.84, face: 'side', sack: 0 }); k.mark(6, -58, '…'); }],
    'Outrun by corgis': [88, 'was', 'with three corgis catching up', k => { k.me(56, { face: 'side', run: 1, sack: 12 }); for (const [x, y] of [[-6, 0], [-46, 3], [-84, -2]]) k.dog(x, { loc: 'palace', flip: 1, y }); }],
    'Announced by trumpet': [85, 'was', 'being announced by a herald', k => { k.folk('herald', -52); k.me(32); k.bang(-8, -58, 'TA-DA!', 0.85); k.rays(32, -30, 30); }],
    'Tried on the slippers': [75, '', 'in a pair of enormous royal slippers', k => { k.torch(); k.me(-14, { y: -6 }); k.slippers(-14); k.hearts(16, -56); }],
    // five who come back
    'Blessed the minibar': [87, '', 'blessing a glowing minibar', k => { k.torch(); k.minibar(-46); k.me(16, { flip: 1, face: 'side', sack: 0 }); k.halo(-46, -58); }],
    'Preached to a mummy': [88, '', 'reading a sermon to a mummy', k => { k.owner('mummy', 34); k.me(-34, { face: 'side', sack: 0 }); k.book(-14, -32); k.mark(4, -66, '…'); }],
    'Christened a teddy': [89, '', 'christening a giant teddy', k => { k.owner('bear', 30, { sleep: 1 }); k.halo(30, -72); k.me(-34, { face: 'side', sack: 0 }); k.drops(4, -56); }],
    'Blessed the lifeboats': [78, '', 'blessing a lifeboat', k => { k.torch(); k.boat(22); k.halo(22, -46); k.me(-54, { face: 'side', sack: 0 }); k.drops(-24, -52); }],
    'Joined the choir': [76, '', 'singing on a lit stage', k => { k.stage(); k.spot(-14); k.me(-14); k.book(-14, -26); k.notes(20, -58); k.notes(-66, -50); }],
    'Curtsied to a coat stand': [93, '', 'curtsying to a coat stand', k => { k.carpet(); k.coats(34); k.me(-30, { rot: 0.3, sy: 0.84, face: 'side', sack: 0 }); }],
    'Took the unlucky lift': [77, '', 'in a lift stuck between floors', k => { k.torch(); k.lift(-16); k.mark(34, -58, '!'); }],
    'Tossed a coin. Lost it': [79, '', 'watching a coin roll away', k => { k.torch(); k.me(-40); k.coin(44, -9); k.stroke('M-12 -30 Q8 -52 18 -8 M22 -4 q5 -12 10 0', '#ffe9b0', 1.8, [4, 5]); }],
    'Walked under a crane': [80, '', 'under a crane with a crate on the hook', k => { k.torch(); k.me(-14); k.crane(-14); k.mark(18, -34, '?', 0.8); }],
    'Bet the bag on a wave': [88, '', 'waving off a sack that is floating away', k => { k.me(-54); k.hand(-34, -46); k.water(50, 78); k.sack(48, 4, 0.2); k.water(50, 78, 1); k.splash(48, 0.6); }],
    'Whistled backstage': [72, '', 'whistling between the curtains', k => { k.stage(); k.me(-14); k.notes(14, -52); k.notes(46, -34); }],
    'Bet against a corgi': [86, '', 'losing a bet to a corgi with a medal', k => { k.torch(); k.me(-42); k.plinth(28, 24, 14); k.dog(28, { loc: 'palace', y: -14 }); k.medal(20, -22); k.coin(-10, -7); }],
    'Left mud on the stairs': [72, '', 'at the end of a long trail of mud', k => { k.torch(); k.steps(-46); k.me(34, { sack: 9 }); k.mud(0, 1); k.mud(18, 4); }],
    'Fed the dinosaur hay': [90, '', 'offering hay to a dinosaur skeleton', k => { k.torch(); k.owner('rex', 40, { s: 1.15 }); k.me(-50, { face: 'side', sack: 0 }); k.hay(-12); }],
    'Tried to milk a toy': [91, '', 'with a bucket under a toy dog', k => { k.torch(); k.dog(18, { loc: 'factory', s: 1.5 }); k.bucket(22, 0.8); k.me(-44, { face: 'side', sack: 0 }); k.mark(64, -56, '?'); }],
    'Asked where the field is': [87, '', 'asking a sailor for directions', k => { k.guard(56, { loc: 'ship', calm: 1 }); k.me(-30, { face: 'side', sack: 0 }); k.mark(4, -64, '?'); k.tuft(-68); }],
    'Offered a horse a carrot': [85, '', 'holding a carrot out to a pantomime horse', k => { k.stage(); k.owner('panto', 44, { s: 0.85 }); k.me(-50, { face: 'side', sack: 0 }); k.carrot(-24, -30); }],
    'Asked the way to the pigs': [90, '', 'asking a palace guard about pigs', k => { k.guard(56, { loc: 'palace', calm: 1 }); k.me(-40, { face: 'side', sack: 0 }); k.pig(2, -62); }],
    'Stopped to make toast': [84, '', 'waiting for toast to pop up', k => { k.torch(); k.me(-46); k.table(16); k.toaster(16, -26); k.steam(16, -68); }],
    'Screamed at a statue': [88, '', 'screaming at a statue', k => { k.torch(); k.plinth(44, 26, 16); k.item('statue', 44, -34, 1.8); k.me(-38); k.bang(2, -58, 'AAAH!', 0.9); }],
    'Hid in a toy oven': [86, '', 'peeping out of a toy oven', k => { k.torch(); k.oven(-14); }],
    'Baked for the captain': [75, '', 'serving a cake to the captain', k => { k.owner('captain', 50); k.me(-46, { face: 'side', sack: 0 }); k.table(2); k.item('cake', 2, -36, 1); k.hearts(24, -70); }],
    'Fainted. Stage fright': [83, '', 'flat on the stage under a spotlight', k => { k.stage(); k.spot(-14); k.lying(-14); k.stars(24, -22); }],
    'Fainted near a duchess': [84, '', 'flat on a carpet behind a grand gown', k => { k.carpet(); k.owner('singer', 48, { away: 1 }); k.lying(-24); k.stars(12, -22); }],
    'Dozed off in the lobby': [78, '', 'asleep in a lobby armchair', k => { k.torch(); k.chair(-14); k.zzz(20, -52); }],
    'Mistaken for an exhibit': [94, 'was', 'standing on a plinth with a label', k => { k.torch(); k.rope(-14); k.plinth(-14, 40, 16, 1); k.me(-14, { y: -16, sack: 0, s: 0.92 }); }],
    'Napped on a conveyor': [89, '', 'asleep on a moving conveyor belt', k => { k.torch(); k.belt(-10, 170); k.lying(-14, -14); k.zzz(26, -42); k.item('robot', -80, -24, 1); }],
    'Told the crew a story': [76, '', 'telling two sailors a very long story', k => { k.me(-52); k.guard(26, { loc: 'ship', calm: 1 }); k.guard(74, { loc: 'ship', sleep: 1 }); k.mark(-20, -62, '…'); k.zzz(94, -56, 0.8); }],
    'Snored through Act Two': [85, '', 'snoring in a theatre seat', k => { k.stage(); for (const x of [-94, 66]) k.seat(x); k.chair(-14); k.zzz(22, -52); }],
    'Fell asleep on the throne': [92, '', 'fast asleep on the throne', k => { k.carpet(); k.throne(-14); k.zzz(28, -56); }],
    // the Grand Wedding
    'Caught the bouquet': [87, '', 'proudly holding up a bouquet in the light of a torch', k => { k.torch(); k.me(-14, { sack: 0 }); k.bouquet(8, -52); k.rays(8, -52, 20); k.hearts(-56, -44); }],
    'Cried at the speeches': [81, '', 'sobbing beside a microphone', k => { k.torch(); k.me(-22); k.drops(-2, -46); k.drops(-52, -46); k.mike(36); k.puddle(-22); }],
    'Asked for more cake': [85, '', 'holding out an empty plate beside a wedding cake', k => { k.torch(); k.me(-44, { face: 'side', sack: 0 }); k.plate(-20, -27); k.table(30); k.item('cake', 30, -38, 1.3); }],
    'Danced with an aunt': [92, '', 'waltzing with a great-aunt', k => { k.spot(-12); k.aunt(8); k.me(-30, { face: 'side', sack: 0, rot: -0.1 }); k.notes(48, -56); k.notes(-82, -48); k.hearts(76, -30); }],
    'Signed the guest book': [88, '', 'signing the guest book', k => { k.torch(); k.me(-36, { face: 'side', sack: 0 }); k.table(8); k.at(8, -38, () => k.book(0, 0), { s: 1.3 }); k.quill(8, -38); }],
    'Read out the wrong names': [84, '', 'reading from a book while everybody stares', k => { k.torch(); k.me(-34); k.book(-34, -26); k.aunt(40); k.mark(4, -52, '?'); k.mark(76, -50, '!'); }],
    'Threw rice. Hit an usher': [89, '', 'throwing rice at an usher', k => { k.guard(56, { loc: 'wedding' }); k.me(-44); k.hand(-24, -46); k.rice(-14, -50, 50, -46); k.mark(88, -50, '!'); }],
    'Put muddy boots on a pew': [80, '', 'asleep on a pew above a trail of mud', k => { k.torch(); k.pew(-10); k.lying(-14, -19); k.mud(-74, 2); k.mud(-58, 4); k.mud(24, 2); }],
    'Cried on the wedding cake': [90, '', 'crying onto a wedding cake', k => { k.torch(); k.table(6); k.item('cake', 6, -38, 1.3); k.me(-32, { face: 'side', sack: 0, rot: 0.14 }); k.drops(-10, -58); k.puddle(6); }],
    'Slept through the vows': [79, '', 'asleep at the end of a pew', k => { k.torch(); k.pew(-10); k.me(-14, { y: -14, rot: -0.16, sack: 0 }); k.zzz(12, -54); k.hearts(66, -48); }],
    // the odd rooms behind the lift
    'Lost at pinball': [80, '', 'dodging a giant pinball', k => { k.bumper(-74, '#e0394a'); k.bumper(70, '#1f8f93'); k.me(-22, { face: 'side', run: 1, flip: 1 }); k.ball(28); k.rays(28, -16, 23); }],
    'Too popular with puppies': [95, 'was', 'surrounded by adoring puppies', k => { k.me(-10); for (const [x, y, f, l] of [[-86, 0, 1, 'museum'], [-50, 4, 1, 'ship'], [28, 4, 0, 'museum'], [66, 0, 0, 'palace']]) k.dog(x, { loc: l, flip: f, s: 0.72, y }); k.hearts(-40, -46); k.hearts(26, -50); }],
    'Took the cake. Got caught': [82, '', 'carrying off an enormous cake', k => { k.torch(); k.me(-22, { face: 'side', run: 1, sack: 0 }); k.cake(18); }],
    'Got out of bed the wrong side': [84, '', 'climbing out of a giant’s bed', k => { k.bed(-34); k.me(46, { rot: 0.14 }); k.mark(76, -56, '!'); k.zzz(-54, -62); }],
    'Skated on thin ice': [81, '', 'on ice that is starting to crack', k => { k.ice(); k.me(-14, { rot: -0.24, face: 'side', run: 1, sack: 0 }); k.rays(-8, 0, 16); k.mark(28, -56, '!'); }],
    'Lost own lookalike contest': [96, '', 'coming second to a double', k => { k.plinth(-44, 24, 12); k.plinth(16, 24, 26); k.me(-44, { y: -12 }); k.me(16, { y: -26, s: 0.82, sack: 0 }); k.medal(16, -46); k.mark(-70, -58, '?'); }],
    // caught by somebody
    'Walked into a guard': [55, '', 'nose to nose with a guard', k => { k.guard(26, { dark: 1 }); k.me(-18, { face: 'side' }); k.rays(5, -36, 13); k.stars(4, -70); }],
    'Found by the detective': [79, 'was', 'under the detective’s magnifying glass', k => { k.glow(-30, -30, 40, '255,233,168', 0.6); if (root.HeatArt) k.at(36, 0, () => root.HeatArt.sleuth(k.g, { dir: Math.PI, m: 0, t: 0.12, chase: true })); else k.guard(36); k.me(-34); k.mark(2, -66, '!'); }],
    'Met a guard coming to help': [57, '', 'between two guards who are friends', k => { k.guard(62); k.guard(-70, { flip: 1, dark: 1 }); k.me(-10, { face: 'side' }); k.mark(24, -68, '!'); }],
    'Gave a guard an excuse': [58, '', 'explaining it all to a guard', k => { k.guard(44); k.me(-32, { face: 'side', sack: 0 }); k.hand(-12, -36); k.mark(4, -66, '…'); }],
    'Caught in the spotlight': [50, 'was', 'frozen in a spotlight', k => { k.spot(-14, 1); k.me(-14); k.mark(18, -60, '!'); }],
    'Heard by a dog': [45, 'was', 'tiptoeing past a dog with sharp ears', k => { k.me(-44, { face: 'side', run: 1, flip: 1 }); k.dog(34, { s: 1.15 }); k.mark(28, -52, '!'); }],
    'Far too noisy': [42, 'was', 'making far too much noise', k => { k.torch(); k.me(-14, { run: 1, face: 'side' }); k.bang(48, -50, 'CRASH!'); k.rays(-14, -30, 34); }],
    'Outrun by a guard': [30, 'was', 'with a guard one step behind', k => { k.guard(-48, { flip: 1, run: 1 }); k.me(28, { face: 'side', run: 1, sack: 12 }); }]
  };
  // Waking somebody up: funnier the sillier the sleeper.
  const SLEEPER = { duck: 78, panto: 77, walrus: 76, jack: 75, rex: 74, bear: 73, queen: 73, king: 71, singer: 70, mummy: 69 };
  const woke = (k, id) => { k.owner(id, 40, { chase: 1 }); k.me(-44, { face: 'side', run: 1, flip: 1, sack: 9 }); k.mark(0, -64, '!'); };
  const known = () => { for (const more of root.Mishaps || []) for (const [h, e] of Object.entries(more || {})) if (!Object.hasOwn(SET, h) && Array.isArray(e) && Number.isFinite(e[0])) SET[h] = e; return SET; };
  const UNKNOWN = [40, ':', 'caught in the light of a torch', k => { k.torch(); k.me(-14); k.mark(18, -60, '!'); }];
  const sleeper = how => { for (const id of ['king', ...Object.values(C.OWNERS).flat().map(o => o[0])]) if (C.NAMED[id] && how === `Woke ${C.NAMED[id][0].toLowerCase()}${C.NAMED[id].slice(1)}`) return id; return null; };
  // What the game knows about these words. Words from an old save, or from a building whose file isn't here, still get a scene.
  function look(how) {
    if (typeof how !== 'string' || !how.trim()) return null; const all = known(); if (Object.hasOwn(all, how)) return all[how];
    const id = sleeper(how); return id ? [SLEEPER[id] || 62, '', `running from ${C.NAMED[id][0].toLowerCase()}${C.NAMED[id].slice(1)}`, k => woke(k, id)] : UNKNOWN;
  }
  // ---- choosing. A surprise that has been out of the bag beats everything, as two things went wrong at once. Then the funniest way of being caught. The latest wins a tie.
  const LEFT = { toy: 'a squeaky toy', paper: 'a paper double', fish: 'a smelly fish' }, many = c => / earlier thieves$/.test(c.name);
  const left = c => typeof c.left === 'string' && Object.hasOwn(LEFT, c.left) ? c.left : null, score = c => (left(c) ? 200 : 0) + (look(c.how) || [0])[0];
  // The link with the best moment, or null when nobody ever wrote down what happened.
  function best(chain) { let b = null, top = 0; for (const c of chain) { const s = score(c); if (s && s >= top) { top = s; b = c; } } return b; }
  const low = s => s[0].toLowerCase() + s.slice(1), poss = n => n + (n.endsWith('s') ? '’' : '’s');
  function line(c, floor) {
    const you = !c.cpu, who = you ? 'You' : c.name, e = look(c.how), end = left(c) ? `. Left ${LEFT[c.left]} in the bag` : ''; if (!e) return (many(c) ? `${c.name} lost it` : `${who} lost it on floor ${floor || c.floor}`) + end;
    const how = c.how.replace(/ own /, you ? ' your own ' : ' their own '), j = e[1];
    return (j === ':' ? `${who}: ${how}` : j === 'own' ? `${you ? 'Your' : poss(who)} ${low(how)}` : `${who} ${j === 'was' ? you ? 'were ' : 'was ' : j === 'had' ? 'had ' : ''}${low(how)}`) + end;
  }
  // Everything a card needs. plain: nothing was written down and nothing was left in the bag, so the scene is a sack in a quiet corridor.
  function of(chain, loc) {
    const b = best(chain), c = b || chain.at(-1), e = b && look(b.how); const l = left(c); loc = loc || chain.map(c => home(c.how)).find(Boolean) || null;
    return { link: c, plain: !e && !l, loc, line: line(c), alt: (e ? `${c.cpu ? c.name : c.as || 'You'}, ${e[2]}` : 'A lost sack in a quiet corridor') + (l ? `. ${{ toy: 'A rubber chicken', paper: 'A paper double', fish: 'A smelly fish' }[l]} sticks out of the bag` : '') + '.', draw: e ? e[3] : null, value: chain.reduce((s, c) => s + c.add, 0), weight: WEIGHT };
  }
  // Bag stories on the wall don't say which building it was. Some of the words only happen in one.
  let homes = null; function home(how) { if (typeof how !== 'string') return null; if (!homes) { homes = {}; for (const id in C.LOCATIONS) { for (const h of (C.ENDS || {})[id] || []) homes[h] = id; for (const p of root.Home ? root.Home.PALS : []) if (p.how[id]) homes[p.how[id]] = id; for (const [o] of C.OWNERS[id]) homes[`Woke ${low(C.NAMED[o])}`] = id; } } return homes[how] || null; }

  const api = { best, line, of, look, score, home, SET, WEIGHT }; if (typeof module !== 'undefined') module.exports = api; root.Mishap = api; if (!root.document) return;

  // ---- the pictures. The floor is y 0. 116 units above and below it make 92; x runs a long way both ways, and a narrow phone shows about -175 to 175.
  const D = root.Deco, S = root.Sprites, { part, stroke, grad, gold, glow, grain, fan, box, oval } = D, INK = '#1c1019', TAU = Math.PI * 2, UP = 80, DOWN = 14, WIDE = 710;
  const ROOM = { any: ['#8a4a3c', '#3d1f2c', '#5c2a22', '#2b1216'], hotel: ['#8d2a40', '#3f0f1d', '#1d5f60', '#0c2c33'], museum: ['#47697f', '#1a2d3d', '#4a3a55', '#1d1728'], factory: ['#a5643a', '#4d2a1c', '#35505f', '#14242e'], ship: ['#24798d', '#0b3444', '#8a5a34', '#3c2216'], theatre: ['#8d1c3c', '#430a20', '#4c2f5e', '#1d1028'] };
  function backdrop(g, loc) {
    const [a, b, c, d] = ROOM[loc] || ((root.Scenery.PLACES[loc] || {}).room) || ROOM.any, h = WIDE / 2; box(g, -h, -UP, WIDE, UP, 0, grad(g, 0, -UP, 0, 0, b, a));
    g.globalAlpha = 0.13; for (let i = -12; i < 13; i++) fan(g, i * 30, -34 - (i % 2 ? 16 : 0), 17, '#f3d694', 1.3, 5); g.globalAlpha = 1;
    box(g, -h, -11, WIDE, DOWN + 11, 0, grad(g, 0, -11, 0, DOWN, c, d)); box(g, -h, -13.4, WIDE, 3, 0, gold(g, -h, -13, h, -10)); box(g, -h, -10.4, WIDE, 1.8, 0, '#00000060');
    glow(g, -14, -34, 120, '255,206,130', 0.42); g.globalAlpha = 0.3; oval(g, -14, 3, 92, 8, '#ffe2a0'); g.globalAlpha = 1;
  }
  function finish(g) { const h = WIDE / 2, q = g.createLinearGradient(-190, 0, 190, 0); q.addColorStop(0, '#05080cb0'); q.addColorStop(0.26, '#05080c00'); q.addColorStop(0.74, '#05080c00'); q.addColorStop(1, '#05080cb0'); g.fillStyle = q; g.fillRect(-h, -UP, WIDE, UP + DOWN); grain(g, -h, -UP, WIDE, UP + DOWN, 0.35); box(g, -h, DOWN - 3.6, WIDE, 4, 0, INK); box(g, -h, DOWN - 2.2, WIDE, 2.4, 0, gold(g, -h, 0, h, 4)); }

  // What each computer-made regular wears over the stripes. Everybody else has a scarf in a colour of their own.
  const WEARS = {
    'The Vicar': (p, s, c) => { p('M-10.6 -54 C-13 -71 13 -71 10.6 -54Z M-20 -54 C-12 -59 12 -59 20 -54 C12 -49.6 -12 -49.6 -20 -54Z', '#2a2434', [['M-7 -63 Q0 -67 6 -64 M-14 -54.6 Q0 -57.6 14 -54.6', '#75688a', 1.5]]); p(`M${c - 6} -39 h12 v5 h-12Z`, '#fffaf0', [], 1.2); p('M-10 -34 C-4 -37 4 -37 10 -34 L9 -15 L-9 -15Z', '#2a2434', [[`M${c} -33 V-16`, '#5b4f6d', 1.3]], 1.4); p(`M${c - 3} -39 h6 v5 h-6Z`, '#fffaf0', [], 1); },
    'Lady Luck': (p, s) => { p('M-12 -51 C-16 -70 16 -72 12 -51 C6 -57 -6 -57 -12 -51Z', '#3a2140', [['M-8 -60 Q0 -67 8 -60', '#8a5a9a', 1.8]]); p('M3 -62 C2 -76 14 -84 20 -76 C24 -68 12 -62 5 -60Z', '#ff8fb0', [['M5 -62 Q12 -70 18 -76', '#a83262', 1.2]], 1.4); p('M-9 -58 l6 -13 l9 4 l-6 13Z', '#fffaf0', [['M-1.6 -63 v0.1', '#c22f47', 4]], 1.3); },
    Wellies: (p, s) => { p(s ? 'M-12 -52 C-14 -66 8 -68 16 -54 L18 -51 L-4 -54Z' : 'M-13 -52 C-16 -66 16 -66 13 -52 C6 -56 -6 -56 -13 -52Z', '#8a6a42', [['M-9 -58 H9 M-4 -64 V-54 M4 -64 V-54', '#5f4526', 1.4]]); for (const x of [-5, 5]) p(`M${x - 4} -13 h8 v9 l4 4.6 h-12Z`, '#3f8a4a', [[`M${x - 2} -11 v8`, '#a5dc9a', 1.4]], 1.4); },
    Crumpet: p => { p('M-11 -53 L-12 -63 C-22 -66 -17 -80 -7 -76 C-3 -84 5 -84 8 -77 C18 -79 21 -66 12 -63 L11 -53 C5 -56 -5 -56 -11 -53Z', '#fffaf0', [['M-6 -62 V-70 M1 -62 V-72 M7 -62 V-69', '#c9bca4', 1.5]]); },
    'Old Tom': (p, s, c) => { p('M-12 -52 C-15 -72 15 -72 12 -52Z', '#2f5f8f', [['M-6 -68 V-52 M0 -70 V-52 M6 -68 V-52', '#173a5f', 1.4]]); p('M-13 -56 C-5 -59 5 -59 13 -56 L12.6 -50.6 C5 -53.4 -5 -53.4 -12.6 -50.6Z', '#c2374a', [], 1.4); p(`M${c - 8} -43 C${c - 4} -45 ${c + 4} -45 ${c + 8} -43 C${c + 10} -33 ${c + 4} -26 ${c} -25 C${c - 5} -26 ${c - 10} -33 ${c - 8} -43Z`, '#fffaf4', [[`M${c - 3} -40 Q${c} -38 ${c + 3} -40`, '#a99bb4', 1.4]], 1.4); }
  }, SCARF = ['#1f8f93', '#e0a63a', '#5f9a4a', '#d9694f', '#7d5bb8', '#4f86c4', '#d65a8c'];
  const seedOf = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };

  // The brushes. Everything stands on the floor at x unless it is given a y.
  const make = (g, link, loc) => {
    const who = link.cpu ? null : (C.THIEVES.find(t => t.name === link.as) || {}).id, gift = left(link), here = loc && C.LOCATIONS[loc] ? loc : 'hotel', P = (d, c, m = [], w = 1.8) => part(g, d, c, m, w), L = (d, c, w) => stroke(g, d, c, w);
    const at = (x, y, f, { s = 1, sx = 1, sy = 1, rot = 0 } = {}) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s * sx, s * sy); f(); g.restore(); };
    const R = (x, y, w, h, c, r = 2, m = [], e = 1.8) => P(`M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y}Z`, c, m, e);
    const ball = (x, y, r, c, m = []) => P(`M${x - r} ${y} A${r} ${r} 0 1 1 ${x + r} ${y} A${r} ${r} 0 1 1 ${x - r} ${y}Z`, c, m), shade = (x, w = 17) => oval(g, x, 2, w, 3.6, '#0000004d');
    const figure = ({ face = 'down', flip = 0, run = 0, sack = 5 }) => { g.scale(0.92, 0.92);
      const o = { face, flip: false, m: run ? 1 : 0, t: run ? 0.2 : 0.4, w: gift ? 0 : sack, wear: '' }; if (flip) g.scale(-1, 1); if (who) { S.thief(g, who, o); return; }
      if (!link.cpu) { dusk(o); return; } root.Cast.thieves.rival(g, o); const s = face === 'side', w = WEARS[link.name], c = s ? 5 : 0, p = (d, c, m = [], w = 1.6) => part(g, d, c, m, w); g.save(); if (run) { g.translate(0, -2.6); g.rotate(0.06); }
      if (w) w(p, s, c); else p(`M-9 -38 C-4 -35 5 -35 ${s ? 11 : 9} -38 L${s ? 10 : 9} -32.6 C4 -30 -4 -30 -9 -33Z M-7 -34 L-13 -22 L-7 -20 L-3 -32Z`, SCARF[seedOf(link.name) % SCARF.length], [['M-6 -34 Q2 -32 8 -35', '#ffffff80', 1.2]]); g.restore();
    };
    // An old save knows it was you, but not who you were that night: only an outline.
    const dusk = o => { const z = 3, c = document.createElement('canvas'); c.width = 80 * z; c.height = 90 * z; const q = c.getContext('2d'); q.setTransform(z, 0, 0, z, 40 * z, 80 * z); root.Cast.thieves.rival(q, o); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#1d1a2c'; q.fillRect(0, 0, c.width, c.height); g.drawImage(c, -40, -80, 80, 90); };
    const K = {
      g, P, R, at, loc: here,
      stroke: (d, c, w, dash) => { if (dash) g.setLineDash(dash); L(d, c, w); g.setLineDash([]); },
      glow: (x, y, r, c, a) => glow(g, x, y, r, c, a),
      under: f => { g.save(); g.beginPath(); g.rect(-WIDE / 2, -UP, WIDE, UP + 1); g.clip(); f(); g.restore(); },
      me: (x, o = {}) => { if (!o.y || o.y > -9) shade(x); at(x, o.y || 0, () => figure(o), o); },
      lying: (x, y = 0) => { shade(x, 32); at(x - 28, y - 9, () => figure({ sack: 0 }), { rot: Math.PI / 2 }); },
      guard: (x, { loc: l = here, flip = 0, run = 0, calm = 0, sleep = 0, dark = 0 } = {}) => { const k = flip ? 1 : -1; if (!calm && !sleep && !dark) { g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createLinearGradient(x + k * 20, 0, x + k * 170, 0); q.addColorStop(0, '#ffe9a0a8'); q.addColorStop(1, '#ffe9a000'); g.fillStyle = q; g.beginPath(); g.moveTo(x + k * 18, -27); g.lineTo(x + k * 170, -76); g.lineTo(x + k * 170, 12); g.fill(); g.restore(); } shade(x); at(x, 0, () => S.guard(g, l, { dir: flip ? 0 : Math.PI, m: run, t: 0.12, chase: !calm && !sleep, asleep: !!sleep }), { s: 0.88 }); },
      torch: () => { g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createLinearGradient(230, 0, -50, 0); q.addColorStop(0, '#ffe9a0b0'); q.addColorStop(1, '#ffe9a000'); g.fillStyle = q; g.beginPath(); g.moveTo(360, -40); g.lineTo(-60, -88); g.lineTo(-60, 14); g.lineTo(360, -30); g.fill(); g.restore(); },
      owner: (id, x, { s = 0.8, sleep = 0, chase = 0, away = 0 } = {}) => { shade(x, 22); at(x, 0, () => S.owner(g, id, { id, dir: away ? -Math.PI / 2 : Math.PI, m: 0, t: 0.35, mode: sleep ? 'sleep' : chase ? 'chase' : 'idle' }), { s }); },
      dog: (x, { loc: l = here, flip = 0, s = 1, y = 0 } = {}) => { if (y > -9) shade(x, 20 * s); at(x, y, () => S.dog(g, l, { dir: flip ? 0 : Math.PI, m: 0, t: 0.3, mode: 'patrol' }), { s: s * 1.1 }); },
      folk: (id, x, s = 0.88) => { shade(x); at(x, 0, () => S.folk(g, id, 0, { dir: 0, m: 0, t: 0 }), { s }); },
      gift: (x, s) => { shade(x, 28); at(x, 0, () => S.gift(g, { m: 0, t: 0 }), { s }); },
      item: (kind, x, y, s = 1, rot = 0) => at(x, y, () => root.Scenery.raw(g, { x: 0, y: 0, kind, on: false }, 0), { s, rot }),
      sack: (x, y = 0, rot = 0) => { if (!y) shade(x, 20); at(x, y, () => { P('M-7 -33 C-24 -26 -25 -6 -17 0 C-8 3 10 3 18 0 C26 -8 23 -26 7 -33Z', grad(g, -18, -30, 18, 0, '#f0dcb0', '#c0a066', '#7c6030'), [['M-17 -10 C-14 -4 6 0 22 -8 L22 6 H-22Z', '#5a421f70'], ['M-10 -27 Q-17 -18 -15 -10', '#fff3d0', 2]]); P('M-7 -34 L-12 -43 Q0 -38 12 -43 L7 -34Z', '#d9c08a', [], 1.6); L('M-8 -33.4 H8', INK, 5); L('M-8 -33.4 H8', '#a3233a', 2.8); }, { rot }); },
      mark: (x, y, c, s = 1) => at(x, y, () => { g.font = "400 25px 'Lilita One',system-ui,sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 6; g.strokeText(c, 0, 0); g.fillStyle = '#ffe08a'; g.fillText(c, 0, 0); }, { s, rot: 0.08 }),
      bang: (x, y, c, s = 1) => at(x, y, () => { g.font = "400 17px 'Lilita One',system-ui,sans-serif"; const w = g.measureText(c).width / 2 + 13; let d = ''; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, k = i % 2 ? 0.8 : 1.08; d += `${i ? 'L' : 'M'}${(Math.cos(a) * w * k).toFixed(1)} ${(Math.sin(a) * 19 * k).toFixed(1)}`; } P(d + 'Z', '#fff3d6', [], 2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#a3233a'; g.fillText(c, 0, 1); }, { s, rot: -0.07 }),
      rays: (x, y, r) => { for (let i = 0; i < 9; i++) { const a = Math.PI + (i + 0.5) / 9 * Math.PI, u = Math.cos(a), v = Math.sin(a); for (const [c, w] of [[INK, 4.2], ['#ffe9a8', 2]]) L(`M${(x + u * r).toFixed(1)} ${(y + v * r).toFixed(1)} L${(x + u * (r + 6)).toFixed(1)} ${(y + v * (r + 6)).toFixed(1)}`, c, w); } },
      stars: (x, y) => { for (const [a, b, r] of [[-15, 3, 4.6], [0, -4, 6], [15, 3, 4.6]]) { let d = ''; for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.45 : r; d += `${i ? 'L' : 'M'}${(x + a + Math.cos(t) * k).toFixed(1)} ${(y + b + Math.sin(t) * k).toFixed(1)}`; } P(d + 'Z', '#ffd666', [], 1.5); } },
      hearts: (x, y) => { for (const [a, b, s] of [[0, 0, 1], [15, -9, 0.65]]) at(x + a, y + b, () => P('M0 7 C-13 -2 -8 -11 0 -5 C8 -11 13 -2 0 7Z', '#ff7a94', [['M-5 -4 q2 -3 4 -1', '#ffd0d8', 1.5]], 1.7), { s }); },
      notes: (x, y) => { K.mark(x, y, '♪', 0.9); K.mark(x + 20, y - 8, '♫', 0.75); },
      zzz: (x, y, k = 1) => { K.mark(x, y + 7, 'z', 0.7 * k); K.mark(x + 14 * k, y - 1, 'z', 0.85 * k); K.mark(x + 30 * k, y - 9, 'Z', k); },
      hand: (x, y) => at(x, y, () => { L('M-9 12 L-1 2', INK, 7); L('M-9 12 L-1 2', '#2b2540', 4.4); P('M-5 2 C-8 -3 -7 -6 -4 -5 L-3 -11 Q-1 -13 0 -11 L0.6 -12.6 Q3 -14 3.6 -11.6 L4.4 -11 Q7 -11.4 6.6 -8 L6 0 C4 6 -2 6 -5 2Z', '#fffaf0', [], 1.5); L('M11 -14 q5 4 4 10', '#ffe9a8', 2); }),
      print: (x, y, s) => { g.globalAlpha = 0.62; at(x, y, () => { oval(g, 0, 0, 5, 5.6, '#fff3d6'); for (const [a, b] of [[-5.4, -6], [-2, -9.6], [2, -9.6], [5.4, -6.4], [8, 0]]) oval(g, a, b, 1.8, 3.2, '#fff3d6', a * 0.09); }, { s, rot: 0.2 }); g.globalAlpha = 1; },
      halo: (x, y) => { glow(g, x, y + 10, 42, '255,240,180', 0.6); g.lineWidth = 6; for (const [c, w] of [[INK, 6], ['#ffd666', 3]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, 17, 5, 0, 0, TAU); g.stroke(); } },
      drops: (x, y) => { for (const [a, b] of [[0, 0], [10, 6], [2, 14], [15, 17]]) P(`M${x + a} ${y + b - 5} q4.6 6 0 8 q-4.6 -2 0 -8Z`, '#9fe4f0', [], 1.3); },
      steam: (x, y) => { for (const a of [-8, 4]) L(`M${x + a} ${y + 8} q-5 -5 0 -9 q5 -4 0 -9`, '#ffffffa0', 2.4); },
      puff: x => { for (const [a, b, r] of [[0, -5, 7], [-12, -3, 5], [-22, -3, 3.4]]) ball(x + a, b, r, '#e9d3b6'); },
      green: x => { g.globalAlpha = 0.5; oval(g, x + 8, -46, 9, 8, '#7fd05a'); g.globalAlpha = 1; },
      // a wedding's
      bouquet: (x, y) => { P(`M${x - 5} ${y + 5} L${x - 2} ${y + 22} h5 L${x + 6} ${y + 5}Z`, '#4aa05f'); L(`M${x - 5} ${y + 12} h11`, '#fffaf0', 4); for (const [a, b, c] of [[-10, 2, '#ff9db4'], [10, 2, '#fffaf0'], [-6, -8, '#fffaf0'], [6, -8, '#ff9db4'], [0, 1, '#e0394a']]) ball(x + a, y + b, 7, c, [[`M${x + a - 3} ${y + b} q3 -4 6 0 q-3 4 -4 0`, '#7a2a3a90', 1.3]]); },
      aunt: x => { const W = root.WeddingFolk; if (!W || !W.aunt) return K.folk('herald', x); shade(x); at(x, 0, () => W.aunt(g, { x: 0, y: 0, k: 0, dir: Math.PI, m: 0, dizzy: 0 }, 0, true, false), { s: 0.8 }); },
      mike: x => { shade(x, 12); L(`M${x} -46 V0 M${x - 9} 0 H${x + 9}`, INK, 5.6); L(`M${x} -46 V0 M${x - 9} 0 H${x + 9}`, '#c9d2da', 3); ball(x - 2, -50, 6.4, '#4a4458', [[`M${x - 7} -51 h10`, '#a9a2bb', 1.6]]); },
      plate: (x, y) => { oval(g, x, y, 14, 4.6, INK); oval(g, x, y - 0.8, 12.4, 3.4, '#fffaf0'); oval(g, x, y - 0.4, 7, 1.8, '#d9cdbb'); },
      quill: (x, y) => { L(`M${x + 6} ${y + 5} L${x + 20} ${y - 20}`, INK, 3.4); P(`M${x + 9} ${y - 3} C${x + 8} ${y - 18} ${x + 18} ${y - 32} ${x + 30} ${y - 34} C${x + 31} ${y - 20} ${x + 23} ${y - 8} ${x + 9} ${y - 3}Z`, '#fffaf0', [[`M${x + 9} ${y - 3} L${x + 28} ${y - 32}`, '#b9a98c', 1.5]]); },
      rice: (x, y, X, Y) => { for (let i = 0; i < 17; i++) { const u = (i + 1) / 18, a = x + (X - x) * u, b = y + (Y - y) * u - Math.sin(u * Math.PI) * 14 + (i * 7 % 5 - 2) * 5; L(`M${a} ${b} l3.6 -1.6`, INK, 4.2); L(`M${a} ${b} l3.6 -1.6`, '#fffaf0', 2.4); } },
      pew: x => { shade(x, 62); for (const a of [-54, 54]) R(x + a - 5, -40, 10, 41, '#7a4526', 3); R(x - 54, -42, 108, 20, '#a8632f', 3, [[`M${x - 48} -37 H${x + 48}`, '#d99a5c', 2]]); R(x - 56, -17, 112, 7, '#c98a4a', 2); },
      puddle: x => { oval(g, x, 3, 26, 4.4, '#9fe4f0b0'); oval(g, x - 6, 2, 9, 1.4, '#e8fbff'); },
      // furniture and props
      wardrobe: x => { shade(x, 40); R(x - 30, -74, 60, 75, '#6b3522', 3, [[`M${x - 30} -72 H${x + 30}`, '#c98a5a', 3]]); R(x - 23, -67, 46, 65, '#1d0f16', 1); for (const [a, c] of [[-17, '#8d1c33'], [16, '#1f7f7f']]) P(`M${x + a - 7} -64 h14 l3 32 h-20Z`, c, [], 1.4); g.save(); g.beginPath(); g.rect(x - 22, -78, 44, 76); g.clip(); at(x, -4, () => figure({ sack: 0 }), { s: 0.93 }); g.restore(); for (const k of [-1, 1]) P(`M${x + k * 23} -68 L${x + k * 43} -73 V5 L${x + k * 23} -1Z`, grad(g, x + k * 23, 0, x + k * 43, 0, '#a35f38', '#6b3522'), [[`M${x + k * 28} -62 L${x + k * 38} -65 V-38 L${x + k * 28} -37Z M${x + k * 28} -30 L${x + k * 38} -31 V-5 L${x + k * 28} -7Z`, '#4a2214', 1.5]]); },
      signs: x => { shade(x, 10); R(x - 3, -70, 6, 71, '#7a4a28', 1); P(`M${x - 34} -58 L${x - 25} -67 H${x + 14} V-49 H${x - 25}Z`, '#2f8a5c', [[`M${x - 26} -58 H${x + 6} M${x - 26} -58 l7 -5 M${x - 26} -58 l7 5`, '#fff6dc', 2.6]]); P(`M${x + 34} -36 L${x + 25} -45 H${x - 14} V-27 H${x + 25}Z`, '#2f8a5c', [[`M${x + 26} -36 H${x - 6} M${x + 26} -36 l-7 -5 M${x + 26} -36 l-7 5`, '#fff6dc', 2.6]]); },
      clogs: x => { for (const [a, b, r] of [[-12, 1, -0.2], [12, -3, 0.12]]) at(x + a, b, () => P('M-12 0 V-10 C-6 -13 -2 -12 2 -8 C8 -8 15 -9 18 -6 C18 -2 14 0 10 0Z', '#e0a63a', [['M-8 -8 Q-3 -9 2 -5', '#fff0b8', 1.8]]), { rot: r }); },
      plant: x => { R(x - 13, -18, 26, 19, '#b0623a', 3, [[`M${x - 12} -13 H${x + 12}`, '#7a3a20', 2]]); for (const [a, b, c] of [[-26, -40, '#2f7a4a'], [24, -42, '#2f7a4a'], [-14, -54, '#4aa05f'], [13, -56, '#4aa05f'], [0, -44, '#2f7a4a']]) P(`M${x} -17 Q${x + a * 0.2 - 8} ${b * 0.7} ${x + a} ${b} Q${x + a * 0.5 + 9} ${b * 0.5} ${x} -17Z`, c, [[`M${x} -18 Q${x + a * 0.35} ${b * 0.6} ${x + a} ${b}`, '#b5e8a8', 1]], 1.5); },
      mop: x => { L(`M${x + 1} -76 L${x} -12`, INK, 6); L(`M${x + 1} -76 L${x} -12`, '#c98a4a', 3.2); P(`M${x - 5} -14 h10 C${x + 14} -8 ${x + 15} 0 ${x + 13} 2 H${x - 13} C${x - 15} 0 ${x - 14} -8 ${x - 5} -14Z`, '#f3ead8', [[`M${x - 5} -9 L${x - 8} 1 M${x} -10 V1 M${x + 5} -9 L${x + 8} 1`, '#a99c84', 1.5]]); },
      bucket: (x, s = 1) => at(x, 0, () => { P('M-12 -20 H12 L9 1 H-9Z', '#8fa8b8', [['M-8 -16 L-6 -2', '#dff0f8', 2.4]]); L('M-12 -20 C-10 -34 10 -34 12 -20', INK, 2); }, { s }),
      minibar: x => { shade(x, 26); R(x - 24, -48, 48, 49, '#efe3cb', 4); R(x - 19, -43, 38, 39, '#fff0b8', 2); glow(g, x + 4, -24, 62, '255,240,180', 0.75); L(`M${x - 19} -24 H${x + 19}`, '#8d7a5a', 2); for (const [a, b, c] of [[-13, -25, '#3f8a4a'], [-4, -25, '#a3233a'], [6, -25, '#3f8a4a'], [13, -25, '#e0a63a'], [-11, -4, '#e0a63a'], [0, -4, '#1f8f93'], [10, -4, '#a3233a']]) { R(x + a - 3, b - 9, 6, 9, c, 1, [], 1.1); R(x + a - 1.2, b - 14, 2.4, 5, c, 0.6, [], 1); } P(`M${x - 24} -48 L${x - 42} -53 V6 L${x - 24} 1Z`, '#d6c6a4', [[`M${x - 37} -28 v10`, '#7a6a4a', 2.4]]); },
      bottle: (x, y = 0, down = 0) => at(x, down ? -4 : y, () => { P('M-4 0 V-11 L-1.8 -15 V-20 H1.8 V-15 L4 -11 V0Z', '#3f8a4a', [['M-1.6 -10 V-2', '#a5dc9a', 1.4]], 1.4); }, { rot: down ? 1.57 : 0 }),
      trolley: x => { shade(x, 30); for (const a of [-24, 24]) { L(`M${x + a} -30 V-4`, INK, 5); L(`M${x + a} -30 V-4`, '#d9a856', 2.6); ball(x + a, -2, 4, '#3a2f3e'); } R(x - 30, -14, 60, 4, '#d9a856', 1); P(`M${x - 33} -34 H${x + 33} L${x + 30} -20 L${x + 20} -25 L${x + 10} -20 L${x} -25 L${x - 10} -20 L${x - 20} -25 L${x - 30} -20Z`, '#fffaf0', [[`M${x - 30} -31 H${x + 30}`, '#d6c6b0', 1.4]]); P(`M${x - 19} -36 C${x - 19} -60 ${x + 19} -60 ${x + 19} -36Z`, grad(g, x - 18, -54, x + 18, -36, '#ffffff', '#a9b8c4', '#66788a'), [[`M${x - 12} -40 Q${x - 11} -50 ${x - 3} -51`, '#fff', 2.4]]); ball(x, -56, 3, '#e3b768'); L(`M${x - 23} -35.4 H${x + 23}`, INK, 4); L(`M${x - 23} -35.4 H${x + 23}`, '#dfe8f0', 2); },
      label: x => { K.plinth(x, 15, 22); R(x - 12, -46, 24, 18, '#fff6dc', 1, [[`M${x - 8} -41 h16 M${x - 8} -37 h16 M${x - 8} -33 h10`, '#6b4a3a', 1.6]]); L(`M${x} -28 V-22`, INK, 2.6); },
      plinth: (x, w, h, sign = 0) => { shade(x, w); R(x - w, -4, w * 2, 6, '#8f88a0', 1); R(x - w + 4, -h + 3, w * 2 - 8, h - 6, '#b9b2c6', 0.5, [[`M${x - w + 8} ${-h + 6} V-5`, '#e6e1ee', 2]]); R(x - w, -h - 1, w * 2, 5, '#cfc9d8', 1); if (sign) R(x - 12, -h + 5, 24, 8, '#e3b768', 1, [[`M${x - 8} ${-h + 8} h16 M${x - 6} ${-h + 10.6} h12`, '#5b3518', 1]], 1.2); },
      rope: x => { for (const k of [-1, 1]) { shade(x + k * 72, 8); L(`M${x + k * 72} -34 V0`, INK, 6); L(`M${x + k * 72} -34 V0`, '#e3b768', 3.4); ball(x + k * 72, -37, 4.4, '#f3d694'); L(`M${x + k * 72} -30 Q${x + k * 56} -10 ${x + k * 41} -18`, INK, 6.4); L(`M${x + k * 72} -30 Q${x + k * 56} -10 ${x + k * 41} -18`, '#c22f47', 3.8); } },
      train: x => { for (let i = -5; i < 9; i++) R(x + i * 15, 2, 6, 5, '#6b4a2c', 0.5, [], 1); L(`M${x - 90} 2 H${x + 140}`, '#c9d2da', 2.4); R(x - 62, -24, 34, 20, '#2f7fb0', 2); L(`M${x - 28} -8 H${x - 18}`, INK, 4); R(x - 20, -40, 20, 34, '#c22f47', 2); R(x - 15, -35, 10, 11, '#ffe9a8', 1); R(x - 2, -26, 30, 20, '#e0394a', 6, [[`M${x + 2} -21 H${x + 24}`, '#ff9aa6', 2.4]]); P(`M${x + 13} -26 L${x + 10} -42 H${x + 24} L${x + 21} -26Z`, '#f0c766'); for (const [a, b, r] of [[14, -52, 6], [4, -62, 8], [-10, -68, 6]]) ball(x + a, b, r, '#efe6ee'); for (const a of [-54, -36, -12, 6, 21]) ball(x + a, -3, 5.6, '#f0c766', [[`M${x + a} -3 v0.1`, '#7a4a1e', 3.6]]); P(`M${x + 28} -8 L${x + 38} 1 H${x + 24}Z`, '#8d5f2a'); },
      belt: (x, w) => { R(x - w / 2, -13, w, 12, '#3a3444', 6, [[`M${x - w / 2} -10 H${x + w / 2}`, '#8a8298', 2]]); for (let i = 0; i < w / 22 - 1; i++) ball(x - w / 2 + 14 + i * 22, -6, 3.6, '#e0a63a'); for (let i = 0; i < 4; i++) L(`M${x - w / 2 + 22 + i * 42} 7 h14 l-4 -3 m4 3 l-4 3`, '#ffe9a8', 1.8); },
      porthole: (x, y) => { ball(x, y, 19, '#e3b768'); ball(x, y, 14, '#0e3a56', [[`M${x - 16} ${y + 4} q8 -7 16 0 t16 0 V${y + 18} H${x - 16}Z`, '#2f8fa8'], [`M${x + 4} ${y - 6} v0.1`, '#fff3cf', 7]]); },
      rail: () => { for (const a of [-6, -28]) { L(`M-355 ${a} H355`, INK, 6); L(`M-355 ${a} H355`, '#fffaf0', 3.6); } for (let i = -8; i < 9; i++) { L(`M${i * 42 + 10} -30 V2`, INK, 6); L(`M${i * 42 + 10} -30 V2`, '#fffaf0', 3.6); } },
      water: (x, w, front = 0) => { P(`M${x - w} ${front ? 0 : -9} q${w / 8} -8 ${w / 4} 0 t${w / 4} 0 t${w / 4} 0 t${w / 4} 0 t${w / 4} 0 t${w / 4} 0 t${w / 4} 0 t${w / 4} 0 V16 H${x - w}Z`, front ? '#2f9fbc' : '#1f7f9c', [[`M${x - w} ${front ? 5 : -4} q${w / 8} -7 ${w / 4} 0 t${w / 4} 0 t${w / 4} 0 t${w / 4} 0 t${w / 4} 0 t${w / 4} 0 t${w / 4} 0 t${w / 4} 0`, '#a8ecf2', 2]]); },
      splash: (x, s = 1) => at(x, -8, () => { for (const k of [-1, 1]) P(`M${k * 18} 2 C${k * 22} -14 ${k * 36} -22 ${k * 44} -20 C${k * 38} -12 ${k * 34} -4 ${k * 32} 3Z`, '#bff2f6', [], 1.6); for (const [a, b] of [[-36, -34], [38, -36], [-52, -14], [54, -12]]) ball(a, b, 2.8, '#dffaff'); }, { s }),
      barrel: x => { shade(x, 24); at(x, -20, () => { ball(0, 0, 21, '#a8632f', [['M-21 -7 H21 M-21 7 H21', '#6b3a1c', 2]]); ball(0, 0, 14, '#c98a4a', [['M-5 -14 V14 M5 -14 V14', '#8a5426', 1.8]]); oval(g, 0, 0, 3, 3, INK); }, { rot: 0.5 }); L(`M${x + 28} -34 q7 14 0 28 M${x + 36} -28 q5 10 0 18`, '#ffe9a8', 2.2); },
      wheel: x => { shade(x, 14); P(`M${x - 5} -24 h10 l4 25 h-18Z`, '#7a4a28'); at(x, -36, () => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + 0.2, u = Math.cos(a) * 25, v = Math.sin(a) * 25, d = `M${-u} ${-v} L${u} ${v}`; L(d, INK, 6.4); L(d, '#c98a4a', 3.6); } for (const [c, w] of [[INK, 8.6], ['#a8632f', 5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, 17, 0, TAU); g.stroke(); } ball(0, 0, 5, '#e3b768'); }); },
      stage: () => { box(g, -355, -11, 710, 26, 0, grad(g, 0, -11, 0, 14, '#a8683a', '#4a2816')); for (let i = -11; i < 12; i++) L(`M${i * 30} -11 L${i * 33} 14`, '#3a1c1080', 1.4); L('M-355 -11 H355', INK, 1.8); for (const k of [-1, 1]) P(`M${k * 360} -84 H${k * 104} C${k * 112} -50 ${k * 128} -22 ${k * 138} 3 H${k * 360}Z`, grad(g, k * 104, 0, k * 200, 0, '#c22f47', '#6d1128'), [[`M${k * 122} -84 C${k * 128} -50 ${k * 142} -24 ${k * 150} 3 M${k * 142} -84 C${k * 146} -50 ${k * 158} -24 ${k * 164} 3 M${k * 164} -84 V3`, '#5d1022', 3]]); P('M-360 -84 H360 V-72 H352 Q334 -62 316 -72 T280 -72 T244 -72 T208 -72 T172 -72 T136 -72 T100 -72 T64 -72 T28 -72 T-8 -72 T-44 -72 T-80 -72 T-116 -72 T-152 -72 T-188 -72 T-224 -72 T-260 -72 T-296 -72 T-332 -72 L-360 -72Z', '#a3233a', [], 1.8); },
      spot: x => { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = grad(g, 0, -UP, 0, 6, '#fff2b858', '#fff2b8a0'); g.beginPath(); g.moveTo(x - 9, -UP); g.lineTo(x + 9, -UP); g.lineTo(x + 42, 3); g.lineTo(x - 42, 3); g.fill(); oval(g, x, 3, 42, 7, '#fff2b870'); g.restore(); },
      hole: (x, w) => { P(`M${x - w} 1 L${x - w + 9} -9 H${x + w - 9} L${x + w} 1Z`, '#0d070c'); P(`M${x + w - 9} -9 L${x + w + 10} -30 L${x + w + 18} -22 L${x + w} 1Z`, '#8a5230', [], 1.7); P(`M${x - w + 9} -9 L${x - w - 10} -30 L${x - w - 18} -22 L${x - w} 1Z`, '#8a5230', [], 1.7); },
      rose: (x, r = 0) => at(x, 2, () => { L('M0 0 L18 -4', '#2f7a4a', 2.6); ball(21, -5, 4.6, '#e0394a', [['M19 -6 q3 -2 4 1', '#8d1430', 1.3]]); }, { rot: r }),
      carpet: () => { box(g, -355, -7, 710, 17, 0, INK); box(g, -355, -5.4, 710, 14, 0, grad(g, 0, -5, 0, 9, '#c22f47', '#8d1c33')); box(g, -355, -3.6, 710, 1.6, 0, '#f0c766'); box(g, -355, 5.4, 710, 1.6, 0, '#f0c766'); },
      slippers: x => { for (const k of [-1, 1]) at(x + k * 14, 3, () => { P('M-11 0 C-14 -12 10 -15 14 -4 C15 0 12 1 9 1 H-9Z', '#ff8fb0', [['M-6 -7 Q2 -11 9 -6', '#ffd6e2', 2]]); ball(4, -11, 5, '#fffaf4'); }, { sx: k }); },
      book: (x, y) => { P(`M${x} ${y} C${x - 6} ${y - 5} ${x - 13} ${y - 5} ${x - 16} ${y - 2} V${y + 11} C${x - 12} ${y + 8} ${x - 6} ${y + 8} ${x} ${y + 12} C${x + 6} ${y + 8} ${x + 12} ${y + 8} ${x + 16} ${y + 11} V${y - 2} C${x + 13} ${y - 5} ${x + 6} ${y - 5} ${x} ${y}Z`, '#fffaf0', [[`M${x} ${y} V${y + 12} M${x - 12} ${y + 2} h8 M${x - 12} ${y + 5} h8 M${x + 4} ${y + 2} h8 M${x + 4} ${y + 5} h8`, '#8a6a52', 1.2]]); },
      boat: x => { for (const a of [-34, 34]) L(`M${x + a} -80 V-30`, '#e9dcc0', 2); shade(x, 46); P(`M${x - 56} -32 H${x + 56} C${x + 50} -10 ${x + 36} -4 ${x + 20} -4 H${x - 20} C${x - 36} -4 ${x - 50} -10 ${x - 56} -32Z`, '#fffaf0', [[`M${x - 56} -25 H${x + 56}`, '#c22f47', 5], [`M${x - 46} -14 H${x + 46}`, '#c9bca4', 1.6]]); },
      coats: x => { shade(x, 18); L(`M${x - 13} 1 L${x} -8 L${x + 13} 1 M${x} -72 V-6`, INK, 6.6); L(`M${x - 13} 1 L${x} -8 L${x + 13} 1 M${x} -72 V-6`, '#8a5230', 3.8); P(`M${x - 3} -60 C${x - 18} -58 ${x - 21} -40 ${x - 19} -14 H${x + 19} C${x + 21} -40 ${x + 18} -58 ${x + 3} -60 L${x} -50Z`, grad(g, x - 18, 0, x + 18, 0, '#3a6aa8', '#1f3a6a'), [[`M${x} -50 V-14`, '#12264a', 1.8], [`M${x + 5} -42 v0.1 M${x + 5} -32 v0.1 M${x + 5} -22 v0.1`, '#f0c766', 4]]); P(`M${x - 17} -66 C${x - 8} -70 ${x + 8} -70 ${x + 17} -66 C${x + 10} -61 ${x - 10} -61 ${x - 17} -66Z M${x - 10} -68 C${x - 11} -82 ${x + 11} -82 ${x + 10} -68Z`, '#2a2434', [[`M${x - 9} -70 H${x + 9}`, '#c22f47', 3]]); },
      lift: x => { R(x - 38, -78, 76, 80, '#c98f42', 2); R(x - 30, -72, 60, 66, '#1a1018', 1); R(x - 30, -12, 60, 10, '#5a3a2a', 0.5); g.save(); g.beginPath(); g.rect(x - 29, -72, 58, 60); g.clip(); at(x, -13, () => figure({ sack: 0 }), { s: 0.82 }); g.restore(); L(`M${x - 28} -13 H${x + 28}`, '#f0c766', 2.4); for (let i = -3; i < 4; i++) L(`M${x + i * 9 - 4} -71 L${x + i * 9 + 4} -14 M${x + i * 9 + 4} -71 L${x + i * 9 - 4} -14`, '#e3b76890', 1.3); },
      coin: (x, y) => { ball(x, y, 8, '#ffd666', [[`M${x - 4} ${y - 3} Q${x - 1} ${y - 6} ${x + 3} ${y - 4}`, '#fff6cf', 1.8], [`M${x} ${y - 3} v6`, '#a86d14', 2]]); },
      medal: (x, y) => { P(`M${x - 6} ${y - 11} h5 l1 7 l1 -7 h5 l-4 11 h-4Z`, '#c22f47', [], 1.2); ball(x, y + 3, 5.6, '#ffd666', [[`M${x} ${y} v6`, '#a86d14', 1.8]]); },
      steps: x => { for (let i = 0; i < 4; i++) { const X = x - 78 + i * 24, Y = -48 + i * 12; R(X, Y, 26, 2 - Y, '#b07a4a', 0.5); R(X, Y, 26, 4, '#c22f47', 0.5, [], 1.3); K.mud(X + 12, Y - 1); } },
      mud: (x, y) => { at(x, y, () => { P('M-6 1 C-7 -3 0 -5 3 -3 C8 -4 10 0 6 2 C2 3 -4 3 -6 1Z', '#4a2c18', [], 1.1); }); },
      hay: x => { for (let i = -5; i < 6; i++) { L(`M${x} -4 Q${x + i * 2} -18 ${x + i * 4.6} ${-30 + Math.abs(i) * 2.4}`, INK, 4.4); } for (let i = -5; i < 6; i++) L(`M${x} -4 Q${x + i * 2} -18 ${x + i * 4.6} ${-30 + Math.abs(i) * 2.4}`, i % 2 ? '#ffd666' : '#d9a02c', 2.4); L(`M${x - 8} -14 Q${x} -11 ${x + 8} -14`, '#a3233a', 3); },
      tuft: x => { for (const a of [-8, -3, 3, 8]) L(`M${x} 2 Q${x + a * 0.4} -8 ${x + a} -13`, '#6fbf5a', 2.6); },
      carrot: (x, y) => at(x, y, () => { for (const a of [-6, 0, 6]) L(`M-7 0 L-16 ${a}`, '#4aa05f', 3); P('M-8 -5 C0 -6 12 -3 19 1 C10 5 0 6 -8 5 Q-11 0 -8 -5Z', '#f58a2c', [['M-2 -4 v3 M4 -3 v3', '#b8560f', 1.4]]); }),
      pig: (x, y) => { P(`M${x - 22} ${y} C${x - 22} ${y - 17} ${x + 22} ${y - 17} ${x + 22} ${y} C${x + 22} ${y + 12} ${x + 4} ${y + 15} ${x - 8} ${y + 13} L${x - 20} ${y + 22} L${x - 16} ${y + 10} C${x - 20} ${y + 7} ${x - 22} ${y + 4} ${x - 22} ${y}Z`, '#fffaf0'); for (const k of [-1, 1]) P(`M${x + k * 4} ${y - 8} l${k * 7} -3 l${k * 0.4} 7Z`, '#f08aa4', [], 1.2); ball(x, y, 9, '#ffa9bd'); oval(g, x, y + 2.4, 4.6, 3.4, '#e06a88'); for (const k of [-1, 1]) { oval(g, x + k * 1.7, y + 2.4, 0.9, 1.3, INK); oval(g, x + k * 3.6, y - 3, 1.1, 1.3, INK); } },
      table: x => { shade(x, 26); for (const a of [-20, 20]) { L(`M${x + a} -22 V1`, INK, 6); L(`M${x + a} -22 V1`, '#a8632f', 3.4); } R(x - 27, -27, 54, 6, '#c98a4a', 2); },
      toaster: (x, y) => { for (const a of [-7, 5]) R(x + a - 5, y - 38, 12, 15, '#d9964a', 3, [[`M${x + a - 1} ${y - 34} h4`, '#ffe0a8', 2]]); R(x - 17, y - 21, 34, 21, '#c9d6de', 6, [[`M${x - 12} ${y - 15} H${x + 6}`, '#ffffff', 2.4]]); R(x + 16, y - 14, 5, 5, '#a3233a', 1, [], 1.3); K.rays(x, y - 26, 21); },
      oven: x => { shade(x, 34); R(x - 32, -72, 64, 73, '#ff8fb0', 5, [[`M${x - 27} -66 V-4`, '#ffd0dc', 3]]); for (const a of [-18, -6, 6, 18]) ball(x + a, -63, 3.6, '#fffaf0'); R(x - 25, -54, 50, 42, '#2a1420', 3); glow(g, x, -30, 34, '255,150,70', 0.8); g.save(); g.beginPath(); g.rect(x - 24, -53, 48, 40); g.clip(); at(x, 17, () => figure({ sack: 0 }), { s: 0.95 }); g.restore(); P(`M${x - 25} -12 H${x + 25} L${x + 30} 4 H${x - 30}Z`, '#d65a8c', [[`M${x - 14} -2 H${x + 14}`, '#fffaf0', 3]]); },
      chair: x => { shade(x, 30); P(`M${x - 24} -54 C${x - 22} -64 ${x + 22} -64 ${x + 24} -54 V-6 H${x - 24}Z`, '#1f7f7f', [[`M${x - 16} -52 V-24 M${x + 16} -52 V-24`, '#5fc0b8', 2]]); at(x, -8, () => figure({ sack: 0 }), { s: 0.88, rot: 0.14 }); K.cushion(x, '#2a9a96'); },
      cushion: (x, c) => { R(x - 22, -17, 44, 14, c, 4, [[`M${x - 16} -13 H${x + 16}`, '#ffffff70', 2]]); for (const k of [-1, 1]) R(x + k * 27 - 6, -28, 12, 28, c, 5, [[`M${x + k * 27 - 2} -23 V-6`, '#ffffff60', 2]]); },
      seat: x => { R(x - 19, -44, 38, 44, '#a3233a', 7, [[`M${x - 12} -36 H${x + 12}`, '#e06a7c', 2.4]]); R(x - 22, -16, 44, 12, '#c22f47', 4); },
      throne: x => { shade(x, 32); P(`M${x - 25} 1 V-62 L${x - 17} -72 L${x - 9} -63 L${x} -79 L${x + 9} -63 L${x + 17} -72 L${x + 25} -62 V1Z`, gold(g, x - 25, -78, x + 25, 0), [[`M${x - 18} -56 H${x + 18} V-10 H${x - 18}Z`, '#a3233a']]); at(x, -8, () => figure({ sack: 0 }), { s: 0.84, rot: 0.14 }); K.cushion(x, '#c22f47'); },
      bumper: (x, c) => { shade(x, 24); P(`M${x - 18} -22 H${x + 18} L${x + 22} 1 H${x - 22}Z`, '#d6cbb8'); P(`M${x - 25} -24 C${x - 25} -42 ${x + 25} -42 ${x + 25} -24 C${x + 25} -16 ${x - 25} -16 ${x - 25} -24Z`, c, [[`M${x - 16} -30 Q${x - 6} -36 ${x + 4} -35`, '#ffffffa0', 2.6]]); K.stars(x, -50); },
      ball: x => { shade(x, 19); ball(x, -17, 18, grad(g, x - 14, -32, x + 12, -2, '#ffffff', '#a9b8c8', '#4f5f72'), [[`M${x - 10} -22 Q${x - 7} -30 ${x} -30`, '#fff', 3]]); },
      cake: x => { for (const [w, y, c] of [[27, -28, '#ff9ab8'], [20, -44, '#fff3dc'], [12, -58, '#ff9ab8']]) R(x - w, y, w * 2, 16, c, 3, [[`M${x - w} ${y + 3} q${w / 4} 9 ${w / 2} 0 t${w / 2} 0 t${w / 2} 0 t${w / 2} 0`, '#fffaf0', 4]]); ball(x, -62, 4, '#e0394a'); L(`M${x - 32} -11 H${x + 32}`, INK, 6); L(`M${x - 32} -11 H${x + 32}`, '#dfe8f0', 3.4); },
      bed: x => { shade(x, 74); R(x - 78, -66, 12, 68, '#8a5230', 4); R(x + 58, -34, 10, 36, '#8a5230', 4); R(x - 68, -30, 128, 22, '#fffaf0', 4); P(`M${x - 66} -30 C${x - 66} -48 ${x - 34} -48 ${x - 32} -30Z`, '#fffaf0', [[`M${x - 58} -37 q8 -5 16 -1`, '#c9bca4', 1.6]]); P(`M${x - 30} -30 C${x - 24} -58 ${x + 20} -56 ${x + 30} -36 L${x + 60} -30 V-6 H${x - 34}Z`, '#4f6fb8', [[`M${x - 20} -34 L${x - 6} -8 M${x + 4} -46 L${x + 18} -8 M${x + 30} -36 L${x + 42} -8`, '#8fb0f0', 3]]); },
      ice: () => { box(g, -355, -11, 710, 26, 0, grad(g, 0, -11, 0, 14, '#dff8ff', '#7fc4dc')); L('M-355 -11 H355', INK, 1.8); L('M-14 2 L-34 -4 L-58 -2 L-74 -8 M-14 2 L6 8 L34 4 L52 10 M-14 2 L-26 10 M34 4 L46 -5', '#2f6f8f', 2.2); },
      crane: x => { box(g, -355, -79, 710, 8, 0, INK); box(g, -355, -77.4, 710, 4.8, 0, '#e0a63a'); L(`M${x + 44} -74 V-56`, INK, 4); R(x + 24, -56, 40, 30, '#c98a4a', 1, [[`M${x + 26} -54 L${x + 62} -28 M${x + 62} -54 L${x + 26} -28`, '#8a5426', 3]]); for (const a of [0, 12]) L(`M${x + 34 + a} -21 v6`, '#ffe9a8', 2); },
      surprise: () => { K.sack(-130, 0, -0.06); at(-130, -53, () => root.Gifts.thing(g, gift, who || 'magpie', 0.9), { s: gift === 'paper' ? 0.62 : 0.8 }); }
    };
    return K;
  };
  // Nothing written down: a sack, footprints leading away, and moonlight.
  function quiet(k) { const { g } = k; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#9fc4ff2e'; g.beginPath(); g.moveTo(-60, -60); g.lineTo(-20, -60); g.lineTo(60, 10); g.lineTo(-20, 10); g.fill(); g.restore(); k.sack(14); g.globalAlpha = 0.5; for (let i = 0; i < 5; i++) oval(g, 58 + i * 20, i % 2 ? 6 : 0, 5, 1.9, '#120a10'); g.globalAlpha = 1; }

  // ---- painting. One scene is done in small steps, a few thousandths of a second in each frame, and only once somebody can see it. The last few are kept.
  const wait = [], kept = new Map(), HIGH = 72, LOW = 52; let busy = false, eye = null;
  function* steps(c, m) {
    const g = c.getContext('2d'), s = c.width / WIDE, top = m.plain ? c.height / s - DOWN : UP; g.setTransform(s, 0, 0, s, c.width / 2, top * s); g.save(); backdrop(g, m.loc); g.restore(); yield; const k = make(g, m.link, m.loc);
    // Each brush is a step of its own: the scene is first told as a list, then painted a piece at a time. A brush used inside another one paints at once.
    const list = []; let telling = true; const note = new Proxy(k, { get: (o, f) => typeof o[f] === 'function' ? (...a) => { if (telling) list.push(() => o[f](...a)); else o[f](...a); } : o[f] });
    if (m.draw) m.draw(note); telling = false; for (const f of list) { f(); yield; } if (!m.draw) quiet(k); if (left(m.link)) { k.surprise(); yield; } finish(g);
  }
  function work() {
    const until = performance.now() + 5; while (wait.length) { const w = wait[0]; w.run = w.run || steps(w.c, w.m); let r; try { r = w.run.next(); } catch (e) { r = { done: true }; w.c.dataset.bad = '1'; } if (r.done) { wait.shift(); w.c.dataset.done = '1'; } if (performance.now() > until) break; }
    if (wait.length) requestAnimationFrame(work); else busy = false;
  }
  const want = w => { wait.push(w); if (!busy) { busy = true; requestAnimationFrame(work); } };
  function picture(m) {
    const id = [m.link.name, m.link.as, m.link.how, left(m.link), m.loc].join('|'); let c = kept.get(id); const lend = c => { c.lent = true; setTimeout(() => { c.lent = false; }, 0); return c; }; /* two cards made together for the same moment each need a picture */ if (c && !c.isConnected && !c.lent) { kept.delete(id); kept.set(id, c); return lend(c); }
    const z = Math.min(3, Math.max(2, root.devicePixelRatio || 1)), h = m.plain ? LOW : HIGH; c = document.createElement('canvas'); c.height = h * z; c.width = Math.round(WIDE * h / (m.plain ? 66 : UP + DOWN) * z); c.className = 'scene' + (m.plain ? ' low' : ''); c.setAttribute('role', 'img'); c.setAttribute('aria-label', m.alt);
    if (root.IntersectionObserver) { eye = eye || new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting) { eye.unobserve(x.target); want({ c: x.target, m: x.target.moment }); } }, { rootMargin: '200px' }); c.moment = m; eye.observe(c); } else want({ c, m });
    kept.set(id, c); if (kept.size > 12) kept.delete(kept.keys().next().value); return lend(c);
  }
  // The card: the scene, one line, then value and weight, with a few words on the right (tag) and underneath (small). slim: a lower scene, for a card among others.
  function card(chain, { loc, value, weight, tag, small, slim } = {}) {
    const el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; return e; }, m = of(chain, loc), d = el('div', 'card mishap' + (slim ? ' slim' : '')), row = el('div', 'worth');
    row.append(el('b', '', `Worth ${Math.round(value === undefined ? m.value : value).toLocaleString('en-GB')}, weighs ${weight || m.weight}`)); if (tag) row.append(el('span', '', tag)); d.append(picture(m), el('strong', '', m.line), row); if (small) d.append(el('small', '', small)); return d;
  }
  Object.assign(api, { card, picture, make, steps });
})(globalThis);
