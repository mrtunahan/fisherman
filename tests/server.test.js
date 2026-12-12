// Starts the leaderboard/backup server on a spare port and checks scores, the board order, backups and bad input.
const { spawn } = require('child_process'); const path = require('path'), os = require('os'), fs = require('fs');
const PORT = 18000 + Math.floor(Math.random() * 1000), DATA = path.join(os.tmpdir(), 'hooook-test-' + PORT + '.json');
const check = (ok, msg) => { if (!ok){ console.log('FAIL ' + msg); process.exitCode = 1; } else console.log('ok   ' + msg); };
(async () => {
  const srv = spawn(process.execPath, [path.resolve(__dirname, '../server/hooook-server.js')], { env:{ ...process.env, PORT:String(PORT), DATA, ADMIN_KEY:'test-admin-key-123' } });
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
    await safety(U);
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
// anti-cheat, versions, anonymous counters, error reports, random duel opponents and the admin endpoints
async function safety(U){
  // another address, so these requests have their own rate budget
  const H = { 'Content-Type':'application/json', 'X-Forwarded-For':'10.9.8.7' }, A = Object.assign({ 'X-Admin-Key':'test-admin-key-123' }, H);
  const post = (p, b, h) => fetch(U + p, { method:'POST', headers:h || H, body:JSON.stringify(b) }), get = (p, h) => fetch(U + p, { headers:h || H });
  const wk = require('../server/social.js').weekOf(Date.now()), C = '9c'.repeat(10), O = '9d'.repeat(10);
  await post('/api/score', { id:C, name:'Hileci', row:{ best:20, bestSea:20, wk, wbest:20 } });
  await post('/api/score', { id:O, name:'Dürüst', row:{ best:30, bestSea:30, wk, wbest:30 } });
  // a jump no one could play in a second is not taken
  await post('/api/score', { id:C, name:'Hileci', row:{ best:2500, bestSea:2500, wk, wbest:2500 } });
  let rows = await (await get('/api/scores?order=best')).json();
  check(rows.find(r => r.name === 'Hileci').best === 20, 'oynanamayacak kadar hızlı rekor alınmaz');
  // a run with more rounds than its seconds allow is not taken either; a normal run is
  await post('/api/score', { id:O, name:'Dürüst', row:{ best:35, bestSea:35, wk, wbest:35, run:{ t:35, d:4 } } });
  rows = await (await get('/api/scores?order=best')).json();
  check(rows.find(r => r.name === 'Dürüst').best === 30, 'tur sayısı süresine sığmayan el alınmaz');
  await post('/api/score', { id:O, name:'Dürüst', row:{ best:34, bestSea:34, wk, wbest:34, run:{ t:34, d:60 } } });
  rows = await (await get('/api/scores?order=best')).json();
  check(rows.find(r => r.name === 'Dürüst').best === 34, 'normal el rekor olur');
  check((await (await post('/api/score', { id:'9e'.repeat(10), name:'Yeni', row:{ best:9999 } })).json()).ok && !(await (await get('/api/scores?order=best')).json()).some(r => r.name === 'Yeni'), 'ilk skorda bile sınırın üstü alınmaz');
  // three strikes: hidden from others and from the weekly prizes, still visible to themselves
  await post('/api/score', { id:C, name:'Hileci', row:{ best:2500 } }); await post('/api/score', { id:C, name:'Hileci', row:{ best:2600 } });
  rows = await (await get('/api/scores?order=best')).json();
  const own = await (await get('/api/scores?order=best&id=' + C)).json(), wkOther = await (await get('/api/week?id=' + O)).json(), wkOwn = await (await get('/api/week?id=' + C)).json();
  check(!rows.some(r => r.name === 'Hileci') && own.some(r => r.name === 'Hileci' && r.me), 'üç uyarıdan sonra başkalarına görünmez, kendisi görür');
  check(!wkOther.rows.some(r => r.name === 'Hileci') && wkOwn.rows.some(r => r.me), 'haftalık listede de gizlenir');
  // admin: only with the key
  check((await get('/api/admin/flags')).status === 403, 'yönetici uçları anahtarsız kapalı');
  const flags = await (await get('/api/admin/flags', A)).json(), fl = flags.find(f => f.name === 'Hileci');
  check(fl && fl.n >= 3 && fl.hidden && fl.why.length, 'yönetici işaretli oyuncuları görür');
  await post('/api/admin', { op:'clear', who:fl.code }, A);
  check((await (await get('/api/scores?order=best')).json()).some(r => r.name === 'Hileci'), 'yönetici uyarıyı silince oyuncu geri görünür');
  await post('/api/admin', { op:'ban', who:fl.code }, A);
  check(!(await (await get('/api/scores?order=best')).json()).some(r => r.name === 'Hileci'), 'yasaklanan oyuncu gizlenir');
  // versions
  let v = await (await get('/api/version')).json();
  check(v.ios.min === '0' && /apps\.apple\.com/.test(v.ios.url) && /play\.google\.com/.test(v.android.url), 'sürüm bilgisi ve mağaza adresleri');
  check((await post('/api/admin', { op:'version', platform:'ios', min:'x' }, A)).status === 400, 'geçersiz sürüm reddedilir');
  await post('/api/admin', { op:'version', platform:'ios', min:'1.1.0', latest:'1.1.1' }, A);
  v = await (await get('/api/version')).json();
  check(v.ios.min === '1.1.0' && v.ios.latest === '1.1.1' && v.android.min === '0', 'yönetici en düşük ve en yeni sürümü ayarlar');
  // anonymous counters and errors
  await post('/api/ev', { ev:{ open:1, run_free:2, 'bad key':5, huge:1e9 }, p:'ios', v:'1.1.1', l:'tr' });
  await post('/api/err', { m:'TypeError: x is undefined', s:'at draw (index.html:1:2)\nat loop', p:'android', v:'1.1.1' });
  await post('/api/err', { m:'TypeError: x is undefined', s:'at draw (index.html:1:2)\nat loop', p:'android', v:'1.1.1' });
  const st = await (await get('/api/admin/stats', A)).json(), today = Object.values(st).pop() || {};
  check(today['open@ios|1.1.1|tr'] === 1 && today['run_free@ios|1.1.1|tr'] === 2 && !Object.keys(today).some(k => /bad|huge/.test(k)), 'sayaçlar gün gün toplanır, bozuk anahtar ve aşırı sayı alınmaz');
  const errs = await (await get('/api/admin/errors', A)).json();
  check(errs.length === 1 && errs[0].n === 2 && errs[0].v['android 1.1.1'] === 2, 'aynı hata gruplanır');
  // random opponents: the first waits, the second gets a room as guest, the first learns it is the host of the same room
  const M1 = '7a'.repeat(10), M2 = '7b'.repeat(10);
  const w1 = await (await post('/api/match', { id:M1, w:'dino' })).json(), g = await (await post('/api/match', { id:M2, w:'sea' })).json(), h = await (await post('/api/match', { id:M1, w:'dino' })).json();
  check(w1.wait && g.role === 'guest' && h.role === 'host' && g.room === h.room && /^[A-Z2-9]{6}$/.test(g.room) && g.cfg.w === 'dino' && g.cfg.dm === 'far', 'rastgele rakip: iki oyuncu aynı odaya düşer');
  const w3 = await (await post('/api/match', { id:M2, w:'sea' })).json(); await post('/api/match', { id:M2, op:'cancel' });
  const w4 = await (await post('/api/match', { id:M1, w:'sea' })).json();
  check(w3.wait && w4.wait, 'vazgeçen oyuncu kuyruktan çıkar');
}
