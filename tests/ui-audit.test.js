// UI/UX audit: every screen, several sizes and languages; overflow, clipping, tap targets, names, contrast, tiny text.
const path = require('path'), fsx = require('fs'); const PAGE = 'file://' + path.resolve(__dirname, '../www/index.html'); fsx.mkdirSync(path.join(__dirname, 'out'), { recursive:true }); process.chdir(path.join(__dirname, 'out'));
const { chromium } = require('playwright'); const fs = require('fs');
const SIZES = [[320, 568], [360, 740], [390, 844], [412, 915], [768, 1024], [1366, 768]];
const LANGS = ['tr', 'de', 'ar'];
const SCREENS = [
  ['main', null], ['maps', 'window.__sk.worlds()'], ['shop_up', "window.__sk.shopTab('up')"], ['shop_fish', "window.__sk.shopTab('fish')"], ['shop_skin', "window.__sk.shopTab('skin')"], ['shop_gems', "window.__sk.shopTab('gems')"],
  ['board', 'window.__sk.board()'], ['time', "window.__sk.board(); document.querySelector('[data-tab=time]').click()"], ['duel', "window.__sk.board(); document.querySelector('[data-tab=duel]').click()"], ['profile', "document.getElementById('profBtn').click()"], ['pf_badges', "document.getElementById('profBtn').click(); document.querySelector('.pftabs [data-tab=badges]').click()"], ['pf_quests', "document.getElementById('profBtn').click(); document.querySelector('.pftabs [data-tab=quests]').click()"],
  ['settings', 'window.__sk.settings()'], ['guide', 'window.__sk.guide()'], ['hearts', 'window.__sk.hearts()'], ['login', 'window.__sk.login(true)'], ['aqua', "window.__sk.aquarium('sea')"],
  ['cards', 'window.__sk.offer()'], ['ad', 'window.__sk.ad()'], ['over', 'window.__sk.over()'],
];
const audit = () => {
  const out = { hscroll:document.documentElement.scrollWidth > innerWidth + 1, clipped:[], outside:[], small:[], noname:[], contrast:[], tiny:[] };
  const vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05 && !e.closest('[hidden]'); };
  const name = e => (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : '') + ' "' + (e.textContent || '').trim().slice(0, 26) + '"';
  const sheet = document.querySelector('#layer:not([hidden]) > .sheet'), sr = sheet && sheet.getBoundingClientRect();
  const lum = c => { const m = c.match(/[\d.]+/g); if (!m) return null; const [r, g, b] = m.slice(0, 3).map(v => { v = v / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return { L:.2126 * r + .7152 * g + .0722 * b, a:m[3] == null ? 1 : +m[3] }; };
  const bgOf = e => { for (let n = e; n; n = n.parentElement){ const c = getComputedStyle(n).backgroundColor, l = lum(c); if (l && l.a > .5) return l.L; } return lum('rgb(242,240,234)').L; };
  document.querySelectorAll('body *').forEach(e => {
    if (!vis(e) || e.closest('svg') || e.tagName === 'CANVAS' || e.tagName === 'SCRIPT') return;
    const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (own && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 4) && /hidden|clip/.test(cs.overflow + cs.overflowX + cs.textOverflow) && cs.overflowY !== 'auto') out.clipped.push(name(e));
    if (sr && sheet.contains(e) && e !== sheet && (r.right > sr.right + 3 || r.left < sr.left - 3)) out.outside.push(name(e) + ` x:${Math.round(r.left)}-${Math.round(r.right)} sheet:${Math.round(sr.left)}-${Math.round(sr.right)}`);
    const inter = e.matches('button, a[href], input, select, [role=button]');
    if (inter && !e.disabled){ if ((r.width < 40 || r.height < 36) && !e.closest('.deck')) out.small.push(name(e) + ` ${Math.round(r.width)}x${Math.round(r.height)}`);
      const nm = (e.getAttribute('aria-label') || e.title || e.textContent || e.placeholder || '').trim() || (e.querySelector('img[alt]:not([alt=""])') ? 'img' : ''); if (!nm) out.noname.push(name(e)); }
    if (own){ const fs = parseFloat(cs.fontSize); if (fs < 10) out.tiny.push(name(e) + ' ' + fs + 'px');
      const fg = lum(cs.color); if (fg && fg.a > .5){ const b = bgOf(e), hi = Math.max(fg.L, b), lo = Math.min(fg.L, b), ratio = (hi + .05) / (lo + .05), big = fs >= 18 || (fs >= 14 && +cs.fontWeight >= 700); if (ratio < (big ? 3 : 4.5)) out.contrast.push(name(e) + ' ' + ratio.toFixed(2)); } }
  });
  for (const k of ['clipped', 'outside', 'small', 'noname', 'contrast', 'tiny']) out[k] = [...new Set(out[k])];
  return out;
};
(async () => {
  const b = await chromium.launch({ args:['--allow-file-access-from-files'] }); const errs = []; const report = {};
  for (const [w, h] of SIZES) for (const lang of LANGS){
    if (w >= 768 && lang !== 'tr') continue;
    const p = await b.newPage({ viewport:{ width:w, height:h } }); p.on('pageerror', e => errs.push(e.message));
    await p.goto(PAGE + '#debug');
    await p.evaluate(l => { localStorage.clear(); localStorage.setItem('sekme-tut', '3'); localStorage.setItem('sekme-wseen', 'true'); localStorage.setItem('sekme-lang', JSON.stringify(l)); localStorage.setItem('sekme-coins', '12500'); localStorage.setItem('sekme-gems', '45'); localStorage.setItem('sekme-best', '18');
      localStorage.setItem('sekme-seen', JSON.stringify(['Hamsi', 'Karides', 'İstavrit', 'Denizyıldızı'])); const d = new Date(); localStorage.setItem('sekme-login', JSON.stringify({ last:Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), n:0 })); }, lang);
    await p.reload(); await p.waitForTimeout(900);
    for (const [sc, js] of SCREENS){
      await p.evaluate(() => { document.getElementById('atlas')?.remove(); document.querySelector('.mcard')?.remove(); document.body.classList.remove('atlas-open'); const L = document.getElementById('layer'); L.replaceChildren(); L.hidden = true; const S = window.__sk.state(); if (S.phase !== 'aim') S.phase = 'aim'; });
      if (js) await p.evaluate(js); await p.waitForTimeout(250);
      const r = await p.evaluate(audit); const key = `${w}x${h}/${lang}/${sc}`; const bad = Object.entries(r).filter(([k, v]) => k === 'hscroll' ? v : v.length);
      if (bad.length) report[key] = Object.fromEntries(bad);
      if ((w === 320 || w === 1366) && lang !== 'de') await p.screenshot({ path:`ux_${w}_${lang}_${sc}.png` });
    }
    await p.close();
  }
  fs.writeFileSync('ux_report.json', JSON.stringify(report, null, 1));
  // tall display digits use a tight line-height on purpose; they are not cut off
  const real = []; for (const [k, v] of Object.entries(report)) for (const [kind, items] of Object.entries(v)){ if (kind === 'hscroll'){ real.push(k + ' hscroll'); continue; } items.forEach(it => { if (kind === 'clipped' && /#turnN|\.ch\.k|\.big /.test(it)) return; real.push(k + ' ' + kind + ': ' + it); }); }
  console.log('real findings', real.length); real.slice(0, +process.env.AUDIT_N || 20).forEach(x => console.log('  ' + x)); if (real.length) process.exitCode = 1;
  console.log('errors', JSON.stringify(errs.slice(0, 5))); await b.close();
})();
