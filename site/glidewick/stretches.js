// A name for each stretch of road between lamp posts, so a player can say where a run went wrong. One name more than there are lamps by day.
// Night roads have fewer lamps but the same ground, so they use the same names. The daily course has none.
(function (root) {
const NAMES = {
  light: 'Out the Gate|The Easy Mile|First Thorns|Hoop and Home',
  dew: 'Wet Grass|Flower Steps|Two Thorns|Bramble Bank|Petal Finish',
  fork: 'The Gold Way Up|Thorn and Moth|The Middle Branch|Three Rings|Last Fork',
  moth: 'Moth Stairs|Bell Border|The Moth Cloud|Ring and Wing|Garden Wall|Out the Garden',
  bough: 'First Updraft|Burr Branch|Thorn Bough|The Bell Knot|Flower Fork|The Tall Drafts|Treetop Hoop',
  fall: 'The Hush Wakes|Leaf Litter|Broken Branches|Flower Ledge|Lifted Up|One Bad Thorn|The Long Snap|Mossback Morning',
  line: 'First Line|Two Lines|Thorns Below|Under the Hoop|Burr Line|Three in a Row|Lamplit Landing',
  wind: 'Into the Wind|The Lean|Burr Gap|Bell Gale|Rope in the Wind|Three Hoops|Out of the Wind',
  glass: 'Clear Going|One Thorn|Line over Glass|Thin Ice|The Glass Ring|Bell Line|Two Flowers|Bright Finish',
  star: 'First Post|Post to Post|Moth and Post|Crossing Winds|Burr Post|The Four Posts|Falling Star',
  serpent: 'Tail End|Scales|Bell Hollow|Moth Rest|The Long Coil|Gold Eye|The Rope Back|Over Her Head',
  tower: 'Tower Road|Thorn and Line|Two Posts|The Quiet Yard|Burr Wall|Ring Landing|Windy Ledge|Everything at Once|Empty Stair|The Last Bell|Lamp Room',
  belt: 'Clocking On|Thorn Crates|Hoop Bay|Ring Bay|Bay Five|The Sorting Hoop|Night Shift|Dispatch',
  boom: 'First Shot|Two Cannons|Moth Battery|The Triple|Ring Rest|Single Barrel|The Long Volley|Smoke and Home',
  plate: 'First Step|Thorn Steps|The Landing|Bell Steps|Ring Steps|Cannon Step|Last Switch|The Slow Hand|The Quick Hand|Midnight',
  lode: 'First Pull|Stud Wall|Double Pull|Loose Thorn|Bell and Pull|The Iron Garden|Stud Bend|Cannon Hall|Three Pulls|Letting Go',
  storm: 'First Rod|Burr Cloud|Rain Thorns|The Iron Cloud|Pull and Spark|Flower in the Rain|Bell Cloud|Switch and Spark|The Eight Rods|Clear Sky',
  thrum: 'The Doorway|Thorn Pipes|First Switch|Cannon Pipes|A Gust Inside|Magnet Chest|Ring Pipes|Quiet Valve|Bell Valve|The Heartbeat|Out of the Giant',
  shore: 'Tideline|Lone Thorn|Moth Shallows|Flower Shallows|The Gold Tide|Bell Shingle|Last Wave',
  chime: 'First Chime|Thorn Span|The Hush Between|Bell Span|Two Bells|Ring Span|Last Chime|Far Bank',
  drift: 'First Swarm|Burrs and Fireflies|Chime Clearing|Moth Clearing|The Bright Drift|Lights Out',
  pale: 'White Gate|Two Moths|Chime Tree|Bare Rows|Burr Row|The Thorn Rows|Ring Tree|Last Tree',
  deep: 'Going Down|Chime in the Dark|Burr Dark|Gold in the Dark|Thorn Dark|Nothing at All|Second Chime|Coming Up',
  hollow: 'Her First Bell|Three Thorns|Burr Hollow|The Hollow Step|Bell and Chime|Fireflies Return|Moth Light|The Way Home',
  root: 'Under the Tree|Moths in the Roots|The Four Drafts|Up to Daylight',
  shatter: 'Two Broken Lines|Bare Glass|Three Posts|Burr Glass|Post in the Wind|Last Shard',
  spring: 'Wind the Key|The Iron Coil|Four Rods|The Whole Machine|Unwound',
  under: 'First Dark Chime|The Burr Stair|Flower Stair|Swarm Stair|The Top Lamp'
};
const plain = id => String(id).replace(/-night$/, ''), lamps = {};
// Where the lamps stand by day, kept the first time a course is asked about.
const ends = id => lamps[id] || (lamps[id] = (C => C ? C.items.filter(o => o.t === 'beacon').map(o => o.x).sort((a, b) => a - b) : [])(root.Courses.list.find(c => c.id === id) || root.Courses.regions.map((r, i) => r.secret && root.Courses.secret(i)).find(c => c && c.id === id)));
const list = id => { const s = NAMES[id] || root.Long && root.Long.names(id); return s ? s.split('|') : []; };
const at = (C, x) => { const id = root.Long ? root.Long.key(C) : plain(C.id), n = (C.long ? C.items.filter(o => o.t === 'beacon').map(o => o.x) : ends(plain(id))).filter(l => l <= x + .1).length; return { n, name: list(C.long && list(id).length ? id : plain(C.id))[n] || '' }; };
// The stretch that cost the most. A fall counts double, because it costs time as well. slips: [[x, 'fall' or 'hit', lost a light]].
function worst(C, slips) {
  if (!list(plain(C.id)).length || C.long && !list(root.Long.key(C)).length) return null; const by = {}; for (const [x, k, lost] of slips) { const q = at(C, x), w = by[q.n] || (by[q.n] = { n: q.n, name: q.name, x, slips: 0, lights: 0, cost: 0 }); w.x = Math.min(w.x, x); w.slips++; w.lights += lost ? 1 : 0; w.cost += (k === 'fall' ? 2 : 1) + (lost ? 1 : 0); }
  const top = Object.values(by).sort((a, b) => b.cost - a.cost || a.n - b.n)[0]; if (!top) return null;
  const own = C.items.filter(o => o.t === 'beacon' && o.x <= top.x + .1).sort((a, b) => b.x - a.x)[0]; top.lamp = own ? own.x : null; top.all = slips.length === top.slips; return top;
}
root.Stretches = { NAMES, list, at, worst };
})(typeof window === 'undefined' ? global : window);
