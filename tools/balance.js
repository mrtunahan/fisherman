// Balance simulation: a decent bot plays many runs; we measure how far it gets and what it earns.
const path = require('path'); const PAGE = 'file://' + path.resolve(__dirname, '../www/index.html');
const { chromium } = require('playwright');
const CONFIGS = [
  { name:'yeni oyuncu (yükseltme yok)', ups:{}, fisher:'ali', xp:{} },
  { name:'orta (yükseltmeler 2. seviye, Kolomb)', ups:{ income:2, damage:2, balls:2, life:1 }, fisher:'kolomb', xp:{ kolomb:600 } },
  { name:'ileri (yükseltmeler dolu, Kanca Sv.5)', ups:{ income:5, damage:5, balls:5, life:2, choice:1 }, fisher:'kanca', xp:{ kanca:3000 } },
];
const RUNS = +process.argv[2] || 12;
(async () => {
  const b = await chromium.launch(); const out = [];
  for (const C of CONFIGS){
    const p = await b.newPage({ viewport:{ width:390, height:780 } });
    await p.goto(PAGE + '#debug');
    await p.evaluate(C => { localStorage.clear(); localStorage.setItem('sekme-tut', '3'); localStorage.setItem('sekme-runs', '5'); localStorage.setItem('sekme-ups', JSON.stringify(C.ups)); localStorage.setItem('sekme-xp', JSON.stringify(C.xp));
      localStorage.setItem('sekme-fishers', JSON.stringify({ own:['ali', C.fisher], sel:C.fisher, msel:'nur' })); localStorage.setItem('sekme-noads', 'true'); const d = new Date(); localStorage.setItem('sekme-login', JSON.stringify({ last:Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), n:0 })); }, C);
    await p.reload(); await p.waitForTimeout(700);
    const res = [];
    for (let i = 0; i < RUNS; i++){
      const r = await p.evaluate(async () => {
        const K = window.__sk, A = K.audit(); K.setHp(3, Date.now()); K.newGame('free', true); const S = K.state(); S.ev = '';
        let firstLoss = 0, rounds = 0, pickedCards = [];
        while (S.phase !== 'over' && rounds < 300){
          let guard = 0; while (S.phase !== 'aim' && S.phase !== 'over' && guard++ < 300){
            if (S.phase === 'card' && S.offer){ const pref = ['power', 'split', 'ricochet', 'bolt', 'fire', 'blast', 'pierce', 'double', 'speed', 'shield', 'life', 'magnet', 'reinforce']; const k = S.offer.slice().sort((a, c) => pref.indexOf(a) - pref.indexOf(c))[0]; pickedCards.push(k); K.take(k); }
            document.getElementById('layer').hidden = true; if (S.phase === 'ad') S.phase = 'aim'; if (S.phase === 'nohearts') return { stuck:'nohearts', turn:S.turn };
            K.tick(.05); await new Promise(r => setTimeout(r, 4)); }
          if (guard >= 300) return { stuck:S.phase, turn:S.turn };
          if (S.phase === 'over') break;
          let best = null, bestScore = -1;
          for (let d = 18; d <= 162; d += 4){ const a = d * Math.PI / 180, tr = A.aimTrace({ x:Math.cos(a), y:-Math.sin(a) }); const sc = tr.hit ? (tr.hit.r + (tr.hit.sz || 1)) * 10 + Math.random() * 6 : Math.random(); if (sc > bestScore){ bestScore = sc; best = d; } }
          if (Math.random() < .15) best = 20 + Math.random() * 140;
          const lives = S.lives; K.shoot(best); let n = 0; while (S.phase === 'fire' && n++ < 30000) K.tick(.05);
          let m = 0; while (S.phase === 'settle' && m++ < 100) await new Promise(r => setTimeout(r, 4));
          rounds++; if (!firstLoss && S.lives < lives) firstLoss = S.turn;
        }
        return { turn:S.turn, firstLoss, gold:S.coins, caught:S.broken, cards:pickedCards.slice(0, 6).join(','), bosses:S.bosses || 0 };
      });
      if (r.stuck){ console.log('STUCK', JSON.stringify(r)); continue; } res.push(r); if (r.turn >= 300) console.log('very long run', r.turn);
    }
    const avg = k => +(res.reduce((a, r) => a + r[k], 0) / res.length).toFixed(1), sorted = res.map(r => r.turn).sort((a, c) => a - c);
    out.push({ config:C.name, runs:res.length, avgTurn:avg('turn'), medianTurn:sorted[Math.floor(sorted.length / 2)], min:sorted[0], max:sorted[sorted.length - 1], firstHeartLost:avg('firstLoss'), goldPerRun:avg('gold'), caughtPerRun:avg('caught'), bossesBeaten:avg('bosses') });
    console.log(JSON.stringify(out[out.length - 1]));
    await p.close();
  }
  await b.close();
})();
