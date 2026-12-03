// Launch flow: splash, then this week's events (first launch of the day), then the daily reward. New players skip to the game.
const path = require('path'), fsx = require('fs'); const PAGE = 'file://' + path.resolve(__dirname, '../www/index.html'); fsx.mkdirSync(path.join(__dirname, 'out'), { recursive:true }); process.chdir(path.join(__dirname, 'out'));
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args:['--allow-file-access-from-files'] }); const errs = []; const p = await b.newPage({ viewport:{ width:390, height:844 } }); p.on('pageerror', e => errs.push(e.message));
  const nav = () => p.evaluate(() => { const L = document.getElementById('layer'); return L.hidden ? null : (L.querySelector('[data-nav]') || {}).dataset?.nav || 'other'; });
  await p.goto(PAGE + '#debug');
  await p.evaluate(() => { localStorage.clear(); ['sekme-tut:3', 'sekme-wseen:true', 'sekme-runs:3', 'sekme-splashtest:true', 'sekme-lang:"tr"'].forEach(x => { const [k, v] = x.split(':'); localStorage.setItem(k, v); }); });
  await p.reload(); await p.waitForTimeout(900);
  const r = {};
  r.splash = await p.evaluate(() => !!document.getElementById('splash'));
  await p.mouse.click(20, 300); await p.waitForTimeout(7000); r.stays = await p.evaluate(() => !!document.getElementById('splash'));
  await p.screenshot({ path:'launch_splash.png' });
  await p.click('#splash .sp-tap', { force:true }); await p.waitForTimeout(600); r.events = await nav();
  r.evCards = await p.evaluate(() => document.querySelectorAll('#layer .evcard').length);
  await p.click('#evGo'); await p.waitForTimeout(500); r.reward = await nav();
  await p.click('#lgClaim'); await p.waitForTimeout(400); await p.click('#lgClose'); await p.waitForTimeout(300);
  // same day again: splash only
  await p.reload(); await p.waitForTimeout(900); await p.click('#splash .sp-tap', { force:true }); await p.waitForTimeout(700); r.second = await nav();
  // a brand-new player goes straight to the game
  await p.evaluate(() => { localStorage.setItem('sekme-runs', '0'); localStorage.removeItem('sekme-evday'); }); await p.reload(); await p.waitForTimeout(900); await p.click('#splash .sp-tap', { force:true }); await p.waitForTimeout(700); r.fresh = await nav();
  const check = (ok, msg) => { if (!ok){ console.log('FAIL ' + msg + ' ' + JSON.stringify(r)); process.exitCode = 1; } else console.log('ok   ' + msg); };
  check(r.splash, 'Açılış ekranı görünür');
  check(r.stays, 'Açılış ekranı yalnızca Başla düğmesiyle kapanır (boş yere dokunmak ve 7 sn beklemek açmaz)');
  check(r.events === 'events' && r.evCards === 3, 'Dokununca haftanın 3 etkinliği açılır');
  check(r.reward === 'login', 'Devam deyince günlük ödül açılır');
  check(r.second === null, 'Aynı gün ikinci açılışta sadece açılış ekranı');
  check(r.fresh === null, 'Yeni oyuncu açılıştan sonra doğrudan oyuna geçer');
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
