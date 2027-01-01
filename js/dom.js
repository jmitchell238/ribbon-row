// Little helpers: making elements, icons, a scrolling grid that only keeps what can be seen, and a painting queue.
export function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else e.setAttribute(k, v === true ? '' : v); }
  e.append(...kids.flat().filter(k => k != null && k !== false)); return e;
}
const I = {
  map: '<path d="M5 11 17 6l14 5 12-5v31l-12 5-14-5-12 5Z"/><path d="M17 6v31M31 11v31"/>', broom: '<path d="M42 6 25 23"/><path d="m19 19 10 10c-2 7-7 12-15 13L6 34c1-8 6-13 13-15Z"/><path d="m13 28 7 7"/>',
  home: '<path d="M4 23 24 6l20 17"/><path d="M10 20v21h28V20"/><path d="M19 41V29h10v12"/>', book: '<path d="M24 12C18 7 11 7 5 9v29c6-2 13-2 19 3 6-5 13-5 19-3V9c-6-2-13-2-19 3Z"/><path fill="currentColor" d="M34 20c-2-3-6-1-5 2 0 2 3 4 5 6 2-2 5-4 5-6 1-3-3-5-5-2Z" stroke-width="1"/><path d="M24 12v29"/>',
  camera: '<path d="M5 15h9l4-6h12l4 6h9v25H5Z"/><circle cx="24" cy="27" r="8"/>', undo: '<path d="M14 9 5 18l9 9"/><path d="M6 18h21a12 12 0 0 1 0 24H16"/>', redo: '<path d="m34 9 9 9-9 9"/><path d="M42 18H21a12 12 0 0 0 0 24h11"/>',
  heart: '<path fill="currentColor" d="M24 42C10 32 4 25 4 17 4 7 18 4 24 14 30 4 44 7 44 17c0 8-6 15-20 25Z"/>', gift: '<path d="M6 17h36v8H6ZM9 25h30v17H9ZM24 17v25"/><path d="M24 17C18 2 6 8 12 15c3 3 12 2 12 2s9 1 12-2c6-7-6-13-12 2Z"/>',
  locked: '<path fill="currentColor" d="M10 22h28v20H10Z"/><path d="M16 22v-6a8 8 0 0 1 16 0v6"/>', unlocked: '<path d="M10 22h28v20H10Z"/><path d="M16 22v-8a8 8 0 0 1 15-4"/>', off: '<path d="M19 13a5 5 0 1 1 7 5c-2 1-2 2-2 4L5 35c-2 2-1 5 2 5h34c3 0 4-3 2-5L24 22"/>',
  trash: '<path d="M8 13h32M18 13V7h12v6M12 13l3 29h18l3-29M20 21v13M28 21v13"/>', check: '<path d="m8 26 11 11L41 11"/>', close: '<path d="m10 10 28 28M38 10 10 38"/>', plus: '<path d="M24 8v32M8 24h32"/>', gear: '<circle cx="24" cy="24" r="7"/><path d="M24 5v7M24 36v7M5 24h7M36 24h7M11 11l5 5M32 32l5 5M37 11l-5 5M16 32l-5 5"/>',
  loud: '<path d="M6 18h8l11-9v30l-11-9H6ZM32 17q6 7 0 14M38 11q12 13 0 26"/>', quiet: '<path d="M6 18h8l11-9v30l-11-9H6ZM32 18l11 12M43 18 32 30"/>', hub: '<path d="M8 18h32c4 0 6 20 2 21-4 2-7-7-10-7H16c-3 0-6 9-10 7-4-1-2-21 2-21ZM15 22v7M11.500 25.500h7M31 24h.1M35 28h.1"/>', album: '<path d="M6 8h36v32H6Z"/><path d="m8 35 10-12 8 9 5-5 9 9"/><circle cx="33" cy="17" r="3"/>', save: '<path d="M24 6v24M14 21l10 10 10-10M7 40h34"/>',
};
export const icon = n => { const s = h('span', { class: 'ic', 'aria-hidden': 'true' }); s.innerHTML = `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg>`; return s; };
export const btn = (name, label, fn, cls = '') => h('button', { type: 'button', class: 'b ' + cls, 'aria-label': label, 'data-id': name, onclick: fn }, icon(name));
export const dpr = () => Math.min(2, devicePixelRatio || 1);
// pictures are painted a few at a time so scrolling stays smooth
const queue = []; let going = false;
const work = () => { const t = performance.now(); while (queue.length && performance.now() - t < 5) { const j = queue.shift(); if (j.el.isConnected) j.run(); } if (queue.length) requestAnimationFrame(work); else going = false; };
export function later(el, run) { queue.push({ el, run }); if (!going) { going = true; requestAnimationFrame(work); } }
export function grid({ dir = 'y', cell, make, cls = '' }) { // after Buttonbrook's virtualGrid
  const space = h('div', { class: 'space' }), el = h('div', { class: `grid ${dir} ${cls}` }, space), live = new Map(); let count = 0, key = '';
  const draw = () => {
    if (!el.clientWidth) return; const [cw, ch] = cell(el), x = dir === 'x', lanes = x ? 1 : Math.max(1, Math.floor((el.clientWidth + 1) / cw)), now = [lanes, cw, ch, count].join();
    if (now !== key) { key = now; live.forEach(c => c.remove()); live.clear(); space.style.width = x ? count * cw + 'px' : lanes * cw + 'px'; space.style.height = x ? ch + 'px' : Math.ceil(count / lanes) * ch + 'px'; }
    const step = x ? cw : ch, pos = x ? el.scrollLeft : el.scrollTop, size = x ? el.clientWidth : el.clientHeight, a = Math.max(0, Math.floor(pos / step) - 1) * lanes, b = Math.min(count, (Math.ceil((pos + size) / step) + 1) * lanes);
    for (const [i, c] of live) if (i < a || i >= b) { c.remove(); live.delete(i); }
    for (let i = a; i < b; i++) if (!live.has(i)) { const c = make(i); c.style.cssText += `;position:absolute;width:${cw}px;height:${ch}px;left:${(x ? i : i % lanes) * cw}px;top:${x ? 0 : Math.floor(i / lanes) * ch}px`; live.set(i, c); space.append(c); }
  };
  el.addEventListener('scroll', draw, { passive: true }); new ResizeObserver(draw).observe(el);
  return { el, live, set(n, keep) { count = n; key = ''; if (!keep) el.scrollTop = el.scrollLeft = 0; draw(); }, draw };
}
