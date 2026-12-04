// Hooook leaderboard and cloud backup server. Plain Node.js (18+), no dependencies.
// Data lives in one JSON file. Run: PORT=8787 DATA=/var/lib/hooook/data.json node hooook-server.js
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = +process.env.PORT || 8787;
const DATA = process.env.DATA || path.join(__dirname, 'data.json');
const MAX_BODY = 256 * 1024;

let db = { scores:{}, saves:{} };
try { db = Object.assign(db, JSON.parse(fs.readFileSync(DATA, 'utf8'))); } catch (e) {}
let dirty = false;
setInterval(() => {
  if (!dirty) return; dirty = false;
  const tmp = DATA + '.tmp'; fs.mkdirSync(path.dirname(DATA), { recursive:true });
  fs.writeFileSync(tmp, JSON.stringify(db)); fs.renameSync(tmp, DATA);
}, 2000).unref();

// at most 60 requests a minute from one address
const hits = new Map();
setInterval(() => hits.clear(), 60000).unref();
const limited = ip => { const n = (hits.get(ip) || 0) + 1; hits.set(ip, n); return n > 60; };

const send = (res, code, obj) => {
  res.writeHead(code, { 'Content-Type':'application/json', 'Access-Control-Allow-Origin':'*', 'Access-Control-Allow-Headers':'Content-Type', 'Access-Control-Allow-Methods':'GET, POST, OPTIONS', 'Cache-Control':'no-store' });
  res.end(JSON.stringify(obj));
};
const body = req => new Promise((ok, bad) => {
  let n = 0; const parts = [];
  req.on('data', c => { n += c.length; if (n > MAX_BODY){ bad(new Error('too big')); req.destroy(); } else parts.push(c); });
  req.on('end', () => { try { ok(JSON.parse(Buffer.concat(parts).toString('utf8') || '{}')); } catch (e) { bad(e); } });
});
const ID = /^[0-9a-f]{16,40}$/;
const int = v => (Number.isInteger(v) && v >= 0 && v < 1e7) ? v : 0;
const clean = s => String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 20);
const MAPF = ['Sea', 'Arc', 'Space', 'Dino', 'Candy', 'Arena', 'Samurai', 'Viking', 'Egypt', 'Castle'];
const FIELDS = ['best', 'ta', 'dayTurn', 'day', 'species', ...MAPF.map(m => 'best' + m), ...MAPF.map(m => 'day' + m)];
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => { let c; do { c = Array.from(crypto.randomBytes(8), b => CODE_CHARS[b % CODE_CHARS.length]).join(''); } while (db.saves[c]); return c; };

http.createServer(async (req, res) => {
  const ip = req.headers['x-forwarded-for'] ? String(req.headers['x-forwarded-for']).split(',')[0].trim() : req.socket.remoteAddress;
  if (req.method === 'OPTIONS') return send(res, 204, {});
  if (limited(ip)) return send(res, 429, { error:'slow down' });
  const url = new URL(req.url, 'http://x');
  try {
    if (req.method === 'GET' && url.pathname === '/api/health') return send(res, 200, { ok:true, players:Object.keys(db.scores).length });
    if (req.method === 'POST' && url.pathname === '/api/score'){
      const b = await body(req); if (!ID.test(b.id || '')) return send(res, 400, { error:'id' });
      const row = { name:clean(b.name) || 'Player', at:Date.now() };
      FIELDS.forEach(k => { row[k] = int(b.row && b.row[k]); });
      row.cap = b.row && typeof b.row.cap === 'string' && /^[a-z0-9_-]{1,16}$/.test(b.row.cap) ? b.row.cap : '';
      // a record never goes down
      const old = db.scores[b.id] || {};
      FIELDS.filter(k => k.startsWith('best') || k === 'ta').forEach(k => { row[k] = Math.max(row[k], int(old[k])); });
      db.scores[b.id] = row; dirty = true; return send(res, 200, { ok:true });
    }
    if (req.method === 'GET' && url.pathname === '/api/scores'){
      const order = ['dayTurn', 'ta'].includes(url.searchParams.get('order')) ? url.searchParams.get('order') : 'best';
      const rows = Object.entries(db.scores).map(([id, r]) => Object.assign({ id }, r)).filter(r => r[order] > 0).sort((a, b) => b[order] - a[order]).slice(0, 200);
      return send(res, 200, rows);
    }
    if (req.method === 'POST' && url.pathname === '/api/save'){
      const b = await body(req); if (!ID.test(b.id || '') || !b.data || typeof b.data !== 'object') return send(res, 400, { error:'bad' });
      const data = {}; Object.keys(b.data).slice(0, 400).forEach(k => { if (/^sekme-[\w-]{1,60}$/.test(k) && typeof b.data[k] === 'string') data[k] = b.data[k].slice(0, 20000); });
      const code = Object.keys(db.saves).find(c => db.saves[c].id === b.id) || newCode();
      db.saves[code] = { id:b.id, data, at:Date.now() }; dirty = true; return send(res, 200, { code });
    }
    const m = url.pathname.match(/^\/api\/save\/([A-Z0-9]{6,12})$/);
    if (req.method === 'GET' && m){ const s = db.saves[m[1]]; return s ? send(res, 200, { data:s.data }) : send(res, 404, { error:'none' }); }
    return send(res, 404, { error:'not found' });
  } catch (e) { return send(res, 400, { error:'bad request' }); }
}).listen(PORT, '127.0.0.1', () => console.log('hooook server on 127.0.0.1:' + PORT + ', data ' + DATA));
