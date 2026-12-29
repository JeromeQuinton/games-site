(function (root) {
'use strict';
/* What friends say in a fight. Content.barks[hero][id] = [lines], each under 60 letters.
   Look for 'id:about' first (about is a hero, a foe or a reaction), then plain 'id'.
   low:X  = X is nearly down.   helped:X = the speaker has just got X up.   quiet:X = said to X while nothing is happening.
   More of each, and what depends on the place or on what has just happened, are in MORE further down. Barks.pick chooses. */
const Content = root.Content;
Content.barks = {
sorrel: {
  low: ['You’ve gone a funny colour.', 'I’m here. I’m always here. It’s a problem.', 'That’s quite enough of that.', 'Behind me is lovely this time of year.', 'You’re not allowed. I haven’t said you could.'],
  'low:kit': ['Kit. That’s not a game face, is it?', 'I promised your gran. I never met her, but still.'],
  'low:moss': ['You’ve stopped smiling. You never stop smiling.', 'Hold on, Moss. You’re the calm one.'],
  'low:purl': ['I’ve got you, Purl. Sneeze if you need to.', 'Small steps, Purl. Towards me.'],
  'low:brass': ['If he falls, I’m not going to be able to lift him.', 'Big target, Brass. I’ve said this before.'],
  'low:nim': ['Nim, put the book down. Nim.', 'You can’t minute this one, Nim.'],
  helped: ['Up you come. Everybody comes home.', 'There. That never happened.', 'I counted heads. I was one short.', 'You were only resting. We all saw.'],
  'helped:kit': ['Were you robbing the floor?', 'I turn round for one second, Kit.'],
  'helped:moss': ['You’re very heavy for a frog.', 'Not here, Moss. It isn’t even damp.'],
  'helped:purl': ['Ears first. That’s it.', 'You did nothing wrong. You did loads right.'],
  'helped:brass': ['I think I’ve pulled something.', 'You carry everybody else. Fair’s fair.'],
  'helped:nim': ['Present. Definitely present.', 'You can leave that out, if you like.'],
  crowd: ['That’s cleared a bit of floor.', 'Well. That was brisk.', 'Is that everybody? Hands up if not.', 'I’d only just learnt their faces.', 'Tidy.'],
  elite: ['That one’s had a proper breakfast.', 'Ah. They’ve sent somebody.', 'I’ll take the big one. I always do.', 'It’s looking at me. Good.'],
  stagger: ['Not so tall now.', 'That wobbled it.', 'It’s sitting down! It’s earned a sit.', 'I felt that from here.'],
  reaction: ['Did we mean to do that?', 'I’m going to say that was the plan.', 'Everybody still got eyebrows?', 'Very pretty. Slightly alarming.'],
  'reaction:freeze': ['Nobody lick it. Kit.'], 'reaction:steam': ['I can’t see a thing. Nor can they.'], 'reaction:wildfire': ['That’s more fire than I ordered.'], 'reaction:bonfire': ['Reminds me of home. The good bit.'],
  loot: ['Now that is worth carrying.', 'Somebody’s going to be missing that.', 'Kit, I saw it first. Kit. Kit.', 'Oh, that’s well made.'],
  quiet: ['I don’t like it this quiet.', 'Did anybody lock the inn?', 'Everybody still here? Good. Just checking.', 'Nearly there. I say that every time.', 'We could just walk, for a bit.'],
  'quiet:kit': ['What’s in the bag, Kit? No, the other bag.', 'You’re very quiet, Kit. What have you done?'],
  'quiet:moss': ['Do you ever worry, Moss? What’s it like, not?', 'You’ve got a leaf on you. It’s been there since May.'],
  'quiet:purl': ['You’ve not said sorry for ten whole minutes.', 'That was a good one, back there. The green one.'],
  'quiet:brass': ['How’s the shoulder, Brass?', 'You’re humming again. Don’t stop.'],
  'quiet:nim': ['You can put me down as “fine”, Nim.', 'How many miles is that? You’ll have counted.'],
  'foe:drummer': ['They’re keeping time. I don’t like foes who rehearse.'], 'foe:magpie': ['It’s Kit, with wings.'], 'foe:mole': ['Something’s walking about under my feet.'], 'foe:looking-glass': ['I look tired. Do I look that tired?'], 'foe:twins': ['Mind the ribbon. Kit, that means you.'], 'foe:snail': ['It’s brought its own weather.'],
  'foe:beetle': ['An umbrella. Is it expecting rain?'], 'foe:porter': ['There’s nobody in that uniform.'], 'foe:blank': ['I should know that one. I ought to know that one.'], 'foe:husk': ['It’s mostly thorns and bad feeling.'], 'foe:clerk': ['I had a letter from one of those once.']
},
kit: {
  low: ['Don’t you dare. You owe me two buttons.', 'You look awful. In a brave way.', 'I’m not carrying you. I’m not. I will, though.', 'Quick, look healthy!', 'This isn’t funny any more.'],
  'low:sorrel': ['Sorrel’s wobbling and saying it’s fine. Again.', 'You’re meant to be the hard one!'],
  'low:moss': ['Moss? Say something soggy. Moss?', 'You’re greener than usual. Is that good?'],
  'low:purl': ['Purl! Think of something annoying! Think of me!', 'That’s my best rabbit you’re hitting!'],
  'low:brass': ['If Brass goes over we’ll need a cart.', 'Oi! That’s our bear!'],
  'low:nim': ['Nim’s gone pale. Paler. Owls are hard to tell.', 'You can’t go, Nim. Nobody else can spell.'],
  helped: ['Finders keepers. I found you.', 'You dropped something. It was you.', 'I’ve only been through one of your pockets.', 'Up! There’s still things to steal!'],
  'helped:sorrel': ['I got to rescue YOU. I’m telling everybody.', 'You can say thank you. I’ll wait.'],
  'helped:moss': ['You squelched. I’m never forgetting that.', 'Lily pad’s that way, sleepy.'],
  'helped:purl': ['Coming, ready or not. Found you.', 'You were hiding in a really obvious place.'],
  'helped:brass': ['I lifted a bear! Did anybody see?', 'What do you EAT?'],
  'helped:nim': ['I kept your page. Well, I folded it.', 'You snore in full sentences.'],
  crowd: ['And I’ve still got my hat on!', 'Did somebody count? I got nine.', 'Six at once! That’s a personal best!', 'Bye! Bye! Bye! And you, bye!', 'They were stood so close together. Thank you.'],
  elite: ['Ooh. Bet that’s got nice things in it.', 'Big one! Dibs on the pockets!', 'It’s wearing jewellery. I’m interested.', 'That one’s got a name. I don’t like named ones.'],
  stagger: ['Its shoelaces! It hasn’t even got shoelaces!', 'Going over! Mind your heads!', 'Ha! Sit!', 'Pockets are open, everybody!'],
  reaction: ['Do it again! Do it AGAIN!', 'I was nearly standing in that!', 'Who did that? Was that me?', 'I’m calling that one the Kit Special.'],
  'reaction:freeze': ['It’s gone all statue! Can we keep it?'], 'reaction:steam': ['Nobody can see my paws. Excellent.'], 'reaction:spread': ['It’s catching! Don’t catch it!'], 'reaction:encore': ['They’re fighting each other! I love it here.'],
  loot: ['Shiny! Shiny shiny shiny!', 'That was in MY half of the woods.', 'I’m only holding it. For ever.', 'Oh, that’s going in the good bag.'],
  quiet: ['I spy something beginning with trees.', 'I’m bored. Can I pick a lock?', 'Has anybody got a biscuit? Not to share.', 'I haven’t touched anything. Yet.', 'What’s the time? I’ve got somebody’s watch.'],
  'quiet:sorrel': ['Your ears go flat when you’re worried. They’re flat.', 'Bet you can’t go a mile without looking round.'],
  'quiet:moss': ['Do frogs get dizzy? You can tell me.', 'If I kissed you, would you be a king? Don’t say.'],
  'quiet:purl': ['What’s your best sneeze? Top three.', 'I’ve put a flower on your hat. You didn’t notice.'],
  'quiet:brass': ['Can I ride on your shoulders? Just to that tree?', 'Can you make me a smaller hammer? For reasons.'],
  'quiet:nim': ['Write down that I was good today.', 'What rhymes with raccoon? It’s for a poem about me.'],
  'foe:drummer': ['I can’t help it. It’s a really good beat.'], 'foe:magpie': ['That’s MY job!', 'It took my buttons! That I took!'], 'foe:mole': ['The ground just moved. I didn’t do that.'], 'foe:looking-glass': ['Who’s that gorgeous raccoon?'], 'foe:twins': ['They’re tied together. I had a cousin like that.'], 'foe:snail': ['It lives in a bubble. Lucky thing.'],
  'foe:beetle': ['I want that umbrella.'], 'foe:moth': ['They’re pretty! They’re pointy! Ow!'], 'foe:clinker': ['Hot rocks! With legs! Why?'], 'foe:eel': ['Slippery. I respect that.'], 'foe:geyser': ['Somebody call a plumber.']
},
moss: {
  low: ['Oh dear. You’re leaking a bit.', 'Breathe in. Now out. I’m on my way.', 'You’re wilting. I know wilting.', 'I’ve got something for that. It smells, sorry.', 'Not to rush you, but I’m rushing.'],
  'low:sorrel': ['You never look after the one in the middle, Sorrel.', 'I’ve watered worse. You’ll do.'],
  'low:kit': ['Kit’s stopped joking. I don’t care for that.', 'Hang on, little one. I’m nearly there.'],
  'low:purl': ['You’re all right, Purl. I’ve got the big leaf out.', 'Deep breaths. Not through the nose.'],
  'low:brass': ['There’s a lot of you to mend. I don’t mind.', 'Brass, love, you’re on fire. Only a bit.'],
  'low:nim': ['Nim. You’ve lost a feather. I’ll find it.', 'It’s all right not to know what happens next.'],
  helped: ['There we are. Good as new. Nearly new.', 'I put a mint leaf on it. I put one on everything.', 'You had a nice lie-down. Up we get.', 'No hurry. Well, some hurry.'],
  'helped:sorrel': ['Your turn to be looked after. Don’t argue.', 'You were guarding the ground very well.'],
  'helped:kit': ['You looked quite peaceful. It was unsettling.', 'You’ve got mud on you. It suits you.'],
  'helped:purl': ['Nobody moved away. I checked.', 'Up you hop. Sorry. You must get that a lot.'],
  'helped:brass': ['Lift with the legs, I said. I meant mine.', 'There’s my favourite tree. Bear. I meant bear.'],
  'helped:nim': ['You missed a bit. I’ll tell you it later.', 'I kept your place for you.'],
  crowd: ['Goodness. That’s a lot of compost.', 'They’ve all gone home. That’s nice.', 'I almost feel I should apologise.', 'Lovely and roomy now.', 'Well, that’s that weeded.'],
  elite: ['That one’s well grown.', 'Oh, he’s a big lad.', 'Somebody’s been overfeeding that.', 'I don’t think it wants to be friends.'],
  stagger: ['Down it goes. Mind the daisies.', 'It’s having a think.', 'Oof. That’ll be stiff in the morning.', 'It’s gone all wobbly, poor thing.'],
  reaction: ['Ooh. That’s not in the gardening book.', 'Nature’s marvellous, isn’t it? And terrible.', 'I’d stand back from that. I am standing back.', 'What a lovely colour.'],
  'reaction:freeze': ['Brr. It’ll be fine in spring.'], 'reaction:steam': ['Oh, that’s lovely for the skin.'], 'reaction:grove': ['Look at them all coming up!'], 'reaction:wildfire': ['My poor hedges.'], 'reaction:conducted': ['Water and lightning. Old friends. Bad friends.'],
  loot: ['Look at that. The ground provides.', 'Finders keepers. Kit taught me that.', 'That’s been waiting for somebody.', 'Ooh. It’s not even muddy.'],
  quiet: ['Listen. That’s a wren. Rude little thing.', 'I like it when nothing’s happening.', 'We ought to come here on purpose, one day.', 'Good soil, this. I had a taste.', 'It’s going to rain. I hope.'],
  'quiet:sorrel': ['You can put the shield down. I’m looking too.', 'When did you last sit on a wall, Sorrel?'],
  'quiet:kit': ['I saw you give that button back. I won’t tell.', 'You’ve got a kind face, Kit. Hide it better.'],
  'quiet:purl': ['You hum when you’re happy. You’re humming.', 'I think my pond would like you.'],
  'quiet:brass': ['Those daisies like you, Brass. They told me.', 'You mend things, I grow things. Same job, really.'],
  'quiet:nim': ['What’s the oldest thing you’ve got written down?', 'Do you want to see a good beetle? Come here.'],
  'foe:drummer': ['Oh, it’s got rhythm. Shame about the rest.'], 'foe:magpie': ['It’s only decorating its nest. With our money.'], 'foe:mole': ['A mole! They’re shy, normally. And smaller.'], 'foe:looking-glass': ['Hello. Oh, hello. Oh, it’s me.'], 'foe:twins': ['They came together. They’ll want to leave together.'], 'foe:snail': ['A snail! Slow down, everybody. Out of respect.'],
  'foe:spore': ['Don’t sniff that one.'], 'foe:husk': ['It wasn’t watered as a seedling. You can tell.'], 'foe:eel': ['I knew an eel once. He owed me a boat.'], 'foe:finch': ['Birds shouldn’t have matches.']
},
purl: {
  low: ['No no no no no. No!', 'I can’t look. I’m looking. I can’t look.', 'Please don’t fall down, please don’t fall down.', 'Everybody be nice to them for a minute!', 'I’ll blow something up! I’ll do it for you!'],
  'low:sorrel': ['Sorrel doesn’t fall over. That’s the RULE.', 'I’m going to be brave at it. Very brave. Now.'],
  'low:kit': ['Leave Kit alone! Only we’re allowed!', 'Kit, stop wobbling, it’s not clever!'],
  'low:moss': ['Our frog’s drying out! Somebody be a pond!', 'Moss, I’m coming, I’m bringing the wet kind!'],
  'low:brass': ['You’re too big to be hurt! It’s not fair!', 'Who hit Brass? Who hit my BEAR?'],
  'low:nim': ['Nim, don’t close your eyes! Read to me!', 'You said nobody gets left out! That’s YOU too!'],
  helped: ['You came back! I didn’t explode you!', 'I pulled your ears. Sorry. It’s how we do it.', 'I was so worried I nearly sneezed.', 'Are you real? Good. Good.'],
  'helped:sorrel': ['I guarded you! With my whole self!', 'You always stand near me. So I stood near you.'],
  'helped:kit': ['I didn’t check your pockets. Well, one.', 'That’s for the flower on my hat.'],
  'helped:moss': ['I made you a puddle. Don’t ask how.', 'You’re all right. You’re still damp.'],
  'helped:brass': ['I can lift one paw. I lifted it lots of times.', 'Up, Brass! I’ll be the hammer for a minute!'],
  'helped:nim': ['I’ve written “Nim” on my arm. See?', 'I did your job. I said “noted” at everything.'],
  crowd: ['Was that me? Was that ALL me?', 'Sorry! Not sorry! No, sorry!', 'They went everywhere!', 'I closed my eyes. Did it work?', 'It’s so much quieter now.'],
  elite: ['That one’s extra! Why is there an extra one?', 'It’s big, and it’s looking at my hat.', 'Can we have a smaller one, please?', 'I’m not scared. My ears are scared.'],
  stagger: ['It fell over! It FELL over!', 'We did that! With our paws!', 'Timber! Is that what you say?', 'Oh! They CAN be sat down!'],
  reaction: ['I meant that! I did! I nearly did!', 'Ooh, it’s got colours in it!', 'It’s supposed to do that. I think.', 'That’s going in my notebook. If it’s not on fire.'],
  'reaction:freeze': ['It’s an ice one! I made an ice one!'], 'reaction:steam': ['Everything’s gone foggy! Is everybody there?'], 'reaction:conducted': ['It jumped! It jumped ALL of them!'], 'reaction:spread': ['It’s still going! I can’t stop it! Good!'], 'reaction:wildfire': ['That wasn’t the small spell.'],
  loot: ['Is that for us? Are you sure?', 'It’s glowing! It’s not me this time!', 'Can I hold it? Is it breakable? Then no.', 'Somebody wrapped that. Look at the bow.'],
  quiet: ['Nobody sneeze. That’s mostly for me.', 'I can hear my own hat.', 'Is this the nice kind of quiet?', 'I’ve got a tickle. It’s gone. It’s back. Gone.', 'I like it when we’re all in a line.'],
  'quiet:sorrel': ['Can I walk on the inside? Next to you?', 'Were you ever little, Sorrel? How little?'],
  'quiet:kit': ['I know about the flower. I like it.', 'Teach me one trick. A legal one.'],
  'quiet:moss': ['Is it nice, being a frog? Is it ever too wet?', 'Tell me about the pond again.'],
  'quiet:brass': ['Your paws are warm. Can I borrow one?', 'I made you an icicle. It’s only small.'],
  'quiet:nim': ['Did you put my good sneeze in? The green one?', 'What did you write about me today?'],
  'foe:drummer': ['Stop it! My foot’s joining in!'], 'foe:magpie': ['It’s got our buttons! Come BACK!'], 'foe:mole': ['There’s a bump. The bump’s coming. The bump’s HERE.'], 'foe:looking-glass': ['It threw my spell at me! That’s just rude!'], 'foe:twins': ['I tripped! I’ve got big feet! It’s not my fault!'], 'foe:snail': ['It’s in a bubble! Nothing goes in the bubble!'],
  'foe:spore': ['It’s going to sneeze! I know that face!'], 'foe:beetle': ['It’s cross. And it’s got a hat for its whole body.'], 'foe:geyser': ['That pipe’s got feelings!'], 'foe:blank': ['It hasn’t got a face. Can we give it one?']
},
brass: {
  low: ['You’re bent out of shape. We’ll fix that.', 'That’s a crack. Cracks I can mend.', 'Come and stand in my shadow.', 'Steady. Steady, now.', 'I don’t like the sound you’re making.'],
  'low:sorrel': ['That shield’s doing better than you are.', 'You hold everybody up. Who’s holding you?'],
  'low:kit': ['Kit’s walking straight. Something’s wrong.', 'I’ve only got one Kit. They don’t make spares.'],
  'low:moss': ['You’re off-colour, Moss. And you’re green.', 'Easy, old friend. I’m coming round.'],
  'low:purl': ['Get behind me, Purl. There’s loads of behind.', 'Nobody touches the rabbit.'],
  'low:nim': ['Put a bookmark in it, Nim. I’m on my way.', 'That wing’s not right. I’ve got a splint.'],
  helped: ['Up you get. Mind, I don’t know my strength.', 'Nothing broken. Well, nothing important.', 'I’ve tightened you up a bit.', 'There. You’ll last.'],
  'helped:sorrel': ['You’re lighter than your armour.', 'You’d have done it for me. You have done.'],
  'helped:kit': ['You fit in one paw. It’s very handy.', 'Something fell out of your coat. It was a door.'],
  'helped:moss': ['I’ve got you. You’re a bit slippy.', 'You’re all right. You bounced.'],
  'helped:purl': ['There. Dusted your hat off as well.', 'You weigh about the same as a good spanner.'],
  'helped:nim': ['I picked up all your pages. They’re in some order.', 'You’re present. I’ve checked twice.'],
  crowd: ['That’s one swing and a lot of sweeping.', 'They don’t build them like they used to.', 'Sorry. Were you using those?', 'Good solid work, that.', 'I only tapped them.'],
  elite: ['Now that’s been properly put together.', 'I’ll need the big hammer. This is the big hammer.', 'Heavy. I like a bit of heavy.', 'Somebody took trouble over that one.'],
  stagger: ['There’s the loose bolt.', 'Everything’s got a wobbly bit. I find it.', 'It wants a wedge under it.', 'Down she comes. Nice and gentle.'],
  reaction: ['That’s chemistry, that is.', 'I’d want that in a proper furnace.', 'Stand clear. Oh, you have.', 'Gran would’ve loved that.'],
  'reaction:freeze': ['Brittle, that. One good knock.'], 'reaction:steam': ['Good head of steam, that.'], 'reaction:bonfire': ['That’s a decent forge going.'], 'reaction:wildfire': ['That wants a chimney.'], 'reaction:conducted': ['That’s why I use wooden handles.'],
  loot: ['Ooh. Hand-finished.', 'Look at the joints on that.', 'That’s older than any of us. Lovely.', 'Bit of polish and it’ll be perfect.'],
  quiet: ['Nice bit of stonework, that wall.', 'I had a tune in my head. It’s gone. It’s back.', 'My gran used to walk this way. Probably.', 'I could put a bench there.', 'Who’s got the flask? Oh. I have.'],
  'quiet:sorrel': ['I’ve knocked that dent out. You weren’t using it.', 'You can walk in the middle for once, you know.'],
  'quiet:kit': ['If you want a thing made, you can just ask.', 'That’s my third-best spanner in your pocket.'],
  'quiet:moss': ['How do you stay so calm? Is it the damp?', 'I nearly trod on a snail. I said sorry.'],
  'quiet:purl': ['Your hat’s glowing again. Best light in the house.', 'Hold my paw if you like. It’s only swinging there.'],
  'quiet:nim': ['How do you spell “hammer”? No reason.', 'I made you a shelf. It’s only got room for more.'],
  'foe:drummer': ['Decent drum. Badly brought up.'], 'foe:magpie': ['That’s my rivet! That’s my GOOD rivet!'], 'foe:mole': ['Tunnels. And not one of them shored up.'], 'foe:looking-glass': ['Nice silvering. Shame about the manners.'], 'foe:twins': ['That’s good rope. It’ll need a proper swing.'], 'foe:snail': ['Lovely dome. No door, though. Bad design.'],
  'foe:clinker': ['That’s kiln waste. With ambitions.'], 'foe:porter': ['He’s hollow. You can hear it when you knock.'], 'foe:geyser': ['Whoever fitted that wants a talking-to.'], 'foe:moth': ['Best window glass, that. What a waste.']
},
nim: {
  low: ['Item one: please do not fall over. Seconded.', 'I refuse to write that down.', 'I’ve only got the one pen, and it’s not red.', 'This is not how the page ends.', 'You are nearly in the past tense.'],
  'low:sorrel': ['Sorrel has said “I’m fine”. That’s the fourth time.', 'For the record, the fox needs help.'],
  'low:kit': ['Kit is being quiet. I have noted the time.', 'I’ve a whole shelf about Kit. It isn’t finished.'],
  'low:moss': ['Moss is drooping. I’ve cross-checked.', 'There is no other frog like this one. I’ve looked.'],
  'low:purl': ['Purl, you’re in ink. You can’t be rubbed out.', 'Objection. Leave the rabbit alone.'],
  'low:brass': ['The bear is leaning. He does not usually lean.', 'Somebody hold up the forge.'],
  helped: ['Correction: still with us.', 'You were absent for nine seconds. I’ve forgiven it.', 'I’ve crossed out the last line.', 'Resumed. Good.'],
  'helped:sorrel': ['It’s in the minutes: somebody rescued Sorrel.', 'You taught me that. Page four.'],
  'helped:kit': ['Your last words were “watch this”. Again.', 'I looked you up. You weren’t finished.'],
  'helped:moss': ['Moss: see also, Up.', 'You’ve got an entry to finish. It’s a long one.'],
  'helped:purl': ['Present: everybody. And Purl. Especially.', 'You landed on a comma. It was only a pause.'],
  'helped:brass': ['I have moved a bear. That’s going in capitals.', 'Volume two of you starts here.'],
  crowd: ['That’s a whole paragraph gone.', 'Six at once. I’ll need a wider column.', 'Etcetera, etcetera, etcetera.', 'Struck from the record.', 'I’d only just numbered them.'],
  elite: ['That one gets its own page.', 'Oh dear. It’s in bold.', 'I believe that’s the footnote we were warned of.', 'Any other business? Yes. That.'],
  stagger: ['It’s lost its place.', 'Motion carried. Rather heavily.', 'A full stop, at last.', 'Let the minutes show it fell on its bottom.'],
  reaction: ['Now that, I’ll need to draw.', 'See under “Unwise”.', 'I’ve got a word for that. It’s “Goodness”.', 'Unscheduled. But effective.'],
  'reaction:steam': ['My pages have gone wavy.'], 'reaction:encore': ['They’ve changed sides. I’ll need a second list.'], 'reaction:wildfire': ['Not near the books. NOT near the books.'], 'reaction:freeze': ['Held over until the next meeting.'],
  loot: ['There’s an inscription. There’s a spelling mistake.', 'I’ve read about that. It was thought lost.', 'Entered under “Ours”.', 'Oh, that’s in very good condition.'],
  quiet: ['Nothing happened. I do love writing that.', 'I’m just catching up. You all talk so fast.', 'Is there a word for this sort of quiet?', 'Four thousand and six steps. And seven.', 'Any corrections to this morning?'],
  'quiet:sorrel': ['You’ve looked back eleven times. We’re all here.', 'I’ve left a space on the page for you. A big one.'],
  'quiet:kit': ['Give me back my pencil, please, Kit.', 'I’ve put you down as “resourceful”.'],
  'quiet:moss': ['Is that moss on you, or are you just Moss?', 'I’d like to write down your pond, if you’ll tell it.'],
  'quiet:purl': ['I’ve run out of words for bang. Do you have any?', 'You’re on every page. I went back and checked.'],
  'quiet:brass': ['What was the name of the tune, Brass?', 'I’ve dedicated a volume to you. It’s a heavy one.'],
  'foe:drummer': ['Four beats to the bar, and no manners.'], 'foe:magpie': ['It has taken a comma! I need that comma!'], 'foe:mole': ['A subterranean interruption.'], 'foe:looking-glass': ['It reads backwards. How tiring for it.'], 'foe:twins': ['Joined by a ribbon. It’s red tape. It’s actual red tape.'], 'foe:snail': ['It’s in its own brackets.'],
  'foe:blank': ['I know that you were somebody. I’ll find it.'], 'foe:clerk': ['They file by COLOUR. I feel quite ill.'], 'foe:moth': ['Silverfish are worse. But not by much.'], 'foe:finch': ['An owl and a finch should be able to talk about this.']
} };

// More of the same, so nothing comes round too soon. Merged into Content.barks below.
// quiet@LAND = said while nothing is happening in that kind of country (an area's theme; deep = the Deep Wood).
// quiet#THING = said soon after it: fell (the whole party went down), guardian, surprise (somebody met on the road), secret (a hidden place).
const MORE = {
sorrel: {
  low: ['That one was meant for me. I’ll be having a word.', 'You can fall over at home. There’s a rug.', 'Stay up. I’ve only just got everybody in order.'],
  helped: ['Up. We’ll talk about it over soup.', 'Paw. Other paw. There you are.', 'I kept your place in the fight. It’s near the front.'],
  crowd: ['Somebody tell their mothers they’re on their way.', 'I’ve had worse queues.', 'I’d like it noted that they started it.', 'And breathe.', 'I make that most of them. Twice.', 'They’ll tell that differently at home.', 'Good. My arm was getting bored.'],
  elite: ['That’s going to be a two-sandwich one.', 'It can have me first. I’m chewy.', 'I had hoped for a quiet one.', 'Right. Sleeves up.'],
  stagger: ['Now. While it’s wondering.', 'It’s forgotten which way is up.', 'It’s asking the ground a question.'],
  reaction: ['I felt that in my teeth.', 'Nobody told me it did that.', 'Well, they weren’t expecting it either.', 'Let’s say we practised.', 'My whiskers have gone curly.'],
  'reaction:freeze': ['You could skate on that one.', 'It’s stopped mid-shout.'], 'reaction:steam': ['Hold a paw, somebody. Anybody’s.', 'It’s like the inn on wash day.'], 'reaction:wildfire': ['I’ve gone right off toast.'], 'reaction:bonfire': ['Nobody’s got a potato, I suppose.'],
  'reaction:spread': ['It’s handing itself round.', 'One each, by the look of it.'], 'reaction:grove': ['That hedge wasn’t there a minute ago.', 'I like a hedge that’s on our side.'], 'reaction:conducted': ['And me holding a great big bit of metal.', 'All of them at once. That’s tidy.'], 'reaction:encore': ['They’ve started without us.'],
  loot: ['That’s going home in the good blanket.', 'That’s a good one. Check it for owners.', 'I’d wear that. I’d pretend not to like it.', 'Worth the bruises, that.'],
  quiet: ['My feet have stopped complaining. I don’t trust it.', 'I keep listening for the bit that goes wrong.', 'I’ve packed for the worst. It’s all sandwiches.', 'I’ve counted us. I’ll do it again at the corner.', 'We’re making good time. Don’t anybody say so.', 'I could eat something with a crust.'],
  'quiet:kit': ['Your pockets are ticking, Kit.', 'You can lead. I’ll just be directly behind you.', 'Walk where I can count your paws, Kit.'],
  'quiet:moss': ['You walk like there’s no hurry. It’s catching.', 'What do you put in that tea, Moss? No. Don’t say.', 'I slept last night. I blame your tea.'],
  'quiet:purl': ['You can hold my tail, Purl. If it’s windy. Or isn’t.', 'Good ears, those. What can they hear?', 'If it’s a sneeze, point it that way.'],
  'quiet:brass': ['I can see nothing but bear. It’s very restful.', 'Shall I carry something? Something small?', 'You duck for branches that miss you by a foot.'],
  'quiet:nim': ['Is there a word for “nearly home”, Nim?', 'You’re reading and walking. Tree. Tree, Nim.', 'You needn’t write down that I yawned.'],
  'quiet@canopy': ['Lots of tree. I like to be able to count it.', 'I know this sort of wood. It’s mostly squirrels.', 'Good light, for under leaves.'],
  'quiet@butterbank': ['I can smell toast. Is anybody else getting toast?', 'It’s hard to keep watch when you want a bun.', 'I’ve got flour in the hinges.'],
  'quiet@reedwater': ['I can swim. I’d just like it not to come up.', 'I’m watching the water. It’s watching back.', 'Stay off the edge, everybody. It’s mostly edge.'],
  'quiet@foundry': ['Something in there is ticking. I hope it’s the pipes.', 'Don’t lean on anything. It might be on.', 'I like a wall. I don’t like a wall that hums.'],
  'quiet@orchard': ['It’s warm underfoot. I’m not going to ask why.', 'My tail’s going to smell of smoke for a week.', 'Even the apples look tired.'],
  'quiet@moor': ['You can see everybody up here. I like that.', 'This wind’s got something to say.', 'Coats done up. I’m not asking.'],
  'quiet@underbough': ['Stay where I can hear you.', 'No sky. I keep looking for it anyway.', 'I’ll go first. I’m not fond of it, but I’ll go first.'],
  'quiet@deep': ['Whoever’s hungry, say so now. It’s a long way back.', 'It keeps going down. So do we, I suppose.', 'I left the lamp lit at home. For the way back.'],
  'quiet#fell': ['That’s the last time today. I’ve decided.', 'We all got up. That’s the part I’m keeping.'],
  'quiet#guardian': ['It wasn’t angry, you know. It was tired.', 'I need to sit on something. Not that.'],
  'quiet#surprise': ['I’ve given up being surprised. No, I haven’t.', 'And we were only walking along.'],
  'quiet#secret': ['Somebody hid that well. Not well enough, sorry.', 'Kit’s been quiet since we found that.', 'I walk past things like that all the time, I bet.']
},
kit: {
  low: ['Wobbling is MY thing. Stop it.', 'If you fall over, I get your biscuits. Think about it.', 'You’ve gone see-through! Nearly!'],
  helped: ['Ta-da! Good as stolen.', 'I had to put down a really nice spoon for this.', 'You can’t nap here. I’ve looked. No pillows.'],
  crowd: ['They dropped their buttons AND their dignity!', 'Next!', 'I only blinked!', 'They left in ever such a hurry! No tip, either!', 'Who wants to go again? Not them!', 'I didn’t even have to cheat!', 'And nobody saw which one I tripped.'],
  elite: ['I’ve picked locks smaller than its feet!', 'I bags not being underneath it.', 'It’s looking at me like I owe it something.', 'Can I have its hat, after?'],
  stagger: ['It’s seeing two of me! Lucky thing!', 'That’s what you get for being tall!', 'Quick, tickle it!'],
  reaction: ['Whoosh! Is anybody else’s tail smoking?', 'I didn’t steal that. That just happened!', 'If anybody asks, I was over there.', 'That’s my new favourite noise!', 'Somebody bottle that! I’ve got a bottle!'],
  'reaction:freeze': ['If you flick it, it goes “ting”!', 'Its nose came off! No, that’s an icicle.'], 'reaction:steam': ['If I vanish, I’m at the back, having a biscuit.', 'It’s gone all bathroom!'], 'reaction:spread': ['They’re sharing! That’s nice of them!', 'Pass it on! Pass it ON!', 'Ooh, it’s got its friends in on it.'], 'reaction:grove': ['A hedge! Things fall into hedges. Useful things.', 'Did Moss order that?'], 'reaction:conducted': ['Zip! All in a row!', 'I know pickpockets slower than that!'], 'reaction:wildfire': ['That’s too much candle!', 'Not the tail! Not the TAIL!'], 'reaction:encore': ['I’ll hold their coats.'],
  loot: ['Come to Kit.', 'Is it real? Bite it. No, let ME bite it.', 'I saw that before it even landed.', 'I’m not crying. It’s just very shiny.'],
  quiet: ['I can walk without making any noise. Listen. See?', 'I found a button. It was in a pocket. Not mine.', 'If we went that way, we’d be over there.', 'I know eleven knots. Ten of them undo.', 'I had a secret plan. It’s so secret I’ve lost it.', 'I’m being good. It’s been nearly a minute.'],
  'quiet:sorrel': ['You counted us again. I saw your lips move.', 'Can I hold the shield? Just the edge?', 'Do you ever just skip? You’ve got the legs for it.'],
  'quiet:moss': ['Is there anything in your hat? Can there be?', 'I had a sip of your tea. I saw a colour.', 'You say hello to every single puddle.'],
  'quiet:purl': ['I’ll do the pockets, you do the bangs.', 'Your hat’s on backwards. Are they meant to be?', 'Sneeze on this lock. Gently. For science.'],
  'quiet:brass': ['How much do you think you weigh? In me?', 'You’ve got a pencil behind BOTH ears.', 'I hid something in your bag. It’s nice. Don’t look.'],
  'quiet:nim': ['How do you spell “it wasn’t me”?', 'You blink one eye at a time. Did you know?', 'If I say something clever, write it down. Wait.'],
  'quiet@canopy': ['Squirrels bury things and FORGET. Imagine that.', 'I could go up that tree. I could be up it now.', 'That’s a good hiding tree. Not that I’d say.'],
  'quiet@butterbank': ['I licked a fence. It was worth it.', 'Who leaves a whole village smelling of cake?', 'There’s jam in the air. Actual jam.'],
  'quiet@reedwater': ['There’s always one shoe in a river. Why one?', 'I don’t float. It’s the pockets.', 'Is it stealing if it drifts up to you?'],
  'quiet@foundry': ['I pulled a lever. It’s probably fine.', 'So many little doors. So little time.', 'That pipe winked at me.'],
  'quiet@orchard': ['Baked apples! They’ve done themselves!', 'Hop, hop. Hot, hot.', 'I’ve written my name in the ash. It’s blown away.'],
  'quiet@moor': ['My hat! No, it’s on. It’s fine. MY HAT!', 'The wind’s been through my pockets. Very professional.', 'I shouted hello. It’s still going.'],
  'quiet@underbough': ['I can see in the dark. It’s mostly dark.', 'If I was treasure, I’d live here.', 'Something dripped on me. I’m choosing not to look.'],
  'quiet@deep': ['How deep is it? No, don’t tell me. How deep?', 'I’ve left buttons, to find the way. I’ve eaten one.', 'Bet nobody’s ever nicked anything from down here.'],
  'quiet#fell': ['I let them win. It was getting embarrassing.', 'Let’s agree that didn’t happen.'],
  'quiet#guardian': ['We did THAT! With THESE paws!', 'It could’ve sat on us. It never thought of it.'],
  'quiet#surprise': ['Do you think they do that when we’re not here?', 'Best road ever. I’m moving in.'],
  'quiet#secret': ['I KNEW it. I didn’t. But I knew it.', 'I can smell a hidden thing. It smells of hidden.']
},
moss: {
  low: ['You look like Tuesday’s lettuce. I’ve seen it recover.', 'You’ve gone all autumn. We’ll get you back to spring.', 'The kettle’s on. I’d like you here for it.'],
  helped: ['There. You’ve got a bit of bark on you.', 'You’ll sprout a bruise. A good one.', 'Slowly. Like a snowdrop.'],
  crowd: ['They went off all together, like dandelions.', 'I’d better plant something there.', 'That’s let some light in.', 'Oh. I was just going to say hello.', 'Everybody’s gone for a lie-down.', 'I do hope somebody’s waiting up for them.', 'They’d have looked lovely in a border.'],
  elite: ['That wants pruning.', 'It’s all right. It’s only very big.', 'Somebody woke up on the wrong side of the hedge.', 'I’ll offer it some tea, afterwards.'],
  stagger: ['It’s gone over like a wet tent.', 'Steady. No, not you. You stay wobbly.', 'Somebody fetch it a cushion.'],
  reaction: ['That’ll be the weather.', 'I only said hello to it.', 'Gosh. My tea’s gone fizzy.', 'You don’t get that with carrots.', 'I think I’ll just stand under this leaf.'],
  'reaction:freeze': ['Poor thing. I’ve got a blanket somewhere.', 'It’ll drip by lunchtime.'], 'reaction:steam': ['I’d like one of these for the garden, please.', 'You can’t see it, but I’m smiling.'], 'reaction:grove': ['Hello, you. Hello, you. Hello, you.', 'I never planted those. They planted me first.', 'Mind the little one at the end.'], 'reaction:wildfire': ['Ash is good for roses. I’m trying to be positive.'], 'reaction:conducted': ['I felt that in my wet bits. That’s all my bits.'], 'reaction:spread': ['They’ve all come down with it, poor loves.', 'Mint’s like that. Never turn your back on mint.'], 'reaction:encore': ['Oh, now they’ve fallen out.'],
  loot: ['Something came up that I didn’t plant.', 'I’ll find it somewhere sunny to sit.', 'I’ll carry it in the damp bag. It’ll be cosy.', 'Somebody loved that once. You can tell.'],
  quiet: ['I’ve got a snail in my hat. We’re not rushing it.', 'My left foot’s happy. The right one’s catching up.', 'I could stop here till Thursday.', 'Has everybody had some water? On them, I mean.', 'You can hear things growing, if you don’t talk.', 'I waved at a thistle. It’s been a nice day.'],
  'quiet:sorrel': ['There’s tea, Sorrel. It’s still nearly warm.', 'You’re allowed to look at the view.', 'Your ears are up. That’s a good sign.'],
  'quiet:kit': ['You left a biscuit on my hat. I noticed. Thank you.', 'I planted that button you gave me. You never know.', 'You can put the acorn back as well.'],
  'quiet:purl': ['There’s no such thing as a wrong sneeze.', 'You frightened a thistle. It’ll be proud of you.', 'Your ears are dry. Shall I see to that?'],
  'quiet:brass': ['A robin’s been on your hat since the gate.', 'You step over the ants. I’ve seen you.', 'You’re very good shade, Brass.'],
  'quiet:nim': ['You can press that flower, if it says yes.', 'I’ve forgotten what I was going to say. Lovely.', 'I trod on your page. Call it a signature.'],
  'quiet@canopy': ['That oak’s been telling me about its knees.', 'Fern. Fern. Fern. Other fern.', 'It’s all holding hands under there, you know.'],
  'quiet@butterbank': ['The buttercups have actual butter. I checked.', 'It’s a bit dry for me. It’s mostly crumbs.', 'I’ve never been dusted before. I feel like a bun.'],
  'quiet@reedwater': ['Oh, this is nice. This is all very squelchy.', 'I’ll just be a minute. Or a week.', 'A cousin of mine lives in that reed. Third from left.'],
  'quiet@foundry': ['There’s a daisy in that pipe. Good for it.', 'It’s all elbows, this place.', 'I said good morning to a pipe. It coughed.'],
  'quiet@orchard': ['They’ll come back. Trees are very patient.', 'I’m drying out at the edges.', 'There’s a green shoot. There. Don’t anybody breathe.'],
  'quiet@moor': ['Everything up here grows sideways. Sensible.', 'It’s a lot of sky for one frog.', 'Heather. She never writes.'],
  'quiet@underbough': ['So this is what roots do all day.', 'Nice and damp. Somebody’s thought about this.', 'The mushrooms down here have manners.'],
  'quiet@deep': ['The ferns get older as we go. So polite.', 'I’ve said goodnight to every tree. It’s taking a while.', 'It isn’t dark. It’s just very green.'],
  'quiet#fell': ['That was a good long lie-down. I feel better.', 'The moss caught us. Not me. The other moss.'],
  'quiet#guardian': ['It breathed out. Did you hear it?', 'I’ll come back and see to its garden.'],
  'quiet#surprise': ['I do like it when a road joins in.', 'I’ll be thinking about that for a week.'],
  'quiet#secret': ['It was only waiting to be asked.', 'I’d have left it a note.']
},
purl: {
  low: ['Hold on hold on hold on!', 'You’re doing it wrong! You’re meant to stay UP!', 'I’m looking after you! I’m doing it NOW!'],
  helped: ['I did a rescue! Did I do a rescue?', 'Don’t do that again! Please! Thank you!', 'You’re up! I’m going to need to sit down!'],
  crowd: ['Where did they all GO?', 'I only meant to do one!', 'My ears are ringing. Is that the time?', 'Is it over? Can I open the other eye?', 'Did anybody see where my ears went?', 'I’m so sorry! It was very good, though!', 'Is everybody still the same size?'],
  elite: ['Why do they always send the big one?', 'I’ve had nightmares smaller than that!', 'Hello! We’re just leaving! We’re not, are we?', 'I’ll stand over here. And there. And under this.'],
  stagger: ['It’s sat down! Quick, before it’s embarrassed!', 'Did I do that? Do I say sorry?', 'It’s wobblier than ME!'],
  reaction: ['Nobody panic! I’m doing it for everybody!', 'It’s never been THAT colour before!', 'Who do we write to about that?', 'I only thought about it! I didn’t even DO it!', 'I’d like to say that was magic. It was a hiccup.'],
  'reaction:freeze': ['I’m sorry! You look very nice, frozen!', 'It’s holding ever so still. It’s being so good!'], 'reaction:steam': ['I said hello to somebody! It was ME!', 'I’ve lost my own feet!'], 'reaction:conducted': ['It’s holding hands with everybody!', 'My hat’s standing up on its own!'], 'reaction:spread': ['Oh no! They’re being generous with it!', 'It’s like yawning! Everybody’s got it!', 'I only gave it to ONE of them!'], 'reaction:wildfire': ['Hot! Hot hot hot! Whose is it? Is it mine?'], 'reaction:grove': ['The ground’s gone all leafy! It tickles!', 'Was that a spell? It smelt like a salad.'], 'reaction:encore': ['Are they cross with each other? Good. Sorry.'],
  loot: ['Ooh! Ooh! What does it DO?', 'Finders keepers? Even me?', 'It’s warm. Is it meant to be warm?', 'I’m not touching it. I’m touching it a bit.'],
  quiet: ['Do you ever hear a noise and it’s you?', 'I counted my paws. All fine.', 'If I skip, will something explode? I’ll walk.', 'That shadow’s mine. I waved and it waved.', 'It’s going well. Did I just spoil it?', 'I’m thinking calm thoughts. They’re very loud.'],
  'quiet:sorrel': ['When you’re near, I’m only scared on one side.', 'Do your paws get cold, on the metal?', 'You said “good” to me earlier. I’ve kept it.'],
  'quiet:kit': ['You walk so quietly. I thought I’d lost you!', 'Is it still stealing if they said yes?', 'What’s in your left pocket? Is it alive?'],
  'quiet:moss': ['Your footprints have got little puddles in them.', 'Does it hurt when you stick to things?', 'I like your voice. It’s like a warm bath.'],
  'quiet:brass': ['Can you hear better, with round ones?', 'If I fall asleep walking, will you steer me?', 'You’re humming the one I like!'],
  'quiet:nim': ['Do owls sneeze? What happens?', 'Is my name long enough? I could have another L.', 'You turn your head too far. Do it again!'],
  'quiet@canopy': ['The trees are leaning in. Are they listening?', 'Every twig goes off like a bang. I should know.', 'I like the green bits. It’s all green bits.'],
  'quiet@butterbank': ['Don’t let me sneeze. It’s FLOUR. It goes UP.', 'I’m hungry and I’m scared. I’m mostly hungry.', 'My ears have gone white. I look like my aunt.'],
  'quiet@reedwater': ['If I spark in here, we ALL spark in here.', 'Something went “plop”. What went “plop”?', 'I’ve got one wet foot. The other one’s jealous.'],
  'quiet@foundry': ['It goes clank, and I go “eep”. We’re taking turns.', 'There’s steam! That wasn’t me! It’s nice, not being me!', 'Everything here’s hot or loud. I’m both.'],
  'quiet@orchard': ['It’s already burnt. I can’t make it worse! Can I?', 'I’m walking on tiptoe. I’ve got a lot of toe.', 'It smells like after one of my good ones.'],
  'quiet@moor': ['The wind’s got my ears! They’re like flags!', 'It’s so big. I feel like a dot. A nervous dot.', 'There’s loads of room! I could do a LONG sneeze!'],
  'quiet@underbough': ['My hat’s never been this useful. No pressure, hat.', 'Is the ceiling meant to have legs?', 'If I shut my eyes, it’s the same. That’s not better.'],
  'quiet@deep': ['Are we lost? It’s all right if we’re lost together.', 'It’s very good at being dark, isn’t it?', 'My gran said never go in the deep bit. Hello, Gran.'],
  'quiet#fell': ['We fell over! All of us! And then we DIDN’T!', 'I’ve got floor in my ears. I’m keeping it.'],
  'quiet#guardian': ['It was more scared than us. I could tell. I’m an expert.', 'Did we win? It didn’t feel like shouting.'],
  'quiet#surprise': ['Did that happen? You all saw it, didn’t you?', 'I’m going to tell everybody. Nobody will believe me.'],
  'quiet#secret': ['We found it! It was hiding! I do that!', 'I looked where nobody looks. It’s where I go.']
},
brass: {
  low: ['You’ve worked loose. I’ll find the right spanner.', 'That’s taken a knock. Lean on me.', 'I’ll get my big plaster. It’s a door.'],
  helped: ['Up. That’s it. All the bits still on.', 'You’ve got a squeak. It’ll wear off.', 'I’ve had teapots worse than that.'],
  crowd: ['Well, that’s cleared the workbench.', 'All fell the same way. That’s neat.', 'I’d no idea they stacked.', 'I’ll put that down as sanding.', 'Not one of them was load-bearing.', 'That’s what happens with cheap hinges.', 'Mind your feet. There’s bits.'],
  elite: ['I’d like to see the plans for that.', 'Somebody built that on a full stomach.', 'That won’t go through a door.', 'Good shoulders. Shame about the rest.'],
  stagger: ['That’s found the join.', 'Told you. Top-heavy.', 'That’s its spirit level gone.'],
  reaction: ['I had a kettle go like that once.', 'I’ll need a bigger bucket.', 'You’d never get the parts for that.', 'My eyebrows have gone. I had two.', 'Lovely colour on that. Stand back.'],
  'reaction:freeze': ['Nice clear ice, that. You could glaze a window.', 'That’s set nicely.'], 'reaction:steam': ['You could run a lathe off that.', 'Good for the joints, a bit of steam.'], 'reaction:bonfire': ['Anybody got anything that wants bending?'], 'reaction:wildfire': ['I’ve lost sheds that way.'], 'reaction:conducted': ['That’s gone right through the works.', 'My spanner’s humming.'], 'reaction:spread': ['That’s run along like paint.', 'You want a damp rag for that.'], 'reaction:grove': ['Good strong growth. You could hang a gate on it.', 'That’s what I call a fitted hedge.'], 'reaction:encore': ['They’ve got their wires crossed.'],
  loot: ['Whoever made that, I’d shake their paw.', 'Good weight. Good finish. Good heavens.', 'Somebody measured twice for that.', 'They’ve signed it underneath. They always do.'],
  quiet: ['That gate wants oiling. I’ll be thinking about it all day.', 'If a thing’s worth hitting, hit it square.', 'I’ve got a stone in my boot. It’s quite a nice one.', 'I had a sandwich. I had two. I had yours. Sorry.', 'I’ve named my hammer. No, I’m not telling you.', 'Steady pace. That’s the trick of it.'],
  'quiet:sorrel': ['You do the worrying, I’ll do the bags. Or we’ll swap.', 'I’ve put a new strap on that shield. Try it.', 'That buckle’s on its last legs. Mind it.'],
  'quiet:kit': ['You’ve been in my toolbox. It’s tidier.', 'Go on, then. One ride. To that post.', 'I made you a box with no lock. See how you get on.'],
  'quiet:moss': ['I’ve made you a watering can. It only leaks a bit.', 'You and me could sit on a wall all day, Moss.', 'You’ve got a duck on you. No? It’s gone now.'],
  'quiet:purl': ['I’ve lined your hat. Tin. Just in case.', 'If you’re going to sneeze, face the nail.', 'You take three steps to my one. Shall I slow down?'],
  'quiet:nim': ['I’ve read half that book you gave me. It’s my bed.', 'I’ve sharpened your pencils. All ninety.', 'You can perch, if you like. I don’t mind.'],
  'quiet@canopy': ['That’s good oak. Best left where it is.', 'You could build a whole street out of this. Don’t.', 'Woodpecker. He’s using the wrong bit.'],
  'quiet@butterbank': ['That’s a fine wall. It’s shortbread. It’s still fine.', 'I’ve stopped sniffing. It makes me slow down.', 'Good ovens round here. You can feel it in the ground.'],
  'quiet@reedwater': ['That jetty’s held up with string and hope.', 'I don’t rust. I just worry.', 'You can’t hammer water. I’ve had a go.'],
  'quiet@foundry': ['Now this is proper pipework.', 'Hear that? Third pump along. Bearing’s gone.', 'I could live here. I’d want a cushion.'],
  'quiet@orchard': ['Dry timber, hot ground. I’ll keep my voice down.', 'That heat’s been left on. Terrible waste.', 'It’ll want new posts all along here.'],
  'quiet@moor': ['I’d put a door on this moor. Keep the wind in.', 'That stone’s been stood up on purpose. Good job, too.', 'It’s blown my pencils out. Both ears.'],
  'quiet@underbough': ['Good ceiling, this. All roots. No nails.', 'I’m a bit wide for underground.', 'I keep bumping my hat. It’s all right, it’s tin.'],
  'quiet@deep': ['I’d have put a handrail on this wood.', 'Somebody ought to have marked the bottom.', 'I’ve brought a bit of string. It’s run out.'],
  'quiet#fell': ['Right. Tighten everything up. Start with the knees.', 'We came apart a bit there. Back together now.'],
  'quiet#guardian': ['Take the strain off a thing, and it stops fighting.', 'That’s a weight off it. You could see it go.'],
  'quiet#surprise': ['Well, that’s not on any drawing.', 'I had a sandwich out, too. Dropped it.'],
  'quiet#secret': ['Lovely bit of hiding. You can’t see the join.', 'You’d need to know where to push. Or be big.']
},
nim: {
  low: ['I have a pencil. I am prepared to rub this out.', 'You’re fading at the edges. Stay on the page.', 'Strike that. You’re fine. Be fine.'],
  helped: ['Reinstated, with thanks.', 'You’ve been returned to the shelf. Upright.', 'Apologies for absence: accepted.'],
  crowd: ['Items two to whatever: closed.', 'Motion to sit down. Carried.', 'See above. And below. And over there.', 'I’ve put “several”.', 'Exeunt. Most of them sideways.', 'They were all under the same letter.', 'Meeting adjourned. Quite suddenly.'],
  elite: ['It has a subtitle.', 'I’d put that on the bottom shelf. It’s heavy.', 'Late, large and not on the agenda.', 'It’s too tall for the column. I’ll fold it.'],
  stagger: ['It’s come unbound.', 'It paused for thought. It isn’t used to it.', 'Noted: wobble.'],
  reaction: ['I’ll file that under “Loud”.', 'My ink’s changed colour.', 'There’s a chapter on that. It’s mostly singed.', 'Could everybody do that again, slower?', 'I’ve run out of exclamation marks.'],
  'reaction:steam': ['I can’t see my own notes. I’ll guess.', 'Visibility: poor. Morale: damp.'], 'reaction:encore': ['Item two: they’re doing it to each other.'], 'reaction:wildfire': ['I’m moving “Fire” to the top of the list.'], 'reaction:freeze': ['Preserved for reference.', 'Do not remove from the shelf.'], 'reaction:spread': ['Ditto. Ditto. Ditto.', 'Copies have been sent to all members.'], 'reaction:grove': ['New leaves. Blank ones. How exciting.', 'It’s put out an appendix.'], 'reaction:conducted': ['It went right down the list.', 'Circulated to everybody, at speed.'],
  loot: ['First edition. I’m not breathing on it.', 'Provenance: a hedge.', 'I’d label that, but I don’t dare.', 'Please may I hold it by the edges?'],
  quiet: ['I’ve sharpened a pencil. It’s the high point of the hour.', 'I was up all night. I’m an owl. I enjoyed it.', 'Weather: some. I’ll be more exact later.', 'I’ve left a gap here, in case something happens.', 'If anybody says anything witty, please say it slowly.', 'There’s a leaf on my page. I’ve given it a number.'],
  'quiet:sorrel': ['You said “nearly there” an hour ago. Shall I amend it?', 'You’ve not finished a sandwich since page nine.', 'You are listed as “in charge”. Is that still right?'],
  'quiet:kit': ['I’ve a page of things that went missing near you.', 'My spectacles, please. Thank you. And the other pair.', 'You left a drawing in the margin. I’ve kept it in.'],
  'quiet:moss': ['You told that plant a secret. It isn’t telling me.', 'I’ve written “Moss: calm” so often, I made a stamp.', 'Is that a snail on my index? It may stay.'],
  'quiet:purl': ['I keep your sneezes in alphabetical order.', 'You’ve been brave six times today. I have the times.', 'If in doubt, Purl, I’ve put you down as “splendid”.'],
  'quiet:brass': ['You’re my favourite place to read. Don’t move.', 'I’ve looked up “gentle”. There’s a picture of a bear.', 'You blew on my page to dry it. That was kind.'],
  'quiet@canopy': ['I know that tree. We were saplings together.', 'I had an aunt in a tree like that. She was very well read.', 'So many leaves. Not one of them numbered.'],
  'quiet@butterbank': ['There are crumbs in volume three.', 'This page has gone see-through. It’s the butter.', 'I’ve ruled a column for buns. It’s nearly full.'],
  'quiet@reedwater': ['Paper and water. I’m trying not to think about it.', 'A queue is only a list, standing up.', 'I’ve wrapped the minutes in a lily leaf.'],
  'quiet@foundry': ['Every valve here has a label. I could cry.', 'It ticks. I find I’m blinking in time.', 'It’s warm, dry and loud. Two out of three.'],
  'quiet@orchard': ['Ash on everything. It’s like reading fog.', 'I’m holding my pages very close.', 'I’ll put the blossom in now, and be right later.'],
  'quiet@moor': ['I’ve lost page six. It’s over there. Now it’s there.', 'I could fly in this. Mostly backwards.', 'It’s all sky and no margin.'],
  'quiet@underbough': ['Roots. So this is where trees keep their footnotes.', 'It’s so quiet, I can hear myself punctuate.', 'I like the dark. It has fewer spelling mistakes.'],
  'quiet@deep': ['I’ve run out of map. I’ve started a new sheet.', 'I’ve named this bit “Further On”.', 'Pages one to nine say “trees”. Ten is looking likely.'],
  'quiet#fell': ['I’ve left that part out. There’s a small smudge.', 'The minutes resume here. Slightly muddy.'],
  'quiet#guardian': ['I’ve put “at rest”. It looks right.', 'That one closes a chapter. I’ll use the good ink.'],
  'quiet#surprise': ['I’ve checked. That isn’t in anything.', 'I’ll need a new heading for that. “Things, Other”.'],
  'quiet#secret': ['An unlisted place! I’ve gone quite pink.', 'It isn’t on the map. It’s on mine now.']
} };

// Guardians are met again in the Deep Wood and on second visits. The first time, their fight has its own words; after that these take turns with them. Each says as much as the line it stands in for.
Content.again = {
  'Those thorn knots. They’re tied to his antlers.': ['He’s in a tangle again. It’s the knots.', 'Thorns on his antlers. We’ll have to get those off.'],
  'He charges at anything. Let’s stand in front of one!': ['Stand by a knot and wave. He’ll come to you.', 'Knot behind us, stag in front. You know how it goes.'],
  'One gone. He lifted his head a bit.': ['That’s one off. He’s looking better already.', 'One down. He felt that go.'],
  'Snap! Over here, big lad!': ['Twang! This way, handsome!', 'Snap! That’s another one!'],
  'Nearly loose. Nearly!': ['One more! I think he knows it, too!', 'It’s nearly off! Don’t stop!'],
  'The last thorn lets go. He looks very surprised to have a neck.': ['The last thorn goes. He shakes his head, just because he can.', 'That’s the lot. He tries his neck both ways, and likes it.'],
  'The brambles are listening to him.': ['The brambles are joining in!', 'Mind the ground. The brambles do as he says.'],
  'He’s tired. He’s so tired. Keep moving.': ['He’s nearly asleep on his feet. Keep moving.', 'Not long now, old lad. Everybody keep moving.'],
  'It’s eating the spare flour! It’ll never stop growing!': ['It’s found more flour! It’ll only get bigger!', 'Don’t let it have the flour! It’s had three breakfasts!'],
  'Then burst the sacks before it gets there.': ['Sacks first. Then it.', 'Get to the sacks before it does!'],
  'That was the good strong white!': ['That one was for Sunday!', 'Oh, not the wholemeal!'],
  'Lunch is cancelled.': ['That’s tea cancelled as well.', 'I’ve got flour in my everything.'],
  'It’s looking at the last one. Quick!': ['One sack left, and it’s seen it!', 'Last sack! Before it sits down to it!'],
  'No more flour. It’s going a bit flat, bless it.': ['That’s all of it gone. Look at it sag, poor love.', 'All out! It’s gone soft in the middle.'],
  'It’s got the floor up! That’s my good floor!': ['Mind the floor! It’s pulling it up again!', 'It’s lifting the floor! Who’s going to sweep that?'],
  'It’s chained down, look. Every ring pulls it tighter.': ['Chained down again. No wonder it sounds cross.', 'It can’t swing with those chains on. Nobody could.'],
  'Break the chains. Mind your toes.': ['Chains first. Toes in.', 'Let’s have those chains off. Gently. Well, hard.'],
  'That’s one. Hear that? It’s in tune.': ['One chain off. That’s a better note already.', 'There goes one. Hear it breathe?'],
  'Clonk. Lovely.': ['Clang! Ooh, that went right through me.', 'Clonk! Can I keep the chain?'],
  'It’s swinging easier. One side to go.': ['It’s nearly swinging. Just the one side.', 'One chain to go. It’s humming.'],
  'That’s the last. Go on, love. Have a proper swing.': ['All off. There you go, love. Big swing.', 'That’s it, free. Ring it like you mean it.'],
  'Its clapper’s loose. It’s going to ring all round.': ['Here comes the big one. It’ll ring all round.', 'Clapper’s going. Mind yourselves, every side.'],
  'One more. Then it can rest.': ['Once more, and it can have a sit down.', 'It’s nearly rung itself out.'],
  'Its valves are stuck open. It can’t stop if it wants to.': ['Stuck open again. It couldn’t stop if you asked it.', 'Those valves have jammed. It’s running away with itself.'],
  'They want a drink. I can do that.': ['Those valves are thirsty again. I’ve got plenty.', 'Water on the valves. That’s us, that is.'],
  'Tssss. There. That’s better.': ['Psssh. That one was parched.', 'Tssss. Oh, it liked that.'],
  'One valve closed. So minuted.': ['Another valve shut. I’ve ticked it.', 'Valve: closed. Pencil: damp.'],
  'It’s slowing. Keep them wet.': ['It’s coming down. Don’t let them dry out.', 'Slower. Good. Keep the water on.'],
  'All shut. Listen. It’s sighing.': ['All shut. That’s the sound of a thing knocking off.', 'That’s the last valve. Hear it settle.'],
  'It has noticed us. Item one: run.': ['It has seen us. Motion to run. Carried.', 'It is coming this way. I suggest we don’t stay.'],
  'It’s only cold. It’s been cold this whole time.': ['It’s gone cold inside. Nearly there, old thing.', 'It’s shivering. All that fire, and it’s cold.'],
  'Even down here. Same prices, less light.': ['Mr Oddment again. He says he was here first.', 'Mr Oddment has put down a mat. It says “Mind the dark”.', 'Mr Oddment says it’s very quiet. He says it twice.']
};
// Ordinary talk at home, for when there's no news. [when, who, what, who, what] as in village-data.js, which adds these after its own: only ever add to the end.
Content.moreChats = [
  ['', 'kit', 'I’ve found a better hiding place.', 'sorrel', 'I can see your tail.'], ['', 'sorrel', 'Who moved my boots?', 'kit', 'They moved themselves. I helped.'],
  ['', 'kit', 'I let you win at cards.', 'sorrel', 'You were holding mine.'], ['', 'sorrel', 'What’s for supper?', 'kit', 'What have you got up your sleeve? I’ve looked up mine.'],
  ['', 'kit', 'I can see the whole green from that roof.', 'sorrel', 'So that’s what fell past my window.'], ['', 'sorrel', 'I’m going to sit down.', 'kit', 'Shall I tell people? It’s sort of news.'],
  ['', 'baker', 'New loaf. Tell me honestly.', 'brass', 'It’d hold a door open.'], ['', 'baker', 'Mind the step. I’ve iced it.', 'sorrel', 'On purpose?'], ['', 'baker', 'Who wants the burnt one?', 'purl', 'That’s my favourite kind.'],
  ['', 'miller', 'I dreamt that the wheel stopped.', 'baker', 'Did it say why?'], ['', 'worker', 'Lovely queue this morning.', 'miller', 'What was it for?'], ['', 'worker', 'Nobody pushed.', 'kit', 'I’d have pushed. A bit.'],
  ['', 'moss', 'I’ve named the new puddle.', 'kit', 'That’s the old one. It’s just been out.'], ['', 'moss', 'It’s going to rain.', 'purl', 'Is that me? Is that because of me?'], ['', 'moss', 'I gave the radishes a talk.', 'brass', 'Did they take it well?'],
  ['', 'moss', 'There’s tea in the pot.', 'nim', 'There’s a newt in the pot.'], ['', 'purl', 'I only dropped one plate.', 'kit', 'It was a big one, though. Well done.'], ['', 'purl', 'Did you hear a bang?', 'sorrel', 'Which one?'],
  ['', 'purl', 'I did a small spell. On purpose!', 'nim', 'I’ve put a star next to it.'], ['', 'brass', 'Shelf’s up.', 'nim', 'I’ve filled it.'], ['', 'brass', 'Don’t lean on that.', 'sorrel', 'You might have said sooner.'],
  ['', 'brass', 'I’ve mended the wobbly step.', 'moss', 'Oh. I’ll miss it.'], ['', 'brass', 'Who’s had my pencil?', 'kit', 'Which ear have you tried?'], ['', 'nim', 'Somebody has drawn on page nine.', 'purl', 'It’s quite a good rabbit, though.'],
  ['', 'nim', 'I’ve counted the spoons.', 'kit', 'Count them again tomorrow.'], ['', 'nim', 'A very ordinary morning.', 'sorrel', 'Shh. It’ll hear you.'], ['', 'nim', 'I’ve read the teapot.', 'moss', 'Is it a sad one?']
];
// More for each neighbour to say when they're tapped.
Content.moreTaps = {
  sorrel: ['I’ve counted everybody. I’ll do it again after tea.', 'This bench has the best view of the gate. That’s all.'],
  kit: ['Your pockets are fine. I looked.', 'I’m not up to anything. That’s the worrying part.'],
  moss: ['I’m watching the grass. It’s a good one today.', 'Shh. The beans are having a meeting.'],
  purl: ['I’ve not broken anything since lunch. It’s nearly lunch.', 'Can you smell burning? No? Good. Good.'],
  brass: ['I’ve mended the gate. And the hole the gate was in.', 'Sit down, if you like. Not there. Or there.'],
  nim: ['You’re on my list. It’s a nice list.', 'Quietly, please. The books are settling.'],
  owl: ['I’m up early. It’s still dark, isn’t it? No?'], baker: ['There’s one left. It’s got your name on, in currants.'], miller: ['I oiled the wheel. Now I can’t hear it. I worry.'], worker: ['I still queue, now and then. Just to keep my hand in.']
};

// quiet#dodge:HERO = that hero's own way of getting out of the way. quiet#handy:THING = something you struck in a fight and it went off.
const NEWS = {
  sorrel: { 'quiet#dodge:nim': ['Neat turn, Nim. You hid the wobble well.'], 'quiet#dodge:brass': ['Brass doesn’t get out of the way. The way gets out of his.'], 'quiet#handy:awning': ['Shop’s shut, then.'] },
  kit: { 'quiet#dodge:purl': ['Purl just went past me lying down. In the air.'], 'quiet#dodge:nim': ['I’ve seen the back of Nim now. It’s very tidy.'], 'quiet#handy:seesaw': ['I’d like a go on that. Not that end.'], 'quiet#handy:bell': ['Ring a bell and everybody comes. I know I do.'] },
  moss: { 'quiet#dodge:purl': ['Purl did that puddle in one. Both banks.'], 'quiet#handy:buckets': ['That wheel’s wanted to throw a bucket for years.'], 'quiet#handy:awning': ['It’s only tired. It’s been standing up all this time.'] },
  purl: { 'quiet#dodge:brass': ['I thought that was a landslide. It was only Brass.'] },
  brass: { 'quiet#dodge:purl': ['Lovely long jump, Purl. No wobble on it at all.'], 'quiet#handy:buckets': ['Mill buckets. Good for water. Better for this.'], 'quiet#handy:bell': ['A bell on wheels. Now that’s a good idea.'] },
  nim: { 'quiet#dodge:brass': ['Brass has dodged. I’ve put it under “Weather”.'], 'quiet#handy:seesaw': ['The rule is one at a time. I’ll let it pass.'] }
};
for (const who in NEWS) for (const k in NEWS[who]) MORE[who][k] = NEWS[who][k];
for (const who in MORE) for (const k in MORE[who]) (Content.barks[who][k] = Content.barks[who][k] || []).push(...MORE[who][k]);

// ---- choosing ----
// save.said is what the friends have said lately: three letters for each line, newest last. An older save has none, and anything odd in there counts as none.
const KEEP = 170, NEAR = 70, code = t => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 46656; return h.toString(36).padStart(3, '0'); };
const said = save => { const s = save && save.said; return typeof s === 'string' && s.length % 3 === 0 ? s.slice(-KEEP * 3).match(/.../g) || [] : []; };
const put = (save, text) => { if (save) save.said = [...said(save), code(text)].slice(-KEEP).join(''); return text; };
const NAMES = { sorrel: 'Sorrel', kit: 'Kit', moss: 'Moss', purl: 'Purl', brass: 'Brass', nim: 'Nim' }, away = (text, here) => Object.keys(NAMES).some(h => !here.includes(h) && new RegExp('\\b' + NAMES[h] + '\\b').test(text));
// What happened last, for a line about it in the next quiet minute and a half. Each is spoken of once.
let just = null; const LATELY = 90, THING = { back: 'fell', secret: 'secret', roadend: 'surprise' };
function note(e, W) { const id = e.k === 'kill' ? e.u && e.u.guardian && 'guardian' : THING[e.k]; if (id) just = { id, W, t: W.t }; else fresh(e, W); }
// The new dodges and the things you can strike: each is mentioned once in an outing, and never in place of something bigger.
function fresh(e, W) { const G = root.ArtGear, k = e.k === 'handy' && e.mine ? 'handy:' + e.look : e.k === 'dodge' && G && G.newDodges && e.u && e.u.id === W.lead ? 'dodge:' + e.u.id : ''; if (!k || lately(W)) return; const m = W.mentioned = W.mentioned || {}; if (m[k]) return; m[k] = true; just = { id: k, W, t: W.t }; }
const lately = W => just && just.W === W && W.t - just.t < LATELY ? just.id : '';
// Everything this friend could say now, best first: about what has just happened, about somebody or something, about where they are, then anything.
function sets(who, e, at) { const B = Content.barks[who] || {}, q = e.id === 'quiet', l = []; if (q && at.just) l.push(B['quiet#' + at.just]); l.push(B[e.id + ':' + e.about]); if (q) l.push(at.deep ? [...(B['quiet@deep'] || []), ...(B['quiet@' + at.land] || [])] : B['quiet@' + at.land]); if (e.id !== 'foe') l.push(B[e.id]); return l.filter(x => x && x.length); }
// Picks a line, or says nothing: the same words never come back until many others have been said. Somebody in trouble always gets an answer.
// e: { id, about, who }. at: { land, deep, just, here: everybody out, others: friends who could speak instead }. Returns { who, text } or null.
function pick(save, e, at = {}, rng = Math.random) {
  const old = said(save), here = at.here || [e.who], urgent = e.id === 'low' || e.id === 'helped', since = t => { const i = old.lastIndexOf(code(t)); return i < 0 ? 1e9 : old.length - i; };
  const friends = [e.who, ...(at.others || []).filter(h => h !== e.who)]; let last = null;
  if (e.id === 'quiet' && /:/.test(at.just)) { const has = h => ((Content.barks[h] || {})['quiet#' + at.just] || []).some(t => since(t) > NEAR && !away(t, here)); friends.sort((a, b) => has(b) - has(a)); }
  for (const who of friends) {
    let l = sets(who, e, at).map(s => s.filter(t => !away(t, here))).filter(s => s.length); if (!l.length) continue;
    if (!last && urgent) last = { who, text: l.flat().sort((a, b) => since(b) - since(a))[0] };
    l = l.map(s => { const f = s.filter(t => since(t) > NEAR), m = Math.max(...f.map(since)); return f.filter(t => since(t) === m); }).filter(s => s.length); if (!l.length) continue;
    // something new to say about this very thing usually wins; now and then it's only talk
    let s = l[0]; if (l.length > 1 && !(e.id === 'quiet' && at.just && s === l[0] && Content.barks[who]['quiet#' + at.just])) s = rng() < .5 ? l[0] : l[1 + Math.floor(rng() * (l.length - 1))];
    const text = s[Math.floor(rng() * s.length)]; put(save, text); if (((Content.barks[who] || {})['quiet#' + at.just] || []).includes(text)) just = null; return { who, text };
  }
  if (last) put(save, last.text); return last;
}
// A line everybody has heard before takes turns with others that say the same thing.
function again(save, text) { const l = Content.again[text]; if (!l) return text; const old = said(save), all = [text, ...l], since = t => { const i = old.lastIndexOf(code(t)); return i < 0 ? 1e9 : old.length - i; }; return put(save, all.reduce((a, b) => since(b) > since(a) ? b : a)); }
// Everything about this moment that a line can depend on.
const scene = (W, e) => { const out = W.units.filter(u => Content.barks[u.id]), id = u => u.id; return { land: W.area.peace ? '' : W.area.theme, deep: W.area.deep, just: lately(W), here: out.map(id), others: out.filter(u => !u.down && u.id !== W.lead && u.id !== e.about).map(id) }; };
root.Barks = { lately, pick, again, note, scene, said, code, KEEP, NEAR, MORE };
if (typeof module !== 'undefined') module.exports = root.Barks;
})(typeof window !== 'undefined' ? window : globalThis);
