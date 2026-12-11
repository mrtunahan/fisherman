// Hookly leaderboard, cloud backup and live duel server. Node.js 18+.
// Scores and backups live in one JSON file. Live duel rooms live in PostgreSQL when DATABASE_URL is set
// (npm install in this folder for the pg package, then load schema.sql), otherwise in memory.
// Run: PORT=8787 DATA=/var/lib/hooook/data.json DATABASE_URL=postgres://hooook:...@127.0.0.1/hooook node hooook-server.js
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = +process.env.PORT || 8787;
const DATA = process.env.DATA || path.join(__dirname, 'data.json');
const MAX_BODY = 256 * 1024;

let db = { scores:{}, saves:{}, reports:{}, names:{} };
try { db = Object.assign(db, JSON.parse(fs.readFileSync(DATA, 'utf8'))); } catch (e) {}
// friends, teams and the weekly rewards (social.js); the week turns over even when nobody asks
const social = require('./social.js')(db, { rnd:() => crypto.randomBytes(6).toString('base64').replace(/[^a-z0-9]/gi, '').toLowerCase().padEnd(8, '0').slice(0, 8) });
setInterval(() => { if (social.tick(Date.now())) dirty = true; }, 60000).unref();
let dirty = false;
setInterval(() => {
  if (!dirty) return; dirty = false;
  const tmp = DATA + '.tmp'; fs.mkdirSync(path.dirname(DATA), { recursive:true });
  fs.writeFileSync(tmp, JSON.stringify(db)); fs.renameSync(tmp, DATA);
}, 2000).unref();

// at most 60 requests a minute from one address; a live duel polls about once a second, so it has its own, larger budget
const hits = new Map();
setInterval(() => hits.clear(), 60000).unref();
const limited = (ip, duel) => { const k = (duel ? 'd:' : '') + ip, n = (hits.get(k) || 0) + 1; hits.set(k, n); return n > (duel ? 400 : 60); };

/* ---------- Live duel rooms ----------
   A room is a 6-character code with 2 to 5 players (the host picks the size): the host who made it and up to four guests.
   Each player writes only their own row; everybody in the room reads both rows.
   The host can start only once a guest is in; the server then sets the shared start time. */
const ROOM = /^[A-Z2-9]{6}$/, ST = ['wait', 'go', 'play', 'done', 'left'], DMS = ['far', 'rounds', 'time'];
const GO_DELAY = 4000, ROOM_TTL_H = 24, MAX_PLAYERS = 5;
const num = (v, lo, hi) => (Number.isFinite(v) && v >= lo && v <= hi) ? Math.floor(v) : lo;
function cleanCfg(c){
  if (!c || typeof c !== 'object') return null;
  const dm = DMS.includes(c.dm) ? c.dm : 'far';
  return { w:/^[a-z]{2,12}$/.test(c.w || '') ? c.w : 'sea', seed:num(c.seed, 0, 2 ** 32), dm, n:dm === 'rounds' ? num(c.n, 3, 500) : 0, secs:dm === 'time' ? num(c.secs, 30, 3600) : 0, max:Number.isFinite(c.max) ? num(c.max, 2, MAX_PLAYERS) : 2 };
}
function cleanRow(b, old){
  const r = { st:ST.includes(b.st) ? b.st : 'wait', name:clean(b.name) || 'Player', cap:typeof b.cap === 'string' && /^[a-z0-9_-]{1,16}$/.test(b.cap) ? b.cap : '',
    turn:int(b.turn), broken:int(b.broken), alive:b.alive !== false, fin:!!b.fin, go:old && old.go || 0,
    // a small profile picture (a tiny JPEG/WebP, sent now and then); kept from the last row when a row comes without it
    av:typeof b.av === 'string' && b.av.length <= 16000 && /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(b.av) ? b.av : old && old.av || '',
    // the room this player opened as a rematch, so the others on the result screen can follow
    next:typeof b.next === 'string' && ROOM.test(b.next) ? b.next : '' };
  return r;
}
// storage: PostgreSQL when DATABASE_URL is set, otherwise a map in memory (fine for one process and for tests)
const Rooms = (() => {
  if (process.env.DATABASE_URL){
    const { Pool } = require('pg'); const pool = new Pool({ connectionString:process.env.DATABASE_URL, max:8 });
    pool.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8')).catch(e => console.error('schema', e.message));
    setInterval(() => pool.query(`DELETE FROM duel_rows WHERE updated_at < now() - interval '${ROOM_TTL_H} hours'`).catch(() => {}), 600000).unref();
    return {
      kind:'postgres',
      async list(room){ const r = await pool.query('SELECT pid, role, row FROM duel_rows WHERE room = $1 ORDER BY role DESC', [room]); return r.rows; },
      async put(room, pid, role, row){ await pool.query('INSERT INTO duel_rows (room, pid, role, row, updated_at) VALUES ($1, $2, $3, $4, now()) ON CONFLICT (room, pid) DO UPDATE SET row = EXCLUDED.row, updated_at = now()', [room, pid, role, row]); },
      async ping(){ await pool.query('SELECT 1'); }
    };
  }
  const mem = new Map();
  setInterval(() => { const old = Date.now() - ROOM_TTL_H * 3.6e6; for (const [k, v] of mem) if (v.at < old) mem.delete(k); }, 600000).unref();
  return {
    kind:'memory',
    async list(room){ return [...mem.values()].filter(v => v.room === room).sort((a, b) => a.role === 'host' ? -1 : 1); },
    async put(room, pid, role, row){ mem.set(room + '/' + pid, { room, pid, role, row, at:Date.now() }); },
    async ping(){}
  };
})();
// key: a short stable tag per player so clients can tell rows apart without seeing anyone's id
const pkey = id => crypto.createHash('sha256').update(String(id)).digest('hex').slice(0, 10);
const roomOut = (rows, me) => ({ now:Date.now(), rows:rows.map(r => Object.assign({ role:r.role, me:r.pid === me, key:pkey(r.pid) }, r.row)) });
async function duelPut(b){
  const room = String(b.room || '').toUpperCase(), pid = b.id;
  if (!ROOM.test(room) || !ID.test(pid || '') || !b.row || typeof b.row !== 'object') return [400, { error:'bad' }];
  const rows = await Rooms.list(room), mine = rows.find(r => r.pid === pid), host = rows.find(r => r.role === 'host');
  let role = mine && mine.role;
  if (!role){
    if (b.role === 'host'){ if (rows.length) return [409, { error:'taken' }]; role = 'host'; }
    else {
      if (!host) return [404, { error:'none' }];
      if (host.row.go) return [409, { error:'started' }];
      const max = (host.row.cfg && host.row.cfg.max) || 2;
      if (rows.filter(r => r.role === 'guest' && r.row.st !== 'left').length >= max - 1) return [409, { error:'full' }];
      role = 'guest';
    }
  }
  const row = cleanRow(b.row, mine && mine.row);
  if (role === 'host') row.cfg = (mine && mine.row.cfg) || cleanCfg(b.row.cfg) || cleanCfg({});
  // only the host starts, and only with at least one guest still in the room; the server picks one start time for everybody
  if (row.st === 'go' && !row.go){
    if (role !== 'host' || !rows.some(r => r.role === 'guest' && r.row.st !== 'left')) return [409, { error:'alone' }];
    row.go = Date.now() + GO_DELAY;
  }
  row.at = Date.now();
  await Rooms.put(room, pid, role, row);
  return [200, roomOut(await Rooms.list(room), pid)];
}
async function duelGet(room, pid){
  room = String(room || '').toUpperCase(); if (!ROOM.test(room)) return [400, { error:'bad' }];
  const rows = await Rooms.list(room); if (!rows.length) return [404, { error:'none' }];
  return [200, roomOut(rows, pid)];
}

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
// every player name is unique: the key ignores case, spaces and punctuation, so "Tunahan" and "tunahan " are the same name
const nameKey = s => { const k = clean(s).normalize('NFKC').toLocaleLowerCase('tr-TR').replace(/[^\p{L}\p{N}]+/gu, ''); return k === 'player' ? '' : k; };
const nameOwner = n => { const k = nameKey(n), o = k && db.names[k]; return o && db.scores[o] ? o : ''; };
// names given before this rule: when two players share one, the one with the better record keeps it
if (!Object.keys(db.names).length) Object.entries(db.scores).sort((a, b) => int(b[1].best) - int(a[1].best)).forEach(([id, r]) => { const k = nameKey(r.name); if (k && !db.names[k]) db.names[k] = id; });
const MAPF = ['Sea', 'Arc', 'Space', 'Dino', 'Candy', 'Arena', 'Samurai', 'Viking', 'Egypt', 'Castle'];
const FIELDS = ['best', 'ta', 'dayTurn', 'day', 'species', ...MAPF.map(m => 'best' + m), ...MAPF.map(m => 'day' + m)];
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => { let c; do { c = Array.from(crypto.randomBytes(8), b => CODE_CHARS[b % CODE_CHARS.length]).join(''); } while (db.saves[c]); return c; };

http.createServer(async (req, res) => {
  const ip = req.headers['x-forwarded-for'] ? String(req.headers['x-forwarded-for']).split(',')[0].trim() : req.socket.remoteAddress;
  if (req.method === 'OPTIONS') return send(res, 204, {});
  const url = new URL(req.url, 'http://x');
  if (limited(ip, url.pathname.startsWith('/api/duel'))) return send(res, 429, { error:'slow down' });
  try {
    if (req.method === 'GET' && url.pathname === '/api/health'){ let duels = Rooms.kind; try{ await Rooms.ping(); }catch(e){ duels += ':down'; } return send(res, 200, { ok:true, players:Object.keys(db.scores).length, duels }); }
    if (req.method === 'POST' && url.pathname === '/api/duel'){ const [c, o] = await duelPut(await body(req)); return send(res, c, o); }
    if (req.method === 'GET' && url.pathname === '/api/duel'){ const [c, o] = await duelGet(url.searchParams.get('room'), url.searchParams.get('id')); return send(res, c, o); }
    if (req.method === 'POST' && url.pathname === '/api/score'){
      const b = await body(req); if (!ID.test(b.id || '')) return send(res, 400, { error:'id' });
      const row = { name:clean(b.name) || 'Player', at:Date.now() }, own = nameOwner(row.name), old0 = db.scores[b.id];
      // a name another player already has gets this player's tag, and the game is told so it can ask for a new one
      const taken = !!own && own !== b.id; if (taken) row.name = (row.name.slice(0, 14) + ' ' + b.id.slice(0, 4).toUpperCase());
      else { const k = nameKey(row.name), ok = old0 && nameKey(old0.name); if (ok && ok !== k && db.names[ok] === b.id) delete db.names[ok]; if (k) db.names[k] = b.id; }
      FIELDS.forEach(k => { row[k] = int(b.row && b.row[k]); });
      row.cap = b.row && typeof b.row.cap === 'string' && /^[a-z0-9_-]{1,16}$/.test(b.row.cap) ? b.row.cap : '';
      // a record never goes down
      const old = db.scores[b.id] || {};
      FIELDS.filter(k => k.startsWith('best') || k === 'ta').forEach(k => { row[k] = Math.max(row[k], int(old[k])); });
      social.player(b.id); social.onScore(b.id, row, db.scores[b.id], b.row, Date.now());
      db.scores[b.id] = row; dirty = true; return send(res, 200, taken ? { ok:true, taken:true } : { ok:true });
    }
    // is this name free for this player?
    if (req.method === 'GET' && url.pathname === '/api/name'){
      const id = url.searchParams.get('id') || '', n = clean(url.searchParams.get('n')); if (!ID.test(id) || !nameKey(n)) return send(res, 400, { error:'name' });
      const own = nameOwner(n); return send(res, 200, { free:!own || own === id });
    }
    // a player reports another one's name (App Store guideline 1.2); after 3 different reporters the name is no longer shown
    if (req.method === 'POST' && url.pathname === '/api/report'){
      const b = await body(req); if (/^[A-Z2-9]{8}$/.test(b.who || '')) b.who = (db.codes || {})[b.who] || ''; if (!ID.test(b.id || '') || !ID.test(b.who || '') || b.id === b.who) return send(res, 400, { error:'id' });
      const r = db.reports[b.who] || (db.reports[b.who] = { by:[], name:'', at:0 }); if (!r.by.includes(b.id)) r.by.push(b.id); r.by = r.by.slice(-50); r.name = clean(b.name); r.at = Date.now();
      dirty = true; console.log('report', b.who, JSON.stringify(r.name), r.by.length); return send(res, 200, { ok:true });
    }
    if (req.method === 'GET' && url.pathname === '/api/scores'){
      const order = ['dayTurn', 'ta'].includes(url.searchParams.get('order')) ? url.searchParams.get('order') : 'best';
      const rows = Object.entries(db.scores).map(([id, r]) => Object.assign({ id }, r)).filter(r => r[order] > 0).sort((a, b) => b[order] - a[order]).slice(0, 200);
      rows.forEach(r => { const rp = db.reports && db.reports[r.id]; if (rp && rp.by.length >= 3) r.name = 'Player'; });
      // the secret player id stays on the server: rows carry the public friend code, and the asking player's own row is marked
      const asker = url.searchParams.get('id') || '';
      return send(res, 200, rows.map(r => Object.assign(r, { me:r.id === asker, id:social.player(r.id).code })));
    }
    { const sb = req.method === 'POST' && /^\/api\/(friend|team|claim)$/.test(url.pathname) ? await body(req) : null;
      const r = social.handle(req.method, url.pathname, Object.fromEntries(url.searchParams), sb, Date.now());
      if (r){ dirty = true; return send(res, r[0], r[1]); } }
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
}).listen(PORT, '127.0.0.1', () => console.log('hooook server on 127.0.0.1:' + PORT + ', data ' + DATA + ', duels in ' + Rooms.kind));
