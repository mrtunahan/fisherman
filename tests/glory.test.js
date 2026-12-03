const path = require('path'), fsx = require('fs'); const PAGE = 'file://' + path.resolve(__dirname, '../www/index.html'); fsx.mkdirSync(path.join(__dirname, 'out'), { recursive:true }); process.chdir(path.join(__dirname, 'out'));
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [];
  const p = await b.newPage({ viewport:{ width:390, height:780 }, deviceScaleFactor:2 }); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(PAGE + '#debug');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('sekme-tut', '3'); localStorage.setItem('sekme-lang', '"tr"'); localStorage.setItem('sekme-best', '3'); localStorage.setItem('sekme-coins', '500'); localStorage.setItem('sekme-wseen', 'true'); });
  await p.reload(); await p.waitForTimeout(1200);
  await p.screenshot({ path:'g_main.png' });
  // play a few rounds quickly to pass the record of 3
  for (let i = 0; i < 4; i++){ await p.evaluate(() => { const K = window.__sk; K.state().blocks = []; K.shoot(80); let n = 0; while (K.state().phase === 'fire' && n++ < 4000) K.tick(.033); }); await p.waitForTimeout(400); if (await p.evaluate(() => window.__sk.state().phase) === 'card') await p.evaluate(() => window.__sk.take(Object.keys(window.__sk.state().offer ? {} : {})[0] || 'power')).catch(() => {}); }
  await p.waitForTimeout(300);
  console.log('turn', await p.evaluate(() => [window.__sk.state().turn, window.__sk.state().recLive, document.getElementById('bestN').textContent, document.getElementById('bestSub').textContent]));
  await p.screenshot({ path:'g_rec.png' });
  await p.evaluate(() => window.__sk.worlds()); await p.waitForTimeout(400); await p.screenshot({ path:'g_maps.png' });
  await p.click('.atl-tile[data-w="arcane"]'); await p.waitForTimeout(250); await p.click('.atl-go'); await p.waitForTimeout(400); await p.click('.mc-go'); await p.waitForTimeout(600);
  console.log('after switch', await p.evaluate(() => [window.__sk.state().world, window.__sk.state().turn, document.getElementById('bestN').textContent, localStorage.getItem('sekme-run-free') ? 'sea run saved' : 'no sea run']));
  await p.screenshot({ path:'g_arc.png' });
  await p.evaluate(() => window.__sk.worlds()); await p.waitForTimeout(300); await p.click('.atl-tile[data-w="sea"]'); await p.waitForTimeout(250); await p.click('.atl-go'); await p.waitForTimeout(400); await p.click('.mc-go'); await p.waitForTimeout(600);
  console.log('back to sea', await p.evaluate(() => [window.__sk.state().world, window.__sk.state().turn]));
  await p.evaluate(() => window.__sk.board()); await p.waitForTimeout(400); await p.screenshot({ path:'g_lb.png' });
  await p.click('#lbClose'); await p.click('#profBtn'); await p.click('.pftabs button[data-tab="badges"]'); await p.waitForTimeout(300); await p.screenshot({ path:'g_badges.png' });
  console.log('badges', await p.evaluate(() => window.__sk.badges()), 'coins', await p.evaluate(() => localStorage.getItem('sekme-coins')));
  await p.click('#pfClose'); await p.evaluate(() => window.__sk.celebrate('Zirvedesin!')); await p.waitForTimeout(350); await p.screenshot({ path:'g_cele.png' });
  console.log('hscroll', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), 'errors', JSON.stringify(errs)); await b.close(); })();
