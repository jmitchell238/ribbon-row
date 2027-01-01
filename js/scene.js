// A place to play in. People and things are dragged with the finger, people sit, lie down, hold, eat and walk the stage.
// Each one is a canvas painted only when it changes; moving it only moves the finished picture.
import { PLACES, stuff } from './world.js';
import { Pen, path, star, mix } from './art/rig.js';
import { figure, measure, handAt, POSES } from './art/figure.js';
import { h, btn, icon, later, dpr } from './dom.js';
import { play, clap, tune } from './sound.js';

const SIZE = .64, MAX = 6, TAPS = ['wave', 'cheer', 'peace', 'sass', 'shy', 'star', 'proud', 'easy'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function scene(app, place) {
  const D = PLACES[place], S = app.state(), calm = app.calm, all = [], seats = [], tops = [], timers = new Set(); let K = 1, OX = 0, OY = 0, running = 0, ended = false;
  const sv = S.scenes[place] ??= { at: 0, cast: [], things: {}, bits: {} }, bits = sv.bits;
  sv.cast = sv.cast.filter(c => S.people.some(p => p.id === c.p));
  const keep = () => { sv.at = Date.now(); app.store.touch(); }, wait = ms => new Promise(r => { const t = setTimeout(() => { timers.delete(t); r(); }, ms); timers.add(t); });
  const back = h('canvas', { class: 'back' }), world = h('div', { class: 'world' }), dark = h('div', { class: 'dark' }), view = h('div', { class: 'view' }, back, world), tray = h('div', { class: 'crew' });
  const canvas = (w, H, x, y) => { const k = Math.min(3, K * dpr()), c = h('canvas', { width: Math.ceil(w * k), height: Math.ceil(H * k), style: `left:${x}px;top:${y}px;width:${w}px;height:${H}px` }), g = c.getContext('2d'); g.scale(k, k); g.translate(-x, -y); return [c, g]; };
  const swap = (e, c) => { e.inner.replaceChildren(c); };
  const put = (e, quick) => { const f = e.lift ? 1.06 : 1; e.el.style.transition = quick || calm.matches ? 'none' : ''; e.el.style.transform = `translate(${e.x}px,${e.y}px) scale(${f * (e.size ? e.size() : 1)})`; e.el.style.zIndex = e.lift ? 4000 : Math.round(e.z ?? e.y); };
  const jig = (e, move) => { const i = e.inner; i.className = 'in'; void i.offsetWidth; if (!calm.matches) i.classList.add(move); };
  const nudge = () => { tray.classList.remove('nudge'); void tray.offsetWidth; tray.classList.add('nudge'); }; // "bring somebody in first"
  const burst = (x, y, n = 10, shapes) => { if (calm.matches) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, d = 60 + Math.random() * 150, s = h('i', { class: 'spark ' + (shapes || ''), style: `left:${x}px;top:${y}px;--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d + (shapes ? 90 : 0)}px;--c:${['#ffd24a', '#ff6f9f', '#6fdcd0', '#a684ea', '#ffffff'][i % 5]}` }); world.append(s); setTimeout(() => s.remove(), 950); } };

  /* ---- furniture */
  const fixed = Object.entries(D.furniture).map(([id, f]) => {
    const el = h('div', { class: 'fix', 'data-fix': id, style: `transform:translate(${f.x}px,${f.y}px);z-index:${f.z ?? f.y}` }), e = { kind: 'fix', id, f, el, x: f.x, y: f.y, z: f.z ?? f.y, inner: el };
    (f.seats || []).forEach((s, i) => seats.push({ id: id + i, x: f.x + s.dx, y: f.y + s.dy, lie: s.lie, z: e.z + 2, by: null, fix: e }));
    (f.tops || []).forEach(t => tops.push({ ...t, x1: f.x + t.x1, x2: f.x + t.x2, y: f.y + t.dy, z: e.z + 2 }));
    world.append(el); if (f.front) { e.cover = h('div', { class: 'fix', style: `transform:translate(${f.x}px,${f.y}px);z-index:${e.z + 2 + f.front.dz}` }); world.append(e.cover); } return e; });
  const paintFix = e => {
    const f = e.f, [c, g] = canvas(f.w, f.h + 20, -f.w / 2, -f.h), n = new Pen(g);
    if (e.id === 'curtain') { // two halves that slide apart
      const half = s => { const [c2, g2] = canvas(300, 590, 0, 0); for (let i = 0; i < 6; i++) { g2.fillStyle = i % 2 ? '#c42c5f' : '#e04a83'; g2.beginPath(); g2.rect(i * 50, 0, 51, 568); g2.arc(i * 50 + 25, 566, 25, 0, Math.PI); g2.fill(); } g2.fillStyle = '#ffd766'; g2.fillRect(s > 0 ? 0 : 286, 0, 14, 566); c2.className = 'half ' + (s > 0 ? 'r' : 'l'); c2.style.left = (s > 0 ? 0 : -300) + 'px'; c2.style.top = '-572px'; return c2; };
      e.el.replaceChildren(half(-1), half(1)); e.el.classList.toggle('open', !!bits.open); return; }
    stuff(n, f.art, f.col, 2.8); if (f.live) stuff(n, f.live(bits), f.col, 2.8); e.el.replaceChildren(c);
    if (e.cover) { const [c3, g3] = canvas(f.w, f.h + 20, -f.w / 2, -f.h); stuff(new Pen(g3), f.front.art, f.front.col || f.col, 2.8); e.cover.replaceChildren(c3); } };

  /* ---- things */
  const things = Object.entries(D.things).map(([id, t]) => { const s = sv.things[id], e = { kind: 'thing', id, t, x: s?.x ?? t.x, y: s?.y ?? t.y, v: (s?.v || 0) % t.vs.length, on: s ? s.on : t.on, by: null, inner: h('div', { class: 'in' }) }; e.el = h('div', { class: 'ent', 'data-thing': id }, e.inner); world.append(e.el); return e; });
  const artOf = e => e.t.lit && e.lit ? [...e.t.art, ...e.t.lit] : e.t.art;
  const paintThing = e => { const t = e.t, [c, g] = canvas(t.w + 50, t.h + 24, -t.w / 2 - 25, -t.h - 12); stuff(new Pen(g), artOf(e), t.vs[e.v], 2.6); swap(e, c); };
  const level = e => { const s = e.on && tops.find(q => q.id === e.on); e.z = s ? s.z + Math.round((e.x - s.x1) / 10) * 0 + 1 : undefined; if (s) e.y = s.y; };
  const noteThing = e => { sv.things[e.id] = { x: Math.round(e.x), y: Math.round(e.y), ...(e.v ? { v: e.v } : {}), ...(e.on ? { on: e.on } : {}) }; keep(); };
  const settle = e => { // where a thing comes to rest
    e.on = null; const s = tops.filter(q => e.x > q.x1 && e.x < q.x2 && e.y > q.y - 190 && e.y < q.y + 46).sort((a, b) => b.y - a.y)[0];
    if (s) e.on = s.id; else e.y = clamp(e.y, D.floor[0], D.floor[1] + 20); e.x = clamp(e.x, 30, 1570); level(e); put(e); jig(e, 'land'); noteThing(e); };

  /* ---- people */
  const deep = y => .88 + .12 * clamp((y - D.floor[0]) / (D.floor[1] - D.floor[0]), 0, 1);
  const person = c => { const e = { kind: 'person', c, p: S.people.find(p => p.id === c.p), x: c.x, y: c.y, seat: null, inner: h('div', { class: 'in' }) }; e.el = h('div', { class: 'ent who', 'data-who': c.p }, e.inner); e.size = () => e.walk ?? (e.seat ? 1 : deep(e.y)); world.append(e.el); all.push(e); return e; };
  const heldBy = e => things.find(t => t.by === e);
  const paintPerson = (e, face) => {
    const lie = e.seat?.lie, sit = !!e.seat && !lie, look = e.p.look, pose = lie || sit ? 'easy' : POSES[e.c.pose] ? e.c.pose : 'easy', m = e.m = measure(look, e.pose || pose, sit), it = heldBy(e), q = SIZE;
    const w = 440 * q, top = m.top - 30, H = (m.foot - top + 14) * q, ref = lie ? m.head : sit ? m.hip : m.foot, [c, g] = canvas(w, H, -w / 2, (top - ref) * q); g.scale(q, q); g.translate(0, -ref);
    figure(g, look, { pose: e.pose || pose, sit, face: face || (lie ? { closed: true, mouth: 'smile' } : undefined), held: it && (n => { const t = it.t, s = 1 / (q * 1.15); n.at(0, t.h * (t.grip ?? .32) * s, 0, s, s, () => stuff(n, artOf(it), t.vs[it.v], 2.6)); }) });
    e.ref = ref; c.classList.toggle('lie', !!lie); c.style.transformOrigin = `${w / 2}px ${(ref - top) * q}px`; swap(e, c); };
  const cover = s => { const c = s.fix.cover; if (c) c.style.visibility = ''; };
  const sitOn = (e, s) => { e.seat = s; s.by = e; e.x = s.x; e.y = s.y; e.z = s.z; e.c.seat = s.id; cover(s); };
  const stand = e => { if (e.seat) { e.seat.by = null; e.seat = null; } delete e.c.seat; e.z = undefined; };
  const notePerson = e => { e.c.x = Math.round(e.x); e.c.y = Math.round(e.y); keep(); };
  const leave = e => { const t = heldBy(e); if (t) letGo(t, e.x + 60, clamp(e.y, D.floor[0], D.floor[1])); stand(e); all.splice(all.indexOf(e), 1); sv.cast.splice(sv.cast.indexOf(e.c), 1); e.el.classList.add('bye'); setTimeout(() => e.el.remove(), 260); play('off'); keep(); crew(); };
  const take = (e, t) => { const old = heldBy(e); if (old && old !== t) letGo(old, e.x + 90, e.y + 10); t.by = e; t.on = null; t.el.style.visibility = 'hidden'; e.c.hold = t.id; paintPerson(e, { mouth: 'grin' }); calmFace(e); jig(e, 'hop'); play('pop'); keep(); };
  const letGo = (t, x, y) => { const e = t.by; t.by = null; if (e) { delete e.c.hold; paintPerson(e); } t.el.style.visibility = ''; t.x = x; t.y = y; if (x !== undefined) settle(t); };
  const calmFace = (e, ms = 1000) => { clearTimeout(e.face); e.face = setTimeout(() => { if (!ended && all.includes(e)) paintPerson(e); }, ms); };
  const handPoint = e => { const [hx, hy] = handAt(e.p.look, !!e.seat), q = SIZE * e.size(); return [e.x + hx * q, e.y + (hy - e.ref) * q]; };

  /* ---- what is under a finger */
  const inPerson = (e, x, y) => { const q = SIZE * e.size(); let fx = (x - e.x) / q, fy = (y - e.y) / q; if (e.seat?.lie) [fx, fy] = [-fy, fx]; fy += e.ref; const m = e.m, head = Math.hypot(fx, (fy - m.head) * .9); return head < 135 || Math.abs(fx) < 78 && fy > m.head && fy < m.foot + 12; };
  const inThing = (e, x, y) => Math.abs(x - e.x) < Math.max(38, e.t.w / 2 + 8) && y < e.y + 16 && y > e.y - Math.max(70, e.t.h + 10);
  const pick = (x, y) => {
    const list = [...things.filter(t => !t.by && !t.drag), ...all.filter(e => !e.drag && e.walk === undefined)].sort((a, b) => (b.z ?? b.y) - (a.z ?? a.y) || (a.kind === 'thing' ? -1 : 1));
    for (const e of list) { if (e.kind === 'thing') { if (inThing(e, x, y)) return e; } else { const t = heldBy(e); if (t) { const [hx, hy] = handPoint(e); if (Math.abs(x - hx) < Math.max(44, t.t.w / 2) && y < hy + 44 && y > hy - t.t.h * .8 - 12) return { kind: 'held', t, e }; } if (inPerson(e, x, y)) return e; } }
    return fixed.filter(e => e.f.tap && Math.abs(x - e.x) < e.f.w / 2 && y < e.y && y > e.y - e.f.h).sort((a, b) => b.z - a.z)[0]; };

  /* ---- dragging and tapping, several fingers at once */
  const fingers = new Map(), toWorld = e => { const r = view.getBoundingClientRect(); return [(e.clientX - r.left - OX) / K, (e.clientY - r.top - OY) / K]; };
  const lift = (e, x, y, g) => { e.drag = e.lift = true; if (e.kind === 'person') { if (e.seat) { stand(e); g.dy = e.m.foot * SIZE * .6; } e.pose = 'twirl'; paintPerson(e, { mouth: 'open', eyes: undefined }); } play('tap'); move(e, x, y, g); };
  const nearSeat = e => { const hx = e.x, hy = e.y - (e.m.foot - e.m.hip) * SIZE; return seats.filter(s => !s.by && Math.abs(hx - s.x) < (s.lie ? 260 : 120) && (Math.abs(hy - s.y) < 130 || Math.abs(e.y - s.y) < 110)).sort((a, b) => Math.hypot(a.x - hx, a.y - hy) - Math.hypot(b.x - hx, b.y - hy))[0]; };
  const move = (e, x, y, g) => { e.x = x + g.dx; e.y = y + g.dy; put(e, true); if (e.kind === 'person') { const s = nearSeat(e); if (g.glow !== s) { g.glow?.fix.el.classList.remove('glow'); s?.fix.el.classList.add('glow'); g.glow = s; } tray.classList.toggle('home', g.cy > tray.getBoundingClientRect().top); } };
  const drop = (e, g) => {
    e.drag = e.lift = false; g.glow?.fix.el.classList.remove('glow'); tray.classList.remove('home');
    if (e.kind === 'thing') { const who = all.filter(p => p.walk === undefined && inPerson(p, e.x, e.y - e.t.h / 2)).sort((a, b) => (b.z ?? b.y) - (a.z ?? a.y))[0]; if (who && !who.seat?.lie) return take(who, e); play('drop'); return settle(e); }
    e.pose = undefined; if (g.cy > tray.getBoundingClientRect().top) return leave(e);
    const glass = fixed.find(f => f.f.tap === 'mirror'), mirrored = glass && Math.abs(e.x - glass.x) < 100 && Math.abs(e.y - glass.y) < 120, s = !mirrored && nearSeat(e);
    if (s) { sitOn(e, s); if (s.lie && heldBy(e)) letGo(heldBy(e), s.x + 120, D.floor[1]); play('boing'); } else { e.x = clamp(e.x, 60, 1540); e.y = clamp(e.y, D.floor[0], D.floor[1]); play('drop'); }
    paintPerson(e, s?.lie ? undefined : { mouth: 'grin', closed: true }); if (!s?.lie) calmFace(e); put(e); jig(e, 'land'); notePerson(e); if (mirrored) dressUp(e); };
  const tapPerson = e => {
    const t = heldBy(e); if (e.seat?.lie) { paintPerson(e, { mouth: 'open' }); calmFace(e, 1300); jig(e, 'hop'); return play('boing'); }
    if (t?.t.eat) { play('munch'); paintPerson(e, { mouth: 'open' }); jig(e, 'munch'); setTimeout(() => { if (ended || t.by !== e) return; burst(...handPoint(e), 8); t.v = (t.v + 1) % t.t.vs.length; paintThing(t); paintPerson(e, { mouth: 'grin', closed: true }); calmFace(e); noteThing(t); }, 620); return; }
    if (!e.seat) e.c.pose = TAPS[(TAPS.indexOf(e.c.pose) + 1) % TAPS.length]; paintPerson(e, { mouth: 'grin' }); calmFace(e); jig(e, ['hop', 'twirl', 'sway'][Math.floor(Math.random() * 3)]); play('twirl'); keep(); };
  const tapThing = e => {
    const k = e.t.tap; if (k === 'confetti') { play('surprise'); jig(e, 'hop'); return burst(e.x + 30, e.y - 130, 34, 'paper'); } if (k === 'flash') { play('snap'); jig(e, 'hop'); view.classList.remove('flashing'); void view.offsetWidth; return view.classList.add('flashing'); }
    if (k === 'candle') { e.lit = !e.lit; paintThing(e); play(e.lit ? 'heart' : 'off'); jig(e, 'hop'); return; } if (k === 'hug') { play('heart'); burst(e.x, e.y - 70, 8); return jig(e, 'hop'); }
    e.v = (e.v + 1) % e.t.vs.length; paintThing(e); jig(e, k === 'meow' || k === 'woof' ? 'jump' : 'hop'); play(k === 'poof' ? 'boing' : k || 'pop'); if (k === 'poof') burst(e.x, e.y - 40, 10, 'soft'); noteThing(e); };
  const tapFix = e => {
    const k = e.f.tap; if (k === 'mirror') return dressUp(); if (k === 'go') return running ? stopShow() : startShow(); if (k === 'curtain') { bits.open = bits.open ? 0 : 1; e.el.classList.toggle('open', !!bits.open); play('twirl'); return keep(); }
    if (k === 'light') { bits.light = ((bits.light || 0) + 1) % 5; play('paint'); mood(); return keep(); } if (k === 'night') { bits.night = bits.night ? 0 : 1; play('lock'); paintFix(e); drawBack(); mood(); return keep(); }
    if (k === 'music') { bits.music = bits.music ? 0 : 1; play('bell'); mood(); return keep(); }
    if (k === 'scoop') { const c = things.find(t => t.id === 'cone'); play('bell'); if (c.by || c.drag) { c.v = (c.v + 1) % c.t.vs.length; paintThing(c); if (c.by) paintPerson(c.by); return; } c.v = (c.v + 1) % c.t.vs.length; paintThing(c); c.x = 1340; c.on = 'bar'; level(c); put(c, true); jig(c, 'jump'); burst(1340, 560, 8); noteThing(c); } };
  const mood = () => { const on = things.length && all; dark.className = 'dark' + (bits.night ? ' night' : '') + (running ? ' showtime' : ''); dark.style.setProperty('--beam', ['#fff1b8', '#ff8fb4', '#8fd6f2', '#b9f09a', '#c9a6ff'][bits.light || 0]); view.classList.toggle('lit', place === 'show'); world.classList.toggle('dance', !!bits.music); tune(running ? 'show' : bits.music ? 'room' : null); return on; };

  view.addEventListener('pointerdown', ev => {
    if (ev.button || ev.target.closest('button')) return; ev.preventDefault(); const [x, y] = toWorld(ev), hit = pick(x, y); if (!hit) return; try { view.setPointerCapture(ev.pointerId); } catch { /* gone */ }
    const g = { hit, x, y, sx: ev.clientX, sy: ev.clientY, cy: ev.clientY, t: performance.now(), dx: 0, dy: 0 }; if (hit.kind === 'person' || hit.kind === 'thing') { if ([...fingers.values()].some(f => f.hit === hit)) return; g.dx = hit.x - x; g.dy = hit.y - y; } fingers.set(ev.pointerId, g); });
  const onMove = ev => { const g = fingers.get(ev.pointerId); if (!g) return; if (g.chip) return pull(g, ev); g.cy = ev.clientY; const far = Math.hypot(ev.clientX - g.sx, ev.clientY - g.sy) > 9, [x, y] = toWorld(ev);
    if (!g.on) { if (!far || g.hit.kind === 'fix') return; if (g.hit.kind === 'held') { const { t } = g.hit; t.by && letGo(t); g.hit = t; g.dx = 0; g.dy = t.t.h * .4; } g.on = true; return lift(g.hit, x, y, g); } move(g.hit, x, y, g); };
  const onUp = (ev, off) => { const g = fingers.get(ev.pointerId); if (!g) return; fingers.delete(ev.pointerId); if (g.chip) return; const e = g.hit; if (g.on) return drop(e, g); if (off) return; if (e.kind === 'person') tapPerson(e); else if (e.kind === 'thing') tapThing(e); else if (e.kind === 'held') e.t.t.eat ? tapPerson(e.e) : tapPerson(e.e); else tapFix(e); };
  // a picture pulled up out of the row turns into the person. Listened to on the window: a fast mouse leaves the picture at once.
  const pull = (g, ev) => { if (!(g.sy - ev.clientY > 14 || ev.pointerType === 'mouse' && Math.hypot(ev.clientX - g.sx, ev.clientY - g.sy) > 14)) return; fingers.delete(ev.pointerId); const [x, y] = toWorld(ev); let e = all.find(q => q.c.p === g.chip); if (e && (e.drag || e.walk !== undefined)) return; e ??= enter(g.chip, x, y); if (!e) return; if (e.seat) { stand(e); paintPerson(e); }
    try { ev.target.releasePointerCapture?.(ev.pointerId); } catch { /* none held */ } const n = { hit: e, on: true, dx: 0, dy: e.m.foot * SIZE * .5, cy: ev.clientY, sx: 0, sy: 0 }; fingers.set(ev.pointerId, n); lift(e, x, y, n); };
  addEventListener('pointermove', onMove); const up = ev => onUp(ev), cancel = ev => onUp(ev, true); addEventListener('pointerup', up); addEventListener('pointercancel', cancel);

  /* ---- bringing people in */
  const spot = () => { const [a, b] = D.floor; for (const [x, q] of [[800, .8], [590, .62], [1010, .62], [390, .86], [1210, .86], [700, .2], [900, .2], [200, .6], [1400, .6]]) { const y = a + (b - a) * q; if (!all.some(e => !e.seat && Math.abs(e.x - x) < 95 && Math.abs(e.y - y) < 90)) return [x, y]; } return [800, b]; };
  const enter = (id, x, y) => { if (all.length >= MAX) { play('off'); tray.classList.remove('full'); void tray.offsetWidth; tray.classList.add('full'); return null; } const c = { p: id, x, y }; sv.cast.push(c); const e = person(c); paintPerson(e); put(e, true); crew(); return e; };
  function crew() { for (const b of tray.querySelectorAll('.chip')) { b.classList.toggle('here', sv.cast.some(c => c.p === b.dataset.id)); b.classList.toggle('wait', all.length >= MAX && !b.classList.contains('here')); } }
  for (const p of S.people) { const cv = h('canvas', { width: 180, height: 180 }), b = h('button', { type: 'button', class: 'chip', 'data-id': p.id, 'aria-label': 'Bring this person' }, cv); later(cv, () => { const x = cv.getContext('2d'), m = measure(p.look); x.setTransform(.58, 0, 0, .58, 90, 104 - .58 * m.head); figure(x, p.look, {}); });
    b.addEventListener('pointerdown', ev => { if (ev.button) return; fingers.set(ev.pointerId, { chip: p.id, sx: ev.clientX, sy: ev.clientY }); });
    const call = () => { const e = all.find(q => q.c.p === p.id); if (e) { jig(e, 'jump'); return play('pop'); } const [x, y] = spot(), n = enter(p.id, x, y); if (!n) return; jig(n, 'arrive'); notePerson(n); play('pop'); };
    b.addEventListener('pointerup', ev => { if (fingers.get(ev.pointerId)?.chip) { fingers.delete(ev.pointerId); call(); } }); // not on click: a browser may drop the click that follows a drag
    b.addEventListener('click', ev => { if (!ev.detail) call(); }); /* keyboard */ tray.append(b); }

  /* ---- the mirror opens the closet */
  function dressUp(e) { if (e) { notePerson(e); play('surprise'); return app.closet(e.c.p, place); } if (!all.length) { play('off'); return nudge(); } if (all.length === 1) return dressUp(all[0]);
    play('tap'); const box = app.over('who', 'Who wants a new look?', h('div', { class: 'faces' }, all.map(q => { const c = h('canvas', { width: 300, height: 300 }), m = measure(q.p.look), x = c.getContext('2d'); x.setTransform(.95, 0, 0, .95, 150, 172 - .95 * m.head); figure(x, q.p.look, {}); return h('button', { type: 'button', 'data-pick': q.c.p, 'aria-label': 'Style this person', onclick: () => { box.remove(); dressUp(q); } }, c); })), btn('close', 'Close', () => { play('tap'); box.remove(); }, 'x')); }

  /* ---- the fashion show: everyone on their feet walks, one after another. With nobody standing, the seated ones take turns. */
  async function startShow() {
    const run = ++app.runs; running = run; const on = () => running === run && !ended; let line = all.filter(e => !e.seat && !e.drag); const turns = !line.length; if (turns) line = [...all]; if (!line.length) { running = 0; play('off'); return nudge(); }
    const cur = fixed.find(f => f.id === 'curtain'), [a, b] = D.walk; mood(); play('surprise'); fixed.find(f => f.id === 'go').el.classList.add('going'); cur.el.classList.add('open');
    const hide = e => { e.was = { x: e.x, y: e.y, z: e.z, seat: e.seat }; e.walk = a[2]; e.el.classList.add('fade'); }; if (!turns) line.forEach(hide); // the ones on their feet wait behind the curtain
    const walkTo = async (e, [x, y, z], ms) => { e.x = x; e.y = y; e.walk = z; e.z = Math.max(636, y); e.el.style.transition = `transform ${ms}ms linear`; e.el.style.transform = `translate(${x}px,${y}px) scale(${z})`; e.el.style.zIndex = Math.round(e.z); await wait(ms); };
    for (const e of line) { if (!on() || !all.includes(e)) break; if (e.drag) continue; if (turns) hide(e); await wait(260); if (!on()) break; e.seat = null; e.pose = 'easy'; paintPerson(e); e.z = 636; e.x = a[0]; e.y = a[1]; put(e, true); await wait(40); e.el.classList.remove('fade'); jig(e, 'strut');
      await walkTo(e, b, calm.matches ? 30 : 2300); if (!on()) break; e.pose = ['cheer', 'hip', 'peace', 'twirl', 'star', 'proud'][Math.floor(Math.random() * 6)]; paintPerson(e, { mouth: 'grin' }); jig(e, 'twirl'); burst(b[0], b[1] - 330, 16); clap(); all.filter(q => q.seat).forEach(q => jig(q, 'cheer')); await wait(1500); if (!on()) break;
      e.pose = 'wave'; paintPerson(e, { mouth: 'grin', closed: true }); play('snap'); await wait(900); if (!on()) break; e.pose = 'easy'; paintPerson(e); jig(e, 'strut'); await walkTo(e, a, calm.matches ? 30 : 1900); if (!on()) break; e.el.classList.add('fade'); await wait(240); if (turns) goBack(e); }
    if (on()) { clap(); burst(800, 560, 30, 'paper'); stopShow(); } }
  const goBack = e => { if (!e.was) return; const w = e.was; e.was = null; e.walk = undefined; e.pose = undefined; e.x = w.x; e.y = w.y; e.z = w.z; e.seat = w.seat; paintPerson(e); put(e, true); e.inner.className = 'in'; e.el.classList.remove('fade'); };
  function stopShow() { running = 0; for (const e of all) goBack(e); mood(); const g = fixed.find(f => f.id === 'go'); g?.el.classList.remove('going'); fixed.find(f => f.id === 'curtain')?.el.classList.toggle('open', !!bits.open); }

  /* ---- put things back where they started */
  const tidyUp = () => { play('twirl'); for (const t of things) { if (t.drag) continue; if (t.by) { const e = t.by; t.by = null; delete e.c.hold; t.el.style.visibility = ''; paintPerson(e); } t.x = t.t.x; t.y = t.t.y; t.on = t.t.on; level(t); put(t); delete sv.things[t.id]; } keep(); };

  /* ---- fitting the screen */
  const drawBack = () => { const r = view.getBoundingClientRect(), k = Math.min(1.5, dpr()); back.width = Math.round(r.width * k); back.height = Math.round(r.height * k); const x = back.getContext('2d'); x.fillStyle = D.sky; x.fillRect(0, 0, back.width, back.height); x.setTransform(k * K, 0, 0, k * K, k * OX, k * OY); D.draw(x, bits); };
  const fit = () => { const r = view.getBoundingClientRect(); if (!r.width) return; K = Math.min(r.width / 1600, r.height / 1200); OX = (r.width - 1600 * K) / 2; OY = (r.height - 1200 * K) * (r.height > r.width ? .62 : .5); world.style.transform = `translate(${OX}px,${OY}px) scale(${K})`; drawBack(); fixed.forEach(paintFix); things.forEach(paintThing); all.forEach(e => { paintPerson(e); put(e, true); }); };
  const root = app.root; root.append(view, h('div', { class: 'top' }, btn('map', 'Back to the map', () => { play('tap'); app.town(); }), h('span', { class: 'gap' }), btn('broom', 'Tidy up', tidyUp)), tray); world.append(dark);
  for (const c of sv.cast) { const e = person(c), s = c.seat && seats.find(q => q.id === c.seat && !q.by); if (s) sitOn(e, s); else { delete c.seat; e.x = clamp(e.x, 40, 1560); e.y = clamp(e.y, D.floor[0], D.floor[1]); } const t = c.hold && things.find(q => q.id === c.hold && !q.by); if (t) { t.by = e; t.el.style.visibility = 'hidden'; } else delete c.hold; }
  for (const t of things) { level(t); put(t, true); } fit(); crew(); mood(); const ro = new ResizeObserver(() => { if (Math.abs(view.clientWidth - back.width / Math.min(1.5, dpr())) > 2 || Math.abs(view.clientHeight - back.height / Math.min(1.5, dpr())) > 2) fit(); }); ro.observe(view);
  return { end() { ended = true; stopShow(); timers.forEach(clearTimeout); all.forEach(e => clearTimeout(e.face)); tune(null); ro.disconnect(); removeEventListener('pointermove', onMove); removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel); }, refresh() { app.again(place); } };
}
