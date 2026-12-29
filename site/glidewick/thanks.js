// What the customer at the door says after an ordinary delivery. Words and one choice only: nothing is saved, paid or timed here.
// For each road: a usual line, one for a ride with no slips, one for a single light left, and one for turning up very late.
(function (root) {
const LINES = {
  light: ['I was not scared. I was practising looking out of the window.', 'You did not even wobble. I wobble on the stairs.', 'One is plenty. It is only me in here.', 'I stayed awake the whole time. Nearly the whole time.'],
  dew: ['Put it by the pot, would you? Everything tastes better lit.', 'Not a drop spilled. I would trust you with the good cups.', 'One light, one kettle. That is all an evening needs.', 'No hurry. Tea only gets stronger.'],
  fork: ['I told them you would come. I did not tell them I was guessing.', 'Not one slip! I shall have to find somebody else to be funny.', 'One light. Nobody can drop one light. Watch me.', 'A late entrance! The oldest trick there is.'],
  moth: ['Softly. One of them has just this minute shut their eyes.', 'No bumps, no scrapes. I wish everyone visited like that.', 'One will do. They sleep better in the half dark.', 'Late, but quiet. In here that counts as early.'],
  bough: ['I would ring for you, but there is somebody asleep under us.', 'You came up like a leaf going the wrong way.', 'One light, and look how far up it shows.', 'I rang for supper an hour ago. I saved you the crusty end.'],
  fall: ['Everyone is out. I counted them, and then I counted you.', 'Through all that, and not a scratch? Sit down anyway.', 'One light came out of there. That is how it starts again.', 'You took the long way out. Out is what matters.'],
  line: ['It was dark here this morning. I kept the timetable up anyway.', 'Every catch clean. You could do my job. Please do not.', 'One lamp lit. That is enough to call it a station.', 'The board says delayed. I was never so glad to change it.'],
  wind: ['In by the window, I see. The wind does that to people.', 'Not a hair out of place. Are you sure you came by Crosswind?', 'One light. I prescribe a second visit.', 'The wind got here first. It had nothing with it.'],
  glass: ['I watched all of it. I only covered my eyes twice.', 'The bridge fell to bits and you did not. Again, please.', 'One left. You lost the others beautifully.', 'Never hurry an entrance. I noticed you did not.'],
  star: ['I saw you an hour ago. You were very small and rather bright.', 'A perfect line. I have written it down as a comet.', 'One light. People have steered home by less.', 'I had begun to log you as a slow star.'],
  serpent: ['She opened one eye for you. She never does that for me.', 'No bruises to look at. I came out for nothing. Delighted.', 'One light. She must have liked the look of the others.', 'She enjoys company. I expect she kept you talking.'],
  tower: ['Somebody has lit the lamp. Somebody ought to bow.', 'Not one slip. I had a gasp ready, and no use for it.', 'One light at the top of a tower. That is how they work.', 'We all stayed at the windows. Nobody said they were worried.'],
  belt: ['You came down the belt? Cargo usually complains more.', 'No dents. Stamp that one and send it through.', 'One lamp between six helmets. We have managed on less.', 'Late? Good. I was tired of being the only one.'],
  boom: ['You came by cannon. I did wonder about the whistling.', 'Out of a cannon, and not a button missing.', 'One light. The cannons do keep a few for themselves.', 'I heard the bang some time ago. I did begin to wonder.'],
  plate: ['Mind the last step. It is not always there.', 'Kept the beat all the way up. The clock cannot do that.', 'One light. Put it where the clock can see what it is doing.', 'Late, by that clock. Early, by the other one.'],
  lode: ['You were on the ceiling! I was on the ceiling! Did you see me?', 'You did not bump your head once. I have bumped mine nine times.', 'One light is good. It is the one that stuck.', 'I counted to a thousand. Then I did it again upside down.'],
  storm: ['Stand on the mat, please. You are still crackling.', 'Not even singed. I shall keep the balm for somebody careless.', 'One light, through that? Quick, before it changes its mind.', 'I had the blankets out. You may as well have one.'],
  thrum: ['Hear that? I have been lying awake for years without it.', 'Right through his works, and nothing knocked. I never managed it.', 'One light started him. He never did need much.', 'He is an old clock. He knows what it is to run slow.'],
  shore: ['I heard you before I saw you. I had forgotten that could happen.', 'You never stumbled. The stones must have wanted you through.', 'One is how many I had left. Now there are two.', 'I have waited nine years. You were no trouble at all.'],
  chime: ['Did you hear the flat one? That one is my favourite.', 'Not a foot wrong. The bridge will be unbearable now.', 'One light, one bell. It carries further than you would think.', 'A slow song is still a song.'],
  drift: ['Shoes off, please. We do not walk in here, we hover.', 'Class, that is how it is done. Nobody is to try it before lunch.', 'One came back. That will be the one who listens.', 'I have marked you late. I have also marked you present.'],
  pale: ['Shh. The trees have only just started humming.', 'You did not snap a single twig. They noticed.', 'One light, and the whole row has turned to look.', 'Nobody minded the wait. Nobody was asleep.'],
  deep: ['It did not follow you in. It stopped at the gate to listen.', 'I did not hear you coming. Nor did it, I think.', 'One light got through. Down here, that is a sunrise.', 'I left the door open for you. I never do that.'],
  hollow: ['He is up. Go round the front, he wants to look at you.', 'So gently done. He woke as if it were any morning.', 'It was only ever going to take one.', 'He has been asleep nine years. He says you were quite quick.']
};
// With no light left at all, it is the person they are pleased to see.
const NONE = {
  'Marnie': 'It is all right. We can sit in the dark together. I know how.', 'Old Fennick': 'No light? No matter. I know where the kettle is.', 'Ollo': 'No lights! Then nobody saw me drop anything.', 'Nurse Sorrel': 'Never mind the lights. Let me look at you.', 'The Bell Keeper': 'No light to see by. That is what bells are for.',
  'Tamsin': 'Nothing left? You are. Come in off the platform.', 'Doctor Quill': 'Lights, none. Pulse, excellent.', 'Ysolde': 'Every one of them gone, and you still made an entrance.', 'The Night Clerk': 'No lights. Good. The darker it is, the more I can see.',
  'Gaffer Tull': 'One delivery of nothing, signed for. Come and get warm.', 'Ottoline': 'They will turn up. Things do, in this town.', 'Pepper': 'You ran out? I run out of everything. It is fine.',
  'Perrin': 'I have sat in the dark a long while. It is better with two.', 'Bettan': 'Come in. You can still ring them in the dark.', 'Miss Amberley': 'They have gone on home without you. They know the way.'
};
const LATE = 1.25; // times the Express time
// r: first, clean, wasClean, lights, time, swift. The customer speaks on a first delivery, and again the first time a road is ridden clean. Otherwise they have said it.
function pick(id, who, r) {
  const q = LINES[id]; if (!q || !r.first && !(r.clean && !r.wasClean)) return '';
  return r.lights < 1 ? NONE[who] || '' : r.lights === 1 ? q[2] : r.clean ? q[1] : r.time > r.swift * LATE ? q[3] : q[0];
}
root.Thanks = { LINES, NONE, LATE, pick };
})(typeof window === 'undefined' ? globalThis : window);
