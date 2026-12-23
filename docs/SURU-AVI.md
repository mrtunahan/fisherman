# Sürü Avı (survivor modu)

Harita ekranının sağ altındaki **⚔️ Sürü Avı** düğmesi modu açar. Mod ayrı bir sayfadır (`www/sv/index.html`) ve oyunun üstünde tam ekran bir çerçevede çalışır. Açıkken oyunun kendi döngüsü ve müziği durur, harita ekranı kaldırılır; kapanınca harita ekranı yeniden kurulur.

## Dosyalar

| Dosya | Ne |
|---|---|
| `survivor/index.html` | Modun tek kaynağı (oyun, menü, dükkân) |
| `survivor/i18n.js` | Modun metinleri, 6 dil |
| `survivor/data.js` | Harita, kaptan, boss adları (6 dil) ve kaptan fiyatları. **Elle düzenlenmez**: `node tools/survivor-data.js` oyundan üretir |
| `survivor/art/pack-*.webp` | İlk 10 haritanın yaratık + kaptan paketleri (diğer 15 harita `www/maps/pack-*.webp` kullanır) |
| `tools/build.js` | `survivor/` içeriğini `www/sv/` ve `play/sv/` altına kopyalar, `maps/` ve `fonts/` yollarını `../` yapar |
| `tests/survivor.test.js` | Düğme, dil, ortak cüzdan, kaptan satın alma, geri tuşu ve kapanış testi |
| `tools/survivor-bot.js` | Otomatik oynayan denge botu |

Harita veya kaptan adı değişirse: `node tools/build.js && node tools/survivor-data.js && node tools/build.js`.

## Oyunla bağlantı (`window.hooklyHost`)

Oyun, çerçevedeki sayfaya şunları verir: `lang()`, `sound()`, `coins()`, `addCoins(n)`, `owns(id)`, `buyCap(id, cost)`, `ad()` (yalnızca uygulamada: gerçek ödüllü reklam), `stat(k)` (anonim sayaç `sv_*`), `close()`.

- **Altın** oyunun cüzdanıdır (`sekme-coins`). Turda kazanılan altın ve dükkân harcamaları doğrudan oraya yazılır.
- **Kaptanlar** oyunun kaptanlarıdır (`sekme-fishers`). Kilitli kaptan, oyundaki fiyatıyla moddan da açılabilir.
- **Harita kilitleri ve kalıcı yükseltmeler** moda özeldir (`surv-done`, `surv-ups`).
- **Canlanma** uygulamada gerçek ödüllü reklamla (`rewardAd`), tarayıcıda 1,5 sn'lik sahte reklamla.
- **Geri tuşu (Android)**: önce dükkânı kapatır / oyunu duraklatır / mod menüsüne döner, mod menüsündeyken moddan çıkar.

Çerçeve olmadan (`survivor/index.html` doğrudan açılınca) mod yerel altınla ve tüm kaptanlar açık çalışır; `?lang=de` gibi dil seçilebilir, `#all` tüm haritaları açar.
