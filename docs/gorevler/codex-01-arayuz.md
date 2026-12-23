# Codex görevi 01: Arayüzün görsel yenilenmesi

Önce `AGENTS.md` ve `docs/GELISTIRME.md` dosyalarını oku ve kurallarına uy. Çalışma dalı: `survivor`. `main` dalına dokunma.

## Amaç

Hookly, tek parmakla oynanan, 25 haritalı bir hayatta kalma oyunu (iOS + Android, Capacitor). Oyun çalışıyor; ekranlar ise sade ve dağınık duruyor. Mağazada öne çıkacak kadar **parlak, canlı, "oynamak istiyorum" dedirten** bir mobil oyun arayüzü istiyoruz. Hedef his: renkli, tombul, kalın kontürlü çizgi film tarzı. Bugünkü dil (kalın siyah kenarlar, altın sarısı butonlar, Fredoka yazı tipi, krem kartlar) korunsun ama çok daha cilalı olsun: derinlik, ışık, net hiyerarşi, tutarlı boşluklar, küçük canlı animasyonlar.

Başlamadan önce mevcut hâli gör:

```bash
npm ci
npm run build
npm run shots -- tr ar
```

Görüntüler `tests/out/shots/` altında: `menu`, `upgrade`, `settings`, `store`, `game`, `levelup`, `pause`, `over`, `menu-tablet`.

## Bu görev üç ayrı PR'dır (sırayla, her biri `survivor` dalına)

### PR 1: Ana menü ve üst çubuk (`codex/menu`)
- Logo + "SÜRÜ AVI" etiketi, altın ve elmas göstergeleri, ⚙️ ayarlar düğmesi tek bir düzenli **üst çubukta** dursun. Bugün altın/elmas göstergeleri logonun üstüne biniyor.
- **Harita şeridi:** kartlar daha büyük ve okunur olsun; seçili kart belirgin (parlama, hafif büyüme), kilitli kartlar şık bir kilit görünümüyle, tamamlananlar 🏆 rozetiyle. Kart resimlerinin içinde zaten "01 / 25" gibi bir numara yazılı; üstüne ikinci bir numara koyma.
- **Harita bilgisi satırı** (boss, tuzak, zorluk yıldızları) küçük ikonlu rozetlere dönüşsün.
- **Kaptan seçimi:** seçili kaptan büyük gösterilsin (portre + adı + başlangıç silahı ve açıklaması); diğerleri altta küçük seçim düğmeleri. Kilitli kaptanda kilit ve fiyat görünsün.
- **OYNA düğmesi** ana eylem olarak öne çıksın (hafif nabız animasyonu zaten var, daha iyi hâle getir). Düğmenin üç durumu var, üçü de güzel görünsün: normal "OYNA", kilitli harita ("🔒 Önce X boss'unu yen"), kilitli kaptan satın alma ("🔓 🪙 9000 ile aç", yeşil).
- "⬆️ Geliştir" ikincil düğme.
- **Tablet ve yatay ekran** (`menu-tablet`): bugün dar bir sütun ve boş kenarlar var. Geniş ekranda iki sütunlu bir düzen (solda harita şeridi ve bilgi, sağda kaptan ve OYNA) ya da daha iyi bir çözüm.
- **Yükleme ekranı** ("Yükleniyor…" düz yazısı): logolu, küçük animasyonlu bir açılış.

### PR 2: Oyun içi ekranlar (`codex/oyun-ekranlari`)
- **HUD** (`game`): süre, mini harita, öldürme/altın sayaçları, deneyim çubuğu, silah ve güç simgeleri, boss can çubuğu daha okunur ve uyumlu olsun. Oyun alanını kapatmasın. HUD 0,1 sn'de bir güncellenir; her karede DOM değiştirme.
- **Seviye atlama** (`levelup`): 3 güç kartı daha çekici olsun: nadirlik hissi, YENİ / Sv rozeti, kartların sırayla gelme animasyonu.
- **Duraklatma** (`pause`).
- **Sonuç ekranı** (`over`): kazanma ve kaybetme farklı hissettirsin (kazanınca kupa, ışık, konfeti; kaybedince daha sakin). İstatistikler (süre, avlanan, seviye, kazanılan altın) kartlarda, altın sayısı sayarak artsın. Düğme sırası ve önemi: "▶ Reklam izle, canlan" ve "Reklam izle: altınını 2 katına çıkar" (yeşil, ödüllü), sonra "Tekrar oyna", sonra "Ana menü". Bugün x2 düğmesi diğerlerinden geniş duruyor; düğme boyları tutarlı olsun.
- **Geliştir** (`upgrade`) ekranı: yükseltme kartlarında seviye ilerlemesi (ör. 3/8 noktaları), alınamayanlar soluk, maksimumdakiler "TAMAM" rozeti.

### PR 3: Ayarlar ve Mağaza (`codex/ayarlar-magaza`)
- `src/screens.js` içindeki **Ayarlar** ve **Mağaza** ekranları: başlık, bölüm başlıkları, satırlar ve geçiş düğmeleri cilalı olsun. Mağazada "Reklamları kaldır" ve "Başlangıç paketi" vitrin kartı gibi öne çıksın; elmas paketleri kart ızgarası; fiyatlar belirgin.
- `.toast`, ödüllü reklam bekleme ekranı (`.radbox`) ve güncelleme uyarısı (`.upd`) aynı görsel dilde.

## Kurallar (özet; tamamı `AGENTS.md` içinde)

- **Dokunabileceğin dosyalar:** `src/style.css`, `src/index.html`, `src/screens.js`, `src/i18n.js` (yeni metin gerekirse 6 dilin hepsine), yeni görseller `src/art/` altına.
- **`src/game.js`:** yalnızca menü/sonuç/seviye kartlarını oluşturan HTML parçaları için küçük değişiklikler yapabilirsin (`renderMenu`, `renderShop`, `showCards`, `gameOver` içindeki `innerHTML` ve sınıf adları). Oyun kurallarına (hız, hasar, süre, spawn, ekonomi) ve kayıt anahtarlarına dokunma. Değiştirdiğin yerleri PR açıklamasında listele.
- **`src/app.js`, `android/`, `ios/`, `server/`:** dokunma.
- **Element kimlikleri** (`id`) testlerde ve oyun kodunda kullanılıyor (`playBtn`, `shopBtn`, `setBtn`, `gemPill`, `purseN`, `gemN`, `maps`, `caps`, `mapInfo`, `capInfo`, `reviveBtn`, `x2Btn`, `againBtn`, `homeBtn`, `overTitle`, `overStats`, `ups`, `cards`, `hud` vb.). Kimlikleri koru; yapıyı değiştireceksen hem kodu hem testi güncelle.
- **6 dil ve RTL:** tr, en, es, pt, de, ar. Uzun Almanca metinler taşmasın; Arapçada (`dir="rtl"`) düzen aynalansın. Her PR'da `npm run shots -- tr de ar` görüntülerine bak.
- **Akıcılık:** Oyun sırasında görünen öğelerde ağır `filter`, `backdrop-filter`, büyük `box-shadow` animasyonu yok. Animasyonlar `transform` ve `opacity` ile. `prefers-reduced-motion` açıksa animasyonlar dursun.
- **Güvenli alan:** çentik ve alt çubuk için `env(safe-area-inset-*)`. Dokunma hedefleri en az 40×40 px.
- **Telif:** başka oyunlardan görsel, karakter, ikon seti kopyalama. Emoji ve CSS ile çizim serbest; yeni bir yazı tipi gerekirse SIL OFL lisanslı olsun ve `www/fonts/` altına konsun.
- **Gizli bilgi** (anahtar, şifre, kişisel veri) PR'a girmez.

## Her PR'dan önce

```bash
npm run build
npm test
npm run shots -- tr de ar
```

- `npm test` geçmeli. `www/` ve `play/` değişikliklerini de commit et.
- PR açıklamasına şunları yaz: değişen ekranlar, önce/sonra ekran görüntüleri (en az `tr`, ayrıca `ar`), `game.js` içinde değiştirdiğin yerler varsa liste, ve bilinçli olarak bıraktığın sorunlar.

## Kabul ölçütleri

- 9 ekranın hepsi 390×844 telefonda ve 1024×768 tablette düzgün: taşma yok, binme yok, kesilme yok.
- tr, de ve ar ekran görüntülerinde metinler sığıyor, RTL doğru.
- `npm test` yeşil, konsolda hata yok.
- Orta seviye bir telefonda oyun sırasında takılma yok (HUD ve efekt değişiklikleri hafif).
