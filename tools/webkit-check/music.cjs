// Which song plays where. Run with: run.sh music
module.exports = async ({ ex, shot, wait, drag }) => {
  await ex(() => { import(new URL('js/music.js', document.baseURI)).then(m => { window.__m = m; }); import(new URL('js/sound.js', document.baseURI)).then(m => { window.__s = m; }); }); await wait(600);
  const now = async t => console.log(t, JSON.stringify(await ex(() => [window.__m.playing(), window.__s.audio()?.state, document.querySelector('#app,main')?.dataset.screen])));
  const click = async (s, t = 1800) => { await ex(s => [...document.querySelectorAll(s)].pop().click(), s); await wait(t); };
  await now('before any touch'); await drag([[20, 900]]); await wait(2500); await now('map');
  await click('.spotty[data-place=shop]'); await now('street'); await click('[data-id=map]'); await click('.spotty[data-place=room]', 2500); await now('room'); await click('[data-id=map]'); await click('.spotty[data-place=show]'); await now('fashion show idle');
  await ex(() => document.querySelectorAll('.chip')[0].click()); await wait(500); const q = await ex(() => { const r = document.querySelector('.world').getBoundingClientRect(), k = r.width / 1600; return [r.left + 1175 * k, r.top + 500 * k]; }); await drag([q]); await wait(2500); await now('fashion show running');
  await click('[data-id=map]'); await click('[data-id=loud]', 900); await now('muted'); await click('[data-id=loud],[data-id=quiet]'); await now('sound on again'); await shot('m0.png');
};
