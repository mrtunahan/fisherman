// Kasma ölçümü: her haritada telefon hızına yavaşlatılmış işlemciyle gerçek oyun döngüsünü çalıştırır,
// kare sürelerini ölçer. Kullanım: node tools/perf-maps.js [yavaşlatma=4] [saniye=8]
const path = require('path'); const { chromium } = require('playwright');
const PAGE = 'file://' + path.resolve(__dirname, '../www/index.html');
const RATE = +process.argv[2] || 4, SECS = +process.argv[3] || 8;
(async () => {
  const b = await chromium.launch({ args:['--allow-file-access-from-files'] }); const errs = [];
  const p = await b.newPage({ viewport:{ width:390, height:844 }, deviceScaleFactor:3, isMobile:true, hasTouch:true });
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(PAGE + '#debug');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('sekme-tut', '3'); localStorage.setItem('sekme-wseen', 'true'); localStorage.setItem('sekme-lang', '"tr"'); localStorage.setItem('sekme-runs', '5'); localStorage.setItem('sekme-login', JSON.stringify({ last:Date.now(), n:2 })); localStorage.setItem('sekme-splashtest', 'true'); });
  await p.reload(); await p.waitForTimeout(1200); await p.click('#splash .sp-tap', { force:true }).catch(() => {}); await p.waitForTimeout(800);
  await p.evaluate(() => { document.querySelectorAll('.login #lgClose').forEach(x => x.click()); });
  const maps = await p.evaluate(() => window.__sk.audit().MAPS.slice());
  const cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate:RATE });
  const rows = [];
  for (const m of maps){
    await p.evaluate(m => { const K = window.__sk; try { K.closeAtlas(); } catch (e) {} K.audit().setWorld(m); K.newGame('free', true); const S = window.__sk.state(); for (let i = 0; i < 6; i++) try { window.__sk.audit().nextTurn(); } catch (e) {} S.balls = 30; S.phase = 'aim'; }, m);
    await p.waitForTimeout(1500); // görseller yüklensin
    const r = await p.evaluate(secs => new Promise(res => { const K = window.__sk, t = []; let last = performance.now(), on = true, shots = 0; const ph = {};
      const f = now => { t.push(now - last); last = now; const S = K.state(); ph[S.phase] = (ph[S.phase] || 0) + 1; if (S.phase !== 'fire' && S.phase !== 'aim' && S.phase !== 'settle'){ S.offer = null; S.phase = 'aim'; } if (S.phase === 'aim'){ if (S.blocks.length < 12) K.audit().nextTurn(); S.balls = 30; shots++; K.shoot(40 + Math.random() * 100); } if (on) requestAnimationFrame(f); };
      requestAnimationFrame(f); setTimeout(() => { on = false; t.shift(); t.sort((a, b) => a - b); const avg = t.reduce((a, b) => a + b, 0) / t.length;
        res({ fps:1000 / avg, p95:t[Math.floor(t.length * .95)], max:t[t.length - 1], long:t.filter(x => x > 50).length, frames:t.length, shots, blocks:K.state().blocks.length, ph }); }, secs * 1000); }), SECS);
    rows.push(Object.assign({ map:m }, r));
    console.log(m.padEnd(9), 'fps', r.fps.toFixed(1).padStart(5), ' p95', r.p95.toFixed(0).padStart(4) + 'ms', ' en uzun', r.max.toFixed(0).padStart(4) + 'ms', ' >50ms', String(r.long).padStart(3), ' atış', r.shots, ' yaratık', r.blocks, JSON.stringify(r.ph));
  }
  console.log('hatalar', errs.slice(0, 5));
  require('fs').writeFileSync(path.join(__dirname, '../tests/out/perf-maps.json'), JSON.stringify(rows, null, 1));
  await b.close();
})();
