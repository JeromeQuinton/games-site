(function () {
'use strict';
/* Every wild thing in the game, in real time. Every blow shows on the ground first. Written for level 1; the world scales it. */
const F = Content.foe.bind(Content);

/* 1. Butterbank and the Canopy */
F({ id:'husk', name:'Briar husk', art:'husk', hp:41, dmg:16, speed:2.5, size:.36, xp:4, sight:6,
  blurb:'Runs in and grabs. Shove it somewhere wet.',
  attacks:[{ do:'swipe', range:1.1, windup:.45, rest:1.2, text:'Rakes the ground in front of it.' }] });
F({ id:'mite', name:'Flour mite', art:'mite', hp:27, dmg:14, speed:2.9, size:.3, xp:3, sight:7,
  blurb:'Charges in a straight line and never looks where it is going.',
  attacks:[{ do:'charge', range:4.5, length:5, windup:.5, rest:1.5, push:1, text:'Charges straight ahead. Its friends are not safe either.' }] });
F({ id:'crust', name:'Upper Crust', art:'crust', hp:150, dmg:15, speed:2.3, size:.42, xp:14, sight:6, scale:1.25, loot:2,
  blurb:'Started as a crumb. Has done very well for itself and mentions it.',
  attacks:[{ do:'charge', range:4.5, length:6, windup:.65, rest:1.8, push:1, text:'Charges straight ahead, nose in the air.' },
           { do:'slam', range:1.8, radius:1.8, windup:.8, rest:2, push:1, text:'Stamps. Crumbs everywhere.' },
           { do:'summon', range:6, foe:'mite', count:2, windup:.8, rest:6, text:'Rings for the staff.' }] });
F({ id:'prefect', name:'Prefect', art:'prefect', hp:150, dmg:19, speed:2.4, size:.42, xp:14, sight:6, scale:1.3, loot:2,
  blurb:'Has a badge. Made the badge.',
  attacks:[{ do:'swipe', range:1.5, windup:.5, rest:1.2, push:1, text:'Tells you off, with a ruler.' },
           { do:'leap', range:5.5, radius:1.5, windup:.75, rest:2.2, push:1, text:'Leaps out from behind a rule.' },
           { do:'summon', range:6, foe:'husk', count:2, windup:.8, rest:7, text:'Blows a whistle.' }] });
F({ id:'jumper', name:'Queue-jumper', art:'jumper', hp:165, dmg:20, speed:2.6, size:.42, xp:16, sight:6, scale:1.35, loot:2,
  blurb:'Has never once been second.',
  attacks:[{ do:'charge', range:5, length:6, windup:.6, rest:1.6, push:1, text:'Pushes in.' },
           { do:'shoot', range:7, count:3, spread:.6, speed:5.5, windup:.6, rest:2, text:'Spits three cold remarks.' }] });
F({ id:'wasp', name:'Wasp', art:'wasp', hp:215, dmg:22, speed:3.1, size:.42, xp:18, sight:7, scale:1.4, loot:2,
  blurb:'Was invited. Has the invitation. Will show you the invitation.',
  attacks:[{ do:'swipe', range:1.4, windup:.45, rest:1.1, text:'Goes for the jam. You are in front of the jam.' },
           { do:'charge', range:5.5, length:6.5, windup:.65, rest:1.9, push:1, text:'Comes in very low and very straight.' }] });
F({ id:'spitter', name:'Pip-spitter', art:'spitter', hp:34, dmg:16, speed:1.9, size:.34, xp:5, sight:8, keep:4.5,
  blurb:'Spits pips from a distance. Close in, or put something in the way.',
  attacks:[{ do:'shoot', range:6.5, speed:6, windup:.5, rest:1.7, text:'Spits one pip in a straight line.' }] });
F({ id:'spore', name:'Amber spore', art:'spore', hp:20, dmg:32, speed:1.3, size:.36, xp:4, sight:5,
  blurb:'Wobbles over, swells and pops. The pop hurts everybody, so take it to its friends.',
  attacks:[{ do:'burst', range:1.5, radius:2, windup:1, rest:1, push:1, text:'Swells, then bursts all round.' }] });
F({ id:'beetle', name:'Umbrella beetle', art:'beetle', hp:162, dmg:24, speed:1.8, size:.48, xp:14, sight:6, armour:.6, loot:2,
  blurb:'Its umbrella stops most of a hit from the front. Get round the back, or bash it.',
  attacks:[{ do:'charge', range:4, length:4, windup:.7, rest:2.2, push:1, text:'Lowers the umbrella and charges.' },
           { do:'swipe', range:1.2, windup:.5, rest:1.4, push:1, text:'Whacks with the umbrella.' }] });
/* Six that ask a new question. The extra field on each is a rule in world.js; twins are always placed in twos. */
F({ id:'drummer', name:'Tin drummer', art:'drummer', hp:120, dmg:13, speed:2, size:.38, xp:9, sight:7, keep:3.5, beat:{ r:4, haste:.35 },
  blurb:'Nobody asked for music. Everything near it fights in time, and faster.',
  attacks:[{ do:'swipe', range:1.2, windup:.5, rest:1.8, push:1, text:'Bonks you with a drumstick, on the beat.' }] });
F({ id:'magpie', name:'Button magpie', art:'magpie', hp:84, dmg:11, speed:4, size:.32, xp:8, sight:8, thief:12,
  blurb:'Takes your buttons and leaves. Catch it and it pays you back double, out of embarrassment.',
  attacks:[{ do:'charge', range:4.5, speed:9, windup:.5, rest:1.6, text:'Swoops straight at your pockets.' }] });
F({ id:'mole', name:'Uninvited mole', art:'mole', hp:92, dmg:21, speed:2.2, size:.4, xp:8, sight:7,
  blurb:'Arrives through the floor. Watch the bump. When the bump stops, be somewhere else.',
  attacks:[{ do:'burrow', range:7, radius:1.3, windup:1.7, rest:2, push:1, text:'Goes under, then comes up where you are standing.' },
           { do:'swipe', range:1.2, windup:.5, rest:1.4, text:'Digs at your shins.' }] });
F({ id:'looking-glass', name:'Vain looking-glass', art:'looking-glass', hp:112, dmg:16, speed:1.6, size:.42, xp:11, sight:7, mirror:true,
  blurb:'Whatever you throw at its face, it throws back. It has never seen its own behind.',
  attacks:[{ do:'shoot', range:6.5, speed:5.5, windup:.65, rest:2, text:'Flashes a hard little beam of light.' },
           { do:'swipe', range:1.3, windup:.55, rest:1.5, push:1, text:'Tips forward and bumps you.' }] });
F({ id:'twins', name:'Red-tape twin', art:'twins', hp:104, dmg:17, speed:2.9, size:.35, xp:7, sight:8, twin:true,
  blurb:'Two of them, one ribbon. Do not walk between them. A good heavy blow cuts it.',
  attacks:[{ do:'swipe', range:1.2, windup:.5, rest:1.4, text:'Darts in while you look at the other one.' }] });
F({ id:'snail', name:'Snow-dome snail', art:'snail', hp:128, dmg:19, speed:.8, size:.46, xp:12, sight:6, heavy:true, dome:2.3,
  blurb:'Nothing thrown gets into its bubble. You can just walk in. It is quite nice in there.',
  attacks:[{ do:'slam', range:1.6, radius:1.6, windup:.85, rest:2, text:'Lifts its shell, thinks about it, and drops it.' }] });
F({ id:'starter', name:'The Sourdough Starter', art:'starter', hp:6000, dmg:34, speed:1.3, size:1.2, xp:140, sight:12, heavy:true, loot:6,
  again:{ do:'lay', as:'cross', range:9, length:4, width:1.3, windup:1.1, rest:1.2, cool:9, dmg:1.1, push:1, leaves:'mud', stay:3, text:'Stamps a hot cross on the floor, with you in the middle. Step into a quarter.' }, // only when fought again from the inn's wall
  blurb:'It is steering the bakery with its elbows. Very fond of toast.',
  problem:{ name:'Flour sacks', look:'flour-sack', count:4, how:'strike', // each: one line per thing gone, in this order
    say:[['baker','It’s eating the spare flour! It’ll never stop growing!','worried'], ['kit','Then burst the sacks before it gets there.','calm']],
    each:[['baker','That was the good strong white!','sad'], ['kit','Lunch is cancelled.','proud'], ['purl','It’s looking at the last one. Quick!','worried']],
    last:[['baker','No more flour. It’s going a bit flat, bless it.','sad']] },
  attacks:[{ do:'lob', range:7, radius:1.4, windup:.8, rest:1.2, leaves:'mud', text:'Flings a lump of dough that sticks.' },
           { do:'slam', range:2.6, radius:2.8, windup:.95, rest:1.6, dmg:1.4, push:2, text:'Belly-flops.' },
           { do:'summon', range:9, foe:'mite', count:3, windup:.9, rest:4, text:'Shakes the mites out of its flour.' }],
  phases:[{ at:.5, say:[['baker','It’s got the floor up! That’s my good floor!','worried']],
    attacks:[{ do:'charge', range:8, length:8, windup:.85, rest:1.3, push:2, text:'Rolls right across the yard.' },
             { do:'ring', range:8, count:10, speed:4.5, windup:.8, rest:1.4, dmg:.7, text:'Bursts a bubble. Buns go everywhere.' },
             { do:'slam', range:2.6, radius:3, windup:.9, rest:1.4, dmg:1.4, push:2, text:'Belly-flops.' }] }] });
F({ id:'stag', name:'Old Brambleback', art:'stag', hp:4800, dmg:28, speed:2.2, size:1.15, xp:200, sight:14, heavy:true, loot:8,
  again:{ do:'lay', as:'rows', range:10, length:9, width:1.2, gap:.62, windup:1.1, rest:1.2, cool:9, dmg:1.1, push:1, leaves:'thorn', stay:2.5, text:'Digs in his hooves. Brambles race out in three rows. Stand between them.' }, // only when fought again from the inn's wall
  blurb:'He is not angry with you. He is guarding a village nobody remembers.',
  problem:{ name:'Knots of thorn', look:'thorn-knot', count:4, how:'charge', // each: one line per thing gone, in this order
    say:[['purl','Those thorn knots. They’re tied to his antlers.','worried'], ['kit','He charges at anything. Let’s stand in front of one!','happy']],
    each:[['sorrel','One gone. He lifted his head a bit.','calm'], ['kit','Snap! Over here, big lad!','happy'], ['purl','Nearly loose. Nearly!','happy']],
    last:[['','The last thorn lets go. He looks very surprised to have a neck.','surprised']] },
  attacks:[{ do:'charge', range:10, length:9, windup:.95, rest:1.5, dmg:1.3, push:2, text:'Paws the ground, then charges right across the glade. Trees stop him.' },
           { do:'swipe', range:2.1, windup:.6, rest:1.1, push:1, text:'Sweeps his antlers.' }],
  phases:[
    { at:.66, say:[['purl','The brambles are listening to him.','worried']],
      attacks:[{ do:'charge', range:10, length:9, windup:.8, rest:.5, dmg:1.2, push:2, text:'Charges.' },
               { do:'charge', range:10, length:9, windup:.6, rest:1.7, dmg:1.2, push:2, text:'And charges straight back.' },
               { do:'summon', range:14, foe:'husk', count:4, windup:.9, rest:2.5, text:'Stamps. Husks climb out of the brambles.' }] },
    { at:.33, say:[['sorrel','He’s tired. He’s so tired. Keep moving.','sad']],
      attacks:[{ do:'ring', range:14, count:14, speed:4.5, windup:.9, rest:1, dmg:.7, text:'Shakes thorns out of his coat, all round.' },
               { do:'slam', range:3, radius:3.2, windup:.95, rest:1.1, dmg:1.3, push:2, leaves:'thorn', text:'Rears up and stamps. Thorns grow where he lands.' },
               { do:'charge', range:10, length:10, windup:.75, rest:1.2, dmg:1.3, push:2, text:'Charges.' }] }] });

/* 2. Reedwater */
F({ id:'eel', name:'Lock eel', art:'eel', hp:37, dmg:20, speed:3.4, size:.32, xp:4, sight:7,
  blurb:'Quick, slippery and usually wet. Wet things take sparks badly.',
  attacks:[{ do:'leap', range:3.2, radius:1, windup:.45, rest:1.4, push:1, text:'Springs at where you are standing.' }] });
F({ id:'porter', name:'Hollow porter', art:'porter', hp:204, dmg:34, speed:1.4, size:.52, xp:16, sight:6, heavy:true, armour:.3, loot:2,
  blurb:'Still on its rounds, carrying nothing at all. Too heavy to shove.',
  attacks:[{ do:'slam', range:1.6, radius:1.9, windup:.9, rest:1.7, push:1, text:'Puts its load down, hard.' }] });
F({ id:'geyser', name:'Burst pipe', art:'geyser', hp:75, dmg:20, speed:.01, size:.4, xp:7, sight:8, heavy:true, keep:9,
  blurb:'Soaks wherever you were. It cannot follow you.',
  attacks:[{ do:'lob', range:8, radius:1.3, windup:.75, rest:1.6, leaves:'wet', text:'Sends up a spout and soaks the ground.' }] });
F({ id:'bell', name:'The Barge Bell', art:'bell', hp:6500, dmg:44, speed:.01, size:1.2, xp:220, sight:12, heavy:true, loot:8,
  again:{ do:'lay', as:'turns', range:12, length:6.5, windup:1.35, rest:1.2, cool:10, push:1, text:'Rings every other slice of the ground, then the slices in between. Step across, and back.' }, // only when fought again from the inn's wall
  blurb:'It rings one side, then the other. In between it has to breathe.',
  problem:{ name:'Mooring chains', look:'mooring-chain', count:4, how:'strike', // each: one line per thing gone, in this order
    say:[['brass','It’s chained down, look. Every ring pulls it tighter.','worried'], ['moss','Break the chains. Mind your toes.','calm']],
    each:[['brass','That’s one. Hear that? It’s in tune.','happy'], ['kit','Clonk. Lovely.','happy'], ['moss','It’s swinging easier. One side to go.','calm']],
    last:[['brass','That’s the last. Go on, love. Have a proper swing.','happy']] },
  attacks:[{ do:'sweep', range:12, length:7, turn:180, windup:1, rest:1.4, text:'Rings slowly from one bank to the other. Run ahead of it.' },
           { do:'summon', range:14, foe:'eel', count:4, windup:.8, rest:2.4, text:'Calls the eels aboard.' }],
  phases:[
    { at:.6, say:[['brass','Its clapper’s loose. It’s going to ring all round.','worried']],
      attacks:[{ do:'ring', range:14, count:16, speed:4, windup:1, rest:.8, dmg:.8, text:'Rings in every direction. Slip between the notes.' },
               { do:'sweep', range:12, length:7, turn:180, windup:.9, rest:1.2, text:'Rings from bank to bank again.' },
               { do:'lob', range:12, radius:1.6, windup:.8, rest:1.2, leaves:'wet', text:'Drops a wave on you.' }] },
    { at:.25, say:[['brass','One more. Then it can rest.','calm']],
      attacks:[{ do:'sweep', range:12, length:8, turn:360, windup:1, rest:1.6, text:'Rings the whole way round.' },
               { do:'ring', range:14, count:20, speed:4.5, windup:.9, rest:1, dmg:.8, text:'Rings in every direction.' }] }] });

/* 3. Cinder Orchard and the Glass Moor */
F({ id:'finch', name:'Soot finch', art:'finch', hp:34, dmg:21, speed:3.2, size:.3, xp:5, sight:8, keep:4,
  blurb:'Drops oil, then a spark. Do not be standing in between.',
  attacks:[{ do:'lob', range:6, radius:1.2, windup:.55, rest:1.1, dmg:.3, leaves:'oil', text:'Drops a splat of oil.' },
           { do:'lob', range:6, radius:.9, windup:.6, rest:1.8, leaves:'fire', text:'Drops a spark. Oil near it will catch.' }] });
F({ id:'clinker', name:'Clinker', art:'clinker', hp:58, dmg:26, speed:2.6, size:.36, xp:5, sight:7,
  blurb:'Rolls first and thinks later. Walls knock the sense out of it.',
  attacks:[{ do:'charge', range:5.5, length:6.5, windup:.55, rest:1.7, push:1, text:'Rolls a long way in a straight line.' }] });
F({ id:'moth', name:'Pane moth', art:'moth', hp:31, dmg:18, speed:3.7, size:.28, xp:4, sight:9,
  blurb:'Follows whoever is nearest, anywhere at all, including into trouble.',
  attacks:[{ do:'swipe', range:.9, windup:.35, rest:.9, text:'Flutters in and cuts.' }] });
F({ id:'engine', name:'The Orchard Engine', art:'engine', hp:5200, dmg:46, speed:1, size:1.3, xp:240, sight:16, heavy:true, armour:.3, loot:8,
  again:{ do:'lay', as:'trail', range:14, count:4, radius:1.25, then:.5, windup:1, rest:1.2, cool:10, dmg:.4, leaves:'fire', stay:2, text:'Coughs cinders at wherever you are, four times. Keep moving.' }, // only when fought again from the inn's wall
  blurb:'Built to keep the orchard warm. Nobody told it when to stop.',
  problem:{ name:'Hot valves', look:'hot-valve', count:4, how:'wet', // each: one line per thing gone, in this order
    say:[['brass','Its valves are stuck open. It can’t stop if it wants to.','worried'], ['moss','They want a drink. I can do that.','calm']],
    each:[['moss','Tssss. There. That’s better.','happy'], ['nim','One valve closed. So minuted.','calm'], ['brass','It’s slowing. Keep them wet.','calm']],
    last:[['brass','All shut. Listen. It’s sighing.','sad']] },
  attacks:[{ do:'sweep', range:10, length:6, turn:120, windup:.95, rest:1.2, leaves:'fire', text:'Swings a jet of flame across the ground.' },
           { do:'shoot', range:11, count:5, spread:.9, speed:5, windup:.7, rest:1.2, dmg:.8, text:'Fires a fan of hot rivets.' }],
  phases:[
    { at:.6, say:[['nim','It has noticed us. Item one: run.','worried']],
      attacks:[{ do:'charge', range:11, length:9, windup:1, rest:1.6, dmg:1.3, push:2, text:'Comes straight at you on all six wheels.' },
               { do:'summon', range:14, foe:'clinker', count:4, windup:.9, rest:2, text:'Empties its grate. Clinkers roll out.' },
               { do:'slam', range:3, radius:3, windup:.9, rest:1.2, leaves:'fire', text:'Drops its boiler.' }] },
    { at:.25, say:[['brass','It’s only cold. It’s been cold this whole time.','sad']],
      attacks:[{ do:'sweep', range:11, length:7, turn:360, windup:1, rest:1.4, leaves:'fire', text:'Swings the flame the whole way round.' },
               { do:'ring', range:14, count:16, speed:4.5, windup:.9, rest:1, dmg:.8, text:'Blows every valve at once.' }] }] });

F({ id:'stoker', name:'Head Stoker', art:'stoker', hp:260, dmg:30, speed:2.3, size:.46, xp:20, sight:6, scale:1.35, loot:2,
  blurb:'Has never let a fire go out. Has never been asked to.',
  attacks:[{ do:'charge', range:5.5, length:7, windup:.65, rest:1.7, push:1, text:'Rolls at you with a full scuttle.' },
           { do:'lob', range:6.5, radius:1.4, windup:.7, rest:1.9, leaves:'fire', text:'Shovels some your way.' },
           { do:'summon', range:6, foe:'clinker', count:2, windup:.8, rest:8, text:'Tips out the grate.' }] });
F({ id:'chandelier', name:'Chandelier', art:'chandelier', hp:230, dmg:26, speed:2.8, size:.42, xp:20, sight:7, scale:1.5, loot:2,
  blurb:'Expects to be looked up at.',
  attacks:[{ do:'swipe', range:1.5, windup:.5, rest:1.2, text:'Sweeps past in a great many pieces.' },
           { do:'ring', range:6, count:9, speed:4, windup:.8, rest:2.2, dmg:.7, text:'Sheds a few crystals, for effect.' }] });

/* 4. The Underbough */
F({ id:'clerk', name:'Root clerk', art:'clerk', hp:61, dmg:26, speed:1.9, size:.36, xp:7, sight:9, keep:5,
  blurb:'Files roots across your path. Deal with it first.',
  attacks:[{ do:'lob', range:7, radius:1.3, windup:.8, rest:1.9, leaves:'root', text:'Tangles the ground under you with roots.' },
           { do:'shoot', range:7, count:3, spread:.55, speed:5.5, windup:.55, rest:1.5, dmg:.7, text:'Throws three forms, in triplicate.' }] });
F({ id:'filer', name:'Filing Clerk', art:'filer', hp:290, dmg:32, speed:2, size:.44, xp:24, sight:8, keep:3.5, scale:1.4, loot:2,
  blurb:'Has put himself under Miscellaneous.',
  attacks:[{ do:'shoot', range:7, count:5, spread:.9, speed:5.2, windup:.65, rest:1.6, dmg:.7, text:'Throws the whole drawer.' },
           { do:'lob', range:7, radius:1.5, windup:.8, rest:2, leaves:'root', text:'Files the ground under you.' },
           { do:'slam', range:1.9, radius:1.9, windup:.75, rest:1.8, push:2, text:'Stamps you. REJECTED.' }] });
F({ id:'blank', name:'Forgetting', art:'blank', hp:65, dmg:28, speed:2.4, size:.38, xp:6, sight:8,
  blurb:'The shape of somebody nobody wrote down. It wants company.',
  attacks:[{ do:'swipe', range:1.2, windup:.5, rest:1.1, pull:1, text:'Reaches out and pulls you closer.' }] });
F({ id:'root', name:'The Wilder-Root', art:'root', hp:8500, dmg:46, speed:.01, size:1.5, xp:300, sight:18, heavy:true, loot:10,
  again:{ do:'lay', as:'fist', range:14, count:6, reach:2.3, radius:.7, then:.8, windup:1.4, rest:1.2, cool:10, leaves:'root', stay:2, text:'Roots come up all round you, then close on the middle. Do not be in the middle.' }, // only when fought again from the inn's wall
  blurb:'It once knew every house by name. It is not attacking. It is grieving.',
  problem:{ name:'Blank name stones', look:'blank-stone', count:5, how:'strike', names:['Baker','Bell-ringer','Lamplighter','Teacher','Friend'], // each: one line per thing gone, in this order
    say:[['nim','Those stones had names on. It’s holding on to the blanks.','sad'], ['sorrel','Then we take the blanks away.','calm']],
    each:[['nim','There was writing underneath! “Baker.”','surprised'], ['nim','“Bell-ringer.” Oh, well done.','happy'], ['alder','“Lamplighter.” That was me, once.','sad'], ['nim','“Teacher.” One left.','worried']],
    last:[['alder','“Friend.” That one was ours.','sad']] },
  attacks:[{ do:'sweep', range:14, length:8, turn:180, windup:1, rest:1.2, text:'Drags a root across half the hall.' },
           { do:'lob', range:14, radius:1.6, windup:.8, rest:1, leaves:'thorn', text:'A root comes up under your feet.' }],
  phases:[
    { at:.7, say:[['nim','Nettlecombe! Say it louder!','worried']],
      attacks:[{ do:'summon', range:16, foe:'blank', count:5, windup:1, rest:2, text:'Calls up everyone it has forgotten.' },
               { do:'ring', range:16, count:18, speed:4.2, windup:1, rest:1, dmg:.8, text:'Shakes the hall from end to end.' },
               { do:'sweep', range:14, length:8, turn:180, windup:.9, rest:1.1, text:'Drags the root across again.' }] },
    { at:.35, say:[['sorrel','Hartsease. I’m from Hartsease. I’m sorry.','sad']],
      attacks:[{ do:'sweep', range:14, length:9, turn:360, windup:1.05, rest:1.3, text:'Turns the whole way round.' },
               { do:'slam', range:4, radius:3.6, windup:1, rest:1.2, dmg:1.3, push:2, leaves:'thorn', text:'Brings its whole weight down.' },
               { do:'ring', range:16, count:22, speed:4.6, windup:.95, rest:1.1, dmg:.8, text:'Shakes the hall from end to end.' }] }] });
})();
