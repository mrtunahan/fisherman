// Localized Play Store images: 4 phone screenshots (1080x1920) and a feature graphic (1024x500) per language.
const path = require('path'); const PAGE = 'file://' + path.resolve(__dirname, '../www/index.html');
const { chromium } = require('playwright');
const fs = require('fs');
const TAG = { tr:'Oltanı at · sektir · hepsini yakala', en:'Cast · bounce · catch them all', es:'Lanza · rebota · atrápalos a todos', pt:'Lance · quique · pegue todos', de:'Werfen · abprallen · alle fangen', ar:'ارمِ · ارتدّ · اصطدها كلها' };
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const lang of Object.keys(TAG)){
    const out = path.resolve(__dirname, '../store', lang); fs.mkdirSync(out, { recursive:true });
    const p = await b.newPage({ viewport:{ width:405, height:720 }, deviceScaleFactor:1080 / 405 }); p.on('pageerror', e => errs.push(lang + ':' + e.message));
    const setup = async (w, extra) => { await p.goto(PAGE + '#debug');
      await p.evaluate(([lang, w]) => { localStorage.clear(); localStorage.setItem('sekme-tut', '3'); localStorage.setItem('sekme-wseen', 'true'); localStorage.setItem('sekme-lang', JSON.stringify(lang)); localStorage.setItem('sekme-world', JSON.stringify(w)); localStorage.setItem('sekme-coins', '4250'); localStorage.setItem('sekme-gems', '120'); localStorage.setItem('sekme-best', '41'); localStorage.setItem('sekme-best-space', '27'); localStorage.setItem('sekme-maps', '["space","dino","candy"]'); localStorage.setItem('sekme-mapseen', '["sea","arcane","space","dino","candy"]'); localStorage.setItem('sekme-badges', JSON.stringify(['t10','t25','t50','t100','t200','c100','c1000','c10000','k10','k25','g10','dexs','dexa','both','boss','maps','s3','s7','top'])); const d = new Date(); localStorage.setItem('sekme-login', JSON.stringify({ last:Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), n:0 })); if (w === 'space') localStorage.setItem('sekme-skins', JSON.stringify({ own:['def', 'fire'], sel:'fire' })); }, [lang, w]);
      await p.reload(); await p.waitForTimeout(1400); await p.evaluate(() => { document.getElementById('layer').hidden = true; window.__sk.state().phase = 'aim'; }); };
    const board = (rows) => p.evaluate(rows => { const S = window.__sk.state(); S.blocks = []; S.rings = []; S.obs = []; S.turn = 34; S.balls = 21; S.cards = { split:2, ricochet:1 };
      rows.forEach(([c, r, h, mod, x]) => S.blocks.push(Object.assign({ c, r, hp:h, max:h, type:'n', burn:0, flash:0, yo:0, dead:false, dir:c % 2 ? 1 : -1, ph:c * 1.7 + r, v:(c + r) % 3 === 1 ? 1 : 0, mod, armor:mod === 'armor' }, x || {})));
      S.rings.push({ c:4, r:5, x:270, y:330, yo:0, pulled:false }); S.obs = [{ c:1, r:5, kind:'bump', id:3, yo:0 }, { c:5, r:4, kind:'stone', id:4, yo:0 }]; window.__sk.state().phase = 'aim'; }, rows);
    const aim = async (fx, fy) => { const box = await p.locator('canvas').boundingBox(); await p.mouse.move(box.x + box.width * .5, box.y + box.height * .45); await p.mouse.down(); await p.mouse.move(box.x + box.width * fx, box.y + box.height * fy, { steps:5 }); await p.waitForTimeout(250); };
    // 1. the sea, aiming
    await setup('sea'); await board([[0, 0, 22], [1, 0, 30], [3, 0, 14, 'armor'], [4, 0, 26], [6, 0, 45], [0, 1, 12, 'heal'], [2, 1, 8], [3, 1, 15], [5, 1, 33, 'split'], [1, 2, 9], [4, 2, 4], [6, 2, 18, 'slide'], [2, 3, 6], [5, 3, 11]]);
    await aim(.40, .7); await p.screenshot({ path:out + '/screenshot-1.png' }); await p.mouse.up();
    // 2. a boss in space, balls flying
    await setup('space'); await board([[2, 0, 860, null, { sz:2, boss:true }], [0, 0, 40, 'armor'], [5, 0, 31], [6, 1, 25, 'slide'], [0, 2, 33], [4, 2, 50, 'split'], [1, 3, 12], [6, 3, 18]]);
    await p.evaluate(() => { window.__sk.shoot(62); for (let i = 0; i < 30; i++) window.__sk.tick(.033); }); await p.waitForTimeout(80); await p.screenshot({ path:out + '/screenshot-2.png' });
    // 3. candy land, aiming
    await setup('candy'); await board([[0, 0, 60], [2, 0, 120], [3, 0, 31], [5, 0, 250], [1, 1, 18], [4, 1, 75, 'armor'], [6, 1, 9], [0, 2, 33], [3, 2, 14, 'heal'], [5, 2, 7], [2, 3, 40], [6, 3, 22]]);
    await aim(.62, .72); await p.screenshot({ path:out + '/screenshot-3.png' }); await p.mouse.up();
    // 4. the maps screen
    await setup('dino'); await p.evaluate(() => window.__sk.worlds()); await p.waitForTimeout(500); await p.screenshot({ path:out + '/screenshot-4.png' });
    // feature graphic with the logo and a translated line
    const g = await b.newPage({ viewport:{ width:1024, height:500 } });
    await g.goto(PAGE); await g.evaluate(l => { localStorage.setItem('sekme-tut', '3'); localStorage.setItem('sekme-lang', JSON.stringify(l)); localStorage.setItem('sekme-login', JSON.stringify({ last:1e9, n:0 })); }, lang); await g.reload(); await g.waitForTimeout(1500);
    await g.evaluate(tag => { document.getAnimations().forEach(a => a.cancel()); const br = document.getElementById('brand'); [...document.body.children].forEach(c => { if (c.tagName !== 'SCRIPT') c.style.display = 'none'; });
      const box = document.createElement('div'); box.style.cssText = 'position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:58px;background:#e9e7e0';
      br.style.fontSize = '170px'; box.appendChild(br); br.querySelector('.line').style.clipPath = 'none';
      const t = document.createElement('div'); t.textContent = tag; t.style.cssText = "font:600 30px 'IBM Plex Mono','IBM Plex Sans Arabic',monospace;color:#1f1d1a;text-transform:uppercase;letter-spacing:.06em"; box.appendChild(t); document.body.appendChild(box); document.documentElement.style.padding = '0'; }, TAG[lang]);
    await g.waitForTimeout(400); await g.screenshot({ path:out + '/feature-graphic.png' }); await g.close(); await p.close();
    console.log('done', lang);
  }
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
