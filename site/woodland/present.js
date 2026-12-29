// Who says what when three friends are out and the others are at home. Most lines suit anybody, so somebody who came says them.
// The ones that only suit their owner are listed here by their words, with what to do when the owner stayed at home.
(function (root) {
'use strict';
const C = root.Content, NAMES = { sorrel: 'Sorrel', kit: 'Kit', moss: 'Moss', purl: 'Purl', brass: 'Brass', nim: 'Nim' };
// say: somebody else's way of putting it. tell: nobody says it, it is told. drop: left out. together: said only when all of these are here.
// come: too important to lose, so they catch you up first. to: friends the line is spoken to or about. on: only while this flag is up. until: not once this one is. if: only while all of this is so.
const ONLY = {
  'Mites only go forwards. I’d stand beside them.': { drop: true },
  'They want a drink. I can do that.': { say: 'They want a drink. Who’s got water?' },
  'One valve closed. So minuted.': { say: 'That’s one shut. Mind the steam.' },
  'It has noticed us. Item one: run.': { say: 'It’s noticed us. Everybody run!' },
  'Something big just unlocked. I didn’t even touch it.': { say: 'Something big just unlocked.' },
  'Hartsease. I’m sorry.': { come: true },
  'That’s the last warm fire there is, and it’s in your shield.': { to: ['sorrel'], say: 'That’s the last warm fire there is, and we’re carrying it.' },
  'Then let’s get it home, Kit. We’ll light the lamps as we go.': { to: ['kit'], say: 'Then let’s get it home. We’ll light the lamps as we go.' },
  'Big hoofprints. Something heavy walks up and down here.': { until: 'quest-seed-path' },
  'I was unpacking, and some of it isn’t mine. We’ll put it back and walk off.': { on: 'on-putting-back' },
  'Whistle, if anybody looks.': { on: 'on-putting-back' },
  'And a baker, Purl.': { to: ['purl'], say: 'And a baker.' },
  'That’s oil. I’m going to try very hard not to sneeze.': { say: 'That’s oil. Nobody light anything.' },
  'The sluice would turn the river. Straight over the miller’s pumpkins.': { if: { mill: null } },
  'Or we ring the bell, get everybody out, and let it come.': { if: { mill: null } },
  'That’s Susan. Three years running, best pumpkin.': { if: { mill: [undefined, null, 'evacuate'] } },
  'It’s a puddle, Moss.': { to: ['moss'], say: 'It’s a puddle.' },
  'There’s a daisy carved here. Sorrel, isn’t that on your shield?': { to: ['sorrel'], say: 'There’s a daisy carved here. It’s the one on Sorrel’s shield.' },
  'Lots of things have flowers on.': { drop: true },
  'Locked. Kit, that lock’s on the wrong side.': { to: ['kit'], say: 'Locked. That lock’s on the wrong side.' },
  'I was checking it as well. From the inside.': { drop: true },
  'This bit of marsh is called Doreen. I’ve just decided.': { tell: 'There’s a sign in the marsh. It says “Doreen”, in Moss’s writing.' },
  'All that water, and me full of sparks. Everybody stand somewhere dry.': { say: 'All that water. Everybody stand somewhere dry.' },
  'First day out, Harriet. That’s the sky. You know the sky.': { on: 'on-harriets-day-out' },
  'Nearly there. She’s gone all ripply. That’s nerves.': { on: 'on-harriets-day-out' },
  'That’s my school. They’re evacuating a picnic.': { say: 'That’s our school. They’re evacuating a picnic.' },
  'Gran worked here. I want to see what she built. I’ve brought the big toolbox.': { on: 'on-familiar-ears' },
  'That’s me.': { say: 'That’s Brass.' },
  'It’s a hundred years old. It’s got your ears, though.': { to: ['brass'], say: 'It’s a hundred years old. It’s got Brass’s ears, though.' },
  'It’s still got your ears.': { to: ['brass'], say: 'It’s still got Brass’s ears.' },
  'Every spanner in its place. There’s a gap my size.': { say: 'Every spanner in its place. There’s a gap about Brass’s size.' },
  'It’s so quiet in here I can hear my own hat.': { say: 'It’s so quiet in here I can hear my own ears.' },
  'She never said. She just used to hum at work.': { say: 'Brass never said. I don’t think Brass knew.' },
  'Three people have BOOKED a sneeze. What if it goes well? They’ll want more.': { on: 'on-by-appointment' },
  'I did the doors last night. All in, all locked. I even checked yours.': { together: ['kit', 'sorrel'] },
  'I heard you. I slept.': { together: ['kit', 'sorrel'] },
  'Eleven miles, two flasks, no burglars.': { together: ['moss', 'sorrel'] },
  'Best round I’ve had.': { together: ['moss', 'sorrel'] },
  'Good kiln, this. My gran’s mark is on the bricks.': { say: 'Good kiln, this. Brass’s gran’s mark is on the bricks.' },
  'Every colour of glass. Hers is the green. She liked it wonky.': { say: 'Every colour of glass. The green’s the wonky one. I like the green.' },
  'Letter from Nettlecombe. My pond’s had a duck.': { say: 'Letter from Nettlecombe, for Moss. The pond’s had a duck.' },
  'Left the jar on the bar. It likes the singing.': { say: 'Moss left the jar on the bar. It likes the singing.' },
  'I’ve created something.': { say: 'Brass has created something.' },
  'I’ve had to start a new page for this.': { say: 'Nim will have to start a new page for this.' },
  'You have no idea how happy that makes me.': { drop: true },
  'I came back for my hat. You let me in!': { say: 'Kit came back for a hat. You opened the door!' },
  'You were there. You were standing on the towel.': { to: ['nim'], drop: true },
  'Why’s everybody looking at me?': { say: 'That’ll have been Kit.' },
  'I’ve filed the den under L, for “leave them to it”.': { say: 'Somebody’s filed the den under L, for “leave them to it”.' },
  'Everybody’s walking right next to me. I haven’t counted once.': { drop: true },
  'Ah. Ah. AH.': { together: ['kit', 'purl'] },
  'You’re doing it wrong. It starts in the ears.': { together: ['kit', 'purl'] },
  'I miss my chair. It’s got four legs, you know.': { say: 'Brass misses that chair. It’s got four legs, you know.' },
  'I miss that dull book. It’s doing so well as a leg.': { say: 'Nim misses that dull book. It’s doing so well as a leg.' },
  'I planted that at HOME. It’s come all the way down here to find us.': { say: 'Moss planted that at HOME. It’s come all the way down here to find us.' },
  'That could be anybody.': { say: 'I’ll tell Kit.' },
  'That key of mine. It’s got the same daisy on it.': { say: 'That key of Kit’s. It’s got the same daisy on it.' },
  'I held the lantern.': { come: true },
  'There’s a little wooden me. It’s got the ears wrong. I love it.': { say: 'There’s a little wooden Purl. It’s got the ears wrong. I love it.' },
  'Mind the third stair. It creaks.': { tell: 'The third stair creaks. Somebody has worn the edge of it, missing it.' },
  'How do you know that?': { to: ['sorrel'], drop: true },
  'I’ve written an apology form. There’s a box for “very”.': { on: 'on-second-post' },
  'Hartsease. I’m from Hartsease.': { come: true },
  'I’ve set a place for the pond. It’s a saucer.': { say: 'Moss set a place for the pond. It’s a saucer.' },
  'Present: everybody. And Nim. I’m still getting used to it.': { say: 'Present: everybody. And Nim, underlined.' },
  'Two buttons! And a— a— ATCHOO!': { say: 'Two buttons! And a— oh! Mind that lamp!' },
  'I never did.': { drop: true },
  'That’s Mrs Loam’s. She never did lock it.': { drop: true },
  'I’ve grown. Look at that. I’ve grown LOADS.': { drop: true },
  'That’s mine. That’s my house.': { say: 'That’s Sorrel’s house.' },
  'I didn’t light that.': { say: 'Who lit that?' },
  'I did, though.': { drop: true },
  'I used to fit in here.': { drop: true },
  'Moved that we do not do that again. Carried.': { say: 'Let’s not do that again. Ever.' },
  'Moved that we turn it off, gently.': { say: 'Let’s turn it off. Gently.' },
  'I would never laugh. I would never, ever laugh.': { say: 'I’m not laughing. My face does this.' },
  'Shelves. Oh, look at the shelves.': { say: 'Shelves. Nim’s going to be unbearable about this.' },
  'This one’s mine. This one’s mine. Oh, that’s where that went.': { say: 'This one’s Kit’s. This one’s Kit’s. They’re ALL Kit’s.' },
  'Correction for the minutes. Kit inherited it.': { say: 'It’s not pinched. Kit inherited it.' },
  'I checked the inn door on the way out. Somebody had already done it.': { say: 'Sorrel checked the inn door. Somebody had already done it.' },
  'Summer addresses, all of them. I’ll need more ink.': { say: 'Summer addresses, all of them. Nim will need more ink.' },
  'Flask?': { tell: 'There’s a flask by the lamp. The label says “Moss made this”.' },
  'It’s nettle. You like nettle.': { tell: 'Another flask. “It’s nettle. You like nettle.”' },
  'It’s going cold, you know.': { tell: 'This one says “It’ll be going cold by now.”' },
  'It’s stone cold.': { tell: 'It’s stone cold.' },
  'Sorrel gets stuck. We don’t mention it.': { to: ['sorrel'], drop: true },
};
// Outings that are about one friend. That friend always comes.
const HOST = { 'putting-back': 'kit', 'harriets-day-out': 'moss', 'familiar-ears': 'brass', 'by-appointment': 'purl', 'second-post': 'nim', 'other-promise': 'nim', 'somebodys-home': 'sorrel', 'sorrels-errand': 'sorrel' };
const host = q => q && (q.own || HOST[q.id]) || '';
// Puts the friend in the party if they aren't, in place of the last one who isn't leading.
function bring(save, q) {
  const who = host(q); if (!who || !(save.heroes || []).includes(who) || save.party.includes(who)) return false;
  if (save.party.length < 3) save.party.push(who); else save.party[save.party.findLastIndex(x => x !== save.lead)] = who; return who;
}
const and = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];
const arrive = l => ['', `${and(l.map(x => NAMES[x]))} ${l.length > 1 ? 'have' : 'has'} caught you up, out of breath.`, 'calm'];
const named = text => Object.keys(NAMES).filter(k => new RegExp('\\b' + NAMES[k] + '\\b').test(text));
const mix = s => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
// lines as they are written, who is standing there, everybody you have met, what is true, and who has caught up already on this outing: they only do that once
function cast(lines, here, met, has, before = new Set) {
  const out = [], sub = {}, gone = x => met.includes(x) && !here.includes(x), used = new Set(lines.map(l => l[0]).filter(x => here.includes(x))); let came = [];
  const other = (who, text) => { if (sub[who]) return sub[who]; const free = here.filter(x => !named(text).includes(x)), fresh = free.filter(x => !used.has(x)), l = fresh.length ? fresh : free.length ? free : here, x = l[mix(text) % l.length]; used.add(x); return sub[who] = x; };
  for (const l of lines) {
    const [who, text, ...rest] = l, k = ONLY[text] || {}, away = gone(who) && !came.includes(who);
    if (k.on && !has({ [k.on]: true }) || k.until && has({ [k.until]: true }) || k.if && !has(k.if) || k.together && k.together.some(gone)) continue;
    if (!away && !(k.to || []).some(gone)) { out.push(l); continue; }
    if (k.come) { came.push(who); if (!before.has(who)) { before.add(who); out.push(arrive([who])); } out.push(l); continue; }
    if (k.drop) continue;
    if (k.tell) { out.push(['', k.tell, ...rest]); continue; }
    if (away && !here.length) continue;
    out.push([away ? other(who, k.say || text) : who, k.say || text, ...rest]);
  }
  return out;
}
// Lines in scenes that can come before their owner has been met, and who asks instead.
const UNMET = { 'Does he know where he is?': 'kit' };
const known = (l, met) => UNMET[l[1]] && !met.includes(l[0]) ? [UNMET[l[1]], ...l.slice(1)] : l;
// A scene out on the road keeps everybody who talks in it. Whoever wasn't with you catches up first, or when the answer you pick is theirs. with: others it needs, who say nothing.
function late(scene, here, met, before = new Set) {
  const l = [...(scene.with || []), ...(scene.lines || []).map(x => x[0])];
  const who = met.filter(x => NAMES[x] && !here.includes(x) && !before.has(x) && l.includes(x)); for (const x of who) before.add(x); return who.length ? arrive(who) : null;
}
root.Present = { ONLY, HOST, NAMES, host, bring, cast, known, late };
if (typeof module !== 'undefined') module.exports = root.Present;
})(typeof window !== 'undefined' ? window : globalThis);
