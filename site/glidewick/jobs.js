// Courier jobs: a parcel for someone with a name, on a road you already know. The rules of the ride never change. A job only watches.
// kind: glass (n knocks and it breaks), cure (n seconds, a perfect adds one), show (n perfects), jar (fireflies fade in n seconds, sparks on the road feed them).
(function (root) {
const JOBS = {
  light: { who: 'Marnie', kind: 'jar', n: 10, feed: 4.5, item: 'a jar of fireflies', ask: 'My night light has gone out and I am being very brave about it.', thanks: 'They are all awake and dancing. Me too, I am afraid.' },
  dew: { who: 'Old Fennick', kind: 'glass', n: 2, item: 'eleven teacups', ask: 'There used to be twelve. Please do not run with them. Well, run carefully.', thanks: 'Eleven! I counted twice. Sit down, you have earned one.' },
  fork: { who: 'Ollo', kind: 'show', n: 4, item: 'a party hat', ask: 'I told everyone the courier does tricks. Please do tricks.', thanks: 'They gasped. Did you hear the gasp? I will be living on that gasp.' },
  moth: { who: 'Nurse Sorrel', kind: 'cure', n: 49, item: 'fever drops', ask: 'Three small patients and one large fuss. As quick as you can.', thanks: 'Asleep, all three. You can stop running now.' },
  bough: { who: 'The Bell Keeper', kind: 'glass', n: 2, item: 'a window for the Pod Tree', ask: 'It took me all winter. It is the exact green of the first leaf.', thanks: 'Come at sunset and stand just there. Now look at the floor.' },
  fall: { who: 'Nurse Sorrel', kind: 'cure', n: 63, item: 'smoke salve', ask: 'The canopy crew breathed the Hush. I know what I am asking.', thanks: 'They are sitting up and complaining. That is the best sound there is.' },
  line: { who: 'Tamsin', kind: 'jar', n: 8, feed: 2.6, item: 'a lantern of glow flies', ask: 'For the top of the line, so the late ones can find the platform.', thanks: 'Six people came home by it tonight. I have put your name on it.' },
  wind: { who: 'Doctor Quill', kind: 'cure', n: 53, item: 'a cold flask', ask: 'It must arrive cold. The wind is behind you, mostly.', thanks: 'Still frosty. I had money on you.' },
  glass: { who: 'Ysolde', kind: 'show', n: 9, item: 'a very plain box', ask: 'It is only gloves. I just like to watch you from the balcony.', thanks: 'Ten out of ten. The gloves are also nice.' },
  star: { who: 'The Night Clerk', kind: 'glass', n: 1, item: 'a new lens', ask: 'For the big telescope. One knock and I am looking at nothing for a year.', thanks: 'There. That smudge? That is somewhere else entirely.' },
  serpent: { who: 'Doctor Quill', kind: 'cure', n: 62, item: 'eel tonic', ask: 'For the big fellow, in fact. He has hiccups. You will notice.', thanks: 'Cured. The whole Pass slept through for the first time in a week.' },
  tower: { who: 'Ysolde', kind: 'show', n: 10, item: 'a silk banner', ask: 'Fly it properly, all the way up. They will be watching from every window.', thanks: 'I have never heard glass applaud before.' },
  belt: { who: 'Gaffer Tull', kind: 'show', n: 7, item: 'his lucky spanner', ask: 'Shift starts when it gets here. Lads need cheering up, so make it good.', thanks: 'Whole floor stopped to look. Cost me an hour. Worth it.' },
  boom: { who: 'Ottoline', kind: 'glass', n: 1, item: 'a cake', ask: 'Through the cannons, yes. I did say it was a sturdy cake. It is not.', thanks: 'Not a crumb out of place. I shall pretend I was never worried.' },
  plate: { who: 'Gaffer Tull', kind: 'glass', n: 3, item: 'a mended clock', ask: 'It ticks now. It will tick until somebody bumps it.', thanks: 'Right to the second. Now we can all be late properly.' },
  lode: { who: 'Pepper', kind: 'jar', n: 10, feed: 6.5, item: 'a jar of storm flies', ask: 'I caught them myself. They only glow if you keep feeding them sparks.', thanks: 'Best jar. Best day. I let them go after, they looked busy.' },
  storm: { who: 'Nurse Sorrel', kind: 'cure', n: 81, item: 'burn balm', ask: 'I followed the work here. Up through the storm, please, and do not stop to look.', thanks: 'You looked, did you not? Everyone looks. In time, though.' },
  thrum: { who: 'Ottoline', kind: 'show', n: 13, item: 'the last letter on the shelf', ask: 'It is addressed to Thrum. I think it should arrive with some ceremony.', thanks: 'He read it twice. Then he laughed, and every window in town rang.' },
  shore: { who: 'Perrin', kind: 'jar', n: 9, feed: 5.5, item: 'a jar of wick flies', ask: 'I used to have a boatful. Bring me one jar and I will start again.', thanks: 'Listen. Hear that hum? That is the whole shore, remembering.' },
  chime: { who: 'Bettan', kind: 'glass', n: 2, item: 'a set of small bells', ask: 'For the end of the bridge. If they arrive cracked they only say clunk.', thanks: 'Clear as morning. Go on, ring them. Everyone does.' },
  drift: { who: 'Miss Amberley', kind: 'show', n: 4, item: 'a flying lesson', ask: 'My pupils believe nobody can do it better than they can. Kindly correct them.', thanks: 'The fireflies have asked for your autograph. I said you were busy.' },
  pale: { who: 'Nurse Sorrel', kind: 'cure', n: 57, item: 'sleep tea', ask: 'Nobody here has slept properly in the quiet. It has to be hot.', thanks: 'Snoring, the lot of them. Loveliest noise in the Reach.' },
  deep: { who: 'Perrin', kind: 'glass', n: 1, item: 'a lamp glass', ask: 'The last old one. It is no use to anybody in pieces, and it is dark in there.', thanks: 'Not a scratch. I was going to be brave about it. I am glad I need not.' },
  hollow: { who: 'Perrin', kind: 'show', n: 8, item: 'a wreath for his antlers', ask: 'He carried us all up here once. I would like him to see something wonderful.', thanks: 'He bowed. In all my years he has never bowed to anybody.' }
};
const NAME = { glass: 'Fragile', cure: 'Urgent', show: 'Showpiece', jar: 'Fireflies' };
const rule = j => j.kind === 'glass' ? `It breaks on knock ${j.n + 1}. ${j.n > 1 ? `You can spare ${j.n}` : 'You can spare just one'}.` : j.kind === 'cure' ? `Arrive in ${j.n} seconds. Every perfect gives you one more.` : j.kind === 'show' ? `Arrive with ${j.n} perfects: leap, land or let go at the last moment.` : 'They fade as you go. Every bright mote feeds them.';
const start = id => ({ id, j: JOBS[id], left: JOBS[id].kind === 'jar' ? JOBS[id].n : JOBS[id].kind === 'glass' ? JOBS[id].n : 0, motes: 0, lost: false });
// Call once a step after the rules. Returns 'lost' in the step a parcel is lost, and 'full' when a showpiece has all it needs.
function watch(q, S, dt) {
  if (q.lost) return ''; const { j } = q;
  if (j.kind === 'glass') { q.left = j.n - S.hits - S.falls; if (q.left < 0) { q.lost = true; return 'lost'; } }
  else if (j.kind === 'cure') { q.left = j.n + S.sweet - S.t; if (q.left <= 0) { q.lost = true; return 'lost'; } }
  else if (j.kind === 'show') { const was = q.left; q.left = S.sweet; if (was < j.n && q.left >= j.n) return 'full'; }
  else { q.left = Math.min(j.n, q.left - dt + (S.motes - q.motes) * j.feed / 10); q.motes = S.motes; if (q.left <= 0) { q.lost = true; return 'lost'; } }
  return '';
}
const ok = q => !q.lost && (q.j.kind !== 'show' || q.left >= q.j.n);
const face = q => q.lost ? 'Lost' : q.j.kind === 'glass' ? (q.left ? `${q.left} to spare` : 'Last chance') : q.j.kind === 'cure' ? Math.ceil(q.left) + 's' : q.j.kind === 'show' ? `${Math.min(q.left, q.j.n)}/${q.j.n}` : 'Fireflies';
const share = q => q.lost ? 0 : q.j.kind === 'jar' ? q.left / q.j.n : q.j.kind === 'cure' ? Math.min(1, q.left / q.j.n) : q.j.kind === 'show' ? Math.min(1, q.left / q.j.n) : (q.left + 1) / (q.j.n + 1);
root.Jobs = { JOBS, NAME, rule, start, watch, ok, face, share };
})(typeof window === 'undefined' ? globalThis : window);
