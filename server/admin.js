#!/usr/bin/env node
// Hookly server admin. Runs on the server itself and talks to the local server with ADMIN_KEY.
//   node admin.js flags                 players whose scores failed the checks
//   node admin.js clear  <code|id>      forget a player's strikes
//   node admin.js trust  <code|id>      never hide this player again
//   node admin.js ban    <code|id>      hide this player from lists and prizes
//   node admin.js version ios min=1.1.0 latest=1.1.1
//   node admin.js stats [days]          anonymous daily counters
//   node admin.js errors                grouped script errors from the game
//   node admin.js clearerrors
'use strict';
const fs = require('fs');
let KEY = process.env.ADMIN_KEY || '';
// when it is not set here, it is read from the hooook service (Environment=ADMIN_KEY=... in its systemd unit)
if (!KEY) try { const m = require('child_process').execSync('systemctl show hooook -p Environment', { encoding:'utf8' }).match(/ADMIN_KEY=(\S+)/); if (m) KEY = m[1]; } catch (e) {}
const U = 'http://127.0.0.1:' + (process.env.PORT || 8787);
const [cmd, a, ...rest] = process.argv.slice(2);
if (!KEY){ console.error('ADMIN_KEY bulunamadı: hooook servisine Environment=ADMIN_KEY=... ekleyin ya da ADMIN_KEY=... node admin.js flags'); process.exit(1); }
const get = p => fetch(U + p, { headers:{ 'X-Admin-Key':KEY } }).then(r => r.json());
const post = b => fetch(U + '/api/admin', { method:'POST', headers:{ 'Content-Type':'application/json', 'X-Admin-Key':KEY }, body:JSON.stringify(b) }).then(r => r.json());
const day = t => t ? new Date(t).toISOString().replace('T', ' ').slice(0, 16) : '';
(async () => {
  switch (cmd){
    case 'flags': {
      const rows = await get('/api/admin/flags'); if (rows.error) throw new Error(rows.error);
      if (!rows.length) return console.log('İşaretli oyuncu yok.');
      rows.forEach(r => console.log([r.code, (r.name || '-').padEnd(20), 'rekor ' + r.best, 'uyarı ' + r.n, r.ban ? 'YASAKLI' : r.ok ? 'güvenilir' : r.hidden ? 'gizli' : 'görünür', day(r.at), r.why.slice(-3).join('; ')].join('  ')));
      return;
    }
    case 'clear': case 'trust': case 'ban': return console.log(await post({ op:cmd, who:a }));
    case 'version': {
      const b = { op:'version', platform:a }; rest.forEach(x => { const [k, v] = x.split('='); b[k] = v; });
      return console.log(JSON.stringify(await post(b), null, 1));
    }
    case 'stats': {
      const s = await get('/api/admin/stats?days=' + (+a || 14));
      Object.entries(s).forEach(([d, row]) => { console.log('\n' + d); const sum = {}; Object.entries(row).forEach(([k, n]) => { const name = k.split('@')[0]; sum[name] = (sum[name] || 0) + n; });
        Object.entries(sum).sort((x, y) => y[1] - x[1]).forEach(([k, n]) => console.log('  ' + k.padEnd(28) + n)); });
      return;
    }
    case 'errors': { const e = await get('/api/admin/errors'); e.slice(0, 40).forEach(x => console.log(`${String(x.n).padStart(5)}  ${day(x.last)}  ${x.m}\n       ${Object.entries(x.v).map(([k, n]) => k + '×' + n).join(', ')}\n       ${(x.s || '').split('\n').slice(0, 2).join(' | ')}`)); if (!e.length) console.log('Hata kaydı yok.'); return; }
    case 'clearerrors': return console.log(await post({ op:'clearerrors' }));
    default: console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 11).join('\n'));
  }
})().catch(e => { console.error('Hata:', e.message); process.exit(1); });
