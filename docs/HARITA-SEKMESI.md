# Harita sekmesi: kaynak kodu

Harita sekmesi oyunun tek kaynak dosyası `src/hooook.html` içindedir. Bu belge, o dosyadaki ilgili parçaları bir arada gösterir; kodu değiştirmek için `src/hooook.html` düzenlenir, sonra `npm run build` çalıştırılır.

İçindekiler:
1. Harita sırası, zorluk, boss sayıları ve açılma kuralları (JavaScript)
2. Elmasla açma fiyatları (JavaScript)
3. Harita sekmesinin kendisi: yol haritası, düğümler, çizgi ve kaydırma (JavaScript)
4. Görünüm ve animasyonlar (CSS)
5. Metinler

## 1. Harita sırası, zorluk, boss sayıları ve açılma kuralları

`MAPS` dizisindeki sıra yoldaki sıradır. Bir harita, bir öncekinin bütün bossları yenilince (ya da elmasla) açılır.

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

`turn` alanı yalnızca bu sürümden önce harita açmış oyuncuların haritalarını korumak için kullanılır (ilk açılışta bir kez). `gems`, yol haritasındaki elmas düğmesinin fiyatıdır.

```js
const UNLOCK = { space:{ turn:15, gems:30 }, dino:{ turn:25, gems:50 }, candy:{ turn:35, gems:70 }, arena:{ turn:40, gems:80 }, samurai:{ turn:50, gems:90 }, viking:{ turn:60, gems:100 }, egypt:{ turn:70, gems:110 }, castle:{ turn:80, gems:120 } };
```

## 3. Harita sekmesi (yol haritası)

`openWorlds()` sekmeyi çizer; `switchWorld()` seçilen haritaya geçer. Düğümler aşağıdan yukarı dizilir (`ys`), sağ-sol zikzak çizer (`xs`). Pembe yol yalnızca açılmış haritalara kadar çizilir ve açılışta akarak dolar.

```js
function openWorlds(){
  if (S.phase === 'fire' || S.phase === 'settle') return;
  const L = openLayer('maps'); if (!L) return;
  const sh = document.createElement('div'); sh.dataset.nav = 'maps'; sh.className = 'sheet shop maps road-sheet';
  const N = MAPS.length, GAP = 124, H = N * GAP + 70, xs = i => (i % 2 ? 71 : 29) + Math.sin(i * 2.1) * 4, ys = i => H - 110 - i * GAP;
  const node = (w, i) => { const D = MAPDEF[w], on = w === WORLD, open = isOpen(w), done = bossesDone(w), k = bossesDown(w), n = bossN(w), f = fisherOf(selFor(w)), x = xs(i), y = ys(i), pw = prevMap(w);
    const pips = `<span class="rpips">${Array.from({ length:n }, (_, j) => `<u class="${j < k ? 'on' : ''}"></u>`).join('')}</span>`;
    const status = !open ? T('lock_boss', { s:T(MAPDEF[pw].name), n:bossN(pw), k:bossesDown(pw) }) : on ? T('wm_on') : done ? T('rm_done') : bestOf(w) ? T('wm_best', { n:fmtN(bestOf(w)) }) : T('wm_new');
    return `<div class="rn${on ? ' on' : ''}${open ? '' : ' lock'}${done ? ' done' : ''}${x > 50 ? ' rt' : ''}" style="left:${x}%;top:${y}px;--i:${N - i}" data-i="${i}">
      <button type="button" class="rb" data-w="${w}" ${open ? '' : 'aria-disabled="true"'} style="--mc:${D.thumb}" aria-label="${T(D.name)}"><img alt="" src="${charThumb(f)}">${done ? '<i class="rk">✓</i>' : ''}${open ? '' : '<i class="rl">🔒</i>'}<em class="rnum">${i + 1}</em></button>
      <div class="rt2"><b>${T(D.name)}</b>${open ? pips : ''}<span>${status}</span>${!open && UNLOCK[w] ? `<button class="ctl wbuy" type="button" data-buy="${w}" ${gems < UNLOCK[w].gems ? 'disabled' : ''}>${svg('gem')}${UNLOCK[w].gems}</button>` : ''}${open && MAP_K[w] > 1 ? `<small>${T('rm_hard', { n:Math.round((MAP_K[w] - 1) * 100) })}</small>` : ''}</div></div>`; };
  sh.innerHTML = `<div class="top"><div><p class="note">${T('rm_note')}</p><h2>${T('wm_h')}</h2></div></div>
    <div class="road" style="height:${H}px"><svg class="rpath" aria-hidden="true"><path class="rp0"/><path class="rp1"/></svg>${MAPS.map(node).join('')}</div>
    <div class="acts"><button class="ctl" type="button" id="wClose">${svg('close')}${T('close')}</button></div>`;
  sh.querySelectorAll('.wbuy').forEach(b => b.addEventListener('click', () => { if (buyMap(b.dataset.buy)){ closeShop(); openWorlds(); } }));
  sh.querySelectorAll('.rb').forEach(b => b.addEventListener('click', () => { const w = b.dataset.w; if (!isOpen(w)){ const n = b.closest('.rn'); n.classList.remove('nope'); void n.offsetWidth; n.classList.add('nope'); blip(220, .08, 'square', .04); return; } closeShop(); shopBack = null; $('layer').hidden = true; if (w !== WORLD) switchWorld(w); }));
  sh.querySelector('#wClose').addEventListener('click', closeShop);
  L.appendChild(sh);
  // draw the winding road through the stops, then roll it out and scroll to the current map
  const road = sh.querySelector('.road'), drawPath = () => { const W = road.clientWidth; if (!W) return; road.style.setProperty('--lw', Math.max(80, Math.round(W * .71 - 58)) + 'px'); const pts = MAPS.map((_, i) => [xs(i) / 100 * W, ys(i) + 37]);
    let d = `M${pts[0][0]} ${pts[0][1] + 60}L${pts[0][0]} ${pts[0][1]}`; for (let i = 1; i < pts.length; i++){ const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], my = (y0 + y1) / 2; d += `C${x0} ${my} ${x1} ${my} ${x1} ${y1}`; }
    const svgEl = road.querySelector('svg'); svgEl.setAttribute('viewBox', `0 0 ${W} ${H}`); svgEl.setAttribute('width', W); svgEl.setAttribute('height', H);
    const p0 = road.querySelector('.rp0'), p1 = road.querySelector('.rp1'); p0.setAttribute('d', d);
    const upto = Math.max(0, MAPS.findIndex(w => !isOpen(w)) - 1), part = upto < 0 || MAPS.every(isOpen) ? pts.length - 1 : upto; let d1 = `M${pts[0][0]} ${pts[0][1] + 60}L${pts[0][0]} ${pts[0][1]}`; for (let i = 1; i <= part; i++){ const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], my = (y0 + y1) / 2; d1 += `C${x0} ${my} ${x1} ${my} ${x1} ${y1}`; }
    p1.setAttribute('d', d1); const len = p1.getTotalLength ? p1.getTotalLength() : 1000; p1.style.strokeDasharray = len; p1.style.strokeDashoffset = SET.calm ? 0 : len; requestAnimationFrame(() => { p1.style.transition = SET.calm ? 'none' : 'stroke-dashoffset 1.4s cubic-bezier(.4,0,.2,1)'; p1.style.strokeDashoffset = 0; }); };
  requestAnimationFrame(() => { drawPath(); const cur = sh.querySelector('.rn.on') || sh.querySelector('.rn'); cur?.scrollIntoView({ block:'center', behavior:SET.calm ? 'auto' : 'smooth' }); setTimeout(() => sh.querySelector('.rn.on .rb')?.focus({ preventScroll:true }), 400); });
}
function switchWorld(w){
  if (S && S.phase !== 'over' && S.phase !== 'nohearts' && S.phase !== 'fire' && S.phase !== 'settle') saveRun();
  setWorld(w); wipe(); newGame(mode === 'duel' ? 'free' : mode); blip(523, .1, 'triangle', .06); setTimeout(() => blip(784, .14, 'triangle', .06), 90);
}
```

## 4. Görünüm ve animasyonlar (CSS)

```css
/* ---------- roadmap ---------- */
.road-sheet{max-height:100%}
.road{position:relative;flex:none;margin:4px 0 8px;overflow:visible}
.rpath{position:absolute;inset:0;pointer-events:none;overflow:visible}
.rpath path{fill:none;stroke-linecap:round}
.rpath .rp0{stroke:rgba(31,29,26,.22);stroke-width:9;stroke-dasharray:.1 15}
.rpath .rp1{stroke:var(--pink);stroke-width:7}
.rn{position:absolute;width:74px;height:74px;margin-left:-37px;animation:rnin .5s cubic-bezier(.3,1.6,.5,1) both;animation-delay:calc(var(--i) * 60ms)}
.rn.rt{text-align:end}
.rn .rb{position:relative;flex:none;width:74px;height:74px;border-radius:50%;border:3px solid var(--ink);background:var(--mc);box-shadow:3px 4px 0 var(--ink);display:grid;place-items:center;padding:0;cursor:pointer;transition:transform .15s}
.rn .rb:active{transform:translateY(2px) scale(.96)}
.rn .rb img{width:62px;height:62px;border-radius:50%;object-fit:cover}
.rn.lock .rb{filter:grayscale(.85);opacity:.75;cursor:not-allowed}
.rn .rl{position:absolute;inset:auto auto -4px -4px;font-style:normal;font-size:20px}
.rn .rk{position:absolute;top:-6px;right:-6px;width:24px;height:24px;border-radius:50%;background:#00a95c;color:#fff;border:2px solid var(--ink);display:grid;place-items:center;font:700 .8rem var(--display);font-style:normal}
.rn .rnum{position:absolute;bottom:-8px;right:-4px;font:700 .7rem var(--display);font-style:normal;background:var(--yellow);border:2px solid var(--ink);border-radius:999px;padding:0 6px}
.rn.rt .rt2{left:auto;right:calc(100% + 12px)}
.rn.on .rb{margin:-6px;width:86px;height:86px;box-shadow:0 0 0 6px rgba(255,72,176,.35),3px 4px 0 var(--ink);animation:rnbob 1.8s ease-in-out infinite}
.rn.on .rb img{width:72px;height:72px}
.rn.on .rb::after{content:'';position:absolute;inset:-10px;border-radius:50%;border:3px dashed var(--pink);animation:rnspin 8s linear infinite}
.rn .rt2{position:absolute;top:50%;left:calc(100% + 12px);transform:translateY(-50%);width:max-content;max-width:var(--lw,120px);display:grid;gap:3px;background:var(--sheet);border:2px solid var(--ink);border-radius:14px;padding:6px 10px;box-shadow:2px 3px 0 var(--ink)}
.rn .rt2 b{font:700 .9rem/1.1 var(--display)}
.rn .rt2 span{font:600 .68rem/1.25 var(--display);color:var(--ink2)}
.rn .rt2 small{font:700 .64rem var(--display);color:#8a3414;letter-spacing:.02em}
.rn .rt2 .wbuy{justify-self:start;padding:4px 10px;font-size:.72rem;min-height:0}
.rn.rt .rt2 .wbuy{justify-self:end}
.rpips{display:flex;flex-wrap:wrap;gap:3px}.rn.rt .rpips{justify-content:flex-end}
.rpips u{width:9px;height:9px;border-radius:50%;border:1.5px solid var(--ink);background:#fff}.rpips u.on{background:#e8423f}
.rn.nope{animation:rnno .4s}
@keyframes rnin{from{opacity:0;transform:translateY(24px) scale(.7)}}
@keyframes rnbob{50%{transform:translateY(-5px)}}
@keyframes rnspin{to{transform:rotate(360deg)}}
@keyframes rnno{20%{transform:translateX(-6px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}
@media (prefers-reduced-motion:reduce){.rn,.rn.on .rb,.rn.on .rb::after{animation:none}}
```

## 5. Metinler

Yol haritasına özel metinler (6 dil):

| Dil | rm_note | rm_done | rm_hard |
|---|---|---|---|
| tr | Haritalar sırayla açılır: her haritanın bosslarını yen, yolun devamı açılsın. | Tüm bosslar yenildi | Zorluk +%{n} · ödül +%{n} |
| en | Maps open in order: beat a map’s bosses to open the road ahead. | All bosses beaten | Difficulty +{n}% · rewards +{n}% |
| es | Los mapas se abren en orden: vence a los jefes de un mapa para abrir el camino. | Todos los jefes vencidos | Dificultad +{n}% · premios +{n}% |
| pt | Os mapas abrem em ordem: vença os chefes de um mapa para abrir o caminho. | Todos os chefes vencidos | Dificuldade +{n}% · prêmios +{n}% |
| de | Karten öffnen sich der Reihe nach: Besiege die Bosse einer Karte, dann geht der Weg weiter. | Alle Bosse besiegt | Schwierigkeit +{n} % · Belohnung +{n} % |
| ar | تُفتح الخرائط بالترتيب: اهزم زعماء الخريطة ليُفتح الطريق. | هُزم كل الزعماء | الصعوبة +{n}% · المكافأة +{n}% |

Kilitli haritanın koşulu (`lock_boss`): {s} haritasındaki {n} bossu yen ({k}/{n}) · Beat the {n} bosses of {s} ({k}/{n}) …

Diğer kullanılan metinler (Türkçe / İngilizce): `wm_h`: Haritalar / Maps; `wm_on`: Buradasın / You are here; `wm_new`: Henüz oynamadın / Not played yet; `wm_best`: Rekorun: {n}. tur / Your best: round {n}; `map_open`: Yeni harita açıldı: {s}! / New map unlocked: {s}!
