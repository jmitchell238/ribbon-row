// Puts a person together from a look (a short recipe) and paints it on a canvas.
import { P, sym, mir, ring, star, heart, path, brush, oval, mix, ink, dusk, makeFit, Pen, sizeOf } from './rig.js';
import * as C from './pieces.js';
import './clothes.js';
import { HOLDS } from './extras.js';
import { EYES, MOUTHS, CHEEKS, BROWS, GLASSES, drawEye } from './face.js';

const SKIN_BODY = sym('0,-44! 14,-44! 14,-12 22,1 44,10 50,24 42,48 34,92 33,124 44,164 51,196 51,240 42,326 44,368 34,430 33,466! 13,466! 13,430 9,368 11,326 6,250 1,210!');
const SKIN_TORSO = SKIN_BODY.filter(p => p.y < 200);
const UNDER = [['#ffffff', sym('0,40! 22,30 26,6! 34,8! 42,48! 34,92 33,124 46,170! 50,206! 30,214 2,210!')]];
const HANDS = {
  relax: [['skin', '-8,-5! 9,-5! 12,8 13,20 11,31 5,38 -2,37 -7,30 -9,18'], ['line', '4,24 4,37'], ['line', '-2,24 -1.5,36'], ['skin', '-7,0! -15,10 -16,22 -11,26 -7,18 -2,10']],
  hip: [['skin', '-8,-5! 9,-5! 13,8 14,20 11,29 4,33 -4,31 -9,20'], ['line', '5,20 5,31'], ['line', '-1,20 -1,31'], ['skin', '-7,-1! -15,6 -17,15 -12,18 -6,13 -1,8']],
  fist: [['skin', '-8,-5! 9,-5! 13,6 14,17 9,26 -3,27 -11,20 -11,7'], ['line', '4,15 5,26'], ['line', '-3,15 -3,26'], ['skin', '-10,4 0,2 8,6 8,12 -2,13 -10,13']],
  open: [['fingers', [[-7, 14, -13, 37], [-2, 16, -4, 43], [4, 16, 5, 42], [9, 13, 14, 35], [8, 8, 21, 17]]], ['palm', '-8,-5! 9,-5! 13,8 13,20 6,25 -5,25 -11,18 -10,6']],
  peace: [['fingers', [[-3, 16, -10, 43], [4, 16, 9, 43]]], ['palm', '-8,-5! 9,-5! 14,8 14,20 7,26 -5,26 -11,18 -10,6'], ['line', '-9,13 -1,10 9,14'], ['line', '4,13 5,19 11,20']],
};
const HAND = { rest: 'relax', out: 'relax', sass: 'relax', hip: 'hip', shy: 'hip', wave: 'open', cheer: 'open', peace: 'peace', carry: 'fist', raise: 'fist' };
const RAISED = ['wave', 'peace', 'cheer', 'carry', 'sass', 'raise'];
const HAND_SIZE = 1.24;
// whole-body poses: [left arm, right arm, sway, shoulder tilt, head tilt]
export const POSES = {
  easy: ['rest', 'rest', 4, .03, 3], hip: ['hip', 'rest', -8, -.05, -4], wave: ['rest', 'wave', 5, .04, 4], peace: ['rest', 'peace', 7, .05, 5],
  cheer: ['cheer', 'cheer', 0, 0, 0], twirl: ['out', 'out', 6, .03, 5], proud: ['hip', 'hip', 0, 0, -3], shy: ['shy', 'shy', -5, -.02, 7], sass: ['hip', 'sass', -10, -.06, -6], star: ['wave', 'cheer', 8, .06, 6],
};
const id = p => p;
// A look can name a piece from a pack that isn't loaded. It is kept in the save and simply not drawn.
const KNOWN = { top: C.TOPS, bottom: C.BOTTOMS, dress: C.DRESSES, jacket: C.JACKETS, shoes: C.SHOES, socks: C.SOCKS, hat: C.HATS, glasses: GLASSES, neck: C.EXTRAS, wear: C.EXTRAS, hold: HOLDS, cheeks: CHEEKS };
function drawable(k) { let o = k; for (const c in KNOWN) if (o[c] && !KNOWN[c][o[c].id]) o = { ...o, [c]: null }; if (!C.BANGS[o.bangs]) o = { ...o, bangs: 'choppy' }; if (!C.BACKS[o.back]) o = { ...o, back: 'bob' }; if (!EYES[o.eyes.id]) o = { ...o, eyes: { ...o.eyes, id: 'round' } }; if (!MOUTHS[o.mouth.id]) o = { ...o, mouth: { id: 'smile' } }; if (!BROWS[o.brows.id]) o = { ...o, brows: { id: 'soft' } }; return o; }
// where the hand that holds things is, measured like measure()
export function handAt(k, sit) { const p = makeFit(k.size, { sit }).arm(1, 'carry')({ x: 0, y: 163 }); return [p.x, p.y]; }

// paint a list of parts through a fit function. col = {a: main, b: trim, p: pattern}
export function paint(n, parts, fit, col, o = {}) {
  const main = col.a, trim = col.b || col.a, pat = n.pat(col.p, trim, main);
  for (let i = 0; i < parts.length;) {
    const [r, raw, w] = parts[i++], pts = P(raw).map(fit);
    if (r === 'l' || r === 'd') { n.fill(brush(pts, w || 2.6), ink(main)); continue; }
    if (r === 'k' && !o.skin) continue;
    const from = i; while (i < parts.length && 'shd'.includes(parts[i][0])) i++;
    const to = i, tone = r === 'm' ? main : r === 't' ? trim : r === 'k' ? o.skin : r, small = r[0] === '#' || r === 't';
    n.area(pts, { fill: r === 'm' && o.fill ? o.fill : tone, tone, pat: r === 'm' ? pat : null, patA: o.patA, w: o.w || (small ? 2.6 : 3.2), off: small ? [-3, -3] : [-7, -6],
      inside: to > from ? () => { for (let j = from; j < to; j++) { const [k, q, kw] = parts[j], e = P(q).map(fit); if (k === 's') n.fill(path(e), dusk(tone), .5); else if (k === 'h') n.fill(path(e), mix(tone, '#ffffff', .62), .52); else n.fill(brush(e, kw || 2.6), ink(tone), .8); } } : null });
  }
}

const faceShape = { child: sym('0,-112 60,-98 95,-50 98,8 88,50 62,82 26,101 0,106'), teen: sym('0,-112 60,-98 95,-50 97,8 86,52 60,86 25,106 0,111'), adult: sym('0,-112 60,-98 94,-50 95,8 83,54 57,90 24,112 0,118') };
const jaw = { child: 0, teen: 2, adult: 5 };
export function head(n, k, part, face = {}) { // part: 'back' | 'front' | 'top'
  const { skin, hair, size } = k, line = mix(skin, '#5a1f3f', .66), bk = C.BACKS[k.back], bg = C.BANGS[k.bangs], tips = hair.b !== hair.a ? hair.b : null;
  const lit = mix(hair.a, '#ffffff', .12), deep = mix(hair.a, dusk(hair.a), .55);
  const fill = y => n.grad(tips ? [[0, deep], [.4, hair.a], [.58, hair.a], [1, tips]] : [[0, deep], [.5, hair.a], [1, lit]], -130, y), hc = { a: hair.a, b: tips || '#ff7fa8', p: hair.p };
  if (part === 'back') return paint(n, bk.art, id, hc, { fill: fill(bk.reach), patA: .7 });
  if (part === 'front') return bk.front && paint(n, bk.front, id, hc, { fill: fill(bk.reach), patA: .7 });
  for (const s of [-1, 1]) { n.area(P('90,4! 104,0 112,14 106,36 92,42!').map(p => ({ ...p, x: p.x * s })), { fill: skin, line, w: 3, off: [-3, -3] }); n.fill(brush(P('98,12 104,18 98,30').map(p => ({ ...p, x: p.x * s })), 2.6), line); }
  const pts = faceShape[size], fp = path(pts), j = jaw[size];
  n.fill(fp, skin);
  n.clip(fp, () => {
    n.fill(n.around(path(pts.map(p => ({ ...p, x: p.x * .95 - 3, y: p.y - 7 })))), dusk(skin), .5, 'evenodd');
    n.fill(path(P(bg.art[0][1]).map(p => ({ ...p, x: p.x + 1, y: p.y + 11 }))), dusk(skin), .75);
    const ch = k.cheeks && CHEEKS[k.cheeks.id], c = k.cheeks?.id === 'blush' ? k.cheeks.a : '#ff4f74', strong = (k.cheeks?.id === 'blush' ? .72 : .5) + (face.shy ? .3 : 0);
    for (const s of [-1, 1]) { n.fill(oval(68 * s, 55 + j, 17, 10), mix(skin, c, .55), Math.min(1, strong)); for (const q of [`${61 * s},58 ${64 * s},51`, `${68 * s},59 ${71 * s},52`, `${75 * s},58 ${78 * s},51`]) n.fill(brush(P(q).map(p => ({ ...p, y: p.y + j })), 2.2), mix(skin, mix(c, '#7a1040', .3), .6), .55); }
    ch?.(n, k.cheeks, skin);
  });
  n.line(fp, line, 3.2);
  n.fill(brush(P('-3,51 1,55 5,53').map(p => ({ ...p, y: p.y + j * .6 })), 3), line);
  n.at(0, j, 0, 1, 1, () => MOUTHS[face.mouth || k.mouth.id](n, mix(skin, '#4a1030', .78), k.mouth.a || mix(skin, '#d23a63', .62)));
  const closed = s => face.closed === true || face.closed === s || k.eyes.closed === s || EYES[k.eyes.id].closed;
  for (const s of [-1, 1]) drawEye(n, s, face.eyes ? { ...EYES[face.eyes] } : EYES[k.eyes.id], s < 0 ? k.eyes.a : k.eyes.b || k.eyes.a, skin, hair.a, closed(s), size);
  paint(n, bg.art, id, hc, { fill: n.grad([[0, lit], [.55, hair.a], [1, hair.a]], -140, 30), patA: .7 });
  const bd = BROWS[face.brows || k.brows.id];
  for (const s of [-1, 1]) n.fill(brush(P(bd[0]).map(p => ({ x: (p.x + 47) * s, y: p.y - 27 })), bd[1]), k.brows.a || mix(hair.a, '#3b1640', .62));
  if (k.glasses) GLASSES[k.glasses.id](n, k.glasses);
  if (k.hat) paint(n, C.HATS[k.hat.id].art, id, k.hat);
}

export function measure(look, pose, sit) {
  const k = drawable(look), z = sizeOf(k.size, sit), up = POSES[pose || 'easy'].some(a => a === 'cheer') ? 20 : 0;
  const top = Math.max(k.hat ? C.HATS[k.hat.id].top || 150 : 0, k.back === 'afro' ? 222 : k.back === 'pony' ? 222 : k.back === 'buns' ? 196 : k.back === 'puffs' ? 196 : k.bangs === 'tousle' ? 186 : 152) + up;
  return { foot: z.y[8] + 2, hip: z.y[4] + 8, head: z.chin - 104 * z.head, top: z.chin - 104 * z.head - top * z.head };
}
// a held thing needs a hand to hold it
const posed = (k, pose, held) => { const p = [...POSES[pose || 'easy']]; if (k.hold || held) p[1] = ['wave', 'cheer'].includes(p[1]) ? 'raise' : 'carry'; return p; };

// origin: middle of the neck. Feet are at measure(k).foot
export function figure(ctx, look, { pose, face, sit, held } = {}) { // held(pen): paints something picked up in a scene, around the middle of the hand
  const k = drawable(look), n = new Pen(ctx), [la, ra, sway, tilt, turn] = posed(k, pose, held), fit = makeFit(k.size, { sway, tilt, sit }), { body, z } = fit, skinLine = mix(k.skin, '#5a1f3f', .66);
  const top = !k.dress && k.top && C.TOPS[k.top.id], bot = !k.dress && k.bottom && C.BOTTOMS[k.bottom.id], dress = k.dress && C.DRESSES[k.dress.id], jk = k.jacket && C.JACKETS[k.jacket.id], fin = (bot || dress)?.fin;
  const P2 = (parts, col) => parts && paint(n, parts, body, col, { skin: k.skin });
  const ex = (layer, part = 'art') => { for (const e of [k.neck, k.wear]) if (e) { const x = C.EXTRAS[e.id]; if (part === 'back' ? x.back : x.layer === layer) P2(x[part], e); } };
  const hx = body({ x: 0, y: -20 }).x, hy = z.chin - 104 * z.head;
  const hd = part => n.at(hx, hy, 0, 1, 1, () => n.at(0, 110, turn, 1, 1, () => n.at(0, -110, 0, z.head, z.head, () => head(n, k, part, face))));
  ex('back'); ex('', 'back'); if (jk?.back) P2(jk.back, k.jacket); hd('back');
  const bp = (bot?.fin ? SKIN_TORSO : SKIN_BODY).map(body), bd = path(bp), low = (dress || bot)?.main;
  n.fill(bd, k.skin);
  n.clip(bd, () => {
    n.fill(n.around(path(bp.map(p => ({ ...p, x: p.x - 6 })))), dusk(k.skin), .55, 'evenodd');
    n.fill(path(P('-30,-60! 30,-60! 20,-6 0,6 -20,-6').map(body)), dusk(k.skin), .85);
    low?.forEach(p => p[0] === 'm' && n.fill(path(P(p[1]).map(q => body({ ...q, y: q.y + 13 }))), dusk(k.skin), .8));
  });
  n.line(bd, skinLine, 3.2);
  for (const q of ['-32,326 -26,331 -20,327', '32,326 26,331 20,327', '-24,16 -14,20 -5,19', '24,16 14,20 5,19']) n.fill(brush(P(q).map(body), 2.4), skinLine);
  paint(n, UNDER, body, { a: '#ffffff', b: '#ffffff' });
  const tallShoe = ['boot', 'hightop', 'skates'].includes(k.shoes?.id);
  if (!fin) { if (k.socks && !(tallShoe && ['ankle', 'warmers'].includes(k.socks.id))) P2(C.SOCKS[k.socks.id].main, k.socks); if (k.shoes) P2(C.SHOES[k.shoes.id].main, k.shoes); if (k.socks?.id === 'warmers' && !tallShoe) P2(C.SOCKS.warmers.main, k.socks); }
  if (top && (top.tuck || bot?.bib)) P2(top.main, k.top);
  if (bot) P2(bot.main, k.bottom);
  if (top && !(top.tuck || bot?.bib)) P2(top.main, k.top);
  if (dress) P2(dress.main, k.dress);
  if (jk?.main) P2(jk.main, k.jacket);
  const arm = side => {
    const ps = side < 0 ? la : ra, a = fit.arm(side, ps), hand = HANDS[HAND[ps]], H = p => a({ ...p, x: p.x * HAND_SIZE, y: 146 + (p.y > 0 ? p.y * HAND_SIZE : p.y) });
    const sk = (pts, w = 3) => n.area(pts, { fill: k.skin, line: skinLine, w, off: [-4, -3] });
    if (side > 0 && (held || k.hold)) { const c = H({ x: 0, y: 14 }); n.at(c.x, c.y, 0, 1.15, 1.15, () => held ? held(n) : paint(n, HOLDS[k.hold.id], id, k.hold)); }
    for (const [r, v] of hand) {
      if (r === 'skin') sk(P(v).map(H), 2.8); else if (r === 'line') n.fill(brush(P(v).map(H), 2), skinLine); else if (r === 'palm') n.fill(path(P(v).map(H)), k.skin);
      else { const fw = 8.4 * z.armW * HAND_SIZE, seg = v.map(([x1, y1, x2, y2]) => { const A = H({ x: x1, y: y1 }), B = H({ x: x2, y: y2 }), o = new Path2D(); o.moveTo(A.x, A.y); o.lineTo(B.x, B.y); return o; }); n.line(path(P(hand.find(q => q[0] === 'palm')[1]).map(H)), skinLine, 5.6); for (const s of seg) { n.line(s, skinLine, fw + 5.2); n.line(s, k.skin, fw); } }
    }
    const t = dress || top, tc = k.dress || k.top, long = s => s && s.some(([, q]) => P(q).some(p => p.y > 125));
    if (!(long(jk?.sleeve) || long(t?.sleeve))) sk(P('-12,4! -11,-9 2,-13 13,-7 14,14 13,50 11.5,76 10.5,100 9,146! -8,146! -10.5,104 -11,76 -12,40').map(a));
    if (t?.sleeve && !jk?.sleeve) paint(n, t.sleeve, a, tc); if (jk?.sleeve) paint(n, jk.sleeve, a, k.jacket);
  };
  const up = s => RAISED.includes(s < 0 ? la : ra);
  [-1, 1].filter(s => !up(s)).forEach(arm);
  ex('neck'); if (jk?.over) P2(jk.over, k.jacket); ex('over');
  hd('front'); hd('top'); [-1, 1].filter(up).forEach(arm);
}

// ---- closet pictures: one piece by itself, in a 200 x 200 square
const BOX = { top: [0, 72, 1], bottom: [0, 190, 1], dress: [0, 160, .62], jacket: [0, 80, .9], socks: [0, 400, 1.15], shoes: [0, 442, 1.5], neck: [0, 36, 1.35], wear: [0, 74, .5], hold: [0, -50, .86] };
export const BOXES = {}; // a pack's own framing on the shelf: category:id -> [x, y, scale]
const SPECIAL = { bottom: { wides: [0, 284, .52], jeans: [0, 284, .52], leggings: [0, 284, .52], dungarees: [0, 220, .43], joggers: [0, 284, .52], midi: [0, 255, .66], mermaid: [0, 296, .52] }, dress: { ball: [0, 246, .38], wrap: [0, 200, .46], pyjama: [0, 222, .42], shirty: [0, 128, .7], frost: [0, 138, .66] }, jacket: { cape: [0, 168, .5], cloak: [0, 232, .38], cardigan: [0, 104, .8], rain: [0, 112, .62] }, socks: { knee: [0, 400, 1.2], tights: [0, 330, .64], over: [0, 360, .84] }, shoes: { boot: [0, 436, 1.4], skates: [0, 440, 1.5] }, hold: { balloon: [0, -94, .66], teddy: [0, -4, 1.1] }, wear: { bag: [14, 104, .82], pack: [0, 76, .95], guitar: [16, 126, .76], wings: [0, 68, .52] } };
const plain = (o = {}) => ({ size: 'child', skin: '#f8d9c4', hair: { a: '#b58fb0', b: '#b58fb0', p: '' }, bangs: 'sleek', back: 'short', eyes: { id: 'round', a: '#9a86b8' }, brows: { id: 'soft' }, mouth: { id: 'smile' }, ...o });
// the two halves of a hairdo: 'bangs' is her face with the back hair left pale, 'back' is her head seen from behind
export function halves(ctx, k, side, ghost) { const n = new Pen(ctx), o = drawable(k);
  if (side !== 'back') { head(n, { ...o, hair: ghost }, 'back'); head(n, o, 'front'); head(n, o, 'top'); return; }
  head(n, o, 'back'); const a = o.hair.a; n.area(P('0,-142 62,-134 112,-92 126,-22 116,44 84,96 40,118 0,122 -40,118 -84,96 -116,44 -126,-22 -112,-92 -62,-134'), { fill: a, line: ink(a), w: 3.2, shade: .7, off: [-12, -10] });
  for (const q of ['4,-138 -40,-60 -62,20 -52,92', '4,-138 46,-60 66,20 56,92', '4,-138 -6,-40 -4,40 4,104', '-20,-132 -78,-80 -100,-10', '28,-132 84,-80 104,-10']) n.fill(brush(P(q), 4.5), ink(a), .55); n.fill(brush(P('-92,-66 -50,-82 0,-86 46,-84'), 15), '#ffffff', .3); }
// a tress with a bow: its length takes the main colour, its end the colour of the tips
export function lock(ctx, a, b, on) { const n = new Pen(ctx), pale = '#eee2ec', A = on === 'a' ? a : pale, B = on === 'b' ? b : pale; ctx.save(); ctx.translate(50, 50);
  n.area(P('-13,-30! 13,-30! 27,-8 24,14! 10,8 0,16 -11,8 -25,14! -27,-8'), { fill: A, line: ink(A), w: 2.6, shade: .8, off: [-5, -4] }); n.area(P('-25,13! -11,8 0,16 10,8 24,13! 18,34 2,47! -3,38! -15,42! -14,32! -24,30!'), { fill: B, line: ink(B), w: 2.6, shade: .8, off: [-5, -4] });
  n.fill(brush(P('-3,-26 -9,-8 -8,6'), 3), ink(A), .5); n.fill(brush(P('7,-26 14,-8 13,5'), 3), ink(A), .5); n.fill(brush(P('-3,20 -2,30 -5,36'), 3), ink(B), .5); n.fill(brush(P('-17,-14 -19,-4 -18,2'), 5), '#ffffff', .6);
  for (const s of [-1, 1]) n.area(P(`0,-34! ${s * 14},-46 ${s * 29},-42 ${s * 28},-28 ${s * 13},-27`), { fill: '#ffd24a', line: ink('#ffd24a'), w: 2.4, shade: .6, off: [-3, -3] }); n.area(P('-6,-38 0,-41 6,-38 7,-32 0,-29 -7,-32'), { fill: '#ffd24a', line: ink('#ffd24a'), w: 2.4, shade: 0 }); ctx.restore(); }
export function tile(ctx, cat, v) {
  const n = new Pen(ctx), at = ([x, y, s], f) => n.at(100, 100, 0, s, s, () => n.at(-x, -y, 0, 1, 1, f));
  if (['bangs', 'back'].includes(cat)) { const k = plain({ hair: v, [cat]: v.id, ...(cat === 'bangs' ? { back: 'short' } : { bangs: 'sleek' }) }); return at(cat === 'bangs' ? [0, -12, .68] : ({ long: [0, 70, .4], braids: [0, 74, .42], braid: [0, 70, .42], afro: [0, -40, .5], wavy: [0, 28, .52], tails: [0, 14, .5], pony: [30, -30, .52], puffs: [0, -34, .52], curly: [0, 6, .56] }[v.id] || [0, -24, .6]), () => { head(n, k, 'back'); head(n, k, 'front'); head(n, k, 'top'); }); }
  if (cat === 'hat') return at(BOXES[cat + ':' + v.id] || [0, { ears: -140, bow: -110, wizard: -165, bunny: -150, unicorn: -140, phones: -60, sunhat: -118 }[v.id] || -124, { sunhat: .5, wizard: .5, bunny: .7, beret: .64, phones: .62, unicorn: .8, bow: .9, crown: 1 }[v.id] || .7], () => n.at(v.id === 'bow' ? -62 : 0, v.id === 'bow' ? 20 : 0, 0, 1, 1, () => paint(n, C.HATS[v.id].art, id, v)));
  if (['eyes', 'brows', 'mouth', 'cheeks', 'glasses'].includes(cat)) { const k = plain({ [cat]: v }); return at({ eyes: [0, 20, .98], brows: [0, 0, 1.3], mouth: [0, 76, 2.2], cheeks: [0, 46, 1.02], glasses: [0, 22, .92] }[cat], () => { n.area(faceShape.child, { fill: k.skin, line: mix(k.skin, '#5a1f3f', .5), shade: .4 }); if (cat === 'mouth') return MOUTHS[v.id](n, '#6b2a44', v.a); if (cat !== 'eyes') for (const s of [-1, 1]) drawEye(n, s, EYES.round, '#b3a4c6', k.skin, '#8d6f9a', false, 'child'); if (cat === 'eyes') for (const s of [-1, 1]) drawEye(n, s, EYES[v.id], s < 0 ? v.a : v.b, k.skin, '#5a3b62', EYES[v.id].closed, 'child'); if (cat === 'cheeks') CHEEKS[v.id](n, v, k.skin); if (cat === 'cheeks' && v.id === 'blush') for (const s of [-1, 1]) n.fill(oval(66 * s, 56, 19, 12), v.a, .7); if (cat === 'glasses') GLASSES[v.id](n, v); if (cat === 'brows') for (const s of [-1, 1]) n.fill(brush(P(BROWS[v.id][0]).map(p => ({ x: (p.x + 47) * s, y: p.y - 29 })), BROWS[v.id][1] * 1.3), v.a || '#6b4a75'); }); }
  const box = BOXES[cat + ':' + v.id] || SPECIAL[cat]?.[v.id] || BOX[cat], fit = makeFit('teen'), G = { top: C.TOPS, bottom: C.BOTTOMS, dress: C.DRESSES, jacket: C.JACKETS, socks: C.SOCKS, shoes: C.SHOES, neck: C.EXTRAS, wear: C.EXTRAS, hold: HOLDS }[cat][v.id];
  at(box, () => { if (cat === 'hold') return paint(n, G, id, v); if (G.back) paint(n, G.back, fit.body, v); else if (cat === 'jacket') n.area(sym('0,4! 30,2 44,12! 42,60 40,116! 0,120!').map(fit.body), { fill: dusk(mix(v.a, '#3b1640', .18)), w: 2.6, shade: 0 }); if (G.main || G.art) paint(n, G.main || G.art, fit.body, v); if (G.sleeve) for (const s of [-1, 1]) paint(n, G.sleeve, fit.arm(s, 'rest'), v); if (G.over) paint(n, G.over, fit.body, v); });
}
