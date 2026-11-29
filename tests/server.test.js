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
  } finally { srv.kill(); setTimeout(() => { try{ fs.unlinkSync(DATA); }catch(e){} }, 300); }
})();
