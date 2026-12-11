// Friends, teams and the weekly rewards (server/social.js), run directly with a clock the test moves.
const Social = require('../server/social.js');
const check = (ok, msg) => { if (!ok){ console.log('FAIL ' + msg); process.exitCode = 1; } else console.log('ok   ' + msg); };
const DAY = 864e5, db = { scores:{} }; let n = 0; const S = Social(db, { rnd:() => 't' + String(++n).padStart(7, '0') });
const W = Social.weekOf(Date.UTC(2026, 11, 7, 12)), MON = Social.weekStart(W);   // Monday 7 December 2026
let now = MON + 3600e3;
const id = k => k.repeat(20).slice(0, 20), [A, B, C, D, E] = ['a', 'b', 'c', 'd', 'e'].map(id);
const call = (m, p, x) => S.handle(m, p, m === 'GET' ? x : null, m === 'GET' ? null : x, now);
const me = (who, nm) => call('GET', '/api/me', { id:who, n:nm })[1];
const score = (who, name, row) => { const old = db.scores[who], r = { name, at:now }; S.onScore(who, r, old, row, now); db.scores[who] = r; };

check(new Date(MON + 3 * 3.6e6).toISOString() === '2026-12-07T00:00:00.000Z', 'hafta pazartesi 00:00 Türkiye saatinde başlar');
const ma = me(A, 'Ali'), mb = me(B, 'Bora'); me(C, 'Cem'); me(D, 'Deniz'); me(E, 'Ece');
check(/^[A-Z2-9]{8}$/.test(ma.code) && ma.code !== mb.code && !ma.code.includes(A.slice(0, 4)), 'herkesin 8 haneli açık arkadaş kodu var');
const code = w => db.players[w].code;
// friends
check(call('POST', '/api/friend', { id:A, op:'add', code:code(B) })[1].sent, 'arkadaşlık isteği gider');
check(me(B).rin[0].name === 'Ali', 'istek karşı tarafta görünür');
call('POST', '/api/friend', { id:B, op:'accept', code:code(A) });
check(me(A).fr.length === 1 && me(B).fr[0].name === 'Ali', 'kabul edilince iki taraf da arkadaş');
call('POST', '/api/friend', { id:C, op:'add', code:code(A) }); call('POST', '/api/friend', { id:A, op:'add', code:code(C) });
check(me(A).fr.length === 2 && !me(A).rin.length, 'karşılıklı istek kendiliğinden arkadaşlık olur');
call('POST', '/api/friend', { id:D, op:'add', code:code(A) }); call('POST', '/api/friend', { id:A, op:'block', code:code(D) });
check(!me(A).rin.length && call('POST', '/api/friend', { id:D, op:'add', code:code(A) })[0] === 403, 'engellenen kişi tekrar istek atamaz');
check(call('POST', '/api/friend', { id:A, op:'add', code:'ZZZZZZZZ' })[0] === 404, 'olmayan kod 404');
// teams
let r = call('POST', '/api/team', { id:A, op:'create', name:'Kral Balıkçılar', desc:'Her gün oynarız', logo:[3, 2], open:false });
const T1 = r[1].team.id; check(r[0] === 200 && r[1].team.role === 'lead' && r[1].team.n === 1, 'takım kurulur, kurucu lider olur');
check(call('POST', '/api/team', { id:B, op:'create', name:'kral  BALIKÇILAR' })[1].error === 'taken', 'takım adları benzersiz');
check(call('POST', '/api/team', { id:B, op:'create', name:'Siktir FC' })[1].error === 'rude', 'küfürlü takım adı reddedilir');
check(call('POST', '/api/team', { id:B, op:'join', t:T1 })[1].pending, 'kapalı takıma katılma isteği onay bekler');
check(call('GET', '/api/team', { id:A, t:T1 })[1].req.length === 1 && !call('GET', '/api/team', { id:C, t:T1 })[1].req.length, 'istekleri yalnız lider/yardımcı görür');
call('POST', '/api/team', { id:A, op:'approve', code:code(B) });
check(db.players[B].team === T1, 'lider onaylayınca üye olur');
call('POST', '/api/team', { id:A, op:'deputy', code:code(B) });
check(call('GET', '/api/team', { id:A, t:T1 })[1].mem.find(m => m.name === 'Bora').role === 'dep', 'yardımcı atanır');
check(call('POST', '/api/team', { id:A, op:'invite', code:code(C) })[0] === 200 && me(C).inv[0].by === 'Ali', 'arkadaş takıma davet edilir');
check(call('POST', '/api/team', { id:A, op:'invite', code:code(E) })[1].error === 'nofriend', 'arkadaş olmayan davet edilemez');
call('POST', '/api/team', { id:C, op:'accept', t:T1 });
check(db.players[C].team === T1 && !me(C).inv.length, 'davet kabul edilince kapalı takıma doğrudan girilir');
check(call('POST', '/api/team', { id:B, op:'kick', code:code(A) })[0] === 403, 'yardımcı lideri atamaz');
// XP of the week counts for the team from the moment the player is in it
score(A, 'Ali', { wk:W, wbest:120, wxp:400 }); score(B, 'Bora', { wk:W, wbest:90, wxp:300 });
check(db.teams[T1].xp === 700, 'üyelerin haftalık XP\'si takıma eklenir');
now += 60e3; score(B, 'Bora', { wk:W, wbest:95, wxp:999999 });
check(db.scores[B].wxp < 2000 && db.scores[B].wbest === 95, 'XP bir anda uçamaz (hız sınırı), haftalık rekor yükselir');
score(E, 'Ece', { wk:W, wbest:99999, wxp:0 });
check(db.scores[E].wbest === 3000, 'akıl dışı tur skoru sınırlanır');
// leaving: the leader's place goes to the deputy, and there is a day before joining another team
now += 3600e3; call('POST', '/api/team', { id:A, op:'leave' });
check(db.teams[T1].lead === B && db.players[A].team === '', 'lider ayrılınca yardımcı lider olur');
check(call('POST', '/api/team', { id:A, op:'create', name:'Yeni Takım' })[1].error === 'cool', 'ayrılan oyuncu 24 saat takıma giremez');
now += DAY + 1; r = call('POST', '/api/team', { id:A, op:'create', name:'Yeni Takım', open:true }); const T2 = r[1].team.id;
check(r[0] === 200, '24 saat sonra yeni takım kurulabilir');
check(call('POST', '/api/team', { id:D, op:'join', t:T2 })[1].team.n === 2, 'açık takıma doğrudan girilir');
// the week turns over: solo top 10 and the members of the top 3 teams who stayed 3 days and played
now += 3600e3; score(D, 'Deniz', { wk:W, wbest:10, wxp:200 }); score(A, 'Ali', { wk:W, wbest:120, wxp:800 });
now = Social.weekStart(W + 1) - DAY; call('POST', '/api/team', { id:E, op:'join', t:T2 }); now += 60e3; score(E, 'Ece', { wk:W, wbest:3000, wxp:300 });
const xpT1 = db.teams[T1].xp, xpT2 = db.teams[T2].xp;
now = Social.weekStart(W + 1) + 1000; S.tick(now);
const ra = me(A).rew, rb = me(B).rew, rc = me(C).rew, rd = me(D).rew, re = me(E).rew;
check(re.some(x => x.k === 'solo' && x.rank === 1 && x.g === 100) && ra.some(x => x.k === 'solo' && x.rank === 2 && x.g === 75), 'haftanın 1.si 100, 2.si 75 elmas alır');
check(rd.some(x => x.k === 'solo' && x.g === 20), '4-10. sıra 20 elmas alır');
const first = xpT1 >= xpT2 ? B : D;
check(xpT1 > 0 && xpT2 > 0 && (first === B ? rb : rd).some(x => x.k === 'team' && x.rank === 1 && x.g === 50), 'birinci takımın üyesi 50 elmas alır');
check(!rc.some(x => x.k === 'team'), 'haftada XP katkısı olmayan üye takım ödülü almaz');
check(rd.some(x => x.k === 'team') && !re.some(x => x.k === 'team'), 'takıma son 3 günde giren üye takım ödülü almaz');
check(db.teams[T1].xp === 0 && db.week.last && db.week.last.solo[0].name === 'Ece', 'yeni haftada takım XP\'si sıfırlanır, geçen haftanın özeti kalır');
const cl = call('POST', '/api/claim', { id:A })[1];
check(cl.gems === ra.reduce((s, x) => s + x.g, 0) && !me(A).rew.length && call('POST', '/api/claim', { id:A })[1].gems === 0, 'ödül bir kez alınır');
// the last member leaving closes the team and frees its name
call('POST', '/api/team', { id:D, op:'leave' }); call('POST', '/api/team', { id:A, op:'leave' });
call('POST', '/api/team', { id:E, op:'leave' });
check(!db.teams[T2] && !db.tnames.yenitakim, 'son üye çıkınca takım kapanır, adı boşa çıkar');
check(S.handle('GET', '/api/week', { id:'kısa' }, null, now)[0] === 400 && S.handle('GET', '/api/scores', {}, null, now) === null, 'geçersiz kimlik reddedilir, başka yollar karışmaz');
