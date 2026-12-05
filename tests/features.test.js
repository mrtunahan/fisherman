const path = require('path'), fsx = require('fs'); const PAGE = 'file://' + path.resolve(__dirname, '../www/index.html'); fsx.mkdirSync(path.join(__dirname, 'out'), { recursive:true }); process.chdir(path.join(__dirname, 'out'));
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args:['--allow-file-access-from-files'] }); const errs = [];
  const ctx = await b.newContext({ viewport:{ width:390, height:800 }, deviceScaleFactor:2, acceptDownloads:true });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(PAGE + '#debug');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('sekme-tut', '3'); localStorage.setItem('sekme-wseen', 'true'); localStorage.setItem('sekme-lang', '"tr"'); localStorage.setItem('sekme-gems', '40'); localStorage.setItem('sekme-best', '12'); });
  await p.reload(); await p.waitForTimeout(900);
  const out = {};
  // 1. double tap on every bottom button: one sheet, one close
  for (const id of ['shopBtn', 'lbBtn', 'setBtn']){
    await p.click('#' + id); await p.click('#' + id); await p.waitForTimeout(150);
    const n = await p.evaluate(() => document.querySelectorAll('#layer > .sheet').length);
    await p.evaluate(() => { const c = document.querySelector('#layer .sheet .acts .ctl'); c.click(); }); await p.waitForTimeout(100);
    out['dbl_' + id] = [n, await p.evaluate(() => document.getElementById('layer').hidden)];
  }
  // the map button opens one map screen, however often it is pressed
  await p.click('#mapBtn'); await p.evaluate(() => document.getElementById('mapBtn').click()); await p.waitForTimeout(150);
  out.dbl_mapBtn = [await p.evaluate(() => document.querySelectorAll('#atlas').length), true]; await p.evaluate(() => window.__sk.closeAtlas()); await p.waitForTimeout(100);
  // switching from one bottom sheet to another and closing leaves nothing behind
  await p.click('#shopBtn'); await p.click('#lbBtn'); await p.waitForTimeout(100); await p.click('#lbClose'); await p.waitForTimeout(100); out.swap = await p.evaluate(() => document.getElementById('layer').hidden);
  // 2. maps: locks, buying with diamonds, weekly event
  await p.click('#mapBtn'); await p.waitForTimeout(300);
  const lockedPlayed = () => p.evaluate(() => [...document.querySelectorAll('.rn.lock:not(.soon) .rb')].map(x => x.dataset.w));
  out.locked = await lockedPlayed();
  await p.screenshot({ path:'gr_maps.png' });
  await p.click('.rb[data-w="space"]'); await p.waitForTimeout(400); await p.click('.mc-buy'); await p.waitForTimeout(500);
  out.afterBuy = [await lockedPlayed(), await p.evaluate(() => localStorage.getItem('sekme-gems'))];
  await p.evaluate(() => window.__sk.closeAtlas());
  // 3. quests progress
  await p.evaluate(() => { const K = window.__sk; for (let i = 0; i < 4; i++){ K.state().blocks.forEach(x => { x.hp = 1; }); K.shoot(70 + i * 10); let n = 0; while (K.state().phase === 'fire' && n++ < 5000) K.tick(.033); } });
  await p.waitForTimeout(1200);
  out.quests = await p.evaluate(() => window.__sk.quests().q.map(q => q.id + ':' + q.p + '/' + q.n + (q.done ? '✓' : '')));
  await p.evaluate(() => { document.getElementById('layer').hidden = true; }); await p.click('#profBtn'); await p.click('.pftabs button[data-tab="quests"]'); await p.waitForTimeout(300); await p.screenshot({ path:'gr_quests.png' }); await p.click('#pfClose');
  // 4. hearts sheet rewarded ad (web placeholder: 5 s)
  await p.evaluate(() => window.__sk.setHp(1, Date.now())); await p.evaluate(() => window.__sk.hearts()); await p.waitForTimeout(300); await p.screenshot({ path:'gr_hearts.png' });
  await p.click('#hAd'); await p.waitForTimeout(5600); out.heartAfterAd = await p.evaluate(() => window.__sk.hp().n);
  await p.evaluate(() => document.querySelector('#hClose').click());
  // 5. game over: continue with an ad, then the photo share
  await p.evaluate(() => { const S = window.__sk.state(); S.turn = 14; for (let c = 0; c < 7; c++) S.blocks.push({ c, r:7, hp:30, max:30, type:'n', burn:0, flash:0, yo:0, dead:false, dir:1, ph:c, v:0 }); window.__sk.over(); }); await p.waitForTimeout(700);
  await p.screenshot({ path:'gr_over.png' });
  await p.click('#contBtn'); await p.waitForTimeout(5800);
  out.continued = await p.evaluate(() => [window.__sk.state().phase, window.__sk.state().lives, window.__sk.state().blocks.filter(x => x.r >= 5).length]);
  await p.evaluate(() => window.__sk.over()); await p.waitForTimeout(700);
  out.contAgain = await p.evaluate(() => !!document.getElementById('contBtn'));
  await p.click('#copyBtn'); await p.waitForTimeout(150); await p.screenshot({ path:'gr_flash.png' }); await p.waitForTimeout(900); await p.screenshot({ path:'gr_snap.png' });
  const dl = p.waitForEvent('download', { timeout:3000 }).catch(() => null); await p.click('#snapSave'); const d = await dl; if (d) await d.saveAs('gr_card.png'); out.cardSaved = !!d;
  await p.click('#snapClose'); await p.waitForTimeout(200); out.backToOver = await p.evaluate(() => !!document.querySelector('#layer .over'));
const check = (ok, msg) => { if (!ok){ console.log('FAIL ' + msg); process.exitCode = 1; } else console.log('ok   ' + msg); };
  ['mapBtn', 'shopBtn', 'lbBtn', 'setBtn'].forEach(id => check(out['dbl_' + id][0] === 1, 'Çift dokunuşta tek pencere: ' + id));
  check(out.swap, 'Menüler arası geçişte pencere birikmez');
  check(out.locked.join() === 'space,dino,candy,arena,samurai,viking,egypt,castle,' + 'volcano,ice,jungle,fungi,rail,beacon,ghost,sky,gears,mine,hive,atlantis,aurora,phoenix,portal' && out.afterBuy[0].join() === 'dino,candy,arena,samurai,viking,egypt,castle,' + 'volcano,ice,jungle,fungi,rail,beacon,ghost,sky,gears,mine,hive,atlantis,aurora,phoenix,portal', 'Harita kilitleri ve elmasla açma');
  check(out.heartAfterAd === 2, 'Reklamla +1 kalp');
  check(out.continued[0] === 'aim' && out.continued[1] === 1 && !out.contAgain, 'Reklamla devam (oyun başına bir kez)');
  check(out.backToOver, 'Paylaşım önizlemesinden oyun sonuna dönülür'); console.log('errors', JSON.stringify(errs)); await b.close(); })();
