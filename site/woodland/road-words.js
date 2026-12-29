/* Things met on the road: words only. Every line is [who, text], under 70 letters.
   who is a hero id, 'knight', 'mouse' (the pie cart's driver), 'toller' (the very small toad), 'racer' (the snail), 'gnome' (who is definitely a statue) or '' (nobody speaking).
   Hero lines can always be dropped if that hero isn't out: the rest still makes sense without them.
   In everything but the knight, the first list of each key needs no hero at all. */
(function (root) {
'use strict';
const Content = root.Content = root.Content || {};

// The page in the field guide: a name and a line for each one met, and where to look for the rest. In the order of Road.KINDS.
Content.surprises = {
  cart: { name: 'The runaway pie cart', line: 'There’s a carrot where the brake should be.', hint: 'Listen for wheels, and somebody shouting about pies.' },
  ducks: { name: 'Three lost ducklings', line: 'They were never lost. You were late.', hint: 'Something small is waiting to be followed home. Look low.' },
  hat: { name: 'A very fine hat', line: 'Eight fought over it. Nobody asked the hat.', hint: 'Where trouble is too busy fighting itself to notice you.' },
  knight: { name: 'Prickle, a knight', line: 'Will fight anybody, and then ask if they’re all right.', hint: 'Standing very straight in the road, hoping to be asked.' },
  star: { name: 'A fallen star', line: 'It made a wish on you. It won’t say what.', hint: 'When it all goes quiet, look up. Then take a step back.' },
  wash: { name: 'The runaway washing', line: 'The sock led. The long johns say they were only following.', hint: 'Look for birds with sleeves. They aren’t birds.' },
  toll: { name: 'The toll toad', line: 'The gate has no fence. Nobody likes to mention it.', hint: 'A very large hat, collecting. Carry ten buttons.' },
  race: { name: 'The fastest snail', line: 'In training for years. Nearly at the end of the lane.', hint: 'Beside the road, stretching. You can’t tell which leg.' },
  hiccups: { name: 'The house with hiccups', line: 'Very polite about it. It says pardon with the chimney.', hint: 'Listen for a front door that keeps jumping.' },
  gnome: { name: 'Definitely a statue', line: 'It’s asked to be listed under “stone”.', hint: 'A statue with an itch. Go up quietly.' },
  cloud: { name: 'A fallen cloud', line: 'Fell out of the sky. Would rather not discuss it.', hint: 'Low down on the road, having a little cry.' },
  wool: { name: 'The undone sheep', line: 'Never pull a loose thread. Somebody pulled this one.', hint: 'Where there’s room to run all the way round somebody.' }
};

Content.road = {
  knight: {
    name: 'Prickle',
    meet: [
      [['knight', 'Halt! Please. Prickle, Knight of the Small Hedge.'], ['knight', 'I’d like a duel, if you’re not busy.'], ['kit', 'We’re always busy. Go on, then.']],
      [['knight', 'Hello! I’ve practised. On a fence.'], ['knight', 'The fence won. It was very good about it.']],
      [['knight', 'Me again. Mind the puddle, it’s slippery.'], ['knight', 'A knight can’t go off duty until beaten fairly.'], ['nim', 'By whom? How often? Is there a form?']],
      [['knight', 'I’ve been on duty a while. What year is it?'], ['knight', 'Goodness. No, no. Swords first.'], ['purl', 'Has nobody told them they can sit down?']],
      [['knight', 'I went to look at my hedge. It’s gone.'], ['knight', 'It was only small. Shall we?'], ['moss', 'I could grow you another. Any size.']],
      [['knight', 'Last one, I think. I’ve polished everything.'], ['knight', 'Do your best. I’d like it to count.'], ['sorrel', 'It’ll count.']]
    ],
    lose: [
      [['knight', 'Oh, well struck! May I do that again sometime?']],
      [['knight', 'Beaten! I sneezed, though. It may not count.']],
      [['knight', 'Lovely. My helmet was on backwards. Best of five?']],
      [['knight', 'That was fair. I just wasn’t ready to stop.']],
      [['knight', 'Thank you. It’s nice to be expected somewhere.']],
      [['knight', 'Fair and square. So I’m off duty.'], ['knight', 'I don’t know what people do next.'], ['', 'There’s a chair at the inn. Prickle asks if it’s for sitting on.']]
    ],
    win: [
      [['knight', 'Oh no. Are you all right? I’m so sorry. Have a biscuit.']],
      [['knight', 'I won? That’s never happened. What do I do with my arms?']]
    ]
  },
  star: {
    fall: [
      [['', 'A star comes down. It says “ow”.']],
      [['purl', 'That wasn’t me! That one wasn’t me!']],
      [['kit', 'Nobody touch it. I’ll touch it.']]
    ],
    hold: [
      [['', 'The star needs a minute. It’ll settle for twenty seconds.']],
      [['sorrel', 'Stay behind me, little one. Twinkle later.']],
      [['brass', 'Everybody off the star! It’s still hot!']]
    ],
    open: [
      [['', 'The star gets its breath back, and leaves you a tip.']],
      [['moss', 'It winked at me. I think we’re friends.']],
      [['nim', 'One star, returned. I’ll need a taller shelf.']]
    ]
  },
  cart: {
    roll: [
      [['mouse', 'Runaway pies! Hit the cart! Not the pies!']],
      [['mouse', 'No brakes! I was told there’d be brakes!']],
      [['mouse', 'It’s always my cart! Why is it always MY cart?'], ['kit', 'Follow that gravy!']]
    ],
    stopped: [
      [['mouse', 'Stopped! Have a pie. Have the wheel. I don’t want it.']],
      [['mouse', 'Not one pie lost! Well, one. I was nervous.']],
      [['mouse', 'Thank you! Same time tomorrow, I expect.'], ['brass', 'Let me look at those brakes. Oh. A carrot.']]
    ],
    lost: [
      [['', 'Far away, there’s a splat. Then a small voice: “I’m fine!”']],
      [['mouse', 'Never mind! They’ll be soup by the bottom!']],
      [['sorrel', 'Leave it. Somebody downhill is about to be very happy.']]
    ]
  },
  ducks: {
    find: [
      [['', 'Three ducklings look at you. That’s it. You’re their mother now.']],
      [['moss', 'They’re lost. Walk slowly. No, slower. Waddle.']],
      [['purl', 'They’re so SMALL. What if I sneeze on one?']]
    ],
    home: [
      [['', 'The ducklings have seen the light. They’ll take the pond, please.']],
      [['moss', 'There’s room on our pond. Harriet’s budging up.']],
      [['nim', 'Names? “Quack”, “Quack” and “Susan”. Thank you.']]
    ]
  },
  hat: {
    see: [
      [['', 'They’re fighting each other. Over a hat. It’s a very fine hat.']],
      [['kit', 'I don’t want it. I just don’t want THEM to have it.']],
      [['nim', 'Two owners, one hat. I’ll hold it while they argue.']]
    ],
    won: [
      [['', 'The hat is yours. It seems relieved.']],
      [['kit', 'It fits! It fits if I don’t look down.']],
      [['brass', 'All that, for a hat. Can I try it on?']]
    ]
  },
  wash: {
    see: [
      [['', 'Somebody’s washing goes past. All of it. At speed.']],
      [['purl', 'Those are bloomers. Those are FLYING bloomers.']],
      [['brass', 'After those socks! They’re a pair!']]
    ],
    last: [
      [['', 'One to go. It’s a vest. It’s enjoying itself.']],
      [['kit', 'One left! I’m not wearing any of the others.']],
      [['nim', 'Four recovered. One vest, at large.']]
    ],
    won: [
      [['', 'All five, hardly muddy. A window opens and says bless you.']],
      [['moss', 'All in. Shame. It looked happy out there.']],
      [['sorrel', 'Folded, too. Don’t ask me how.']]
    ],
    lost: [
      [['', 'The last of it goes over the trees, waving.']],
      [['kit', 'Somewhere, a tree’s about to be very smart.']],
      [['purl', 'It’s all right. It’ll come back when it’s dry.']]
    ]
  },
  toll: {
    ask: [
      [['toller', 'Halt. This is a toll. I’m the toll.']],
      [['toller', 'Pay up, or meet my security. He’s bigger. Most things are.']],
      [['toller', 'New toll. Same road. I’ve put up a very small sign.']]
    ],
    paid: [
      [['toller', 'Lovely. Mind how you go. Mind me, mainly.']],
      [['toller', 'Thank you. You’re the first today. Don’t tell security.']],
      [['toller', 'Ooh, a shiny one. Would you like a receipt? It’s a leaf.']]
    ],
    refused: [
      [['toller', 'I see. SECURITY! He’s coming. He’s just finding his shoes.']],
      [['toller', 'Right. I didn’t want to do this. Yes, I did. SECURITY!']],
      [['kit', 'It’s the principle.'], ['toller', 'It’s SECURITY!']]
    ],
    won: [
      [['toller', 'You’ve beaten security. That’s my cousin. He’ll be fine.']],
      [['toller', 'No charge, then. Have some of mine. Please go away.']],
      [['toller', 'I’m thinking of moving into bridges.']]
    ]
  },
  race: {
    dare: [
      [['racer', 'Bet you can’t beat me to the lantern.']],
      [['racer', 'I’m the fastest snail on this road. Ask the other one.']],
      [['racer', 'Race you. I’ve been training. I’ve had a leaf.']]
    ],
    go: [
      [['racer', 'I’ll have a small head start. I set off on Monday.']],
      [['racer', 'Ready, steady, I’ve already gone.']],
      [['purl', 'It’s halfway there! How is it halfway there?']]
    ],
    won: [
      [['racer', 'You ran. Nobody said anything about running.']],
      [['racer', 'Second! That’s nearly first. I’ll tell everyone.']],
      [['nim', 'A photo finish. The snail has asked for a copy.']]
    ],
    lost: [
      [['racer', 'Slow and steady. Mostly I cheated.']],
      [['racer', 'I win! I’d do a lap, but I’ve got plans this month.']],
      [['kit', 'We never speak of this.']]
    ]
  },
  hiccups: {
    see: [
      [['sorrel', 'That house has the hiccups. It needs a fright.']],
      [['kit', 'A house with hiccups. Somebody ought to say boo.']],
      [['moss', 'Oh, you poor house. My gran cured hers with a good boo.']],
      [['purl', 'Hiccups! Quick, somebody say boo to that house!']],
      [['brass', 'Loose chimney? No. Hiccups. It wants a good boo.']],
      [['nim', 'Hiccups. The recommended treatment is boo, three times.']]
    ],
    fly: [
      [['sorrel', 'Everybody bend your knees!']],
      [['kit', 'I meant to do that.']],
      [['moss', 'Pardon you, dear.']],
      [['purl', 'AGAIN! Do it AGAIN!']],
      [['brass', 'I’m not built for up.']],
      [['nim', 'For the record, that was me screaming.']]
    ],
    cured: [
      [['sorrel', 'There. Well held, house.']],
      [['kit', 'It says thank you. It’s left something on the step.']],
      [['moss', 'All better. Small sips from now on.']],
      [['purl', 'I miss them already.']],
      [['brass', 'Good as new. I’d still look at that chimney.']],
      [['nim', 'Patient discharged. Under its own legs.']]
    ],
    alone: [
      [['sorrel', 'They’ve stopped. By themselves. How rude.']],
      [['kit', 'It’s holding its breath. Everybody walk away slowly.']],
      [['moss', 'There, they’ve gone. They do, if you wait.']],
      [['purl', 'Is that all? I’d only just got the hang of landing.']],
      [['brass', 'Fixed itself. I’ll take the credit, if nobody minds.']],
      [['nim', 'Case closed. Cause unknown. Possibly soup.']]
    ]
  },
  gnome: {
    see: [
      [['sorrel', 'That statue just scratched its nose. Go up quietly.']],
      [['kit', 'That gnome wasn’t there when I blinked. Creep up on it.']],
      [['moss', 'What a lovely statue. It’s humming. Let’s go gently.']],
      [['purl', 'That statue BREATHED! Shh! Sneak up on it!']],
      [['brass', 'Stone doesn’t fidget. I’d know. Go softly, now.']],
      [['nim', 'A statue, allegedly. Move only when it isn’t looking.']]
    ],
    tap: [
      [['gnome', 'Ooh, that’s cold hands. I mean: silence.']],
      [['gnome', 'I’m a statue. We don’t do conversation.']],
      [['gnome', 'Different statue. Over here. No relation.']]
    ],
    seen: [
      [['gnome', 'Aha! I saw that. I mean, I didn’t. I’m stone.']],
      [['gnome', 'You moved! Not that I’d notice. Being granite.']],
      [['gnome', 'Statues can’t laugh. Please stop being funny.']]
    ],
    own: [
      [['gnome', 'All right! I’m a gnome. Nobody ever checks.']],
      [['gnome', 'Fine. Forty years, that’s stood up. Forty years.']],
      [['gnome', 'You’ve got me. My nose has itched since spring.']]
    ],
    won: [
      [['sorrel', 'Your secret’s safe. Go and have a sit-down.']],
      [['kit', 'Best statue I’ve met. Second best gnome.']],
      [['moss', 'Have a biscuit, love. Statues never get biscuits.']],
      [['purl', 'Can you teach me? I’ve never been still in my life!']],
      [['brass', 'Good solid work, that. I believed the left foot.']],
      [['nim', 'I’ll put you down as garden furniture. Off you go.']]
    ],
    alone: [
      [['sorrel', 'It’s gone. For a statue, it had a good turn of speed.']],
      [['kit', 'Lost to a garden ornament. Tell nobody.']],
      [['moss', 'It’ll be off for its tea. Even statues need tea.']],
      [['purl', 'Bye, statue! I know you can hear me!']],
      [['brass', 'It walked off. Statues did that less in my day.']],
      [['nim', 'Statue has left. I’ll amend the map.']]
    ]
  },
  cloud: {
    see: [
      [['sorrel', 'That cloud’s come down. Get under it and bump it up.']],
      [['kit', 'A cloud, on the floor. Somebody get underneath.']],
      [['moss', 'Poor thing’s fallen out of the sky. Give it a lift.']],
      [['purl', 'A cloud! Can I bounce it? I’m going to bounce it!']],
      [['brass', 'It wants pushing back up. Lift with the knees.']],
      [['nim', 'Clouds belong up. Stand below and encourage it.']]
    ],
    miss: [
      [['sorrel', 'It’s all right. Up you come. Try again.']],
      [['kit', 'Well, now it’s crying on my boots.']],
      [['moss', 'Oh, have a good rain, pet. Then we’ll go again.']],
      [['purl', 'It’s RAINING on itself! Come on, up, up!']],
      [['brass', 'Dropped it. Nobody saw. It’s fine.']],
      [['nim', 'Light showers, caused entirely by us.']]
    ],
    won: [
      [['sorrel', 'There it goes. Mind how you float.']],
      [['kit', 'Off it goes. It never even said thanks. Oh, it did.']],
      [['moss', 'Home in time for supper. Good little cloud.']],
      [['purl', 'BYE, CLOUD! Come back and rain on Kit!']],
      [['brass', 'Back where it belongs. Sky’s level again.']],
      [['nim', 'One cloud, returned. The sky may wish to sign for it.']]
    ],
    alone: [
      [['sorrel', 'It’s found its own way up. Clever thing.']],
      [['kit', 'It floated off by itself. It was having a rest.']],
      [['moss', 'There, it only wanted a sit-down.']],
      [['purl', 'It went without me! I wasn’t finished!']],
      [['brass', 'Wind’s got it. Wind’s good at that sort of job.']],
      [['nim', 'It has self-resolved. As clouds do.']]
    ]
  },
  wool: {
    see: [
      [['sorrel', 'That sheep’s come undone. Run round and wind it up!']],
      [['kit', 'Somebody’s unravelled a sheep. Round and round we go.']],
      [['moss', 'Oh, you’ll catch your death. Run round it, quick!']],
      [['purl', 'A sheep with no jumper! Run round it! Run round it!']],
      [['brass', 'Follow the wool round. Keep it nice and tight.']],
      [['nim', 'The sheep has unravelled. Proceed in circles.']]
    ],
    sneeze: [
      [['sorrel', 'Bless you. Stand further back next time, all of us.']],
      [['kit', 'Right in the whiskers. Lovely.']],
      [['moss', 'Bless you, dear. That’s the draught.']],
      [['purl', 'It sneezed me! I’ve been SNEEZED!']],
      [['brass', 'Bless you. That’s half a row gone.']],
      [['nim', 'Bless you. I’ve lost count, and possibly a hat.']]
    ],
    won: [
      [['sorrel', 'Good as new. A bit lumpy round the back.']],
      [['kit', 'There. It’s got one sleeve too many. Suits it.']],
      [['moss', 'Snug as anything. Off you trot, dear.']],
      [['purl', 'It’s so ROUND! Everybody look how round it is!']],
      [['brass', 'Neat finish, that. Tuck the end in and you’re done.']],
      [['nim', 'Sheep complete. There was no wool left over. Good.']]
    ],
    alone: [
      [['sorrel', 'It’s wandered off half done. It seems happy enough.']],
      [['kit', 'Half a jumper. That’s fashion, that is.']],
      [['moss', 'Off it goes. I’ll knit it a scarf.']],
      [['purl', 'Come back! You’re only half a sheep!']],
      [['brass', 'Left before I’d finished. Like every customer.']],
      [['nim', 'Sheep departed. Thirty per cent bare. Cheerful.']]
    ]
  }
};

/* The Deep Wood: one line as you arrive among each family. */
Content.deepFamilies = {
  crust:   { name: 'The Upper Crust', line: 'It smells wonderful. It’s coming this way.' },
  feather: { name: 'Bits and Feathers', line: 'Hold on to your buttons.' },
  wet:     { name: 'The Damp Relations', line: 'Something down here is wetter than Moss.' },
  brass:   { name: 'Wound Too Tight', line: 'Tick. Tick. That isn’t a clock.' },
  paper:   { name: 'Lost Paperwork', line: 'Everything rustles. Nobody’s signed for it.' }
};

/* One for each hero, from that hero's own story. quest is the story that earns it. */
Content.heirlooms = [
  { hero: 'sorrel', quest: 'last-round', name: 'Last One Up', line: 'All the doors are checked. You can sit down now.', look: 'round shield made like a little front door, brass knocker, warm light through the letterbox' },
  { hero: 'kit', quest: 'counting', name: 'Ninety-Nine, a Hundred', line: 'Found you.', look: 'lantern hook, tally marks scratched all down the handle, Gran’s old key hanging from it' },
  { hero: 'moss', quest: 'jar-of-pond', name: 'Pond, All Of It', line: 'Topped up. Please don’t shake it.', look: 'reed staff with a round glass jar of glowing pond on top, one lily, one small bubble' },
  { hero: 'purl', quest: 'stand-back', name: 'Bless You', line: 'Say it before, to be on the safe side.', look: 'star wand caught mid-sneeze, points blown back, spotted hanky tied round the handle' },
  { hero: 'brass', quest: 'one-leg-short', name: 'The Spare Leg', line: 'There’s always one left over.', look: 'mallet made from a turned chair leg, polished brass cap, felt pad on the end' },
  { hero: 'nim', quest: 'errors-omissions', name: 'The Small Print', line: 'They really should have read it.', look: 'long silver quill, a ribbon of tiny writing curling off the nib, violet ink' }
];
})(typeof window === 'undefined' ? globalThis : window);
