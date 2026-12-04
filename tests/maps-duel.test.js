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
  // the duel tab sends links; a received link opens the same board
  await p.evaluate(() => { window.__sk.board(); document.querySelector('[data-tab=duel]').click(); }); await p.waitForTimeout(300);
  console.log(l, 'duel tab', await p.evaluate(() => [document.querySelectorAll('.dmap').length, !!document.querySelector('#duelNew'), !document.querySelector('#duelIn')]));
  await p.goto(PAGE + '?d=HK3L62UT30#debug'); await p.waitForTimeout(1200); await p.click('#dvGo'); await p.waitForTimeout(900);
  console.log(l, 'duel', await p.evaluate(() => [window.__sk.state().mode, window.__sk.state().world, window.__sk.state().target, document.getElementById('bestLbl').textContent, document.getElementById('bestN').textContent]));
  await p.screenshot({ path:`mu_${l}_3.png` });
  // duel types: a target-score link and a timed link carry their option and the rival's score
  await p.goto(PAGE + '?d=HD4G25Z9ZZ3F2Q#debug'); await p.waitForTimeout(1200); await p.click('#dvGo'); await p.waitForTimeout(700);
  { const r = await p.evaluate(() => { const S = window.__sk.state(); return [S.mode, S.dm, S.duelOpt.goal, S.world, document.getElementById('mapNm').textContent]; }); console.log(l, 'goal duel', r); if (r[1] !== 'goal' || r[2] !== 25) errs.push('goal duel ' + r); }
  await p.goto(PAGE + '?d=HD1S120Z37ZZ5K2X1#debug'); await p.waitForTimeout(1200); await p.click('#dvGo'); await p.waitForTimeout(700);
  { const r = await p.evaluate(() => { const S = window.__sk.state(); return [S.dm, Math.round(S.timeLeft), document.getElementById('bestN').textContent]; }); console.log(l, 'timed duel', r); if (r[0] !== 'time' || r[1] !== 120 || r[2] !== '37') errs.push('timed duel ' + r); }
  await p.evaluate(() => window.__sk.over()); await p.waitForTimeout(500); await p.screenshot({ path:`mu_${l}_4.png` });
  await p.close(); }
console.log('errors', errs); await b.close(); })();
