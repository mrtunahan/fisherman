// Live duel with more than two players: a 4-seat room fills up, the next player is turned away, everybody starts together,
// sees a live ranking, one player leaves, the first to finish the last round ends the game for all, and places are shown.
const path = require('path'), fsx = require('fs'), { spawn } = require('child_process');
const PAGE = 'file://' + path.resolve(__dirname, '../www/index.html');
const OUT = path.join(__dirname, 'out'); fsx.mkdirSync(OUT, { recursive:true });
const { chromium } = require('playwright');
const PORT = 8780 + Math.floor(Math.random() * 9), API = 'http://127.0.0.1:' + PORT;
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const srv = spawn(process.execPath, [path.resolve(__dirname, '../server/hooook-server.js')], { env:Object.assign({}, process.env, { PORT:String(PORT), DATA:path.join(OUT, 'live-group-data.json'), DATABASE_URL:'' }), stdio:'ignore' });
  for (let i = 0; i < 40; i++){ try{ if ((await fetch(API + '/api/health')).ok) break; }catch(e){} await wait(150); }
  const b = await chromium.launch({ args:['--allow-file-access-from-files'] }), errs = [], fail = m => { errs.push(m); console.log('FAIL', m); };
  const player = async (name, w = 390, h = 800) => {
    const ctx = await b.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1 }), p = await ctx.newPage();
    p.on('pageerror', e => fail(name + ': ' + e.message));
    await p.goto(PAGE + '#debug');
    await p.evaluate(([n, a]) => { localStorage.clear(); localStorage.setItem('sekme-tut', '3'); localStorage.setItem('sekme-wseen', 'true'); localStorage.setItem('sekme-lang', '"tr"'); localStorage.setItem('sekme-pname', JSON.stringify(n)); localStorage.setItem('sekme-apiurl', JSON.stringify(a)); }, [name, API]);
    await p.reload(); await p.waitForTimeout(700); return p;
  };
  const st = p => p.evaluate(() => { const L = window.__sk.live(), S = window.__sk.state(); return { stage:L.stage, room:L.room, res:L.res, place:L.place, n:L.opps.length, seed:S.seed, dm:S.dm }; });
  const until = async (p, f, ms = 10000) => { const t0 = Date.now(); while (Date.now() - t0 < ms){ const s = await st(p); if (f(s)) return s; await wait(200); } return st(p); };

  const H = await player('Deniz'), A = await player('Ali'), B = await player('Berk'), C = await player('Can'), X = await player('Ece');
  // Ali picked a creature as profile picture; the others keep their captain
  await A.evaluate(() => { const sp = window.__sk.i18n && document.querySelector('img'); localStorage.setItem('sekme-avatar', JSON.stringify('maps/sea.webp')); });
  // the host picks 4 players in the duel tab
  await H.evaluate(() => { window.__sk.board(); document.querySelector('[data-tab=duel]').click(); }); await H.waitForTimeout(300);
  await H.evaluate(() => { document.querySelector('.dmb[data-m="rounds"]').click(); const v = document.getElementById('dVal'); v.value = '3'; v.dispatchEvent(new Event('change')); const m = document.getElementById('dMax'); m.value = '4'; m.dispatchEvent(new Event('change')); });
  await H.screenshot({ path:path.join(OUT, 'lg_tab.png') });
  await H.click('#duelNew'); await H.waitForTimeout(1200);
  let h = await st(H); if (h.stage !== 'lobby') fail('no room');
  if ((await H.evaluate(() => window.__sk.live().cfg.max)) !== 4) fail('room size not 4');
  for (const p of [A, B, C]) await p.evaluate(r => window.__sk.liveJoin(r), h.room);
  h = await until(H, s => s.n === 3); console.log('host sees', h.n); if (h.n !== 3) fail('host sees ' + h.n + ' guests');
  for (const p of [A, B, C]){ const s = await until(p, s => s.n === 3); if (s.n !== 3 || s.stage !== 'lobby') fail('guest sees ' + JSON.stringify(s)); }
  // a fifth player does not fit
  await X.evaluate(r => window.__sk.liveJoin(r), h.room); await X.waitForTimeout(1500); if ((await st(X)).stage) fail('fifth player got into a 4-seat room');
  await H.waitForTimeout(500); await H.screenshot({ path:path.join(OUT, 'lg_lobby.png') });
  if (await H.evaluate(() => document.getElementById('lvStart').disabled)) fail('start disabled with guests');
  await H.click('#lvStart');
  const all = [H, A, B, C], ss = [];
  for (const p of all) ss.push(await until(p, s => s.stage === 'play'));
  console.log('play', ss.map(s => s.stage).join(','), new Set(ss.map(s => s.seed)).size);
  if (ss.some(s => s.stage !== 'play') || new Set(ss.map(s => s.seed)).size !== 1) fail('not everybody started on the same board');
  // a late player cannot join a started room
  await X.evaluate(r => window.__sk.liveJoin(r), h.room); await X.waitForTimeout(1500); if ((await st(X)).stage) fail('late player got in');
  // live ranking: scores 10 / 12 / 8 / 3
  const sc = [10, 12, 8, 3]; for (let i = 0; i < 4; i++) await all[i].evaluate(n => { const S = window.__sk.state(); S.broken = n; S.turn = 2; }, sc[i]);
  await H.waitForTimeout(3000);
  { const r = await H.evaluate(() => [document.querySelectorAll('#vsBar .vsq').length, document.querySelector('#vsBar .me small').textContent, document.querySelector('#vsBar .vsq.lead em') && document.querySelector('#vsBar .vsq.lead em').textContent, document.getElementById('bestN').textContent]);
    console.log('host bar', r); if (r[0] !== 3 || r[1] !== '#2/4' || r[2] !== '12' || r[3] !== '12') fail('ranking bar ' + r); }
  await H.screenshot({ path:path.join(OUT, 'lg_play.png') });
  // Can leaves; the game goes on for the rest
  await C.evaluate(() => window.__sk.newGame('free'));
  await H.waitForTimeout(2500); if ((await st(H)).stage !== 'play') fail('one player leaving ended the game');
  // Berk finishes round 3 first: everybody's game ends; most catches wins
  await B.evaluate(() => { const S = window.__sk.state(); S.turn = 3; window.__sk.nextTurn(); });
  const res = {}; for (const [n, p] of [['H', H], ['A', A], ['B', B]]) res[n] = await until(p, s => s.stage === 'over', 14000);
  console.log('results', Object.entries(res).map(([n, s]) => n + ':' + s.res + '#' + s.place).join(' '));
  if (res.A.res !== 'win' || res.A.place !== 1 || res.H.res !== 'podium' || res.H.place !== 2 || res.B.place !== 3) fail('places ' + JSON.stringify(res));
  await wait(2800);
  await A.screenshot({ path:path.join(OUT, 'lg_win.png') }); await H.screenshot({ path:path.join(OUT, 'lg_podium.png') });
  { const r = await H.evaluate(() => [[...document.querySelectorAll('.vspod .pc')].map(c => c.querySelector('.blk strong').textContent + c.querySelector('.nm').textContent), [...document.querySelectorAll('.vsrank.rest li')].map(li => li.querySelector('.pl').textContent + li.querySelector('span b').textContent), document.querySelectorAll('.vspod img').length, [...document.querySelectorAll('.vspod img')].some(i => /^data:image\/jpeg/.test(i.src))]);
    console.log('podium', JSON.stringify(r)); if (r[0].join() !== '2Sen,1Ali,3Berk' || r[1].join() !== '–Can' || r[2] !== 3 || !r[3]) fail('podium ' + JSON.stringify(r)); }
  // the record counts the podium on its own
  { const r = await H.evaluate(() => JSON.parse(localStorage.getItem('sekme-duelrec'))); console.log('host record', JSON.stringify(r)); if (r.p !== 1 || r.l) fail('podium record ' + JSON.stringify(r)); }
  // rematch: Ali asks, the others see the call on their result screen and join the new room with one tap
  const oldRoom = h.room;
  await A.evaluate(() => document.getElementById('lvRm').click()); await A.waitForTimeout(1200);
  const ar = await st(A); console.log('rematch room', ar.stage, ar.room !== oldRoom); if (ar.stage !== 'lobby' || ar.room === oldRoom) fail('rematch did not open a room ' + JSON.stringify(ar));
  for (const p of [H, B]){ let ok = false; for (let i = 0; i < 30 && !ok; i++){ ok = await p.evaluate(() => { const b = document.getElementById('lvRm'); return !!b && b.classList.contains('call'); }); if (!ok) await wait(200); } if (!ok) fail('no rematch call'); }
  await H.screenshot({ path:path.join(OUT, 'lg_rematch.png') });
  await H.evaluate(() => document.getElementById('lvRm').click()); await B.evaluate(() => document.getElementById('lvRm').click());
  { const s2 = await until(A, s => s.n === 2); console.log('rematch lobby', s2.n); if (s2.n !== 2) fail('rematch lobby has ' + s2.n);
    const hs = await until(H, s => s.room === ar.room && s.stage === 'lobby'); if (hs.room !== ar.room) fail('host did not join the rematch');
    const seeds = await Promise.all([A, H].map(p => p.evaluate(() => window.__sk.live().cfg.seed))); if (seeds[0] !== seeds[1]) fail('rematch rules differ'); }
  // wide screen: the lobby and ranking fit
  if (await H.evaluate(() => document.documentElement.scrollWidth > innerWidth)) fail('hscroll');
  console.log('errors', errs); await b.close(); srv.kill(); process.exit(errs.length ? 1 : 0);
})().catch(e => { console.log('FAIL', e); process.exit(1); });
