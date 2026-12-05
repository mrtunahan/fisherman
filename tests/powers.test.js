// Bait powers: each captain slot has its power, it grows with the level, it can be bought up, and fair modes stay fair.
const path = require('path'), fsx = require('fs'); const PAGE = 'file://' + path.resolve(__dirname, '../www/index.html'); fsx.mkdirSync(path.join(__dirname, 'out'), { recursive:true }); process.chdir(path.join(__dirname, 'out'));
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args:['--allow-file-access-from-files'] }); const errs = []; const p = await b.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(PAGE + '#debug');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('sekme-tut', '3'); localStorage.setItem('sekme-wseen', 'true'); localStorage.setItem('sekme-runs', '3'); const d = new Date(); localStorage.setItem('sekme-login', JSON.stringify({ last:Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), n:0 })); });
  await p.reload(); await p.waitForTimeout(700);
  const r = await p.evaluate(() => { const K = window.__sk, A = K.audit(), o = {};
    const blk = (c, r2, hp) => ({ c, r:r2, hp, max:hp, type:'n', burn:0, flash:0, yo:0, dead:false, dir:1, ph:0, v:0 });
    const R0 = Math.random, force = v => { Math.random = () => v; }, free = () => { Math.random = R0; };
    // slots map to powers on every map
    o.slots = ['ali', 'kolomb', 'marti', 'karasakal', 'kanca', 'demir', 'ela', 'tolga', 'ayla', 'arda', 'tiber', 'kuro'].map(id => A.pwOf(id).k).join('');
    o.maps = A.MAPS.length;
    // default captain: critical hits, about 5% at level 1
    K.newGame('free', true); let S = K.state(); o.freePw = S.fb.pw && S.fb.pw.k === 0 && S.fb.pw.l === 1;
    const B = blk(3, 3, 1e7); S.blocks = [B]; let t = 0; for (let i = 0; i < 6000; i++){ const h = B.hp; A.hitBlock(B, { n:0, walls:0 }); t += h - B.hp; } o.critAvg = t / 6000;
    // forced crit doubles
    force(0); const B2 = blk(3, 3, 1000); S.blocks = [B2]; A.hitBlock(B2, { n:0, walls:0 }); o.critHit = 1000 - B2.hp; free();
    // chain: another creature takes 2x
    S.fb.pw = { k:2, l:1 }; force(0); const C1 = blk(1, 1, 1000), C2 = blk(5, 5, 1000); S.blocks = [C1, C2]; A.hitBlock(C1, { n:0, walls:0 }); o.chain = [1000 - C1.hp, 1000 - C2.hp]; free();
    // flame: sets a burn that grows with the level
    S.fb.pw = { k:3, l:5 }; force(0); const F1 = blk(2, 2, 1000); S.blocks = [F1]; A.hitBlock(F1, { n:0, walls:0 }); o.burn = F1.burn; o.burnCol = !!F1.bc; free();
    // blast: the four neighbours, not the diagonals
    S.fb.pw = { k:4, l:1 }; force(0); const M = blk(3, 3, 1000), N = [blk(2, 3, 1000), blk(4, 3, 1000), blk(3, 2, 1000), blk(3, 4, 1000)], D = blk(4, 4, 1000); S.blocks = [M, ...N, D]; A.hitBlock(M, { n:0, walls:0 }); o.blast = N.map(x => 1000 - x.hp).join(','); o.diag = 1000 - D.hp; free();
    // pierce: a launched ball passes through
    S.fb.pw = { k:1, l:1 }; S.blocks = []; S.balls = 3; S.phase = 'aim'; force(0); K.shoot(90); K.tick(.05); o.pierce = S.flying.length > 0 && S.flying.every(x => x.pierce); free(); S.flying = []; S.phase = 'aim';
    // chances grow with the level
    o.grow = [0, 1, 2, 3, 4].every(k => A.PW[k].p(7) > A.PW[k].p(1));
    // fair modes: no power
    K.newGame('daily', true); o.daily = K.state().fb.pw === undefined;
    // buying a level: costs gold, raises the level
    K.coins(1000); const lv0 = A.charLevel('ali'); o.bought = A.buyPower(A.fisherOf('ali')); o.lv = [lv0, A.charLevel('ali')]; o.left = A.wallet();
    o.skinsFx = A.SKINS.filter(s => s.id !== 'def').every(s => s.fx);
    // late game: balls grow with the creatures after round 40
    K.newGame('free', true); S = K.state(); S.fb.pw = null; S.turn = 40; o.late40 = A.lateMul(); S.turn = 100; o.late100 = A.lateMul(); o.eff100 = A.hpFor(100) / o.late100; o.eff40 = A.hpFor(40);
    const LB = blk(3, 3, 1e12); S.blocks = [LB]; let lt = 0; for (let i = 0; i < 200; i++){ const h = LB.hp; A.hitBlock(LB, { n:0, walls:0 }); lt += h - LB.hp; } o.lateHit = lt / 200;
    return o; });
  const check = (ok, msg) => { if (!ok){ console.log('FAIL ' + msg + ' ' + JSON.stringify(r)); process.exitCode = 1; } else console.log('ok   ' + msg); };
  check(r.slots === '012340123404', 'Kaptan sırası güç sırasıdır (her haritada)');
  check(r.maps === 25, '25 harita');
  check(r.freePw, 'Serbest oyunda kaptanın yem gücü açık');
  check(r.critAvg > 1.03 && r.critAvg < 1.07, 'Kritik vuruş Sv.1 ≈ %5 (ortalama ' + r.critAvg.toFixed(3) + ')');
  check(r.critHit === 2, 'Kritik vuruş çift hasar');
  check(r.chain[0] === 1 && r.chain[1] === 3, 'Zincir duvara en yakın hedefe 3 kat');
  check(r.burn === 3 && r.burnCol, 'Alev Sv.5: 3 kat yanık, görünüm rengiyle');
  check(r.blast === '2,2,2,2' && r.diag === 0, 'Patlama dört komşuya, çaprazlara değil');
  check(r.pierce, 'Delici yem toplarını delici yapar');
  check(r.grow, 'Güçler seviyeyle artar');
  check(r.daily, 'Günlük oyunda yem gücü kapalı');
  check(r.bought && r.lv[1] === r.lv[0] + 1 && r.left === 700, 'Güçlendir: 300 altın, +1 seviye');
  check(r.skinsFx, 'Her görünümün güç rengi var');
  check(r.late40 === 1 && r.late100 > 5 && Math.abs(r.lateHit / r.late100 - 1) < .05, '40. turdan sonra toplar yaratıklarla güçlenir (100. tur: ' + (r.late100 || 0).toFixed(1) + ' kat)');
  check(r.eff100 / r.eff40 > 15 && r.eff100 / r.eff40 < 40, '100. turda hissedilen can 40. turun ' + (r.eff100 / r.eff40).toFixed(1) + ' katı (duvar yok, zorluk sürüyor)');
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
