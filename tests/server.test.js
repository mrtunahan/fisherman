// Starts the leaderboard/backup server on a spare port and checks scores, the board order, backups and bad input.
const { spawn } = require('child_process'); const path = require('path'), os = require('os'), fs = require('fs');
const PORT = 18000 + Math.floor(Math.random() * 1000), DATA = path.join(os.tmpdir(), 'hooook-test-' + PORT + '.json');
const check = (ok, msg) => { if (!ok){ console.log('FAIL ' + msg); process.exitCode = 1; } else console.log('ok   ' + msg); };
(async () => {
  const srv = spawn(process.execPath, [path.resolve(__dirname, '../server/hooook-server.js')], { env:{ ...process.env, PORT:String(PORT), DATA } });
  await new Promise(r => setTimeout(r, 700)); const U = 'http://127.0.0.1:' + PORT;
  const post = (p, b) => fetch(U + p, { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify(b) });
  try{
    check((await fetch(U + '/api/health')).ok, 'sağlık uç noktası');
    await post('/api/score', { id:'aa'.repeat(10), name:'Ayşe', row:{ best:40, bestSea:40 } });
    await post('/api/score', { id:'bb'.repeat(10), name:'Mehmet<script>', row:{ best:25, bestSea:25 } });
    await post('/api/score', { id:'aa'.repeat(10), name:'Ayşe', row:{ best:12, bestSea:12 } });
    const rows = await (await fetch(U + '/api/scores?order=best')).json();
    check(rows.length === 2 && rows[0].name === 'Ayşe' && rows[0].best === 40, 'sıralama ve rekorun düşmemesi');
    check(!/</.test(rows[1].name), 'isimdeki HTML temizlenir');
    check((await post('/api/score', { id:'kısa', row:{} })).status === 400, 'geçersiz kimlik reddedilir');
    const { code } = await (await post('/api/save', { id:'cc'.repeat(10), data:{ 'sekme-best':'31', 'baska-anahtar':'x' } })).json();
    const back = await (await fetch(U + '/api/save/' + code)).json();
    check(back.data['sekme-best'] === '31' && !('baska-anahtar' in back.data), 'yedek kodu ve yalnızca oyun anahtarları');
    check((await fetch(U + '/api/save/ZZZZZZZZ')).status === 404, 'olmayan kod 404');
    await duelFlow(U, post, 'bellek');
  } finally { srv.kill(); setTimeout(() => { try{ fs.unlinkSync(DATA); }catch(e){} }, 300); }
  // the same room flow against PostgreSQL when a test database is given (HOOOK_TEST_PG=postgres://...)
  if (process.env.HOOOK_TEST_PG){
    const P2 = PORT + 1, s2 = spawn(process.execPath, [path.resolve(__dirname, '../server/hooook-server.js')], { env:{ ...process.env, PORT:String(P2), DATA:DATA + '2', DATABASE_URL:process.env.HOOOK_TEST_PG } });
    await new Promise(r => setTimeout(r, 1200)); const U2 = 'http://127.0.0.1:' + P2;
    const post2 = (p, b) => fetch(U2 + p, { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify(b) });
    try{ check((await (await fetch(U2 + '/api/health')).json()).duels === 'postgres', 'düello odaları PostgreSQL\'de'); await duelFlow(U2, post2, 'postgres'); }
    finally { s2.kill(); setTimeout(() => { try{ fs.unlinkSync(DATA + '2'); }catch(e){} }, 300); }
  }
})();
// a live duel room: host makes it, cannot start alone, a guest joins, a third player is turned away, the server sets one start time
async function duelFlow(U, post, tag){
  const room = Array.from({ length:6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join(''), H = 'a1'.repeat(10), G = 'b2'.repeat(10), X = 'c3'.repeat(10);
  const put = (id, role, row) => post('/api/duel', { id, room, role, row });
  let r = await put(H, 'host', { st:'wait', name:'Ev', cfg:{ w:'dino', seed:77, dm:'rounds', n:12 } });
  check(r.status === 200 && (await r.json()).rows[0].cfg.n === 12, tag + ': oda kurulur, tur sayısı saklanır');
  check((await put(H, 'host', { st:'go' })).status === 409, tag + ': rakip gelmeden oyun başlamaz');
  check((await post('/api/duel', { id:G, room:'ZZZZZ2', role:'guest', row:{ st:'wait' } })).status === 404, tag + ': olmayan odaya katılınmaz');
  check((await put(G, 'guest', { st:'wait', name:'Misafir' })).status === 200, tag + ': misafir katılır');
  check((await put(X, 'guest', { st:'wait' })).status === 409, tag + ': üçüncü oyuncu alınmaz');
  check((await put(G, 'guest', { st:'go' })).status === 409, tag + ': misafir başlatamaz');
  r = await (await put(H, 'host', { st:'go' })).json(); const h = r.rows.find(x => x.me);
  check(h.go > r.now && h.go - r.now <= 4500, tag + ': başlama zamanını sunucu verir');
  await put(G, 'guest', { st:'play', turn:5, broken:9 });
  r = await (await fetch(U + '/api/duel?room=' + room + '&id=' + H)).json();
  const g = r.rows.find(x => x.role === 'guest');
  check(g && !g.me && g.broken === 9 && g.turn === 5 && r.rows.find(x => x.role === 'host').go === h.go, tag + ': iki oyuncu birbirinin skorunu görür');
}
