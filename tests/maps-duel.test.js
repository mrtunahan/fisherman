const path = require('path'), fsx = require('fs'); const PAGE = 'file://' + path.resolve(__dirname, '../www/index.html'); fsx.mkdirSync(path.join(__dirname, 'out'), { recursive:true }); process.chdir(path.join(__dirname, 'out'));
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args:['--allow-file-access-from-files'] }); const errs = [];
for (const [l, w, h] of [['tr', 390, 800], ['ar', 360, 740], ['de', 1366, 768]]){
  const p = await b.newPage({ viewport:{ width:w, height:h }, deviceScaleFactor:1 }); p.on('pageerror', e => errs.push(e.message));
  await p.goto(PAGE + '#debug');
  await p.evaluate(l => { localStorage.clear(); localStorage.setItem('sekme-tut', '3'); localStorage.setItem('sekme-wseen', 'true'); localStorage.setItem('sekme-lang', JSON.stringify(l)); localStorage.setItem('sekme-best', '12'); localStorage.setItem('sekme-best-dino', '30'); }, l);
  await p.reload(); await p.waitForTimeout(800);
  await p.evaluate(() => window.__sk.worlds()); await p.waitForTimeout(300); await p.screenshot({ path:`mu_${l}_1.png` });
  await p.evaluate(() => { document.querySelector('.rb[data-w="portal"]').click(); }); await p.waitForTimeout(400); await p.screenshot({ path:`mu_${l}_2.png` });
  await p.evaluate(() => window.__sk.closeAtlas()); await p.waitForTimeout(200);
  console.log(l, 'hscroll', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth));
  // the live duel needs the online server; without one the tab says so and a room link lands on that tab
  await p.evaluate(() => { window.__sk.board(); document.querySelector('[data-tab=duel]').click(); }); await p.waitForTimeout(300);
  { const r = await p.evaluate(() => [!!document.querySelector('.doff'), !document.querySelector('#duelNew'), window.__sk.duelNet()]); console.log(l, 'duel tab offline', r); if (!r[0] || !r[1] || r[2]) errs.push('offline duel tab ' + r); }
  await p.goto(PAGE + '?r=ABC234#debug'); await p.waitForTimeout(4200);
  { const r = await p.evaluate(() => [!!document.querySelector('.doff'), window.__sk.live().stage, location.search]); console.log(l, 'room link offline', r); if (!r[0] || r[1] || r[2]) errs.push('offline room link ' + r); }
  await p.screenshot({ path:`mu_${l}_3.png` });
  // a duel game itself: rounds and time come from the room
  await p.evaluate(() => { window.__sk.newGame('duel', true, { seed:77, dm:'time', secs:120 }); }); await p.waitForTimeout(300);
  { const r = await p.evaluate(() => { const S = window.__sk.state(); return [S.mode, S.dm, Math.round(S.timeLeft), document.getElementById('bestLbl').textContent]; }); console.log(l, 'timed duel', r); if (r[1] !== 'time' || r[2] !== 120) errs.push('timed duel ' + r); }
  await p.evaluate(() => window.__sk.over()); await p.waitForTimeout(500); await p.screenshot({ path:`mu_${l}_4.png` });
  await p.close(); }
console.log('errors', errs); await b.close(); })();
