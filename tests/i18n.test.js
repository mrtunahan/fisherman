const path = require('path'), fsx = require('fs'); const PAGE = 'file://' + path.resolve(__dirname, '../www/index.html'); fsx.mkdirSync(path.join(__dirname, 'out'), { recursive:true }); process.chdir(path.join(__dirname, 'out'));
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args:['--allow-file-access-from-files'] }); const p = await b.newPage();
  await p.goto(PAGE + '#debug'); await p.waitForTimeout(600);
  const srcText = fs.readFileSync(path.resolve(__dirname, '../src/hooook.html'), 'utf8'); const used = [...new Set([...srcText.matchAll(/\bT\('([a-zA-Z0-9_]+)'/g)].map(m => m[1]).concat([...srcText.matchAll(/data-ta?="([a-zA-Z0-9_]+)"/g)].map(m => m[1])))];
  const r = await p.evaluate(used => { const A = window.__sk.audit(), keys = new Set(used);
    A.BADGES.forEach(x => { keys.add('b_' + x.id); keys.add(x.d[0]); }); A.CARDS.forEach(k => { keys.add('c_' + k); keys.add(k === 'magnet' ? 'cd_magnet1' : 'cd_' + k); }); A.EVENTS.forEach(e => { keys.add('ev_' + e.id); keys.add('ev_' + e.id + '_d'); });
    Object.keys(A.QUESTS).forEach(q => keys.add('q_' + q)); A.SKINS.forEach(k => keys.add('sk_' + k.id)); A.SHOP.forEach(k => { keys.add('u_' + k); keys.add('ud_' + k); }); A.chars.forEach(c => ['fn_', 'fr_', 'fd_'].forEach(x => keys.add(x + c)));
    const miss = {}, trLeak = {};
    for (const L of ['tr', 'en', 'es', 'pt', 'de', 'ar']) for (const w of A.MAPS){ A.setLang(L); A.setWorld(w);
      for (const k of keys){ const v = A.T(k); if (v === k){ (miss[L] = miss[L] || new Set()).add(k); continue; }
        if (L !== 'tr'){ A.setLang('tr'); const tv = A.T(k); A.setLang(L); if (tv === v && /[çğıöşüÇĞİÖŞÜ]/.test(v)) (trLeak[L + '/' + w] = trLeak[L + '/' + w] || []).push(k); } } }
    const defined = new Set(Object.keys(A.I18N.tr)), unused = [...defined].filter(k => !keys.has(k));
    A.setLang('tr'); A.setWorld('sea');
    return { miss:Object.fromEntries(Object.entries(miss).map(([k, v]) => [k, [...v]])), trLeak, unused, n:keys.size }; }, used);
  const real = []; for (const [L, list] of Object.entries(r.miss)) list.forEach(k => { if (k.endsWith('_') || k === 'g_li' || k === 'g_m' || (L === 'en' && (k === 'bomb' || k === 'none'))) return; real.push(L + ':' + k); });
  for (const [k, v] of Object.entries(r.trLeak)) real.push('turkish text in ' + k + ': ' + v.join(','));
  console.log('keys checked', r.n, 'missing', real.length); real.slice(0, 30).forEach(x => console.log('  ' + x)); if (real.length) process.exitCode = 1; await b.close(); })();
