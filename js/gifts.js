// The gift shop: wrapped packs on shelves. She picks one, rings it up at the till and unwraps it, and it is hers for good.
// It is all pretend: no money, no prices, nothing runs out.
import { loaded, addPack } from './packs.js';
import { Pen, oval, puff, path, PATTERNS } from './art/rig.js';
import { tile } from './art/figure.js';
import { stuff } from './world.js';
import { version, CAT } from './catalog.js';
import { giftroom, counter, plank } from './shops.js';
import { h, btn, later, dpr } from './dom.js';
import { play, clap } from './sound.js';

const contents = p => [...Object.entries(p.pieces || {}).flatMap(([cat, set]) => Object.keys(set).map(n => ({ cat, id: `${p.id}.${n}` }))), ...Object.entries(p.backdrops || {}).map(([, f]) => ({ bg: f })), ...Object.entries(p.things || {}).flatMap(([place, set]) => Object.values(set).map(t => ({ place, t })))];
const colors = (cat, id) => { const i = CAT[cat].items.indexOf(id), v = version(cat, Math.max(0, i), 0, id); return CAT[cat].paint === 'hair' ? { id, a: v.a, b: v.b, p: '' } : v; };
function draw(x, it) { // one thing out of a pack, in a 200 by 200 square
  if (it.cat) return tile(x, it.cat, colors(it.cat, it.id)); if (it.bg) { x.save(); x.beginPath(); x.roundRect ? x.roundRect(14, 14, 172, 172, 26) : x.rect(14, 14, 172, 172); x.clip(); x.translate(100, 100); x.scale(.3, .3); x.translate(-300, -400); it.bg(x); return x.restore(); }
  const s = Math.min(1.5, 150 / it.t.w, 150 / it.t.h); x.save(); x.translate(100, 100 + it.t.h * s / 2); x.scale(s, s); stuff(new Pen(x), it.t.art, it.t.vs[0], 2.6); x.restore(); }
// the present, 400 by 400, standing on 200,370
function present(x, p, open) {
  const n = new Pen(x), w = p.wrap, q = (l, t, W, H, r = 10) => `${l + r},${t} ${l + W - r},${t} ${l + W},${t + r} ${l + W},${t + H - r} ${l + W - r},${t + H} ${l + r},${t + H} ${l},${t + H - r} ${l},${t + r}`, parts = l => stuff(n, l, w, 4); x.fillStyle = 'rgba(70,30,80,.16)'; x.fill(oval(200, 374, 160, 16));
  if (open) { contents(p).slice(0, 3).forEach((it, i) => { x.save(); x.translate([112, 288, 200][i], [158, 158, 118][i]); x.rotate([-.18, .18, 0][i]); x.scale(.95, .95); x.translate(-100, -100); draw(x, it); x.restore(); }); parts([['#ffffff', puff(200, 224, 60, 9, 10).map(v => ({ x: 200 + (v.x - 200) * 1.95, y: 234 + (v.y - 224) * .45 }))]]); }
  parts([['m', q(66, 226, 268, 144)], ['t', q(178, 226, 44, 144, 2)]]);
  if (!open) { const f = (s, l) => l.map(([X, Y, c]) => `${200 + s * X},${Y}${c ? '!' : ''}`).join(' '); parts([['m', q(52, 178, 296, 62)], ['t', q(176, 178, 48, 62, 2)], ...[-1, 1].flatMap(s => [['t', f(s, [[0, 174, 1], [34, 96], [104, 88], [112, 138], [60, 176]])], ['s', f(s, [[16, 162, 1], [44, 122], [82, 116], [80, 140], [48, 162]])]]), ['t', oval2(200, 166, 24, 20)]]); }
  parts([['#fff9ee', oval2(200, 306, 50, 46)]]); x.save(); x.translate(200, 306); w.tag?.(x); x.restore(); }
const oval2 = (cx, cy, rx, ry) => Array.from({ length: 10 }, (_, i) => ({ x: cx + rx * Math.cos(i * .6283), y: cy + ry * Math.sin(i * .6283) }));
const TILL = { a: '#ff6f9f', b: '#fff1c9' }, tillArt = [['m', '-110,0! -124,-96! 124,-96! 110,0!'], ['t', '-92,-16! -98,-80! 98,-80! 92,-16!'], ...[-60, -20, 20, 60].flatMap((q, i) => [[['#6fdcd0', '#ffd24a', '#a684ea', '#ff8a4c'][i], oval2(q, -62, 14, 12)], [['#ffd24a', '#a684ea', '#ff6f9f', '#6fdcd0'][i], oval2(q, -33, 14, 12)]]), ['m', '-76,-96! -60,-170! 60,-170! 76,-96!'], ['#c9f0ef', '-52,-108! -42,-156! 42,-156! 52,-108!'], ['#ff6f9f', '0,-116! -18,-134 -9,-148 0,-140! 9,-148 18,-134!']];
const paint = (w, H, W, f) => { const c = h('canvas', { width: Math.ceil(w * dpr()), height: Math.ceil(H * dpr()), style: `width:${w}px;height:${H}px` }); later(c, () => { const k = dpr() * w / W; const x = c.getContext('2d'); x.scale(k, k); f(x); }); return c; };

export function gifts(app) {
  const S = app.state(), all = [...loaded.values()].reverse(), shelf = h('div', { class: 'gifts' }), size = Math.min(all.length < 3 ? 400 : 300, innerWidth * .46, innerHeight * .46);
  const fill = () => shelf.replaceChildren(...all.map(p => h('button', { type: 'button', class: 'pack' + (S.packs[p.id] ? ' mine' : ''), 'data-pack': p.id, 'aria-label': S.packs[p.id] ? 'Look in this pack again' : 'A wrapped pack', onclick: () => S.packs[p.id] ? inside(p) : buy(p) }, paint(size, size, 400, x => present(x, p, !!S.packs[p.id])), paint(size + 40, 62, size + 40, x => plank(x, size + 40, 62)))));
  function buy(p) {
    play('pop'); const big = Math.min(430, innerWidth * .52, innerHeight * .54), tw = Math.min(270, innerWidth * .38), box = h('button', { type: 'button', class: 'present', 'aria-label': 'The present' }, paint(big, big, 400, x => present(x, p))), till = h('button', { type: 'button', class: 'till', 'aria-label': 'Ring it up' }, paint(tw, tw * 190 / 260, 260, x => { x.translate(130, 182); stuff(new Pen(x), tillArt, TILL, 3); })), paper = h('i', { class: 'receipt' });
    const out = app.over('buying', 'Your present', h('div', { class: 'countertop' }, box, h('div', { class: 'desk' }, paper, till)), btn('close', 'Not now', () => { play('tap'); out.remove(); }, 'x')); const wall = h('canvas', { class: 'back' }); out.prepend(wall); { const k = dpr(), r = out.getBoundingClientRect(); wall.width = r.width * k; wall.height = r.height * k; const x = wall.getContext('2d'); x.scale(k, k); counter(x, r.width, r.height, out.querySelector('.countertop').getBoundingClientRect().bottom - r.top - 30); } let paid = false;
    till.onclick = () => { if (paid) return; paid = true; play('bell'); paper.classList.add('go'); till.classList.add('rung'); S.packs[p.id] = 1; addPack(p, true); app.store.flush(); setTimeout(() => box.classList.add('ready'), 500); };
    box.onclick = () => { if (!paid) { play('tap'); till.classList.remove('hey'); void till.offsetWidth; return till.classList.add('hey'); } box.classList.add('undo'); play('surprise'); clap(); setTimeout(() => { out.remove(); fill(); inside(p, true); }, app.calm.matches ? 0 : 420); }; }
  function inside(p, first) {
    if (!first) play('pop'); const items = contents(p), w = Math.min(items.length > 12 ? 160 : 190, innerWidth * (items.length > 12 ? .2 : .27));
    const out = app.over('opened', 'What is in the pack', h('div', { class: 'loot' }, items.map((it, i) => h('button', { type: 'button', style: `animation-delay:${first ? i * 70 : 0}ms`, class: first ? 'out' : '', 'data-loot': it.cat || it.place || 'bg', 'aria-label': it.cat ? 'Try this on' : it.place ? 'Go and play with this' : 'Take a photo here', onclick: () => { play('pop'); out.remove(); it.cat ? app.wear(it.cat) : it.place ? app.again(it.place) : app.pose(); } }, paint(w, w, 200, x => draw(x, it))))), btn('check', 'Done', () => { play('tap'); out.remove(); }, 'x yes')); if (first) app.burst(out, 1); }
  const room = h('canvas', { class: 'back' }), paintRoom = () => { const d = dpr(), r = app.root.getBoundingClientRect(); if (!r.width) return; room.width = r.width * d; room.height = r.height * d; const x = room.getContext('2d'); x.scale(d, d); giftroom(x, r.width, r.height); }, ro = new ResizeObserver(paintRoom);
  app.root.append(room, h('div', { class: 'top' }, btn('map', 'Back to the map', () => { play('tap'); app.town(); })), shelf); paintRoom(); ro.observe(app.root); fill(); return { refresh: fill, end: () => ro.disconnect() };
}
