// Localized Play Store images: 8 marketing screenshots (1080x1920, a headline over a framed game screen)
// and a feature graphic (1024x500) per language. Run: npm run store-images
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const duelShots = require('./store-duel-shots');
const ROOT = path.resolve(__dirname, '..'), PAGE = 'file://' + path.join(ROOT, 'www/index.html'), FONTS = 'file://' + path.join(ROOT, 'www/fonts/fonts.css');

// headline per screenshot and language; keep them short (two lines at most)
const CAP = {
  tr:['Nişan al, sektir,\nhepsini yakala!', 'Bossları yen,\nyeni haritayı aç', '25 harita,\ntek macera yolu', '2. Kaptan atışını\naynen tekrarlar!', 'Arkadaşlarınla\ncanlı düello', '3 günlük etkinlik,\nelmas ödülleri', 'Kaptanını seç,\nyem gücünü büyüt', 'Rastgele rakip,\ntek dokunuşla düello'],
  en:['Aim, bounce,\ncatch them all!', 'Beat the bosses,\nopen the next map', '25 maps,\none adventure road', 'A second captain\nrepeats your throws!', 'Live duels\nwith your friends', '3-day events,\ndiamond prizes', 'Pick a captain,\npower up your bait', 'Random rival,\none-tap duel'],
  es:['¡Apunta, rebota\ny atrápalos!', 'Vence a los jefes,\nabre el mapa', '25 mapas,\nuna gran aventura', '¡Un 2.º capitán\nrepite tus tiros!', 'Duelos en vivo\ncon tus amigos', 'Eventos de 3 días,\npremios en diamantes', 'Elige capitán,\nmejora tu cebo', 'Rival al azar,\nduelo con un toque'],
  pt:['Mire, quique e\npegue todos!', 'Vença os chefes,\nabra o mapa', '25 mapas,\numa grande aventura', 'Um 2º capitão\nrepete seus lances!', 'Duelos ao vivo\ncom seus amigos', 'Eventos de 3 dias,\nprêmios em diamantes', 'Escolha o capitão,\nfortaleça a isca', 'Rival aleatório,\nduelo com um toque'],
  de:['Zielen, abprallen,\nalle fangen!', 'Bosse besiegen,\nneue Karte öffnen', '25 Karten,\nein Abenteuerweg', 'Ein 2. Kapitän\nwiederholt deine Würfe!', 'Live-Duelle\nmit Freunden', '3-Tage-Events,\nDiamanten gewinnen', 'Kapitän wählen,\nKöder verstärken', 'Zufallsgegner,\nDuell per Tipp'],
  ar:['صوّب وارتدّ\nواصطدها كلها!', 'اهزم الزعماء\nوافتح الخريطة', '25 خريطة\nفي طريق مغامرة واحد', 'قبطان ثانٍ\nيكرر رمياتك!', 'مبارزات مباشرة\nمع أصدقائك', 'فعاليات لـ3 أيام\nوجوائز ألماس', 'اختر قبطانك\nوقوِّ طُعمك', 'خصم عشوائي\nمبارزة بلمسة'],
};
const TAG = { tr:'Topu fırlat · sektir · yakala', en:'Throw · bounce · catch', es:'Lanza · rebota · atrapa', pt:'Lance · quique · pegue', de:'Werfen · abprallen · fangen', ar:'ارمِ · ارتدّ · اصطد' };
const SUB = { tr:'At ve Kır', en:'Cast & Break', es:'Lanza y Rompe', pt:'Lança e Quebra', de:'Werfen & Brechen', ar:'ارمِ واكسر' };
// FEATURE_ONLY=1 npm run store-images  → only the feature graphics (fast; the screenshots stay as they are)
const FEATURE_ONLY = !!process.env.FEATURE_ONLY;
// APPLE=1 npm run store-images  → App Store iPhone 6.9" screenshots (1290x2796) in store/<lang>/ios/, from a taller phone screen
const APPLE = !!process.env.APPLE;
const SHOT = APPLE ? { W:1290, H:2796, vw:430, vh:932, dpr:2.5, capTop:110, capH:380, capFont:104, phTop:560, phW:1000, rad:84, border:10 }
  : { W:1080, H:1920, vw:390, vh:844, dpr:2, capTop:70, capH:250, capFont:82, phTop:360, phW:720, rad:64, border:8 };
// pages are opened from a file so the local fonts load (setContent leaves them on about:blank, where file:// fonts are blocked)
const TMP = path.join(require('os').tmpdir(), 'hookly-store-page.html');
const show = async (pg, html) => { fs.writeFileSync(TMP, html); await pg.goto('file://' + TMP); };
const BG = ['#d9edf2', '#e6e9f3', '#f3e6cc', '#fbeccb', '#e4eef3', '#efe7f6', '#f8e8ec', '#dcefe4'];

(async () => {
  const b = await chromium.launch({ args:['--allow-file-access-from-files'] }); const errs = [];
  const langs = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CAP);
  for (const lang of langs){
    const out = path.join(ROOT, 'store', lang, APPLE ? 'ios' : ''); fs.mkdirSync(out, { recursive:true });
    if (!FEATURE_ONLY){
    const p = await b.newPage({ viewport:{ width:SHOT.vw, height:SHOT.vh }, deviceScaleFactor:SHOT.dpr }); p.on('pageerror', e => errs.push(lang + ':' + e.message));
    const setup = async (w) => { await p.goto(PAGE + '#debug');
      await p.evaluate(([lang, w]) => { localStorage.clear(); localStorage.setItem('sekme-tut', '3'); localStorage.setItem('sekme-wseen', 'true'); localStorage.setItem('sekme-runs', '3'); localStorage.setItem('sekme-lang', JSON.stringify(lang)); localStorage.setItem('sekme-world', JSON.stringify(w));
        localStorage.setItem('sekme-coins', '12400'); localStorage.setItem('sekme-gems', '85'); localStorage.setItem('sekme-best', '96'); localStorage.setItem('sekme-maps', JSON.stringify(['space', 'dino', 'candy', 'arena', 'samurai', 'viking', 'egypt', 'castle']));
        localStorage.setItem('sekme-xp', JSON.stringify({ ali:600, kolomb:1400 })); localStorage.setItem('sekme-fishers', JSON.stringify({ own:['ali', 'kolomb', 'marti'], sel:'ali' }));
        const d = new Date(); localStorage.setItem('sekme-login', JSON.stringify({ last:Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), n:0 })); }, [lang, w]);
      await p.reload(); await p.waitForTimeout(1200); await p.addStyleTag({ content:'#toast,#midHint{display:none!important}' }); await p.evaluate(() => { const L = document.getElementById('layer'); L.replaceChildren(); L.hidden = true; L.classList.remove('pick'); const S = window.__sk.state(); S.phase = 'aim'; S.turn = 41; }); };
    const board = (rows, extra) => p.evaluate(([rows, extra]) => { const K = window.__sk, S = K.state(); S.blocks = []; S.rings = []; S.obs = []; S.turn = extra.turn || 34; S.balls = extra.balls || 28; S.fb.pw = null;
      ['split', 'split', 'bolt', 'fire', 'ricochet'].forEach(k => K.take(k)); const L = document.getElementById('layer'); L.replaceChildren(); L.hidden = true; L.classList.remove('pick');
      rows.forEach(([c, r, h, mod, x]) => S.blocks.push(Object.assign({ c, r, hp:Math.round(h * .8), max:h, type:'n', burn:0, flash:0, yo:0, xo:0, dead:false, dir:c % 2 ? 1 : -1, ph:c * 1.7 + r, v:(c + r) % 3 === 1 ? 1 : 0, mod, armor:mod === 'armor' }, x || {})));
      S.rings = [{ c:4, r:5, x:270, y:330, yo:0, pulled:false }]; S.obs = (extra.obs || []); S.phase = 'aim'; }, [rows, extra || {}]);
    const aim = async (fx, fy) => { const box = await p.locator('canvas').boundingBox(); await p.mouse.move(box.x + box.width * .5, box.y + box.height * .45); await p.mouse.down(); await p.mouse.move(box.x + box.width * fx, box.y + box.height * fy, { steps:6 }); await p.waitForTimeout(250); };
    const raw = [];
    // 1. the sea, aiming
    await setup('sea'); await board([[0, 0, 160], [1, 0, 220], [3, 0, 90, 'armor'], [4, 0, 180], [6, 0, 320], [0, 1, 70, 'heal'], [2, 1, 45], [3, 1, 95], [5, 1, 210, 'split'], [1, 2, 30], [4, 2, 22], [6, 2, 120, 'slide'], [2, 3, 16, null, { gold:true }], [5, 3, 60, null, { type:'bomb' }]], { obs:[{ c:1, r:5, kind:'amp', id:3, yo:0 }, { c:5, r:4, kind:'prism', id:4, yo:0 }] });
    await aim(.40, .72); raw.push(await p.screenshot()); await p.mouse.up();
    // 2. a boss in the castle, balls flying
    await setup('castle'); await board([[2, 0, 9000, null, { sz:2, boss:true }], [0, 0, 400, 'armor'], [5, 0, 310], [6, 1, 250, 'slide'], [0, 2, 330], [4, 2, 500, 'split'], [1, 3, 120], [6, 3, 180]], { turn:50, balls:60 });
    await p.evaluate(() => { window.__sk.shoot(64); for (let i = 0; i < 34; i++) window.__sk.tick(.033); }); await p.waitForTimeout(120); raw.push(await p.screenshot());
    // 3. the 25-map adventure road
    await setup('samurai'); await p.evaluate(() => window.__sk.worlds()); await p.waitForTimeout(1900); raw.push(await p.screenshot());
    // 4. the second captain joins the board and mirrors the throw
    await setup('sea'); await board([[0, 0, 140], [1, 0, 200], [2, 0, 90], [4, 0, 180], [5, 0, 260, 'armor'], [6, 0, 120], [0, 1, 60], [1, 1, 80, 'heal'], [3, 1, 70], [5, 1, 110], [6, 1, 90], [2, 2, 40], [4, 2, 55], [6, 2, 30, null, { gold:true }], [1, 3, 25], [3, 3, 35]], { turn:22, balls:24 });
    await p.evaluate(() => window.__sk.take('mate')); await p.waitForTimeout(1500);
    await p.evaluate(() => { window.__sk.shoot(62); for (let i = 0; i < 16; i++) window.__sk.tick(.033); }); await p.waitForTimeout(150); raw.push(await p.screenshot());
    // 5-6. a live duel with four players, then the podium
    { const d = await duelShots(b, lang, 'egypt', SHOT, async H => { await H.evaluate(() => { const L = document.getElementById('layer'); L.replaceChildren(); L.hidden = true; });
        await H.evaluate(([rows]) => { const K = window.__sk, S = K.state(); S.blocks = []; S.obs = [];
          rows.forEach(([c, r, h, mod]) => S.blocks.push({ c, r, hp:Math.round(h * .8), max:h, type:'n', burn:0, flash:0, yo:0, xo:0, dead:false, dir:c % 2 ? 1 : -1, ph:c * 1.7 + r, v:(c + r) % 3 === 1 ? 1 : 0, mod, armor:mod === 'armor' })); S.phase = 'aim'; },
          [[[0, 0, 70], [1, 0, 95], [3, 0, 60, 'armor'], [4, 0, 120], [6, 0, 85], [0, 1, 40], [2, 1, 55], [3, 1, 30], [5, 1, 75, 'split'], [1, 2, 25], [4, 2, 35], [6, 2, 20], [2, 3, 15]]]);
        const box = await H.locator('canvas').boundingBox(); await H.mouse.move(box.x + box.width * .5, box.y + box.height * .45); await H.mouse.down(); await H.mouse.move(box.x + box.width * .62, box.y + box.height * .74, { steps:6 }); await H.waitForTimeout(250); });
      raw.push(d.play); }
    // 6. the 3-day events: three goals in progress, each with its diamond prize and the countdown
    await setup('sea'); await p.evaluate(() => { const A = window.__sk.audit(); A.eventsNow().forEach((e, i) => { const [k, n] = A.EV_GOAL[e.id]; A.evProg(k, Math.max(1, Math.round(n * [.72, .4, .88][i])), false); }); document.getElementById('layer').hidden = true; window.__sk.profile('events'); });
    await p.waitForTimeout(900); await p.evaluate(() => { const c = document.querySelector('.profile .evclock'); if (c) c.scrollIntoView({ block:'start' }); }); await p.waitForTimeout(400); raw.push(await p.screenshot());
    // 7. captains and bait powers
    await setup('arena'); await p.evaluate(() => window.__sk.shopTab('fish')); await p.waitForTimeout(500); raw.push(await p.screenshot());
    // 8. random opponent: one tap and the game looks for a live rival (the address is a dead one, so it keeps looking)
    await setup('viking'); await p.evaluate(() => { localStorage.setItem('sekme-apiurl', '"http://127.0.0.1:9"'); }); await p.reload(); await p.waitForTimeout(1200); await p.addStyleTag({ content:'#toast,#midHint{display:none!important}' });
    await p.evaluate(() => { const L = document.getElementById('layer'); L.replaceChildren(); L.hidden = true; window.__sk.setHp(5, Date.now()); window.__sk.board(); document.querySelector('[data-tab=duel]').click(); });
    await p.waitForTimeout(700); await p.click('#dQuick'); await p.waitForTimeout(2600);
    raw.push(await p.screenshot());
    await p.close();
    // compose each screenshot: headline on a coloured ground, the game in a rounded phone frame
    const c = await b.newPage({ viewport:{ width:SHOT.W, height:SHOT.H } }); const phH = Math.round(SHOT.phW * SHOT.vh / SHOT.vw);
    for (let i = 0; i < raw.length; i++){
      const rtl = lang === 'ar', cap = CAP[lang][i].split('\n').map(s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')).join('<br>');
      await show(c, `<!doctype html><html dir="${rtl ? 'rtl' : 'ltr'}"><head><link rel="stylesheet" href="${FONTS}"><style>
        html,body{margin:0;width:${SHOT.W}px;height:${SHOT.H}px;overflow:hidden;background:${BG[i]}}
        .cap{position:absolute;left:70px;right:70px;top:${SHOT.capTop}px;height:${SHOT.capH}px;display:flex;align-items:center;justify-content:center;text-align:center;font:700 ${SHOT.capFont}px/1.08 'Fredoka','IBM Plex Sans Arabic',sans-serif;color:#1f1d1a;letter-spacing:-.01em}
        .ph{position:absolute;left:50%;top:${SHOT.phTop}px;transform:translateX(-50%);width:${SHOT.phW}px;height:${phH}px;border:${SHOT.border}px solid #1f1d1a;border-radius:${SHOT.rad}px;overflow:hidden;box-shadow:14px 18px 0 #1f1d1a;background:#ece6d9}
        .ph img{width:100%;height:100%;object-fit:cover;object-position:top}
        .dot{position:absolute;width:26px;height:26px;border-radius:50%;background:#ff48b0;border:5px solid #1f1d1a}
      </style></head><body><div class="cap">${cap}</div><div class="ph"><img src="data:image/png;base64,${raw[i].toString('base64')}"></div><i class="dot" style="left:84px;top:330px"></i><i class="dot" style="right:96px;top:300px;background:#ffd23f"></i></body></html>`);
      await c.evaluate(() => document.fonts.ready); await c.waitForTimeout(150);
      await c.screenshot({ path:path.join(out, `screenshot-${i + 1}.png`) });
    }
    await c.close();
    // foldables (Play only): Play asks for 1:1 and 4:3 (unfolded) and 10:16 (outer screen); several phones side by side on the wide ones
    const FOLD = APPLE ? [] : [['fold-1x1.png', 1800, 1800, [0, 4], 0], ['fold-4x3.png', 2048, 1536, [2, 3, 5], 2], ['fold-10x16.png', 1200, 1920, [1], 1]];
    for (const [name, W, H, idx, ci] of FOLD){
      const f = await b.newPage({ viewport:{ width:W, height:H } }), rtl = lang === 'ar', cap = CAP[lang][ci].replace('\n', ' ').replace(/&/g, '&amp;').replace(/</g, '&lt;');
      const ph = Math.round(H - 420), pw = Math.round(ph * 390 / 844);
      await show(f, `<!doctype html><html dir="${rtl ? 'rtl' : 'ltr'}"><head><link rel="stylesheet" href="${FONTS}"><style>
        html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:${BG[ci]}}
        .cap{position:absolute;left:60px;right:60px;top:50px;height:230px;display:flex;align-items:center;justify-content:center;text-align:center;font:700 ${idx.length > 1 ? 84 : 78}px/1.08 'Fredoka','IBM Plex Sans Arabic',sans-serif;color:#1f1d1a}
        .row{position:absolute;left:0;right:0;top:320px;display:flex;justify-content:center;gap:70px;direction:ltr}
        .ph{width:${pw}px;height:${ph}px;border:8px solid #1f1d1a;border-radius:56px;overflow:hidden;box-shadow:14px 18px 0 #1f1d1a;background:#ece6d9}
        .ph img{width:100%;height:100%;object-fit:cover;object-position:top}
      </style></head><body><div class="cap">${cap}</div><div class="row">${idx.map(i => `<div class="ph"><img src="data:image/png;base64,${raw[i].toString('base64')}"></div>`).join('')}</div></body></html>`);
      await f.evaluate(() => document.fonts.ready); await f.waitForTimeout(150); await f.screenshot({ path:path.join(out, name) }); await f.close();
    }
    }
    if (APPLE){ console.log('done', lang, 'ios'); continue; }   // the App Store has no feature graphic
    // feature graphic: the icon, the name, the store subtitle and the line over a parade of creatures
    const g = await b.newPage({ viewport:{ width:1024, height:500 } });
    await g.goto(PAGE + '#debug'); await g.evaluate(l => { localStorage.setItem('sekme-tut', '3'); localStorage.setItem('sekme-lang', JSON.stringify(l)); localStorage.setItem('sekme-login', JSON.stringify({ last:1e9, n:0 })); }, lang); await g.reload(); await g.waitForTimeout(900);
    const ICON = 'data:image/png;base64,' + fs.readFileSync(path.join(ROOT, 'store/logo-notext.png')).toString('base64');
    await g.evaluate(([tag, sub, icon, rtl]) => { document.getAnimations().forEach(a => a.cancel());
      const art = window.__sk.art(), pick = [['sea', 21], ['castle', 14], ['samurai', 3], ['space', 0], ['arena', 6], ['candy', 1], ['viking', 6], ['egypt', 4], ['dino', 9], ['arcane', 13]];
      [...document.body.children].forEach(c => { if (c.tagName !== 'SCRIPT') c.style.display = 'none'; });
      const box = document.createElement('div'); box.style.cssText = 'position:fixed;inset:0;background:#ece6d9;overflow:hidden';
      const sea = document.createElement('div'); sea.style.cssText = 'position:absolute;left:0;right:0;bottom:0;height:120px;background:linear-gradient(#5ec4c4,#0078bf);border-top:6px solid #1f1d1a'; box.appendChild(sea);
      const spots = [[10, 20, 150], [40, 200, 130], [0, 340, 140], [880, 10, 140], [900, 180, 120], [870, 330, 150], [250, 372, 112], [420, 384, 104], [580, 376, 108], [730, 380, 104]];
      pick.forEach(([m, i], k) => { const a = art.find(x => x.m === m); if (!a) return; const im = document.createElement('img'); im.src = a.sp[i].img; const [x, y, s] = spots[k];
        im.style.cssText = `position:absolute;width:${s}px;height:${s}px;left:${x}px;top:${y}px;transform:rotate(${(k % 2 ? 7 : -7)}deg)`; box.appendChild(im); });
      const mid = document.createElement('div'); mid.dir = 'ltr'; mid.style.cssText = 'position:absolute;left:50%;top:50%;width:max-content;transform:translate(-50%,-62%);display:flex;align-items:center;gap:30px;background:#f8f3e9;border:6px solid #1f1d1a;border-radius:40px;box-shadow:10px 12px 0 #1f1d1a;padding:26px 50px 26px 30px';
      const lg = document.createElement('img'); lg.src = icon; lg.style.cssText = 'width:204px;height:204px;border-radius:46px;border:6px solid #1f1d1a;box-shadow:8px 10px 0 #1f1d1a;display:block;object-fit:cover'; mid.appendChild(lg);
      const col = document.createElement('div'); col.style.cssText = 'display:flex;flex-direction:column;gap:6px;max-width:440px';
      const nm = document.createElement('div'); nm.textContent = 'Hookly'; nm.style.cssText = "font:700 104px/0.95 'Fredoka',sans-serif;color:#ffd23f;-webkit-text-stroke:7px #1f1d1a;paint-order:stroke fill;text-shadow:6px 7px 0 #0078bf;letter-spacing:.01em"; col.appendChild(nm);
      const sb = document.createElement('div'); sb.textContent = sub; if (rtl) sb.dir = 'rtl'; sb.style.cssText = "font:700 44px/1.1 'Fredoka','IBM Plex Sans Arabic',sans-serif;color:#0078bf;margin-top:6px"; col.appendChild(sb);
      const tg = document.createElement('div'); tg.textContent = tag; if (rtl) tg.dir = 'rtl'; tg.style.cssText = "font:600 26px/1.2 'Fredoka','IBM Plex Sans Arabic',sans-serif;color:#1f1d1a;opacity:.8"; col.appendChild(tg);
      mid.appendChild(col); box.appendChild(mid); document.body.appendChild(box); }, [TAG[lang], SUB[lang], ICON, lang === 'ar']);
    await g.evaluate(() => document.fonts.ready); await g.waitForTimeout(500); await g.screenshot({ path:path.join(out, 'feature-graphic.png') }); await g.close();
    console.log('done', lang);
  }
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
