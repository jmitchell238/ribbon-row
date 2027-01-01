// Packs: sets of pieces added to the base game without changing it. To add one: write js/packs/<file>.js, put its file name in PACKS
// here and in sw.js, and raise the version. Its default export is
// { id: 'spring', wrap: { a, b, p, tag(x) },                  the wrapped box: paper, ribbon, pattern, and a picture drawn around 0,0 about 90 wide
//   pieces: { hat: { name: {art...} }, hold: {...}, ... },     same shape as the base art files
//   colors: { 'hat.name': [[main, trim, pattern], ... four] }, boxes: { 'hat.name': [x, y, scale] },   optional
//   backdrops: { name: fn }, things: { show|room|cafe: { name: thing } } }
// Every piece is stored as "pack.name", so looks keep their pack pieces even on a device where the pack has not loaded.
import { CAT, COLORS } from './catalog.js';
import * as C from './art/pieces.js';
import { HOLDS } from './art/extras.js';
import { GLASSES, CHEEKS, EYES, MOUTHS, BROWS } from './art/face.js';
import { BOXES } from './art/figure.js';
import { BACKDROPS } from './backdrops.js';
import { PLACES } from './world.js';
const ART = { top: C.TOPS, bottom: C.BOTTOMS, dress: C.DRESSES, jacket: C.JACKETS, shoes: C.SHOES, socks: C.SOCKS, hat: C.HATS, bangs: C.BANGS, back: C.BACKS, neck: C.EXTRAS, wear: C.EXTRAS, hold: HOLDS, glasses: GLASSES, cheeks: CHEEKS, eyes: EYES, mouth: MOUTHS, brows: BROWS };
export const PACKS = ['clover']; // file names in js/packs/, oldest first
export const loaded = new Map();
// every pack's art is loaded, so looks that use it can be drawn. Only packs she has go on the shelves and into the places.
export function addPack(p, owned) {
  const name = n => `${p.id}.${n}`, first = !loaded.has(p.id); loaded.set(p.id, p);
  for (const [cat, set] of Object.entries(p.pieces || {})) for (const [n, art] of Object.entries(set)) { const id = name(n), key = `${cat}.${n}`; if (first) { ART[cat][id] = art; if (p.colors?.[key]) COLORS[cat + ':' + id] = p.colors[key]; if (p.boxes?.[key]) BOXES[cat + ':' + id] = p.boxes[key]; } if (owned && !CAT[cat].items.includes(id)) CAT[cat].items.push(id); }
  if (owned) { for (const [n, f] of Object.entries(p.backdrops || {})) BACKDROPS[name(n)] = f; for (const [place, set] of Object.entries(p.things || {})) for (const [n, t] of Object.entries(set)) if (PLACES[place]) PLACES[place].things[name(n)] = t; }
}
export const own = have => loaded.forEach(p => have[p.id] && addPack(p, true)); // after a backup brings packs in
export async function loadPacks(have) { for (const f of PACKS) try { const p = (await import(`./packs/${f}.js`)).default; addPack(p, !!have[p.id]); } catch (e) { console.warn('pack not loaded', f, e); /* looks keep their pieces and show them next time */ } }
