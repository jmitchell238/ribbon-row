module.exports = async ({ ex, shot, wait, reload }) => { const click = async (s, t = 400) => { await ex(s => { const e = [...document.querySelectorAll(s)].pop(); if (!e) throw Error('no ' + s); e.click(); }, s); await wait(t); };
await click('.spotty[data-place=shop]', 900); await ex(() => { document.querySelector('.shops').scrollLeft = 900; }); await wait(900); await shot('b0.png');
await click('[data-person=s4]', 1200); await click('[data-cat=dress]', 700); await click('[data-cat=top]', 900); await shot('b1.png');
await click('[data-cat=hat]', 800); await click('[data-cat=dress]', 800); await shot('b2.png'); await click('[data-cat=hat]', 800); await shot('b3.png'); await click('[data-cat=top]', 800);
await ex(() => { document.querySelector('.shelf .grid').scrollTop = 1400; }); await wait(900); await shot('b4.png'); await ex(() => { document.querySelector('.shelf .grid').scrollTop = 0; }); await wait(900); await shot('b5.png');
for (let i = 0; i < 6; i++) await click('.low .gift', 120); await click('.low .love', 300); await click('.low .gift', 200); await click('.low .love', 1100); await shot('b6.png');
await click('.top [data-id=home]', 900); await click('[data-person=s1]', 900); await click('[data-cat=top]', 900); await shot('b7.png');
await click('.top [data-id=book]', 800); await click('.over .x', 300); await click('.top [data-id=book]', 900); await shot('b8.png'); await click('.over .x', 300);
await click('.top [data-id=camera]', 1300); await shot('b9.png'); await click('.shutter', 500); await click('.top [data-id=album]', 900); await click('.over .x', 300); await click('.top [data-id=album]', 900); await shot('b10.png'); };
