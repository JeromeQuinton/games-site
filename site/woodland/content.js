// The registry every content file adds to. Works in the browser and in Node.
(function (root) {
  const C = root.Content = { foes: {}, battles: {}, areas: {}, perks: {}, scenes: {}, quests: {}, memories: {}, items: {}, projects: {}, chapters: {}, pages: {}, problems: [] };
  C.title = { name: 'Moss & Ember', line: 'A warm light in a wandering wood' }; // the only place the game's name is written, besides <title>
  const add = (shelf, need) => d => {
    for (const k of ['id', ...need]) if (d[k] === undefined) C.problems.push(`${shelf} ${d.id || '?'}: missing ${k}`);
    if (C[shelf][d.id]) C.problems.push(`${shelf} ${d.id}: declared twice`);
    C[shelf][d.id] = d; return d;
  };
  C.foe = add('foes', ['name', 'hp', 'attacks']);
  C.battle = add('battles', []); // the old turn-based boards, unused
  // Maps are written bottom to top. The game is played sideways, so each one is turned a quarter here: up the map becomes to the right.
  // An area may say wide:true to be left as it is. Saved things keep their old names, see C.home.
  const turned = { N: 'E', E: 'S', S: 'W', W: 'N' };
  C.turn = d => {
    if (d.wide || d.high) return d; const h = d.map.length, w = Math.max(...d.map.map(r => r.length)), spin = v => Array.isArray(v) ? v.map(spin) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, q]) => [k, k === 'at' && Array.isArray(q) && Array.isArray(q[0]) ? q.map(([x, y]) => [h - 1 - y, x]) : k === 'dir' && turned[q] ? turned[q] : spin(q)])) : v;
    return { ...d, high: h, map: Array.from({ length: w }, (_, x) => Array.from({ length: h }, (_, i) => d.map[h - 1 - i][x] || 'T').join('')), marks: spin(d.marks), goals: spin(d.goals), events: spin(d.events || []) };
  };
  const areas = add('areas', ['name', 'theme', 'map', 'marks', 'goals']); C.area = d => areas(d.map && d.marks ? C.turn(d) : d);
  C.home = (d, x, y) => d.high ? [y, d.high - 1 - x] : [x, y];
  C.perk = add('perks', ['name', 'text']);
  C.scene = add('scenes', ['place', 'lines']);
  C.quest = add('quests', ['chapter', 'order', 'name', 'steps']);
  C.memory = add('memories', ['pair', 'name', 'text', 'move']);
  C.item = add('items', ['slot', 'name']);
  C.project = add('projects', ['name']);
  C.chapter = add('chapters', ['name']); // { id:1, name:'Butterbank', theme:'butterbank', line:'...' }
  C.page = add('pages', ['title', 'text']); // Torn Pages: { id, title, text }
  C.heroes = {
    sorrel: { name: 'Sorrel', kind: 'fox', role: 'Guardian', hp: 10, acts: ['tap', 'brace'] },
    kit: { name: 'Kit', kind: 'raccoon', role: 'Trickster', hp: 7, acts: ['hook', 'strike', 'decoy'] },
    moss: { name: 'Moss', kind: 'frog', role: 'Grovekeeper', hp: 8, acts: ['splash', 'strike', 'sprout'] },
    purl: { name: 'Purl', kind: 'rabbit', role: 'Arcanist', hp: 6, acts: ['spark', 'frost', 'strike'] },
    brass: { name: 'Brass', kind: 'bear', role: 'Forgemaster', hp: 11, acts: ['mallet', 'rivet'] },
    nim: { name: 'Nim', kind: 'owl', role: 'Songweaver', hp: 7, acts: ['call', 'strike', 'hush'] },
  };
  C.has = (flags, cond) => !cond || Object.entries(cond).every(([k, v]) => v === null || v === false ? !flags[k] : Array.isArray(v) ? v.includes(flags[k]) : v === true ? !!flags[k] : flags[k] === v);
  // An area made longer may have a new goal in the middle: `grew` is its number. A game saved before that counted without it, so whoever was past it stays past it.
  C.grown = save => { for (const [id, a] of Object.entries(save.areas || {})) { const A = C.areas[id]; if (!A || A.grew === undefined || !a || typeof a !== 'object' || a.of === A.goals.length) continue; const on = n => n > A.grew ? n + 1 : n, by = a.by && typeof a.by === 'object' ? a.by : {}, mine = Object.keys(by).filter(q => { const s = ((C.quests[q] || {}).steps || []).find(s => s.area === id); return s && !s.goals; }); if (a.goal > 0 && (!Object.keys(by).length || mine.some(q => by[q] === a.goal))) a.goal = on(a.goal); for (const q of mine) by[q] = on(by[q]); a.of = A.goals.length; } return save; };
  C.questList = () => Object.values(C.quests).sort((a, b) => a.chapter - b.chapter || a.order - b.order);
})(typeof window !== 'undefined' ? window : globalThis);
