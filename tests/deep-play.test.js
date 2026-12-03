const path = require('path'), fsx = require('fs'); const PAGE = 'file://' + path.resolve(__dirname, '../www/index.html'); fsx.mkdirSync(path.join(__dirname, 'out'), { recursive:true }); process.chdir(path.join(__dirname, 'out'));
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args:['--allow-file-access-from-files'] }); const errs = [];
  const p = await b.newPage({ viewport:{ width:390, height:800 }, deviceScaleFactor:2 }); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(PAGE + '#debug');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('sekme-tut', '3'); localStorage.setItem('sekme-wseen', 'true'); localStorage.setItem('sekme-lang', '"tr"'); localStorage.setItem('sekme-coins', '20000'); localStorage.setItem('sekme-gems', '100'); localStorage.setItem('sekme-login', JSON.stringify({ last:0, n:2 })); localStorage.setItem('sekme-runs', '1'); localStorage.setItem('sekme-streak', JSON.stringify({ last:0, n:0 })); });
  await p.evaluate(() => { localStorage.setItem('sekme-splashtest', 'true'); const d = new Date(); localStorage.setItem('sekme-evday', JSON.stringify(d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate())); });
  await p.reload(); await p.waitForTimeout(900); await p.click('#splash .sp-tap', { force:true }); await p.waitForTimeout(900);
  const out = {};
  out.loginOpen = await p.evaluate(() => !!document.querySelector('.login')); await p.screenshot({ path:'dp_login.png' });
  await p.click('#lgClaim'); await p.waitForTimeout(400); out.loginAfter = await p.evaluate(() => JSON.parse(localStorage.getItem('sekme-login'))); await p.click('#lgClose');
  // boss: jump to round 28 and play two rounds (the sea's third boss comes at 30)
  await p.evaluate(() => { const K = window.__sk, S = K.state(); S.blocks = []; S.turn = 28; S.balls = 1; S.phase = 'aim'; });
  for (let i = 0; i < 2; i++) await p.evaluate(() => { const K = window.__sk; K.shoot(10); let n = 0; while (K.state().phase === 'fire' && n++ < 5000) K.tick(.033); });
  await p.waitForTimeout(600); for (let i = 0; i < 20; i++) await p.evaluate(() => window.__sk.tick(.05));
  out.boss = await p.evaluate(() => { const S = window.__sk.state(), B = S.blocks.find(x => x.boss); return B && { turn:S.turn, c:B.c, r:B.r, sz:B.sz, hp:B.hp, overlap:S.blocks.filter(x => x !== B && x.c >= B.c && x.c <= B.c + 1 && x.r <= 1).length }; });
  await p.waitForTimeout(2400); await p.screenshot({ path:'dp_boss.png' });
  await p.evaluate(() => { const K = window.__sk; K.shoot(80); let n = 0; while (K.state().phase === 'fire' && n++ < 5000) K.tick(.033); }); await p.waitForTimeout(500);
  out.minions = await p.evaluate(() => window.__sk.state().blocks.length);
  // defeat the boss
  const before = await p.evaluate(() => [+localStorage.getItem('sekme-gems')]);
  await p.evaluate(() => { const S = window.__sk.state(), B = S.blocks.find(x => x.boss); B.hp = 1; S.blocks.filter(x => !x.boss).forEach(x => { x.dead = true; }); S.blocks = S.blocks.filter(x => !x.dead); S.launchX = (B.c + 1) * 60; });
  await p.evaluate(() => { const K = window.__sk; K.shoot(90); let n = 0; while (K.state().phase === 'fire' && n++ < 5000) K.tick(.033); }); await p.waitForTimeout(800);
  out.bossDown = await p.evaluate(b4 => [!window.__sk.state().blocks.some(x => x.boss), +localStorage.getItem('sekme-gems') - b4[0], window.__sk.state().bosses], before);
  out.bossEv = await p.evaluate(() => [].concat(window.__sk.state().ev).includes('boss'));
  // special creatures, each alone
  out.mods = await p.evaluate(() => { const K = window.__sk, S = K.state(), r = {}; const mk = (c, row, hp, mod) => ({ c, r:row, hp, max:hp, type:'n', burn:0, flash:0, yo:0, dead:false, dir:1, ph:0, v:0, mod, armor:mod === 'armor' });
    const fire = (deg, x) => { S.launchX = x; K.shoot(deg); let n = 0; while (K.state().phase === 'fire' && n++ < 5000) K.tick(.033); };
    S.blocks = [mk(3, 4, 3, 'armor')]; S.obs = []; S.balls = 1; S.cards = {}; S.phase = 'aim'; fire(90, 210); r.armor = [S.blocks[0] && S.blocks[0].armor, S.blocks[0] && S.blocks[0].hp];
    S.phase = 'aim'; S.blocks = [mk(3, 4, 1, 'split')]; fire(90, 210); r.split = S.blocks.length;
    S.phase = 'aim'; S.blocks = [mk(3, 4, 99, 'slide'), mk(5, 6, 99)]; const c0 = S.blocks[0].c; K.nextTurn(); r.slide = [c0, S.blocks.find(x => x.mod === 'slide').c];
    S.phase = 'aim'; S.blocks = [mk(3, 3, 99, 'heal'), mk(4, 3, 50)]; S.blocks[1].max = 100; K.endVolley(); r.heal = S.blocks[1].hp;
    return r; });
  await p.waitForTimeout(400);
  // obstacles: bumper straight above, portal pair
  out.obs = await p.evaluate(() => { const K = window.__sk, S = K.state(); S.phase = 'aim'; S.blocks = []; S.rings = []; S.balls = 1; S.launchX = 210;
    S.obs = [{ c:3, r:3, kind:'bump', id:1, yo:0 }]; K.shoot(90); let minY = 999, n = 0; while (K.state().phase === 'fire' && n++ < 5000){ K.tick(.01); const f = S.flying[0]; if (f) minY = Math.min(minY, f.y); }
    const bump = minY > 3 * 60 + 30; S.phase = 'aim'; S.obs = [{ c:3, r:6, kind:'portal', id:5, pair:6, yo:0 }, { c:0, r:1, kind:'portal', id:6, pair:5, yo:0 }]; K.shoot(90); let tele = false; n = 0; while (K.state().phase === 'fire' && n++ < 5000){ K.tick(.005); const f = S.flying[0]; if (f && f.x < 60 && f.y < 130) tele = true; }
    return { bump, minY:Math.round(minY), tele }; });
  // a board with everything for a screenshot
  await p.evaluate(() => { const S = window.__sk.state(); S.phase = 'aim'; S.turn = 30; S.blocks = []; const mk = (c, r, hp, mod, extra) => Object.assign({ c, r, hp, max:hp, type:'n', burn:0, flash:0, yo:0, dead:false, dir:1, ph:c + r, v:0, mod, armor:mod === 'armor' }, extra);
    S.blocks.push(mk(2, 0, 800, null, { sz:2, boss:true }), mk(0, 0, 40, 'armor'), mk(5, 0, 30, 'split'), mk(6, 1, 25, 'slide'), mk(0, 2, 33, 'heal'), mk(4, 2, 50), mk(1, 3, 12));
    S.obs = [{ c:3, r:4, kind:'bump', id:11, yo:0 }, { c:5, r:3, kind:'stone', id:12, yo:0 }, { c:0, r:5, kind:'portal', id:13, pair:14, yo:0 }, { c:6, r:5, kind:'portal', id:14, pair:13, yo:0 }]; });
  await p.waitForTimeout(500); await p.screenshot({ path:'dp_board.png' });
  // skins and levels
  await p.evaluate(() => window.__sk.shopTab('skin')); await p.waitForTimeout(300); await p.click('.up.skin:nth-of-type(8) .buy'); await p.waitForTimeout(200); await p.screenshot({ path:'dp_skins.png' });
  out.skin = await p.evaluate(() => window.__sk.skins());
  await p.click('button[data-tab="fish"]'); await p.waitForTimeout(200); await p.screenshot({ path:'dp_levels.png' }); out.xp = await p.evaluate(() => window.__sk.xp());
  await p.evaluate(() => document.getElementById('shopClose').click());
  await p.evaluate(() => { const S = window.__sk.state(); S.blocks = []; S.obs = []; S.balls = 8; S.phase = 'aim'; }); await p.evaluate(() => { const K = window.__sk; K.shoot(60); for (let i = 0; i < 18; i++) K.tick(.033); }); await p.waitForTimeout(60); await p.screenshot({ path:'dp_skinplay.png' });
  await p.evaluate(() => { const K = window.__sk; let n = 0; while (K.state().phase === 'fire' && n++ < 5000) K.tick(.033); }); await p.waitForTimeout(400);
  // aquarium
  await p.evaluate(() => window.__sk.aquarium('sea')); await p.waitForTimeout(900); await p.screenshot({ path:'dp_aqua.png' });
const check = (ok, msg) => { if (!ok){ console.log('FAIL ' + msg); process.exitCode = 1; } else console.log('ok   ' + msg); };
  check(out.bossDown[0] && out.bossDown[1] === 3 * (out.bossEv ? 2 : 1) && out.bossDown[2] === 1, 'Boss yenildi, sandık 3 elmas (Boss Avı haftasında 6)');
  check(out.mods.armor[0] === false && out.mods.armor[1] === 3, 'Zırh ilk vuruşu emer');
  check(out.mods.split === 2, 'Bölünen canlı ikiye ayrılır');
  check(out.mods.slide[1] !== out.mods.slide[0], 'Kayan canlı yana geçer');
  check(out.mods.heal === 60, 'İyileştiren komşusunu %10 doldurur');
  check(out.obs.bump && out.obs.tele, 'Tampon sektirir, kapı ışınlar');
  check(out.skin.sel === 'rainbow', 'Görünüm satın alınıp seçilir'); console.log('errors', JSON.stringify(errs)); await b.close(); })();
