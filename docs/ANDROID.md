# Android sürümünü Play Store'a yükleme

Bu rehber, repodaki projeyi kendi bilgisayarında derleyip Google Play'e yüklemeni adım adım anlatıyor. Kurulumlar bir kez yapılır; sonraki güncellemeler 10 dakika sürer.

> Play Console kuralları sık değişir. Aşağıdaki sayılar (ücret, test kişi sayısı, gün sayısı, hedef API) yazıldığı tarihteki bilgilerdir. Console'da gördüğün uyarı her zaman önceliklidir.

## 1. Bilgisayarına bir kez kuracakların

1. **Node.js** (LTS sürümü): <https://nodejs.org>
2. **Android Studio**: <https://developer.android.com/studio>. İlk açılışta önerilen SDK'ları kurmasına izin ver. Java (JDK) Android Studio ile birlikte gelir.
3. **Git**, ardından repoyu indir:

```bash
git clone https://github.com/mrtunahan/fisherman.git
```

```bash
cd fisherman
```

```bash
npm install
```

## 2. Oyunu Android projesine aktar ve aç

`www/` klasöründe her değişiklikten sonra bunu çalıştır:

```bash
npx cap sync android
```

Android Studio'da açmak için:

```bash
npx cap open android
```

Android Studio açılınca Gradle senkronizasyonunun bitmesini bekle (sağ altta ilerleme çubuğu). Üstteki cihaz menüsünden bir emülatör ya da USB ile bağlı telefonunu seç ve yeşil ▶ düğmesine bas. Oyun telefonda açılır.

> Telefonla denemek için telefonda **Geliştirici seçenekleri → USB hata ayıklama** açık olmalı.

## 2½. Android Studio olmadan, Ubuntu sunucuda derleme

Paketi bir Ubuntu sunucuda terminalden üretebilirsin. Kurulum bir kez yapılır; sonra her sürüm tek komut.

```bash
sudo apt update && sudo apt -y install openjdk-21-jdk-headless unzip git curl
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt -y install nodejs
mkdir -p ~/android-sdk/cmdline-tools && cd ~/android-sdk/cmdline-tools
curl -fLo tools.zip https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip
unzip -q tools.zip && mv cmdline-tools latest && rm tools.zip
echo 'export ANDROID_HOME=$HOME/android-sdk' >> ~/.bashrc
echo 'export PATH=$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$PATH' >> ~/.bashrc
source ~/.bashrc
yes | sdkmanager --licenses
sdkmanager "platform-tools" "platforms;android-36" "build-tools;36.0.0"
git clone https://github.com/mrtunahan/fisherman.git ~/fisherman
```

**Yükleme anahtarı:** Bir kez oluşturulur ve **asla kaybedilmemeli**. Kaybedilirse güncelleme yüklenemez.

```bash
keytool -genkeypair -v -keystore ~/hooook-upload.jks -alias hooook -keyalg RSA -keysize 2048 -validity 10000
```

`android/keystore.properties` dosyası git'e girmez. İçeriği şöyle olmalı:

```
storeFile=/home/KULLANICI/hooook-upload.jks
storePassword=ŞİFRE
keyAlias=hooook
keyPassword=ŞİFRE
```

**Her sürümde** versionCode'u bir öncekinden büyük ver:

```bash
cd ~/fisherman && ./scripts/android-derle.sh 1 1.0
```

Çıkan dosya şurada: `android/app/build/outputs/bundle/release/app-release.aab`. Bilgisayarına `scp` ile indirip Play Console'a yükle.

## 3. Uygulama kimliğine son kez karar ver

Şu anki kimlik `com.mrtunahan.fisherman`. Değiştirmek istersen **ilk yüklemeden önce** şu dosyalarda değiştir, sonra `npx cap sync android` çalıştır:

- `capacitor.config.json` → `appId`
- `android/app/build.gradle` → `namespace` ve `applicationId`
- `android/app/src/main/res/values/strings.xml` → `package_name` ve `custom_url_scheme`
- `android/app/src/main/java/com/mrtunahan/fisherman/MainActivity.java`: klasör yolu ve dosyanın ilk satırındaki `package`

## 4. Hedef API seviyesini kontrol et

Google Play yeni uygulamaların yakın tarihli bir Android sürümünü hedeflemesini ister. Proje şu an **API 36** (Android 16) hedefliyor (`android/variables.gradle`).

Play Console yüklemede "hedef API seviyesi" uyarısı verirse `android/variables.gradle` içinde `compileSdkVersion` ve `targetSdkVersion` değerlerini istenen sayıya çıkar. Android Studio eksik SDK'yı indirmeyi önerecektir.

## 5. İmzalı paket (.aab) üret

Play Store `.apk` değil `.aab` (Android App Bundle) ister.

1. Android Studio'da: **Build → Generate Signed App Bundle or APK → Android App Bundle**.
2. **Create new...** ile bir **yükleme anahtarı (keystore)** oluştur.
   - Dosyayı repo dışında güvenli bir yere kaydet.
   - Şifreleri bir şifre yöneticisine yaz.
   - **Bu dosyayı kaybedersen güncelleme yükleyemezsin** (Play'in anahtar sıfırlama süreci var ama uzun sürer). Keystore'u asla GitHub'a gönderme.
3. **release** seç ve bitir. Dosya `android/app/release/app-release.aab` konumuna yazılır.

**Her yeni yüklemede** `android/app/build.gradle` içindeki `versionCode`'u 1 artır (1, 2, 3…). `versionName` görünen sürümdür ("1.0", "1.1"…).

## 6. Google Play Console hesabı

1. <https://play.google.com/console> adresinden geliştirici hesabı aç. Tek seferlik **25 USD** ödeme ve kimlik doğrulaması var.
2. Hesap türünü seç:
   - **Kişisel hesap:** Yeni kişisel hesaplar yayına çıkmadan önce **kapalı test** yapmak zorunda. Kural: en az **12 test kullanıcısı**, **14 gün boyunca** kesintisiz katılmalı. Bu süre biter bitmez "üretime erişim" başvurusu yapılır.
   - **Kuruluş hesabı:** Bu zorunluluk yok, ama D-U-N-S numarası gerekiyor.

Kapalı test şartı için arkadaşlarından şimdiden 12+ Gmail adresi toplamaya başla. 14 gün sayacı ancak 12 kişi katıldıktan sonra işlemeye başlıyor.

## 6½. Reklamlar (Google AdMob)

Oyun her 10 turda bir **geçiş reklamı** (interstitial) gösterir. Oyuncu isterse 30 altınla geçebilir.

Repo şu an Google'ın herkese açık **test** kimlikleriyle geliyor. Test reklamları "Test Ad" yazısıyla görünür ve para kazandırmaz. Yayından önce kendi kimliklerinle değiştir:

1. <https://admob.google.com> adresinden hesap aç ve **Uygulama ekle → Android** seç. Uygulama henüz mağazada yoksa "listelenmemiş" diye ekle, sonra bağlarsın.
2. Sana bir **uygulama kimliği** verilir: `ca-app-pub-XXXXXXXX~YYYYYYYY`. Bunu `android/app/src/main/AndroidManifest.xml` içindeki `com.google.android.gms.ads.APPLICATION_ID` değerine yaz.
3. **Reklam birimi → Geçiş (Interstitial)** oluştur. Sana `ca-app-pub-XXXXXXXX/ZZZZZZZZ` biçiminde bir kimlik verilir. `www/index.html` içinde `const ADMOB =` satırını bul:
   - `interstitial` değerine bu kimliği yaz.
   - `testing` değerini `false` yap.
4. **Gizlilik ve mesajlaşma** bölümünden bir **GDPR onay mesajı** oluştur. Avrupa'daki oyunculara oyun açılışta bunu kendisi gösterir.
5. Sitende `app-ads.txt` yayınla. AdMob sana içeriğini verir. Bu adım reklam gelirini korur.
6. Play Console'da:
   - **Reklamlar** sorusuna **Evet** de.
   - **Veri güvenliği** formunda reklam kimliği ve cihaz kimliği "reklam amaçlı toplanıyor" olarak işaretlenmeli. AdMob'un yardım sayfası hangi kutuların işaretleneceğini listeler.

> Kendi reklamına kendin tıklama. Geliştirme sırasında test kimlikleriyle çalış; aksi halde AdMob hesabı kapatılabilir.

## 6⅝. Elmas satışı (gerçek parayla)

Oyunda elmas paketleri var: **Bir avuç (100)**, **Bir kova (550)**, **Bir sandık (1.200)**. Elmaslar Atölye'nin "Elmas" sekmesinde altına çevriliyor (20 → 1k, 100 → 6k, 250 → 16k altın) ve kaptanlar doğrudan elmasla da alınabiliyor (60 / 100 / 160 / 240).

Google, uygulama içindeki dijital ürünlerin **yalnızca Google Play Faturalandırma** ile satılmasına izin verir. Ödemeyi ve satın alma doğrulamasını üstlenmesi için repoya **RevenueCat** eklentisi (`@revenuecat/purchases-capacitor`) eklendi. RevenueCat belirli bir aylık gelire kadar ücretsizdir.

1. **Play Console → Para kazanma → Ürünler → Uygulama içi ürünler** bölümünde üç ürün oluştur. Kimlikleri tam olarak şunlar olmalı:
   - `gems_small`
   - `gems_medium`
   - `gems_large`

   Fiyatlar:
   - `gems_small` (100 elmas): **4,99 $**
   - `gems_medium` (550 elmas): **11,99 $**
   - `gems_large` (1.200 elmas): **19,99 $**

   Play Console her ülke için yerel fiyatı otomatik önerir. Ürün oluşturmak için önce bir `.aab`'nin en az bir test kanalına yüklenmiş olması gerekir.
2. Play Console → **Ayarlar → Ödeme profili** doldurulmuş olmalı; aksi halde satış yapamazsın.
3. <https://app.revenuecat.com> adresinde proje aç ve Google Play uygulamasını bağla. Bunun için bir hizmet hesabı JSON dosyası gerekiyor; RevenueCat adım adım anlatıyor.
4. RevenueCat'te üç ürünü içe aktar ve **tüketilebilir (consumable)** olarak işaretle.
5. RevenueCat'in verdiği **genel Android anahtarını** (`goog_...` ile başlar) kopyala. `www/index.html` içinde `const RC_KEY =` satırına yapıştır.
6. **Test etmek için:** Play Console → **Lisans testi** bölümüne kendi Gmail adresini ekle. Test satın almaları para çekmez.

Fiyatlar uygulamada Google Play'den okunur ve oyuncunun para biriminde görünür. Anahtar girilmediyse ya da oyun tarayıcıda açıldıysa paketler pasif durur ve "yalnızca uygulamada" notu çıkar.

> **Bilinen sınır:** Elmas ve altın şu an telefonda saklanıyor. Uygulama silinirse satın alınan elmaslar da gider. Mağaza sürümü için bulut kaydı eklenmeli (bkz. [SUNUCU.md](SUNUCU.md)). Ayrıca elmasları ödemeden hemen sonra harcatmak, örneğin hemen altına çevirtmek, kaybolma riskini azaltır.

## 6¾. Diller

Oyun 6 dilde: Türkçe, İngilizce, İspanyolca, Portekizce, Almanca, Arapça. Play Console → **Mağaza girişi → Çeviri ekle** ile her dil için ayrı başlık ve açıklama girebilirsin. Ekran görüntülerini de istersen o dilde çekebilirim.

## 7. Uygulamayı oluştur ve mağaza sayfasını doldur

Console → **Uygulama oluştur**: ad "Hookly", varsayılan dil Türkçe, tür **Oyun**, ücretsiz.

**Mağaza girişi** (görseller `store/` klasöründe hazır):

| Alan | Dosya / öneri |
|---|---|
| Uygulama simgesi 512×512 | `store/icon-512.png` |
| Öne çıkan görsel 1024×500 | `store/<dil>/feature-graphic.png` |
| Telefon ekran görüntüleri (en az 2) | `store/<dil>/screenshot-1.png` … `screenshot-6.png` |
| Kısa açıklama (80 karakter) | Oltanı at, yemi sektir, balıkları denize kaçmadan yakala! |
| Uzun açıklama | README'deki "Oyunun içeriği" bölümünden derlenebilir |
| Kategori | Oyun → Bulmaca (ya da Gündelik) |

**Uygulama içeriği** bölümünde doldurulması zorunlu formlar:

- **Gizlilik politikası URL'si:** Zorunlu. Oyunun kendisi kişisel veri toplamıyor ama Google AdMob reklam göstermek için reklam kimliği kullanıyor; politika bunu söylemeli. Örneğin GitHub Pages ya da Google Sites ile yayınlanabilir.
- **Veri güvenliği:** Oyunun kendisi kişisel veri toplamıyor. AdMob reklam kimliği, RevenueCat ise satın alma geçmişi topluyor; ikisini de formda belirt. Sunucu eklenince bu form tekrar güncellenmeli (bkz. [SUNUCU.md](SUNUCU.md)).
- **Reklamlar:** **Evet** (AdMob). Bkz. 6½.
- **İçerik derecelendirmesi (IARC anketi):** Şiddet yok, kumar yok. Muhtemelen "3+" çıkar.
- **Hedef kitle:** 13 yaş altını seçersen "Aileler" politikaları devreye girer ve ek şartlar gelir. İlk sürümde 13+ seçmek süreci kolaylaştırır.
- **Uygulama erişimi:** Giriş gerektirmiyor.

## 8. Test kanallarıyla yükle

1. **Dahili test** (en hızlısı, dakikalar içinde): `.aab` dosyasını yükle, kendi e-postanı test kullanıcısı olarak ekle, verilen linkten telefona kur. Burada her şeyin yolunda olduğunu doğrula.
2. **Kapalı test:** Aynı paketi yükle (ya da dahili sürümü terfi ettir) ve 12+ test kullanıcısını ekle. Katılım linkini onlara gönder. 14 gün say.
3. **Üretime erişim başvurusu:** Console soracak: kaç test kullanıcısı vardı, ne geri bildirim aldın, ne düzelttin. Kısa ama dürüst cevaplar ver.
4. **Üretim:** Onaydan sonra paketi üretime gönder. İlk incelemeler birkaç günü bulabilir.

## 9. Güncelleme döngüsü

1. `www/index.html` dosyasını değiştir.
2. `android/app/build.gradle` içinde `versionCode`'u bir artır.
3. Şunu çalıştır:

```bash
npx cap sync android
```

4. Android Studio'da **Generate Signed App Bundle** ile aynı keystore'u kullanarak `.aab` üret.
5. Console'da ilgili kanala yükle.

## Bilinen notlar

- Oyun dikey ekrana kilitli (`AndroidManifest.xml`). Titreşim izni ekli; titreşim Android'de çalışır.
- Kayıtlar (altın, yükseltmeler, kaldığın yer, görülen türler) telefonda tutulur. Uygulama silinirse ya da "verileri temizle" yapılırsa gider. Buluta kayıt için [SUNUCU.md](SUNUCU.md) dosyasına bak.
- Android'in geri tuşu şu an uygulamayı kapatır. İleride `@capacitor/app` eklentisiyle önce açık pencereyi (kart, atölye, rehber) kapatacak hale getirilebilir.
