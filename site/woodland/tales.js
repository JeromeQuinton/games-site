(function () {
'use strict';
/* Inn banter about things that really happened to this party.
   Content.tales[id] = { 'kit+moss': [...], kit: [...], any: [...] }. Try the pair (names in order, joined by +), then whoever did it (`by`), then `any`.
   A telling is two or three lines [who, text, mood]. In the `who` place '{by}' and '{who}' mean that hero; in the text they are names. {area} is the area's name. */
const T = Content.tales = {

rescue: {
  'kit+sorrel': [ [['{by}','You were lying down. In the middle of a fight.','calm'],['{who}','I was resting my eyes.','happy'],['{by}','You were resting your everything.','happy']] ],
  'moss+sorrel': [ [['{who}','I’d have got up. In a minute.','calm'],['{by}','I know. I just didn’t like the minute.','worried']],
    [['moss','You went down like a tree.','calm'],['sorrel','You went down like a pond.','happy']] ],
  'purl+sorrel': [ [['{who}','Thank you for coming back for me.','happy'],['{by}','I never went. I was standing right there.','calm']] ],
  'brass+sorrel': [ [['{by}','I picked you up like a sack of nails.','proud'],['{who}','I noticed. Most of me noticed.','calm']] ],
  'nim+sorrel': [ [['nim','For the record, one of us fell over and one of us did not leave.','calm'],['sorrel','Put it down just like that.','proud']] ],
  'kit+moss': [ [['{who}','You came back. There was treasure the other way.','surprised'],['{by}','I know. I looked at it very hard. Then I came back.','proud']] ],
  'kit+purl': [ [['purl','I thought we were going to be a sad song.','worried'],['kit','We’d be a short one. With a good chorus.','happy']] ],
  'brass+kit': [ [['brass','You weigh nothing.','surprised'],['kit','That’s because my pockets were empty. That’s how you know it was serious.','sad']] ],
  'kit+nim': [ [['nim','I have written “saved by {by}”. It looks well on the page.','calm'],['kit','Underline it.','proud'],['nim','No.','calm']] ],
  'moss+purl': [ [['{by}','Tea?','calm'],['{who}','I was unconscious ten minutes ago.','worried'],['{by}','So, two sugars.','calm']] ],
  'brass+moss': [ [['brass','You’re very hard to pick up. You’re mostly puddle.','worried'],['moss','You used a bucket. That was kind.','happy']] ],
  'nim+moss': [ [['moss','You sat with me till I got up.','happy'],['nim','I was taking the minutes. There were four. I didn’t care for them.','sad']] ],
  'brass+purl': [ [['purl','You shouted at them until they went away.','surprised'],['brass','I shouted at you as well. You got up quicker.','proud']] ],
  'nim+purl': [ [['{who}','Were you frightened?','calm'],['{by}','Very. I did it anyway and was frightened afterwards.','proud']] ],
  'brass+nim': [ [['brass','I nearly stood on you.','worried'],['nim','“Nearly” is my favourite word in the whole report.','calm']] ],
  any: [ [['{who}','I owe you one.','happy'],['{by}','You owe me your pudding. We agreed. You were asleep.','happy']],
    [['{by}','Next time, fall over nearer to me.','calm'],['{who}','I’ll see what I can do.','happy']],
    [['{who}','{area}. That was where you came and got me.','calm'],['{by}','You’d have done the same for me.','happy']] ]
},

yank: {
  'kit+sorrel': [ [['sorrel','You threw a foe at me.','cross'],['kit','I pulled it. You were just where it stopped.','calm']],
    [['kit','I brought you one!','proud'],['sorrel','I had one.','calm']] ],
  'kit+moss': [ [['moss','Something came past very fast and sat in my lap.','surprised'],['kit','Sorry. Hook.','worried'],['moss','It seemed sorry too.','calm']] ],
  'kit+purl': [ [['purl','You hooked it INTO me.','cross'],['kit','You hit it with lightning, though. Straight away. It was lovely.','happy'],['purl','That was a scream. The lightning just comes with it.','worried']] ],
  'brass+kit': [ [['brass','That thing you pulled bounced right off me.','happy'],['kit','That’s why I aimed at you.','proud'],['brass','You aimed?','surprised']] ],
  'kit+nim': [ [['nim','Item four: a foe, delivered to my face.','cross'],['kit','You’re welcome.','happy'],['nim','Item five: no.','calm']] ],
  any: [ [['{who}','Could you pull them somewhere I’m not?','cross'],['kit','You move about a lot. It’s hard to plan.','calm']] ]
},

flung: {
  sorrel: [ [['{who}','You knocked one into me.','surprised'],['sorrel','I said “mind out”.','calm'],['{who}','You said it afterwards.','cross']] ],
  brass: [ [['brass','Did you see that one go?','proud'],['{who}','I saw it arrive.','calm']] ],
  moss: [ [['{who}','Your wave put a foe down the back of my coat.','cross'],['moss','The river gets excited.','calm']] ],
  kit: [ [['kit','In my defence, it was meant for a tree.','worried'],['{who}','I was standing in front of the tree.','calm'],['kit','And that’s your defence, is it?','happy']] ],
  any: [ [['{who}','Something landed on me at {area}.','calm'],['{by}','Was it heavy?','worried'],['{who}','It was one of yours.','cross']],
    [['{by}','Sorry about the flying one.','worried'],['{who}','It said sorry too. On the way past.','happy']] ]
},

narrow: {
  sorrel: [ [['sorrel','Everyone else was lying down, so I thought I’d better not.','calm'],['','Nobody says anything. Somebody passes Sorrel the good chair.','calm']] ],
  kit: [ [['kit','One of us standing. ONE. And it was the short one.','proud'],['','Kit has now told this story four times. The guardian gets bigger.','happy']] ],
  moss: [ [['moss','It went quiet, and I looked round, and there was only me.','worried'],['moss','So I finished up and put the kettle on.','calm']] ],
  purl: [ [['purl','I was the last one up. ME.','surprised'],['purl','I’m going to have a small sit down until Thursday.','worried']] ],
  nim: [ [['nim','The minutes for that part are short. They say “oh no”, eleven times.','worried'],['nim','Then they say “done”.','proud']] ],
  brass: [ [['brass','One left standing and it was the one with the mallet. That’s just good planning.','proud'],['','It was not planning.','calm']] ],
  any: [ [['{by}','Let’s not do it like that again.','worried'],['','Everybody agrees. Everybody knows they will.','happy']] ]
},

last: {
  sorrel: [ [['sorrel','{who} looked tired at the end. I was glad to be the one who said stop.','calm']
    ,['kit','You said it with a shield.','happy']] ],
  kit: [ [['kit','Who got the last one in? On {who}? Anybody remember?','happy'],['sorrel','You did, Kit.','calm'],['kit','I DID.','proud']] ],
  moss: [ [['moss','I bonked {who} on the nose with a ladle, and that was that.','calm'],['moss','I did say sorry. I think it helped.','happy']] ],
  purl: [ [['purl','I hit {who} and it STOPPED. I thought I’d missed.','surprised'],['sorrel','You don’t miss, Purl. You just never look.','happy']] ],
  nim: [ [['nim','The last thing to land on {who} was a pebble. I have kept the pebble.','proud'],['kit','That’s a different pebble.','calm'],['nim','It is the pebble in spirit.','cross']] ],
  brass: [ [['brass','{who} had something loose. I tapped it back in.','happy'],['purl','They heard that tap three rivers away.','surprised']] ],
  any: [ [['{by}','{who} is all right now, I think.','calm'],['','Somewhere out in the wood, something very large is having a nap.','happy']] ]
},

secret: {
  sorrel: [ [['sorrel','Somebody hid that very carefully.','calm'],['kit','Not carefully enough!','happy'],['sorrel','I put the lid back on after.','calm']] ],
  kit: [ [['kit','I could smell it. Buttons have a smell.','proud'],['sorrel','They do not.','calm'],['kit','That’s why you’ve only got four.','happy']] ],
  moss: [ [['moss','I wasn’t looking for it. I was following a snail.','calm'],['kit','Does the snail want a job?','happy']] ],
  purl: [ [['purl','I found it by hiding in it.','worried'],['kit','That counts.','happy']] ],
  nim: [ [['nim','It isn’t on any map. I have added it, in very small writing.','proud'],['kit','How small?','calm'],['nim','You’ll never find it.','happy']] ],
  brass: [ [['brass','I leaned on a hedge and there was a room.','surprised'],['sorrel','You leaned on it with a mallet.','calm']] ],
  any: [ [['{by}','That was a good hiding place, at {area}.','happy'],['','Kit is already checking behind the inn’s curtains.','happy']] ]
},

combo: {
  'kit+sorrel': [ [['kit','You bash, I stab, they fall over. We should have a name.','proud'],['sorrel','We have names.','calm']] ],
  'moss+purl': [ [['purl','You made them wet, and then I made them jump.','happy'],['moss','I did wonder what the plan was.','calm']] ],
  'brass+purl': [ [['purl','I froze it, and you just went CLONK.','happy'],['brass','It was asking for clonk.','proud']] ],
  'brass+moss': [ [['brass','You hold them still. I’ll do the rest.','proud'],['moss','They were only having a sit down. Then you came.','calm']] ],
  'brass+kit': [ [['kit','I pull them over, you flatten them. It’s like delivery.','happy'],['brass','Best service in the wood.','proud']] ],
  'nim+sorrel': [ [['nim','You stood in front. I threw things over the top.','calm'],['sorrel','One bounced off my ear.','calm'],['nim','That was the second one. I have a note of it.','worried']] ],
  any: [ [['{who}','I loosened it for you.','proud'],['{by}','You did. It was very loose.','happy']],
    [['{by}','I hardly had to look.','happy'],['{who}','That worries me, slightly.','worried']],
    [['{by}','One, two.','happy'],['{who}','I was one.','proud'],['{by}','You were a lovely one.','happy']] ]
},

duo: {
  'kit+sorrel': [ [['kit','You THREW me.','surprised'],['sorrel','You said “throw me”.','calm'],['kit','I’ve said a lot of things. Do it again.','happy']] ],
  'moss+sorrel': [ [['sorrel','I pulled one lever. You brought a river.','surprised'],['moss','It was passing.','calm']] ],
  'purl+sorrel': [ [['purl','Nothing could get in. Not one thing.','surprised'],['sorrel','That was the idea.','calm'],['purl','I’d like to live in there, please.','happy']] ],
  'brass+sorrel': [ [['brass','Two doors. No house.','proud'],['sorrel','It didn’t need a house.','calm']] ],
  'nim+sorrel': [ [['sorrel','You wrote down every single one?','surprised'],['nim','And what they were wearing.','proud']] ],
  'kit+moss': [ [['moss','You stole my puddle.','sad'],['kit','You planted a flower in it and it threw nine of them over a tree.','happy'],['moss','We’re very good, aren’t we.','proud']] ],
  'kit+purl': [ [['purl','The cloud liked you.','happy'],['kit','It called me something.','worried'],['purl','It’s rude to people it likes.','calm']] ],
  'brass+kit': [ [['kit','They all wanted the toolbox.','happy'],['brass','I wanted the toolbox. It was my toolbox.','sad']] ],
  'kit+nim': [ [['kit','Owls. From nowhere. Because somebody looked at a fox made of straw.','surprised'],['nim','They had been warned. In writing.','calm']] ],
  'moss+purl': [ [['purl','Was that rain or tea?','surprised'],['moss','Yes.','calm']] ],
  'brass+moss': [ [['brass','We rolled a marsh at them!','proud'],['moss','Doreen loved it. She wants to know when she can go again.','happy']] ],
  'moss+nim': [ [['nim','They slowed right down so I could keep up.','surprised'],['moss','Rain’s polite like that.','calm']] ],
  'brass+purl': [ [['purl','It took me ages to freeze all those.','worried'],['brass','It took me no time at all to do the other bit.','happy']] ],
  'nim+purl': [ [['purl','I only sang one verse.','worried'],['nim','They’re still arguing about the second.','happy']] ],
  'brass+nim': [ [['nim','They all floated up, and it was so quiet.','happy'],['brass','Then they came down. That was the good bit.','happy']] ],
  any: [ [['{by}','We should do that again.','happy'],['{who}','We should do it further away from my hat.','calm']] ]
}
};
/* The walk round the village at the end. Said by whoever you go up to: [who, text, mood, if]. */
Content.epilogue = {
  travel: [
    ['baker','She’s got her walking shoes on. She’s had them on since Tuesday.','happy'],
    ['brass','I’ve nailed down the plates. And the cups. And Kit’s spoon.','proud'],
    ['kit','I’ve UNPACKED. In a house. With feet. It’s the best of both.','happy'],
    ['moss','Harriet’s in the bucket. She gets the window seat.','calm'],
    ['purl','What if I sneeze, and we all go faster?','worried'],
    ['nim','The names are packed. So are the spares. Kit has the spare spares. I’m worried.','worried'],
    ['alder','A letter came. It’s from the Applebys. “Sorry we’re late.” They’re only two valleys over.','surprised'],
    ['sorrel','We’re going by way of Hartsease. I’d like to knock.','happy']
  ],
  anchor: [
    ['baker','She’s put roots down. Straight through my cellar. I’ve never been so pleased.','happy'],
    ['brass','The shelves are staying up. I asked them.','proud'],
    ['kit','I unpacked. There were four spoons and a doorknob. Whose doorknob is this?','surprised'],
    ['ferrywoman','Letter for Alder, from the Applebys. “Sorry we’re late.” I’ve let them off the stamp.','calm'],
    ['purl','It’s quiet. Is it too quiet? No. It’s just quiet.','happy'],
    ['nim','I walk the names as far as Reedwater. Somebody there walks them on. There’s a form.','proud'],
    ['alder','Everybody stayed. I didn’t do anything. I only asked.','surprised'],
    ['sorrel','I’m walking to Hartsease next. I’d only like to check the doors.','happy']
  ],
  seasons: [
    ['brass','Handles on the doors. Handles on the roof. Handles on Kit.','proud'],
    ['kit','Two homes means two pantries. Nobody tell Nim I’ve worked that out.','happy'],
    ['moss','I’ve got a garden at each end. They write to each other.','happy'],
    ['ferrywoman','Letter for Alder, from the Applebys. “Sorry we’re late.” I’ve let them off the stamp.','calm'],
    ['purl','I’ve counted the goodbyes. There’s the same number of hellos.','happy'],
    ['nim','Two addresses. Two columns. I had to have a sit down.','proud'],
    ['alder','They were off all summer, and now they’re back. I lit the lamp anyway. I like lighting it.','calm'],
    ['sorrel','Hartsease is about halfway. So that’s where we’ll stop for tea.','happy']
  ]
};
// These pairs' words only fit one way round. The other way takes the general ones.
for (const k of ['kit+brass', 'moss+brass', 'purl+brass']) T.rescue[k] = T.rescue.any;
})();
(function () {
'use strict';
/* What neighbours say to each other once the story is finished. Same rows as CHATS in village-data.js: [on, who, line, who, line]. */
const E = 'quest:hundred-year-table';
Content.afterChats = [
  [E, 'sorrel', 'I slept until ten. On purpose.', 'baker', 'We know. We all tiptoed past.'],
  [E, 'sorrel', 'I’ve nothing to guard today.', 'moss', 'You could guard my sandwich.'],
  [E, 'kit', 'Somebody called me “innkeeper”.', 'brass', 'Did you look behind you?'],
  [E, 'kit', 'It’s my inn. I can’t borrow my own spoons.', 'purl', 'You could ask yourself nicely.'],
  [E, 'moss', 'I told Harriet how it all ended.', 'nim', 'She rippled. I’ve got it in writing.'],
  [E, 'moss', 'The Root’s having a lie-in.', 'miller', 'After a hundred years, so would I.'],
  [E, 'purl', 'Nothing’s gone wrong since breakfast.', 'worker', 'It’s only ten past nine.'],
  [E, 'purl', 'It all worked out. I keep checking.', 'sorrel', 'Check again after lunch.'],
  [E, 'brass', 'Nothing’s broken. I’ve looked everywhere.', 'kit', 'I could break something.'],
  [E, 'brass', 'I’ve built a longer table, for visitors.', 'miller', 'I know. It’s in my field.'],
  [E, 'nim', 'I’ve written “The End”. It looks rude.', 'purl', 'Put “for now” after it.'],
  [E, 'nim', 'Today’s minutes say “nothing happened”.', 'sorrel', 'It’s your best one yet.'],
  ['quest:somebodys-home', 'sorrel', 'I’ve been home. I checked every door.', 'kit', 'Were any of them open? Just asking.'],
  ['quest:somebodys-home', 'sorrel', 'I’ve grown. It’s written on a doorframe.', 'brass', 'I’ll see about a taller door.'],
  ['quest:putting-back', 'kit', 'I’ve put it all back. Every last thing.', 'sorrel', 'That’s my scarf you’re wearing.'],
  ['quest:putting-back', 'kit', 'Everybody’s got their things back.', 'miller', 'My door opens! Come and watch.'],
  ['quest:harriets-day-out', 'moss', 'Harriet’s met a marsh. They got on.', 'purl', 'How could you tell which was which?'],
  ['quest:harriets-day-out', 'moss', 'Harriet won’t stop talking about the marsh.', 'brass', 'Is that the dripping?'],
  ['quest:by-appointment', 'purl', 'I got BOOKED. For a sneeze.', 'nim', 'I’ve put you in for next spring.'],
  ['quest:by-appointment', 'purl', 'Three hundred candles. One go.', 'baker', 'And one cake. It was a good cake.'],
  ['quest:familiar-ears', 'brass', 'It was spoons. It was spoons all along.', 'kit', 'I’ve got some spoons. They’re yours.'],
  ['quest:familiar-ears', 'brass', 'These are Gran’s ears, you know.', 'purl', 'They suit you.'],
  ['quest:second-post', 'nim', 'That post was a hundred years late.', 'worker', 'I’m still waiting for a parcel.'],
  ['quest:second-post', 'nim', 'They’d left a biscuit for the postman.', 'baker', 'Please tell me you didn’t eat it.'],
];
})();
