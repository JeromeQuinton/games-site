/* The field guide: habit is what it's like, trick is what beats it. Every trick is true to foes.js and world.js. */
(function (root) {
'use strict';
const Content = root.Content = root.Content || {};
Content.guide = {
  husk: { habit: 'A bush with a grudge. Grabs first and asks nothing.', trick: 'Step back when it rakes the ground, then hit it.' },
  mite: { habit: 'Lives on flour. Runs in straight lines because corners are for other people.', trick: 'Step aside. Its charge flattens its own friends too.' },
  spitter: { habit: 'Saves its pips all year for somebody special. It’s you.', trick: 'It keeps its distance. Dodge one pip and close in.' },
  spore: { habit: 'Only wants a cuddle. Goes off like a firework every time.', trick: 'Lead it to its friends. The pop hurts them as well.' },
  beetle: { habit: 'Has never been rained on, and won’t start now.', trick: 'Hits from the front hardly count. Get behind the umbrella.' },
  crust: { habit: 'A crumb that did well. Keeps staff.', trick: 'Dodge its stamp, and clear its mites before they pile up.' },
  prefect: { habit: 'Made its own badge, then its own rules, then its own whistle.', trick: 'Move when it leaps. Deal with the husks it whistles for.' },
  jumper: { habit: 'Has pushed into every queue there is, including the one for eels.', trick: 'Step aside when it pushes in, then hit it while it rests.' },
  wasp: { habit: 'It was invited. It would like that written on the page.', trick: 'It comes in low and straight. Dodge sideways.' },
  drummer: { habit: 'Plays at weddings, funerals and you. One tune.', trick: 'Get to it first. Its friends are faster while it drums.' },
  magpie: { habit: 'Can hear a button in a closed pocket. Never sorry, often embarrassed.', trick: 'Catch it before it’s gone and it pays you back double.' },
  mole: { habit: 'Doesn’t knock. Has never been shown a door.', trick: 'Watch the bump. When it stops, dodge.' },
  'looking-glass': { habit: 'Thinks you’ve come to admire it. Everybody else has.', trick: 'It throws shots back from the front. Get behind it.' },
  twins: { habit: 'Never been apart. Finish each other’s paperwork.', trick: 'Don’t cross the ribbon. A heavy blow cuts it.' },
  snail: { habit: 'Carries its own weather. It’s always snowing, and it likes it.', trick: 'Shots can’t get in the bubble. You can. Walk in and hit it.' },
  eel: { habit: 'Has somewhere to be, and it’s where you’re standing.', trick: 'Keep moving when it springs. Wet ones hate sparks.' },
  porter: { habit: 'Still doing the rounds. Nobody’s told it the hotel has gone.', trick: 'Too heavy to shove. Step out of the ring, then hit it.' },
  geyser: { habit: 'A pipe with a lot to say, all of it wet.', trick: 'It can’t move. Walk up to it between spouts.' },
  finch: { habit: 'Tidy bird. Oil first, then the match.', trick: 'Get off the oil before the spark lands.' },
  clinker: { habit: 'Rolled out of a fire once and has never really stopped.', trick: 'Let it roll into a wall. It’ll be stunned.' },
  moth: { habit: 'Made of window. Terribly attracted to people it can annoy.', trick: 'Quick but frail. One good strike does it.' },
  stoker: { habit: 'Can’t bear a cold room, or a room that isn’t on fire.', trick: 'Keep off the flames, and hit it after it rolls.' },
  chandelier: { habit: 'Won’t come down to your level, except to hit you.', trick: 'Slip between the crystals when it sheds them.' },
  clerk: { habit: 'Has a form for roots, and a root for forms.', trick: 'Go for it first. It tangles the ground from far away.' },
  filer: { habit: 'Knows where everything is. Won’t say.', trick: 'Get in close, but step back when it lifts the stamp.' },
  blank: { habit: 'Somebody nobody wrote down. Holds on because it’s been let go of.', trick: 'It pulls you in. Dodge when it reaches out.' },
  stag: { habit: 'Guards a village. Bows to rabbits. Eats thistles very politely.', trick: 'Stand by a thorn knot and let him charge it.' },
  starter: { habit: 'Rises early. Rises at all hours, really.', trick: 'Strike the flour sacks, so it can’t keep growing.' },
  bell: { habit: 'Rang for a hundred years. Only wanted somebody to come.', trick: 'Break the mooring chains, and keep ahead of the sweep.' },
  engine: { habit: 'Kept an orchard warm, then everything else, just in case.', trick: 'Get its hot valves wet, and they’ll shut.' },
  root: { habit: 'Knew every house by name. Took it very hard.', trick: 'Strike the blank stones. There are names underneath.' },
  skittle: { habit: 'Straw all through. Dreams of being further away.', trick: 'Shove it. It’ll thank you.' },
  'bun-baker': { habit: 'A neighbour, a tray, and a very good arm.', trick: 'Dodge the buns, or send them back.' }
};
// The hidden clearings somebody has found, in the order of the road, with what was said there. Nothing about the others.
const sightsOf = id => ((root.ArtWild && root.ArtWild.SIGHTS) || {})[id];
Content.clearings = save => {
  const out = [], areas = Content.areas || {}, been = (save && save.areas) || {}, order = [...new Set([...(Content.questList ? Content.questList() : []).flatMap(q => (q.steps || []).map(s => s.area)), ...Object.keys(areas)])];
  for (const id of order) { const A = areas[id], got = new Set((been[id] || {}).opened || []); if (!A || !A.map || !got.size) continue;
    for (const c in A.marks) { const m = A.marks[c]; if (!m.secret || !sightsOf(m.secret)) continue; const y = A.map.findIndex(r => r.includes(c)), x = y < 0 ? 0 : A.map[y].indexOf(c); if (y >= 0 && got.has(c + ':' + Content.home(A, x, y).join())) out.push({ id: 'at-' + m.secret, secret: m.secret, name: m.name, area: A.name, say: m.say || [] }); } }
  return out;
};
// Its sight, drawn to fit a square of side s. Flat lines on the ground are passed over for whatever stands up.
Content.clearingPic = (g, s, id) => { const l = sightsOf(id), q = l && (l.find(o => o.r !== 0) || l[0]), K = root.ArtKit; if (!q || !K) return; const [w, h, x, y] = q.box, z = s / Math.max(w, h); g.save(); g.translate((s - w * z) / 2, (s - h * z) / 2); g.scale(z, z); g.translate(x, y); g.beginPath(); g.rect(-x, -y, w, h); g.clip(); K.draw(g, k => q.draw(k, K.rnd(5)), null, q.edge || 7); g.restore(); };
})(typeof window === 'undefined' ? globalThis : window);
