// Saves. Each save is kept as two copies written in turn, with a checksum, so a half-written one never loses the game
// (the same way Buttonbrook does it). Every person, look and photo is a short recipe with its own id and time.
import { STREET, tidy } from './catalog.js';
const KEY = 'save', LISTS = ['people', 'looks', 'photos'];
const sum = t => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 0x01000193); return (h >>> 0).toString(16); };
const good = c => c && typeof c.text === 'string' && typeof c.seq === 'number' && sum(c.text) === c.sum;
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const fresh = () => ({ v: 1, people: STREET.map((look, i) => ({ id: 's' + i, look: structuredClone(look), at: 0 })), looks: [], photos: [], gone: {}, cur: 's0', locks: {}, scenes: {}, packs: {} });
const num = (v, d = 0) => Number.isFinite(+v) ? Math.round(+v) : d;
// a scene: who is there and where everything was left
function cleanScene(s) {
  if (!s || typeof s !== 'object') return null; const o = { at: +s.at || 0, cast: [], things: {}, bits: {} };
  for (const c of (Array.isArray(s.cast) ? s.cast : []).slice(0, 6)) if (c && typeof c.p === 'string') o.cast.push({ p: c.p.slice(0, 40), x: num(c.x, 800), y: num(c.y, 1000), ...(c.seat ? { seat: String(c.seat).slice(0, 20) } : {}), ...(c.pose ? { pose: String(c.pose).slice(0, 12) } : {}), ...(c.hold ? { hold: String(c.hold).slice(0, 40) } : {}) });
  for (const [k, t] of Object.entries(s.things || {}).slice(0, 200)) if (t) o.things[k.slice(0, 40)] = { x: num(t.x), y: num(t.y), ...(t.v ? { v: num(t.v) } : {}), ...(t.on ? { on: String(t.on).slice(0, 20) } : {}) };
  for (const [k, b] of Object.entries(s.bits || {}).slice(0, 40)) o.bits[k.slice(0, 20)] = num(b); return o;
}

function idb(name = 'ribbon-row') {
  let db; const open = () => db ??= new Promise((ok, no) => { const r = indexedDB.open(name, 1); r.onupgradeneeded = () => r.result.createObjectStore('saves'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('busy')); setTimeout(() => no(new Error('storage did not answer')), 8000); }).catch(e => { db = null; throw e; });
  const run = async (mode, f) => { const d = await open(); return new Promise((ok, no) => { const t = d.transaction('saves', mode), r = f(t.objectStore('saves')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); };
  return { get: k => run('readonly', s => s.get(k)), set: (k, v) => run('readwrite', s => s.put(v, k)) };
}

const clean = (kind, r) => r && typeof r.id === 'string' ? { ...(kind === 'photos' ? { bg: String(r.bg || ''), pose: String(r.pose || ''), face: String(r.face || '') } : {}), id: r.id.slice(0, 40), look: tidy(r.look), at: +r.at || 0 } : null;
const seat = p => (/^s\d$/.test(p.id) ? '0' : '1') + p.id; // the first six keep their places, newer people follow
// bring two saves together: everything is kept, and the newer copy of the same thing wins
export function merge(a, b) {
  const gone = { ...a.gone, ...(b.gone || {}) }, out = { ...a, gone };
  for (const k of LISTS) { const m = new Map(a[k].map(r => [r.id, r])); for (const raw of b[k] || []) { const r = clean(k, raw); if (r && (!m.has(r.id) || r.at > m.get(r.id).at)) m.set(r.id, r); } out[k] = [...m.values()].filter(r => !gone[r.id]).sort(k === 'people' ? (x, y) => seat(x) < seat(y) ? -1 : 1 : (x, y) => y.at - x.at); }
  out.scenes = { ...(a.scenes || {}) }; for (const [k, raw] of Object.entries(b.scenes || {})) { const s = cleanScene(raw); if (s && (!out.scenes[k] || s.at > out.scenes[k].at)) out.scenes[k.slice(0, 20)] = s; }
  out.packs = { ...(a.packs || {}) }; for (const k in b.packs || {}) if (/^[a-z0-9]{1,20}$/.test(k)) out.packs[k] = 1; // packs she has are hers for good
  if (!out.people.length) out.people = fresh().people.slice(0, 1).map(p => ({ ...p, id: newId() }));
  if (!out.people.some(p => p.id === out.cur)) out.cur = out.people[0].id;
  return out;
}

export class Store {
  constructor() { this.kv = idb(); this.state = fresh(); this.kept = { device: false }; this.timer = 0; this.writing = Promise.resolve(); this.onchange = () => {}; }
  async load() {
    try {
      const c = (await Promise.all([this.kv.get(KEY + '-a'), this.kv.get(KEY + '-b')])), ok = c.filter(good).sort((x, y) => y.seq - x.seq);
      if (ok.length) { const s = JSON.parse(ok[0].text), base = { ...fresh(), people: [] }; this.state = merge({ ...base, cur: s.cur, locks: s.locks || {} }, s); }
      this.kept.device = ok.length > 0 || c.every(x => x === undefined); // a save that can't be read is never written over
    } catch { this.kept.device = false; }
    try { navigator.storage?.persist?.().catch(() => {}); } catch { /* not offered */ }
    for (const e of ['pagehide', 'visibilitychange']) addEventListener(e, () => { if (e === 'pagehide' || document.hidden) this.flush(); }, true);
    return this.state;
  }
  touch() { clearTimeout(this.timer); this.timer = setTimeout(() => this.flush(), 200); }
  flush() {
    clearTimeout(this.timer); const text = JSON.stringify(this.state);
    if (text === this.last) return this.writing; this.last = text;
    if (this.kept.device) this.writing = this.writing.then(async () => { const k = [KEY + '-a', KEY + '-b'], c = await Promise.all(k.map(x => this.kv.get(x))), q = c.map(x => good(x) ? x.seq : 0); await this.kv.set(k[q[0] <= q[1] ? 0 : 1], { seq: Math.max(...q) + 1, sum: sum(text), text }); }).catch(() => { this.kept.device = false; this.onchange(); });
    return this.writing;
  }
  remove(kind, id) { this.state[kind] = this.state[kind].filter(r => r.id !== id); this.state.gone[id] = 1; this.touch(); }
  get safe() { return this.kept.device; }
  export() { return JSON.stringify({ app: 'ribbon-row', ...this.state }); }
  import(text) { const s = JSON.parse(text); if (s?.app !== 'ribbon-row') throw new Error('not a Ribbon Row backup'); const before = this.state.looks.length + this.state.photos.length + this.state.people.length; this.state = merge(this.state, { ...s, gone: {} }); this.touch(); return this.state.looks.length + this.state.photos.length + this.state.people.length - before; }
}
