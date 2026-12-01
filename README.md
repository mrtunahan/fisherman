# Hooook

Oltayla yem fırlatıp sektirdiğin, balıkları ve deniz canlılarını denize kaçmadan yakaladığın bir bulmaca oyunu. Risograf baskı görünümünde, 6 dilde.

![Oyun](store/tr/screenshot-1.png)

## Oyunun içeriği

- **Geri çekerek nişan:** Ekrana dokunup aşağı çekersin, yem ters yöne gider. Nişangah ilk 3 sekmeyi ve ilk vurulacak canlıyı gösterir.
- **22 tür:** 15 balık ve dev canlı (Hamsi'den Kraken'e), 6 deniz canlısı ve patlayan Balon balığı. Ara sıra beş kat altın veren **altın canlılar** çıkar. Görülen türler rehberdeki katalogda açılır.
- **Kalpler:** Kalpler oyundan oyuna taşınır. Canlılar denize ulaşınca bir kalp gider. Her 10 dakikada bir kalp dolar (en çok 3, Yedek kalp yükseltmesiyle 5). 1 kalp 120, hepsini doldurmak en çok 300 altın. Kalp yoksa yeni oyun başlamaz.
- **Güç kartları:** Her 5 turda 13 karttan biri seçilir. Kartlar seviye atlar, birlikte iyi giden kartlar işaretlenir, kartlar altınla yenilenebilir.
- **Altın ve Atölye:** Her 10 avda 2 altın kazanılır (Gelir yükseltmesiyle 12'ye kadar). Altınla kalıcı yükseltmeler alınır.
- **Kaptanlar:** 5 kaptan, her birinin bonusu var: Ali Kaptan (ücretsiz), Kristof Kolomb (5 sekmelik nişangah, 5k), Kaptan Martı (+2 altın/10 av, 9k), Kara Sakal (3 kat altın canlı, 15k), Kaptan Kanca (%15 hasar, 22k). Kaptanlar elmasla da alınır (60, 100, 160, 240 elmas). Alınan kaptanlar kalıcıdır, istenen seçilir. Bonuslar günlük tahtada geçmez.
- **Elmas:** Google Play üzerinden gerçek parayla alınır: 100 elmas 4,99 $, 550 elmas 11,99 $, 1.200 elmas 19,99 $. Atölye'de altına çevrilir (20 → 1k, 100 → 6k, 250 → 16k). Kurulumu [docs/ANDROID.md](docs/ANDROID.md) içinde.
- **Günlük tahta:** Herkes aynı gün aynı dizilişle oynar. Seri sayacı ve paylaşılabilir sonuç metni vardır.
- **Sıralama ve paylaşım:** En çok ilerlenen tur, tüm zamanlar ve günlük olarak sıralanır. Sonuç tek dokunuşla paylaşılır. Sıralamanın uygulamada nasıl çevrimiçi olacağı için [docs/SUNUCU.md](docs/SUNUCU.md) dosyasına bak.
- **Reklam arası:** Her 10 turda bir reklam gösterilir, altınla geçilebilir. Uygulamada Google AdMob kullanılır, tarayıcıda yerine bir yer tutucu çıkar.
- **6 dil:** Türkçe, English, Español, Português, Deutsch, العربية. Arapçada ekran sağdan sola döner. Dil telefonun dilinden seçilir, ayarlardan değiştirilebilir.
- **Büyük sayılar** 1k, 1.5k, 2M biçiminde gösterilir.
- **Ayrıca:** kaldığın yerden devam, ilk oyun eğitimi, ayarlar (ses, titreşim, otomatik hızlanma, hareketi azalt), geniş ekran düzeni.

Bütün oyun tek bir dosyada: [`www/index.html`](www/index.html). Yazı tipleri (Archivo, IBM Plex Mono, IBM Plex Sans Arabic; SIL OFL) `www/fonts` içinde gömülü, oyun internetsiz çalışır. Kayıtlar cihazda tutulur (`localStorage`).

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

`capacitor.config.json` içindeki uygulama kimliği **`com.mrtunahan.fisherman`**, uygulama adı **Hooook**.

Uygulama kimliği Play Store'a ilk yüklemeden sonra **asla değiştirilemez**. Farklı bir kimlik istiyorsan ilk yüklemeden önce değiştir. Rehberde nasıl yapılacağı yazıyor.

## Geliştirme

Kaynak `src/hooook.html`, testler `tests/`, araçlar `tools/`. Ayrıntılar: [docs/GELISTIRME.md](docs/GELISTIRME.md). Yayın öncesi kurulum (reklam, satın alma, Firebase, Play Games): [docs/YAYIN-KURULUMU.md](docs/YAYIN-KURULUMU.md).
