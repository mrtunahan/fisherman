# Sunucu ve veritabanı: ne zaman gerekli, hangisi seçilmeli

## Kısa cevap

| Özellik | Şu an nasıl çalışıyor | Sunucu gerekir mi? |
|---|---|---|
| Kaldığın yerden devam | Telefonda kayıtlı, uygulama kapanıp açılınca devam eder | **Hayır**, aynı telefonda zaten çalışıyor |
| Telefon değişince ilerlemenin taşınması (bulut kaydı) | Yok | **Evet** |
| Uygulama silinince ilerlemenin geri gelmesi | Yok (kayıt silinir) | **Evet** |
| Herkesin skorunu gösteren skor tablosu | Uygulamada: yalnızca kendi rekorların görünür. claude.ai sürümünde: ortak tablo çalışıyor | **Evet** (uygulama için) |
| Zamana karşı modunda dünya sıralaması | Kendi skor sunucunla (`docs/SKOR-SUNUCUSU.md`) | **Evet** |

Yani ilk Android sürümünü **sunucusuz yayınlayabilirsin**. Sunucu, oyuncu sayısı artınca eklenecek bir sonraki adım.

## Sıralama şu an nasıl çalışıyor

Oyunda bir **Sıralama** ekranı var: tüm zamanlar ve günlük sekmeleri, oyuncunun yeri ve paylaş düğmesi.

- **claude.ai'deki sürümde** bu tablo gerçekten ortaktır. Sayfayı açan herkesin en iyi turu oraya yazılır.
- **Android uygulamasında** şimdilik yalnızca oyuncunun kendi rekorları görünür, ve "çevrimiçi sıralama bu sürümde yok" yazar. Paylaş düğmesi çalışır ve Play Store linkini ekler.

Oyun kodu sıralamayı tek bir yerden okuyup yazıyor (`Board`, `submitScore`, `loadBoard`). Aşağıdaki seçeneklerden birini seçtiğinde sadece bu kısmı o servise bağlamak yeterli.

## Seçenekler

### A) Google Play Games Hizmetleri: önerilen ilk adım

Google'ın oyunlar için verdiği ücretsiz hizmet. Android'de oyuncu Google hesabıyla otomatik oturum açar, ayrı bir kayıt ekranı gerekmez.

- **Skor tabloları:** Hazır arayüzü var. Günlük, haftalık ve tüm zamanlar sıralamalarını kendisi tutar. Önerilen tablolar: "En uzun av (tur)", "Zamana karşı skoru", "Toplam yakalanan".
- **Başarımlar:** Örneğin "İlk köpekbalığı", "10 kombo", "Tüm türler".
- **Bulut kaydı (Saved Games):** Altın, yükseltmeler ve görülen türler Google hesabına kaydedilir. Telefon değişince geri gelir.
- **Maliyet:** Ücretsiz. Kendi sunucunu yönetmezsin.
- **Kısıt:** Yalnızca Android. iOS'ta karşılığı Game Center'dır. Bazı Capacitor eklentileri ikisini birlikte destekliyor (örneğin `@openforge/capacitor-game-connect`). Eklentinin güncel olduğunu ve Capacitor 7 ile çalıştığını seçmeden önce kontrol et.

**Senin yapacakların:**
1. Play Console → **Play Games Hizmetleri → Kurulum** bölümünden oyunu oluştur.
2. Skor tablolarını ve başarımları tanımla.
3. Uygulamanın SHA-1 imza parmak izini ekle. Bu bilgi Play Console → Uygulama bütünlüğü → Uygulama imzalama sayfasında yazıyor.
4. Bana **uygulama kimliği** numarasını ve skor tablosu kimliklerini ver. Oyunun koduna bağlamayı ben yaparım.

### B) Firebase (Google): kendi tasarımın, birden çok platform

Kendi skor tablonu, arkadaş listelerini ve web sürümünü istiyorsan:

- **Firebase Authentication** (anonim giriş, istenirse Google ile giriş) + **Cloud Firestore** (veritabanı).
- Ücretsiz katmanı (Spark) küçük ve orta bir oyun için yeterli. Skor doğrulaması için Cloud Functions gerekirse kullandıkça öde planına (Blaze) geçilir.
- **App Check** ile yalnızca senin uygulamanın veritabanına yazabilmesi sağlanır.
- Android, iOS ve web'de aynı veri kullanılır.

**Senin yapacakların:**
1. <https://console.firebase.google.com> adresinde proje aç.
2. Android uygulaması ekle (paket adı: `com.mrtunahan.fisherman`).
3. İndirilen `google-services.json` dosyasını `android/app/` klasörüne koy. Bu dosya gizli değildir ama kendi kopyanda dursun; ben şemayı, güvenlik kurallarını ve oyun tarafındaki kodu yazarım.

Firestore için önerilen yapı:

```
players/{uid}        → { name, coins, ups, seen, best, updatedAt }
daily/{yyyymmdd}/scores/{uid} → { name, turn, catches, at }
alltime/{uid}        → { name, turn, at }
```

Güvenlik kuralları her oyuncunun yalnızca kendi belgesine yazmasına izin vermeli.

### C) Supabase ya da kendi sunucun

Supabase, Firebase'e benzer ama altında PostgreSQL var; SQL bilenler için rahat. Kendi sunucunu (Node + PostgreSQL) yazmak en esnek seçenek. Ama bakım, güvenlik ve maliyet tamamen sana kalır. İlk sürüm için önermem.

## Önerilen yol

1. **Şimdi:** Sunucusuz yayınla. Kaldığın yerden devam zaten telefonda çalışıyor.
2. **İlk güncelleme:** Google Play Games ile skor tabloları, başarımlar ve bulut kaydı. En az emekle en çok rekabet hissini bu verir, sunucu yönetimi de yok.
3. **iOS ya da web sürümü gelince:** Firebase'e geç ya da Firebase'i ekle.

## Hile hakkında

Skoru telefon gönderdiği için kötü niyetli biri sahte skor yollayabilir. Önlemler:

- Firebase'de App Check ve skor için makul üst sınırlar.
- Düello tahtaları zaten deterministik (aynı kod herkese aynı dizilişi gösteriyor). İleride skorla birlikte atış açıları da gönderilirse, sunucu oyunu yeniden oynatıp skoru doğrulayabilir. Bu güçlü ama daha ileri bir adım.

## Mağaza formlarına etkisi

Sunucu eklediğin gün Play Console'da **Veri güvenliği** formunu güncellemelisin. Örneğin oyuncu kimliği ve oyun ilerlemesi "toplanıyor" olarak işaretlenmeli. Gizlilik politikası da buna göre güncellenmeli.
