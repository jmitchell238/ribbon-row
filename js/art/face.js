// Eyes, brows, mouths, cheek paint and glasses. Drawn on the head: centre 0,0, chin y104.
import { P, star, heart, path, brush, oval, mix, ring } from './rig.js';
// turn, width, height, lashes, pupil
export const EYES = {
  round: { v: [0, 1, 1, 1] }, kitty: { v: [-9, 1.06, .9, 1] }, soft: { v: [6, .98, .93, 0] }, star: { v: [-3, 1.04, 1, 1], pupil: 'star' }, heart: { v: [0, 1.02, 1.02, 1], pupil: 'heart' },
  sparkle: { v: [-2, 1.08, 1.1, 1], pupil: 'glint' }, sleepy: { v: [4, 1.02, .96, 1], lid: 1 }, happy: { v: [0, 1, 1, 1], closed: 1 }, slit: { v: [-12, 1.04, .94, 0], pupil: 'slit' }, moon: { v: [2, 1, 1.04, 1], pupil: 'moon' },
};
const LINES = { white: '-25,10 -22,-12 -4,-27 16,-23 29,-4 26,18 10,30 -12,27' };
export function drawEye(n, side, { v: [turn, sx, sy, flick], pupil, lid }, color, skin, hair, closed, size) {
  const dark = mix(mix(hair, '#2b1236', .72), '#2b1236', .1), q = s => P(s).map(p => ({ ...p, x: p.x * side })), k = size === 'adult' ? 1.07 : 1.13;
  n.at(side * 48, 23, turn * side, sx * k, sy * k, () => {
    if (closed) { n.fill(brush(q('-27,4 -14,-9 2,-13 18,-7 31,8'), 8.5), dark); n.fill(brush(q('22,-4 32,-8 39,-14'), 5, 'end'), dark); n.fill(brush(q('27,2 36,1 43,-3'), 4.4, 'end'), dark); return; }
    const white = path(q(LINES.white)), deep = mix(color, '#2b1236', .88);
    n.fill(white, '#ffffff');
    n.clip(white, () => {
      n.at(-side * 1.5, 0, 0, 1, 1, () => {
        const iris = oval(0, 3, 21.5, 27);
        n.fill(iris, n.grad([[0, mix(color, '#2b1236', .72)], [.42, mix(color, '#2b1236', .18)], [1, mix(color, '#ffffff', .42)]], -24, 31));
        n.fill(path(P('-15,12 -8,23 0,26.5 8,23 15,12 9,17 0,20 -9,17')), mix(color, '#ffffff', .72), .85);
        if (pupil === 'star') n.fill(path(star(0, 3, 13, .5)), deep); else if (pupil === 'heart') n.fill(path(heart(0, 3, 11)), deep); else if (pupil === 'slit') n.fill(path(P('0,-20! 5.5,2 0,24! -5.5,2')), deep);
        else if (pupil === 'moon') { n.fill(oval(0, 2, 13, 14), deep); n.fill(oval(5, -1, 10.5, 11.5), mix(color, '#2b1236', .2)); } else n.fill(oval(0, 1, 8.6, 12), deep);
        n.line(iris, mix(color, '#2b1236', .74), 2.6);
      });
      n.fill(path(q('-34,-34! 40,-34! 36,-4 14,-15 -8,-17 -26,-2!')), '#4b2466', .26);
      if (lid) n.fill(path(q('-36,-40! 42,-40! 40,-2! 0,-6 -34,2!')), mix(skin, '#a0407a', .24));
    });
    if (pupil === 'glint') { n.fill(path(star(-7, -5, 13, .3, 4)), '#ffffff'); n.fill(path(star(9, 15, 7.5, .3, 4)), '#ffffff'); n.fill(oval(9, -10, 2.4), '#ffffff'); }
    else { n.fill(oval(-7, lid ? 3 : -8, lid ? 6.5 : 8, lid ? 7 : 9.5), '#ffffff'); n.fill(oval(9, 15, 4.4), '#ffffff'); n.fill(oval(-9, 14, 2), '#ffffff', .9); }
    if (lid) n.fill(brush(q('-30,4 -12,-6 10,-7 34,0 42,-4'), 8), dark);
    else n.fill(path(q(flick ? '-29,8! -25,-15 -5,-33 20,-29 33,-12 43,-18! 40,-4 31,7! 27,-7 15,-20 -4,-23 -21,-10' : '-28,8! -25,-13 -5,-32 19,-28 34,-6 31,6! 27,-7 15,-21 -4,-24 -21,-10')), dark);
    if (flick) { n.fill(brush(q(lid ? '30,-2 40,-8 46,-14' : '28,-16 36,-25 40,-31'), 5.4, 'end'), dark); n.fill(brush(q('32,-5 42,-6 48,-10'), 4.6, 'end'), dark); }
    n.fill(brush(q('28,11 24,23 11,30.5 -6,30'), 3), mix(dark, skin, .3));
  });
}
export const BROWS = { soft: ['-20,0 0,-8 22,-3', 5.6], bold: ['-20,2 0,-8 24,-1', 9], up: ['-20,4 2,-9 24,-7', 5.6], worry: ['-22,-10 0,-6 22,4', 5.6], flat: ['-22,-3 0,-4 22,-3', 7.5], arch: ['-20,3 6,-13 26,1', 4.2] };
const wet = (n, pts, l, tongue, teeth) => { const d = path(P(pts)); n.fill(d, '#8c2746'); n.clip(d, () => { if (tongue) n.fill(oval(...tongue), '#ff8b9c'); if (teeth) n.fill(path(P(teeth)), '#ffffff'); }); n.line(d, l, 3); };
export const MOUTHS = { // n, line colour, lip colour
  smile: (n, l) => n.fill(brush(P('-14,70 -6,77 6,77 14,70'), 4.2), l),
  grin: (n, l) => wet(n, '-17,66! -6,69 6,69 17,66! 13,82 0,90 -13,82', l, [0, 90, 10, 8], '-20,60! 20,60! 20,72! 0,75 -20,72!'),
  cat: (n, l) => n.fill(brush(P('-15,70 -9,77 -1,72! 1,72! 9,77 15,70'), 4), l),
  open: (n, l) => wet(n, '-10,68! 0,70 10,68! 8,80 0,85 -8,80', l, [0, 85, 7, 6]),
  lips: (n, l, c) => { n.fill(path(P('-13,71! -5,67 0,69 5,67 13,71! 6,79 -6,79')), c); n.fill(brush(P('-14,71 -5,73 5,73 14,71'), 2.8), l); n.fill(oval(2, 76, 3.4, 1.2), '#ffffff', .6); },
  tongue: (n, l, c) => { n.area(P('-1,72! 13,70! 13,80 6,86 0,80'), { fill: '#ff8b9c', line: l, w: 2.6, shade: 0 }); n.fill(brush(P('6,74 6,80'), 2), l); n.fill(brush(P('-15,68 -6,76 6,75 15,67'), 4.2), l); },
  teeth: (n, l) => { wet(n, '-18,67! 0,71 18,67! 14,80 0,84 -14,80', l, null, '-22,60! 22,60! 22,90! -22,90!'); n.fill(brush(P('-16,75 0,78 16,75'), 2.2), l, .5); },
  round: (n, l) => wet(n, '0,66 7,74 0,83 -7,74', l, [0, 83, 5, 4]),
  smirk: (n, l) => { n.fill(brush(P('-10,75 2,77 14,69'), 4.2), l); n.fill(brush(P('13,65 17,69 16,73'), 2.6), l); },
  wobble: (n, l) => n.fill(brush(P('-15,74 -9,70 -3,76 3,70 9,76 15,71'), 3.8), l),
};
const two = (n, f) => [-1, 1].forEach(s => f(s));
const shape = (n, pts, c, w = 1.8) => { const d = path(pts); n.fill(d, c); n.line(d, mix(c, '#3b1640', .55), w); };
export const CHEEKS = { // n, {a, b}, skin
  blush: () => {},
  freckles: (n, c, s) => two(n, k => [[56, 50], [66, 46], [73, 53], [62, 57], [80, 47]].forEach(([x, y]) => n.fill(oval(x * k, y, 2.3), mix(s, c.a, .6)))),
  stars: (n, c) => two(n, k => { shape(n, star(66 * k, 55, 10), c.a); n.fill(path(star(81 * k, 42, 4.5)), c.b); }),
  hearts: (n, c) => two(n, k => shape(n, heart(66 * k, 55, 9), c.a)),
  whiskers: (n, c, s) => { two(n, k => ['60,52 86,47', '60,59 87,60', '60,66 84,73'].forEach(q => n.fill(brush(P(q).map(p => ({ ...p, x: p.x * k })), 3.4), mix(s, c.a, .75)))); n.fill(path(heart(1, 53, 6)), c.b); },
  rainbow: (n, c) => two(n, k => [[17, c.a], [12.5, '#ffd24a'], [8, c.b]].forEach(([r, col]) => { const o = new Path2D(); o.arc(67 * k, 63, r, Math.PI, 0); n.line(o, col, 4.4); })),
  daisies: (n, c) => two(n, k => { for (let i = 0; i < 5; i++) n.fill(oval(67 * k + 6.5 * Math.sin(i * 1.257), 55 - 6.5 * Math.cos(i * 1.257), 4.6), c.a); n.fill(oval(67 * k, 55, 3.6), c.b); }),
  gems: (n, c) => two(n, k => [[52, 56, 3.6], [64, 60, 4.6], [76, 55, 3.6], [84, 45, 2.8]].forEach(([x, y, r], i) => { shape(n, star(x * k, y, r * 1.5, .7, 4), i % 2 ? c.b : c.a, 1.4); n.fill(oval(x * k - 1, y - 1.4, 1.1), '#ffffff'); })),
  flutter: (n, c) => { for (const [x, y, s, r] of [[66, 52, 1, 12], [-66, 52, -1, -12]]) n.at(x, y, r, .95, .95, () => { for (const k of [-1, 1]) { shape(n, P('0,0! 6,-14 17,-12 15,0').map(p => ({ ...p, x: p.x * k })), c.a, 1.6); shape(n, P('0,0! 12,3 11,12 3,9').map(p => ({ ...p, x: p.x * k })), c.b, 1.6); } n.fill(brush(P('0,-9 0,10'), 3.4), '#4b2f52'); }); },
  tiger: (n, c) => two(n, k => ['92,26 74,32 62,30', '92,42 72,46 58,42', '90,58 72,60 60,55', '78,76 66,74 58,67'].forEach(q => n.fill(brush(P(q).map(p => ({ ...p, x: p.x * k })), 8, 'end'), c.a))),
};
const shine = n => { n.line(path(P('-68,8 -57,-3'), false), '#ffffff', 5, .8); n.line(path(P('33,8 44,-3'), false), '#ffffff', 5, .8); };
const frame = (n, c, pts, tint) => { for (const s of [-1, 1]) { const d = path(P(pts).map(p => ({ ...p, x: (p.x + 47) * s }))); if (tint) n.fill(d, n.grad([[0, tint], [1, mix(tint, '#ffffff', .45)]], -12, 64), .78); n.line(d, mix(c, '#3b1640', .45), 8); n.line(d, c, 5); n.line(path(P(`${86 * s},18 ${100 * s},13`), false), c, 5); } n.line(path(P('-9,22 0,16 9,22'), false), c, 5.5); shine(n); };
export const GLASSES = {
  round: (n, c) => frame(n, c.a, ring(0, 26, 38)), love: (n, c) => frame(n, c.a, heart(0, 30, 40), c.b), cat: (n, c) => frame(n, c.a, '-34,6! 0,-4 40,-14! 50,-16! 38,38 10,54 -24,46 -36,26'), shades: (n, c) => frame(n, c.a, '-37,0! 38,-2! 40,28 24,52 -8,54 -32,36', c.b),
};
