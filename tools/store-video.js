// App preview video for the App Store (886x1920, 30 fps, H.264, with a silent stereo track) and a 1080x1920 copy for YouTube / Google Play.
// The game has no words on screen while it is played, so one video serves every language.
// Needs ffmpeg. Run: node tools/store-video.js   →  store/video/app-preview-886x1920.mp4 and store/video/promo-1080x1920.mp4
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), PAGE = 'file://' + path.join(ROOT, 'www/index.html'), OUT = path.join(ROOT, 'store/video');
const VW = 443, VH = 960, LANG = process.env.VLANG || 'en';
fs.mkdirSync(OUT, { recursive:true });
const RAW = fs.mkdtempSync(path.join(require('os').tmpdir(), 'hookly-video-'));

(async () => {
  const b = await chromium.launch({ args:['--allow-file-access-from-files'] });
  // first a page that only prepares the saved game, so the recorded page opens straight on the board
  const prep = await b.newPage(); await prep.goto(PAGE + '#debug');
  await prep.evaluate(l => { localStorage.clear(); Object.entries({ 'sekme-tut':'3', 'sekme-wseen':'true', 'sekme-runs':'5', 'sekme-lang':JSON.stringify(l), 'sekme-world':'"sea"', 'sekme-coins':'12400', 'sekme-gems':'85', 'sekme-best':'96',
    'sekme-maps':JSON.stringify(['space', 'dino', 'candy', 'arena', 'samurai', 'viking', 'egypt', 'castle']), 'sekme-xp':JSON.stringify({ ali:600, kolomb:1400 }), 'sekme-fishers':JSON.stringify({ own:['ali', 'kolomb', 'marti'], sel:'ali' }) }).forEach(([k, v]) => localStorage.setItem(k, v));
    const d = new Date(); localStorage.setItem('sekme-login', JSON.stringify({ last:Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), n:0 }));}, LANG);
  const ctxState = await prep.context().storageState(); await prep.close();
  const ctx = await b.newContext({ viewport:{ width:VW, height:VH }, deviceScaleFactor:2, storageState:ctxState, recordVideo:{ dir:RAW, size:{ width:VW, height:VH } } });
  const p = await ctx.newPage(); const t0 = Date.now();
  await p.goto(PAGE + '#debug'); await p.waitForTimeout(900);
  await p.addStyleTag({ content:'#toast,#midHint{display:none!important}' });
  const board = (world, rows, extra) => p.evaluate(([world, rows, extra]) => { const K = window.__sk; if (world) K.setWorld(world); K.setHp(5, Date.now()); K.newGame('free', true);
    const S = K.state(); S.blocks = []; S.rings = []; S.obs = extra.obs || []; S.turn = extra.turn || 30; S.balls = extra.balls || 24;
    (extra.cards || []).forEach(k => K.take(k)); const L = document.getElementById('layer'); L.replaceChildren(); L.hidden = true; L.classList.remove('pick');
    rows.forEach(([c, r, h, mod, x]) => S.blocks.push(Object.assign({ c, r, hp:Math.round(h * .8), max:h, type:'n', burn:0, flash:0, yo:0, xo:0, dead:false, dir:c % 2 ? 1 : -1, ph:c * 1.7 + r, v:(c + r) % 3 === 1 ? 1 : 0, mod, armor:mod === 'armor' }, x || {})));
    S.phase = 'aim'; }, [world, rows, extra || {}]);
  // a real drag on the canvas: the aiming line shows, then the bait flies when the finger lifts
  const drag = async (fx, fy, hold) => { const box = await p.locator('canvas').boundingBox(); await p.mouse.move(box.x + box.width * .5, box.y + box.height * .5); await p.mouse.down();
    await p.mouse.move(box.x + box.width * fx, box.y + box.height * fy, { steps:14 }); await p.waitForTimeout(hold || 500); await p.mouse.up(); };
  const settle = async ms => { const end = Date.now() + ms; while (Date.now() < end){ const ph = await p.evaluate(() => { const S = window.__sk.state(), L = document.getElementById('layer'); if (S.phase === 'card' && S.offer){ window.__sk.take(S.offer[0]); } if (!L.hidden && S.phase !== 'card'){ L.hidden = true; if (S.phase === 'ad') S.phase = 'aim'; } return S.phase; }); if (ph === 'aim') return; await p.waitForTimeout(150); } };

  // 1. the sea: aim and a long bouncing volley
  await board('sea', [[0, 0, 60], [1, 0, 90], [3, 0, 45, 'armor'], [4, 0, 80], [6, 0, 120], [0, 1, 30, 'heal'], [2, 1, 25], [3, 1, 40], [5, 1, 70, 'split'], [1, 2, 15], [4, 2, 12], [6, 2, 50], [2, 3, 8, null, { gold:true }], [5, 3, 20, null, { type:'bomb' }]],
    { turn:34, balls:28, cards:['split', 'bolt', 'fire'], obs:[{ c:1, r:5, kind:'amp', id:3, yo:0 }, { c:5, r:4, kind:'prism', id:4, yo:0 }] });
  await p.waitForTimeout(500); await drag(.38, .78, 700); await settle(6000);
  await drag(.66, .8, 500); await settle(5000);
  // 2. a boss in the castle
  await board('castle', [[2, 0, 900, null, { sz:2, boss:true }], [0, 0, 60, 'armor'], [5, 0, 50], [6, 1, 40, 'slide'], [0, 2, 45], [4, 2, 70, 'split'], [1, 3, 20], [6, 3, 25]], { turn:50, balls:60, cards:['split', 'fire', 'ricochet'] });
  await p.waitForTimeout(400); await drag(.42, .8, 500); await settle(6500);
  // 3. the adventure road of 25 maps
  await p.evaluate(() => window.__sk.worlds()); await p.waitForTimeout(1500);
  await p.mouse.wheel(0, 500); await p.waitForTimeout(1200); await p.mouse.wheel(0, -300); await p.waitForTimeout(900);
  await p.evaluate(() => window.__sk.closeAtlas && window.__sk.closeAtlas());
  // 4. candy land, one more throw to finish
  await board('candy', [[0, 0, 30], [1, 0, 45], [2, 0, 35], [4, 0, 50], [5, 0, 40, 'armor'], [6, 0, 30], [1, 1, 20], [3, 1, 25], [5, 1, 18], [2, 2, 12, null, { gold:true }], [4, 2, 15]], { turn:22, balls:30, cards:['split', 'split', 'bolt'] });
  await p.waitForTimeout(400); await drag(.6, .78, 600); await settle(5500);
  const total = (Date.now() - t0) / 1000;
  await p.close(); await ctx.close(); await b.close();
  const raw = fs.readdirSync(RAW).filter(f => f.endsWith('.webm')).map(f => path.join(RAW, f))[0];
  // skip the page load at the start; the App Store takes 15 to 30 seconds
  const start = 1.0, len = Math.min(29.5, total - start - .2);
  const enc = (vf, file) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(start), '-t', String(len), '-i', raw, '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100',
    '-vf', vf + ',fps=30,format=yuv420p', '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.0', '-preset', 'slow', '-crf', '18', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', path.join(OUT, file)]);
  enc('scale=886:1920:flags=lanczos', 'app-preview-886x1920.mp4');
  // 9:16 for YouTube Shorts / Google Play: the same picture on the game's sand colour at the sides
  enc('scale=-2:1920:flags=lanczos,pad=1080:1920:(ow-iw)/2:0:color=0xece6d9', 'promo-1080x1920.mp4');
  fs.rmSync(RAW, { recursive:true, force:true });
  console.log('video', len.toFixed(1) + ' s', '→', OUT);
})();
