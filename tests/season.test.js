// Rods, new helpers, weekly events, weekly/monthly quests, duel links and the new upgrades.
const path = require('path'), fsx = require('fs'); const PAGE = 'file://' + path.resolve(__dirname, '../www/index.html'); fsx.mkdirSync(path.join(__dirname, 'out'), { recursive:true }); process.chdir(path.join(__dirname, 'out'));
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args:['--allow-file-access-from-files'] }); const errs = []; const p = await b.newPage({ viewport:{ width:390, height:844 } }); p.on('pageerror', e => errs.push(e.message));
  await p.goto(PAGE + '#debug');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('sekme-tut', '3'); localStorage.setItem('sekme-wseen', 'true'); localStorage.setItem('sekme-runs', '3'); const d = new Date(); localStorage.setItem('sekme-login', JSON.stringify({ last:Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), n:0 })); });
  await p.reload(); await p.waitForTimeout(700);
  const r = await p.evaluate(async () => { const K = window.__sk, A = K.audit(), o = {};
    const blk = (c, r2, hp) => ({ c, r:r2, hp, max:hp, type:'n', burn:0, flash:0, yo:0, xo:0, dead:false, dir:1, ph:0, v:0 });
    const volley = async (deg) => { const S = K.state(); K.shoot(deg); let n = 0; while (S.phase === 'fire' && n++ < 4000) K.tick(.033); let m = 0; while (S.phase === 'settle' && m++ < 100) await new Promise(res => setTimeout(res, 20)); };
    // rods: three rods of three hearts, nine escapes end the run
    K.setHp(3, Date.now()); K.newGame('free', true); let S = K.state(); S.ev = []; const seen = [];
    for (let i = 0; i < 12 && S.phase !== 'over'; i++){ S.blocks = [blk(3, 7, 1e9)]; S.rings = []; S.obs = []; S.balls = 1; S.phase = 'aim'; document.getElementById('layer').hidden = true; await volley(170); seen.push(S.lives + '/' + S.hearts); }
    o.rods = seen.join(' '); o.overAfter = seen.length; o.poolAfter = K.hp().n;
    // helpers
    K.setHp(3, Date.now()); K.newGame('free', true); S = K.state(); S.ev = []; S.fb.pw = null; document.getElementById('layer').hidden = true;
    S.blocks = []; S.rings = []; S.obs = [{ c:3, r:4, kind:'prism', id:11, yo:0 }]; S.balls = 1; S.phase = 'aim'; K.shoot(90 - .001); let mx = 0; for (let i = 0; i < 300 && S.phase === 'fire'; i++){ K.tick(.016); mx = Math.max(mx, S.flying.length); } o.prism = mx;
    S.phase = 'aim'; S.flying = []; S.obs = []; const B = blk(3, 3, 1e6); S.blocks = [B]; let t0 = 0; for (let i = 0; i < 100; i++){ const h = B.hp; A.hitBlock(B, { n:0, walls:0, amp:2 }); t0 += h - B.hp; } o.ampAvg = t0 / 100;
    // events: three active, the same for the week, rules on in free play only
    o.events = A.eventsNow ? A.eventsNow().map(e => e.id) : null;
    // weekly / monthly quests and event goals move with the daily counters
    const before = JSON.stringify([localStorage.getItem('sekme-qw'), localStorage.getItem('sekme-qm')]);
    K.newGame('free', true); S = K.state(); S.fb.pw = null; for (let i = 0; i < 30; i++){ S.blocks = [blk(3, 3, 1)]; A.hitBlock(S.blocks[0], { n:0, walls:0 }); }
    await new Promise(res => setTimeout(res, 600));
    const qw = JSON.parse(localStorage.getItem('sekme-qw') || 'null'), qm = JSON.parse(localStorage.getItem('sekme-qm') || 'null');
    o.qw = qw && qw.q.length === 3; o.qm = qm && qm.q.length === 3;
    o.qwCatch = qw ? (qw.q.find(q => q.id === 'catch') || { p:'n/a' }).p : null;
    // new upgrades
    localStorage.setItem('sekme-ups', JSON.stringify({ shield:2, xp:3, luck:1, pwr:1 }));
    return o; });
  await p.reload(); await p.waitForTimeout(700);
  const r2 = await p.evaluate(() => { const K = window.__sk, A = K.audit(); K.newGame('free', true); const S = K.state(); const o = { shield:S.shield, cards:S.cards.shield };
    K.newGame('daily', true); o.dailyShield = K.state().shield || 0; return o; });
  // duel link
  await p.goto(PAGE.replace('index.html', 'index.html?d=HK3ZZ9T17') + '#debug'); await p.waitForTimeout(1200);
  const inv = await p.evaluate(() => !!document.getElementById('dvGo'));
  if (inv) await p.click('#dvGo'); await p.waitForTimeout(400);
  const duel = await p.evaluate(() => { const S = window.__sk.state(); return [S.mode, S.world, S.target]; });
  const check = (ok, msg) => { if (!ok){ console.log('FAIL ' + msg + ' ' + JSON.stringify({ r, r2, inv, duel })); process.exitCode = 1; } else console.log('ok   ' + msg); };
  check(r.rods === '1/2 1/1 1/0' && r.overAfter === 3 && r.poolAfter === 2, 'Oyunda 3 kalp: üçüncü kaçışta oyun biter ve 1 olta düşer (' + r.rods + ', ' + r.poolAfter + ')');
  check(Array.isArray(r.events) && r.events.length === 3 && new Set(r.events).size === 3, 'Bu hafta 3 farklı etkinlik: ' + r.events);
  check(r.prism === 3, 'Prizma topu üçe böler');
  check(r.ampAvg > 1.9 && r.ampAvg < 2.1, 'Güç halkası 2 kat hasar');
  check(r.qw && r.qm && r.qwCatch !== null && (r.qwCatch === 'n/a' || r.qwCatch >= 30), 'Haftalık ve aylık görevler sayaçlarla ilerler');
  check(r2.shield === 2 && r2.cards === 2 && r2.dailyShield === 0, 'Başlangıç kalkanı serbest oyunda, günlükte değil');
  check(inv && duel[0] === 'duel' && duel[1] === 'dino' && duel[2] === 17, 'Düello bağlantısı daveti açar ve aynı tahtayı başlatır');
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
