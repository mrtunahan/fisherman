// Events: three at a time for 3 days, each one really changes the game in free play, its goal pays 15 diamonds once, and a clock counts down.
const path = require('path'), fsx = require('fs'); const PAGE = 'file://' + path.resolve(__dirname, '../www/index.html'); fsx.mkdirSync(path.join(__dirname, 'out'), { recursive:true }); process.chdir(path.join(__dirname, 'out'));
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = []; const p = await b.newPage({ viewport:{ width:390, height:844 } }); p.on('pageerror', e => errs.push(e.message));
  await p.goto(PAGE + '#debug');
  await p.evaluate(() => { localStorage.clear(); ['sekme-tut:3', 'sekme-wseen:true', 'sekme-runs:3', 'sekme-lang:"tr"'].forEach(x => { const i = x.indexOf(':'); localStorage.setItem(x.slice(0, i), x.slice(i + 1)); }); });
  await p.reload(); await p.waitForTimeout(800);
  const r = await p.evaluate(() => { const K = window.__sk, A = K.audit(), o = {}, S = K.state(), all = A.EVENTS.map(e => e.id);
    // the period: 3 days, ending at midnight Turkey time
    const left = A.evEnds() - Date.now(); o.period = left > 0 && left <= 3 * 864e5; o.midnight = new Date(A.evEnds() + 3 * 36e5).getUTCHours() === 0;
    o.now = A.eventsNow().map(e => e.id); o.three = o.now.length === 3 && new Set(o.now).size === 3;
    // each rule works in free play and only there
    S.mode = 'free'; S.ev = []; const sp0 = A.speedNow(); S.ev = ['swift']; o.swift = Math.round(A.speedNow() / sp0 * 100) / 100;
    o.on = all.every(id => { S.ev = [id]; return A.evOn(id); }); S.ev = []; o.offWhenNotOn = !all.some(A.evOn);
    S.mode = 'time'; S.ev = all; o.notInTime = !all.some(A.evOn); S.mode = 'free';
    // the goal: the event's own counter reaches it, 15 diamonds once
    const E = A.eventsNow()[0], [k, n] = A.EV_GOAL[E.id], g0 = A.gems(); A.evProg(k, n, k === 'turn'); o.reward = A.gems() - g0; o.done = A.EVG().done.includes(E.id);
    A.evProg(k, n, k === 'turn'); o.once = A.gems() - g0;
    const other = A.EVENTS.find(e => !o.now.includes(e.id)), [k2] = A.EV_GOAL[other.id]; o.otherKind = k2;
    return o; });
  // every event's rule is used by the game code itself
  const src = fsx.readFileSync(path.resolve(__dirname, '../src/hooook.html'), 'utf8'); const used = {};
  for (const id of ['gold', 'swift', 'crystal', 'lucky', 'xp', 'helper', 'boss']) used[id] = (src.match(new RegExp(`evOn\\('${id}'\\)`, 'g')) || []).length;
  used.rich = /e\.id === 'rich'\) \? 3/.test(src) ? 1 : 0;
  // the clock on the events tab counts down
  await p.click('#profBtn'); await p.waitForTimeout(400); await p.click('.pftabs [data-tab="events"]'); await p.waitForSelector('.evclock b');
  const c1 = await p.textContent('.evclock b'); await p.waitForTimeout(2100); const c2 = await p.textContent('.evclock b');
  const note = await p.evaluate(() => document.querySelector('.profile').textContent.includes('Herkes için aynı'));
  const cards = await p.$$eval('#layer .evcard', x => x.length);
  const fails = []; const check = (ok, msg) => { if (!ok) fails.push(msg); };
  check(r.period && r.midnight, 'Etkinlik dönemi 3 gün, Türkiye gece yarısı biter');
  check(r.three, '3 farklı etkinlik');
  check(r.swift === 1.3, 'Hız etkinliği topları %30 hızlandırır: ' + r.swift);
  check(r.on && r.offWhenNotOn && r.notInTime, 'Etkinlik kuralları yalnız serbest oyunda ve yalnız açıkken');
  check(r.reward === 15 && r.done && r.once === 15, 'Görev bitince 15 elmas, bir kez: ' + r.reward + '/' + r.once);
  check(Object.values(used).every(n => n > 0), 'Her etkinliğin kuralı oyunda kullanılıyor: ' + JSON.stringify(used));
  check(c1 !== c2 && /\d\d:\d\d:\d\d/.test(c2), 'Sayaç geri sayıyor: ' + c1 + ' → ' + c2);
  check(!note, 'Eski "herkes için aynı" yazısı yok');
  check(cards === 3, 'Profilde 3 etkinlik kartı');
  check(!errs.length, 'Sayfa hatası yok: ' + errs.join(' | '));
  console.log(fails.length ? fails.map(f => '✗ ' + f).join('\n') : '✓ events: ' + JSON.stringify(r.now));
  await b.close(); process.exit(fails.length ? 1 : 0); })();
