// Live-service features against a local server: score proof, automatic backup and its recovery code, the update prompt,
// anonymous counters and error reports (and the switch that turns them off), the battery saver, random duel opponents
// and the extra reminders (event ending, weekly results).
const path = require('path'), fs = require('fs'), os = require('os'); const { spawn } = require('child_process');
const PAGE = 'file://' + path.resolve(__dirname, '../www/index.html');
const { chromium } = require('playwright');
const PORT = 19000 + Math.floor(Math.random() * 800), U = 'http://127.0.0.1:' + PORT, KEY = 'ops-test-key-123', DATA = path.join(os.tmpdir(), 'hooook-ops-' + PORT + '.json');
const check = (ok, msg) => { if (!ok){ console.log('FAIL ' + msg); process.exitCode = 1; } else console.log('ok   ' + msg); };
const adm = (p, b) => fetch(U + p, b ? { method:'POST', headers:{ 'Content-Type':'application/json', 'X-Admin-Key':KEY }, body:JSON.stringify(b) } : { headers:{ 'X-Admin-Key':KEY } }).then(r => r.json());
(async () => {
  const srv = spawn(process.execPath, [path.resolve(__dirname, '../server/hooook-server.js')], { env:{ ...process.env, PORT:String(PORT), DATA, ADMIN_KEY:KEY } });
  await new Promise(r => setTimeout(r, 700));
  const b = await chromium.launch({ args:['--allow-file-access-from-files', '--disable-web-security'] }); const errs = [];
  const open = async (opt) => { opt = opt || {};
    const ctx = await b.newContext({ viewport:{ width:390, height:844 } });
    if (opt.native) await ctx.addInitScript(([v, notes]) => { window.__notes = []; window.Capacitor = { isNativePlatform:() => true, getPlatform:() => 'ios', Plugins:{
      App:{ getInfo:async () => ({ version:v, build:'5' }), addListener:() => ({ remove(){} }) },
      LocalNotifications:notes ? { checkPermissions:async () => ({ display:'granted' }), requestPermissions:async () => ({ display:'granted' }), cancel:async () => {}, schedule:async o => { window.__notes.push(...o.notifications); } } : undefined } }; }, [opt.native, !!opt.notes]);
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await p.goto(PAGE + '#debug');
    await p.evaluate(([u, extra]) => { localStorage.clear(); localStorage.setItem('sekme-tut', '3'); localStorage.setItem('sekme-wseen', 'true'); localStorage.setItem('sekme-lang', '"tr"'); localStorage.setItem('sekme-apiurl', JSON.stringify(u)); Object.entries(extra).forEach(([k, v]) => localStorage.setItem(k, v)); }, [U, opt.ls || {}]);
    await p.reload(); await p.waitForTimeout(opt.wait || 1500); return p; };
  try{
    // an old app version: the soft prompt once, the blocking one below the minimum
    await adm('/api/admin', { op:'version', platform:'ios', min:'1.0.5', latest:'1.1.1' });
    let p = await open({ native:'1.1.0', wait:3500 });
    check(await p.evaluate(() => !!document.querySelector('.upd #upLater')), 'eski sürümde güncelleme önerisi çıkar, kapatılabilir');
    await p.evaluate(() => document.querySelector('#upLater').click());
    await p.reload(); await p.waitForTimeout(3500);
    check(await p.evaluate(() => !document.querySelector('.upd')), 'aynı öneri bir daha sorulmaz');
    await p.context().close();
    p = await open({ native:'1.0.4', wait:3500 });
    check(await p.evaluate(() => !!document.querySelector('.upd #upGo') && !document.querySelector('.upd #upLater')), 'en düşük sürümün altında güncelleme zorunlu');
    await p.context().close();
    p = await open({ native:'1.1.1', wait:3500 });
    check(await p.evaluate(() => !document.querySelector('.upd')), 'güncel sürümde pencere çıkmaz');
    await p.context().close();

    // a game: the score goes with the run's proof, the backup is made by itself, and Settings shows the recovery code
    p = await open({ ls:{ 'sekme-runs':'3' } });
    await p.evaluate(() => { const K = window.__sk; K.closeAtlas(); K.setHp(5, Date.now()); K.newGame('free', true); const S = K.state(); S.turn = 12; S.t0 = Date.now() - 90000; localStorage.setItem('sekme-bestS', '0'); K.over(); });
    await p.waitForTimeout(5500);
    const flags = await adm('/api/admin/flags'), sc = await (await fetch(U + '/api/scores?order=best')).json();
    check(sc.length === 1 && sc[0].best === 12 && !flags.length, 'skor, elin süresiyle birlikte gider ve kabul edilir');
    const code = await p.evaluate(() => JSON.parse(localStorage.getItem('sekme-bkcode') || '""'));
    check(/^[A-Z2-9]{8}$/.test(code) && !!(await (await fetch(U + '/api/save/' + code)).json()).data, 'oyun bitince ilerleme kendiliğinden yedeklenir');
    await p.evaluate(() => { document.getElementById('layer').hidden = true; window.__sk.settings(); }); await p.waitForTimeout(400);
    check(await p.evaluate(c => document.querySelector('#bkCode').textContent === c && !document.querySelector('#bkKeep').hidden, code), 'ayarlarda kurtarma kodu görünür');
    // counters go out when the app goes to the background; nothing that identifies the player is in them
    await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value:true, configurable:true }); document.dispatchEvent(new Event('visibilitychange')); });
    await p.waitForTimeout(800);
    let st = await adm('/api/admin/stats'), day = Object.values(st).pop() || {};
    check(Object.keys(day).some(k => /^run_free@web\|web\|tr$/.test(k)) && Object.keys(day).some(k => /^turn_10_29@/.test(k)) && !JSON.stringify(st).includes(await p.evaluate(() => JSON.parse(localStorage.getItem('sekme-pid')))), 'anonim sayaçlar gider, oyuncu kimliği içermez');
    await p.evaluate(() => setTimeout(() => { null.x; }, 0)); await p.waitForTimeout(800);
    const er = await adm('/api/admin/errors');
    check(er.some(e => /null/.test(e.m)), 'oyundaki hata sunucuya raporlanır');
    // the switch: turned off, nothing goes out
    await p.evaluate(() => { const b = [...document.querySelectorAll('.toggles .stg')].pop(); b.click(); });
    const before = JSON.stringify(await adm('/api/admin/stats'));
    await p.evaluate(() => { const K = window.__sk; document.getElementById('layer').hidden = true; K.newGame('free', true); K.state().turn = 3; K.over(); document.dispatchEvent(new Event('visibilitychange')); });
    await p.waitForTimeout(900);
    check(JSON.stringify(await adm('/api/admin/stats')) === before && await p.evaluate(() => JSON.parse(localStorage.getItem('sekme-set')).stats === false), 'anonim istatistik kapatılınca hiçbir şey gönderilmez');
    // battery saver: fewer effects and the canvas drawn every other frame
    await p.evaluate(() => { document.getElementById('layer').hidden = true; document.getElementById('layer').replaceChildren(); window.__sk.settings(); const b = [...document.querySelectorAll('.toggles .stg')].find(x => /Pil/.test(x.textContent)); b.click(); });
    check(await p.evaluate(() => window.__sk.lite() && document.documentElement.classList.contains('nomo')), 'pil tasarrufu efektleri azaltır');
    await p.context().close();

    // a cheat: a record no one could have played is not taken
    p = await open({ ls:{ 'sekme-runs':'3' } });
    await p.evaluate(() => { const K = window.__sk; K.closeAtlas(); K.setHp(5, Date.now()); K.newGame('free', true); const S = K.state(); S.turn = 300; S.t0 = Date.now() - 5000; K.over(); });
    await p.waitForTimeout(2000);
    check(!(await (await fetch(U + '/api/scores?order=best')).json()).some(r => r.best === 300) && (await adm('/api/admin/flags')).length === 1, '5 saniyede 300 tur kabul edilmez, işaretlenir');
    await p.context().close();

    // random opponents
    const a = await open({}), c = await open({});
    for (const x of [a, c]){ await x.evaluate(() => { const K = window.__sk; K.closeAtlas(); K.setHp(5, Date.now()); window.lbTab = 'duel'; }); }
    const duelTab = x => x.evaluate(() => { window.__sk.board(); return new Promise(r => setTimeout(() => { const t = [...document.querySelectorAll('.sheet button')].find(b => /Düello/.test(b.textContent)); if (t) t.click(); setTimeout(r, 500); }, 500)); });
    await duelTab(a); await duelTab(c);
    check(await a.evaluate(() => !!document.querySelector('#dQuick')), 'düelloda rastgele rakip düğmesi var');
    await a.click('#dQuick'); await a.waitForTimeout(1600); await c.click('#dQuick');
    await a.waitForTimeout(11000);
    const la = await a.evaluate(() => { const L = window.__sk.live(); return { room:L.room, role:L.role, stage:L.stage }; }), lc = await c.evaluate(() => { const L = window.__sk.live(); return { room:L.room, role:L.role, stage:L.stage }; });
    check(la.room && la.room === lc.room && la.role === 'host' && lc.role === 'guest', 'iki oyuncu aynı odada eşleşir');
    check(['play', 'count'].includes(la.stage) && ['play', 'count'].includes(lc.stage), 'eşleşen düello kendiliğinden başlar');
    await a.context().close(); await c.context().close();

    // reminders: an event with progress that ends within days, and the weekly results when the player has a score this week
    p = await open({ native:'1.1.1', notes:true, wait:3500, ls:{ 'sekme-runs':'3' } });
    await p.evaluate(() => { const K = window.__sk, A = K.audit(), ev = A.eventsNow()[0]; const [k] = A.EV_GOAL[ev.id]; A.evProg(k, 1, false);
      Object.defineProperty(document, 'hidden', { value:true, configurable:true }); document.dispatchEvent(new Event('visibilitychange')); });
    await p.waitForTimeout(800);
    const notes = await p.evaluate(() => window.__notes.map(n => n.id));
    check(notes.includes(2), 'görev hatırlatıcısı kurulur');
    const evEnd = await p.evaluate(() => window.__sk.audit().evEnds());
    check(evEnd - Date.now() < 6 * 36e5 ? !notes.includes(4) : notes.includes(4), 'bitmek üzere olan etkinlik için hatırlatıcı kurulur');
    await p.context().close();
    check(!errs.filter(e => !/null|Cannot read properties of null/.test(e)).length, 'hata yok ' + JSON.stringify(errs.slice(0, 5)));
  } finally { await b.close(); srv.kill(); setTimeout(() => { try{ fs.unlinkSync(DATA); }catch(e){} }, 300); }
})();
