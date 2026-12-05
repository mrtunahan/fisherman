const path = require('path'), fsx = require('fs'); const PAGE = 'file://' + path.resolve(__dirname, '../www/index.html'); fsx.mkdirSync(path.join(__dirname, 'out'), { recursive:true }); process.chdir(path.join(__dirname, 'out'));
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args:['--allow-file-access-from-files'] }); const errs = []; const p = await b.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(PAGE + '#debug');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('sekme-tut', '3'); localStorage.setItem('sekme-wseen', 'true'); const d = new Date(); localStorage.setItem('sekme-login', JSON.stringify({ last:Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), n:0 })); });
  await p.reload(); await p.waitForTimeout(700);
  const r = await p.evaluate(() => { const K = window.__sk, A = K.audit(), o = {};
    const dmgOf = () => { const S = K.state(); S.blocks = [{ c:3, r:3, hp:1e6, max:1e6, type:'n', burn:0, flash:0, yo:0, dead:false, dir:1, ph:0, v:0 }]; let t = 0; for (let i = 0; i < 200; i++){ const before = S.blocks[0].hp; A.hitBlock(S.blocks[0], { n:0, walls:0 }); t += before - S.blocks[0].hp; } return +(t / 200).toFixed(2); };
    // upgrades: damage +20%/level, balls, choice, life
    localStorage.setItem('sekme-ups', JSON.stringify({ damage:2, balls:3, choice:1, life:2 })); location.hash = '#debug';
    return 'reload'; });
  await p.reload(); await p.waitForTimeout(700);
  const r2 = await p.evaluate(() => { const K = window.__sk, A = K.audit(), o = {};
    const dmgOf = () => { const S = K.state(); const B = { c:3, r:3, hp:1e6, max:1e6, type:'n', burn:0, flash:0, yo:0, dead:false, dir:1, ph:0, v:0 }; S.blocks = [B]; let t = 0; for (let i = 0; i < 400; i++){ const before = B.hp; A.hitBlock(B, { n:0, walls:0 }); t += before - B.hp; } return +(t / 400).toFixed(2); };
    K.newGame('free', true); let S = K.state(); S.fb.pw = null; o.free = { balls:S.balls, cards:A.rollCards().length, heartMax:A.heartMax(), dmg:dmgOf(), ev:S.ev };
    K.newGame('daily', true); S = K.state(); o.daily = { balls:S.balls, cards:A.rollCards().length, dmg:dmgOf(), ev:S.ev, livesCap:S.lives <= 3 };
    K.newGame('duel', true, { seed:5, dm:'rounds', n:3 }); S = K.state(); o.duel = { balls:S.balls, dmg:dmgOf(), ev:S.ev };
    return o; });
  // captains and levels: Kanca (+15% dmg) at level 3, Kara Sakal gold rate
  const r3 = await p.evaluate(() => { const K = window.__sk, A = K.audit(), o = {};
    localStorage.setItem('sekme-ups', '{}'); localStorage.setItem('sekme-fishers', JSON.stringify({ own:['ali', 'kanca', 'karasakal', 'marti'], sel:'kanca', msel:'nur' })); localStorage.setItem('sekme-xp', JSON.stringify({ kanca:600 }));
    return 'x'; });
  await p.reload(); await p.waitForTimeout(700);
  const r4 = await p.evaluate(() => { const K = window.__sk, A = K.audit(), o = {};
    const dmgOf = () => { const S = K.state(); const B = { c:3, r:3, hp:1e6, max:1e6, type:'n', burn:0, flash:0, yo:0, dead:false, dir:1, ph:0, v:0 }; S.blocks = [B]; let t = 0; for (let i = 0; i < 2000; i++){ const before = B.hp; A.hitBlock(B, { n:0, walls:0 }); t += before - B.hp; } return +(t / 2000).toFixed(3); };
    K.newGame('free', true); K.state().fb.pw = null; o.kancaLv3 = { fb:K.state().fb, levelBonus:A.levelBonus('kanca'), dmgPerHit:dmgOf() };
    // events applied directly
    const S = K.state(); S.ev = 'swift'; const sw = K.speedNow(); S.ev = ''; o.swiftRatio = +(sw / K.speedNow()).toFixed(2);
    // gold event: income per catch doubles
    S.ev = 'gold'; S.cf = 0; const c0 = S.coins; for (let i = 0; i < 100; i++){ S.blocks = [{ c:3, r:3, hp:1, max:1, type:'n', burn:0, flash:0, yo:0, dead:false, dir:1, ph:0, v:0 }]; A.hitBlock(S.blocks[0], { n:0, walls:0 }); } o.gold100 = S.coins - c0;
    S.ev = ''; S.cf = 0; const c1 = S.coins; for (let i = 0; i < 100; i++){ S.blocks = [{ c:3, r:3, hp:1, max:1, type:'n', burn:0, flash:0, yo:0, dead:false, dir:1, ph:0, v:0 }]; A.hitBlock(S.blocks[0], { n:0, walls:0 }); } o.plain100 = S.coins - c1;
    // golden creature gives +15
    S.cf = 0; const c2 = S.coins; S.blocks = [{ c:3, r:3, hp:1, max:1, type:'n', burn:0, flash:0, yo:0, dead:false, dir:1, ph:0, v:0, gold:true }]; A.hitBlock(S.blocks[0], { n:0, walls:0 }); o.goldCreature = S.coins - c2;
    // reroll price and ad cadence
    o.event = A.eventNow().id;
    return o; });
const check = (ok, msg) => { if (!ok){ console.log('FAIL ' + msg); process.exitCode = 1; } else console.log('ok   ' + msg); };
  const near = (a, b, t) => Math.abs(a - b) <= t;
  check(r2.free.balls === 4 + ([].concat(r2.free.ev).includes('rich') ? 3 : 0) && r2.free.cards === 4 && r2.free.heartMax === 5 && near(r2.free.dmg, 1.4, .06), 'Atölye yükseltmeleri serbest oyunda geçerli');
  check(r2.daily.balls === 1 && r2.daily.cards === 3 && r2.daily.dmg === 1 && String(r2.daily.ev) === '' && r2.daily.livesCap, 'Günlük tahta eşit başlar');
  check(r2.duel.balls === 1 && r2.duel.dmg === 1 && String(r2.duel.ev) === '', 'Düello eşit başlar');
  check(near(r4.kancaLv3.fb.dmg, .19, .001) && near(r4.kancaLv3.dmgPerHit, 1.19, .03), 'Kaptan bonusu + seviye bonusu');
  check(r4.swiftRatio === 1.3, 'Hız Haftası 1,3 kat');
  check(r4.gold100 === 2 * r4.plain100, 'Altın Haftası 2 kat altın');
  check(r4.goldCreature === 15, 'Altın canlı +15 altın'); console.log('errors', errs); await b.close(); })();
