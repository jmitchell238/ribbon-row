// Ribbon Row: the street, the closet, the photo spot, the look book and the album.
import { CATS, CAT, PAINTS, HAIR_PAINTS, SKINS, PATTERN_IDS, shelf, version, surprise, tidy } from './catalog.js';
import { PATTERNS, Pen, path, P } from './art/rig.js';
import { figure, measure, tile, POSES } from './art/figure.js';
import { BACKDROPS } from './backdrops.js';
import { MAP } from './world.js';
import { scene } from './scene.js';
import { loadPacks, loaded, own } from './packs.js';
import { gifts } from './gifts.js';
import { Store, newId } from './store.js';
import { h, icon, btn, grid, later, dpr } from './dom.js';
import { play, sound, mute } from './sound.js';
import { GAME_VERSION, HUB_URL } from './config.js';

const root = document.getElementById('app'), store = new Store(), calm = matchMedia('(prefers-reduced-motion: reduce)');
let S = store.state, screen = null;
const fromHub = (() => { try { const y = sessionStorage.getItem('ribbon-row:hub') === '1' || new URLSearchParams(location.search).get('from') === 'hub' || document.referrer.includes('/arcade-hub'); if (y) sessionStorage.setItem('ribbon-row:hub', '1'); return y; } catch { return false; } })();
const person = () => S.people.find(p => p.id === S.cur) || S.people[0];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// paint someone standing at the bottom of a canvas. Only called when something changed.
const HALF = 205;
function stand(cv, look, { w, h: H, pose, face, foot = 14, room = 1, by = 0, scale }) {
  const k = dpr(), W = Math.round(w * k), T = Math.round(H * k); if (cv.width !== W) cv.width = W; if (cv.height !== T) cv.height = T;
  const x = cv.getContext('2d'), m = measure(look, pose), s = scale || Math.min((H - foot) / (m.foot - m.top) * room, w / (HALF * 2) * (by || 1));
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, T); x.setTransform(k * s, 0, 0, k * s, k * w / 2, k * (H - foot) - k * s * m.foot); figure(x, look, { pose, face }); return s;
}
const card = (look, w, H, o = {}) => { const cv = h('canvas', { class: 'pic', style: `width:${w}px;height:${H}px` }); later(cv, () => stand(cv, look, { w, h: H, foot: H * .04, ...o })); return cv; };

function show(make, ...a) { store.flush(); document.querySelectorAll('.over').forEach(e => e.remove()); screen?.end?.(); root.replaceChildren(); screen = make(...a) || {}; root.dataset.screen = make.name; }
function over(cls, label, ...kids) { const e = h('section', { class: 'over ' + cls, role: 'dialog', 'aria-label': label }, ...kids); document.body.append(e); return e; }
function burst(host, big) { if (calm.matches) return; for (let i = 0; i < (big ? 18 : 9); i++) { const a = Math.random() * 6.28, d = 90 + Math.random() * (big ? 260 : 170), s = h('i', { class: 'spark', style: `--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;--c:${['#ffd24a', '#ff6f9f', '#6fdcd0', '#a684ea', '#ffffff'][i % 5]};animation-delay:${Math.random() * 90}ms` }); host.append(s); setTimeout(() => s.remove(), 900); } }

/* ---------------------------------------------------------------- the town map */
const app = { root, store, calm, over, runs: 0, state: () => S, town: () => show(town), again: place => visit(place), closet: (id, place) => { S.cur = id; store.touch(); closet.from = place; show(closet); }, burst: (host, big) => burst(host, big), pose: () => show(photo), wear: cat => { closet.from = null; closet.cat = cat; show(closet); } };
function visit(place) { store.flush(); document.querySelectorAll('.over').forEach(e => e.remove()); screen?.end?.(); screen = null; root.replaceChildren(); root.dataset.screen = 'scene'; screen = scene(app, place); }
const topBar = (...first) => h('header', { class: 'bar' }, fromHub && btn('hub', 'Back to the arcade', () => { store.flush().then(() => location.assign(HUB_URL)); }), ...first, h('h1', {}, 'Ribbon Row'), h('span', { class: 'gap' }), btn('book', 'Look book', () => book()), btn('album', 'Photo album', () => album()), btn(sound.muted ? 'quiet' : 'loud', 'Sound', e => { mute(!sound.muted); e.currentTarget.replaceChildren(icon(sound.muted ? 'quiet' : 'loud')); play('tap'); }), gear());
const NAMES = { shop: 'The dressing-up shop', show: 'The fashion show', room: 'The sleepover room', cafe: 'The street cafe', gifts: 'The gift shop' };
function town() {
  closet.from = null; const back = h('canvas', { class: 'back' }), land = h('div', { class: 'world' }), view = h('div', { class: 'view' }, back, land); let was = '';
  const draw = force => { const r = view.getBoundingClientRect(), size = r.width + 'x' + r.height; if (!r.width || force !== true && size === was) return; was = size; const d = dpr(), K = Math.min(r.width / 1600, r.height / 1150), OX = (r.width - 1600 * K) / 2, OY = (r.height - 1150 * K) / 2 - 10 * K; back.width = r.width * d; back.height = r.height * d; const x = back.getContext('2d'); x.setTransform(d * K, 0, 0, d * K, d * OX, d * OY); MAP.draw(x);
    land.style.transform = `translate(${OX}px,${OY}px) scale(${K})`; land.replaceChildren(...Object.entries(MAP.places).filter(([id]) => id !== 'gifts' || loaded.size).map(([id, m]) => { const k = Math.min(3, K * d), c = h('canvas', { width: Math.ceil(480 * k), height: Math.ceil(500 * k) }), g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 230 * k, 430 * k); g.fillStyle = 'rgba(50,90,50,.25)'; g.beginPath(); g.ellipse(0, 0, 210, 26, 0, 0, 7); g.fill(); m.draw(g);
      // up to three of the people who are there stand outside
      const who = (S.scenes[id]?.cast || []).map(q => S.people.find(p => p.id === q.p)).filter(Boolean).slice(0, 3); who.forEach((p, i) => { const f = measure(p.look); g.save(); g.translate((i - (who.length - 1) / 2) * 92, 40); g.scale(.2, .2); g.translate(0, -f.foot); figure(g, p.look, {}); g.restore(); });
      return h('button', { type: 'button', class: 'spotty', 'data-place': id, 'aria-label': NAMES[id], style: `left:${m.x - 230}px;top:${m.y - 430}px`, onclick: () => { play('pop'); id === 'shop' ? show(street) : id === 'gifts' ? show(gifts, app) : visit(id); } }, c); })); };
  root.append(view, topBar()); draw(); const ro = new ResizeObserver(draw); ro.observe(view); return { end: () => ro.disconnect(), refresh: () => draw(true) };
}

/* ---------------------------------------------------------------- the street */
function street() {
  closet.from = null; const plus = S.people.length, colors = ['#e5404f', '#2fa79a', '#6c4fc0', '#ffb02e', '#4f8fe0', '#ff6f9f'];
  const go = id => { S.cur = id; play('pop'); store.touch(); show(closet); };
  const row = grid({ dir: 'x', cls: 'shops', cell: el => [Math.max(210, Math.min(el.clientWidth / 4.4, el.clientHeight * .44)), el.clientHeight], make: i => {
    const c = colors[i % 6], p = S.people[i], add = i === plus, el = row.el, w = Math.max(210, Math.min(el.clientWidth / 4.4, el.clientHeight * .44)), H = el.clientHeight;
    const front = h('button', { type: 'button', class: 'shop', style: `--c:${c}`, 'data-person': add ? 'new' : p.id, 'aria-label': add ? 'Somebody new' : 'Style this person' }, h('span', { class: 'sign' }), h('span', { class: 'awning' }), h('span', { class: 'door' }), add ? h('span', { class: 'new' }, icon('plus')) : (() => { const m = measure(p.look), T = H * .9; return card(p.look, w - 8, T, { foot: H * .05, scale: Math.min((w - 8) / 370, T / 840, (T - H * .06) / (m.foot - m.top)) }); })());
    front.addEventListener('click', () => { if (!add) return go(p.id); const n = { id: newId(), look: surprise(S.people[i % S.people.length].look), at: Date.now() }; n.look.size = CAT.people.items[i % 3]; n.look.skin = SKINS[Math.floor(Math.random() * 12)]; S.people.push(n); play('surprise'); go(n.id); }); return front; } });
  const bar = topBar(btn('map', 'Back to the map', () => { play('tap'); show(town); }));
  root.append(h('div', { class: 'sky' }), bar, row.el, h('div', { class: 'pavement' })); row.set(plus + 1);
  const at = S.people.findIndex(p => p.id === S.cur); if (at > 2) requestAnimationFrame(() => { row.el.scrollLeft = (at - 1) * row.el.scrollWidth / (plus + 1); });
  return { refresh: () => show(street) };
}

/* ---------------------------------------------------------------- the closet */
const undoStacks = new Map();
function closet() {
  let p = person(), cat = closet.cat || 'top', list = [], wake = 0, blink = 0;
  const hist = undoStacks.get(p.id) || { back: [], fwd: [] }; undoStacks.set(p.id, hist);
  const big = h('canvas', { class: 'big', 'aria-label': 'The person you are styling' }), stage = h('div', { class: 'stage' }, h('div', { class: 'rug' }), h('div', { class: 'body' }, big));
  const paintBig = face => { const r = stage.getBoundingClientRect(); if (!r.width) return; const w = Math.round(r.width), H = Math.round(r.height - parseFloat(getComputedStyle(big.parentNode).bottom) - 6); big.style.width = w + 'px'; big.style.height = H + 'px'; stand(big, p.look, { w, h: H, foot: 16, by: 1.1, face }); };
  const HAPPY = [{ mouth: 'grin', closed: true }, { mouth: 'grin', brows: 'up' }, { mouth: 'smile', shy: 1, brows: 'worry', closed: true }, { mouth: 'open', eyes: 'sparkle' }, { mouth: 'grin', closed: 1 }];
  const react = move => { const face = ['eyes', 'brows', 'mouth', 'cheeks'].includes(cat) ? { } : HAPPY[Math.floor(Math.random() * HAPPY.length)]; paintBig(face); const b = big.parentNode; b.className = 'body'; void b.offsetWidth; if (!calm.matches) b.classList.add(move || (face.shy ? 'sway' : ['twirl', 'hop', 'sway'][Math.floor(Math.random() * 3)])); clearTimeout(wake); wake = setTimeout(() => paintBig(), 950); };
  // idle blink: two paints every few seconds, none while she is busy
  const idle = () => { blink = setTimeout(() => { if (!document.hidden && !calm.matches) { paintBig({ closed: true }); setTimeout(() => paintBig(), 130); } idle(); }, 4200 + Math.random() * 3000); };
  const change = (next, move, snd) => { if (same(next, p.look)) return; hist.back.push(p.look); if (hist.back.length > 120) hist.back.shift(); hist.fwd = []; put(next); play(snd || 'pop'); react(move); burst(stage); };
  const put = look => { p.look = look; p.at = Date.now(); store.touch(); marks(); };
  const step = (from, to, snd) => { if (!hist[from].length) return; hist[to].push(p.look); put(hist[from].pop()); play(snd); react('hop'); tray(); };

  const undo = btn('undo', 'Undo', () => step('back', 'fwd', 'undo')), redo = btn('redo', 'Redo', () => step('fwd', 'back', 'redo'));
  const heart = btn('heart', 'Save this look', () => { S.looks.unshift({ id: newId(), look: structuredClone(p.look), at: Date.now() }); store.flush(); play('heart'); burst(stage, 1); react('hop'); bookBtn.classList.remove('bump'); void bookBtn.offsetWidth; bookBtn.classList.add('bump'); }, 'love');
  const gift = btn('gift', 'Surprise me', () => { change(surprise(p.look, S.locks), 'twirl', 'surprise'); tray(); }, 'gift'), bookBtn = btn('book', 'Look book', () => book(r => { change(structuredClone(r.look), 'twirl'); tray(); }));
  stage.append(h('div', { class: 'top' }, closet.from ? btn('check', 'Done, back to the others', () => { play('pop'); visit(closet.from); }, 'yes') : btn('home', 'Back to the street', () => { play('tap'); show(street); }), h('span', { class: 'gap' }), bookBtn, btn('camera', 'Photo spot', () => { play('tap'); show(photo); })), h('div', { class: 'low' }, undo, redo, h('span', { class: 'gap' }), heart, gift));

  // the strip of picture buttons
  const strip = h('nav', { class: 'strip', 'aria-label': 'Kinds of things' }), tabs = new Map();
  for (const c of CATS) { const cv = h('canvas', { width: 144, height: 144 }), b = h('button', { type: 'button', class: 'tab', 'data-cat': c.id, 'aria-label': c.id, onclick: () => { play('tap'); open(c.id); } }, cv, h('span', { class: 'pad' }, icon('locked'))); tabs.set(c.id, b); strip.append(b);
    later(cv, () => { const x = cv.getContext('2d'); if (c.id === 'people') { x.setTransform(.36, 0, 0, .36, 72, 94); figure(x, { ...S.people[0].look, hat: null }, {}); } else { x.scale(.72, .72); tile(x, c.id, version(c.id, { socks: 0, shoes: 0, dress: 0, wear: 0, back: 0, hat: 0, jacket: 0, bangs: 0, bottom: 0 }[c.id] ?? 0, c.id === 'brows' ? 1 : 0)); } }); }

  const pieceOf = id => CAT[id].paint === 'hair' ? { id: p.look[id], ...p.look.hair } : p.look[id];
  const wearing = v => { const n = pieceOf(cat); return !!n && !!v && n.id === v.id && (n.a || null) === (v.a || null) && (n.b || null) === (v.b || null) && (n.p || '') === (v.p || ''); };
  const wear = v => { const n = structuredClone(p.look), c = CAT[cat];
    if (v === null) { if (!n[cat]) return; n[cat] = null; return change(n, 'hop', 'off'); }
    if (wearing(v) && c.off) { n[cat] = null; return change(n, 'hop', 'off'); }
    if (c.paint === 'hair') { n[cat] = v.id; n.hair = { a: v.a, b: v.b, p: v.p }; } else n[cat] = { ...v };
    if (cat === 'top' || cat === 'bottom') { n.dress = null; if (cat === 'top' && !n.bottom) n.bottom = version('bottom', 1, 0); }
    change(n); tray(); };
  const size = el => { const w = el.clientWidth, n = w > 760 ? 4 : w > 380 ? 3 : w > 230 ? 3 : 2; return [Math.floor(w / n), Math.floor(w / n)]; };
  const shelfGrid = grid({ cell: size, make: i => {
    const v = list[i], b = h('button', { type: 'button', class: 'tile', 'data-i': i, 'aria-label': v === null ? 'Take it off' : v.size ? v.size : v.id }), px = Math.min(340, Math.round((size(shelfGrid.el)[0] - 12) * dpr())); b.v = v;
    if (v === null) { b.append(icon('off')); b.classList.add('none'); } else { const cv = h('canvas', { width: px, height: px }); b.append(cv); later(b, () => { const x = cv.getContext('2d'); if (v.size) { const q = { ...p.look, size: v.size, hat: null, wear: null, hold: null }, m = measure(q), s = px * .94 / 760; x.setTransform(s, 0, 0, s, px / 2, px * .97 - s * m.foot); figure(x, q, {}); } else { x.scale(px / 200, px / 200); tile(x, cat, v); } }); }
    b.classList.toggle('on', isOn(v)); b.addEventListener('click', () => { if (v?.size) { if (v.size !== p.look.size) { const n = structuredClone(p.look); n.size = v.size; change(n, 'hop'); } } else wear(v); }); return b; } });
  const isOn = v => v === null ? !p.look[cat] : v.size ? v.size === p.look.size : wearing(v);
  const marks = () => { for (const [, el] of shelfGrid.live) { const on = isOn(el.v); if (el.classList.contains('on') !== on) el.classList.toggle('on', on); } undo.disabled = !hist.back.length; redo.disabled = !hist.fwd.length; };

  // the paint tray
  const trayEl = h('div', { class: 'tray' }), swatch = (c, on, fn, label) => h('button', { type: 'button', class: 'sw' + (on ? ' on' : ''), style: `--c:${c}`, 'data-c': c, 'aria-label': label + ' ' + c, onclick: fn });
  const patTile = (name, a, b) => { const cv = h('canvas', { width: 96, height: 64 }); const x = cv.getContext('2d'), n = new Pen(x); x.scale(1.5, 1.5); x.fillStyle = a; x.fillRect(0, 0, 64, 43); const f = n.pat(name, b, a); if (f) { x.fillStyle = f; x.fillRect(0, 0, 64, 43); } return cv; };
  const tray = () => {
    const c = CAT[cat], kind = c.paint, now = cat === 'people' ? { a: p.look.skin } : pieceOf(cat), colors = kind === 'skin' ? SKINS : kind === 'hair' ? HAIR_PAINTS : PAINTS;
    const set = (key, val) => { const n = structuredClone(p.look); if (kind === 'skin') n.skin = val; else if (kind === 'hair') { if (key === 'a' && n.hair.b === n.hair.a) n.hair.b = val; n.hair[key] = val; } else { if (!n[cat]) n[cat] = version(cat, 0, 0); if (kind === 'eyes' && key === 'a') n[cat].b = val; n[cat][key] = val; if (cat === 'top' || cat === 'bottom') n.dress = null; } change(n, 'hop', 'paint'); tray(); };
    const rowOf = (key, usable) => h('div', { class: 'paints' + (usable ? '' : ' rest'), 'data-row': key }, h('span', { class: 'pot', style: `--c:${now?.[key] || (key === 'a' ? '#d9c3d6' : '#f1e6ef')}` }, pot(key)), h('div', { class: 'sws' }, colors.map(v => { const s = swatch(v, usable && now?.[key] === v, usable ? () => set(key, v) : null, key === 'a' ? 'Main colour' : 'Trim colour'); if (!usable) s.disabled = true; return s; })));
    const pats = kind === 'all' || kind === 'hair';
    trayEl.replaceChildren(rowOf('a', true), rowOf('b', ['all', 'two', 'hair', 'eyes'].includes(kind)), h('div', { class: 'pats' + (pats ? '' : ' rest'), 'data-row': 'p' }, PATTERN_IDS.map(id => { const b = h('button', { type: 'button', class: 'pt' + (pats && (now?.p || '') === id ? ' on' : ''), 'data-p': id || 'plain', 'aria-label': 'Pattern ' + (id || 'plain'), onclick: () => set('p', id) }, patTile(id, now?.a || '#d9c3d6', now?.b || '#ffffff')); b.disabled = !pats; return b; })));
  };
  // a little shirt showing which part each row paints
  const pot = key => { const cv = h('canvas', { width: 100, height: 100 }), x = cv.getContext('2d'); x.setTransform(.5, 0, 0, .5, 0, 0); const on = (kind => key)(), n = pieceOf(cat === 'people' ? 'top' : cat) || {}; if (cat === 'people') { x.setTransform(.62, 0, 0, .62, 50, 82); figure(x, { ...p.look, hat: null, wear: null, hold: null }, {}); return cv; }
    const v = { ...(n.id ? n : version(cat, 0, 0)) }; if (['mouth', 'brows'].includes(cat)) { tile(x, cat, v); return cv; } const dim = '#efe4ec'; if (on === 'a') v.b = CAT[cat].paint === 'eyes' ? v.b : CAT[cat].paint === 'hair' ? v.a : dim; else if (CAT[cat].paint !== 'hair' && CAT[cat].paint !== 'eyes') v.a = dim; v.p = ''; tile(x, cat, v); return cv; };

  const lockB = btn('unlocked', 'Keep this', () => { if (S.locks[cat]) delete S.locks[cat]; else S.locks[cat] = 1; play('lock'); store.touch(); locks(); }, 'lock'), one = btn('gift', 'Surprise just this', () => { change(surprise(p.look, {}, cat), null, 'surprise'); tray(); }, 'one');
  const locks = () => { for (const [id, b] of tabs) b.classList.toggle('kept', !!S.locks[id]); lockB.replaceChildren(icon(S.locks[cat] ? 'locked' : 'unlocked')); lockB.classList.toggle('on', !!S.locks[cat]); lockB.setAttribute('aria-pressed', !!S.locks[cat]); };
  const bin = btn('trash', 'This person moves away', () => { if (!bin.classList.contains('sure')) { bin.classList.add('sure'); bin.replaceChildren(icon('check')); play('off'); setTimeout(() => { bin.classList.remove('sure'); bin.replaceChildren(icon('trash')); }, 2600); return; } store.remove('people', p.id); S.cur = S.people[0].id; play('off'); show(street); }, 'bin');
  const open = id => { closet.cat = cat = id; for (const [k, b] of tabs) b.classList.toggle('on', k === id); tabs.get(id).scrollIntoView({ block: 'nearest', inline: 'nearest' }); list = id === 'people' ? CAT.people.items.map(size => ({ size })) : [...(CAT[id].off ? [null] : []), ...shelf(id)]; shelfGrid.set(list.length); tray(); locks(); bin.hidden = id !== 'people' || !!closet.from || S.people.length < 2; };

  root.append(stage, strip, h('div', { class: 'shelf' }, h('div', { class: 'head' }, one, bin, h('span', { class: 'gap' }), lockB), shelfGrid.el, trayEl));
  open(cat); paintBig(); marks(); idle();
  const ro = new ResizeObserver(() => paintBig()); ro.observe(stage);
  return { end() { clearTimeout(wake); clearTimeout(blink); ro.disconnect(); }, refresh() { p = person(); paintBig(); marks(); tray(); } };
}

/* ---------------------------------------------------------------- pictures */
const FACES = { own: {}, grin: { mouth: 'grin' }, laugh: { mouth: 'grin', closed: true }, wink: { mouth: 'tongue', closed: 1 }, shy: { mouth: 'smile', closed: true, shy: 1, brows: 'worry' }, wow: { mouth: 'round', eyes: 'sparkle', brows: 'up' }, cool: { mouth: 'smirk', brows: 'bold' }, sleepy: { mouth: 'round', eyes: 'sleepy', brows: 'soft' } };
function snapshot(cv, r, w, H) { const k = dpr(); cv.width = Math.round(w * k); cv.height = Math.round(H * k); const x = cv.getContext('2d'), s = cv.width / 600; x.setTransform(s, 0, 0, s, 0, 0); (BACKDROPS[r.bg] || BACKDROPS.shop)(x); const m = measure(r.look, r.pose), z = Math.min(1.12, 690 / (m.foot - m.top)); x.fillStyle = 'rgba(70,30,90,.2)'; x.beginPath(); x.ellipse(300, 742, 105 * z, 15 * z, 0, 0, 7); x.fill(); x.setTransform(s * z, 0, 0, s * z, 300 * s, (742 - z * m.foot) * s); figure(x, r.look, { pose: POSES[r.pose] ? r.pose : 'easy', face: FACES[r.face] }); }
function photo() {
  const p = person(), r = photo.last = { bg: 'shop', pose: 'wave', face: 'own', ...photo.last, look: p.look }, cv = h('canvas', { class: 'shot' }), frame = h('div', { class: 'frame' }, cv, h('div', { class: 'flash' })), left = h('div', { class: 'spot' }, frame);
  const draw = () => { const b = left.getBoundingClientRect(), H = Math.min(b.height - (b.height < 560 ? 130 : 210), (b.width - 60) / .75), w = H * .75; if (H < 50) return; cv.style.width = w + 'px'; cv.style.height = H + 'px'; snapshot(cv, r, w, H); };
  const rowOf = (key, ids, paint) => h('div', { class: 'choices', 'data-row': key }, ids.map(id => { const c = h('canvas'), b = h('button', { type: 'button', class: 'pick' + (r[key] === id ? ' on' : ''), 'data-v': id, 'aria-label': key + ' ' + id, onclick: () => { r[key] = id; b.parentNode.querySelectorAll('.on').forEach(e => e.classList.remove('on')); b.classList.add('on'); play('pop'); draw(); } }, c); later(c, () => { const k = dpr(), w = c.clientWidth || 90, H = c.clientHeight || 110, s = Math[key === 'pose' ? 'min' : 'max'](w / 180, H / 220) * k, x = c.getContext('2d'); c.width = w * k; c.height = H * k; paint(x, id, (a, tx, ty) => x.setTransform(a * s, 0, 0, a * s, (c.width - 180 * s) / 2 + tx * s, (c.height - 220 * s) / 2 + ty * s)); }); return b; }));
  const body = (x, id, at) => { const m = measure(p.look, id), s = Math.min(212 / (m.foot - m.top), .42); at(s, 90, 216 - s * m.foot); figure(x, p.look, { pose: id }); }, bust = (x, id, at) => { const m = measure(p.look); at(.72, 90, 122 - .72 * m.head); figure(x, { ...p.look, glasses: null, hat: null }, { face: FACES[id] }); };
  const shutter = btn('camera', 'Take the picture', () => { S.photos.unshift({ id: newId(), look: structuredClone(p.look), bg: r.bg, pose: r.pose, face: r.face, at: Date.now() }); store.flush(); play('snap'); frame.classList.remove('click'); void frame.offsetWidth; frame.classList.add('click'); pics.classList.remove('bump'); void pics.offsetWidth; pics.classList.add('bump'); }, 'shutter'), pics = btn('album', 'Photo album', () => album());
  left.prepend(h('div', { class: 'top' }, btn('home', 'Back to the closet', () => { play('tap'); show(closet); }), h('span', { class: 'gap' }), pics)); left.append(shutter);
  root.append(left, h('div', { class: 'sets' }, rowOf('bg', Object.keys(BACKDROPS), (x, id, at) => { at(.3, 0, -10); BACKDROPS[id](x); }), rowOf('pose', Object.keys(POSES), body), rowOf('face', Object.keys(FACES), bust)));
  const ro = new ResizeObserver(draw); ro.observe(left); return { end: () => ro.disconnect(), refresh() {} };
}

/* ---------------------------------------------------------------- look book and album */
function pages(kind, label, onPick) {
  const ratio = kind === 'photos' ? 4 / 3 : 1.5, cell = el => { const n = Math.max(2, Math.round(el.clientWidth / 230)), w = Math.floor(el.clientWidth / n); return [w, Math.floor(w * ratio)]; };
  const g = grid({ cls: 'leaves', cell, make: i => { const r = S[kind][i], [w, H] = cell(g.el), iw = w - 20, ih = H - 20, cv = h('canvas', { style: `width:${iw}px;height:${ih}px` }); const b = h('button', { type: 'button', class: 'leaf ' + kind, 'data-id': r.id, 'aria-label': 'Open this one', onclick: () => { play('tap'); look(r); } }, cv); later(cv, () => kind === 'photos' ? snapshot(cv, r, iw, ih) : stand(cv, r.look, { w: iw, h: ih, foot: 12, room: .97 })); return b; } });
  const empty = h('div', { class: 'empty' }, icon(kind === 'photos' ? 'camera' : 'heart')), e = over('pages ' + kind, label, h('div', { class: 'top' }, icon(kind === 'photos' ? 'album' : 'book'), h('span', { class: 'gap' }), btn('close', 'Close', () => { play('tap'); e.remove(); }, 'x')), g.el, empty);
  const fill = keep => { empty.hidden = S[kind].length > 0; g.set(S[kind].length, keep); }; fill();
  const look = r => { const cv = h('canvas'), box = over('viewer', 'One picture', h('div', { class: 'sheet ' + kind }, cv), h('div', { class: 'acts' }, h('span', { class: 'gap' }),
    onPick || kind === 'looks' ? btn('check', 'Wear this', () => { box.remove(); e.remove(); if (onPick) onPick(r); else { const q = person(); const hst = undoStacks.get(q.id) || { back: [], fwd: [] }; hst.back.push(q.look); hst.fwd = []; undoStacks.set(q.id, hst); q.look = structuredClone(r.look); q.at = Date.now(); store.touch(); play('surprise'); show(closet); } }, 'yes') : null,
    (() => { const b = btn('trash', 'Throw away', () => { if (!b.classList.contains('sure')) { b.classList.add('sure'); b.replaceChildren(icon('check')); play('off'); setTimeout(() => { b.classList.remove('sure'); b.replaceChildren(icon('trash')); }, 2600); return; } store.remove(kind, r.id); play('off'); box.remove(); fill(true); }, 'bin'); return b; })(), btn('close', 'Close', () => { play('tap'); box.remove(); }, 'x')));
    const H = Math.min(innerHeight - 150, (innerWidth - 60) * (kind === 'photos' ? 4 / 3 : 1.5)), w = H / (kind === 'photos' ? 4 / 3 : 1.5); cv.style.width = w + 'px'; cv.style.height = H + 'px'; if (kind === 'photos') snapshot(cv, r, w, H); else stand(cv, r.look, { w, h: H, foot: 16, room: .97 }); };
}
const book = onPick => { play('tap'); pages('looks', 'Look book', onPick); }, album = () => { play('tap'); pages('photos', 'Photo album'); };

/* ---------------------------------------------------------------- for grown-ups: press and hold the gear */
function gear() { let t; const b = btn('gear', 'Grown-ups: press and hold', () => {}, 'gear'), stop = () => { clearTimeout(t); b.classList.remove('hold'); }; b.addEventListener('pointerdown', () => { b.classList.add('hold'); t = setTimeout(() => { stop(); grownups(); }, 900); }); for (const e of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(e, stop); b.addEventListener('contextmenu', e => e.preventDefault()); b.addEventListener('keydown', e => { if (e.key === 'Enter') grownups(); }); b.classList.toggle('warn', !store.safe); return b; }
function grownups() {
  const note = h('p', { class: 'note', role: 'status' }), say = t => { note.textContent = t; }, name = `ribbon-row-${new Date().toLocaleDateString('en-CA')}.json`;
  const out = async () => { const text = store.export(); const a = h('a', { href: URL.createObjectURL(new Blob([text], { type: 'application/json' })), download: name }); document.body.append(a); a.click(); a.remove(); say('Backup saved.'); };
  const file = h('input', { type: 'file', accept: '.json,application/json', 'aria-label': 'Backup file' }); file.addEventListener('change', async () => { try { const n = store.import(await file.files[0].text()); S = store.state; own(S.packs); say(n ? `Added ${n} from the backup.` : 'Everything in that backup is already here.'); screen.refresh?.(); } catch { say('That file is not a Ribbon Row backup.'); } file.value = ''; });
  const where = store.kept.device ? 'Saving works. Everything stays on this device.' : 'This browser is not keeping saves right now. Save a backup before closing.';
  const e = over('grown', 'For grown-ups', h('div', { class: 'note-card' }, h('h2', {}, 'For grown-ups'), h('p', {}, 'Ribbon Row is free, with no ads, purchases, accounts or tracking.'), h('p', { class: store.safe ? 'ok' : 'bad' }, where), h('p', {}, `${S.looks.length} looks, ${S.photos.length} photos and ${S.people.length} people so far.`), h('div', { class: 'rowb' }, h('button', { type: 'button', onclick: out }, 'Save a backup'), h('label', { class: 'file' }, 'Load a backup', file)), h('p', { class: 'small' }, 'Loading a backup adds to what is here and never replaces it.'), note, h('p', { class: 'small' }, `Version ${GAME_VERSION}`), h('button', { type: 'button', class: 'done', onclick: () => e.remove() }, 'Close')));
}

/* ---------------------------------------------------------------- start */
(async () => {
  await store.load(); S = store.state; await loadPacks(S.packs); show(town); document.getElementById('loading')?.remove();
  store.onchange = fresh => { S = store.state; own(S.packs); if (fresh) screen?.refresh?.(); document.querySelectorAll('.gear').forEach(b => b.classList.toggle('warn', !store.safe)); };
  if ('serviceWorker' in navigator && (location.hostname.endsWith('github.io') || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());
globalThis.__rr = { store, get state() { return S; } };
