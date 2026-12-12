// Hookly social: friends, teams and the weekly rewards.
// Plain logic over one plain object (no Node modules), so the server and the game's offline preview run the very same rules.
// The week starts on Monday 00:00 Turkey time (UTC+3, no daylight saving).
(function (root){
'use strict';
const DAY = 864e5, TZ = 3 * 3.6e6;
const TEAM_MAX = 30, FRIEND_MAX = 100, REQ_MAX = 50, INV_MAX = 20, LEAVE_COOL = DAY, MIN_STAY = 3 * DAY, MIN_XP = 50, WBEST_MAX = 3000;
const SOLO = [100, 75, 50, 20, 20, 20, 20, 20, 20, 20], TEAMR = [50, 35, 20];
const LOGOS = 30, COLORS = 8;
const weekOf = t => Math.floor((Math.floor((t + TZ) / DAY) + 3) / 7);
const weekStart = w => (w * 7 - 3) * DAY - TZ;
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ID = /^[0-9a-f]{16,40}$/, CODE = /^[A-Z2-9]{8}$/, TID = /^[a-z0-9]{8}$/;

const RUDE = ['amk','aq','amq','amcik','amcık','orospu','orosbu','pic','piç','sik','sikis','sikiş','siktir','yarak','yarrak','got','göt','gotveren','ibne','pezevenk','kahpe','kaltak','serefsiz','şerefsiz','gavat','puşt','pust','dalyarak','yavsak','yavşak','ananı','anani','anan','bok',
  'fuck','fck','fuk','shit','bitch','cunt','dick','cock','pussy','whore','slut','nigger','nigga','fag','faggot','retard','rape','porn','penis','vagina','asshole','bastard','nazi','hitler',
  'puta','puto','mierda','coño','cabron','cabrón','pendejo','caralho','porra','buceta','foda','merda','viado','fotze','scheisse','scheiße','hure','wichser','arschloch','schlampe','كس','زب','شرموط','قحبة','منيوك'];
const fold = v => String(v || '').toLocaleLowerCase('tr').replace(/[0@4]/g, c => ({ '0':'o', '@':'a', '4':'a' })[c]).replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/[5$]/g, 's').replace(/7/g, 't')
  .replace(/[ıİ]/g, 'i').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/[áàâä]/g, 'a').replace(/[éèêë]/g, 'e').replace(/[íìî]/g, 'i').replace(/[óòôõ]/g, 'o').replace(/[úùû]/g, 'u').replace(/ñ/g, 'n').replace(/ß/g, 's').replace(/[^\p{L}\p{N}]+/gu, '');
const RUDE_N = RUDE.map(fold);
const isRude = v => { const f = fold(v), words = String(v || '').toLocaleLowerCase('tr').split(/[^\p{L}\d@$!|]+/u).map(fold).filter(Boolean); return RUDE_N.some(w => w.length <= 4 ? words.includes(w) : f.includes(w)); };
const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const int = v => (Number.isFinite(v) && v >= 0 && v < 1e9) ? Math.floor(v) : 0;
// a short public code per player (shown as the friend ID); the secret player id never leaves the device
const hash = s => { let a = 0x811c9dc5, b = 0x01000193; for (let i = 0; i < s.length; i++){ const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619) >>> 0; b = Math.imul(b ^ c, 2246822519) >>> 0; } return [a, b]; };
const codeFrom = (id, salt) => { let [a, b] = hash(salt + ':' + id), s = ''; for (let i = 0; i < 8; i++){ const x = i < 4 ? a : b; s += CODE_CHARS[(x >>> ((i % 4) * 8)) & 31]; } return s; };

function Social(db, opts){
  opts = opts || {};
  const rnd = opts.rnd || (() => Math.random().toString(36).slice(2, 10).padEnd(8, '0'));
  for (const k of ['players', 'teams', 'codes', 'tnames', 'rewards', 'scores', 'flags']) db[k] = db[k] || {};
  db.week = db.week || { cur:0, last:null };
  const P = id => db.players[id];
  // a player whose scores failed the server's checks too often (or whom the admin banned) is left out of public lists and prizes
  const sus = id => { const f = db.flags[id]; return !!f && !f.ok && (!!f.ban || f.n >= 3); };
  const nameOf = id => { const s = db.scores[id], p = P(id), rp = db.reports && db.reports[id]; if (rp && rp.by.length >= 3) return 'Player'; return (s && s.name) || (p && p.name) || 'Player'; };
  function player(id, name){
    let p = P(id);
    if (!p){ let salt = 0, c; do { c = codeFrom(id, salt++); } while (db.codes[c] && db.codes[c] !== id); db.codes[c] = id;
      p = db.players[id] = { code:c, name:'', fr:[], rin:[], rout:[], blk:[], team:'', left:0, inv:[] }; }
    if (name) p.name = clean(name, 20);
    return p;
  }
  const byCode = c => { const id = db.codes[String(c || '').toUpperCase()]; return id && P(id) ? id : ''; };
  const tkey = n => fold(n);
  const team = t => db.teams[t];
  const role = (t, id) => !t ? '' : t.lead === id ? 'lead' : t.dep === id ? 'dep' : t.mem[id] ? 'mem' : '';
  const teamOut = t => { const rp = (t.rep || []).length >= 3; return { id:t.id, name:rp ? 'Team ' + t.id.slice(0, 4).toUpperCase() : t.name, desc:rp ? '' : t.desc, logo:t.logo, open:t.open, n:Object.keys(t.mem).length, max:TEAM_MAX, xp:t.xp }; };
  const ranked = () => Object.values(db.teams).sort((a, b) => b.xp - a.xp || a.made - b.made);
  const rankOf = t => t.xp > 0 ? ranked().indexOf(t) + 1 : 0;
  const pull = (arr, v) => { const i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); return arr; };
  const cool = (p, now) => Math.max(0, (p.left || 0) + LEAVE_COOL - now);
  const dropReqs = id => Object.values(db.teams).forEach(t => pull(t.req, id));
  function addMember(t, id, now){ t.mem[id] = { at:now, xp:0 }; const p = P(id); p.team = t.id; p.inv = []; dropReqs(id); }
  function removeMember(t, id, now, kicked){
    delete t.mem[id]; const p = P(id); if (p){ p.team = ''; if (!kicked) p.left = now; }
    if (t.dep === id) t.dep = '';
    if (t.lead === id){
      const rest = Object.entries(t.mem).sort((a, b) => a[1].at - b[1].at).map(e => e[0]);
      if (!rest.length){ delete db.tnames[tkey(t.name)]; delete db.teams[t.id]; Object.values(db.players).forEach(q => { q.inv = q.inv.filter(v => v.t !== t.id); }); return; }
      t.lead = t.dep || rest[0]; if (t.dep === t.lead) t.dep = '';
    }
  }

  /* ---------- the week: a record and XP come with every score; at the turn of the week the rewards are handed out ---------- */
  function tick(now){
    const w = weekOf(now); if (!db.week.cur){ db.week.cur = w; return true; }
    if (db.week.cur >= w) return false;
    finish(db.week.cur); db.week.cur = w; return true;
  }
  function give(id, r){ (db.rewards[id] = db.rewards[id] || []).push(r); }
  function finish(w){
    const end = weekStart(w + 1);
    const solo = Object.entries(db.scores).filter(([id, s]) => s.wk === w && s.wbest > 0 && !sus(id)).sort((a, b) => b[1].wbest - a[1].wbest || (a[1].wat || 0) - (b[1].wat || 0)).slice(0, SOLO.length);
    solo.forEach(([id, s], i) => give(id, { wk:w, k:'solo', rank:i + 1, g:SOLO[i] }));
    const teams = ranked().filter(t => t.xp > 0).slice(0, TEAMR.length);
    teams.forEach((t, i) => Object.entries(t.mem).forEach(([id, m]) => { if (!sus(id) && m.at <= end - MIN_STAY && m.xp >= MIN_XP) give(id, { wk:w, k:'team', rank:i + 1, g:TEAMR[i], team:t.name }); }));
    db.week.last = { wk:w, solo:solo.slice(0, 3).map(([id, s]) => ({ name:nameOf(id), v:s.wbest })), team:teams.map(t => ({ name:teamOut(t).name, logo:t.logo, xp:t.xp })) };
    Object.values(db.teams).forEach(t => { t.xp = 0; Object.values(t.mem).forEach(m => { m.xp = 0; }); });
  }
  // the weekly part of a score row; the XP that counts can only grow as fast as a person can play
  function onScore(id, row, old, b, now){
    tick(now); const w = weekOf(now), same = old && old.wk === w;
    row.wk = w; row.wbest = same ? int(old.wbest) : 0; row.wat = same ? old.wat || 0 : 0; row.wxp = same ? int(old.wxp) : 0;
    if (!b || int(b.wk) !== w) return;
    const wb = Math.min(int(b.wbest), WBEST_MAX); if (wb > row.wbest){ row.wbest = wb; row.wat = now; }
    const mins = Math.max(1, (now - ((old && old.at) || now - 6e4)) / 6e4), cap = Math.min(20000, Math.round(500 + 300 * mins));
    const d = Math.max(0, Math.min(cap, int(b.wxp) - row.wxp)); row.wxp += d;
    const p = P(id), t = p && p.team && team(p.team); if (t && d && !sus(id)){ t.xp += d; t.mem[id].xp += d; }
  }

  /* ---------- views ---------- */
  const friendOut = id => { const s = db.scores[id], w = weekOf(Date.now()), p = P(id), t = p.team && team(p.team); return { code:p.code, name:nameOf(id), wb:s && s.wk === w ? s.wbest : 0, team:t ? teamOut(t).name : '' }; };
  function me(id, now){
    const p = P(id), t = p.team && team(p.team);
    const boss = t && (t.lead === id || t.dep === id), topen = !!(t && t.open);
    return { code:p.code, team:t ? t.id : '', role:role(t, id), topen, treq:boss ? t.req.length : 0, cool:cool(p, now), fr:p.fr.filter(P).map(friendOut), rin:p.rin.filter(P).map(x => ({ code:P(x).code, name:nameOf(x) })), rout:p.rout.filter(P).map(x => ({ code:P(x).code, name:nameOf(x) })),
      inv:p.inv.filter(v => team(v.t)).map(v => Object.assign(teamOut(team(v.t)), { by:nameOf(v.by) })), pend:Object.values(db.teams).filter(x => x.req.includes(id)).map(x => x.id),
      rew:db.rewards[id] || [], week:{ wk:weekOf(now), ends:weekStart(weekOf(now) + 1) }, last:db.week.last, cost:100, max:TEAM_MAX, fmax:FRIEND_MAX };
  }
  function teamView(id, t){
    const r = role(t, id), boss = r === 'lead' || r === 'dep';
    return Object.assign(teamOut(t), { rank:rankOf(t), mine:!!r, role:r, pend:t.req.includes(id),
      mem:Object.entries(t.mem).sort((a, b) => b[1].xp - a[1].xp || a[1].at - b[1].at).map(([m, v]) => ({ code:P(m).code, name:nameOf(m), role:role(t, m), xp:v.xp, me:m === id, new:Date.now() - v.at < MIN_STAY })),
      req:boss ? t.req.filter(P).map(x => ({ code:P(x).code, name:nameOf(x) })) : [] });
  }

  /* ---------- friends ---------- */
  function friend(id, b){
    const p = player(id), o = byCode(b.code), q = o && P(o);
    if (!q) return [404, { error:'nocode' }]; if (o === id) return [400, { error:'self' }];
    switch (b.op){
      case 'add':
        if (p.blk.includes(o) || q.blk.includes(id)) return [403, { error:'blocked' }];
        if (p.fr.includes(o)) return [200, { ok:true, already:true }];
        if (p.rin.includes(o)) return friend(id, { op:'accept', code:b.code });
        if (p.fr.length >= FRIEND_MAX || q.fr.length >= FRIEND_MAX) return [409, { error:'full' }];
        if (q.rin.length >= REQ_MAX) return [409, { error:'busy' }];
        if (!q.rin.includes(id)) q.rin.push(id); if (!p.rout.includes(o)) p.rout.push(o); return [200, { ok:true, sent:true }];
      case 'accept':
        if (!p.rin.includes(o)) return [404, { error:'noreq' }];
        if (p.fr.length >= FRIEND_MAX || q.fr.length >= FRIEND_MAX) return [409, { error:'full' }];
        pull(p.rin, o); pull(q.rout, id); pull(p.rout, o); pull(q.rin, id); p.fr.push(o); if (!q.fr.includes(id)) q.fr.push(id); return [200, { ok:true }];
      case 'decline': pull(p.rin, o); pull(q.rout, id); return [200, { ok:true }];
      case 'cancel': pull(p.rout, o); pull(q.rin, id); return [200, { ok:true }];
      case 'remove': pull(p.fr, o); pull(q.fr, id); return [200, { ok:true }];
      case 'block': pull(p.fr, o); pull(q.fr, id); pull(p.rin, o); pull(p.rout, o); pull(q.rin, id); pull(q.rout, id); q.inv = q.inv.filter(v => v.by !== id); p.inv = p.inv.filter(v => v.by !== o); if (!p.blk.includes(o)) p.blk.push(o); p.blk = p.blk.slice(-500); return [200, { ok:true }];
    }
    return [400, { error:'op' }];
  }

  /* ---------- teams ---------- */
  function checkName(n, self){ const k = tkey(n); if (n.length < 3 || k.length < 3) return 'short'; if (isRude(n)) return 'rude'; if (db.tnames[k] && db.tnames[k] !== self) return 'taken'; return ''; }
  const logoOf = l => Array.isArray(l) ? [int(l[0]) % LOGOS, int(l[1]) % COLORS] : [0, 0];
  function teamOp(id, b, now){
    const p = player(id), mine = p.team && team(p.team), r = role(mine, id);
    const tgt = () => { const o = byCode(b.code); return o && mine && mine.mem[o] ? o : ''; };
    switch (b.op){
      case 'create': {
        if (mine) return [409, { error:'inteam' }]; if (cool(p, now)) return [409, { error:'cool', ms:cool(p, now) }];
        const name = clean(b.name, 20), desc = clean(b.desc, 120), bad = checkName(name); if (bad) return [400, { error:bad }]; if (isRude(desc)) return [400, { error:'rude' }];
        let tid; do { tid = rnd(); } while (db.teams[tid] || !TID.test(tid));
        const t = db.teams[tid] = { id:tid, name, desc, logo:logoOf(b.logo), open:b.open !== false, lead:id, dep:'', mem:{}, req:[], made:now, xp:0, rep:[] };
        db.tnames[tkey(name)] = tid; addMember(t, id, now); return [200, { ok:true, team:teamView(id, t) }];
      }
      case 'edit': {
        if (r !== 'lead') return [403, { error:'role' }];
        if (b.name != null){ const name = clean(b.name, 20); if (name !== mine.name){ const bad = checkName(name, mine.id); if (bad) return [400, { error:bad }]; delete db.tnames[tkey(mine.name)]; mine.name = name; db.tnames[tkey(name)] = mine.id; mine.rep = []; } }
        if (b.desc != null){ const d = clean(b.desc, 120); if (isRude(d)) return [400, { error:'rude' }]; mine.desc = d; }
        if (b.logo != null) mine.logo = logoOf(b.logo); if (b.open != null) mine.open = !!b.open;
        return [200, { ok:true, team:teamView(id, mine) }];
      }
      case 'join': case 'accept': {
        const t = team(b.t); if (!t) return [404, { error:'none' }]; if (mine) return [409, { error:'inteam' }]; if (cool(p, now)) return [409, { error:'cool', ms:cool(p, now) }];
        if (Object.keys(t.mem).length >= TEAM_MAX) return [409, { error:'full' }];
        const invited = p.inv.some(v => v.t === t.id);
        if (b.op === 'accept' && !invited) return [404, { error:'noinv' }];
        if (!t.open && !invited){ if (!t.req.includes(id)){ if (t.req.length >= REQ_MAX) return [409, { error:'busy' }]; t.req.push(id); } return [200, { ok:true, pending:true }]; }
        addMember(t, id, now); return [200, { ok:true, team:teamView(id, t) }];
      }
      case 'cancel': { const t = team(b.t); if (t) pull(t.req, id); return [200, { ok:true }]; }
      case 'decline': p.inv = p.inv.filter(v => v.t !== b.t); return [200, { ok:true }];
      case 'leave': if (!mine) return [409, { error:'noteam' }]; removeMember(mine, id, now); return [200, { ok:true }];
      case 'approve': case 'reject': {
        if (r !== 'lead' && r !== 'dep') return [403, { error:'role' }];
        const o = byCode(b.code); if (!o || !mine.req.includes(o)) return [404, { error:'noreq' }]; pull(mine.req, o);
        if (b.op === 'reject') return [200, { ok:true, team:teamView(id, mine) }];
        const q = P(o); if (q.team) return [409, { error:'inteam' }]; if (Object.keys(mine.mem).length >= TEAM_MAX) return [409, { error:'full' }];
        addMember(mine, o, now); return [200, { ok:true, team:teamView(id, mine) }];
      }
      case 'kick': {
        const o = tgt(); if (!o || o === id) return [404, { error:'nomem' }];
        if (!(r === 'lead' || (r === 'dep' && role(mine, o) === 'mem'))) return [403, { error:'role' }];
        removeMember(mine, o, now, true); return [200, { ok:true, team:teamView(id, mine) }];
      }
      case 'deputy': case 'lead': {
        if (r !== 'lead') return [403, { error:'role' }]; const o = tgt(); if (!o || o === id) return [404, { error:'nomem' }];
        if (b.op === 'deputy') mine.dep = mine.dep === o ? '' : o; else { mine.lead = o; mine.dep = mine.dep === o ? id : mine.dep; }
        return [200, { ok:true, team:teamView(id, mine) }];
      }
      case 'invite': {
        if (!mine) return [409, { error:'noteam' }]; if (!mine.open && r === 'mem') return [403, { error:'role' }];
        const o = byCode(b.code), q = o && P(o); if (!q || !p.fr.includes(o)) return [404, { error:'nofriend' }]; if (q.team === mine.id) return [409, { error:'inteam' }];
        if (q.blk.includes(id)) return [200, { ok:true }];
        q.inv = q.inv.filter(v => v.t !== mine.id); q.inv.unshift({ t:mine.id, by:id, at:now }); q.inv = q.inv.slice(0, INV_MAX); return [200, { ok:true }];
      }
      case 'report': { const t = team(b.t); if (!t) return [404, { error:'none' }]; t.rep = t.rep || []; if (!t.rep.includes(id) && !t.mem[id]) t.rep.push(id); return [200, { ok:true }]; }
    }
    return [400, { error:'op' }];
  }

  /* ---------- requests: [status, body], or null when the path is not one of these ---------- */
  function handle(method, path, q, b, now){
    now = now || Date.now(); tick(now);
    const id = method === 'GET' ? q.id : b && b.id;
    if (!['/api/me', '/api/friend', '/api/team', '/api/teams', '/api/week', '/api/claim'].includes(path)) return null;
    if (!ID.test(id || '')) return [400, { error:'id' }];
    if (path === '/api/me'){ player(id, q.n); return [200, me(id, now)]; }
    player(id);
    if (method === 'POST' && path === '/api/friend') return friend(id, b);
    if (method === 'POST' && path === '/api/team') return teamOp(id, b, now);
    if (method === 'POST' && path === '/api/claim'){ const r = db.rewards[id] || []; delete db.rewards[id]; return [200, { gems:r.reduce((s, x) => s + x.g, 0), rew:r }]; }
    if (method === 'GET' && path === '/api/team'){ const t = TID.test(q.t || '') && team(q.t); return t ? [200, teamView(id, t)] : [404, { error:'none' }]; }
    if (method === 'GET' && path === '/api/teams'){
      const all = ranked(), f = fold(q.q || '');
      const rows = (f ? all.filter(t => fold(teamOut(t).name).includes(f)) : all.filter(t => t.xp > 0 || all.indexOf(t) < 50)).slice(0, 50).map(t => Object.assign(teamOut(t), { rank:t.xp > 0 ? all.indexOf(t) + 1 : 0 }));
      return [200, { rows, week:{ wk:weekOf(now), ends:weekStart(weekOf(now) + 1) }, prize:TEAMR }];
    }
    if (method === 'GET' && path === '/api/week'){
      const w = weekOf(now), all = Object.entries(db.scores).filter(([x, s]) => s.wk === w && s.wbest > 0 && (x === id || !sus(x))).sort((a, b) => b[1].wbest - a[1].wbest || (a[1].wat || 0) - (b[1].wat || 0));
      const rows = all.map(([x, s], i) => ({ rank:i + 1, code:(P(x) || player(x)).code, name:nameOf(x), v:s.wbest, cap:s.cap || '', me:x === id }));
      const top = rows.slice(0, 60), mine = rows.slice(60).find(r => r.me); if (mine) top.push(Object.assign(mine, { gap:true }));
      return [200, { rows:top, week:{ wk:w, ends:weekStart(w + 1) }, prize:SOLO }];
    }
    return [404, { error:'not found' }];
  }
  return { handle, onScore, tick, player, finish, weekOf, sus };
}
Object.assign(Social, { weekOf, weekStart, isRude, SOLO, TEAMR, TEAM_MAX, FRIEND_MAX, LOGOS, COLORS, CODE, codeFrom });
if (typeof module === 'object' && module.exports) module.exports = Social; else root.HooklySocial = Social;
})(typeof globalThis !== 'undefined' ? globalThis : this);
