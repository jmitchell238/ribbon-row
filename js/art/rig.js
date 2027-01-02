// Ribbon Row rig: shared body measurements, shape helpers and the painter.
// Shapes are lists of points ("x,y x,y! ..."); "!" marks a sharp corner. Points are fitted to
// the body size and pose first and smoothed after, so one drawing fits every size.
const memo = new Map();
export const P = s => { if (typeof s !== 'string') return s; let r = memo.get(s); if (!r) memo.set(s, r = parse(s)); return r; };
const parse = s => s.trim().split(/\s+/).map(q => {
  const c = q.endsWith('!'); const [x, y] = (c ? q.slice(0, -1) : q).split(',').map(Number); return { x, y, c };
});
export const mir = s => P(s).map(p => ({ ...p, x: -p.x })).reverse();
// right half from top centre to bottom centre, mirrored
export const sym = s => { const r = P(s); return r.concat(r.filter(p => Math.abs(p.x) > .01).map(p => ({ ...p, x: -p.x })).reverse()); };
export const ring = (cx, cy, rx, ry = rx, n = 8) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) }; });
// scalloped blob (curls, frills)
export const puff = (cx, cy, r, n, b = 9, a0 = 0) => Array.from({ length: n * 2 }, (_, i) => { const a = a0 + i / (n * 2) * Math.PI * 2, q = i % 2 ? r + b : r; return { x: cx + q * Math.cos(a), y: cy + q * Math.sin(a), c: !(i % 2) }; });
export const star = (cx, cy, r, k = .48, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * k : r; return { x: cx + q * Math.cos(a), y: cy + q * Math.sin(a), c: true }; });
export const heart = (x, y, r) => P('0,-.45! .5,-.95 1,-.4 .7,.3 0,1! -.7,.3 -1,-.4 -.5,-.95').map(p => ({ ...p, x: x + p.x * r, y: y + p.y * r }));

function segs(p, closed) {
  const n = p.length, g = i => p[(i + n) % n], out = [];
  const tan = i => { const a = closed || i > 0 ? g(i - 1) : g(i), b = closed || i < n - 1 ? g(i + 1) : g(i), x = b.x - a.x, y = b.y - a.y, l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = g(i), b = g(i + 1), x = b.x - a.x, y = b.y - a.y, l = Math.hypot(x, y) || 1, L = l * .36, d = [x / l, y / l];
    const ta = a.c ? d : tan(i % n), tb = b.c ? d : tan((i + 1) % n);
    out.push([a.x, a.y, a.x + ta[0] * L, a.y + ta[1] * L, b.x - tb[0] * L, b.y - tb[1] * L, b.x, b.y]);
  }
  return out;
}
export const path = (p, closed = true) => { const s = segs(P(p), closed), o = new Path2D(); o.moveTo(s[0][0], s[0][1]); for (const q of s) o.bezierCurveTo(q[2], q[3], q[4], q[5], q[6], q[7]); if (closed) o.closePath(); return o; };
// pen stroke that thins at the ends. mode 'both' | 'end'
export function brush(p, w = 3, mode = 'both') {
  const s = segs(P(p), false), pts = [];
  s.forEach((q, i) => { for (let k = 0; k <= 9; k++) { if (k === 0 && i) continue; const t = k / 9, u = 1 - t, b = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; pts.push([b[0] * q[0] + b[1] * q[2] + b[2] * q[4] + b[3] * q[6], b[0] * q[1] + b[1] * q[3] + b[2] * q[5] + b[3] * q[7]]); } });
  const n = pts.length - 1, L = [], R = [];
  pts.forEach(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, t = i / n, k = w / 2 * (mode === 'end' ? Math.pow(1 - t, .7) : Math.pow(Math.sin(Math.PI * Math.min(.97, Math.max(.03, t))), .6)); L.push([x - dy / l * k, y + dx / l * k]); R.unshift([x + dy / l * k, y - dx / l * k]); });
  const o = new Path2D(); L.concat(R).forEach((q, i) => (i ? o.lineTo(q[0], q[1]) : o.moveTo(q[0], q[1]))); o.closePath(); return o;
}
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const ink = c => mix(c, '#3b1640', .66);
export const dusk = c => mix(mix(c, '#7a3f9c', .2), '#3b1640', .08); // shade tone

// ---- measurements: neck, armpit, waist, hip, crotch, knee, ankle, ground
const BASE = [-40, 0, 50, 128, 188, 208, 330, 455, 483];
export const SIZES = {
  child: { y: [-34, 0, 42, 100, 148, 164, 252, 344, 371], x: [.94, .86, .88, .95, .88, .9, .92, .96, .98], arm: .78, armW: .92, head: .95, chin: -12 },
  teen: { y: BASE, x: [1, 1, 1, 1, 1, 1, 1, 1, 1], arm: 1, armW: 1, head: .97, chin: -19 },
  adult: { y: [-46, 0, 54, 141, 206, 228, 372, 522, 551], x: [1.04, 1.1, 1.07, 1, 1.05, 1.05, 1.03, 1.03, 1.05], arm: 1.13, armW: 1.05, head: .96, chin: -25 },
};
const look = (v, xs, ys) => { if (v <= xs[0]) return ys[0]; for (let i = 1; i < xs.length; i++) if (v <= xs[i]) return ys[i - 1] + (ys[i] - ys[i - 1]) * (v - xs[i - 1]) / (xs[i] - xs[i - 1]); return ys[ys.length - 1]; };
export const ARMS = { // upper and lower arm angle from straight down, outward is positive
  rest: [15, 5, 'relax'], out: [30, 44, 'relax'], hip: [47, -62, 'hip'], wave: [58, 156, 'open'], peace: [44, 148, 'peace'], cheer: [112, 166, 'open'], carry: [22, 112, 'fist'], raise: [100, 160, 'fist'], shy: [20, -40, 'hip'], sass: [62, 128, 'relax'],
};
// sitting, seen from the front: the thighs come towards us, so that stretch of the body gets short. Clothes follow by themselves.
const seated = z => { const y = [...z.y], x = [...z.x], d = (y[6] - y[5]) * .64; for (const i of [6, 7, 8]) y[i] -= d; x[6] *= 1.2; x[7] *= 1.08; return { ...z, y, x }; };
export const sizeOf = (size, sit) => sit ? seated(SIZES[size]) : SIZES[size];
export function makeFit(size, { sway = 0, tilt = 0, sit = false } = {}) {
  const z = sizeOf(size, sit);
  const body = p => {
    const y = p.y > 483 ? z.y[8] + p.y - 483 : p.y < -40 ? z.y[0] + p.y + 40 : look(p.y, BASE, z.y);
    const x = p.x * look(p.y, BASE, z.x);
    const s = look(p.y, [-40, 0, 128, 200, 455], [-.5, -.35, .7, 1, 0]), k = look(p.y, [0, 60, 150, 200, 330, 455], [1, .9, -.5, -1, -.2, 0]);
    return { ...p, x: x + sway * s, y: y + tilt * x * k };
  };
  const arm = (side, pose) => {
    const [a1, a2] = ARMS[pose], r = Math.PI / 180, o = body({ x: side * 45, y: 19 }), U = 76, W = 146, tb = [{ x: o.x, y: o.y, a: a1 * r }];
    let x = o.x, y = o.y;
    for (let t = 1; t <= W; t++) { const k = Math.min(1, Math.max(0, (t - U + 13) / 26)), a = (a1 + (a2 - a1) * (k * k * (3 - 2 * k))) * r; x += side * Math.sin(a) * z.arm; y += Math.cos(a) * z.arm; tb.push({ x, y, a }); }
    return p => { const t = p.y, i = Math.max(0, Math.min(W, Math.round(t))), c = tb[i], e = (t - i) * z.arm, w = p.x * z.armW; return { ...p, x: c.x + side * (Math.sin(c.a) * e + Math.cos(c.a) * w), y: c.y + Math.cos(c.a) * e - Math.sin(c.a) * w }; };
  };
  return { body, arm, z };
}


// ---- painter: draws straight onto a canvas
const TILE = 4; // patterns are kept at four times size so they stay sharp
export const PATTERNS = {
  stripes: [22, 22, (x, c) => x.fillRect(0, 0, 22, 10)],
  dots: [24, 24, x => { x.fill(oval(6, 6, 4.2)); x.fill(oval(18, 18, 4.2)); }],
  hearts: [30, 30, x => { x.fill(path(heart(8, 8, 6.5))); x.fill(path(heart(23, 23, 6.5))); }],
  stars: [32, 32, x => { x.fill(path(star(8, 9, 7.5))); x.fill(path(star(24, 25, 7.5))); }],
  flowers: [34, 34, (x, c, m) => [[9, 9], [26, 26]].forEach(([a, b]) => { x.fillStyle = c; for (let i = 0; i < 5; i++) x.fill(oval(a + 4.6 * Math.sin(i * 1.257), b - 4.6 * Math.cos(i * 1.257), 3.6)); x.fillStyle = mix(m, '#ffffff', .55); x.fill(oval(a, b, 2.6)); })],
  gingham: [24, 24, x => { x.globalAlpha = .5; x.fillRect(0, 0, 12, 24); x.fillRect(0, 0, 24, 12); }],
  confetti: [34, 34, x => [[6, 7, 20], [22, 5, -35], [14, 20, 70], [28, 24, 15], [6, 29, -20]].forEach(([a, b, r]) => { x.save(); x.translate(a, b); x.rotate(r * Math.PI / 180); x.fill(oval(0, 0, 4, 1.8)); x.restore(); })],
};
export const PATTERN_IDS = ['', ...Object.keys(PATTERNS)];
export function oval(x, y, rx, ry = rx) { const o = new Path2D(); o.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); return o; }
const tiles = new Map();
function patternFill(ctx, name, c, m) {
  const t = PATTERNS[name]; if (!t) return null;
  const key = name + c + m; let cv = tiles.get(key);
  if (!cv) { cv = document.createElement('canvas'); cv.width = t[0] * TILE; cv.height = t[1] * TILE; const x = cv.getContext('2d'); x.scale(TILE, TILE); x.fillStyle = c; t[2](x, c, m); if (tiles.size > 300) tiles.clear(); tiles.set(key, cv); }
  const p = ctx.createPattern(cv, 'repeat'); p.setTransform(new DOMMatrix([1 / TILE, 0, 0, 1 / TILE, -4, 2])); return p;
}
export class Pen {
  constructor(ctx) { this.x = ctx; }
  fill(p, c, a = 1, rule = 'nonzero') { const x = this.x; if (a !== 1) { x.globalAlpha = a; } x.fillStyle = c; x.fill(p, rule); if (a !== 1) x.globalAlpha = 1; }
  line(p, c, w, a = 1) { const x = this.x; x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = w; x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(p); x.globalAlpha = 1; }
  clip(p, draw) { const x = this.x; x.save(); x.clip(p); draw(); x.restore(); }
  at(dx, dy, rot, sx, sy, draw) { const x = this.x; x.save(); x.translate(dx, dy); if (rot) x.rotate(rot * Math.PI / 180); if (sx !== 1 || sy !== 1) x.scale(sx, sy); draw(); x.restore(); }
  grad(stops, y1, y2) { const g = this.x.createLinearGradient(0, y1, 0, y2); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
  pat(name, c, m) { return name ? patternFill(this.x, name, c, m) : null; }
  // everything outside a shape: the soft shade along its far edge
  around(p) { const o = new Path2D(); o.rect(-4000, -4000, 9000, 9000); o.addPath(p); return o; }
  area(pts, { fill, tone = fill, pat = null, patA = 1, shade = .9, inside = null, w = 3.2, off = [-7, -6], line = ink(tone) }) {
    const d = path(pts); this.fill(d, fill); if (pat) this.fill(d, pat, patA);
    if (shade || inside) this.clip(d, () => { if (shade) this.fill(this.around(path(pts.map(p => ({ ...p, x: p.x + off[0], y: p.y + off[1] })))), dusk(tone), shade * .62, 'evenodd'); inside?.(); });
    if (w) this.line(d, line, w);
  }
}
