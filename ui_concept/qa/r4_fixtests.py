p = 'qa/round2.js'; s = open(p).read()
R = [
    ("const c = await (await p.$('.ecard[data-it=\"litter\"]')).boundingBox(), g",
     "await p.$eval('.ecard[data-it=\"litter\"]', c => c.scrollIntoView({ block: 'center' })); await p.waitForTimeout(250); const c = await (await p.$('.ecard[data-it=\"litter\"]')).boundingBox(), g"),
    ("  await say('epic NEW -> side card (no center)', async () => { await p.evaluate(() => Hatch.start({ rar: 'epic', first: true })); await p.waitForTimeout(900); console.log('  side cards:', await p.evaluate(() => document.querySelectorAll('.side-card').length), 'full:', await p.evaluate(() => document.querySelectorAll('.hatch-wrap').length)); await p.click('.side-card .sc-add', { force: true }); await p.waitForTimeout(1200); });",
     "  await say('epic -> text popup only (no card)', async () => { await p.evaluate(() => Hatch.start({ rar: 'epic', first: true })); await p.waitForTimeout(900); console.log('  popup:', await p.evaluate(() => [...document.querySelectorAll('.toast .ttxt')].some(t => t.textContent.includes('You got a'))), 'cards:', await p.evaluate(() => document.querySelectorAll('.hatch-wrap').length)); await p.waitForTimeout(600); });"),
    ("  await say('legendary NOT new -> side card', async () => { await p.evaluate(() => Hatch.start({ rar: 'legendary', first: false })); await p.waitForTimeout(900); console.log('  side:', await p.evaluate(() => document.querySelectorAll('.side-card').length), 'full:', await p.evaluate(() => document.querySelectorAll('.hatch-wrap').length)); await p.waitForTimeout(9500); });",
     "  await say('legendary NOT new -> full card too', async () => { await p.evaluate(() => Hatch.start({ rar: 'legendary', first: false })); await p.waitForTimeout(2600); console.log('  cards:', await p.evaluate(() => document.querySelectorAll('.hatch-wrap').length)); await p.click('.stack .hatch-card-host:not(.behind)', { force: true }); await p.waitForTimeout(1500); console.log('  busy after:', await p.evaluate(() => Hatch.busy)); });"),
]
for a, b in R:
    assert a in s, a[:60]; s = s.replace(a, b)
open(p, 'w').write(s); print('ok')
