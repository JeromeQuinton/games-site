// Main-road weather and pressure, separate from the standalone challenge modes.
// Coordinates are shared by the short road and the surviving first half of the long road.
(function (root) {
const REV = 3, cache = new WeakMap();
// Weather placement is authored and immutable for a given road revision. Surprise
// comes from which section is next, not from changing the controls on a retry.
const PLAN = {
  light: { zones: [['rush', 193, 223, .5, 'Rocket ahead. Jump over the low ones']], rockets: [['r', 212]] },
  dew: { zones: [['rush', 103, 132, .7, 'High rocket ahead. Stay low'], ['rush', 238, 278, .75, 'A magpie is after your lights']], rockets: [['u', 121]], thief: 242 },
  fork: { zones: [['storm', 100, 119, .65, 'Headwind. The flags show which way it blows'], ['night', 194, 228, .65, 'Into dusk. Follow the lamps']], gusts: [[105, 10, -1]] },
  moth: { zones: [['night', 194, 261, .85, 'The Hush is behind you. Follow the moths']], hush: [198, 220, 8.1] },
  bough: { zones: [['storm', 171, 218, .9, 'Gust ahead. Watch the pennants'], ['rush', 291, 324, 1, 'High rocket before the rings. Stay low']], rockets: [['u', 316]] },
  fall: { zones: [['night', 131, 217, 1, 'Night is closing in. Follow the lamps'], ['storm', 308, 349, 1.05, 'Headwind. Stay low and keep moving'], ['rush', 364, 397, 1.28, 'High rocket. Stay under it']], gusts: [[327, 13, -1]], rockets: [['u', 391]] }
};
const has = id => Object.hasOwn(PLAN, id);
const edge = (z, x, width = 7) => root.Core.clamp(Math.min((x - z.from) / width, (z.to - x) / width), 0, 1);
function survey(C, x) { return C.mix && C.mix.find(z => x >= z.from && x < z.to); }
function road(base) {
  if (!has(base.id)) return base;
  if (base.campaignRev === REV) return base;
  if (cache.has(base)) return cache.get(base);
  const { Core, Courses, Rush } = root, plan = PLAN[base.id];
  const C = { ...base, campaignRev: REV, pieces: base.pieces.map(p => ({ ...p })), items: base.items.map(o => ({ ...o })), says: base.says.slice(), signs: (base.signs || []).map(s => ({ ...s })) };
  if (base.ray) C.ray = C.pieces[base.pieces.indexOf(base.ray)];
  const surface = x => {
    const p = C.pieces.find(p => p.main && x >= p.x0 && x <= p.x1);
    if (!p) throw Error(C.id + ': no floor near mixed feature at ' + x);
    return Core.surf(p, x, x);
  };
  C.mix = plan.zones.map(([kind, from, to, pressure, call]) => ({ kind, from, to, pressure, call }));
  if (plan.hush && !C.hush) {
    const [from, to, v] = plan.hush; C.hush = { from, to, v, lesson: true };
  }
  for (const z of C.mix) {
    if (!C.says.some(s => Math.abs(s.x - z.from) < 8)) C.says.push({ x: z.from - 3, text: z.call });
    if (z.kind !== 'night') continue;
    for (const o of C.items) if (o.x >= z.from && o.x <= z.to && ['beacon', 'moth', 'burr', 'bell', 'bramble'].includes(o.t)) o.duskGlow = true;
  }
  for (const [kind, x] of plan.rockets || []) C.items.push(Rush.CODE[kind](x, surface(x)));
  for (const [x, w, d] of plan.gusts || []) C.items.push({ t: 'wind', x, y: surface(x) + 4, h: 11, w, d, pennant: true });
  if (plan.thief) C.items.push({ ...Rush.CODE.t(plan.thief, surface(plan.thief)), v: 9.7, len: 43 });
  C.items.forEach((o, i) => o.id = i);
  C.says.sort((a, b) => a.x - b.x);
  Courses.index(C);
  const otherTick = C.tick;
  Rush.ready(C);
  C.tick = (S, course) => {
    const z = survey(course, S.x);
    S.mixPace = z && z.kind === 'rush' ? edge(z, S.x) * z.pressure : 0;
    if (otherTick) otherTick(S, course);
    Rush.tick(S, course);
  };
  cache.set(base, C); return C;
}
root.CampaignMix = { REV, has, road, survey, edge };
})(globalThis);
