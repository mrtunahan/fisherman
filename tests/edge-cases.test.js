const path = require('path'), fsx = require('fs'); const PAGE = 'file://' + path.resolve(__dirname, '../www/index.html'); fsx.mkdirSync(path.join(__dirname, 'out'), { recursive:true }); process.chdir(path.join(__dirname, 'out'));
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args:['--allow-file-access-from-files'] }); const errs = []; const p = await b.newPage({ viewport:{ width:390, height:780 } }); p.on('pageerror', e => errs.push(e.message));
  await p.goto(PAGE + '#debug');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('sekme-tut', '3'); localStorage.setItem('sekme-wseen', 'true'); }); await p.reload(); await p.waitForTimeout(600);
  const r = await p.evaluate(async () => { const K = window.__sk, out = {};
    // 1. duel determinism and code round trip
    const rows = () => K.state().blocks.map(x => x.c + ':' + x.hp + ':' + x.type).join(',');
    K.setWorld('dino'); K.newGame('duel', true, { seed:987654, target:30 }); const a = rows(); K.newGame('duel', true, { seed:987654, target:30 }); const b2 = rows(); out.duelSame = a === b2;
    const code = K.duelCode(987654, 30, 'dino'); out.code = code; out.parsed = K.parseDuel(' ' + code.toLowerCase().replace('t', '-t') + ' '); out.bad = K.parseDuel('hello');
    // 2. late game: round 150, 200 balls, every card at max level
    K.setWorld('candy'); K.newGame('free', true); let S = K.state(); S.turn = 150; S.balls = 200; ['power', 'power', 'power', 'split', 'split', 'split', 'ricochet', 'ricochet', 'ricochet', 'bolt', 'bolt', 'bolt', 'blast', 'blast', 'blast', 'fire', 'fire', 'fire', 'pierce', 'pierce', 'pierce', 'speed', 'speed', 'magnet', 'magnet', 'double'].forEach(k => K.take(k));
    S.blocks = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) S.blocks.push({ c, r, hp:5000 + r * 900, max:5000 + r * 900, type:(r + c) % 9 ? 'n' : 'bomb', burn:0, flash:0, yo:0, dead:false, dir:1, ph:c, v:c % 2 });
    const t0 = performance.now(); K.shoot(75); let n = 0, maxFly = 0; while (K.state().phase === 'fire' && n++ < 40000){ K.tick(.033); maxFly = Math.max(maxFly, K.state().flying.length); }
    out.late = { ticks:n, maxFly, ms:Math.round(performance.now() - t0), left:S.blocks.length, ended:K.state().phase !== 'fire', nan:S.blocks.some(x => !Number.isFinite(x.hp)) };
    // 3. each map keeps its own run
    K.setWorld('sea'); K.newGame('free', true); K.state().turn = 7; K.state().blocks = []; K.state().phase = 'aim';
    window.__sk.state(); const save = () => { const S2 = K.state(); localStorage.setItem(K.runKey('free'), JSON.stringify(Object.assign({}, S2, { rng:undefined, flying:[] }))); }; save();
    K.setWorld('space'); K.newGame('free'); out.spaceTurn = K.state().turn; K.setWorld('sea'); K.newGame('free'); out.seaTurn = K.state().turn;
    // 4. hearts never go negative, life card can exceed the cap safely
    K.setHp(0, Date.now()); K.newGame('free', true); out.noHearts = K.state().phase;
    K.setHp(3, Date.now()); K.newGame('free', true); K.take('life'); K.take('life'); out.hearts = [K.state().lives, K.hp().n];
    return out; });
  console.log(JSON.stringify(r, null, 1)); console.log('errors', errs); await b.close(); })();
