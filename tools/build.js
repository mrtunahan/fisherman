// Builds the app's page into www/ (what the Android and iOS apps ship) and play/ (the web version) from src/.
// src/ holds the game as separate files so the look (style.css, screens.js, index.html) and the game (game.js)
// can be worked on apart. Pictures: src/art (first ten maps' creature packs) and, from assets/maps, the map cards
// and the creature packs of the other fifteen maps. Fonts are kept in www/fonts and copied to play/.
'use strict';
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), src = path.join(root, 'src');
const PAGE = ['index.html', 'style.css', 'data.js', 'i18n.js', 'app.js', 'screens.js', 'game.js'];
const wantMap = f => /^(card|pack)-[a-z]+\.webp$/.test(f);
function clean(dir, keep){ if (!fs.existsSync(dir)) return; for (const f of fs.readdirSync(dir)) if (!keep.includes(f)) fs.rmSync(path.join(dir, f), { recursive:true, force:true }); }
function copyDir(from, to, filter){ fs.mkdirSync(to, { recursive:true }); for (const f of fs.readdirSync(from)) if (!filter || filter(f)) fs.copyFileSync(path.join(from, f), path.join(to, f)); }
function build(dir){
  clean(dir, ['fonts']); fs.mkdirSync(dir, { recursive:true });
  for (const f of PAGE) fs.copyFileSync(path.join(src, f), path.join(dir, f));
  copyDir(path.join(src, 'art'), path.join(dir, 'art'), f => f.endsWith('.webp'));
  copyDir(path.join(root, 'assets/maps'), path.join(dir, 'maps'), wantMap);
  if (dir !== path.join(root, 'www')) copyDir(path.join(root, 'www/fonts'), path.join(dir, 'fonts'));
  const n = fs.readdirSync(path.join(dir, 'maps')).length;
  console.log('wrote', path.relative(root, dir) + '/', PAGE.length, 'page files,', n, 'map pictures');
}
const out = process.argv[2] ? path.resolve(root, process.argv[2]) : null;
if (out) build(out); else { build(path.join(root, 'www')); build(path.join(root, 'play')); }
