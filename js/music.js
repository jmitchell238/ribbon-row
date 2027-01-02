// The songs behind the game: one at a time, quiet, looping without a gap, silent until the first touch.
// Each file holds one loop with a little extra at both ends, so a loop never clicks. tools/songs/make-songs.py makes the files.
import { audio, sound, onSound, tune } from './sound.js';
const CC = ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'], page = id => `https://incompetech.com/music/royalty-free/index.html?isrc=${id}`;
export const SONGS = {
  carefree: { title: 'Carefree', by: 'Kevin MacLeod (incompetech.com)', page: page('USUAN1400037'), licence: CC, where: 'The map, the shops, the closet and the photo spot', loop: 80.00000 },
  cheery: { title: 'Cheery Monday', by: 'Kevin MacLeod (incompetech.com)', page: page('USUAN1700065'), licence: CC, where: 'A running fashion show, and the radio', loop: 56.47059 },
  bossa: { title: 'Bossa Antigua', by: 'Kevin MacLeod (incompetech.com)', page: page('USUAN1700069'), licence: CC, where: 'The sleepover room and the street cafe', loop: 82.28571 }
};
const EDGE = .3, LOUD = .3, kept = new Map(); // at most two songs stay unpacked, for the older iPad
let want = null, spare = null, on = null, busy = null;
async function load(id) {
  if (kept.has(id)) { const b = kept.get(id); kept.delete(id); kept.set(id, b); return b; }
  const r = await fetch(`songs/${id}.mp3`); if (!r.ok) throw Error('no song');
  const b = await Promise.race([audio().decodeAudioData(await r.arrayBuffer()), new Promise((_, no) => setTimeout(no, 15000, Error('too slow')))]);
  kept.set(id, b); while (kept.size > 2) kept.delete(kept.keys().next().value); return b;
}
function hush() { if (!on) return; const { src, vol } = on, t = audio().currentTime; on = null; vol.gain.cancelScheduledValues(t); vol.gain.setValueAtTime(vol.gain.value, t); vol.gain.linearRampToValueAtTime(0, t + .5); src.stop(t + .55); }
async function start() {
  const id = want, ctx = audio(); if (!ctx || ctx.state !== 'running' || sound.muted || document.hidden) { if (sound.muted) hush(); return; }
  if (on?.id === id) return; hush(); tune(null); if (!id) return;
  if (busy === id) return; busy = id;
  let b; try { b = await load(id); } catch { if (want === id) tune(spare); return; } finally { if (busy === id) busy = null; }
  if (want !== id || on || sound.muted) return;
  const src = ctx.createBufferSource(), vol = ctx.createGain(), loop = SONGS[id].loop; src.buffer = b; src.loop = true;
  if (loop) { src.loopStart = EDGE; src.loopEnd = EDGE + loop; }
  vol.gain.setValueAtTime(0, ctx.currentTime); vol.gain.linearRampToValueAtTime(LOUD, ctx.currentTime + 1); src.connect(vol).connect(ctx.destination); src.start(0, EDGE); on = { id, src, vol };
}
// Asking for the song that is already playing changes nothing. old is the small made-up tune to use if the song can't be had.
export function song(id, old = null) { if (id === want && old === spare) return; want = id; spare = old; start(); }
onSound(start);
export const playing = () => on && { id: on.id, loop: [on.src.loopStart, on.src.loopEnd], long: on.src.buffer.duration, loud: on.vol.gain.value, kept: kept.size };
