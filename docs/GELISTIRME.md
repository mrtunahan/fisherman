# Geliştirme

Oyunun tamamı tek bir dosyada: **`src/hooook.html`**. Değişiklikleri burada yaparsın.

## Klasörler

| Klasör | İçerik |
|---|---|
| `src/hooook.html` | Oyunun kaynağı (HTML, CSS, JavaScript, 6 dilin metinleri) |
| `www/` | Android uygulamasının gösterdiği sayfa. `www/index.html` kaynaktan üretilir; elle düzenleme |
| `tools/build.js` | `src/hooook.html` → `www/index.html` |
| `tests/` | Otomatik testler (Playwright) |

Yeni sistemlerin testi `tests/progress.test.js`: olta harcama, zamana karşı (süre, saat, skor), 10 turda bir boss, harita sırası, harita zorluğu, savaşçı metinleri, harita yolu ve profil ekranı. Debug modunda `__sk.shoot` oltayı kendisi öder; olta harcamayı denemek için `localStorage['sekme-paytest']` ayarla.
| `tools/balance.js` | Denge simülasyonu: bir bot yüzlerce tur oynar, ortalama turu ve altını ölçer |
| `tools/store-images.js` | 6 dilde Play Store ekran görüntüleri ve öne çıkan grafik (`store/<dil>/`) |
| `server/` | İsteğe bağlı skor ve yedek sunucusu (`docs/SKOR-SUNUCUSU.md`) |
| `android/` | Capacitor Android projesi |

## Komutlar

```bash
npm ci
```

```bash
npm run build
```

```bash
npm test
```

`npm test` bütün testleri sırayla çalıştırır (10–15 dakika). Hızlı bir kontrol için:

```bash
npm run test:quick
```

Tarayıcıda denemek için `npm run serve`, sonra `http://localhost:8080`. Adresin sonuna `#debug` eklersen testlerin kullandığı `window.__sk` yardımcıları açılır.

## Testler ne kontrol ediyor

- **bot**: 10 harita × 3 mod oyunu sonuna kadar oynar; çakışma, bozuk sayı, takılma arar
- **cards**: 13 güç kartının her biri açıklamasındaki gibi mi
- **mechanics**: Atölye yükseltmeleri, kaptan ve seviye bonusları, haftalık etkinlik, günlük tahta ve düellonun eşitliği
- **deep-play**: boss, özel canlılar, engeller, görünümler, akvaryum
- **features**: alt menü, harita kilitleri, görevler, ödüllü reklam, paylaşım kartı
- **edge-cases**: düello kodu, 150. tur, haritalar arası kayıt, kalpler
- **ui-audit**: 6 ekran boyutu × 3 dil × 17 ekran; taşma, kesik yazı, küçük düğme, kontrast
- **i18n**: her metnin 6 dilde ve 10 haritada karşılığı var mı
- **server**: skor sunucusu
- **glory**, **maps-duel**: rekor kutlaması, rozetler, harita ekranı, düello
- **season**: oltalar (3 × 3 kalp), prizma ve güç halkası, haftanın 3 etkinliği, haftalık ve aylık görevler, başlangıç kalkanı, düello bağlantısı
- **powers**: kaptan yem güçleri (kritik, delici, zincir, alev, patlama), seviyeyle artış, altınla güçlendirme, günlük/düelloda kapalı olması

GitHub'a her gönderimde `.github/workflows/test.yml` bunları çalıştırır. Sonucu repodaki **Actions** sekmesinde görürsün; başarısız olursa ekran görüntüleri "test-ciktilari" olarak indirilebilir.

## Yeni sürüm

1. `src/hooook.html`'de değişikliği yap, `npm run build`, `npm test`.
2. `package.json` içindeki `version` alanını artır (ör. 1.0.8).
3. Sunucuda: `./scripts/android-derle.sh <versionCode> <sürüm>` (betik `tools/build.js`'i de çalıştırır).


## Web sürümü ve düello bağlantıları

`npm run build` oyunu `www/index.html` yanında `play/index.html` olarak da yazar. GitHub Pages bunu `https://mrtunahan.github.io/fisherman/play/` adresinde yayınlar. Düello bağlantıları `play/?d=KOD` biçimindedir; açan kişiye davet penceresi çıkar ve aynı tahta başlar.
