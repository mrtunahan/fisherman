# iOS (App Store) yayını

iOS projesi `ios/` klasöründe. Android'den tamamen ayrı: `ios/` içindeki hiçbir dosya Android derlemesine girmez, `android/` klasörüne de dokunulmadı. Oyun kodu tek (`src/hooook.html`); platforma göre değişen tek şeyler reklam birimleri, RevenueCat anahtarı ve mağaza bağlantısı (`PLATFORM` sabiti, Android'de değerler eskisiyle aynı).

## Hazır olanlar

| Ne | Nerede |
|---|---|
| Uygulama adı "Hookly", paket kimliği `com.mrtunahan.fisherman`, sürüm 1.0.9 (build 1) | Xcode proje ayarları |
| Yalnızca iPhone, yalnızca dikey | `TARGETED_DEVICE_FAMILY = 1`, `Info.plist` |
| Simge (1024 px, saydamlıksız) | `ios/App/App/Assets.xcassets/AppIcon.appiconset/` (kaynak: `assets/brand/hookly-icon-1024.png`) |
| Açılış ekranı (giriş posteri, yazısız) | `Assets.xcassets/Splash.imageset/` (yeniden üretmek: `python3 tools/ios-art.py`) |
| AdMob uygulama kimliği (şimdilik Google'ın **test** kimliği), SKAdNetwork listesi | `Info.plist` → `GADApplicationIdentifier`, `SKAdNetworkItems` |
| Reklam takibi izni metni (ATT) ve izin sorusu | `Info.plist` → `NSUserTrackingUsageDescription`; oyun, reklamlar başlarken bir kez sorar |
| Şifreleme beyanı ("standart dışı şifreleme yok") | `Info.plist` → `ITSAppUsesNonExemptEncryption = NO` |
| Çentik ve alt çubuk boşlukları | oyunun CSS'inde `env(safe-area-inset-*)` |
| App Store ekran görüntüleri, 6 dil, 1290 × 2796 | `store/<dil>/ios/screenshot-1..8.png` (yeniden üretmek: `APPLE=1 npm run store-images`) |

## Mac'te ilk kurulum (bir kez)

```bash
# 1. Homebrew yoksa: https://brew.sh adresindeki tek satırlık komut
brew install node cocoapods
# 2. Projeyi indir
git clone https://github.com/mrtunahan/fisherman.git
cd fisherman
npm install
# 3. Oyunu derle ve iOS'a kopyala, kütüphaneleri kur
npm run build
npx cap sync ios
# 4. Xcode'da aç (.xcworkspace açılır, .xcodeproj değil)
npx cap open ios
```

Sonraki güncellemelerde: `git pull && npm install && npm run build && npx cap sync ios`.

## Xcode'da

1. Sol listede **App** projesi → **App** hedefi → **Signing & Capabilities**:
   - **Automatically manage signing** açık, **Team**: Apple geliştirici hesabın (hesap onaylanınca görünür; Xcode → Settings → Accounts'tan Apple ID ile giriş yap).
   - **+ Capability** → **In-App Purchase** ekle.
2. **General** sekmesinde Version `1.0.9`, Build `1`. Her yeni yüklemede Build'i bir artır (2, 3, …).
3. Telefonda denemek için iPhone'u kabloyla bağla, üstten cihazı seç, ▶ (Run). İlk seferde iPhone'da Ayarlar → Genel → VPN ve Cihaz Yönetimi'nden geliştiriciye güven.
4. App Store'a yüklemek için cihaz olarak **Any iOS Device (arm64)** seç → **Product → Archive** → açılan pencerede **Distribute App → App Store Connect → Upload**.

## Yayından önce doldurulacaklar (şu an test değerleri)

| Ne | Nereden alınır | Nereye yazılır |
|---|---|---|
| AdMob **iOS** uygulama kimliği (`ca-app-pub-…~…`) | AdMob → Uygulamalar → Uygulama ekle → iOS | `ios/App/App/Info.plist` → `GADApplicationIdentifier` |
| AdMob iOS reklam birimleri (geçiş + ödüllü) | AdMob → iOS uygulaması → Reklam birimleri | `src/hooook.html` → `ADMOB` (iOS satırı), `testing:false` |
| RevenueCat iOS anahtarı (`appl_…`) | RevenueCat → Project → Apps → App Store uygulaması ekle | `src/hooook.html` → `RC_KEY` |
| App Store kimliği (bağlantıdaki sayı) | App Store Connect → Uygulama Bilgileri → Apple ID | `src/hooook.html` → `APP_STORE_ID` (paylaşım bağlantıları iPhone'da App Store'a gider) |

Uygulama içi ürünler App Store Connect'te Android'dekiyle **aynı kimliklerle** açılmalı (oyun aynı kimlikleri ister). Satın almaların çalışması için App Store Connect → İş (Business) bölümünde **Ücretli Uygulamalar sözleşmesi**, vergi ve banka bilgileri tamamlanmalı.

## App Store Connect

1. **Uygulamalar → + → Yeni Uygulama**: iOS, ad `Hookly: At ve Kır`, birincil dil Türkçe, paket kimliği `com.mrtunahan.fisherman`, SKU `hookly-ios`.
2. **Uygulama Gizliliği**: gizlilik politikası adresi (`https://mrtunahan.github.io/fisherman/privacy/`), toplanan veriler: AdMob için cihaz kimliği, reklam verisi, kullanım ve tanılama verisi (takip amaçlı: evet); düello/sıralama için oyuncu adı ve oyun içi veriler (kimlikle bağlantılı değil).
3. **Yaş derecelendirmesi** anketi (şiddet yok; reklam var).
4. **Fiyat**: ücretsiz.
5. **Sürüm sayfası**: ekran görüntüleri `store/<dil>/ios/` (6,9" alanına), açıklamalar `docs/MAGAZA-METINLERI.md`, anahtar kelimeler, destek adresi.
6. Derleme işlendiğinde (10–30 dk) **TestFlight**'ta kendi telefonunda dene, sonra sürüme ekle ve **İncelemeye gönder**.
