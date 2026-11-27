# Sekme

Oltayla yem fırlatıp sektirdiğin, balıkları ve deniz canlılarını denize kaçmadan yakaladığın bir bulmaca oyunu. Risograf baskı görünümünde, Türkçe.

![Oyun](store/screenshot-1.png)

## Oyunun içeriği

- **Geri çekerek nişan:** Ekrana dokunup aşağı çekersin, yem ters yöne gider. Nişangah ilk 3 sekmeyi ve ilk vurulacak canlıyı gösterir.
- **17 tür:** 10 balık (Hamsi'den Köpekbalığı'na), 6 deniz canlısı (Karides, Denizyıldızı, Yengeç, Denizanası, Kalamar, Ahtapot) ve patlayan Balon balığı. İlk kez görülen tür rehberdeki katalogda açılır.
- **Kalpler:** Oyuna 3 kalple başlanır. Canlılar denize ulaşınca bir kalp gider.
- **Güç kartları:** Her 5 turda 13 karttan biri seçilir. Kartlar seviye atlar ve birlikte iyi giden kartlar işaretlenir. Kartlar altınla yenilenebilir.
- **Altın ve Atölye:** Yakalanan her canlı altın verir. Altınla kalıcı yükseltmeler alınır.
- **Günlük tahta:** Herkes aynı gün aynı dizilişle oynar. Seri sayacı ve paylaşılabilir sonuç metni vardır.
- **Kaldığın yerden devam, ilk oyun eğitimi, ayarlar** (ses, titreşim, otomatik hızlanma, hareketi azalt) ve geniş ekran düzeni.

Bütün oyun tek bir dosyada: [`www/index.html`](www/index.html). Yazı tipleri (Archivo ve IBM Plex Mono, SIL OFL) `www/fonts` içinde gömülü, oyun internetsiz çalışır. Kayıtlar cihazda tutulur (`localStorage`).

## Bilgisayarda denemek

```bash
npm run serve
```

Ardından tarayıcıda `http://localhost:8080` adresini aç. Adresin sonuna `#debug` eklersen geliştirici yardımcıları açılır (`window.__sk`).

## Klasörler

| Yol | İçerik |
|---|---|
| `www/` | Oyunun kendisi (HTML, yazı tipleri) |
| `android/` | Capacitor'ın ürettiği Android Studio projesi |
| `assets/` | Simge ve açılış ekranı kaynakları (`npx @capacitor/assets generate --android` bunlardan üretir) |
| `store/` | Play Store görselleri: 512 simge, 1024×500 tanıtım görseli, 4 ekran görüntüsü (1080×1920) |
| `docs/` | [Android'e yükleme rehberi](docs/ANDROID.md) ve [sunucu/veritabanı rehberi](docs/SUNUCU.md) |

## Uygulama kimliği

`capacitor.config.json` içindeki uygulama kimliği **`com.mrtunahan.fisherman`**, uygulama adı **Sekme**.

Uygulama kimliği Play Store'a ilk yüklemeden sonra **asla değiştirilemez**. Farklı bir kimlik istiyorsan ilk yüklemeden önce değiştir. Rehberde nasıl yapılacağı yazıyor.
