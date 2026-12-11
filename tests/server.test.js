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
    // every name is unique: a second player with the same name (any case or spacing) gets a tag, and can rename to a free name
    const D1 = 'd1'.repeat(10), D2 = 'e2'.repeat(10);
    check((await (await fetch(U + '/api/name?id=' + D2 + '&n=' + encodeURIComponent(' ayşe '))).json()).free === false, 'başkasının adı dolu görünür');
    check((await (await fetch(U + '/api/name?id=' + 'aa'.repeat(10) + '&n=Ay%C5%9Fe')).json()).free === true, 'kendi adı boş görünür');
    const tk = await (await post('/api/score', { id:D2, name:'AYŞE', row:{ best:5 } })).json();
    let all = await (await fetch(U + '/api/scores?order=best')).json();
    check(tk.taken === true && all.some(r => r.name === 'AYŞE E2E2') && !all.some(r => /^[0-9a-f]{16,}$/.test(r.id)), 'aynı adı alan ikinci oyuncuya etiket eklenir');
    await post('/api/score', { id:D1, name:'Zeynep', row:{ best:3 } }); await post('/api/score', { id:D1, name:'Zehra', row:{ best:3 } });
    check((await (await fetch(U + '/api/name?id=' + D2 + '&n=Zeynep')).json()).free === true, 'ad değişince eski ad boşa çıkar');
    // friends, teams and the weekly board travel through the same server
    const wk = require('../server/social.js').weekOf(Date.now()), F1 = 'f1'.repeat(10), F2 = 'f2'.repeat(10);
    await post('/api/score', { id:F1, name:'Haftalık', row:{ best:50, wk, wbest:50, wxp:120 } });
    const m1 = await (await fetch(U + '/api/me?id=' + F1 + '&n=Haftal%C4%B1k')).json(), m2 = await (await fetch(U + '/api/me?id=' + F2 + '&n=Arkadas')).json();
    const wkb = await (await fetch(U + '/api/week?id=' + F1)).json();
    check(wkb.rows[0].name === 'Haftalık' && wkb.rows[0].me && wkb.prize[0] === 100, 'haftalık sıralama sunucudan gelir');
    await post('/api/friend', { id:F2, op:'add', code:m1.code }); await post('/api/friend', { id:F1, op:'accept', code:m2.code });
    const tm = await (await post('/api/team', { id:F1, op:'create', name:'Test Takımı', logo:[1, 1] })).json();
    check(tm.team && tm.team.n === 1 && (await (await fetch(U + '/api/me?id=' + F2)).json()).fr[0].name === 'Haftalık', 'arkadaşlık ve takım kurma sunucuda çalışır');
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
  check((await put(X, 'guest', { st:'wait' })).status === 409, tag + ': iki kişilik odaya üçüncü oyuncu alınmaz');
  check((await put(G, 'guest', { st:'go' })).status === 409, tag + ': misafir başlatamaz');
  r = await (await put(H, 'host', { st:'go' })).json(); const h = r.rows.find(x => x.me);
  check(h.go > r.now && h.go - r.now <= 4500, tag + ': başlama zamanını sunucu verir');
  await put(G, 'guest', { st:'wait', av:'data:image/jpeg;base64,QUJD' });
  await put(G, 'guest', { st:'wait', av:'javascript:alert(1)' });
  await put(G, 'guest', { st:'play', turn:5, broken:9 });
  r = await (await fetch(U + '/api/duel?room=' + room + '&id=' + H)).json();
  const g = r.rows.find(x => x.role === 'guest');
  check(g && !g.me && g.broken === 9 && g.turn === 5 && r.rows.find(x => x.role === 'host').go === h.go, tag + ': iki oyuncu birbirinin skorunu görür');
  check(g.av === 'data:image/jpeg;base64,QUJD', tag + ': profil resmi saklanır, geçersiz resim yok sayılır');
  // a 5-player room: four guests get in, the sixth player and late comers do not
  const room5 = room.slice(0, 5) + (room[5] === 'Z' ? 'Y' : 'Z'), put5 = (id, role, row) => post('/api/duel', { id, room:room5, role, row });
  r = await put5(H, 'host', { st:'wait', name:'Ev', cfg:{ w:'sea', seed:5, dm:'time', secs:60, max:5 } });
  check(r.status === 200 && (await r.json()).rows[0].cfg.max === 5, tag + ': 5 kişilik oda kurulur');
  const ids = ['d4', 'e5', 'f6', '17', '28'].map(x => x.repeat(12));
  for (let i = 0; i < 4; i++) check((await put5(ids[i], 'guest', { st:'wait', name:'O' + i })).status === 200, tag + ': ' + (i + 2) + '. oyuncu katılır');
  check((await put5(ids[4], 'guest', { st:'wait' })).status === 409, tag + ': 6. oyuncu alınmaz');
  r = await (await put5(H, 'host', { st:'go' })).json();
  check(r.rows.length === 5 && r.rows.filter(x => x.role === 'guest').length === 4, tag + ': herkes odadaki 5 oyuncuyu görür');
  await put5(ids[0], 'guest', { st:'left' });
  check((await put5(ids[4], 'guest', { st:'wait' })).status === 409, tag + ': oyun başladıktan sonra katılınmaz');
}
