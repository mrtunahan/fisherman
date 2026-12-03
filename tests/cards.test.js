// Every power card, checked in the real game loop.
const path = require('path'), fsx = require('fs'); const PAGE = 'file://' + path.resolve(__dirname, '../www/index.html'); fsx.mkdirSync(path.join(__dirname, 'out'), { recursive:true }); process.chdir(path.join(__dirname, 'out'));
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args:['--allow-file-access-from-files'] }); const errs = [];
  const p = await b.newPage({ viewport:{ width:400, height:760 } }); p.on('pageerror', e => errs.push(e.message));
  await p.goto(PAGE + '#debug');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('sekme-tut', '3'); localStorage.setItem('sekme-wseen', 'true'); localStorage.setItem('sekme-lang', '"tr"'); });
  await p.reload(); await p.waitForTimeout(800);
  const R = await p.evaluate(() => {
    const K = window.__sk, out = {};
    const fresh = (cards, balls) => { K.newGame('free', true); const S = K.state(); S.fb.pw = null; S.blocks = []; S.rings = []; S.cards = {}; S.shield = 0; S.balls = balls || 1; S.pending = 0; S.launchX = 210; S.turn = 20; (cards || []).forEach(k => K.take(k)); return S; };
    const blk = (c, r, hp, extra) => Object.assign({ c, r, hp, max:hp, type:'n', burn:0, flash:0, yo:0, dead:false, dir:1, ph:0, v:0 }, extra || {});
    const run = (deg) => { K.shoot(deg); let n = 0, maxFly = 0; while (K.state().phase === 'fire' && n++ < 6000){ K.tick(.02); maxFly = Math.max(maxFly, K.state().flying.length); } return maxFly; };
    const hitsOn = (cards, setup, deg, balls) => { const S = fresh(cards, balls); setup(S); const before = S.blocks.map(x => x.hp); const fly = run(deg); return { S, before, fly }; };
    // power: one ball straight up into a tall stack; damage of the first hit
    for (const lvN of [0, 1, 2]){ const S = fresh(Array(lvN).fill('power')); const t = blk(3, 6, 1000); S.blocks.push(t); K.shoot(90); let n = 0; while (t.hp === 1000 && n++ < 3000) K.tick(.005); out['power' + lvN] = 1000 - t.hp; while (K.state().phase === 'fire') K.tick(.05); }
    // fire: hit once, check the end-of-round damage; then hit many times, still the card's level
    { const S = fresh(['fire', 'fire']); const t = blk(3, 6, 1000); S.blocks.push(t); run(90); out.fire = { burn:t.burn, hpAfterRound:t.hp, hits:1000 - t.hp }; }
    // split: flying count with 1 ball
    { const r0 = hitsOn([], S => S.blocks.push(blk(3, 4, 500)), 90); const r2 = hitsOn(['split', 'split'], S => S.blocks.push(blk(3, 4, 500)), 90); out.split = { without:r0.fly, withL2:r2.fly }; }
    // pierce L1: every 5th ball passes through
    { const S = fresh(['pierce'], 10); S.blocks.push(blk(3, 6, 5000)); K.shoot(90); let seen = 0, n = 0; while (K.state().phase === 'fire' && n++ < 6000){ K.tick(.02); seen = Math.max(seen, K.state().flying.filter(x => x.pierce).length); } out.pierce = { piercingSeen:seen, idx:S.idx }; }
    // blast L2: catching a 1-hp creature damages its 4 neighbours by 4
    { const S = fresh(['blast', 'blast']); S.blocks.push(blk(3, 6, 1), blk(2, 6, 100), blk(4, 6, 100), blk(3, 5, 100)); run(90); out.blast = S.blocks.map(x => x.c + ',' + x.r + ':' + x.hp); }
    // bolt L3: 24% per hit to zap another creature for 3x
    { const S = fresh(['bolt', 'bolt', 'bolt'], 20); S.blocks.push(blk(3, 6, 100000), blk(0, 0, 100000)); run(90); out.bolt = { far:100000 - S.blocks[1].hp }; }
    // ricochet: angled shot that bounces off walls before hitting
    { const a = hitsOn([], S => S.blocks.push(blk(0, 1, 100000), blk(6, 1, 100000), blk(3, 0, 100000)), 70, 5); const c = hitsOn(['ricochet', 'ricochet'], S => S.blocks.push(blk(0, 1, 100000), blk(6, 1, 100000), blk(3, 0, 100000)), 70, 5);
      const dmg = r => r.before.reduce((s, v, i) => s + v - r.S.blocks[i].hp, 0); out.ricochet = { without:dmg(a), withL2:dmg(c) }; }
    // magnet: crystal a little off the straight path
    for (const m of [0, 2]){ const S = fresh(Array(m).fill('magnet')); S.rings.push({ c:4, r:4, x:255, y:270, yo:0, pulled:false }); run(90); out['magnet' + m] = { pending:S.pending + S.balls - 1, left:S.rings.length }; }
    // speed
    { fresh([]); const s0 = K.speedNow(); fresh(['speed', 'speed']); out.speed = +(K.speedNow() / s0).toFixed(2); }
    // reinforce
    { const S = fresh([], 3); K.take('reinforce'); out.reinforce = S.balls; }
    { const S = fresh([], 120); K.take('reinforce'); out.reinforceBig = S.balls; }
    // double
    { const S = fresh(['double'], 6); K.shoot(90); out.double = S.toFire; while (K.state().phase === 'fire') K.tick(.05); }
    // life
    { const S = fresh([]); const l0 = S.hearts; K.take('life'); out.life = [l0, S.hearts]; }
    // shield: a creature on the last row, next round: cleared, no heart lost
    { const S = fresh(['shield']); S.blocks.push(blk(3, 7, 50)); const l0 = S.lives; K.nextTurn(); out.shield = { livesBefore:l0, livesAfter:S.lives, shieldLeft:S.shield, cleared:!S.blocks.some(x => x.r >= 8 && x.hp === 50) }; }
    return out;
  });
const check = (ok, msg) => { if (!ok){ console.log('FAIL ' + msg); process.exitCode = 1; } else console.log('ok   ' + msg); };
  check(R.power0 === 1 && R.power1 === 2 && R.power2 === 3, 'Güç: 1/2/3 hasar');
  check(R.fire.burn === 2 && R.fire.hits >= 2, 'Zehir: tur sonu hasarı');
  check(R.split.withL2 === 3, 'Bölünme: 2. seviye 3 top');
  check(R.pierce.piercingSeen === 2, 'Delici: 10 topta 2');
  check(R.blast.every(x => x.endsWith(':96')), 'Patlama: komşulara 4 hasar');
  check(R.bolt.far > 0, 'Şimşek: uzaktaki canlıya çarptı');
  check(R.magnet0.left === 1 && R.magnet2.left === 0, 'Mıknatıs: bonusu çekti');
  check(R.speed === 1.5, 'Hız: 2. seviye 1,5 kat');
  check(R.reinforce === 7, 'Takviye: +4 top');
  check(R.reinforceBig === 132, 'Takviye geç oyunda: topların onda biri (+12)');
  check(R.double === 12, 'Çift atış: 2 kat');
  check(R.life[1] === R.life[0] + 1, 'Ekstra can: oltaya +1 kalp');
  check(R.shield.livesAfter === R.shield.livesBefore && R.shield.shieldLeft === 0 && R.shield.cleared, 'Kalkan: sıra durdu, kalp gitmedi'); console.log('errors', JSON.stringify(errs)); await b.close();
})();
