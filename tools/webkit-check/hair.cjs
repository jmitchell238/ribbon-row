// the town map, then the hair screen: front, colours, back, tips, patterns, leaving and coming back
module.exports = async ({ ex, shot, wait, reload }) => { const click = async (s, t = 900) => { await ex(s => { const e = [...document.querySelectorAll(s)].pop(); if (!e) throw Error('no ' + s); e.click(); }, s); await wait(t); };
await shot('h0.png'); await click('.spotty[data-place=shop]'); await click('[data-person=s2]'); await click('[data-cat=hair]', 1400); await shot('h1.png');
await click('.sw:nth-child(11)', 1500); await click('[data-side=back]', 1400); await click('[data-part=b]', 300); await click('.sw:nth-child(14)', 1600); await shot('h2.png');
await click('[data-part=p]', 400); await click('[data-p=hearts]', 1600); await click('[data-cat=dress]'); await click('[data-cat=hair]', 1400); await shot('h3.png');
await click('.top [data-id=home]'); await click('[data-id=map]', 1200); await shot('h4.png'); };
