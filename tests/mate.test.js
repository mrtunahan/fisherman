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
  await p.evaluate(() => window.__sk.take('mate'));
  const st = () => p.evaluate(() => { const M = window.__sk.state().mate; return M && { st:M.st, k:Math.round(M.k * 100) / 100, t:Math.round(M.t * 10) / 10, aim:!!M.aim }; });
  await p.waitForTimeout(450); await p.screenshot({ path:path.join(OUT, 'mate_rise.png') });
  let m = await st(); console.log('rising', m); if (!m || m.st !== 'up') fail('not rising ' + JSON.stringify(m));
  await p.waitForTimeout(800); m = await st(); if (!m || m.st !== 'on') fail('not up ' + JSON.stringify(m));
  // the clock does not run while aiming
  await p.waitForTimeout(1000); m = await st(); if (m.t !== 20) fail('clock ran while aiming ' + m.t);
  // throw, then hold the screen up and to the side: the mate throws there
  await p.evaluate(() => { const S = window.__sk.state(); S.balls = 3; window.__sk.shoot(80); });
  const box = await p.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return { x:r.left, y:r.top, w:r.width, h:r.height }; });
  await p.mouse.move(box.x + box.w * .5, box.y + box.h * .3); await p.mouse.down();
  await p.waitForTimeout(700);
  const n1 = await p.evaluate(() => window.__sk.state().flying.filter(b => b.mate).length); console.log('mate balls', n1); if (n1 < 3) fail('mate did not throw ' + n1);
  const dirOk = await p.evaluate(() => { const S = window.__sk.state(), M = S.mate; const bl = S.flying.find(b => b.mate); return M.x > 195 ? bl.vx < 0 : bl.vx > 0; }); if (!dirOk) fail('mate threw the wrong way');
  await p.screenshot({ path:path.join(OUT, 'mate_throw.png') });
  await p.mouse.up(); m = await st(); if (m.aim) fail('still aiming after release');
  if (!(m.t < 20)) fail('clock did not run while throwing');
  // the clock runs out: he dives and is gone
  await p.evaluate(() => { window.__sk.state().mate.t = .2; });
  await p.waitForTimeout(500); m = await st(); console.log('diving', m); if (!m || m.st !== 'down') fail('not diving');
  await p.screenshot({ path:path.join(OUT, 'mate_dive.png') });
  await p.waitForTimeout(1200); m = await st(); if (m) fail('mate still there ' + JSON.stringify(m));
  console.log('errors', errs); await b.close(); process.exit(errs.length ? 1 : 0);
})().catch(e => { console.log('FAIL', e); process.exit(1); });
