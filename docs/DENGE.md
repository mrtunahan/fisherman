# Denge simülasyonu

`npm run balance` (ya da `node tools/balance.js 8`) üç oyuncu profilinde 8'er serbest oyun oynatır. Bot her atışta 37 açıyı dener ve en aşağıdaki (en tehlikeli) canlıya giden yolu seçer; atışların %15'i rastgele. 3 kalple başlar, güç kartlarında Güç → Bölünme → Rikoşe → … sırasını tercih eder. Etkinlik ve reklamlar kapalıdır.

## Sonuçlar (29 Kasım 2026, sürüm 1.0.7)

| Profil | Ortalama tur | Medyan | En az – en çok | İlk kalp kaybı | Oyun başı altın | Yakalanan | Yenilen boss |
|---|---|---|---|---|---|---|---|
| Yeni oyuncu (yükseltme yok, Ali Kaptan) | 43 | 58 | 19 – 61 | 24. tur | 378 | 145 | 0,5 |
| Orta (yükseltmeler 2. seviye, yedek kalp 1, Kolomb Sv.3) | 64 | 71 | 34 – 95 | 56. tur | 998 | 245 | 1,5 |
| İleri (tüm yükseltmeler dolu, Kanca Sv.5) | 84 | 84 | 77 – 99 | 79. tur | 1.715 | 334 | 2 |

## Yorum

- **Zorluk eğrisi sağlıklı.** Yükseltmeler ilerlemeyi belirgin artırıyor (43 → 64 → 84), ama 40. turdan sonra hızlanan can artışı en güçlü oyuncuyu bile 80–100 arasında durduruyor. Sıralamada anlamlı bir tavan var; sonsuz oyun yok.
- **İleri oyuncularda dağılım dar** (77–99): üst seviyede sonucu beceri ve güç kartı seçimi belirliyor.
- **Ekonomi:**
  - İlk yükseltme (150–300 altın) ilk oyundan sonra alınabiliyor.
  - Orta profile gelmek (yaklaşık 5.100 altın) yeni oyuncu için 13 oyun.
  - Bir kaptan (5.000–22.000) orta oyuncu için 5–22 oyun.
  - Bütün Atölye (63.500) ileri oyuncu için yaklaşık 40 oyun.

  Günlük görevler, giriş takvimi, rozetler ve boss sandıkları bunu kısaltıyor. Uzun vadeli hedef var ama duvar yok.
- **Elmasın değeri:** 100 elmas (4,99 $) = 6.000 altın = yaklaşık 6 orta seviye oyun. Başlangıç paketi (1,99 $) bunun yaklaşık 2 katı değer veriyor; ilk satın alma için doğru teşvik.
- Bot gerçek bir insandan daha isabetli; gerçek oyuncuların ilk kalbi büyük olasılıkla 12–18. turlar arasında gider. Yeni oyuncu için bu, öğrenmeye yetecek kadar uzun.

**Karar:** Zorluk ve fiyatlarda değişiklik gerekmiyor. Gerçek oyuncu verisi (Firebase Analytics) geldikten sonra tekrar bakılmalı: özellikle ilk oyunun kaçıncı turda bittiği ve ilk Atölye alışverişinin kaçıncı oyunda yapıldığı.

## Simülasyonun yakaladığı hata

İlk çalıştırmada bir atış hiç bitmedi: yorulan bir top bir tamponun üstüne düşünce tampon onu yukarı, yorgunluk kuralı aşağı itiyordu ve top orada sonsuza kadar sekiyordu (oyun donmuş görünürdü). Düzeltildi: yorgun toplar engellerin içinden geçer ve bir atış süre sınırını aşarsa kalan toplar zorla toplanır.

## Yem güçleri ve 5 yeni harita (29 Kasım 2026)

Her kaptanın yemi bir güçle atılır. Güç kaptanın listedeki sırasına bağlıdır (her haritada aynı sıra) ve kaptan seviyesiyle büyür. Atölye'de altınla bir sonraki seviyeye çıkarılabilir (300 → 900 → 2.000 → 4.500 → 9.000 → 16.000 altın). Sadece serbest oyunda geçerlidir; günlük oyun ve düello eşit kalır.

| Sıra | Güç | Sv.1 | Sv.7 | Etki |
|---|---|---|---|---|
| 1 | Kritik vuruş | %5 | %17 | Çift hasar |
| 2 | Delici yem | %4 | %13 | İlk hedefin içinden geçer, arkasındakine de vurur |
| 3 | Zincir | %8 | %23 | Duvara en yakın yaratığa 3 kat hasar |
| 4 | Alev | %10 | %28 | Tutuşturur: her tur 1–4 kat yanık |
| 5 | Patlama | %8 | %23 | Dört komşuya 2–5 kat hasar |

Aynı oyuncuyla (orta profil, kaptan Sv.3) her gücün ortanca turu: güç yok 76, kritik 74, delici 80, zincir 79, alev 81, patlama 81. Hepsi küçük ama hissedilir bir artış veriyor; hiçbiri oyunu kırmıyor.

İlk denemede "delici yem" tüm hedeflerden geçiyordu ve ayrıca bir hata vardı: top içinden geçtiği hedef yakalanınca deliciliği hiç bitmiyordu. Bu tek güç oyunu 69'dan 85. tura çıkarıyordu. Düzeltildi.

Güçlerle birlikte profil sonuçları (8 oyun): yeni oyuncu 54, orta 81, ileri 93 (aralık 84–110). Tavan hâlâ 100 civarında.

## Geç oyun: 100. turdaki duvar kaldırıldı (30 Kasım 2026)

Yaratık canı `tur × 1,03^tur` eğrisiyle büyüyor, 40. turdan sonra buna ek olarak `1,045^(tur−40)` çarpanı geliyordu. Toplar ise sadece sayıca (doğrusal) artıyordu. Sonuç: 80–100. tur civarında bir duvar. En iyi oyuncu bile 100'ü zor geçiyordu.

Yeni kural: 40. turdan sonra her vuruşun hasarı `1,035^(tur−40)` ile çarpılıyor (100. turda yaklaşık 8 kat, 150. turda 44 kat). Ek zorluğun büyük kısmı telafi ediliyor. Kalan küçük fark ve erken oyunun doğal eğrisi oyunu yavaş yavaş zorlaştırmaya devam ediyor, yani oyun yine bir yerde bitiyor.

Bütün hasar kaynakları bu çarpanla ölçekleniyor: güç, rikoşe, şimşek ve yem gücü vuruşun hasarından türüyor; patlama kartı çarpanla çarpılıyor; zehir ve patlayan canlılar zaten canın yüzdesiyle vuruyor. "Takviye" kartı artık en az 4 yem, ya da elindeki yemlerin onda biri kadar veriyor; geç oyunda da işe yarıyor.

Denemeler (6 oyun, aynı bot):

| Telafi | Yeni oyuncu | Orta | İleri | Not |
|---|---|---|---|---|
| Yok (eski) | 54 | 81 | 93 | 100 civarında duvar |
| Tam (her şey t² ile) | 300+ | — | — | Oyun hiç bitmiyor |
| 1,045 | 129 (ortanca 186) | 195 | — | Çok uzun, ekonomi 6 kat şişiyor |
| **1,035 (seçilen)** | **93 (ortanca 108)** | **156** | **184** | Akıyor, bitiyor |

Oyun başı altın da arttı (yeni oyuncu yaklaşık 2.300, ileri 7.100), çünkü oyunlar daha uzun. Gerçek oyuncu verisi geldikçe Atölye fiyatlarına tekrar bakılmalı.

## Oltalar, yeni yardımcılar, yükseltmeler (30 Kasım 2026)

- **Kalpler ve oltalar:** Kalıcı havuz yine kalp (her 10 dakikada bir dolar, altınla ya da reklamla alınır). Her kalp oyuna 1 olta getirir, her olta 3 can taşır. 3 can gidince olta kırılır ve 1 kalp harcanır; oltalar bitince oyun biter. 3 kalple 9 kaçışa dayanılıyor (eskiden 4). Günlük oyun ve düello en çok 3 oltayla oynanıyor.
- **Yardımcılar (10. turdan sonra):** güç halkası (topa uçuş boyunca 2 kat hasar), prizma (topu üçe böler), zıplama yayı (topu dik yukarı atar).
- **Yükseltmeler:** gelir, hasar ve başlangıç yemi 8 seviyeye çıktı. Yedek olta 3 seviye oldu. Yeni yükseltmeler: başlangıç kalkanı (2), şans (3), kaptan eğitimi (3), yem ustalığı (3).

Simülasyon (6 oyun; ileri profil eski en yüksek seviyelerle):

| Profil | Önce | Oltalarla |
|---|---|---|
| Yeni oyuncu | 93 (ortanca 108) | 106 (ortanca 113) |
| Orta | 156 | 180 |
| İleri | 184 | 215 |

Oltalar geç oyunda sadece birkaç tur kazandırıyor, çünkü orada zorluk hızla artıyor; asıl farkı yeni oyuncunun erken hatalarını affetmesi yaratıyor. Botun ilk kalp kaybı 76. turda; gerçek oyuncular çok daha erken kaybeder, oltaların yararı onlarda daha büyük olur.

## Oltalar ve kalpler, zamana karşı, harita yolu (1 Aralık 2026)

- **Olta havuzu:** En fazla 3 olta (Can yükseltmesiyle +3'e kadar), her 10 dakikada bir dolar. Başlamak için en az 1 olta gerekir; olta **oyun bitince** (3 kalp gidince, süre dolunca ya da yarım oyun yenisiyle değiştirilince) 1 adet düşer ve 10 dakikalık sayaç o anda başlar; haritaları gezmek bedava. Oyunun içinde yalnızca **3 kalp** var, kalpler bitince oyun biter. Kayıtlı oyuna dönmek olta harcamaz.
- **Zamana karşı** (günlük tahtanın yerine): 180 saniye, skor yakalanan canlı sayısıdır. Süre yalnızca tahta oynanırken akar (joker seçimi ve menüler süreyi durdurur). *Ek süre* jokeri +20 sn, tahtaya düşen saat +5 sn (2. turdan sonra her sırada %40 ihtimal). Yükseltmeler ve kaptan güçleri kapalıdır. En iyi skor `ta` alanıyla dünya sıralamasına gider.
- **Harita yolu:** Haritalar sırayla açılır. Her haritada boss, bir sonraki haritanın eşiğine kadar her 10 turda bir gelir; eşiği geçince her 25 turda bir. Boss sayıları: Deniz 3, Akademi 3, Uzay 4, Dino 5, Şeker 6, Arena 7, Samuray 8, Viking 9, Mısır 10, Kale 10. Bir haritanın bütün bossları yenilince (oyunlar arasında birikir) sonraki harita açılır. Eski kuralla açılmış haritalar açık kalır.
- **Harita zorluğu:** Yaratık ve boss canı ile altın ödülü haritaya göre çarpılır: Deniz/Akademi ×1, Uzay ×1.1, Dino ×1.2, Şeker ×1.3, Arena ×1.4, Samuray ×1.5, Viking ×1.6, Mısır ×1.8, Kale ×2.

## Reklam ve ekonomi (5 Aralık 2026)

- **Oyun ortasında reklam yok.** Her 10 turdaki reklam arası kaldırıldı. Ara reklam yalnızca iki oyun arasında gelir: ilk gün ve ilk 3 oyunda hiç, sonra en çok 3 dakikada bir. "Altınla geç" (50 altın) kaldırıldı; oyun başına binlerce altın kazanıldığı için reklamı fiilen hiç göstermiyordu.
- **Ödüllü reklam günde 10** (önceden 5): devam (oyun başına bir), altını 2 katına çıkarma (oyun başına bir), günlük ödülü 2 katı alma, olta, seri kurtarma.
- **Oltalar altınla alınmaz:** 1 olta 4 elmas, hepsi en çok 10 elmas, ya da ödüllü reklam, ya da 10 dakika beklemek. Önceden 120 altın olduğu için olta sınırı anlamsızdı.
- **Altın kazancı ×0,7** (`GOLD_K`): yakalama geliri ve boss sandığı. Altın canlının +15'i, görev ve rozet ödülleri aynı kaldı. Yukarıdaki tablolardaki "oyun başı altın" değerleri bundan önceye aittir.
