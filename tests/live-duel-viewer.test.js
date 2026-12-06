// Live duel inside the Claude viewer: no game server, the rows travel through the viewer's shared database.
// The database is faked here: each page writes through a binding and Node relays the "duels" collection to every page.
const path = require('path'), fsx = require('fs');
const PAGE = 'file://' + path.resolve(__dirname, '../www/index.html');
const OUT = path.join(__dirname, 'out'); fsx.mkdirSync(OUT, { recursive:true });
const { chromium } = require('playwright');
const wait = ms => new Promise(r => setTimeout(r, ms));
const FAKE = uid => `(() => {
  const subs = [];
  window.__snap = rows => subs.forEach(s => { const docs = rows.filter(r => r.data[s.f] === s.v).map(r => ({ id:r.id, data:() => r.data })); s.cb({ docs }); });
  const q = name => { const o = { where:(f, op, v) => (o.f = f, o.v = v, o), orderBy:() => o, limit:() => o, get:async () => ({ docs:[], empty:true, size:0 }),
    onSnapshot:(cb) => { if (name !== 'duels') return () => {}; const s = { f:o.f, v:o.v, cb }; subs.push(s); window.__pull(); return () => subs.splice(subs.indexOf(s), 1); } }; return o; };
  const db = { collection:q, doc:p => ({ set:async row => { if (p.startsWith('duels/')) await window.__put(p.slice(6), JSON.stringify(row)); }, get:async () => ({ exists:false, data:() => null }), update:async () => {}, delete:async () => {} }) };
  window.claude = { use:async k => k === 'db' ? db : k === 'user' ? { id:async () => '${uid}' } : null };
})();`;
(async () => {
  const b = await chromium.launch({ args:['--allow-file-access-from-files'] }), errs = [], fail = m => { errs.push(m); console.log('FAIL', m); };
  const store = new Map(), pages = [];
  const relay = async () => { const rows = [...store].map(([id, data]) => ({ id, data })); for (const p of pages) await p.evaluate(r => window.__snap && window.__snap(r), rows).catch(() => {}); };
  const player = async (name, uid) => {
    const ctx = await b.newContext({ viewport:{ width:390, height:800 }, deviceScaleFactor:1 }), p = await ctx.newPage();
    p.on('pageerror', e => fail(name + ': ' + e.message));
    await ctx.exposeBinding('__put', async (src, id, json) => { store.set(id, JSON.parse(json)); setTimeout(relay, 30); });
    await ctx.exposeBinding('__pull', async () => { setTimeout(relay, 30); });
    await ctx.addInitScript(FAKE(uid));
    await p.goto(PAGE + '#debug');
    await p.evaluate(n => { localStorage.clear(); localStorage.setItem('sekme-tut', '3'); localStorage.setItem('sekme-wseen', 'true'); localStorage.setItem('sekme-lang', '"tr"'); localStorage.setItem('sekme-pname', JSON.stringify(n)); }, name);
    await p.reload(); await p.waitForTimeout(900); pages.push(p); return p;
  };
  const st = p => p.evaluate(() => { const L = window.__sk.live(), S = window.__sk.state(); return { net:window.__sk.duelNet(), stage:L.stage, room:L.room, res:L.res, opp:L.opps[0] && L.opps[0].name, n:L.opps.length, dm:S.dm, seed:S.seed, go:L.go }; });
  const until = async (p, f, ms = 9000) => { const t0 = Date.now(); while (Date.now() - t0 < ms){ const s = await st(p); if (f(s)) return s; await new Promise(r => setTimeout(r, 200)); } return st(p); };
  const H = await player('Deniz', 'u-host'), G = await player('Ali', 'u-guest');
  let h = await st(H); console.log('transport', h.net); if (h.net !== 'claude') fail('not using the viewer database');
  await H.evaluate(() => window.__sk.liveHost({ w:'sea', dm:'rounds', n:3, secs:0 })); await H.waitForTimeout(600);
  h = await st(H); if (h.stage !== 'lobby') fail('host lobby');
  if (!(await H.evaluate(() => document.getElementById('lvStart').disabled))) fail('start enabled while alone');
  await G.evaluate(r => window.__sk.liveJoin(r), h.room);
  h = await until(H, s => s.opp === 'Ali'); const g0 = await until(G, s => s.opp === 'Deniz'); console.log('lobby', h.opp, g0.opp); if (h.opp !== 'Ali' || g0.opp !== 'Deniz') fail('players do not see each other');
  await H.waitForTimeout(300); await H.click('#lvStart');
  h = await until(H, s => s.stage === 'play'); let g = await until(G, s => s.stage === 'play');
  console.log('play', h.stage, g.stage, h.seed === g.seed, Math.abs(h.go - g.go)); if (h.stage !== 'play' || g.stage !== 'play' || h.seed !== g.seed || Math.abs(h.go - g.go) > 1500) fail('not started together');
  await G.evaluate(() => { window.__sk.state().broken = 6; }); await H.evaluate(() => { window.__sk.state().broken = 2; });
  await H.waitForTimeout(2500);
  { const r = await H.evaluate(() => document.querySelector('#vsBar .op em').textContent); console.log('host sees', r); if (r !== '6') fail('live score ' + r); }
  await G.evaluate(() => { const S = window.__sk.state(); S.turn = 3; window.__sk.nextTurn(); });
  g = await until(G, s => s.stage === 'over', 12000); h = await until(H, s => s.stage === 'over', 12000);
  console.log('result', h.res, g.res); if (h.res !== 'lose' || g.res !== 'win') fail('result ' + h.res + ' ' + g.res);
  await G.screenshot({ path:path.join(OUT, 'ldv_win.png') });
  // rematch in the viewer: the winner asks, the loser sees it and joins the new room
  await wait(1500); await G.evaluate(() => document.getElementById('lvRm').click()); await G.waitForTimeout(800);
  const gr = await st(G); if (gr.stage !== 'lobby' || gr.room === h.room) fail('viewer rematch room ' + JSON.stringify(gr));
  { let ok = false; for (let i = 0; i < 30 && !ok; i++){ ok = await H.evaluate(() => { const b = document.getElementById('lvRm'); return !!b && b.classList.contains('call'); }); if (!ok) await wait(200); } console.log('viewer rematch call', ok); if (!ok) fail('no rematch call in viewer'); }
  await H.evaluate(() => document.getElementById('lvRm').click());
  { const s2 = await until(G, s => s.opp === 'Deniz' && s.stage === 'lobby'); console.log('viewer rematch lobby', s2.opp); if (s2.opp !== 'Deniz') fail('viewer rematch join'); }
  console.log('errors', errs); await b.close(); process.exit(errs.length ? 1 : 0);
})().catch(e => { console.log('FAIL', e); process.exit(1); });
