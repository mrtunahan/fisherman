// Second captain power card: rises from the water, throws where you hold during a throw for 20 s of throwing, then dives and is gone.
const path = require('path'), fsx = require('fs');
const PAGE = 'file://' + path.resolve(__dirname, '../www/index.html');
const OUT = path.join(__dirname, 'out'); fsx.mkdirSync(OUT, { recursive:true });
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args:['--allow-file-access-from-files'] }), errs = [], fail = m => { errs.push(m); console.log('FAIL', m); };
  const p = await (await b.newContext({ viewport:{ width:390, height:800 }, deviceScaleFactor:1 })).newPage();
  p.on('pageerror', e => fail(e.message));
  await p.goto(PAGE + '#debug');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('sekme-tut', '3'); localStorage.setItem('sekme-wseen', 'true'); localStorage.setItem('sekme-lang', '"tr"'); });
  await p.reload(); await p.waitForTimeout(900);
  // the card is in the deck and shows in the picker
  const inDeck = await p.evaluate(() => window.__sk.audit().CARDS.includes('mate')); if (!inDeck) fail('mate not a card');
  const got = await p.evaluate(() => { const S = window.__sk.state(); for (let t = 6; t < 400; t++){ S.turn = t; window.__sk.offer(); if (S.offer.includes('mate')) return true; } return false; });
  if (!got) fail('mate never offered');
  await p.waitForTimeout(400); if (!(await p.evaluate(() => !!document.querySelector('.pkmate')))) fail('no captain on the card');
  await p.screenshot({ path:path.join(OUT, 'mate_pick.png') });
  { const r = await p.evaluate(() => [...document.querySelectorAll('.pkc .pkart')].map(e => { const b = e.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; })); console.log('card art sizes', JSON.stringify(r)); if (new Set(r.map(x => x.join())).size !== 1) fail('card art sizes differ ' + JSON.stringify(r)); }
  await p.evaluate(() => window.__sk.take('mate'));
  const st = () => p.evaluate(() => { const M = window.__sk.state().mate; return M && { st:M.st, k:Math.round(M.k * 100) / 100, t:Math.round(M.t * 10) / 10, aim:!!M.aim }; });
  await p.waitForTimeout(500); await p.screenshot({ path:path.join(OUT, 'mate_rise.png') });
  let m = await st(); console.log('rising', m); if (!m || m.st !== 'up') fail('not rising ' + JSON.stringify(m));
  await p.waitForTimeout(1200); m = await st(); if (!m || m.st !== 'on') fail('not up ' + JSON.stringify(m));
  // the clock does not run while aiming
  await p.waitForTimeout(1000); m = await st(); if (m.t !== 20) fail('clock ran while aiming ' + m.t);
  // throw: the second captain throws the same balls, the same way, as hard, from his own boat
  await p.evaluate(() => { const S = window.__sk.state(); S.balls = 5; window.__sk.shoot(70); });
  await p.waitForTimeout(600);
  const r = await p.evaluate(() => { const S = window.__sk.state(), F = S.flying, me = F.filter(b => !b.mate && !b.temp), ma = F.filter(b => b.mate);
    return { me:me.length, ma:ma.length, same:ma.every(b => Math.abs(b.vx - S.dir.x) < 1e-9 || b.walls > 0 || b.n > 0) && me.length > 0, w:ma.length && me.length && ma[0].w === me[0].w, from:ma.length ? Math.round(S.mate.x - ma[0].x) : null }; });
  console.log('volley', JSON.stringify(r)); if (r.ma !== r.me || r.ma < 3 || !r.w) fail('mate did not mirror the throw ' + JSON.stringify(r));
  await p.screenshot({ path:path.join(OUT, 'mate_throw.png') });
  m = await st();
  if (!(m.t < 20)) fail('clock did not run while throwing');
  // the main boat moves next to him: he slides away and they never overlap
  for (let i = 0; i < 60 && (await p.evaluate(() => window.__sk.state().phase)) !== 'aim'; i++) await p.waitForTimeout(250);
  await p.evaluate(() => { const S = window.__sk.state(); S.launchX = S.mate.x + 20; if (S.nextX !== null) S.nextX = S.launchX; });
  await p.waitForTimeout(900);
  { const d = await p.evaluate(() => { const S = window.__sk.state(); const lx = S.phase === 'fire' && S.toFire <= 0 && S.nextX !== null ? S.nextX : S.launchX; return Math.abs(S.mate.x - lx); }); console.log('gap', Math.round(d)); if (d < 120) fail('captains overlap, gap ' + d); }
  await p.screenshot({ path:path.join(OUT, 'mate_gap.png') });
  // the clock runs out: he dives and is gone
  // a power pick that opened on the way pauses his clock (on purpose): close it so the clock can run out
  await p.evaluate(() => { const L = document.getElementById('layer'); L.replaceChildren(); L.hidden = true; L.classList.remove('pick'); const S = window.__sk.state(); S.mate.t = .2; if (S.phase !== 'fire'){ S.phase = 'aim'; window.__sk.shoot(100); } });
  await p.waitForTimeout(500); m = await st(); console.log('diving', m); if (!m || m.st !== 'down') fail('not diving');
  await p.screenshot({ path:path.join(OUT, 'mate_dive.png') });
  await p.waitForTimeout(1600); m = await st(); if (m) fail('mate still there ' + JSON.stringify(m));
  console.log('errors', errs); await b.close(); process.exit(errs.length ? 1 : 0);
})().catch(e => { console.log('FAIL', e); process.exit(1); });
