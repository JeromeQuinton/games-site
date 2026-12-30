// The storybooks: which there are, which quest each part belongs to, and when a part opens by itself. The player (book-player.js), the pictures and the voices are fetched only when a book opens.
// To add pages or another book, see ADDING-BOOKS.md. test/books.test.js checks this list.
(function (root) {
'use strict';
// A part is a run of pages, told `before` or `after` a quest. `files` are its drawings, loaded in order. Only ever add to the end of a book: a page's number is how the save remembers it.
const LIST = [
  { id: 'walk', title: 'The house that went for a walk', parts: [
    { pages: [1, 3], before: 'seed-path', files: ['book-walk.js'] },
    { pages: [4, 6], before: 'flour-road' },
    { pages: [7, 9], after: 'flour-road', files: ['book-walk-2.js'] },
    { pages: [10, 12], before: 'millrace' },
    { pages: [13, 14], after: 'millrace' },
    { pages: [15, 16], before: 'nettlecombe' },
    { pages: [17, 18], after: 'nettlecombe', late: true, retells: 'guest-book' }
  ] },
  { id: 'ferry', title: 'The Ferry Queue', parts: [
    { pages: [1, 2], before: 'ferry-queue', files: ['book-ferry.js'] },
    { pages: [3, 4], after: 'ferry-queue' },
    { pages: [5, 9], after: 'eel-locks' },
    { pages: [10, 14], after: 'bell-barge' }
  ] },
  { id: 'engine', title: 'The Orchard Engine', parts: [
    { pages: [1, 2], before: 'ash-nursery', files: ['book-engine.js'] },
    { pages: [3, 6], after: 'ash-nursery' },
    { pages: [7, 9], after: 'glass-kiln' },
    { pages: [10, 11], before: 'glass-moor' },
    { pages: [12, 15], after: 'glass-moor' }
  ] },
  { id: 'table', title: 'The Hundred-Year Table', parts: [
    { pages: [1, 2], before: 'root-archive', files: ['book-table.js'] },
    { pages: [3, 4], after: 'root-archive' },
    { pages: [5, 6], before: 'high-street' },
    { pages: [7, 12], after: 'high-street' },
    { pages: [13, 13], before: 'hundred-year-table' },
    { pages: [14, 19], after: 'hundred-year-table' }
  ] }
];
// Filled in by add-book-voice.js, never by hand: the recording for each page, or nothing where there is none yet.
const VOICE = {"walk":["book-walk-1-8f8b5f.mp3","book-walk-2-658a53.mp3","book-walk-3-72c123.mp3","book-walk-4-59888f.mp3","book-walk-5-b87920.mp3","book-walk-6-85d4c2.mp3","book-walk-7-4200ec.mp3","book-walk-8-0b3baf.mp3","book-walk-9-c81558.mp3","book-walk-10-115504.mp3","book-walk-11-dc1e31.mp3","book-walk-12-c11c20.mp3","book-walk-13-ce3ee6.mp3","book-walk-14-139c84.mp3","book-walk-15-7baa34.mp3","book-walk-16-8c6726.mp3","book-walk-17-b5165c.mp3","book-walk-18-40f1e0.mp3"],"table":["book-table-1-445efd.mp3","book-table-2-5df033.mp3","book-table-3-11fa0c.mp3","book-table-4-bbaa46.mp3","book-table-5-1f8616.mp3","book-table-6-fadc33.mp3","book-table-7-258685.mp3","book-table-8-8fddd7.mp3","book-table-9-aea3bb.mp3","book-table-10-22757e.mp3","book-table-11-2306f0.mp3","book-table-12-7179ad.mp3","book-table-13-7b80f0.mp3","book-table-14-a7a606.mp3","book-table-15-a14612.mp3","book-table-16-a7ee4d.mp3","book-table-17-1a12da.mp3","book-table-18-509003.mp3","book-table-19-4b04e6.mp3"],"ferry":["book-ferry-1-b209f6.mp3","book-ferry-2-f1e151.mp3","book-ferry-3-a0f106.mp3","book-ferry-4-a8bab2.mp3","book-ferry-5-bdcb53.mp3","book-ferry-6-7044aa.mp3","book-ferry-7-3ce4b4.mp3","book-ferry-8-fe2512.mp3","book-ferry-9-bd2e9f.mp3","book-ferry-10-70cbf1.mp3","book-ferry-11-4e08e1.mp3","book-ferry-12-1b0615.mp3","book-ferry-13-246601.mp3","book-ferry-14-e036b2.mp3"],"engine":["book-engine-1-f77179.mp3","book-engine-2-fc7423.mp3","book-engine-3-eb7408.mp3","book-engine-4-3f812b.mp3","book-engine-5-b7794b.mp3","book-engine-6-3d4b3d.mp3","book-engine-7-33ef10.mp3","book-engine-8-c36c68.mp3","book-engine-9-cd4a97.mp3","book-engine-10-ccfda9.mp3","book-engine-11-5e653b.mp3","book-engine-12-ca7da1.mp3","book-engine-13-1b7f3e.mp3","book-engine-14-89fb95.mp3","book-engine-15-953d61.mp3"]};
const PLAYER = ['book-player.js'], CSS = 'book.css', PATIENCE = 8000, D = root.document;
const mark = (b, p) => `book-${b.id}-${p.pages[0]}`, all = () => Books.LIST.flatMap(b => b.parts.map(p => ({ book: b, part: p, mark: mark(b, p) })));
const seen = (save, m) => !!(save.seen || {})[m], done = (save, q) => !!(save.flags || {})['quest-' + q];
// Has this player got far enough to read it? The very first part belongs to everybody.
const reached = (save, x, i) => i === 0 || seen(save, x.mark) || done(save, x.part.before || x.part.after) || !!x.part.before && ((save.quest || {}).id === x.part.before || x.part.before in (save.halfway || {}));
const loads = new Map();
function script(src) { if (!loads.has(src)) loads.set(src, new Promise((ok, no) => { const s = D.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); loads.delete(src); no(Error(src)); }; D.head.append(s); })); return loads.get(src); }
function style() { if (D.querySelector(`link[href="${CSS}"]`)) return Promise.resolve(); return new Promise((ok, no) => { const l = D.createElement('link'); l.rel = 'stylesheet'; l.href = CSS; l.onload = ok; l.onerror = () => { l.remove(); no(Error(CSS)); }; D.head.append(l); }); }
async function fetchAll(book, last) { await Promise.all([style(), PLAYER.reduce((p, f) => p.then(() => script(f)), Promise.resolve())]); for (const p of book.parts) { if (p.pages[0] > last) break; for (const f of p.files || []) await script(f); } }
const patient = p => Promise.race([p, new Promise((_, no) => setTimeout(no, PATIENCE, Error('too slow')))]);
const Books = root.Books = {
  LIST, VOICE, mark, all,
  // The part that opens by itself here, or nothing. The first part of all: only in a brand-new game. Any other: only if the part before it did, so an old save is never interrupted.
  due(save, when, quest, fresh) { const l = all(), i = l.findIndex(x => x.part[when] === quest); if (i < 0 || seen(save, l[i].mark)) return null; const p = l[i - 1]; if (l[i].part.late && i > 1 && p.part.before === quest && !seen(save, p.mark) && seen(save, l[i - 2].mark)) return { ...l[i], part: { ...l[i].part, pages: [p.part.pages[0], l[i].part.pages[1]] } }; /* already on the way when a part was put before this quest: it is told now, with the rest */ return (i ? seen(save, l[i - 1].mark) || /* a chapter added later may be missed without losing the ones after it */ l[i].part === l[i].book.parts[0] && seen(save, l[0].mark) : fresh) ? l[i] : null; },
  // A scene played just before a story that tells its opening line again leaves that line to the story.
  scene(save, quest, id) { const x = Books.due(save, 'after', quest), s = root.Content.scenes[id]; return s && x && x.part.retells === id ? { ...s, lines: s.lines.slice(1) } : id; },
  // Has a story just led into this quest? Then the narrator's one-line opening for the chapter is left out: the story has said it, or is about to.
  told: (save, quest) => all().some(x => x.part.before === quest && seen(save, x.mark)),
  // What can be read from the title and the village: [{ book, last }], where last is the furthest page so far.
  shelf(save) { const l = all(), out = []; for (const book of Books.LIST) { let last = 0; for (const x of l) if (x.book === book) { if (!reached(save, x, l.indexOf(x))) break; last = x.part.pages[1]; } if (last) out.push({ book, last }); } return out; },
  // The player and its styles alone, for choosing between books. Gives false if they can't be fetched.
  ready: () => patient(fetchAll({ parts: [] }, 0)).then(() => true, () => false),
  // Start fetching a book that is about to open, while the player is still looking at something else.
  warm(book, last) { fetchAll(book, last).then(() => root.BookPlayer.warm(book, 1)).catch(() => {}); },
  // Plays pages from to last. Gives true if it was read to the end, false if it was closed early or couldn't be fetched: the game carries on either way.
  async open(book, from, last, o) { try { await patient(fetchAll(book, last)); } catch (e) { console.warn('No storybook:', e.message); return false; } return root.BookPlayer.play(book, from, last, o); }
};
})(typeof window !== 'undefined' ? window : globalThis);
