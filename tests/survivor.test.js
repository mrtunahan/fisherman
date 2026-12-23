// Swarm Hunt (survivor mode) inside the game: the map screen's button opens it in a frame; it shares the wallet,
// the owned captains and the language; the phone's back button steps out of it; closing brings the map screen back.
const path = require('path'), fs = require('fs'), http = require('http');
fs.mkdirSync(path.join(__dirname, 'out'), { recursive:true }); process.chdir(path.join(__dirname, 'out'));
const { chromium } = require('playwright');
const www = path.resolve(__dirname, '../www'), types = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.webp':'image/webp', '.png':'image/png', '.woff2':'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(www, decodeURIComponent(q.url.split('?')[0].split('#')[0]));
  fs.readFile(f, (e, b) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type':types[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
srv.listen(0, async () => {
  const PAGE = 'http://localhost:' + srv.address().port + '/index.html';
  const b = await chromium.launch(); const errs = []; const p = await b.newPage({ viewport:{ width:390, height:844 } }); p.on('pageerror', e => errs.push(e.message));
  await p.goto(PAGE + '#debug');
  await p.evaluate(() => { localStorage.clear(); ['sekme-tut:3', 'sekme-wseen:true', 'sekme-runs:5', 'sekme-starter:true', 'sekme-lang:"tr"', 'sekme-coins:6000', 'sekme-evday:"x"'].forEach(x => { const i = x.indexOf(':'); localStorage.setItem(x.slice(0, i), x.slice(i + 1)); }); });
  await p.reload(); await p.waitForTimeout(2500); await p.evaluate(() => { document.querySelector('#splash .sp-tap')?.click(); }); await p.waitForTimeout(500);
  await p.evaluate(() => { const L = document.getElementById('layer'); if (!L.hidden) L.querySelectorAll('button').forEach(x => /lgClose|evGo/.test(x.id) && x.click()); if (!document.getElementById('atlas')) window.__sk.home(); }); await p.waitForTimeout(1200);
  const r = {};
  r.btn = await p.evaluate(() => { const e = document.getElementById('svEntry'); if (!e) return null; const a = e.getBoundingClientRect(), n = document.querySelector('.nav').getBoundingClientRect(); return { text:e.textContent, above:a.bottom <= n.top, vis:a.width > 40 }; });
  await p.screenshot({ path:'survivor_entry.png' });
  r.coins0 = await p.evaluate(() => window.__sk.coins ? +localStorage.getItem('sekme-coins') : 0);
  await p.evaluate(() => document.getElementById('svEntry').click()); await p.waitForTimeout(3500);
  const fr = p.frame({ url:/sv\/index\.html/ }); fr.page().on('pageerror', e => errs.push('sv ' + e.message));
  r.open = await p.evaluate(() => document.body.classList.contains('surv-on') && !!document.getElementById('survFrame'));
  r.lang = await fr.evaluate(() => [document.documentElement.lang, document.getElementById('playBtn').textContent, document.querySelector('.mapc span').textContent]);
  r.purse = await fr.evaluate(() => +document.getElementById('purseN').textContent);
  await p.screenshot({ path:'survivor_menu.png' });
  // a locked captain is bought with the game's own gold and becomes the game's captain too
  await fr.evaluate(() => document.querySelectorAll('.capc')[1].click()); await p.waitForTimeout(300);
  r.buyText = await fr.evaluate(() => document.getElementById('playBtn').textContent);
  await fr.evaluate(() => document.getElementById('playBtn').click()); await p.waitForTimeout(300);
  r.bought = await p.evaluate(() => [+localStorage.getItem('sekme-coins'), JSON.parse(localStorage.getItem('sekme-fishers')).own.includes('kolomb')]);
  // a won round pays into the game's wallet
  await fr.evaluate(() => document.getElementById('playBtn').click()); await p.waitForTimeout(1200);
  await fr.evaluate(() => { const G = __surv.state(); G.gold = 40; G.kills = 100; __surv.end(true); }); await p.waitForTimeout(400);
  r.paid = await p.evaluate(() => +localStorage.getItem('sekme-coins'));
  r.overTxt = await fr.evaluate(() => document.getElementById('overTitle').textContent);
  // back button: the result screen goes to the mode's menu, then the mode closes
  r.back1 = await fr.evaluate(() => survBack()); r.back2 = await fr.evaluate(() => survBack());
  await p.evaluate(() => hooklyHost.close()); await p.waitForTimeout(800);
  r.closed = await p.evaluate(() => [!document.getElementById('survFrame'), !document.body.classList.contains('surv-on'), !!document.getElementById('atlas'), document.querySelector('.app').style.visibility !== 'hidden']);
  const check = (ok, msg) => { if (!ok){ console.log('FAIL ' + msg + ' ' + JSON.stringify(r)); process.exitCode = 1; } else console.log('ok   ' + msg); };
  check(r.btn && r.btn.vis && r.btn.above && /Sürü Avı/.test(r.btn.text), 'Harita ekranında Sürü Avı düğmesi sekmelerin üstünde görünür');
  check(r.open, 'Düğme modu oyunun üstünde açar');
  check(r.lang[0] === 'tr' && r.lang[1] === 'OYNA' && r.lang[2] === 'Mercan Koyu', 'Mod oyunun dilinde ve oyunun harita adlarıyla açılır');
  check(r.purse === r.bought[0] + 5000, 'Mod oyunun cüzdanını gösterir');
  check(/5000/.test(r.buyText) && r.bought[1], 'Kilitli kaptan oyunun altınıyla açılır ve oyunda da sahip olunur');
  check(r.paid === r.bought[0] + Math.round(40 + 4 + 80), 'Kazanılan altın oyunun cüzdanına eklenir');
  check(r.overTxt === 'Bölüm tamamlandı!', 'Sonuç ekranı Türkçe');
  check(r.back1 === true && r.back2 === false, 'Geri tuşu önce mod menüsüne döner, sonra moddan çıkar');
  check(r.closed.every(Boolean), 'Kapatınca harita ekranı geri gelir');
  console.log('errors', JSON.stringify(errs)); await b.close(); srv.close(); });
