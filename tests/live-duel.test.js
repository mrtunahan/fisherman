// Live duel end to end: two players (two browser profiles) meet in a room on a local duel server,
// start together, see each other live, and both games end together with win / lose / draw shows.
const path = require('path'), fsx = require('fs'), { spawn } = require('child_process');
const PAGE = 'file://' + path.resolve(__dirname, '../www/index.html');
const OUT = path.join(__dirname, 'out'); fsx.mkdirSync(OUT, { recursive:true });
const { chromium } = require('playwright');
const PORT = 8790 + Math.floor(Math.random() * 9), API = 'http://127.0.0.1:' + PORT;
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const srv = spawn(process.execPath, [path.resolve(__dirname, '../server/hooook-server.js')], { env:Object.assign({}, process.env, { PORT:String(PORT), DATA:path.join(OUT, 'live-duel-data.json'), DATABASE_URL:'' }), stdio:'ignore' });
  for (let i = 0; i < 40; i++){ try{ if ((await fetch(API + '/api/health')).ok) break; }catch(e){} await wait(150); }
  const b = await chromium.launch({ args:['--allow-file-access-from-files'] }), errs = [], fail = m => { errs.push(m); console.log('FAIL', m); };
  const player = async (name, lang, api = API) => {
    const ctx = await b.newContext({ viewport:{ width:390, height:800 }, deviceScaleFactor:1 }), p = await ctx.newPage();
    p.on('pageerror', e => fail(name + ': ' + e.message));
    await p.goto(PAGE + '#debug');
    await p.evaluate(([n, l, a]) => { localStorage.clear(); localStorage.setItem('sekme-tut', '3'); localStorage.setItem('sekme-wseen', 'true'); localStorage.setItem('sekme-lang', JSON.stringify(l)); localStorage.setItem('sekme-pname', JSON.stringify(n)); if (a) localStorage.setItem('sekme-apiurl', JSON.stringify(a)); }, [name, lang, api]);
    await p.reload(); await p.waitForTimeout(700); return p;
  };
  const st = p => p.evaluate(() => { const L = window.__sk.live(), S = window.__sk.state(); return { stage:L.stage, room:L.room, res:L.res, opp:L.opps[0] && L.opps[0].name, n:L.opps.length, mode:S.mode, dm:S.dm, seed:S.seed, world:S.world, phase:S.phase, bar:!document.getElementById('vsBar').hidden }; });
  const until = async (p, f, ms = 9000) => { const t0 = Date.now(); while (Date.now() - t0 < ms){ const s = await st(p); if (f(s)) return s; await wait(200); } return st(p); };

  // 1. no server: the duel tab is off and says so
  { const p = await player('Off', 'tr', ''); await p.evaluate(() => { window.__sk.board(); document.querySelector('[data-tab=duel]').click(); }); await p.waitForTimeout(300);
    const r = await p.evaluate(() => [!!document.querySelector('.doff'), !!document.querySelector('#duelNew')]); console.log('offline tab', r); if (!r[0] || r[1]) fail('offline tab ' + r);
    await p.screenshot({ path:path.join(OUT, 'ld_off.png') }); await p.context().close(); }

  // 2. the host makes a 3-round room; start stays off while alone
  const H = await player('Deniz', 'tr'), G = await player('Ali', 'tr');
  await H.evaluate(() => { window.__sk.board(); document.querySelector('[data-tab=duel]').click(); }); await H.waitForTimeout(300);
  await H.evaluate(() => { document.querySelector('.dmb[data-m="rounds"]').click(); const v = document.getElementById('dVal'); v.value = '3'; v.dispatchEvent(new Event('change')); });
  await H.screenshot({ path:path.join(OUT, 'ld_tab.png') });
  await H.click('#duelNew'); await H.waitForTimeout(1500);
  let h = await st(H); console.log('host lobby', h.stage, h.room); if (h.stage !== 'lobby' || !/^[A-Z2-9]{6}$/.test(h.room)) fail('no room ' + JSON.stringify(h));
  if (!(await H.evaluate(() => document.getElementById('lvStart').disabled))) fail('start enabled while alone');
  { const r = await fetch(API + '/api/duel', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ id:'a'.repeat(24), room:h.room, role:'host', row:{ st:'go' } }) }); if (r.status !== 409) fail('second host not refused ' + r.status); }
  await H.screenshot({ path:path.join(OUT, 'ld_lobby_host.png') });
  // "Invite" puts the room link on the clipboard (desktop browsers too) and the link is shown in the lobby
  await H.click('#lvShare'); await H.waitForTimeout(400);
  { const r = await H.evaluate(() => [document.getElementById('toast').textContent, document.getElementById('lvLink').value]); console.log('invite', r);
    if (!/kopyaland/i.test(r[0]) || !r[1].endsWith('?r=' + h.room)) fail('invite copy ' + r); }
  await H.setViewportSize({ width:1380, height:760 }); await H.waitForTimeout(300); await H.screenshot({ path:path.join(OUT, 'ld_lobby_wide.png') }); await H.setViewportSize({ width:390, height:800 });

  // 3. a wrong code is refused; the invite link joins
  await G.evaluate(() => window.__sk.liveJoin('ZZZZZZ')); await G.waitForTimeout(1500);
  { const s = await st(G); if (s.stage) fail('joined a missing room ' + JSON.stringify(s)); }
  await G.goto(PAGE + '?r=' + h.room + '#debug'); await G.waitForTimeout(2200);
  let g = await st(G); console.log('guest lobby', g.stage, g.opp); if (g.stage !== 'lobby' || g.opp !== 'Deniz') fail('guest not in lobby ' + JSON.stringify(g));
  await G.screenshot({ path:path.join(OUT, 'ld_lobby_guest.png') });
  h = await until(H, s => s.opp === 'Ali'); if (h.opp !== 'Ali') fail('host does not see guest');
  await H.waitForTimeout(300); if (await H.evaluate(() => document.getElementById('lvStart').disabled)) fail('start still disabled with a guest');
  // a third player cannot get in
  { const p3 = await player('Can', 'en'); await p3.evaluate(r => window.__sk.liveJoin(r), h.room); await p3.waitForTimeout(1500); const s = await st(p3); if (s.stage) fail('third player got in'); await p3.context().close(); }

  // 4. start: both count down and open the same board at the same moment
  await H.click('#lvStart'); await H.waitForTimeout(1200);
  await Promise.all([H.screenshot({ path:path.join(OUT, 'ld_count_h.png') }), G.screenshot({ path:path.join(OUT, 'ld_count_g.png') })]);
  h = await until(H, s => s.stage === 'play'); g = await until(G, s => s.stage === 'play');
  console.log('play', h.stage, g.stage, h.seed === g.seed, h.dm, g.dm, h.world === g.world);
  if (h.stage !== 'play' || g.stage !== 'play' || h.seed !== g.seed || h.dm !== 'rounds' || g.dm !== 'rounds') fail('not started together');
  const t0 = await Promise.all([H, G].map(p => p.evaluate(() => window.__sk.live().go))); if (Math.abs(t0[0] - t0[1]) > 1500) fail('start times differ ' + t0);
  // live scores: the guest catches more; the host sees it on the bar
  await G.evaluate(() => { const S = window.__sk.state(); S.broken = 7; S.turn = 2; }); await H.evaluate(() => { const S = window.__sk.state(); S.broken = 4; S.turn = 2; });
  await H.waitForTimeout(3000);
  { const r = await H.evaluate(() => [document.querySelector('#vsBar .op em').textContent, document.querySelector('#vsBar .me em').textContent, document.querySelector('#vsBar .op').classList.contains('lead'), document.getElementById('bestN').textContent]);
    console.log('host bar', r); if (r[0] !== '7' || r[1] !== '4' || !r[2]) fail('live bar ' + r); }
  await H.screenshot({ path:path.join(OUT, 'ld_play_h.png') });

  // 5. the host finishes round 3 first: the guest's game ends too; more catches wins
  await G.evaluate(() => { window.__sk.state().broken = 9; }); await H.evaluate(() => { window.__sk.state().broken = 12; });
  await G.waitForTimeout(1500);
  await H.evaluate(() => { const S = window.__sk.state(); S.turn = 3; window.__sk.nextTurn(); });
  h = await until(H, s => s.stage === 'over', 12000); g = await until(G, s => s.stage === 'over', 12000);
  console.log('result', h.res, g.res); if (h.res !== 'win' || g.res !== 'lose') fail('rounds result ' + h.res + ' ' + g.res);
  await H.waitForTimeout(1200); await G.waitForTimeout(1200);
  await H.screenshot({ path:path.join(OUT, 'ld_win.png') }); await G.screenshot({ path:path.join(OUT, 'ld_lose.png') });
  { const r = await H.evaluate(() => JSON.parse(localStorage.getItem('sekme-duelrec'))); if (r.w !== 1) fail('record ' + JSON.stringify(r)); }

  // 6. timed duel: the clock ends both games together; equal catches is a draw
  await H.click('#lvAgain'); await H.waitForTimeout(500);
  await H.evaluate(() => { document.querySelector('.dmb[data-m="time"]').click(); const v = document.getElementById('dVal'); v.value = '0.5'; v.dispatchEvent(new Event('change')); });
  if (!(await H.evaluate(() => /0:30/.test(document.getElementById('dmD').textContent)))) fail('time not set by host');
  await H.click('#duelNew'); await H.waitForTimeout(1200); h = await st(H);
  await G.evaluate(() => { document.querySelector('#lvHome')?.click(); }); await G.waitForTimeout(300);
  await G.evaluate(() => { window.__sk.board(); document.querySelector('[data-tab=duel]').click(); }); await G.waitForTimeout(300);
  await G.fill('#dCode', h.room.toLowerCase()); await G.click('#dJoin');
  await until(H, s => s.opp === 'Ali'); await H.waitForTimeout(300); await H.click('#lvStart');
  h = await until(H, s => s.stage === 'play'); g = await until(G, s => s.stage === 'play'); if (g.dm !== 'time') fail('guest not timed');
  { const r = await H.evaluate(() => Math.round(window.__sk.state().timeLeft)); if (r < 25 || r > 30) fail('time left ' + r); }
  await Promise.all([H, G].map(p => p.evaluate(() => { window.__sk.state().broken = 5; window.__sk.live().go -= 29000; })));
  h = await until(H, s => s.stage === 'over', 12000); g = await until(G, s => s.stage === 'over', 12000);
  console.log('timed', h.res, g.res); if (h.res !== 'draw' || g.res !== 'draw') fail('timed result ' + h.res + ' ' + g.res);
  await H.waitForTimeout(1200); await H.screenshot({ path:path.join(OUT, 'ld_draw.png') });

  // 7. classic: leaving mid-game hands the win to the one who stays
  await H.click('#lvAgain'); await H.waitForTimeout(400); await H.evaluate(() => document.querySelector('.dmb[data-m="far"]').click());
  await H.click('#duelNew'); await H.waitForTimeout(1200); h = await st(H);
  await G.evaluate(() => { document.querySelector('#lvHome')?.click(); }); await G.waitForTimeout(300);
  await G.evaluate(r => window.__sk.liveJoin(r), h.room);
  await until(H, s => s.opp === 'Ali'); await H.waitForTimeout(300); await H.click('#lvStart');
  await until(H, s => s.stage === 'play'); await until(G, s => s.stage === 'play');
  await G.evaluate(() => window.__sk.newGame('free'));
  h = await until(H, s => s.stage === 'over', 12000); console.log('forfeit', h.res); if (h.res !== 'win') fail('forfeit ' + h.res);
  { const t = await H.evaluate(() => document.querySelector('.vshero p').textContent); if (!t) fail('no forfeit text'); }

  // 8. the result shows in every language without a horizontal scroll
  for (const l of ['en', 'ar', 'de']){
    await H.evaluate(l => { window.__sk.lang(l); document.getElementById('layer').replaceChildren(); document.getElementById('layer').hidden = true; window.__sk.lvShow(l === 'ar' ? 'lose' : 'win', false); }, l); await H.waitForTimeout(600);
    if (await H.evaluate(() => document.documentElement.scrollWidth > innerWidth)) fail('hscroll ' + l);
  }
  await H.screenshot({ path:path.join(OUT, 'ld_win_de.png') });
  console.log('errors', errs); await b.close(); srv.kill(); process.exit(errs.length ? 1 : 0);
})().catch(e => { console.log('FAIL', e); process.exit(1); });
