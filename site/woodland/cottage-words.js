/* The travelling cottage: words only. Who rides in it, what they say, and the small matter of why nobody lives there.
   Speech is [who, text, mood?, only if?]. Anything in a bubble is 70 letters or fewer; lines in scenes are 110 or fewer.
   `again` lines may turn up at the start, the end or in company, so each has to make sense in any of those places. */
(function (root) {
'use strict';
const C = root.Content = root.Content || {};

C.cottage = {
  names: [
    { id: 'slipper', name: 'Slipper', say: 'It turned up quietly, and it fits.' },
    { id: 'crumpet', name: 'Crumpet', say: 'Small, warm and full of holes.' },
    { id: 'pocket', name: 'Pocket', say: 'It’s little, and it goes where you go.' }
  ],

  people: [
    { id: 'passenger', look: 'passenger', name: 'Mr Tuft', to: 'butterbank', needs: { 'quest-millrace': true },
      keep: 'A clipped hedge', keepLine: 'He’s made it into a chair as well. He says it’s safer if it’s furniture.',
      want: 'There’s a very good hedge out that way. He’d only like to look at it.',
      aboard: [
        ['passenger', 'I’m going to see a hedge. Only to see it. I’ve promised everybody.', 'proud'],
        ['passenger', 'If I start to climb in, would you say my name quite firmly?', 'worried']
      ],
      ride: ['Is it meant to lean like that?', 'I’ll prickle at them! I’m prickling!', 'Behind you! Sorry. Behind you again!', 'Ooh, that was a hedge. Never mind. Drive on.', 'I’ve been in worse. I’ve been in hawthorn.', 'That one’s got my good twig!'],
      arrive: [
        ['passenger', 'There it is. Oh, it’s lovely. No. I’m only looking.', 'happy'],
        ['passenger', 'You have this one. I brought it along in case I was weak.', 'calm'],
        ['passenger', 'I’ve been cut out of places before. I’ve never been dropped off.', 'proud']
      ],
      again: [
        ['passenger', 'Mrs Tuft sends her love. She’s sent a small saw as well.', 'happy', { 'quest-bell-barge': true }],
        ['passenger', 'I sat in my chair. It’s still prickly. I’m so pleased.', 'happy'],
        ['passenger', 'I walked past three hedges this week. PAST them.', 'proud'],
        ['passenger', 'I’m only looking out of the window. It’s allowed.', 'calm'],
        ['passenger', 'There’s a hedge out there with a gate in it. That’s just showing off.', 'worried'],
        ['passenger', 'It’s a good house, this. No thorns at all. I looked.', 'calm']
      ] },

    { id: 'miller', look: 'miller', name: 'The miller', to: 'butterbank', needs: { 'quest-nettlecombe': true },
      keep: 'Six odd doorknobs', keepLine: 'None of them opens anything. One of them turns the little sail on the roof.',
      want: 'Off to fetch something. It’s on a list. The list is at home.',
      aboard: [
        ['miller', 'I’m going to get the thing. You know. The thing on the list.', 'calm'],
        ['miller', 'I’ve brought some doorknobs. None of them fits my door.', 'worried', { 'quest-putting-back': false }],
        ['miller', 'I’ve brought my spare doorknobs. I’ve got the real one back now.', 'proud', { 'quest-putting-back': true }]
      ],
      ride: ['Shoo! Have we met? Shoo!', 'I’ve forgotten to be frightened!', 'Was that one of ours?', 'Which end’s the front?', 'I had a stick a minute ago.', 'Throw a doorknob! Not the nice one!'],
      arrive: [
        ['miller', 'I’ve got it! It said “go out”. That was the whole list.', 'laugh'],
        ['miller', 'You keep the doorknobs. I’ll only put them somewhere safe.', 'calm'],
        ['miller', 'If I forget to say thank you, this was it.', 'happy']
      ],
      again: [
        ['miller', 'Kit asked me not to mention something. I won’t. What was it?', 'happy', { 'quest-putting-back': true }],
        ['miller', 'I remembered my hat! Whose hat is this?', 'proud'],
        ['miller', 'I’ve written a new list. It says “find old list”.', 'calm'],
        ['miller', 'That little sail goes round better than my mill does.', 'proud'],
        ['miller', 'I know I’ve been here before. I know that doorknob.', 'happy'],
        ['miller', 'I’m not lost. I’ve just not finished finding it.', 'calm']
      ] },

    { id: 'baker', look: 'baker', name: 'The baker', to: 'reedwater', needs: { 'quest-ferry-queue': true },
      keep: 'The small oven', keepLine: 'It bakes on the move. The chimney does the smoke in buns.',
      want: 'A day out. The first she’s ever had without the bakery coming too.',
      aboard: [
        ['baker', 'Don’t wave to the bakery. She’ll think it’s a walk.', 'worried'],
        ['baker', 'I want to see the river. I’ve only ever seen it coming in at the door.', 'calm']
      ],
      ride: ['This one runs nicely. Mine gallops.', 'You’ve not wiped your feet!', 'Out! We’re shut!', 'Mind the tray! MIND the tray!', 'From the shoulder, love! Like dough!', 'I’ve a rolling pin and a free hand!'],
      arrive: [
        ['baker', 'Look at that. It just goes along, and nobody has to chase it.', 'happy'],
        ['baker', 'I’ve lit you the small oven. I didn’t like to think of you cold.', 'calm'],
        ['baker', 'I’m going to go for a WALK. I’ve only ever run after things.', 'laugh']
      ],
      again: [
        ['baker', 'Purl’s sent this oven an apology too. It hasn’t done anything yet.', 'happy', { oven: 'sorry' }],
        ['baker', 'I told the bakery I was popping next door. She’s not daft.', 'worried'],
        ['baker', 'You get a very even bake at a gallop.', 'proud'],
        ['baker', 'Who’s been feeding that chimney? It’s doing plaits.', 'calm'],
        ['baker', 'I saw a heron yesterday. I stood still the whole time.', 'proud'],
        ['baker', 'Lovely floor to sweep, this. It does half of it for you.', 'happy']
      ] },

    { id: 'worker', look: 'worker', name: 'The night shift', to: 'butterbank', needs: { 'quest-eel-locks': true },
      keep: 'Two shift lamps', keepLine: 'Lit every evening at five. Nobody has ever caught him doing it.',
      want: 'A hundred years of nights. He’d like to see a morning.',
      aboard: [
        ['worker', 'I keep sleeping through them. Mornings. It’s habit.', 'worried'],
        ['worker', 'Don’t tell me what it’s like.', 'calm']
      ],
      ride: ['Evening.', 'Not on the rota.', 'Mind your head.', 'Off you go, then.', 'Is that it? No. That’s a lamp.', 'That’ll want sweeping.'],
      arrive: [
        ['worker', 'That’s it, is it? That’s what they look like?', 'shock'],
        ['worker', 'There’s one EVERY day? And nobody said?', 'shock'],
        ['worker', 'You have the lamps. I’ve hung up my hat.', 'happy']
      ],
      again: [
        ['worker', 'Morning.', 'proud'],
        ['worker', 'Saw another one today. It had birds in.', 'happy'],
        ['worker', 'My hat’s still on the peg. I like to look at it there.', 'calm'],
        ['worker', 'Lamps are trimmed. Don’t mind me.', 'calm'],
        ['worker', 'I had a lie-in. Then I had breakfast. In that order.', 'proud']
      ] },

    { id: 'ferrywoman', look: 'ferrywoman', name: 'The ferrywoman', to: 'orchard', needs: { 'quest-ash-nursery': true },
      keep: 'The old ferry’s wheel', keepLine: 'It isn’t joined to anything. The house still leans when you turn it.',
      want: 'Forty years afloat. She’d like to stand somewhere properly dry.',
      aboard: [
        ['ferrywoman', 'Back of the queue, please. Oh. It’s only me.', 'calm'],
        ['ferrywoman', 'Forty years I’ve taken folk across. I’ve never been the folk.', 'worried']
      ],
      ride: ['Keep your arms inside the house!', 'One at a time! There’s a QUEUE!', 'Is there no rudder on this thing?', 'Overboard! Nobody fetch it.', 'She pulls a bit. They all pull a bit.', 'I’ve had rougher crossings. That was a wedding.'],
      arrive: [
        ['ferrywoman', 'Look at that. Dust! It’s gone right up my nose. Marvellous.', 'laugh'],
        ['ferrywoman', 'Somebody else saw to the rope! I didn’t know what to do with my hands.', 'happy'],
        ['ferrywoman', 'Have my old wheel. And a lifebelt. You never know, with a house.', 'calm']
      ],
      again: [
        ['ferrywoman', 'There’s still barley in my boots. It’s coming up nicely.', 'calm', { ferry: 'harvest' }],
        ['ferrywoman', 'A cottage sent me a postcard. It was mostly doormat.', 'happy', { ferry: 'share' }],
        ['ferrywoman', 'I’ll sit at the back. I like to watch it all go away.', 'calm'],
        ['ferrywoman', 'Who coiled this rope? Never mind. Give it here.', 'cross'],
        ['ferrywoman', 'I still say “mind the gap”. There isn’t one. I miss it.', 'calm'],
        ['ferrywoman', 'I found a bit of dust in my pocket. I’ve kept it.', 'happy']
      ] },

    { id: 'apprentice', look: 'apprentice', name: 'The apprentice', to: 'orchard', needs: { 'quest-glass-kiln': true },
      keep: 'One orange window', keepLine: 'It’s always autumn on that bit of floor.',
      want: 'The saplings are nervous about autumn. This window’s so they can practise.',
      aboard: [
        ['apprentice', 'HELLO! IS THIS THE HOUSE? Sorry. It’s loud, at the kiln.', 'happy'],
        ['apprentice', 'It’s a window. It’s orange. My trees are worried about autumn.', 'worried'],
        ['apprentice', 'I thought if they saw one first, they’d know how it goes.', 'calm']
      ],
      ride: ['MIND THE WINDOW!', 'NOT THE GLASS! HIT THE TABLE!', 'THAT ONE BREATHED ON IT!', 'SORRY! WAS THAT YOUR EAR?', 'IT’S LIKE THE KILN! WITH A BREEZE!', 'I’M HELPING! AM I HELPING?'],
      arrive: [
        ['apprentice', 'LOOK, BOTH OF YOU! THAT’S YOU, IN OCTOBER!', 'proud'],
        ['apprentice', 'Oh, they’re standing up much straighter.', 'happy'],
        ['apprentice', 'You have it now. They’ve seen it. They’re not frightened.', 'calm']
      ],
      again: [
        ['apprentice', 'I’ve stopped shouting. HAVE I STOPPED SHOUTING?', 'worried'],
        ['apprentice', 'THE TREES SAY HELLO! They don’t. But they would.', 'happy'],
        ['apprentice', 'There’s a thumbprint on my window. It’s mine. It’s baked in.', 'proud'],
        ['apprentice', 'I made another window. It’s a bowl.', 'calm'],
        ['apprentice', 'I dropped a leaf, to show my trees. They were ever so interested.', 'happy']
      ] },

    { id: 'owlet', look: 'owlet', name: 'The owlet', to: 'underbough', needs: { 'quest-root-archive': true },
      keep: 'Nine overdue books', keepLine: 'There’s a nest box under the roof now, for whoever’s reading them.',
      want: 'Taking the library books back. They’re a bit overdue, and rather heavy.',
      aboard: [
        ['owlet', 'I CAN fly. The books can’t.', 'cross'],
        ['owlet', 'They were overdue when I got them. I’ve only made it worse.', 'worried']
      ],
      ride: ['Shh! People are being hit!', 'I’m on page nine!', 'Not with the one with pictures!', 'If I throw it, does that count as returned?', 'I’d help, but my wing’s in chapter two.', 'Could you fight in alphabetical order?'],
      arrive: [
        ['owlet', 'They won’t take them. You need a card to give a book back.', 'cross'],
        ['owlet', 'You get a card by giving a book back. I did ask twice.', 'cross'],
        ['owlet', 'They can live with you. I’ll visit. I’m halfway through the big one.', 'happy']
      ],
      again: [
        ['owlet', 'You gave me your last warm spark. I’ve still got the warm bit.', 'happy', { warm: 'owl' }],
        ['owlet', 'Kit carried me home once. I said some things. I stand by them.', 'proud', { warm: 'forge' }],
        ['owlet', 'I’ve finished the big one. It was the index that did it.', 'happy'],
        ['owlet', 'Somebody’s folded a page over. I’m just looking at everybody.', 'cross'],
        ['owlet', 'I’ve flown here with nothing to carry. I kept going too high.', 'proud'],
        ['owlet', 'Don’t mind me. I’m only here for chapter eleven.', 'calm'],
        ['owlet', 'The books are happier here. They’ve got a window.', 'calm']
      ] },

    { id: 'astronomer', look: 'astronomer', name: 'The astronomer', to: 'underbough', needs: { 'quest-high-street': true },
      keep: 'The small telescope', keepLine: 'It pokes out through the roof, and turns round by itself to look at owls.',
      want: 'One star goes past the gap in the Underbough’s roof. Somebody ought to look.',
      aboard: [
        ['astronomer', 'I’m going under the ground to see a star. I know how it sounds.', 'worried'],
        ['astronomer', 'There’s one gap in the roof. The star’s past it in two minutes.', 'calm'],
        ['astronomer', 'I’d hate to think of it going by with nobody in.', 'sad']
      ],
      ride: ['That’s not a star. That’s a foot.', 'Could everybody tip the house back a little? Thank you.', 'Oh, that one went in a lovely curve.', 'Not on the lens! Don’t breathe on the lens!', 'I’m normally asleep for this sort of thing.', 'I’ll name one after you! Duck!'],
      arrive: [
        ['astronomer', 'There. That’s it. Good evening.', 'happy'],
        ['astronomer', 'And it’s gone. Oh, that was a good one.', 'laugh'],
        ['astronomer', 'Have the small telescope. It’s best for seeing who’s coming.', 'calm']
      ],
      again: [
        ['astronomer', 'I’ve written to my house. I put “wherever you are”.', 'sad', { 'quest-hundred-year-table': false }],
        ['astronomer', 'The gutters kept me up all night. I lay there and listened.', 'happy', { 'quest-hundred-year-table': true }],
        ['astronomer', 'I’ve found a new star! It’s moving! Oh. It’s a lamp.', 'calm'],
        ['astronomer', 'The chart’s hung back to front. It suits the room.', 'calm'],
        ['astronomer', 'The best thing about a moving house is a bit more sky.', 'happy'],
        ['astronomer', 'I waved at that star. I’m nearly sure it’s a coincidence.', 'worried']
      ] },

    { id: 'alder', look: 'alder', name: 'Alder', to: 'reedwater', needs: { 'quest-hundred-year-table': true },
      keep: 'The board over the door', keepLine: 'Alder has painted the house’s name on it. There was always a space.',
      want: 'The Applebys asked Alder round to tea. That was a hundred years ago.',
      aboard: [
        ['alder', 'I’ve been asked to tea. I’m a little late. I’m a century late.', 'worried'],
        ['alder', 'I nearly walked. I didn’t think a house would want me in it.', 'sad'],
        ['alder', 'It opened the door before I knocked.', 'shock']
      ],
      ride: ['Oh. They go quite fast, don’t they?', 'Don’t hurt them! Not much, anyway!', 'I spent years being afraid of THIS?', 'That lamp’s out. I’ll just do it. There.', 'Is everybody holding on? Just asking.', 'Should I be enjoying this?'],
      arrive: [
        ['alder', 'There’s a lamp in the window. That’s normally my job.', 'shock'],
        ['alder', 'They’ve put a cup out for me. It’s got my name on it.', 'happy'],
        ['alder', 'Goodbye, then. There. I said it, and you’re all still here.', 'proud']
      ],
      again: [
        ['alder', 'The town’s stretching its legs again. I can nearly watch.', 'happy', { home: 'travel' }],
        ['alder', 'The whole town stayed, and here’s me, out. I can’t explain it.', 'happy', { home: 'anchor' }],
        ['alder', 'They go off and they come back. I’ve nearly stopped counting.', 'happy', { home: 'seasons' }],
        ['alder', 'The Applebys want me back next week. I can DO next week.', 'proud'],
        ['alder', 'I’ve oiled that door. It’s stopped banging. I rather miss it.', 'calm'],
        ['alder', 'Somebody’s put a cushion on my chair. Nobody will say who.', 'happy'],
        ['alder', 'I only came to do the lamp. I may as well sit for a bit.', 'calm']
      ] },

    { id: 'tansy', look: 'tansy', name: 'Tansy', to: 'orchard', needs: { 'quest-chose-to-stay': true },
      keep: 'A small brass latch', keepLine: 'It hangs by the door, and it isn’t fixed to anything. It still clicks.',
      want: 'Bag packed since the age of six. Never once been past the gate.',
      aboard: [
        ['tansy', 'I packed this bag when I was six. It’s mostly conkers.', 'proud'],
        ['tansy', 'Everybody at home is safe. I wanted to see what from.', 'calm']
      ],
      ride: ['Was it THOSE? Is that what from?', 'That’s four hills! We’ve only got the one!', 'We’re not allowed to run indoors!', 'I waved at it! It’s got a STICK!', 'Is it always like this? Is it ALWAYS like this?', 'Do that again! I was looking at a cow!'],
      arrive: [
        ['tansy', 'It’s a whole other place. It’s been here all this time.', 'shock'],
        ['tansy', 'You have my latch. It isn’t fixed to anything. I like that about it.', 'calm'],
        ['tansy', 'I might go back. It’s nice that it’s up to me.', 'happy']
      ],
      again: [
        ['tansy', 'They set my place every night. I’m not lost. I’m late.', 'calm'],
        ['tansy', 'I sent a letter home. I put “I’m fine”, and drew them a hill.', 'proud'],
        ['tansy', 'I clicked the latch. I always click it. Sorry, everybody.', 'happy'],
        ['tansy', 'I’ve got a favourite hill now. I didn’t know you could.', 'happy'],
        ['tansy', 'I’ve met eleven people. That’s more than I knew there were.', 'shock']
      ] }
  ],

  /* One rides, the other’s an old friend come along. Ids in alphabetical order. */
  pairs: {
    'miller+passenger': [['miller', 'Have we met?'], ['passenger', 'I was in your hedge.'], ['miller', 'So THAT’S what that was.']],
    'baker+passenger': [['baker', 'You’ve a twig behind your ear, love.'], ['passenger', 'I know. I’m giving them up slowly.']],
    'baker+miller': [['miller', 'Did I bring you the flour this morning?'], ['baker', 'Three times.'], ['miller', 'Oh, good. I thought I’d forgotten.']],
    'passenger+worker': [['passenger', 'I couldn’t work under the ground. There aren’t any hedges.'], ['worker', 'There’s roots.'], ['passenger', 'Don’t tell me that. That’s not fair.']],
    'miller+worker': [['miller', 'What day is it?'], ['worker', 'I was going to ask you.'], ['miller', 'We’ll be all right, then.']],
    'baker+worker': [['baker', 'I’m up at four, for the ovens.'], ['worker', 'I know. I hear you singing.'], ['baker', 'You might have said!'], ['worker', 'You’d have stopped.']],
    'ferrywoman+passenger': [['ferrywoman', 'You’re the one who thanked the Barge Bell.'], ['passenger', 'It had gone to a lot of trouble.']],
    'ferrywoman+miller': [['miller', 'I think I’ve got your umbrella.'], ['ferrywoman', 'I’ve never had an umbrella. I’ve got a river.']],
    'baker+ferrywoman': [['ferrywoman', 'Does it float, your bakery?'], ['baker', 'We very nearly found out.']],
    'ferrywoman+worker': [['worker', 'I used to hear that bell, in the locks. Every night.'], ['ferrywoman', 'So somebody was listening.'], ['worker', 'I set my watch by it.']],
    'apprentice+passenger': [['apprentice', 'BUDGE UP! OW!'], ['passenger', 'I did say.'], ['apprentice', 'YOU DID SAY!']],
    'apprentice+miller': [['miller', 'Did somebody speak?'], ['apprentice', 'I’VE BEEN SHOUTING FOR TEN MINUTES!'], ['miller', 'Oh, it’s YOU. I thought it was my ears.']],
    'apprentice+baker': [['apprentice', 'MY KILN’S HOTTER THAN YOUR OVEN!'], ['baker', 'And how are the buns, pet?'], ['apprentice', 'SHINY!']],
    'apprentice+worker': [['apprentice', 'WHAT DID YOU LIKE ABOUT NIGHTS?'], ['worker', 'The quiet.'], ['apprentice', 'THE WHAT?']],
    'apprentice+ferrywoman': [['ferrywoman', 'I could use you on a foggy day.'], ['apprentice', 'THANK YOU! WHAT WOULD I DO?'], ['ferrywoman', 'That.']],
    'owlet+passenger': [['owlet', 'There’s a hedgehog in this book. He gets stuck.'], ['passenger', 'Does he get out?'], ['owlet', 'Eventually. He has help.'], ['passenger', 'Yes. That’s how it’s done.']],
    'miller+owlet': [['owlet', 'This one’s yours. “A Better Memory.”'], ['miller', 'Is it? Is it any good?'], ['owlet', 'You’ve written “yes” in it. Twice.']],
    'baker+owlet': [['baker', 'There’s jam on page nine.'], ['owlet', 'It was like that when I got it.'], ['baker', 'I only made it this morning.']],
    'owlet+worker': [['worker', 'You’re up nights, then.'], ['owlet', 'I’m meant to be. I keep nodding off.'], ['worker', 'It’s the tea. You want it stronger.']],
    'apprentice+owlet': [['owlet', 'Shh.'], ['apprentice', 'SORRY!'], ['owlet', 'SHH!'], ['apprentice', 'WHO’S SHOUTING?']],
    'astronomer+passenger': [['astronomer', 'That group of stars is called the Hedge.'], ['passenger', 'Is it? Which one? Would you hold my coat?']],
    'astronomer+miller': [['miller', 'I’ve lost the moon again.'], ['astronomer', 'It does that. It’ll be back.'], ['miller', 'Will it? That’s very good of it.']],
    'astronomer+baker': [['astronomer', 'There’s a star that’s only out at four in the morning.'], ['baker', 'Oh, I know him. We nod.']],
    'astronomer+worker': [['astronomer', 'You must know the night better than I do.'], ['worker', 'Only the indoor bit.']],
    'astronomer+ferrywoman': [['ferrywoman', 'I’ve always steered by that red one.'], ['astronomer', 'That’s a chimney.'], ['ferrywoman', 'Is it? It’s been very reliable.']],
    'apprentice+astronomer': [['apprentice', 'I MADE YOU A LENS!'], ['astronomer', 'It’s lovely. Everything’s orange.'], ['apprentice', 'I KNOW!']],
    'astronomer+owlet': [['astronomer', 'Would you read me the star chart?'], ['owlet', '“Dot. Dot. Big dot. Dot.” It’s a bit slow to start.']],
    'alder+passenger': [['alder', 'I think I once shut the road past your hedge.'], ['passenger', 'That’s all right. I was in it.']],
    'alder+miller': [['alder', 'Did you ever make up your mind about me?'], ['miller', 'I did. I’ve forgotten what it was.'], ['alder', 'Thank you.'], ['miller', 'Don’t mention it. I shan’t.']],
    'alder+baker': [['baker', 'You’ve not touched that bun.'], ['alder', 'It’s got an A on it.'], ['baker', 'It’s so nobody else has it, love.']],
    'alder+worker': [['alder', 'You were shut in the dark, all that time. That was me.'], ['worker', 'I got a lot of sweeping done.'], ['alder', 'I’m sorry.'], ['worker', 'It’s very clean.']],
    'alder+ferrywoman': [['ferrywoman', 'Here. I’ve passed you the salt.'], ['alder', 'We aren’t eating.'], ['ferrywoman', 'No. I know we’re not.']],
    'alder+apprentice': [['apprentice', 'DID YOU REALLY STOP ALL THE HOUSES?'], ['alder', 'Yes.'], ['apprentice', 'THEY’RE REALLY GOOD AT GOING!'], ['alder', 'Yes. They are.']],
    'alder+owlet': [['owlet', 'You’re in this book. You’re the villain.'], ['alder', 'Does it say how it ends?'], ['owlet', 'I’m only halfway.']],
    'alder+astronomer': [['alder', 'I kept every lamp lit. So people could find their way.'], ['astronomer', 'That was YOU? I couldn’t see a star for miles.']],
    'passenger+tansy': [['tansy', 'Is it dangerous, out here?'], ['passenger', 'Only the hedges.'], ['tansy', 'They look nice.'], ['passenger', 'That’s how it starts.']],
    'ferrywoman+tansy': [['ferrywoman', 'First time on a house?'], ['tansy', 'First time on anything.'], ['ferrywoman', 'Hold my hand. Not that one. That one’s for pointing.']],
    'alder+tansy': [['tansy', 'Did you ever want to run off?'], ['alder', 'No. I stopped everybody else.'], ['tansy', 'That sounds like a lot of work.'], ['alder', 'It was. I’m better at tea.']]
  },

  heroes: {
    sorrel: ['I’ve checked the door. It moved, but I’ve checked it.', 'It looks both ways before it crosses a lane. Good house.', 'No standing near the edge. That’s where I stand.', 'I like a house you can guard and sit in.'],
    kit: ['Nothing in the drawers. I was only seeing if they opened.', 'A getaway house! Why has nobody thought of this?', 'I’ve never run away this comfortably.', 'That window’s exactly my size. I just like to know.'],
    moss: ['It stepped over a puddle. It didn’t have to do that.', 'It hums when it runs. It’s a pond sort of note.', 'There’s a snail on the doorframe. He’s not noticed we’ve gone.', 'Its feet are damp. I knew I liked it.'],
    purl: ['Do houses trip? Has anybody ever asked one?', 'If I sneeze indoors, is that weather?', 'I’m only holding the table because the table’s frightened.', 'It didn’t flinch when I got on. They usually flinch.'],
    brass: ['Who built this? There isn’t one nail in it.', 'Every joint in it’s moving. It’s meant to. It’s beautiful.', 'I offered to straighten that shutter. It shut it.', 'Good beams. They’ve still got their bark on.'],
    nim: ['Address: “about”. It’s the best I can do.', 'I’ve written all this down. It’s come out wavy.', 'Previous owner: an empty line. Not smudged. Just empty.', 'The floor was over there when I started this sentence.']
  },

  stops: {
    butterbank: { name: 'Hedge End', line: 'A gate, a good hedge, and a cow who’s come to see.' },
    reedwater: { name: 'Dry Landing', line: 'It isn’t. They’ve been meaning to change the sign.' },
    orchard: { name: 'Cinder Halt', line: 'Somebody has swept the ash into a very neat pile.' },
    underbough: { name: 'Candle Corner', line: 'A hundred candles, all lit. Nobody will say who by.' }
  },

  /* Things noticed in the parked cottage. They add up. */
  house: [
    ['The front step isn’t worn. Not even in the middle.', null],
    ['The key’s on its hook. It’s as sharp as the day it was made.', null],
    ['There’s a row of little lines by the door, for heights. No names.', null],
    ['Nobody’s scratched their name on the table. Kit looked underneath.', { 'quest-nettlecombe': true }],
    ['No letters on the mat. Not even the wrong ones.', { 'quest-ferry-queue': true }],
    ['There’s soot up the chimney now. It’s all ours.', { 'quest-bell-barge': true }],
    ['The cupboards smell of wood. Not of anybody’s dinner.', { 'quest-ash-nursery': true }],
    ['There’s a leaf on the roof beam. It’s growing there.', { 'quest-glass-moor': true }],
    ['Nim looked in every guest book. This house isn’t in one of them.', { 'quest-root-archive': true }],
    ['Alder saw it on the green, and stopped, and counted on both hands.', { 'quest-hundred-year-table': true }]
  ],
  /* Instead of the list above, once Alder has been seen off and 'cottage-last' has been told. */
  houseAfter: [
    ['There are names by the door now. The lowest says “Mr Tuft”.', null],
    ['There’s a dip in the front step. It’s very slight. We did that.', null],
    ['Somebody has turned the key, to see. It’s back on its hook.', null],
    ['Six coat hooks, and nowhere to hang a coat.', null],
    ['There’s a new leaf on the roof beam.', null]
  ],

  overboard: ['Mind the step!', 'Wrong house!', 'Wipe your feet!', 'Off you hop!', 'Nobody’s in!', 'Do call again!'],
  bell: ['Hold on to something', 'It’s up on its feet', 'Mind the crockery']
};

C.scene({ id: 'empty-house-found', place: 'canopy', lines: [
  ['', 'Bang. Then nothing. Then bang. Somewhere in the trees, there’s a door that won’t stay shut.'],
  ['kit', 'That’s not our bakery. Ours slams.', 'calm'],
  ['', 'It’s a very small house, by itself in a clearing. It’s got feet. It tucks them in.'],
  ['purl', 'Hello? Is anybody home?', 'worried'],
  ['', 'The house looks round too, to see if anybody answers.'] ] });

C.scene({ id: 'empty-house-name', place: 'village', lines: [
  ['', 'It has followed you all the way home. Whenever you turn round, it’s looking at a tree.'],
  ['sorrel', 'I’ve been all through it. No beds, no boots, not one crumb. Who leaves a house that tidy?', 'worried'],
  ['moss', 'It can stop with us till somebody comes for it. It’ll want something to answer to, though.', 'happy'] ],
  choice: { ask: 'What do you call it?', options: [
    { label: 'Slipper', sub: 'It turned up quietly, and it fits.', set: { cottage: 'slipper' }, lines: [['kit', 'I had a slipper once. Just the one. I’ve still got it, if anybody asks.', 'happy'], ['', 'The door shuts, very gently. It hasn’t managed that all day.']] },
    { label: 'Crumpet', sub: 'Small, warm and full of holes.', set: { cottage: 'crumpet' }, lines: [['purl', 'Its windows have steamed up! Is that good? I think that’s good.', 'happy'], ['', 'The door shuts, very gently. It hasn’t managed that all day.']] },
    { label: 'Pocket', sub: 'It’s little, and it goes where you go.', set: { cottage: 'pocket' }, lines: [['kit', 'I’ve never met a pocket I didn’t like.', 'proud'], ['', 'The door shuts, very gently. It hasn’t managed that all day.']] } ] } });

/* Told once, when Alder has been seen off. */
C.scene({ id: 'cottage-last', place: 'road', lines: [
  ['', 'Halfway to the Applebys’ gate, Alder stops, and looks back at the little house.'],
  ['kit', 'You know it, don’t you? Who lived there? We’ve looked everywhere.', 'worried'],
  ['alder', 'Nobody. It came up the last spring before I stopped them all. It had only just got its door.', 'sad'],
  ['purl', 'So nobody forgot it?', 'shock'],
  ['alder', 'Nobody had moved in. Those lines by the door, for heights? They all grow those. It’s how they ask.', 'calm'],
  ['sorrel', 'It was never looking for who lived there. It’s been looking for its first.', 'calm'],
  ['', 'Kit finds a pencil. Next to the lowest line, quite small for Kit, it says “Mr Tuft”.'],
  ['', 'They do everybody who’s been aboard. The house keeps very still, like somebody being measured.'],
  ['moss', 'There’s room for lots more. It’s grown some extra.', 'happy'] ] });
})(typeof window === 'undefined' ? globalThis : window);
