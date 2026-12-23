# Hookly

![Hookly](assets/brand/hooook-logo.webp)

Tek parmakla kaptanını yönettiğin, yaratık sürülerine karşı 5 dakika hayatta kalıp haritanın boss'unu devirdiğin bir hayatta kalma oyunu. 25 harita, haritaya özgü yaratıklar ve tuzaklar, 6 dil. iOS (App Store) ve Android (Google Play) uygulaması; tarayıcıda `play/` klasöründen oynanır.

> **Durum:** Bu sürüm (`survivor` dalı) eski blok kırma oyununun yerini alıyor ve henüz yayınlanmadı. Mağazadaki 1.1.2 eski oyundur (`main` dalı).

## Nasıl oynanır

- **Hareket:** Ekranın herhangi bir yerinde parmağını kaydırırsın; kaptan o yöne yürür. Saldırmak için bir şey yapmazsın: silahlar kendiliğinden ateş eder.
- **Tur:** 5 dakika. Yaratıklar her yönden, giderek daha kalabalık gelir; her 30 sn'de bir çember dalgası, her 45 sn'de bir sandık düşüren elit, 4:34'te boss. Boss'u yenince harita tamamlanır, sonraki harita açılır.
- **Seviye:** Yaratıklar inci düşürür; incilerle seviye atlarsın ve üç güçten birini seçersin. 6 silah (yem atışı, şimşek zinciri, dönen kancalar, alev halkası, patlayan yem, delici zıpkın), en çok 4'ü aynı anda, her biri 6 seviye; 6 pasif güç.
- **Arena:** 2600×2600 sınırlı alan. Sol üstte mini harita ve bölge adı. Kayalar, haritaya özgü tuzaklar (lav, buz, girdap, kara girdap, bataklık, şurup, bataklık kum, katran), gökten düşen işaretli saldırılar ve renkli sunaklar (öfke, zaman durdu, fırtına, büyük mıknatıs, şifa).
- **Kaptanlar:** Her haritada 5 kaptan; her biri farklı silahla başlar. Kaptanlar altınla açılır ve eski sürümde açılmış kaptanlar açık kalır.
- **Kalıcı ilerleme:** Altın turlar arasında birikir. Geliştir ekranında 8 kalıcı yükseltme (can, hasar, hız, toplama alanı, atış hızı, altın, deneyim, zırh).
- **Zorluk:** Harita numarasıyla artar (yaratık canı ve hasarı, boss canı, tuzak gücü); ilk 3 harita yumuşaktır.

## Satın alma ve reklam

- **Elmas:** 100 / 550 / 1.200 elmas paketleri (App Store, Google Play; RevenueCat). Mağaza ekranında altına çevrilir (20 → 1.000, 100 → 6.000, 250 → 16.000). Reklamları kaldırma ve başlangıç paketi (ilk 48 saat) de satılır; "Satın alımları geri yükle" Ayarlar'da ve Mağaza'da.
- **Ara reklam:** Oyunun ortasında reklam yoktur. İki tur arasında ("Tekrar oyna" / "Ana menü"): ilk gün ve ilk 3 oyunda hiç, en çok 3 dakikada bir, "Reklamları kaldır" alınmışsa hiç.
- **Ödüllü reklam (isteğe bağlı):** turda bir kez canlanmak, turun altınını 2 katına çıkarmak.

## Eski sürümden gelen oyuncular

Altın (`sekme-coins`), elmas (`sekme-gems`), açılmış kaptanlar (`sekme-fishers`), "Reklamları kaldır" ve bulut yedeği kodu aynı anahtarlarla okunur; güncelleyen oyuncu bunları kaybetmez. Eski oyunun haritaları, atölyesi, görünümleri, oltaları, görevleri, etkinlikleri, sıralaması ve düellosu bu sürümde yok.

## Bilgisayarda denemek

```bash
npm ci
```

```bash
npm run build
```

```bash
npm run serve
```

Tarayıcıda `http://localhost:8080` adresini aç. Sonuna `#debug` eklersen testlerin kullandığı yardımcılar açılır (`window.__surv`, `window.App`), canlı sunucuya bağlanılmaz. `?lang=de` gibi bir ekle dil seçilir.

## Klasörler

| Yol | İçerik |
|---|---|
| `src/` | Oyunun kaynağı (ayrıntı: [docs/GELISTIRME.md](docs/GELISTIRME.md)) |
| `www/` | Uygulamaya giren derlenmiş sayfa (`npm run build` üretir, elle düzenlenmez) |
| `play/` | Tarayıcı sürümü (aynı sayfa) |
| `android/`, `ios/` | Capacitor projeleri |
| `assets/` | Simge, açılış ekranı, logo; `assets/maps` harita kartları ve yaratık/kaptan resimleri |
| `server/` | Sayaç, hata raporu, sürüm kontrolü ve bulut yedek sunucusu |
| `store/` | Mağaza görselleri ve metinleri (eski oyun; yenilenecek) |
| `tests/` | Otomatik testler (Playwright) |
| `tools/` | Derleme, ekran görüntüsü, denge botu, simge araçları |
| `docs/` | Rehberler |

## Uygulama kimliği

`com.mrtunahan.fisherman`, uygulama adı **Hookly**. Değiştirilemez.

## Geliştirme

[docs/GELISTIRME.md](docs/GELISTIRME.md). Yapay zekâ ajanlarıyla (Codex, Claude) ortak çalışma kuralları: [AGENTS.md](AGENTS.md). Yayın: [docs/ANDROID.md](docs/ANDROID.md), [docs/IOS.md](docs/IOS.md), [docs/YAYIN-KURULUMU.md](docs/YAYIN-KURULUMU.md). Sunucu: [docs/SUNUCU.md](docs/SUNUCU.md), [docs/SKOR-SUNUCUSU.md](docs/SKOR-SUNUCUSU.md).
