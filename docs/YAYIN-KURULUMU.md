# Yayın öncesi kurulum (adım adım)

Bu adımlar Google'ın sitelerinde senin hesabınla yapılır. Sonunda çıkan kimlikleri (ID) bana göndermen yeterli; koda ben yerleştiririm. Menü adları Play Console'un sürümüne göre biraz farklı olabilir; parantez içinde İngilizcesini de yazdım.

---

## A. Gerçek reklamlar (AdMob) — ücretsiz

1. **admob.google.com** adresine Play Console'da kullandığın Google hesabıyla gir.
2. **Uygulamalar → Uygulama ekle** (Apps → Add app) → Platform: **Android** → "Uygulama desteklenen bir uygulama mağazasında listeleniyor mu?" sorusuna şimdilik **Hayır** → Ad: `Hooook` → **Ekle**.
3. Uygulamanın sayfasında **Uygulama kimliği** görünür, şu biçimde: `ca-app-pub-1234567890123456~1234567890`. **Bunu not al.**
4. **Reklam birimleri → Reklam birimi ekle** (Ad units → Add ad unit):
   - **Geçiş reklamı** (Interstitial) → Ad: `Tur arası` → **Reklam birimi oluştur** → kimliği not al (`ca-app-pub-…/…`).
   - Tekrar **Reklam birimi ekle** → **Ödüllü** (Rewarded) → Ad: `Kalp ve devam` → ödül miktarı 1, ödül öğesi `kalp` → oluştur → kimliği not al.
5. **Bana 3 kimliği gönder:** uygulama kimliği, geçiş reklamı kimliği, ödüllü reklam kimliği.

Önemli: Kendi gerçek reklamlarına asla tıklama, hesabın kapatılabilir. Ben koda koyarken senin telefonunu "test cihazı" olarak işaretleyeceğim.

Ödeme alabilmek için AdMob'da **Ödemeler** bölümünde adres ve vergi bilgilerini de doldurman gerekiyor (para 100 dolara ulaşınca ödenir).

---

## B. Gerçek satın almalar (Play Console + RevenueCat)

### B1. Ödeme profili ve ürünler (Play Console)

1. Play Console → **Ayarlar → Ödeme profili** (Payments profile): henüz yoksa oluştur (satıcı hesabı; banka bilgilerin).
2. Hooook → sol menü **Para kazanma → Ürünler → Uygulama içi ürünler** (Monetize → Products → In-app products).
   - Bu sayfa ancak faturalandırma içeren bir paket yüklendikten sonra açılır. Sürüm 8 bunu içeriyor; kapalı teste yüklediysen sorun yok.
3. **Ürün oluştur** ile şu 5 ürünü aç. **Ürün kimlikleri birebir aynı olmalı**:

| Ürün kimliği | Ad | Açıklama | Fiyat |
|---|---|---|---|
| `gems_small` | Bir avuç elmas | 100 elmas | 4,99 $ |
| `gems_medium` | Bir kova elmas | 550 elmas | 11,99 $ |
| `gems_large` | Bir sandık elmas | 1.200 elmas | 19,99 $ |
| `no_ads` | Reklamları kaldır | Tur arası reklamlar bir daha gelmez | 2,99 $ |
| `starter_pack` | Başlangıç paketi | 150 elmas + 5.000 altın + Kristof Kolomb | 1,99 $ |

   Fiyatı dolar olarak girince Play diğer ülkelerin fiyatlarını kendisi hesaplar. Her ürünü kaydedip **Etkinleştir**'e bas.

### B2. RevenueCat (ücretsiz; aylık 2.500 $ gelire kadar ücret yok)

1. **app.revenuecat.com** → ücretsiz hesap aç → **Create project** → `Hooook`.
2. **Apps → + New → Google Play Store** → Package name: `com.mrtunahan.fisherman`.
3. RevenueCat senden bir **Service Account JSON** dosyası ister. Sayfadaki **"How to set up"** bağlantısı her adımı resimli anlatır. Kısaca:
   - **console.cloud.google.com** → yeni proje → **APIs & Services → Library** → "Google Play Android Developer API" ve "Google Play Developer Reporting API" → **Enable**.
   - **IAM & Admin → Service Accounts → Create** → isim `revenuecat` → oluştur → **Keys → Add key → JSON** → dosya iner.
   - Play Console → **Kullanıcılar ve izinler → Yeni kullanıcı davet et** → service account'un e-posta adresi → izinler: **Finansal verileri görüntüleme**, **Siparişleri ve abonelikleri yönetme** → davet et.
   - İnen JSON'u RevenueCat'e yükle. (Google'ın bunu onaylaması 36 saate kadar sürebilir.)
4. RevenueCat → **Products → + New** → 5 ürün kimliğini ekle (`gems_small` …).
5. RevenueCat → **API keys** → `goog_` ile başlayan **Public app-specific API key**. **Bunu bana gönder.** (Bu anahtar herkese açık olabilecek türdendir; göndermen güvenli.)

### B3. Ücretsiz test satın alması

Play Console → **Ayarlar → Lisans testi** (License testing) → kendi Gmail adresini ekle → kaydet. Bu hesapla telefondan yaptığın satın almalar gerçek para çekmez ("Test kartı, her zaman onaylanır").

---

## C. İçerik derecelendirme anketi (IARC)

1. Play Console → Hooook → sol menüde en altta **Politika ve programlar → Uygulama içeriği** (Policy and programs → App content).
2. **İçerik derecelendirmesi** (Content rating) → **Anketi başlat**.
3. E-posta: `tunahankorkmaz6@gmail.com`, kategori: **Oyun**.
4. Hooook için doğru cevaplar:
   - Şiddet: **Hayır** (canlılar topla yakalanıyor, kan veya zarar yok)
   - Korku, cinsellik, küfür, uyuşturucu, alkol, tütün: **Hayır**
   - Kumar / simüle kumar: **Hayır** (boss sandığı oynayarak kazanılıyor, parayla açılan şans kutusu yok)
   - Kullanıcılar birbiriyle konuşabilir veya içerik paylaşabilir mi: **Hayır** (paylaşım telefonun kendi paylaşım menüsüyle yapılıyor, oyunda sohbet yok)
   - Konum paylaşımı: **Hayır**
   - Dijital ürün satın alma: **Evet**
5. **Kaydet → Derecelendirmeyi gönder.** Büyük ihtimalle PEGI 3 / Herkes çıkar.

Aynı **Uygulama içeriği** sayfasında ayrıca kontrol et:
- **Reklamlar:** "Uygulamam reklam içeriyor" → **Evet**.
- **Veri güvenliği:** "Cihaz veya diğer kimlikler" (reklam kimliği), "Uygulama etkileşimleri" ve "Satın alma geçmişi" işaretli olsun. Firebase'i açınca "Kilitlenme günlükleri" ve "Tanılama" da eklenecek.

---

## D. Hata ve analiz takibi (Firebase) — ücretsiz

1. **console.firebase.google.com** → **Proje ekle** → `Hooook` → Google Analytics: **Etkinleştir** → hesabı seç → oluştur.
2. Proje sayfasında **Android simgesi (Uygulama ekle)** → Paket adı: `com.mrtunahan.fisherman` → takma ad `Hooook` → **Uygulamayı kaydet**.
3. **google-services.json** dosyasını indir.
4. Dosyayı GitHub'da repoya yükle: github.com/mrtunahan/fisherman → `android/app` klasörüne gir → **Add file → Upload files** → dosyayı sürükle → **Commit changes**. (Bu dosya gizli değil; repoda durabilir.)
5. Firebase'de sol menü **Crashlytics → Etkinleştir**.
6. **Bana "yükledim" de.** Firebase eklentilerini ben ekleyeceğim. Dosya olmadan eklersem uygulama açılışta çökebileceği için önce dosyayı bekliyorum.

---

## E. Google Play Games (dünya sıralaması ve başarımlar) — ücretsiz

1. Play Console → Hooook → **Büyüme → Play Games Hizmetleri → Kurulum ve yönetim → Yapılandırma** (Grow → Play Games Services → Setup and management → Configuration).
2. "Oyununuz zaten Google API'lerini kullanıyor mu?" → **Hayır, oyunum Google API'lerini kullanmıyor** → oyun adı `Hooook` → **Oluştur**.
3. **Kimlik bilgileri → Kimlik bilgisi ekle** → Tür: **Android** → Google Cloud'da "OAuth izin ekranı" kurman istenir (bağlantıya tıkla; uygulama adı Hooook, e-posta adresin, **Harici** → kaydet) → geri dön → **Oluştur**. SHA-1 parmak izini Play Console kendisi doldurur.
4. **Skor tabloları → Skor tablosu oluştur** — şu 11 tabloyu aç (biçim: Sayısal, sıralama: Yüksek puan daha iyi):
   `En iyi tur`, `Deniz`, `Akademi`, `Uzay`, `Dino Bataklığı`, `Şurup Irmağı`, `Gladyatör Arenası`, `Samuray Vadisi`, `Viking Fiyordu`, `Nil Kıyısı`, `Ejderha Kalesi`
5. **Başarımlar → Başarım oluştur** — oyundaki 19 rozetin adlarıyla aç (rehberdeki Rozetler listesi). En az 5 başarım gerekiyor; 19'unu açmanı öneririm.
6. **Kaynakları al** (Get resources) düğmesi tüm kimlikleri tek bir XML metni olarak verir. **O metni bana gönder.**
7. **Yayınla** (Review and publish) → Play Games yapılandırmasını yayınla.

---

## Özet: bana göndereceklerin

- [ ] AdMob: uygulama kimliği + geçiş reklamı kimliği + ödüllü reklam kimliği
- [ ] RevenueCat: `goog_` ile başlayan public API key
- [ ] Firebase: `google-services.json` repoya yüklendi
- [ ] Play Games: "Kaynakları al" XML metni

Bunlar geldikçe koda ekleyip yeni sürüm için haber vereceğim.
