// Builds www/index.html (the Android app's page) from src/hooook.html (the single source of the game).
// The fonts in www/fonts are bundled once and kept in the repo, so this only rewrites the page.
'use strict';
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'src/hooook.html'), 'utf8');
const styleStart = src.indexOf('<style>'), styleEnd = src.indexOf('</style>') + '</style>'.length;
if (styleStart < 0 || styleEnd < styleStart) throw new Error('src/hooook.html: no <style> block found');
// the friends/teams/weekly rules are shared with the server (server/social.js) and go into the page as they are
const social = fs.readFileSync(path.join(root, 'server/social.js'), 'utf8');
if (!src.includes('<!--SOCIAL-->')) throw new Error('src/hooook.html: no <!--SOCIAL--> marker');
const style = src.slice(styleStart, styleEnd), body = src.slice(styleEnd).replace(/^\n+/, '').replace('<!--SOCIAL-->', () => '<script>\n' + social + '</script>');
const base = `<style>
html{box-sizing:border-box;height:100%;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px);-webkit-text-size-adjust:100%}
body{margin:0;font-size:14px;overscroll-behavior:none}
img{max-width:100%}
</style>`;
const page = `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no">
<meta name="theme-color" content="#e9e7e0">
<title>Hookly</title>
<link rel="stylesheet" href="fonts/fonts.css">
${base}
${style}
</head>
<body>
${body}
</body>
</html>
`;
const out = path.resolve(root, process.argv[2] || 'www/index.html');
fs.mkdirSync(path.dirname(out), { recursive:true });
fs.writeFileSync(out, page);
console.log('wrote', path.relative(root, out), page.length, 'bytes');
// the map screen's pictures (made by tools/atlas-art.py) sit next to the page in maps/
// badge emblems (assets/badges) and workshop icon tiles (assets/ui) are copied the same way
const copyMaps = dir => { for (const [from, to] of [['assets/maps', 'maps'], ['assets/badges', 'badges'], ['assets/ui', 'ui']]){ const src = path.join(root, from), dst = path.join(dir, to); if (!fs.existsSync(src)) continue; fs.mkdirSync(dst, { recursive:true });
  for (const f of fs.readdirSync(src)) fs.copyFileSync(path.join(src, f), path.join(dst, f)); } };
copyMaps(path.dirname(out));
// Swarm Hunt (survivor/) goes next to the page in sv/: it reads the game's maps/ and fonts/ from one folder up
const copySurvivor = dir => { const from = path.join(root, 'survivor'), to = path.join(dir, 'sv'); if (!fs.existsSync(path.join(from, 'index.html'))) return;
  fs.mkdirSync(path.join(to, 'art'), { recursive:true });
  const page = fs.readFileSync(path.join(from, 'index.html'), 'utf8').replace(/url\(fonts\//g, 'url(../fonts/').replace(/(['"(])maps\//g, '$1../maps/');
  fs.writeFileSync(path.join(to, 'index.html'), page);
  for (const f of ['data.js', 'i18n.js']) fs.copyFileSync(path.join(from, f), path.join(to, f));
  for (const f of fs.readdirSync(path.join(from, 'art'))) if (f.endsWith('.webp')) fs.copyFileSync(path.join(from, 'art', f), path.join(to, 'art', f)); };
copySurvivor(path.dirname(out));
// the same page is the web version on GitHub Pages (mrtunahan.github.io/fisherman/play/): duel links open it
if (!process.argv[2]){
  const play = path.join(root, 'play'); fs.mkdirSync(path.join(play, 'fonts'), { recursive:true });
  fs.writeFileSync(path.join(play, 'index.html'), page);
  for (const f of fs.readdirSync(path.join(root, 'www/fonts'))) fs.copyFileSync(path.join(root, 'www/fonts', f), path.join(play, 'fonts', f));
  copyMaps(play);
  copySurvivor(play);
  console.log('wrote play/index.html');
}
