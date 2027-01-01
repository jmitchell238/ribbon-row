// What is in the closet, the 20 colours, and the ready-made versions of every piece.
import { PATTERN_IDS } from './art/rig.js';
export { PATTERN_IDS };
export const PAINTS = ['#ffffff', '#fff1c9', '#ffd24a', '#ffb02e', '#ff8a4c', '#ff6f61', '#e5404f', '#ff6f9f', '#ffaecd', '#d9a6f2', '#a684ea', '#6c4fc0', '#3b3f8f', '#4f8fe0', '#8fd6f2', '#6fdcd0', '#2fa79a', '#7ccf7a', '#a0673f', '#43384f'];
export const HAIR_PAINTS = ['#2f2633', '#4a2c2a', '#6a3f35', '#8f5a3c', '#b9793f', '#dba450', '#f2cf74', '#fbeec2', '#f58b4c', '#d9503f', '#ff6f9f', '#ffaecd', '#d9a6f2', '#a684ea', '#5f5fd0', '#4fa3ea', '#6fdcd8', '#3fb98a', '#c3cbd8', '#ffffff'];
export const SKINS = ['#ffe6d6', '#ffe0cc', '#fbd2b6', '#f4bd94', '#eab088', '#dda074', '#cf8f62', '#bd7b50', '#a8683f', '#8f5636', '#754430', '#5d3528', '#ffd0dc', '#e3d0ff', '#c6dcff', '#bfeee6', '#cdeeb4', '#fff0ae', '#ffc89a', '#cfd3dc'];
const C = s => s.split(' ');
// kind: paint = which paints the tray offers. off = can be taken off.
export const CATS = [
  { id: 'people', items: ['child', 'teen', 'adult'], paint: 'skin' },
  { id: 'bangs', items: C('choppy swoop wispy curls tousle blunt curtain baby sleek zig'), paint: 'hair' },
  { id: 'back', items: C('long tails puffs bob braid pony buns curly braids wavy afro short'), paint: 'hair' },
  { id: 'eyes', items: C('round star kitty heart soft sparkle sleepy moon slit happy'), paint: 'eyes' },
  { id: 'brows', items: C('soft bold up worry flat arch'), paint: 'one', one: 1 },
  { id: 'mouth', items: C('smile grin cat lips open tongue teeth round smirk wobble'), paint: 'one', one: 1 },
  { id: 'cheeks', items: C('blush stars freckles hearts rainbow daisies whiskers gems flutter tiger'), paint: 'two', off: 1 },
  { id: 'top', items: C('blouse hoodie tee sailor varsity tank knit ruffle hero knot bell peplum ballet shirt'), paint: 'all', off: 1 },
  { id: 'bottom', items: C('tiers shorts tutu jeans pleats dungarees mermaid bloom wides midi leggings joggers'), paint: 'all', off: 1 },
  { id: 'dress', items: C('petal sun ball leaf frost shirty wrap pyjama'), paint: 'all', off: 1 },
  { id: 'jacket', items: C('denim cape cardigan rain cloak vest bolero blazer'), paint: 'all', off: 1 },
  { id: 'shoes', items: C('sneaker boot jane skates bunny ballet hightop sandals'), paint: 'all', off: 1 },
  { id: 'socks', items: C('knee tights ankle warmers over'), paint: 'all', off: 1 },
  { id: 'hat', items: C('bow ears crown unicorn beret blossoms bunny wizard sunhat beanie cap phones'), paint: 'all', off: 1 },
  { id: 'glasses', items: C('round love cat shades'), paint: 'two', off: 1 },
  { id: 'neck', items: C('scarf beads bowtie locket bandana'), paint: 'all', off: 1 },
  { id: 'wear', items: C('wings bag feather pack dragon guitar'), paint: 'all', off: 1 },
  { id: 'hold', items: C('wand balloon cone posy teddy lolly'), paint: 'all', off: 1 },
];
export const CAT = Object.fromEntries(CATS.map(c => [c.id, c]));
// colour pairs that look good together: main, trim, pattern
const W = PAINTS, MIXES = [
  [8, 0, 'hearts'], [14, 2, 'stars'], [2, 6, 'dots'], [15, 7, ''], [10, 1, 'stars'], [5, 1, 'flowers'], [16, 2, ''], [0, 13, 'gingham'], [7, 2, 'dots'], [12, 15, 'stars'], [1, 5, 'flowers'], [17, 0, 'gingham'],
  [9, 11, 'hearts'], [3, 6, 'stripes'], [13, 0, 'stripes'], [0, 7, 'hearts'], [6, 2, ''], [11, 8, 'dots'], [14, 0, 'confetti'], [19, 7, 'flowers'], [4, 14, ''], [8, 10, 'stripes'], [15, 1, 'confetti'], [0, 10, 'stars'], [2, 13, 'gingham'], [18, 1, 'dots'], [12, 3, 'confetti'], [7, 15, '']];
const HAIRS = [[8, 6], [13, 16], [0, 0], [10, 7], [2, 2], [6, 11], [16, 13], [4, 6], [1, 9], [11, 12], [15, 16], [0, 14], [7, 10], [17, 16], [5, 5], [9, 8], [18, 12], [3, 3], [12, 11], [14, 10]];
const IRIS = ['#3fae6a', '#3d8fd6', '#d98324', '#8a5bd0', '#c2479f', '#2f9fb3', '#8a5a3c', '#6a8f3c', '#e0566a', '#4a5a8a'];
const LIPS = ['#d9466f', '#c0392f', '#ff7f9f', '#9a4fc0'], BROW = [null, '#43384f', '#a0673f', '#a684ea'];
const SHAPES = { shoes: 'plain', hold: 'plain', wear: 'plain', neck: 'soft', glasses: 'plain', cheeks: 'plain' };
export const COLORS = {}; // a pack's own colours for its pieces: category:id -> four of [main, trim, pattern]
export function version(cat, i, v, name) { // i: item number, v: 0 to 3
  const c = CAT[cat], id = name || c.items[i], own = COLORS[cat + ':' + id]?.[v % COLORS[cat + ':' + id].length]; if (own && c.paint !== 'hair') return { id, a: own[0], b: own[1] || own[0], p: own[2] || '' };
  if (c.paint === 'hair') { const [a, b] = HAIRS[(i * 3 + v * 7 + (cat === 'back' ? 4 : 0)) % HAIRS.length]; return { id, a: HAIR_PAINTS[a], b: HAIR_PAINTS[b], p: '' }; }
  if (cat === 'eyes') { const a = IRIS[(i + v * 3) % IRIS.length]; return { id, a, b: v === 3 && i % 2 ? IRIS[(i + 5) % IRIS.length] : a }; }
  if (cat === 'mouth') return { id, a: LIPS[v] }; if (cat === 'brows') return { id, a: BROW[v] };
  const [a, b, p] = MIXES[(i * 5 + v * 9 + cat.length * 3) % MIXES.length];
  const skip = SHAPES[cat] === 'plain' || (SHAPES[cat] === 'soft' && v % 2) || ['mermaid', 'vest', 'denim', 'crown', 'unicorn', 'blossoms'].includes(id);
  let m = a; if (['hold', 'cheeks', 'glasses'].includes(cat) && a === 0) m = 7; if (cat === 'neck' && ['beads', 'locket'].includes(id)) m = a || 2;
  return { id, a: W[m], b: W[b === m ? (b + 5) % 20 : b], p: skip ? '' : p };
}
export const versionsOf = c => c.one && c.id !== 'brows' ? 1 : c.id === 'people' ? 1 : 4;
// the shelf order: every piece once in its first colours, then again in the next, so new things keep coming
export const shelf = cat => { const c = CAT[cat], out = []; if (cat === 'people') return []; const all = c.items.map((id, i) => i), packed = all.filter(i => c.items[i].includes('.')).reverse(), base = all.length - packed.length, turns = c.id === 'mouth' ? 1 : 4;
  for (let v = 0; v < turns; v++) for (const i of packed) out.push(version(cat, i, v)); // newest pack first
  for (let v = 0; v < turns; v++) for (let i = 0; i < base; i++) out.push(version(cat, (i + v * 2) % base, v)); return out; };
const pick = a => a[Math.floor(Math.random() * a.length)];
export function surprise(look, locks = {}, only) {
  const n = structuredClone(look), want = id => only ? id === only : !locks[id];
  const any = id => version(id, Math.floor(Math.random() * CAT[id].items.length), Math.floor(Math.random() * 4));
  const hue = MIXES[Math.floor(Math.random() * MIXES.length)];
  const tint = p => { if (!only && Math.random() < .45) { p.a = W[hue[0]]; p.b = W[hue[1]]; } return p; };
  if (only === 'people') { n.skin = pick(SKINS.slice(0, 12)); return n; }
  const hair = want('bangs') && want('back') || only === 'bangs' || only === 'back';
  if (want('bangs')) n.bangs = pick(CAT.bangs.items); if (want('back')) n.back = pick(CAT.back.items);
  if (hair) { const v = any('bangs'); n.hair = { a: v.a, b: v.b, p: Math.random() < .12 ? pick(['stars', 'hearts', 'confetti']) : '' }; }
  for (const id of ['eyes', 'brows', 'mouth']) if (want(id)) n[id] = any(id);
  if (want('brows') && !only) n.brows.a = null;
  const inDress = only ? only === 'dress' : want('dress') && !locks.top && !locks.bottom && Math.random() < .35;
  if (inDress) n.dress = tint(any('dress')); else if (want('dress') && !only) n.dress = null;
  for (const id of ['top', 'bottom', 'shoes']) if (want(id)) n[id] = tint(any(id));
  for (const [id, odds] of [['cheeks', .6], ['jacket', .35], ['socks', .7], ['hat', .6], ['glasses', .22], ['neck', .3], ['wear', .35], ['hold', .35]]) if (want(id)) n[id] = only || Math.random() < odds ? tint(any(id)) : null;
  if ((only === 'top' || only === 'bottom')) n.dress = null;
  return n;
}
const c = (id, a, b, p = '') => ({ id, a, b, p });
// the people who live on the street
export const STREET = [
  { size: 'child', skin: '#ffe0cc', hair: { a: '#f58b4c', b: '#f2cf74', p: '' }, bangs: 'choppy', back: 'tails', eyes: c('round', '#3fae6a', '#3fae6a'), brows: { id: 'up', a: null }, mouth: { id: 'grin', a: '#d9466f' }, cheeks: c('freckles', '#a0673f', '#ffd24a'), top: c('blouse', '#ffffff', '#ff6f9f', 'hearts'), bottom: c('tiers', '#6fdcd0', '#ffd24a'), socks: c('knee', '#ffffff', '#ff6f9f', 'stripes'), shoes: c('sneaker', '#ff6f9f', '#2fa79a') },
  { size: 'teen', skin: '#8f5636', hair: { a: '#4a2c2a', b: '#4a2c2a', p: '' }, bangs: 'curls', back: 'puffs', eyes: c('star', '#d98324', '#d98324'), brows: { id: 'soft', a: null }, mouth: { id: 'smile', a: '#d9466f' }, cheeks: c('stars', '#ffd24a', '#ff6f9f'), top: c('tee', '#fff1c9', '#ff6f61', 'stars'), bottom: c('pleats', '#ff6f61', '#ffd24a'), jacket: c('denim', '#4f8fe0', '#fff1c9'), shoes: c('boot', '#6c4fc0', '#ffb02e') },
  { size: 'teen', skin: '#fbd2b6', hair: { a: '#a684ea', b: '#6fdcd8', p: '' }, bangs: 'wispy', back: 'long', eyes: c('kitty', '#c2479f', '#c2479f'), brows: { id: 'soft', a: null }, mouth: { id: 'cat', a: '#d9466f' }, cheeks: c('whiskers', '#43384f', '#ff6f9f'), top: c('hoodie', '#6fdcd0', '#ffaecd'), bottom: c('shorts', '#6c4fc0', '#fff1c9'), socks: c('knee', '#ffffff', '#a684ea', 'stripes'), shoes: c('hightop', '#ffd24a', '#ff6f9f'), hat: c('ears', '#a684ea', '#ffaecd') },
  { size: 'child', skin: '#dda074', hair: { a: '#6a3f35', b: '#6a3f35', p: '' }, bangs: 'tousle', back: 'short', eyes: c('soft', '#3d8fd6', '#3d8fd6'), brows: { id: 'bold', a: null }, mouth: { id: 'open', a: '#d9466f' }, top: c('hero', '#ffb02e', '#e5404f'), bottom: c('joggers', '#3b3f8f', '#8fd6f2'), jacket: c('cape', '#e5404f', '#ffd24a', 'stars'), shoes: c('boot', '#2fa79a', '#ffd24a') },
  { size: 'adult', skin: '#bd7b50', hair: { a: '#2f2633', b: '#5f5fd0', p: '' }, bangs: 'swoop', back: 'braid', eyes: c('soft', '#6a8f3c', '#6a8f3c'), brows: { id: 'arch', a: null }, mouth: { id: 'lips', a: '#c0392f' }, top: c('blouse', '#ffffff', '#ff8a4c', 'flowers'), bottom: c('wides', '#2fa79a', '#fff1c9'), shoes: c('jane', '#a0673f', '#fff1c9'), hat: c('beret', '#ff8a4c', '#fff1c9'), glasses: c('round', '#e5404f', '#ffffff'), wear: c('bag', '#ffd24a', '#a0673f') },
  { size: 'adult', skin: '#f4bd94', hair: { a: '#ff6f9f', b: '#fbeec2', p: '' }, bangs: 'choppy', back: 'bob', eyes: c('heart', '#2f9fb3', '#2f9fb3'), brows: { id: 'soft', a: null }, mouth: { id: 'smile', a: '#d9466f' }, cheeks: c('hearts', '#ff6f9f', '#ffd24a'), dress: c('petal', '#8fd6f2', '#fff1c9', 'confetti'), top: c('blouse', '#ffaecd', '#ffffff', 'dots'), bottom: c('tutu', '#ffaecd', '#ffffff'), socks: c('tights', '#ffffff', '#ffaecd'), shoes: c('ballet', '#ff6f9f', '#fff1c9'), hat: c('crown', '#ffd24a', '#ff6f9f'), wear: c('wings', '#d9a6f2', '#6fdcd0') },
];
const NONE = { cheeks: null, top: null, bottom: null, dress: null, jacket: null, socks: null, shoes: null, hat: null, glasses: null, neck: null, wear: null, hold: null };
for (const s of STREET) for (const k in NONE) s[k] ??= null;
// make anything read from a save safe to draw
export function tidy(l) {
  const base = structuredClone(STREET[0]), hex = (v, d) => /^#[0-9a-f]{6}$/i.test(v) ? v : d, pat = p => PATTERN_IDS.includes(p) ? p : '';
  if (!l || typeof l !== 'object') return base;
  const o = { size: CAT.people.items.includes(l.size) ? l.size : 'child', skin: hex(l.skin, base.skin), hair: { a: hex(l.hair?.a, '#6a3f35'), b: hex(l.hair?.b, hex(l.hair?.a, '#6a3f35')), p: pat(l.hair?.p) } };
  for (const c of CATS) { if (c.id === 'people') continue; const v = l[c.id], packed = i => typeof i === 'string' && /^[a-z0-9]{1,20}\.[a-z0-9]{1,20}$/.test(i); // pack pieces are named pack.piece and are always kept
    if (c.paint === 'hair') { o[c.id] = c.items.includes(v) || packed(v) ? v : base[c.id]; continue; }
    if (!v || !(c.items.includes(v.id) || packed(v.id))) { o[c.id] = c.off ? null : base[c.id]; continue; }
    o[c.id] = c.one ? { id: v.id, a: hex(v.a, null) } : { id: v.id, a: hex(v.a, '#ffaecd'), b: hex(v.b, '#ffffff'), ...(c.paint === 'all' ? { p: pat(v.p) } : {}) }; }
  return o;
}
