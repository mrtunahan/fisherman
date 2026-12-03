// Plays many rounds on every map and mode, taking random cards, and checks invariants after each round.
const path = require('path'), fsx = require('fs'); const PAGE = 'file://' + path.resolve(__dirname, '../www/index.html'); fsx.mkdirSync(path.join(__dirname, 'out'), { recursive:true }); process.chdir(path.join(__dirname, 'out'));
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args:['--allow-file-access-from-files'] }); const errs = [];
  const p = await b.newPage({ viewport:{ width:390, height:780 } }); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(PAGE + '#debug');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('sekme-tut', '3'); localStorage.setItem('sekme-wseen', 'true'); localStorage.setItem('sekme-lang', '"tr"'); });
  await p.reload(); await p.waitForTimeout(700);
  const res = await p.evaluate(async () => {
    const K = window.__sk, issues = [], stats = {};
    const check = (tag) => { const S = K.state();
      for (const k of ['turn', 'balls', 'lives', 'coins', 'launchX']) if (!Number.isFinite(S[k])) issues.push(tag + ' bad ' + k + '=' + S[k]);
      for (const x of S.blocks){ if (!Number.isFinite(x.hp) || x.hp <= 0 && !x.dead) issues.push(tag + ' block hp ' + x.hp); if (x.r < 0 || x.r + (x.sz || 1) - 1 > 8 || x.c < 0 || x.c + (x.sz || 1) - 1 > 6) issues.push(tag + ' block pos ' + x.c + ',' + x.r); }
      const pos = new Set(); for (const x of S.blocks){ const z = x.sz || 1; for (let i = 0; i < z; i++) for (let j = 0; j < z; j++){ const k = (x.c + i) + ',' + (x.r + j); if (pos.has(k)) issues.push(tag + ' overlap ' + k); pos.add(k); } } for (const o of S.obs || []){ const k = o.c + ',' + o.r; if (pos.has(k)) issues.push(tag + ' obstacle on creature ' + k); }
      if (S.launchX < 0 || S.launchX > 420) issues.push(tag + ' launchX ' + S.launchX);
      const w = +localStorage.getItem('sekme-coins'); if (!Number.isFinite(w) || w < 0) issues.push(tag + ' wallet ' + w);
    };
    for (const world of ['sea', 'arcane', 'space', 'dino', 'candy', 'arena', 'samurai', 'viking', 'egypt', 'castle']) for (const mode of ['free', 'daily', 'duel']){
      K.setWorld(world); K.setHp(5, Date.now());
      if (mode === 'duel') K.newGame('duel', true, { seed:12345, target:20 }); else K.newGame(mode, true);
      const tag = world + '/' + mode; let rounds = 0, maxFly = 0, stuck = 0;
      while (K.state().phase !== 'over' && rounds < 80){ if (rounds === 0 && mode === 'free') { K.state().turn = 22; }
        const S = K.state();
        if (S.phase === 'nohearts'){ K.setHp(5, Date.now()); S.lives = 3; S.phase = 'aim'; }
        if (S.phase === 'card' && S.offer){ K.take(S.offer[Math.floor(Math.random() * S.offer.length)]); }
        if (document.getElementById('layer').hidden === false && S.phase !== 'card'){ document.getElementById('layer').hidden = true; if (S.phase === 'ad') S.phase = 'aim'; }
        if (S.phase !== 'aim'){ K.tick(.05); if (++stuck > 400){ issues.push(tag + ' stuck in ' + S.phase); break; } continue; } stuck = 0;
        K.shoot(20 + Math.random() * 140);
        let n = 0; while (K.state().phase === 'fire' && n++ < 20000){ K.tick(.033); maxFly = Math.max(maxFly, K.state().flying.length); }
        if (n >= 20000) { issues.push(tag + ' volley never ended'); break; }
        let m = 0; while (K.state().phase === 'settle' && m++ < 50) await new Promise(r => setTimeout(r, 20));
        rounds++; check(tag + '#' + K.state().turn);
      }
      stats[tag] = { boss:K.state().blocks.some(x => x.boss) || (K.state().bosses || 0), mods:[...new Set(K.state().blocks.map(x => x.mod).filter(Boolean))].join(''), obs:(K.state().obs || []).length, rounds, turn:K.state().turn, phase:K.state().phase, maxFly, cards:Object.keys(K.state().cards).filter(k => K.state().cards[k]).length };
    }
    return { issues:issues.slice(0, 30), nIssues:issues.length, stats };
  });
  console.log(JSON.stringify(res.stats)); console.log('issues', res.nIssues, JSON.stringify(res.issues, null, 1)); if (res.nIssues) process.exitCode = 1; console.log('errors', JSON.stringify(errs.slice(0, 10)));
  await b.close();
})();
