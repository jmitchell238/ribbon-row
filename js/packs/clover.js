// The clover pack, for St. Patrick's Day: 11 pieces to wear or hold, a photo backdrop and 4 things for the places.
import { P, path, sym, ring, puff, star, heart, oval, mix, ink, Pen } from '../art/rig.js';
import { pts, rr, A, H, at, soft, tree, fence, skyFill, cloud, ground } from '../paintbox.js';
import { rainbow } from '../backdrops.js';
import { TOPS } from '../art/pieces.js';
const GOLD = '#ffd24a', LEAF = '#4fae62', BOW = ['#ff6f61', '#ffb02e', '#ffe36b', '#6bc77f', '#5aa9ea', '#a684ea'];
const turn = (pts, a, x, y) => pts.map(p => ({ ...p, x: x + p.x * Math.cos(a) - p.y * Math.sin(a), y: y + p.x * Math.sin(a) + p.y * Math.cos(a) }));
// a clover with three heart leaves around x, y
const leaves = (x, y, r, a = 0) => [0, 2.05, -2.05].map(q => turn(heart(0, -r * .56, r * .55), q + a, x, y));
const clover = (x, y, r, c = 't', a = 0) => [[c, turn(P(`${-r * .07},0! ${r * .07},0! ${r * .3},${r * .98} ${r * .1},${r * 1.04}!`), a, x, y)], ...leaves(x, y, r, a).map(l => [c, l])];
const pair = set => [...set.map(([r, p, w]) => [r, P(p), w]), ...set.map(([r, p, w]) => [r, P(p).map(q => ({ ...q, x: -q.x })).reverse(), w])];
const band = (x, y, r, w) => [...Array.from({ length: 11 }, (_, i) => i / 10).map(t => ({ x: x - r * Math.cos(t * Math.PI), y: y - r * Math.sin(t * Math.PI), c: t === 0 || t === 1 })), ...Array.from({ length: 11 }, (_, i) => 1 - i / 10).map(t => ({ x: x - (r - w) * Math.cos(t * Math.PI), y: y - (r - w) * Math.sin(t * Math.PI), c: t === 0 || t === 1 }))];
const arch = (x, y, r, w) => BOW.map((c, i) => [c, band(x, y, r - i * w, w)]);
const pot = (x, y, k) => [[GOLD, puff(x, y - 84 * k, 30 * k, 8, 5 * k).map(p => ({ x: x + (p.x - x) * 1.5, y: p.y }))], ...[[-26, -92], [4, -102], [28, -88]].map(([a, b]) => ['#ffe78f', ring(x + a * k, y + b * k, 13 * k)]), ['m', `${x - 46 * k},${y - 70 * k} ${x - 62 * k},${y - 36 * k} ${x - 44 * k},${y - 4 * k} ${x},${y} ${x + 44 * k},${y - 4 * k} ${x + 62 * k},${y - 36 * k} ${x + 46 * k},${y - 70 * k}`], ['h', `${x - 48 * k},${y - 46 * k} ${x - 40 * k},${y - 58 * k} ${x - 34 * k},${y - 40 * k} ${x - 42 * k},${y - 24 * k}`], ['m', `${x - 58 * k},${y - 82 * k}! ${x + 58 * k},${y - 82 * k}! ${x + 60 * k},${y - 64 * k}! ${x - 60 * k},${y - 64 * k}!`], ...clover(x, y - 32 * k, 20 * k)];
const F = (x, p, c, a = 1) => { x.globalAlpha = a; x.fillStyle = c; x.fill(typeof p === 'string' ? path(P(p)) : Array.isArray(p) ? path(p) : p); x.globalAlpha = 1; }, cl = (x, a, b, r, c, t = 0) => { F(x, turn(P(`${-r * .07},0! ${r * .07},0! ${r * .3},${r} ${r * .1},${r * 1.05}!`), t, a, b), c); leaves(a, b, r, t).forEach(l => F(x, l, c)); };
const cookie = [['#e2a661', puff(0, -38, 34, 9, 4)], ['m', puff(0, -40, 27, 9, 4)], ['h', '-18,-48 -12,-60 -4,-62 -12,-46'], ...clover(0, -39, 19)];
const plant = [...[[-26, -92, 24, -.35], [26, -94, 24, .35], [0, -116, 28, 0]].flatMap(([x, y, r, a]) => [[LEAF, `${x - 3},${y}! ${x + 3},${y}! 4,-54! -4,-54!`], ...clover(x, y, r, 'm', a)]), ['t', '-34,-56! 34,-56! 26,0! -26,0!'], ['t', '-40,-66! 40,-66! 40,-48! -40,-48!']];
const T = (x, y, w, h, art, vs, o) => ({ x, y, w, h, art, vs: vs.map(([a, b, p]) => ({ a, b, p })), ...o });

export default {
  id: 'clover', wrap: { a: '#5fc27a', b: GOLD, p: 'gingham', tag: x => cl(x, 0, -2, 30, '#2f9a55') },
  pieces: {
    hat: {
      topper: { top: 290, art: [['m', sym('0,-262 50,-262 74,-252! 66,-190 70,-108! 0,-120')], ['s', '34,-256 30,-180 34,-112 72,-106 80,-250'], ['t', sym('0,-154 40,-152 68,-146! 71,-112! 0,-124')], ['m', sym('0,-126 70,-116 118,-104 126,-88 92,-82 0,-98')], ...clover(44, -186, 32, LEAF, .3), ['#fff1c2', sym('0,-154! 17,-153! 17,-121! 0,-122!')], ['t', sym('0,-146! 9,-145! 9,-130! 0,-130!')]] },
      springs: { top: 230, art: [...pair([['l', '48,-128 60,-142 46,-152 62,-162 52,-172 66,-180', 4]]), ...clover(70, -198, 31, 'm', .2), ...clover(-70, -198, 31, 'm', -.2), ['t', '-112,-46! -104,-96 -62,-134 0,-146 62,-134 104,-96 112,-46! 98,-50! 90,-92 54,-122 0,-132 -54,-122 -90,-92 -98,-50!']] },
    },
    top: { lucky: { tuck: 0, main: [['m', sym('0,8! 26,2 50,11! 50,48! 47,100 49,150! 0,156!')], ['s', '30,60 36,100 28,160 54,160 56,60'], ['t', sym('0,140! 50,135! 50,152! 0,158!')], ['t', sym('0,24 22,16 32,0! 24,-4! 14,8 0,12')], ...clover(0, 82, 28)], sleeve: TOPS.hoodie.sleeve } },
    bottom: { clovers: { main: [['m', sym('0,122! 34,119! 62,168 78,212! 52,222 26,216 0,224!')], ['s', '22,130 42,170 50,222 84,214 70,160'], ['d', '12,140 20,180 26,214', 2.4], ['d', '-12,140 -20,180 -26,214', 2.4], ['t', sym('0,206! 26,200 52,206 74,197! 80,214! 52,226 26,220 0,227!')], ...clover(34, 178, 14), ...clover(-34, 178, 14), ['t', sym('0,122! 34,119! 37,136! 0,140!')]] } },
    dress: { rainbow: { main: [['m', sym('0,122! 34,120! 62,180 84,236! 0,250!')], ['s', '26,140 46,200 52,246 92,240 74,190'], ...['#ff6f61', '#ffb02e', '#ffe36b', '#6bc77f', '#5aa9ea', '#a684ea'].map((c, i) => [c, sym(`0,${236 + i * 11}! 44,${233 + i * 11} ${82 + i * 2.4},${223 + i * 11}! ${86 + i * 2.4},${236 + i * 11}! 44,${246 + i * 11} 0,${249 + i * 11}!`)]), ['m', sym('0,26! 24,18! 30,4! 47,10! 46,48! 37,92 35,126! 0,130!')], ['s', '22,60 26,90 20,126 40,126 50,60'], ...clover(0, 74, 21), ['t', sym('0,114! 36,111! 37,127! 0,131!')]], sleeve: [['m', '-13,8 -12,-7 4,-15 20,-7 29,14 27,34 15,45! -12,45! -20,30'], ['d', '2,45 5,34 3,24', 2.2], ['d', '10,45 16,34 17,25', 2], ['t', '-14,43! 16,43! 17,52! -15,52!']] } },
    socks: { clover: { main: pair([['m', '10,345! 44,345! 45,368 37,420 37,462! 11,462! 13,420 8,368'], ['t', '9,338! 44,338! 45,352! 8,352!'], ['t', '9,360! 45,360! 44,369! 9,369!'], ...clover(26, 396, 11)]) } },
    shoes: { buckle: { main: pair([['m', '11,462! 11,446! 24,452 38,446! 47,460 57,468 60,479! 34,485 10,482!'], ['h', '44,466 51,469 53,474 46,471'], ['m', '12,448! 8,430! 26,424 42,430! 38,448! 25,456!'], [GOLD, '15,436! 35,436! 35,452! 15,452!'], ['t', '20,440! 30,440! 30,448! 20,448!'], ['t', '10,478! 60,475! 60,486! 10,488!']]) } },
    neck: { charm: { layer: 'neck', art: [['l', '-28,0 -18,30 0,46', 3.4], ['l', '28,0 18,30 0,46', 3.4], ...clover(0, 66, 22, 'm'), ['t', ring(0, 48, 4.5)]] } },
    cheeks: { clover: (n, c) => { for (const k of [-1, 1]) { for (const l of leaves(67 * k, 56, 14)) { const d = path(l); n.fill(d, c.a); n.line(d, mix(c.a, '#3b1640', .5), 1.5); } n.fill(oval(67 * k, 56, 2.6), c.b); } } },
    hold: {
      rainbow: [['#fff1c2', '-4,30! 4,30! 4,-40! -4,-40!'], ...arch(0, -44, 62, 8), ...[-1, 1].map(s => ['m', puff(s * 42, -44, 17, 7, 5).map(p => ({ x: s * 42 + (p.x - s * 42) * 1.35, y: p.y }))]), ['t', star(0, -52, 15)]],
      pot: pot(0, 26, .78),
    },
  },
  colors: {
    'hat.topper': [['#3fa463', GOLD], ['#a684ea', '#6fdcd0', 'stars'], ['#2fa79a', '#fff1c9', 'gingham'], ['#ffaecd', '#5fc27a', 'dots']],
    'hat.springs': [['#5fc27a', GOLD], [GOLD, '#3fa463'], ['#ff6f9f', '#5fc27a', 'dots'], ['#8fd6f2', '#a684ea']],
    'top.lucky': [['#fff1c9', '#3fa463'], ['#5fc27a', '#ffffff', 'stripes'], ['#3fa463', GOLD], ['#ffaecd', '#2fa79a', 'dots']],
    'bottom.clovers': [['#3fa463', '#fff1c9', 'gingham'], ['#ffffff', '#5fc27a'], [GOLD, '#3fa463', 'dots'], ['#a684ea', '#b9f09a']],
    'dress.rainbow': [['#5fc27a', '#ffffff', 'dots'], ['#ffffff', '#3fa463'], ['#8fd6f2', '#ffffff', 'confetti'], ['#3fa463', GOLD, 'stars']],
    'socks.clover': [['#ffffff', '#3fa463'], ['#5fc27a', '#fff1c9'], [GOLD, '#3fa463'], ['#ffaecd', '#2fa79a']],
    'shoes.buckle': [['#3b3f8f', '#5fc27a'], ['#3fa463', '#fff1c9'], ['#a0673f', '#3fa463'], ['#ff6f9f', '#ffffff']],
    'neck.charm': [['#5fc27a', GOLD], [GOLD, '#ffffff'], ['#6fdcd0', '#ff6f9f'], ['#ff6f9f', GOLD]],
    'cheeks.clover': [['#4fae62', GOLD], ['#2fa79a', '#ffffff'], [GOLD, '#3fa463'], ['#ff6f9f', GOLD]],
    'hold.rainbow': [['#ffffff', GOLD], ['#ffaecd', '#ffffff'], ['#d9f5ff', '#ff6f9f'], ['#e7d9ff', GOLD]],
    'hold.pot': [['#43384f', '#5fc27a'], ['#6c4fc0', GOLD], ['#3fa463', '#fff1c9'], ['#ff6f9f', '#ffffff']],
  },
  boxes: { 'hat.topper': [0, -172, .68], 'hat.springs': [0, -140, .68], 'dress.rainbow': [0, 162, .58], 'bottom.clovers': [0, 174, 1], 'top.lucky': [0, 76, .9], 'neck.charm': [0, 46, 1.5], 'hold.rainbow': [0, -42, 1.1], 'hold.pot': [0, -22, 1.25], 'socks.clover': [0, 400, 1.2] },
  backdrops: { hills: x => { const n = new Pen(x), LEAVES = [LEAF, '#6bc77f', '#3fa463'], big = (a, b, r, c, t) => { soft(n, a + 4, b + r * 1.05, r * .6, r * .14, .18); clover(a, b, r, 'm', t).forEach(([, q]) => A(n, q, c, { w: 2.2, off: [-3, -3], shade: .35 })); for (const q of [0, 2.05, -2.05]) n.line(path(pts([[a, b], [a + Math.sin(q + t) * r * .6, b - Math.cos(q + t) * r * .6]]), false), ink(c), 2, .4); };
    skyFill(n, 0, 0, 600, 800, [[0, '#63c0f2'], [.5, '#c2ecfa'], [1, '#f4fbe4']]); cloud(n, 96, 104, .9); cloud(n, 486, 84, .7); rainbow(n, 312, 560, 300, 22); ground(n, [[-20, 560], [120, 506], [270, 552], [420, 498], [620, 548]], 820, '#9bd9a8'); cloud(n, 40, 560, .8); tree(n, 128, 552, .46, 2, 1); tree(n, 176, 560, .5, 0, 3); tree(n, 556, 548, .5, 0, 6); ground(n, [[-20, 618], [160, 578], [340, 620], [490, 582], [620, 606]], 820, '#8fd66f'); fence(n, [[-10, 640], [130, 622]], 44); tree(n, 40, 660, 1, 0, 2); ground(n, [[-20, 690], [170, 656], [350, 690], [620, 648]], 830, '#74c95f');
    let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 20; i++) cl(x, r() * 600, 600 + r() * 50, 8 + r() * 5, '#57b25a', r() - .5); for (const [a, b, q, c, t] of [[60, 716, 24, 1, -.2], [128, 752, 30, 0, .15], [34, 776, 30, 2, .1], [200, 786, 22, 1, -.2], [396, 784, 22, 2, .2], [586, 766, 26, 0, -.1], [452, 756, 20, 1, .1]]) big(a, b, q, LEAVES[c], t);
    at(n, 512, 752, 1, () => { soft(n, 12, 0, 84, 12, .24); A(n, '-62,-104 -84,-52 -58,-8 0,0 58,-8 84,-52 62,-104', '#4b3f5e', { off: [-13, -9], w: 3.6 }); H(n, '-58,-78 -50,-84 -50,-40 -58,-36', '#ffffff', .4); n.fill(oval(0, -116, 62, 26), ink(GOLD)); for (const [a, b] of [[-44, -116], [44, -116], [-22, -130], [22, -130], [0, -142], [-10, -114], [20, -112]]) { A(n, ring(a, b, 18), GOLD, { w: 2.8, off: [-4, -4] }); n.line(oval(a, b, 11), ink(GOLD), 1.8, .5); } A(n, rr(-78, -112, 156, 22, 9), '#6a5a80', { w: 3.2, off: [-5, -6] }); clover(0, -48, 26, 'm').forEach(([, q]) => A(n, q, '#6bc77f', { w: 2.8, off: [-4, -4] })); }); } },
  things: {
    show: { balloon: T(1120, 1120, 90, 236, [['l', '0,0 -6,-46 2,-90 0,-128', 2.8], ...clover(0, -176, 54, 'm'), ['t', ring(0, -176, 9)]], [['#5fc27a', GOLD], [GOLD, '#3fa463'], ['#ff8fb4', '#ffffff']]) },
    room: { pot: T(1010, 1130, 126, 118, pot(0, 0, 1), [['#43384f', '#5fc27a'], ['#6c4fc0', GOLD], ['#ff6f9f', '#ffffff']], { tap: 'confetti' }) },
    cafe: { cookie: T(1200, 630, 76, 78, cookie, [['#b9f09a', '#3fa463'], ['#ffffff', '#5fc27a'], ['#ffd6ea', '#3fa463']], { eat: 1, on: 'bar' }), plant: T(960, 1140, 110, 150, plant, [['#5fc27a', GOLD], ['#3fa463', '#a684ea'], ['#8fd66f', '#ff8fb4']]) },
  },
};
