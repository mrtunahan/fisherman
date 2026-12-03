# Harita ekranı: kaynak kodu

Harita ekranı oyunun tek kaynak dosyası `src/hooook.html` içindedir. Bu belge, o dosyadaki ilgili parçaları bir arada gösterir; kodu değiştirmek için `src/hooook.html` düzenlenir, sonra `npm run build` çalıştırılır.

- Oyun açılış ekranından sonra doğrudan bu ekranla başlar (`launchFlow` içinde `openAtlas()`); alttaki **Harita** düğmesi de onu açar.
- 25 harita `ATLAS` listesinde, yoldaki sırayla durur. İlk 10'u oynanır (`MAPS`); kalanlar "Yakında" görünür.
- Seçilen haritanın teması bütün ekranı kaplar: `maps/<id>.webp` bulanıklaştırılmış arka plan, büyük görsel ve şeritteki kutucuk olarak kullanılır.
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

## 3. Harita ekranı ve harita kartı (JavaScript)

```js
/* ---------- The map screen: every map in road order, the whole screen in the chosen map's colours ---------- */
let atlasIdx = -1;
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
  const el = document.createElement('div'); el.id = 'atlas'; el.className = 'atl'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', T('at_h'));
  el.innerHTML = `<div class="atl-bg" aria-hidden="true"><img alt=""><img alt=""></div>
    <div class="atl-in">
      <header class="atl-top"><button type="button" class="atl-round atl-back" aria-label="${T('at_back')}">${svg('close')}</button><div class="atl-ttl"><small>${T('at_h')}</small><b class="atl-count"></b></div><button type="button" class="atl-rods" aria-label="${T('h_h')}">${rodSVG('')}<b></b></button></header>
      <figure class="atl-hero"><img alt=""><figcaption><small class="atl-theme"></small><h1 class="atl-name"></h1><span class="atl-pips"></span></figcaption>
        <button type="button" class="atl-round atl-prev" aria-label="‹">‹</button><button type="button" class="atl-round atl-next" aria-label="›">›</button></figure>
      <p class="atl-status" aria-live="polite"></p>
      <div class="atl-rail" role="listbox" aria-label="${T('at_h')}">${ATLAS.map((m, i) => `<button type="button" role="option" class="atl-tile" data-w="${m.id}" data-i="${i}" style="background-image:url('${atPic(m.id)}')" aria-label="${i + 1}. ${atName(m)}"><b>${i + 1}</b><i class="atl-lk" aria-hidden="true">🔒</i></button>`).join('')}</div>
      <button type="button" class="atl-go"></button>
    </div>`;
  document.body.appendChild(el); document.body.classList.add('atlas-open');
  const bg = [...el.querySelectorAll('.atl-bg img')], hero = el.querySelector('.atl-hero img'), rail = el.querySelector('.atl-rail');
  let front = 0;
  const show = (i, first) => {
    atlasIdx = Math.max(0, Math.min(ATLAS.length - 1, i)); const m = ATLAS[atlasIdx], st = atState(m);
    el.style.setProperty('--c', m.color);
    const nb = bg[1 - front]; nb.src = atPic(m.id); nb.classList.add('on'); bg[front].classList.remove('on'); front = 1 - front;
    if (!first && !SET.calm){ hero.animate([{ opacity:.3, transform:'scale(.96)' }, { opacity:1, transform:'none' }], { duration:260, easing:'cubic-bezier(.2,.8,.3,1.2)' }); }
    hero.src = atPic(m.id); el.querySelector('.atl-name').textContent = atName(m); el.querySelector('.atl-theme').textContent = T(m.theme);
    el.querySelector('.atl-count').textContent = String(atlasIdx + 1).padStart(2, '0') + ' / ' + ATLAS.length;
    el.querySelector('.atl-pips').innerHTML = st.kind === 'open' ? Array.from({ length:bossN(m.id) }, (_, j) => `<u class="${j < bossesDown(m.id) ? 'on' : ''}"></u>`).join('') : '';
    el.querySelector('.atl-status').textContent = st.text;
    el.classList.toggle('lock', st.kind !== 'open'); el.classList.toggle('soon', st.kind === 'soon');
    const go = el.querySelector('.atl-go');
    go.innerHTML = st.kind === 'open' ? `▶ ${T('at_go')}` : st.kind === 'lock' && st.price ? `${svg('gem')} ${T('at_buy', { n:st.price })}` : T('at_soon');
    go.disabled = st.kind === 'soon' || (st.kind === 'lock' && !st.canBuy);
    el.querySelector('.atl-prev').disabled = atlasIdx === 0; el.querySelector('.atl-next').disabled = atlasIdx === ATLAS.length - 1;
    [...rail.children].forEach((t, j) => { const mm = ATLAS[j], s2 = atState(mm); t.setAttribute('aria-selected', String(j === atlasIdx)); t.classList.toggle('lock', s2.kind !== 'open'); t.classList.toggle('on', mm.id === WORLD); });
    const tile = rail.children[atlasIdx]; rail.scrollTo({ left:tile.offsetLeft - (rail.clientWidth - tile.clientWidth) / 2, behavior:first || SET.calm ? 'auto' : 'smooth' });
    const r = el.querySelector('.atl-rods b'); r.textContent = heartsNow() + '/' + heartMax();
  };
  const close = () => { el.remove(); document.body.classList.remove('atlas-open'); };
  el.querySelector('.atl-back').addEventListener('click', close);
  el.querySelector('.atl-rods').addEventListener('click', openHearts);
  el.querySelector('.atl-prev').addEventListener('click', () => show(atlasIdx - 1));
  el.querySelector('.atl-next').addEventListener('click', () => show(atlasIdx + 1));
  rail.addEventListener('click', e => { const t = e.target.closest('.atl-tile'); if (t) show(+t.dataset.i); });
  el.querySelector('.atl-go').addEventListener('click', () => { const m = ATLAS[atlasIdx], st = atState(m);
    if (st.kind === 'open') openMapCard(m, close);
    else if (st.kind === 'lock' && st.canBuy && buyMap(m.id)) show(atlasIdx); });
  // swipe the picture to move between maps
  let sx = null; const fig = el.querySelector('.atl-hero');
  fig.addEventListener('pointerdown', e => { sx = e.clientX; }); fig.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) show(atlasIdx + (dx < 0 ? 1 : -1) * (document.dir === 'rtl' ? -1 : 1)); });
  el.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(atlasIdx - 1); if (e.key === 'ArrowRight') show(atlasIdx + 1); if (e.key === 'Escape' && !document.querySelector('.mcard')) close(); });
  show(Math.max(0, ATLAS.findIndex(m => m.id === WORLD)), true);
  el.querySelector('.atl-go').focus({ preventScroll:true });
  const iv = setInterval(() => { if (!el.isConnected){ clearInterval(iv); return; } const r = el.querySelector('.atl-rods b'); if (r) r.textContent = heartsNow() + '/' + heartMax(); }, 1000);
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
function switchWorld(w){
  if (S && S.phase !== 'over' && S.phase !== 'nohearts' && S.phase !== 'fire' && S.phase !== 'settle') saveRun();
  setWorld(w); wipe(); newGame(mode === 'duel' ? 'free' : mode); blip(523, .1, 'triangle', .06); setTimeout(() => blip(784, .14, 'triangle', .06), 90);
}
```

## 4. Görünüm ve animasyonlar (CSS)

```css
/* ---------- map screen ---------- */
.atl{--c:#09baca;position:fixed;inset:0;z-index:100;color:#fff;overflow:hidden;background:color-mix(in srgb,var(--c) 22%,#061322)}
.atl-bg{position:absolute;inset:-30px}
.atl-bg img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:blur(14px) saturate(1.15) brightness(.78);transform:scale(1.08);opacity:0;transition:opacity .5s ease}
.atl-bg img.on{opacity:1}
.atl-bg::after{content:'';position:absolute;inset:0;background:linear-gradient(170deg,color-mix(in srgb,var(--c) 35%,transparent),color-mix(in srgb,var(--c) 18%,#050b16) 80%)}
.atl-in{position:relative;z-index:1;height:100%;max-width:560px;margin:0 auto;display:flex;flex-direction:column;gap:12px;padding:max(14px,env(safe-area-inset-top)) 16px max(14px,env(safe-area-inset-bottom));box-sizing:border-box}
.atl-in > *{flex-shrink:0}
.atl-top{display:flex;align-items:center;justify-content:space-between;gap:10px}
.atl-ttl{display:grid;justify-items:center;line-height:1.1}.atl-ttl small{font:700 .72rem var(--display);letter-spacing:.14em;text-transform:uppercase;opacity:.85}.atl-ttl b{font:700 1.15rem var(--display)}
.atl-round{width:44px;height:44px;border-radius:50%;border:2.5px solid #fff;background:rgba(5,12,24,.35);color:#fff;display:grid;place-items:center;font:700 1.6rem/1 var(--display);cursor:pointer;padding:0;backdrop-filter:blur(4px)}
.atl-round svg{width:20px;height:20px}.atl-round:disabled{opacity:.35;cursor:default}
.atl-rods{display:flex;align-items:center;gap:6px;height:44px;padding:0 12px;border-radius:999px;border:2.5px solid #fff;background:rgba(5,12,24,.35);color:#fff;font:700 .95rem var(--display);cursor:pointer}
.atl-rods svg.rod{width:22px;height:22px}.atl-rods svg.rod path{stroke:#fff}
.atl-hero{position:relative;margin:0;flex:1 1 auto!important;min-height:200px;border-radius:26px;overflow:hidden;border:3px solid #fff;box-shadow:0 10px 0 rgba(0,0,0,.25),0 18px 40px rgba(0,0,0,.35);background:color-mix(in srgb,var(--c) 40%,#061322);touch-action:pan-y}
.atl-hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;user-select:none;-webkit-user-drag:none}
.atl-hero figcaption{position:absolute;inset:auto 0 0;padding:70px 18px 16px;background:linear-gradient(transparent,rgba(4,9,18,.86))}
.atl-hero small{font:700 .74rem var(--display);letter-spacing:.14em;text-transform:uppercase;color:#fff;opacity:.88}
.atl-hero h1{margin:4px 0 8px;font:700 clamp(1.8rem,8.4vw,2.6rem)/1.04 var(--display);text-shadow:0 3px 0 rgba(0,0,0,.35)}
.atl-pips{display:flex;flex-wrap:wrap;gap:5px}.atl-pips u{width:12px;height:12px;border-radius:50%;border:2px solid #fff;background:rgba(255,255,255,.15)}.atl-pips u.on{background:#ff4d4d}
.atl-hero .atl-round{position:absolute;top:50%;margin-top:-22px}.atl-prev{left:10px}.atl-next{right:10px}
.atl.lock .atl-hero img{filter:grayscale(.55) brightness(.75)}
.atl-status{margin:0;min-height:1.3em;font:700 .92rem/1.3 var(--display);text-align:center;text-shadow:0 1px 0 rgba(0,0,0,.4)}
.atl-rail{display:flex;gap:9px;overflow-x:auto;padding:6px 4px;scrollbar-width:none;scroll-snap-type:x proximity}
.atl-rail::-webkit-scrollbar{display:none}
.atl-tile{position:relative;flex:0 0 auto;width:58px;height:58px;border-radius:14px;border:2.5px solid rgba(255,255,255,.55);background-size:cover;background-position:center;cursor:pointer;padding:0;scroll-snap-align:center;transition:transform .15s}
.atl-tile b{position:absolute;right:2px;bottom:2px;font:700 .66rem var(--display);background:rgba(4,9,18,.8);color:#fff;border-radius:6px;padding:0 4px}
.atl-tile .atl-lk{display:none;position:absolute;left:2px;top:1px;font-style:normal;font-size:.8rem}
.atl-tile.lock{filter:grayscale(.85) brightness(.7)}.atl-tile.lock .atl-lk{display:block}
.atl-tile[aria-selected="true"]{border-color:#fff;box-shadow:0 0 0 3px var(--c),0 4px 0 rgba(0,0,0,.3);transform:translateY(-3px) scale(1.06)}
.atl-tile.on::after{content:'';position:absolute;left:50%;bottom:-9px;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:#fff}
.atl-go{height:58px;border-radius:999px;border:3px solid #0a1a2e;background:var(--yellow);color:#0a1a2e;font:700 1.2rem var(--display);box-shadow:0 6px 0 #0a1a2e;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}
.atl-go svg{width:20px;height:20px}
.atl-go:active{translate:0 4px;box-shadow:0 2px 0 #0a1a2e}
.atl-go:disabled{background:#c9ccd3;color:#3b4252;cursor:default;box-shadow:0 6px 0 #3b4252;border-color:#3b4252}
.atl button:focus-visible{outline:3px solid #fff;outline-offset:3px}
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

Harita adları `w_<id>`, tema satırları `wt_<id>` anahtarlarıyla 6 dilde tanımlıdır. Ekranın kendi metinleri: `at_h`, `at_soon`, `at_soon_d`, `at_go`, `at_buy`, `at_back`; kartın metinleri: `mc_tag`, `mc_nexth`, `mc_next`, `mc_open`, `mc_soon`, `mc_play`.
