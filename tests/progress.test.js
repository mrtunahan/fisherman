// Rods and hearts, time attack, the map road with its bosses, map difficulty, the profile and the warrior wording.
const path = require('path'), fsx = require('fs'); const PAGE = 'file://' + path.resolve(__dirname, '../www/index.html'); fsx.mkdirSync(path.join(__dirname, 'out'), { recursive:true }); process.chdir(path.join(__dirname, 'out'));
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args:['--allow-file-access-from-files'] }); const errs = []; const p = await b.newPage({ viewport:{ width:390, height:844 } }); p.on('pageerror', e => errs.push(e.message));
  await p.goto(PAGE + '#debug');
  await p.evaluate(() => { localStorage.clear(); ['sekme-tut:3', 'sekme-wseen:true', 'sekme-runs:3', 'sekme-lang:"tr"', 'sekme-paytest:1'].forEach(x => { const i = x.indexOf(':'); localStorage.setItem(x.slice(0, i), x.slice(i + 1)); }); const d = new Date(); localStorage.setItem('sekme-login', JSON.stringify({ last:Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), n:0 })); });
  await p.reload(); await p.waitForTimeout(800);
  const r = await p.evaluate(async () => { const K = window.__sk, A = K.audit(), o = {};
    const run = () => { const S = K.state(); let n = 0; while (S.phase === 'fire' && n++ < 4000) K.tick(.033); return n; };
    // rods: browsing is free, a run needs a rod to start and uses it up when it ends (its 3 hearts gone), a run has 3 hearts
    K.setHp(3, Date.now()); K.newGame('free', true); let S = K.state(); document.getElementById('layer').hidden = true;
    o.rods0 = K.hp().n; o.hearts = S.hearts; K.shoot(80); o.rods1 = K.hp().n; run(); S.phase = 'aim'; K.shoot(80); o.rods2 = K.hp().n; run(); K.over(); o.rods3 = K.hp().n; K.over(); o.rods4 = K.hp().n;
    K.setHp(0, Date.now()); K.newGame('free', true); S = K.state(); document.getElementById('layer').hidden = true; K.shoot(80); o.noRod = [S.phase, document.querySelector('#layer [data-nav]')?.dataset.nav];
    // time attack
    K.setHp(3, Date.now()); document.getElementById('layer').hidden = true; K.mode('time'); S = K.state(); document.getElementById('layer').hidden = true;
    o.ta0 = [S.mode, S.timeLeft]; K.shoot(80); run(); o.taRod = K.hp().n;
    const t1 = S.timeLeft;
    S.blocks = []; S.obs = [{ c:3, r:5, kind:'clock', id:77, yo:0 }]; S.phase = 'aim'; S.balls = 1; S.launchX = 210; K.shoot(90 - .001); const ran = run(); o.clock = Math.round((S.timeLeft - t1 + ran * .033) * 10) / 10; o.clockGone = !S.obs.some(x => x.kind === 'clock');
    S.broken = 17; S.phase = 'aim'; for (let i = 0; i < 400 && S.phase !== 'over'; i++) K.tick(.5); o.taOver = [S.phase, document.querySelector('#layer .big')?.textContent]; o.taEnd = K.hp().n;
    // map road: a boss every 10 rounds on the sea, the third opens nothing (arcane is open anyway); arcane's three open space
    K.mode('free'); K.setWorld('arcane'); K.newGame('free', true); S = K.state(); document.getElementById('layer').hidden = true;
    o.spaceBefore = A.isOpen('space'); o.mapK = [A.mapK()];
    for (const t of [9, 19, 29]){ S.turn = t; S.blocks = []; S.paid = true; A.nextTurn(); document.getElementById('layer').hidden = true; S.phase = 'aim'; const B = S.blocks.find(x => x.boss); o['boss' + (t + 1)] = B ? B.k : 0; if (B){ B.hp = 1; A.hitBlock(B, { n:0, walls:0 }); } }
    o.spaceAfter = A.isOpen('space'); o.arcaneDown = A.bossesDown('arcane');
    S.turn = 14; S.blocks = []; A.nextTurn(); document.getElementById('layer').hidden = true; o.noBoss15 = !S.blocks.some(x => x.boss);
    K.setWorld('castle'); K.newGame('free', true); o.mapK.push(A.mapK());
    // reinforce past the cap speaks of power; human maps speak of warriors
    K.setWorld('arena'); o.words = [A.T('r_species'), A.T('aq_h')]; K.setWorld('sea'); o.wordsSea = A.T('r_species');
    return o; });
  await p.waitForTimeout(3500);
  // map screen, map card and profile
  await p.evaluate(() => { document.getElementById('layer').hidden = true; window.__sk.state().phase = 'aim'; }); await p.click('#mapBtn'); await p.waitForTimeout(1600);
  const road = await p.evaluate(() => ({ tiles:document.querySelectorAll('#atlas .rn').length, locked:document.querySelectorAll('#atlas .rn.lock').length, soonN:document.querySelectorAll('#atlas .rn.soon').length, theme:getComputedStyle(document.getElementById('atlas')).getPropertyValue('--c').trim(), name:document.body.style.getPropertyValue('--mc'), path:!!document.querySelector('.rp1').getAttribute('d') }));
  await p.click('.rb[data-w="volcano"]'); await p.waitForTimeout(300); road.soon = await p.evaluate(() => !!document.querySelector('.mcard') && /11 \/ 25/.test(document.querySelector('.mc-tag').textContent)); await p.evaluate(() => document.querySelector('.mcard')?.remove());
  await p.click('.rb[data-w="arcane"]'); await p.waitForTimeout(400);
  road.card = await p.evaluate(() => ({ tag:document.querySelector('.mc-tag').textContent, name:document.querySelector('.mc-body h2').textContent, next:document.querySelector('.mc-body p')?.textContent }));
  await p.click('.mc-go'); await p.waitForTimeout(500); road.after = await p.evaluate(() => ({ atlas:!!document.getElementById('atlas'), world:window.__sk.state().world }));
  await p.click('#profBtn'); await p.waitForTimeout(600);
  const prof = await p.evaluate(() => ({ tabs:[...document.querySelectorAll('.pftabs button')].map(b => b.dataset.tab).join(), rods:document.querySelectorAll('.pfrods svg.rod').length, dex:document.querySelectorAll('.pfgrid .pfc').length }));
  await p.screenshot({ path:'pr_profile.png' });
  const check = (ok, msg) => { if (!ok){ console.log('FAIL ' + msg + ' ' + JSON.stringify({ r, road, prof })); process.exitCode = 1; } else console.log('ok   ' + msg); };
  check(r.rods0 === 3 && r.rods1 === 3 && r.rods2 === 3 && r.rods3 === 2 && r.rods4 === 2 && r.hearts === 3, 'Oyun sürerken olta düşmez, oyun bitince 1 olta düşer (bir kez); oyunda 3 kalp');
  check(r.noRod[1] === 'hearts', 'Olta yoksa atış olta ekranını açar');
  check(r.ta0[0] === 'time' && r.ta0[1] === 180 && r.taRod === 3 && r.taEnd === 2, 'Zamana karşı 180 sn ile başlar, süre bitince 1 olta harcar');
  check(r.clock === 5 && r.clockGone, 'Tahtadaki saat +5 sn verir ve kaybolur');
  check(r.taOver[0] === 'over' && r.taOver[1] === '17', 'Süre bitince oyun biter, skor yakalanan sayısıdır');
  check(r.boss10 === 1 && r.boss20 === 2 && r.boss30 === 3 && r.noBoss15, 'Arcane: 10, 20, 30. turlarda 1., 2., 3. boss; arada boss yok');
  check(!r.spaceBefore && r.spaceAfter && r.arcaneDown === 3, 'Arcane’in 3 bossu yenilince Uzay açılır');
  check(r.mapK[0] === 1 && r.mapK[1] === 2, 'Harita zorluğu: Arcane ×1, Kale ×2');
  check(r.words[0] === 'Savaşçı' && r.words[1] === 'Savaşçı Defteri' && r.wordsSea === 'Tür', 'Arena Havuzu savaşçı diliyle konuşur');
  check(road.tiles === 25 && road.locked >= 22 && road.soonN === 0 && road.soon && road.name && road.path, 'Harita yolu: 25 durak, açılmayanlar kilitli, 25 harita oynanır, Lav Gölü kartı açılır, yol çizili');
  check(road.card.tag === 'HARİTA 02 / 25' && road.card.name === 'Büyülü Göl' && /Yıldız Denizi/.test(road.card.next || '') && !road.after.atlas && road.after.world === 'arcane', 'Harita kartı: numara, ad, sonraki harita; Oyuna gir haritayı başlatır');
  check(prof.tabs === 'dex,caps,skins,badges,quests,events' && prof.rods === 3 && prof.dex === 25, 'Profil: 6 alt sekme, 3 olta, 25 koleksiyon');
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
