# Harita ekranı: kaynak kodu

Harita ekranı oyunun tek kaynak dosyası `src/hooook.html` içindedir. Bu belge, o dosyadaki ilgili parçaları bir arada gösterir; kodu değiştirmek için `src/hooook.html` düzenlenir, sonra `npm run build` çalıştırılır.

- Bu ekran oyunun ana ekranıdır: açılıştan sonra doğrudan açılır (`launchFlow` içinde `openAtlas()`), oyundan Harita sekmesiyle ya da Android geri tuşuyla dönülür. Üstte mod seçimi ve altın, altta sekmeler (Harita, Atölye, Sıralama, Profil, Ayarlar) görünür kalır; sekmeler ortadaki haritanın rengine bürünür (`--mc`).
- 25 harita `ATLAS` listesinde, yoldaki sırayla durur. İlk 10'u oynanır (`MAPS`); kalanlar "Yakında" görünür.
- Ekran tam sayfa, kıvrımlı bir yoldur: 25 durak aşağıdan yukarı dizilir, her durağın dairesinde haritanın tema görseli (`maps/<id>.webp`) durur. Yanındaki etikette tema satırı, ad, yenilen bosslar, durum ve kilitliyse elmasla açma düğmesi yer alır. Açık haritalara kadar olan yol sarı çizgiyle çizilir.
- Yol kaydırıldıkça ekranın ortasındaki haritanın teması bütün ekranı kaplar (iki resim arasında yumuşak geçiş); ekran oyuncunun bulunduğu haritada açılır.
- Kilitli ya da yakında gelecek bir durağa dokunulunca durak sallanır, tema yine o haritaya geçer.
- Bir haritaya girince önce harita kartı açılır (`openMapCard`); kartın resmi `maps/card-<id>.webp`, yazıları oyunun dilinde canlı çizilir. "Oyuna gir" oyunu başlatır.
- Görseller `tools/atlas-art.py` ile tasarımcının PNG ve atlas klasörlerinden üretilir ve `assets/maps` içinde durur; `tools/build.js` bunları `www/maps` ve `play/maps` içine kopyalar.

## 1. Harita sırası, zorluk, boss sayıları, açılma kuralları ve 25 haritalık liste

```js
const MAP_K = { sea:1, arcane:1, space:1.1, dino:1.2, candy:1.3, arena:1.4, samurai:1.5, viking:1.6, egypt:1.8, castle:2 };
const MAP_BOSSES = { sea:3, arcane:3, space:4, dino:5, candy:6, arena:7, samurai:8, viking:9, egypt:10, castle:10 };
const mapK = () => MAP_K[(S && S.world) || WORLD] || 1;
const bossN = w => MAP_BOSSES[w] || 3;
const mbGet = () => ls.get('sekme-mb', {});
const bossesDown = w => (mbGet()[w] || []).length;
const bossesDone = w => bossesDown(w) >= bossN(w);
const prevMap = w => MAPS[MAPS.indexOf(w) - 1];
const nextMap = w => MAPS[MAPS.indexOf(w) + 1];
// a boss every 10 rounds until the map's boss count, then every 25
const bossIdx = t => t > 0 && t % 10 === 0 && t / 10 <= bossN(S.world || WORLD) ? t / 10 : 0;
const isBossTurn = t => t > 1 && (bossIdx(t) > 0 || (t > bossN(S.world || WORLD) * 10 && t % BOSS_EVERY === 0));
/* the map screen: 25 maps in road order; the first ten are played (MAPS), the rest are coming */
const ATLAS = [
  { id:'sea', name:'w_sea', theme:'wt_sea', color:'#09baca' },
  { id:'arcane', name:'w_arc', theme:'wt_arcane', color:'#ac6cf4' },
  { id:'space', name:'w_space', theme:'wt_space', color:'#ed9567' },
  { id:'dino', name:'w_dino', theme:'wt_dino', color:'#94c545' },
  { id:'candy', name:'w_candy', theme:'wt_candy', color:'#ff8ab6' },
  { id:'arena', name:'w_arena', theme:'wt_arena', color:'#eba752' },
  { id:'samurai', name:'w_samurai', theme:'wt_samurai', color:'#f59baa' },
  { id:'viking', name:'w_viking', theme:'wt_viking', color:'#77b9dd' },
  { id:'egypt', name:'w_egypt', theme:'wt_egypt', color:'#e3b34d' },
  { id:'castle', name:'w_castle', theme:'wt_castle', color:'#739aef' },
  { id:'volcano', name:'w_volcano', theme:'wt_volcano', color:'#ff734e' },
  { id:'ice', name:'w_ice', theme:'wt_ice', color:'#6ad6f5' },
  { id:'jungle', name:'w_jungle', theme:'wt_jungle', color:'#83c86a' },
  { id:'fungi', name:'w_fungi', theme:'wt_fungi', color:'#bd83ff' },
  { id:'rail', name:'w_rail', theme:'wt_rail', color:'#f6aa5a' },
  { id:'beacon', name:'w_beacon', theme:'wt_beacon', color:'#87b9e4' },
  { id:'ghost', name:'w_ghost', theme:'wt_ghost', color:'#62c9a5' },
  { id:'sky', name:'w_sky', theme:'wt_sky', color:'#88d2ec' },
  { id:'gears', name:'w_gears', theme:'wt_gears', color:'#e4ad65' },
  { id:'mine', name:'w_mine', theme:'wt_mine', color:'#ba90eb' },
  { id:'hive', name:'w_hive', theme:'wt_hive', color:'#f0c654' },
  { id:'atlantis', name:'w_atlantis', theme:'wt_atlantis', color:'#55d2ce' },
  { id:'aurora', name:'w_aurora', theme:'wt_aurora', color:'#77e1b8' },
  { id:'phoenix', name:'w_phoenix', theme:'wt_phoenix', color:'#ff965c' },
  { id:'portal', name:'w_portal', theme:'wt_portal', color:'#f3c773' }
];
let mapsOwned = new Set(ls.get('sekme-maps', []));
const isOpen = w => !UNLOCK[w] || mapsOwned.has(w) || (prevMap(w) && bossesDone(prevMap(w)));
if (!isOpen(WORLD)){ mapsOwned.add(WORLD); ls.set('sekme-maps', [...mapsOwned]); }
let mapsSeen = new Set(ls.get('sekme-mapseen', MAPS.filter(isOpen)));
if (!ls.get('sekme-mig-maps', false)){ ls.set('sekme-mig-maps', true); MAPS.forEach(w => { if (UNLOCK[w] && topTurn() >= UNLOCK[w].turn) mapsOwned.add(w); }); ls.set('sekme-maps', [...mapsOwned]); }
function checkUnlocks(){
  MAPS.forEach(w => { if (UNLOCK[w] && isOpen(w) && !mapsSeen.has(w)){ mapsSeen.add(w); ls.set('sekme-mapseen', [...mapsSeen]); bq.push('🗺️ ' + T('map_open', { s:T(MAPDEF[w].name) })); setTimeout(pumpBadges, 600); } });
}
function buyMap(w){ const U = UNLOCK[w]; if (!U || gems < U.gems) return false; gems -= U.gems; saveGems(); mapsOwned.add(w); mapsSeen.add(w); ls.set('sekme-maps', [...mapsOwned]); ls.set('sekme-mapseen', [...mapsSeen]); celebrate(T('map_open', { s:T(MAPDEF[w].name) })); return true; }
```

## 2. Elmasla açma fiyatları

`turn` alanı yalnızca bu sürümden önce harita açmış oyuncuların haritalarını korumak için kullanılır (ilk açılışta bir kez). `gems`, harita ekranındaki elmas düğmesinin fiyatıdır.

```js
const UNLOCK = { space:{ turn:15, gems:30 }, dino:{ turn:25, gems:50 }, candy:{ turn:35, gems:70 }, arena:{ turn:40, gems:80 }, samurai:{ turn:50, gems:90 }, viking:{ turn:60, gems:100 }, egypt:{ turn:70, gems:110 }, castle:{ turn:80, gems:120 } };
```

## 3. Harita yolu ve harita kartı (JavaScript)

```js
/* ---------- The map screen: the winding road of every map; the map in view fills the screen with its theme ---------- */
const atName = m => T(m.name), atPic = id => 'maps/' + id + '.webp', atArt = id => 'maps/card-' + id + '.webp';
function atState(m){
  const played = MAPS.includes(m.id);
  if (!played) return { kind:'soon', text:T('at_soon_d') };
  const open = isOpen(m.id), U = UNLOCK[m.id], pw = prevMap(m.id);
  if (!open) return { kind:'lock', price:U && U.gems, canBuy:!!U && gems >= U.gems, text:T('lock_boss', { s:T(MAPDEF[pw].name), n:bossN(pw), k:bossesDown(pw) }) };
  return { kind:'open', text:m.id === WORLD ? T('wm_on') : bossesDone(m.id) ? T('rm_done') : bestOf(m.id) ? T('wm_best', { n:fmtN(bestOf(m.id)) }) : T('wm_new') };
}
function openAtlas(){
  if (S && (S.phase === 'fire' || S.phase === 'settle')) return;
  if ($('atlas')) return;
  closeShop();
  const N = ATLAS.length, GAP = 132, TOPPAD = 40, H = N * GAP + 150, xs = i => (i % 2 ? 71 : 29) + Math.sin(i * 2.1) * 4, ys = i => H - 150 - i * GAP;
  const node = (m, i) => { const st = atState(m), on = m.id === WORLD, done = st.kind === 'open' && bossesDone(m.id), x = xs(i), y = ys(i);
    const pips = st.kind === 'open' ? `<span class="rpips">${Array.from({ length:bossN(m.id) }, (_, j) => `<u class="${j < bossesDown(m.id) ? 'on' : ''}"></u>`).join('')}</span>` : '';
    const buy = st.kind === 'lock' && st.price ? `<button class="wbuy" type="button" data-buy="${m.id}" ${st.canBuy ? '' : 'disabled'}>${svg('gem')}${st.price}</button>` : '';
    const hard = st.kind === 'open' && MAP_K[m.id] > 1 ? `<small>${T('rm_hard', { n:Math.round((MAP_K[m.id] - 1) * 100) })}</small>` : '';
    return `<div class="rn${on ? ' on' : ''}${st.kind === 'open' ? '' : ' lock'}${st.kind === 'soon' ? ' soon' : ''}${done ? ' done' : ''}${x > 50 ? ' rt' : ''}" style="left:${x}%;top:${y}px;--i:${Math.max(0, 10 - Math.abs(i - Math.max(0, ATLAS.findIndex(q => q.id === WORLD))))};--c:${m.color}" data-i="${i}">
      <button type="button" class="rb" data-w="${m.id}" aria-label="${i + 1}. ${atName(m)}"><img alt="" src="${atPic(m.id)}" loading="lazy">${done ? '<i class="rk">✓</i>' : ''}${st.kind === 'lock' ? '<i class="rl">🔒</i>' : ''}<em class="rnum">${i + 1}</em></button>
      <div class="rt2"><small class="rth">${T(m.theme)}</small><b>${atName(m)}</b>${pips}<span>${st.kind === 'soon' ? T('at_soon') : st.text}</span>${buy}${hard}</div></div>`; };
  const el = document.createElement('div'); el.id = 'atlas'; el.className = 'atl'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', T('at_h'));
  el.innerHTML = `<div class="atl-bg" aria-hidden="true"><img alt=""><img alt=""></div>
    <div class="atl-top"><button type="button" class="atl-rods" aria-label="${T('h_h')}">${rodSVG('')}<b></b></button></div>
    <div class="atl-scroll"><p class="atl-note">${T('rm_note')}</p><div class="road" style="height:${H}px"><svg class="rpath" aria-hidden="true"><path class="rp0"/><path class="rp1"/></svg>${ATLAS.map(node).join('')}</div></div>`;
  document.body.appendChild(el); document.body.classList.add('atlas-open'); homeNav();
  const bg = [...el.querySelectorAll('.atl-bg img')], sc = el.querySelector('.atl-scroll'), road = el.querySelector('.road'); let front = 0, shown = '';
  // the theme of the map in view fills the screen
  const theme = i => { const m = ATLAS[i]; if (!m || m.id === shown) return; shown = m.id; el.style.setProperty('--c', m.color); document.body.style.setProperty('--mc', m.color);
    const nb = bg[1 - front]; nb.src = atPic(m.id); nb.classList.add('on'); bg[front].classList.remove('on'); front = 1 - front;};
  const nearest = () => { const r = sc.getBoundingClientRect(), mid = r.top + r.height * .5; let best = 0, bd = 1e9;
    el.querySelectorAll('.rn').forEach(n => { const b = n.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - mid); if (d < bd){ bd = d; best = +n.dataset.i; } }); return best; };
  let raf = 0; sc.addEventListener('scroll', () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; theme(nearest()); }); }, { passive:true });
  const close = closeAtlas;
  // the home screen sits between the app's own header and tabs; the road takes the game area's width
  const place = () => { if (!el.isConnected){ removeEventListener('resize', place); return; } const hd = document.querySelector('.app > header').getBoundingClientRect(), st = $('stage').getBoundingClientRect(), nv = document.querySelector('.nav').getBoundingClientRect();
    const navUnder = nv.left < st.right && nv.right > st.left;
    el.style.paddingTop = Math.round(hd.bottom + 4) + 'px'; el.style.paddingBottom = Math.round(navUnder ? innerHeight - nv.top + 6 : 8) + 'px';
    el.style.paddingLeft = Math.round(st.left) + 'px'; el.style.paddingRight = Math.round(innerWidth - st.right) + 'px'; };
  place(); addEventListener('resize', place);
  el.querySelector('.atl-rods').addEventListener('click', openHearts);
  road.addEventListener('click', e => {
    const buy = e.target.closest('.wbuy'); if (buy){ if (buyMap(buy.dataset.buy)){ close(); openAtlas(); } return; }
    const b = e.target.closest('.rb'); if (!b) return; const i = +b.closest('.rn').dataset.i, m = ATLAS[i], st = atState(m); theme(i);
    if (st.kind === 'open'){ openMapCard(m, close); return; }
    const n = b.closest('.rn'); n.classList.remove('nope'); void n.offsetWidth; n.classList.add('nope'); blip(220, .08, 'square', .04); });
  // draw the winding road through the stops, roll the walked part out and bring the current map to the middle
  const drawPath = () => { const W = road.clientWidth; if (!W) return; road.style.setProperty('--lw', Math.max(80, Math.round(W * .71 - 66)) + 'px'); const pts = ATLAS.map((_, i) => [xs(i) / 100 * W, ys(i) + 40]);
    const curve = upto => { let d = `M${pts[0][0]} ${pts[0][1] + 70}L${pts[0][0]} ${pts[0][1]}`; for (let i = 1; i <= upto; i++){ const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], my = (y0 + y1) / 2; d += `C${x0} ${my} ${x1} ${my} ${x1} ${y1}`; } return d; };
    const svgEl = road.querySelector('svg'); svgEl.setAttribute('viewBox', `0 0 ${W} ${H}`); svgEl.setAttribute('width', W); svgEl.setAttribute('height', H);
    road.querySelector('.rp0').setAttribute('d', curve(pts.length - 1));
    let walked = 0; ATLAS.forEach((m, i) => { if (atState(m).kind === 'open') walked = i; });
    const p1 = road.querySelector('.rp1'); p1.setAttribute('d', curve(walked)); const len = p1.getTotalLength ? p1.getTotalLength() : 1000; p1.style.strokeDasharray = len; p1.style.strokeDashoffset = SET.calm ? 0 : len;
    requestAnimationFrame(() => { p1.style.transition = SET.calm ? 'none' : 'stroke-dashoffset 1.4s cubic-bezier(.4,0,.2,1)'; p1.style.strokeDashoffset = 0; }); };
  const cur = Math.max(0, ATLAS.findIndex(m => m.id === WORLD)); theme(cur);
  requestAnimationFrame(() => { drawPath(); const n = road.querySelector(`.rn[data-i="${cur}"]`); if (n) sc.scrollTop = n.offsetTop + road.offsetTop - sc.clientHeight / 2 + 40; setTimeout(() => n?.querySelector('.rb').focus({ preventScroll:true }), 300); });
  const setRods = () => { const r = el.querySelector('.atl-rods b'); if (r) r.textContent = heartsNow() + '/' + heartMax(); }; setRods();
  const iv = setInterval(() => { if (!el.isConnected){ clearInterval(iv); return; } setRods(); }, 1000);
}
/* the map card: the map's picture with its captain, the next map and how to open it, and the way in */
function openMapCard(m, closeAtlas){
  const i = ATLAS.indexOf(m), nx = nextMap(m.id), nm = nx || (ATLAS[i + 1] && ATLAS[i + 1].id), nAt = ATLAS.find(x => x.id === nm);
  const nextTxt = !nAt ? '' : !nx ? T('mc_soon', { s:atName(nAt) }) : isOpen(nx) ? T('mc_open', { s:atName(nAt) }) : T('mc_next', { n:bossN(m.id), s:atName(nAt) });
  const bd = document.createElement('div'); bd.className = 'mcard'; bd.style.setProperty('--c', m.color);
  bd.innerHTML = `<div class="mc" role="dialog" aria-modal="true" aria-label="${atName(m)}">
      <div class="mc-art"><img alt="" src="${atArt(m.id)}"><span class="mc-tag">${T('mc_tag', { a:String(i + 1).padStart(2, '0'), b:ATLAS.length })}</span><button type="button" class="mc-x" aria-label="${T('close')}">${svg('close')}</button></div>
      <div class="mc-body"><h2></h2>${nextTxt ? `<small>${T('mc_nexth')}</small><p></p>` : ''}
        ${nx && !isOpen(nx) ? `<span class="mc-pips">${Array.from({ length:bossN(m.id) }, (_, j) => `<u class="${j < bossesDown(m.id) ? 'on' : ''}"></u>`).join('')}<em>${bossesDown(m.id)}/${bossN(m.id)}</em></span>` : ''}
        <button type="button" class="mc-go">▶ ${T('mc_play')}</button></div></div>`;
  bd.querySelector('h2').textContent = atName(m); const p = bd.querySelector('.mc-body p'); if (p) p.textContent = nextTxt;
  document.body.appendChild(bd); sCard();
  const shut = () => { bd.classList.add('out'); setTimeout(() => bd.remove(), 180); };
  bd.querySelector('.mc-x').addEventListener('click', shut);
  bd.addEventListener('click', e => { if (e.target === bd) shut(); });
  bd.addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
  bd.querySelector('.mc-go').addEventListener('click', () => { bd.remove(); closeAtlas(); $('layer').hidden = true;
    if (!S || S.world !== m.id) switchWorld(m.id); else if (S.phase === 'over' || S.phase === 'nohearts') newGame(mode === 'duel' ? 'free' : mode, true); });
  bd.querySelector('.mc-go').focus({ preventScroll:true });
}
// the old entry point opens the map screen
function openWorlds(){ openAtlas(); }
// the map screen is the home screen: leaving it (a map's card, time attack) shows the game; the Map tab is marked while it is up
function closeAtlas(){ $('atlas')?.remove(); document.body.classList.remove('atlas-open'); homeNav(); }
function homeNav(){ const L = $('layer'), sheet = !L.hidden && L.querySelector(':scope > [data-nav]'); if (sheet) return;
  ['mapBtn', 'shopBtn', 'lbBtn', 'profBtn', 'setBtn'].forEach(id => $(id).setAttribute('aria-current', id === 'mapBtn' && $('atlas') ? 'true' : 'false')); }
function switchWorld(w){
  if (S && S.phase !== 'over' && S.phase !== 'nohearts' && S.phase !== 'fire' && S.phase !== 'settle') saveRun();
  setWorld(w); wipe(); newGame(mode === 'duel' ? 'free' : mode); blip(523, .1, 'triangle', .06); setTimeout(() => blip(784, .14, 'triangle', .06), 90);
}
```

## 4. Görünüm ve animasyonlar (CSS)

```css
/* ---------- map screen: the road over the theme of the map in view ---------- */
.atl{--c:#09baca;position:fixed;inset:0;z-index:100;color:#fff;overflow:hidden;background:color-mix(in srgb,var(--c) 22%,#061322);display:flex;flex-direction:column}
.atl-bg{position:absolute;inset:-24px;z-index:0}
.atl-bg img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:blur(4px) saturate(1.1) brightness(.9);transform:scale(1.04);opacity:0;transition:opacity .6s ease}
.atl-bg img.on{opacity:1}
.atl-bg::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,12,24,.55),rgba(5,12,24,.08) 22%,rgba(5,12,24,.08) 70%,rgba(5,12,24,.5))}
.atl{box-sizing:border-box}
.atl-top{position:relative;z-index:2;display:flex;align-items:center;justify-content:flex-end;gap:10px;width:100%;margin:0 auto;padding:4px 2px 6px;box-sizing:border-box;flex:none}
.atl-round{width:44px;height:44px;flex:none;border-radius:50%;border:2.5px solid #fff;background:rgba(5,12,24,.45);color:#fff;display:grid;place-items:center;cursor:pointer;padding:0}
.atl-round svg{width:20px;height:20px}
.atl-rods{display:flex;align-items:center;gap:6px;height:44px;flex:none;padding:0 12px;border-radius:999px;border:2.5px solid #fff;background:rgba(5,12,24,.45);color:#fff;font:700 .95rem var(--display);cursor:pointer}
.atl-rods svg.rod{width:22px;height:22px}.atl-rods svg.rod path{stroke:#fff}
.atl-scroll{position:relative;z-index:1;flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;width:100%;max-width:560px;margin:0 auto;padding:0 0 12px;box-sizing:border-box;scrollbar-width:none;-webkit-mask-image:linear-gradient(transparent,#000 18px,#000 calc(100% - 18px),transparent);mask-image:linear-gradient(transparent,#000 18px,#000 calc(100% - 18px),transparent)}
.atl-scroll::-webkit-scrollbar{display:none}
.atl-note{margin:6px auto 0;max-width:420px;text-align:center;font:700 .8rem/1.35 var(--display);background:rgba(5,12,24,.45);border:2px solid rgba(255,255,255,.5);border-radius:14px;padding:8px 12px}
.road{position:relative;flex:none;margin:4px 0 8px;overflow:visible}
.rpath{position:absolute;inset:0;pointer-events:none;overflow:visible}
.rpath path{fill:none;stroke-linecap:round}
.rpath .rp0{stroke:rgba(255,255,255,.75);stroke-width:10;stroke-dasharray:.1 17;filter:drop-shadow(0 2px 0 rgba(0,0,0,.35))}
.rpath .rp1{stroke:var(--yellow);stroke-width:8;filter:drop-shadow(0 3px 0 rgba(10,26,46,.6))}
.rn{position:absolute;width:80px;height:80px;margin-left:-40px;animation:rnin .5s cubic-bezier(.3,1.6,.5,1) both;animation-delay:calc(var(--i) * 45ms)}
.rn.rt{text-align:end}
.rn .rb{position:relative;width:80px;height:80px;border-radius:50%;border:4px solid #fff;background:var(--c);box-shadow:0 5px 0 rgba(10,26,46,.7),0 0 0 3px var(--c);display:grid;place-items:center;padding:0;cursor:pointer;transition:transform .15s}
.rn .rb:active{transform:translateY(2px) scale(.96)}
.rn .rb img{width:100%;height:100%;border-radius:50%;object-fit:cover}
.rn.lock .rb img{filter:grayscale(.8) brightness(.8)}.rn.soon .rb{opacity:.85}
.rn .rl{position:absolute;inset:auto auto -4px -4px;font-style:normal;font-size:20px}
.rn .rk{position:absolute;top:-6px;right:-6px;width:26px;height:26px;border-radius:50%;background:#00a95c;color:#fff;border:2.5px solid #fff;display:grid;place-items:center;font:700 .8rem var(--display);font-style:normal}
.rn .rnum{position:absolute;bottom:-8px;right:-4px;font:700 .72rem var(--display);font-style:normal;background:var(--yellow);color:#0a1a2e;border:2px solid #0a1a2e;border-radius:999px;padding:0 6px}
.rn.on .rb{margin:-8px;width:96px;height:96px;box-shadow:0 0 0 6px rgba(255,232,0,.45),0 5px 0 rgba(10,26,46,.7);animation:rnbob 1.8s ease-in-out infinite}
.rn.on .rb::after{content:'';position:absolute;inset:-12px;border-radius:50%;border:3px dashed var(--yellow);animation:rnspin 8s linear infinite}
.rn .rt2{position:absolute;top:50%;left:calc(100% + 14px);transform:translateY(-50%);width:max-content;max-width:var(--lw,120px);display:grid;gap:3px;background:#fff8e6;color:#0a1a2e;border:2.5px solid #0a1a2e;border-radius:16px;padding:7px 11px;box-shadow:0 4px 0 rgba(10,26,46,.75)}
.rn.rt .rt2{left:auto;right:calc(100% + 14px)}
.rn .rt2 .rth{font:700 .64rem var(--display);letter-spacing:.06em;text-transform:uppercase;color:#4a5866}
.rn .rt2 b{font:700 .95rem/1.1 var(--display)}
.rn .rt2 span{font:600 .68rem/1.25 var(--display);color:#3b4252}
.rn .rt2 small:not(.rth){font:700 .64rem var(--display);color:#8a3414;letter-spacing:.02em}
.rn .rt2 .wbuy{justify-self:start;display:inline-flex;align-items:center;gap:4px;padding:3px 10px;font:700 .74rem var(--display);border:2px solid #0a1a2e;border-radius:999px;background:var(--yellow);color:#0a1a2e;cursor:pointer}
.rn .rt2 .wbuy svg{width:14px;height:14px}.rn .rt2 .wbuy:disabled{background:#d8d8d8;color:#555;cursor:default}
.rn.rt .rt2 .wbuy{justify-self:end}
.rpips{display:flex;flex-wrap:wrap;gap:3px}.rn.rt .rpips{justify-content:flex-end}
.rpips u{width:9px;height:9px;border-radius:50%;border:1.5px solid #0a1a2e;background:#fff}.rpips u.on{background:#e8423f}
.rn.nope{animation:rnno .4s}
@keyframes rnin{from{opacity:0;transform:translateY(24px) scale(.7)}}
@keyframes rnbob{50%{transform:translateY(-5px)}}
@keyframes rnspin{to{transform:rotate(360deg)}}
@keyframes rnno{20%{transform:translateX(-6px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}
.atl button:focus-visible{outline:3px solid #fff;outline-offset:3px}
@media (prefers-reduced-motion:reduce){.rn,.rn.on .rb,.rn.on .rb::after,.atl-bg img{animation:none;transition:none}}
/* home screen: the app's header and tabs stay above the map screen, the tabs in the colours of the map in view */
body.atlas-open .app > header,body.atlas-open .nav{position:relative;z-index:105}
body.atlas-open .app > header > .brand{visibility:hidden}
body.atlas-open .nav .nb{background:color-mix(in srgb,var(--mc,#09baca) 55%,#0a1a2e);color:#fff;border-color:#fff;box-shadow:0 4px 0 rgba(5,12,24,.75);transition:background .5s}
body.atlas-open .nav .nb svg *{stroke:currentColor}
body.atlas-open .nav .nb[aria-current="true"]{background:var(--yellow);color:var(--ink);border-color:var(--ink)}
body.atlas-open .app > header .seg{box-shadow:0 4px 0 rgba(5,12,24,.6)}
/* the sheets (shop, rods, events, reward) open above the map screen while it is up */
body.atlas-open .layer{position:fixed;z-index:110;background:rgba(5,12,24,.55)}
/* ---------- map card ---------- */
.mcard{--c:#09baca;position:fixed;inset:0;z-index:120;display:grid;place-items:center;padding:16px;background:rgba(4,9,18,.6);backdrop-filter:blur(3px);animation:mcin .22s ease}
.mcard.out{animation:mcout .18s ease forwards}
.mc{width:min(100%,380px);border-radius:28px;background:#0e2033;border:5px solid #0e2033;box-shadow:0 12px 0 rgba(0,0,0,.35),0 30px 60px rgba(0,0,0,.4);overflow:hidden;animation:mcpop .35s cubic-bezier(.3,1.5,.5,1)}
.mc-art{position:relative;aspect-ratio:560/375;border-bottom:5px solid #0e2033}
.mc-art img{display:block;width:100%;height:100%;object-fit:cover}
.mc-tag{position:absolute;left:3.6%;top:5.7%;height:13.7%;min-width:39%;display:flex;align-items:center;justify-content:center;padding:0 10px;box-sizing:border-box;border-radius:999px;background:#fff8e1;border:3px solid #0e2033;color:#0e2033;font:700 clamp(.72rem,3.4vw,.92rem) var(--display);letter-spacing:.06em;white-space:nowrap}
.mc-x{position:absolute;right:3.2%;top:5.1%;width:12.5%;aspect-ratio:1;border-radius:50%;background:#fff;border:3px solid #0e2033;color:#0e2033;display:grid;place-items:center;cursor:pointer;padding:0}
.mc-x svg{width:55%;height:55%;stroke-width:3.2}
.mc-body{display:grid;justify-items:center;gap:6px;padding:16px 20px 22px;text-align:center;color:#0e2033;background:linear-gradient(170deg,#fff8e6 30%,color-mix(in srgb,var(--c) 20%,#fff8e6))}
.mc-body h2{margin:2px 0 4px;font:700 clamp(1.6rem,7.6vw,2.1rem)/1.05 var(--display);color:#0e2033}
.mc-body small{font:700 .74rem var(--display);letter-spacing:.14em;text-transform:uppercase;color:#4a5866}
.mc-body p{margin:0;font:600 1rem/1.35 var(--display);color:#0e2033}
.mc-pips{display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:5px;margin-top:2px}.mc-pips u{width:12px;height:12px;border-radius:50%;border:2px solid #0e2033;background:#fff}.mc-pips u.on{background:#ff4d4d}.mc-pips em{font:700 .8rem var(--display);font-style:normal;margin-left:4px}
.mc-go{margin-top:10px;width:100%;height:58px;border-radius:999px;border:3.5px solid #0e2033;background:linear-gradient(#ffe066,#ffc81a);color:#0e2033;font:700 1.35rem var(--display);box-shadow:0 6px 0 #0e2033;cursor:pointer}
.mc-go:active{translate:0 4px;box-shadow:0 2px 0 #0e2033}
@keyframes mcin{from{opacity:0}}@keyframes mcout{to{opacity:0}}@keyframes mcpop{from{transform:scale(.85) translateY(20px);opacity:0}}
@media (prefers-reduced-motion:reduce){.atl-bg img,.mcard,.mc{transition:none;animation:none}}
```

## 5. Metinler

Harita adları `w_<id>`, tema satırları `wt_<id>` anahtarlarıyla 6 dilde tanımlıdır. Ekranın kendi metinleri: `at_h`, `at_soon`, `at_soon_d`, `at_back`, `rm_note`, `rm_done`, `rm_hard`, `lock_boss`; kartın metinleri: `mc_tag`, `mc_nexth`, `mc_next`, `mc_open`, `mc_soon`, `mc_play`.
