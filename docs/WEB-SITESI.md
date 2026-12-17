# Hookly web sitesi: fisherman.dolcefarniente.com.tr

Tanıtım sayfası, destek, gizlilik, `app-ads.txt` ve tarayıcı sürümü kendi alan adında, skor sunucusunun çalıştığı sunucuda yayınlanır. Kaynak dosyalar: `site/` (tanıtım sayfası, simge, app-ads.txt), `privacy/`, `support/`, `play/`.

## 1. DNS

Alan adının DNS panelinde yeni kayıt:

| Tür | Ad | Değer |
|---|---|---|
| A | `fisherman` | sunucunun IP adresi (84.46.241.81) |

## 2. Sunucuda kurulum (bir kez)

```bash
cd /root/fisherman && git pull && sudo ./scripts/site-kur.sh fisherman.dolcefarniente.com.tr
```

Betik nginx sitesini kurar, dosyaları `/var/www/hookly` klasörüne kopyalar ve Let's Encrypt sertifikası alır. Sitede bir değişiklik olunca aynı komutu tekrar çalıştırmak yeterli.

## 3. app-ads.txt ve ana alan adı

Reklam ağları `app-ads.txt` dosyasını alt alan adının yanında **ana alan adında** da arar. Bu yüzden aynı satır `https://dolcefarniente.com.tr/app-ads.txt` adresinde de bulunmalı:

```
google.com, pub-7694350832593138, DIRECT, f08c47fec0942fa0
```

Ana alan adında başka bir oyun için bu dosya zaten varsa ve içinde aynı `pub-7694350832593138` satırı geçiyorsa bir şey yapmaya gerek yok (aynı AdMob hesabı).

## 4. Mağaza ve konsol adresleri

| Yer | Alan | Adres |
|---|---|---|
| App Store Connect → sürüm sayfası (her dil) | Marketing URL | `https://fisherman.dolcefarniente.com.tr/` |
| App Store Connect → sürüm sayfası (her dil) | Support URL | `https://fisherman.dolcefarniente.com.tr/support/` |
| App Store Connect → App Privacy | Privacy Policy URL | `https://fisherman.dolcefarniente.com.tr/privacy/` |
| Play Console → Mağaza ayarları → İletişim bilgileri | Web sitesi | `https://fisherman.dolcefarniente.com.tr/` |
| Play Console → Uygulama içeriği → Gizlilik politikası | URL | `https://fisherman.dolcefarniente.com.tr/privacy/` |
| RevenueCat → Project settings → Apps (iOS ve Android) | Privacy / Support (varsa) | yukarıdaki gizlilik ve destek adresleri |
| AdMob → Uygulamalar → app-ads.txt | Güncellemeleri kontrol et | mağazalar yeni adresi gösterdikten sonra |

App Store'da Marketing ve Support URL yalnızca yeni bir sürüm gönderilirken değişir; Privacy Policy URL ve Play Console adresleri hemen değiştirilebilir.

Eski `mrtunahan.github.io/fisherman/...` sayfaları açık kalır: eski sürümler ve düello bağlantıları onları kullanır.
