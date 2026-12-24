// Raw in-game shots for the store that need a live room: a 4-player live duel (ranking bar) and its podium.
// Starts the local Hookly server on a free port, plays a scripted room in 4 browser pages, returns PNG buffers.
const path = require('path'), { spawn } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), PAGE = 'file://' + path.join(ROOT, 'www/index.html');
const wait = ms => new Promise(r => setTimeout(r, ms));
const NAMES = { tr:['Deniz', 'Ali', 'Berk', 'Ece'], en:['Sam', 'Mia', 'Leo', 'Zoe'], es:['Lucía', 'Pablo', 'Sara', 'Diego'], pt:['Ana', 'João', 'Bia', 'Rafa'], de:['Lena', 'Max', 'Finn', 'Mia'], ar:['سارة', 'علي', 'يوسف', 'ليلى'] };
module.exports = async function duelShots(b, lang, world, shot, decorate){
  const V = shot || { vw:390, vh:844, dpr:2 };
  const PORT = 8790 + Math.floor(Math.random() * 9), API = 'http://127.0.0.1:' + PORT;
  const srv = spawn(process.execPath, [path.join(ROOT, 'server/hooook-server.js')], { env:Object.assign({}, process.env, { PORT:String(PORT), DATA:path.join(require('os').tmpdir(), 'hookly-store-' + PORT + '.json'), DATABASE_URL:'' }), stdio:'ignore' });
  try {
    for (let i = 0; i < 40; i++){ try{ if ((await fetch(API + '/api/health')).ok) break; }catch(e){} await wait(150); }
    const mk = async (name, i) => { const ctx = await b.newContext({ viewport:{ width:V.vw, height:V.vh }, deviceScaleFactor:i ? 1 : V.dpr }), p = await ctx.newPage();
      await p.goto(PAGE + '#debug');
      await p.evaluate(([n, a, l, w, i]) => { localStorage.clear(); localStorage.setItem('sekme-tut', '3'); localStorage.setItem('sekme-wseen', 'true'); localStorage.setItem('sekme-runs', '3'); localStorage.setItem('sekme-lang', JSON.stringify(l)); localStorage.setItem('sekme-world', JSON.stringify(w));
        localStorage.setItem('sekme-pname', JSON.stringify(n)); localStorage.setItem('sekme-apiurl', JSON.stringify(a)); localStorage.setItem('sekme-coins', '12400'); localStorage.setItem('sekme-gems', '85');
        if (i === 1) localStorage.setItem('sekme-avatar', JSON.stringify('maps/sea.webp'));
        const d = new Date(); localStorage.setItem('sekme-login', JSON.stringify({ last:Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), n:0 })); }, [name, API, lang, world, i]);
      await p.reload(); await p.waitForTimeout(800); await p.addStyleTag({ content:'#toast,#midHint{display:none!important}' }); return p; };
    const N = NAMES[lang] || NAMES.en, P = []; for (let i = 0; i < 4; i++) P.push(await mk(N[i], i));
    const [H] = P, st = p => p.evaluate(() => { const L = window.__sk.live(); return { stage:L.stage, room:L.room, n:L.opps.length }; });
    const until = async (p, f, ms = 12000) => { const t0 = Date.now(); while (Date.now() - t0 < ms){ const s = await st(p); if (f(s)) return s; await wait(200); } return st(p); };
    await H.evaluate(() => { const L = document.getElementById('layer'); L.replaceChildren(); L.hidden = true; window.__sk.board(); document.querySelector('[data-tab=duel]').click(); }); await H.waitForTimeout(300);
    await H.evaluate(() => { document.querySelector('.dmb[data-m="rounds"]').click(); const v = document.getElementById('dVal'); v.value = '30'; v.dispatchEvent(new Event('change')); const m = document.getElementById('dMax'); m.value = '4'; m.dispatchEvent(new Event('change')); });
    await H.click('#duelNew'); await H.waitForTimeout(1200);
    const room = (await st(H)).room; for (const p of P.slice(1)) await p.evaluate(r => window.__sk.liveJoin(r), room);
    await until(H, s => s.n === 3); await H.waitForTimeout(400); await H.click('#lvStart');
    for (const p of P) await until(p, s => s.stage === 'play');
    const sc = [47, 41, 36, 29]; for (let i = 0; i < 4; i++) await P[i].evaluate(n => { const S = window.__sk.state(); S.broken = n; S.turn = 17; }, sc[i]);
    await H.waitForTimeout(3200); if (decorate) await decorate(H); await H.evaluate(() => window.__sk.tick(.01)); await H.waitForTimeout(200);
    const play = await H.screenshot(); await H.mouse.up(); await H.evaluate(() => { const S = window.__sk.state(); S.phase = 'aim'; S.flying = []; });
    await P[2].evaluate(() => { const S = window.__sk.state(); S.turn = 30; window.__sk.nextTurn(); });
    await until(H, s => s.stage === 'over', 15000); await H.waitForTimeout(2600);
    // a +0 coin line looks odd in an ad: hide reward lines that give nothing
    await H.evaluate(() => document.querySelectorAll('#layer *').forEach(e => { if (e.children.length <= 2 && /^\s*\+0\b/.test(e.textContent)) e.style.visibility = 'hidden'; }));
    const podium = await H.screenshot();
    for (const p of P) await p.context().close();
    return { play, podium };
  } finally { srv.kill(); }
};
