# Hookly

![Hookly](assets/brand/hooook-logo.webp)

Yemi fırlatıp sektirdiğin, yaratıkları sınıra ulaşmadan yakaladığın bir bulmaca oyunu. 10 harita, 2 oyun modu, 6 dil. Android'de Google Play'de, tarayıcıda [mrtunahan.github.io/fisherman/play](https://mrtunahan.github.io/fisherman/play/) adresinde oynanır.

![Oyun](store/tr/screenshot-1.png)

## Nasıl oynanır

- **Geri çekerek nişan:** Ekrana dokunup parmağını aşağı çekersin, yem ters yöne gider. Nişangah ilk sekmeleri ve ilk vurulacak yaratığı gösterir.
- **Turlar:** Her atıştan sonra yaratıklar bir sıra yaklaşır. Sınıra ulaşan her sıra bir kalp götürür.
- **Top sınırı:** Bir atışta en fazla 30 top fırlar. Fazla toplar sayıyı değil gücü artırır (örneğin `⚡×2.8`), böylece geç oyun hızlı ama karmaşık olmaz.
- **Geç oyun:** 40. turdan sonra yaratıklar hızla güçlenir, toplar da onlarla birlikte güçlenir: oyun hep akar, yavaş yavaş zorlaşır.

## Oyun modları

- **Serbest:** Atölye yükseltmeleri, kaptan güçleri ve haftalık etkinlikler geçerlidir. Haritalar burada ilerler.
- **Zamana Karşı:** 180 saniyen var; skorun bu sürede yakaladığın yaratık sayısıdır. Süreyi **Ek süre** jokeriyle (+20 sn) ve tahtaya düşen **saatlerle** (+5 sn) uzatırsın. Yükseltmeler kapalıdır, herkes eşit başlar; skor dünya sıralamasına yazılır.
- **Düello (canlı):** Sıralama › Düello sekmesinde kurucu oyuncu türü (**Klasik**: en ileri tura giden kazanır; **Hedef tur**: kurucunun girdiği 3–100 tur sonunda en çok av yapan kazanır; **Süreli**: kurucunun girdiği 0,5–15 dakikada en çok av yapan kazanır), oyuncu sayısını (2–5) ve haritayı seçip **Oda kur**'a basar. 6 karakterlik oda kodu ve `?r=KOD` davet linki çıkar; rakip linke dokunur ya da kodu girer. Rakip odaya girmeden **Başlat** kapalıdır. Başlatınca herkes 3-2-1 sayıp aynı tahtada aynı anda başlar; üstte canlı "Sen – Rakip" çubuğu, 3+ kişide herkesin skoru ve senin sıran görünür. Biri son turu bitirince ya da süre dolunca iki oyun birden biter; çıkan ya da 25 sn ses vermeyen hükmen kaybeder. Sonunda kazanma (kupa, konfeti), 2./3. (madalya), kaybetme (yağmur bulutu) ve beraberlik (el sıkışma) şovu, 3+ kişide tam sıralama ve galibiyet/beraberlik/mağlubiyet karnesi çıkar. Odalar oyunun sunucusunda (PostgreSQL) ya da Claude görüntüleyicisinin ortak veritabanında tutulur; ikisi de yoksa düello kapalıdır ve "internet gerekli" uyarısı verir. Kurulum: `docs/SKOR-SUNUCUSU.md`.

## Oltalar ve kalpler

- **Oltalar** kalıcı hakkındır: en fazla 3 olta birikir, her 10 dakikada bir dolar. Can yükseltmesi en fazla 3 olta daha ekler. Oynamaya başlamak için en az 1 olta gerekir; olta, oyunun **3 kalbi bitince** (zamana karşı modda süre bitince ya da oyun yarıda bırakılıp yenisi başlatılınca) **1 adet** düşer ve 10 dakikalık sayaç o anda başlar. Menülerde gezinmek ve kayıtlı oyuna dönmek olta harcamaz.
- **Kalpler** yalnızca oyunun içindedir: her oyunda **3 kalp** vardır, kalpler bitince oyun biter.
- Olta beklemek istemezsen ödüllü reklamla ya da elmasla (1 olta 4, hepsi en çok 10 elmas) doldurursun. Oltalar altınla alınmaz.

## Haritalar ve bosslar

Haritalar sırayla açılır; oyun açılış ekranından sonra doğrudan ana ekran olan **Haritalar** ekranıyla başlar. Bu ekran turkuaz bir denizdeki adalar haritasıdır: 25 harita aşağıdan yukarı birer ada olarak sıralanır ve hepsi oynanır. Her haritanın kendi çizilmiş 3B adası vardır (`assets/maps/isle-<harita>.webp`): Mercan Koyu'nda mercan lagünü, Büyülü Göl'de kristal şato, Yıldız Denizi'nde halkalı gezegenli kızıl kaya, Dino Bataklığı'nda T-rex, Şurup Irmağı'nda pasta şato, Arena Havuzu'nda şelaleli kolezyum ve diğerleri. Adalar zikzak çizen, korkuluklu tahta köprülerle bağlanır; açılmış yolun köprüleri ahşap renginde, açılmamışlarınki soluktur. Ad etiketleri adanın iki yanında sırayla durur; her adanın altında sarı sıra numarası, bossları bitmiş adalarda yeşil tik, kilitli adalarda kilit vardır ve resim grileşir. Şu anki haritanın adası parlayan sarı bir halkayla sarılır ve hafifçe yükselip alçalır.

Deniz canlıdır (iki canvas katmanı, `atlasLife`): dalga izleri kayar, parıltılar yanıp söner, adaların çevresinde köpük halkaları açılır. Her haritanın çevresinde kendi canlıları dolaşır (`LIFE` tablosu, sprite'lar `assets/maps/spr-*.webp`): Mercan Koyu ve Atlantis'te zıplayan yunuslar, yüzen kaplumbağalar ve kabarcıklar; Ejder Gölü ile Lav Gölü'nde adanın çevresinde dönüp ara sıra ateş püskürten ejderha; Dino Bataklığı'nda pterodaktil; Yıldız Denizi ve Kozmik Girdap'ta ışın indiren UFO; Viking Fiyordu, Buz Deliği ve Kutup Denizi'nde su püskürten balina; Fener Kıyısı ve Köprü Altı'nda iz bırakan yelkenli; Hayalet Koyu'nda süzülen hayalet; Anka Kaynağı'nda alev izli anka kuşu; Bulut Gölü'nde balonlar; Sakura Nehri'nde zıplayan koi ve düşen sakura yaprakları; Bal Deresi'nde arılar; Işıltılı Bataklık ile Kristal Pınar'da ateş böcekleri; Buz Deliği'nde kar; Lav Gölü'nde kıvılcımlar. Martılar ekranı boydan boya geçer, kenarlarda bulutlar süzülür, küçük adacıklar durur. Canlılar yalnızca görünen bölgede çizilir; "sakin" ayarında animasyon kapanır. Yol kaydırıldıkça ortadaki haritanın rengi üst çubuğa ve sekmelere geçer. Bir haritaya dokununca kartı açılır ve oyun modu sorulur: Serbest ya da Zamana Karşı. Her haritada, bir sonraki haritanın eşiğine kadar **her 10 turda bir boss** gelir; bir haritanın bütün bosslarını yenince yolun devamı açılır. Yenilen bosslar oyunlar arasında birikir; istersen sonraki haritayı elmasla da açabilirsin. Her boss yenilince haritanın bütün bosslarının sıralandığı kısa bir sahne çıkar.

| # | Harita | Boss | Zorluk ve ödül |
|---|---|---|---|
| 1 | Mercan Koyu | 3 | ×1 |
| 2 | Büyülü Göl | 3 | ×1 |
| 3 | Yıldız Denizi | 4 | ×1.1 |
| 4 | Dino Bataklığı | 5 | ×1.2 |
| 5 | Şurup Irmağı | 6 | ×1.3 |
| 6 | Arena Havuzu | 7 | ×1.4 |
| 7 | Sakura Nehri | 8 | ×1.5 |
| 8 | Viking Fiyordu | 9 | ×1.6 |
| 9 | Nil Kıyısı | 10 | ×1.8 |
| 10 | Ejder Gölü | 10 | ×2 |

**Haritalar 11–25 (tasarım paketi):** Lav Gölü'nden Kozmik Girdap'a kadar 15 harita tasarımcının paketinden gelir. Her birinin boyalı bir oyun tahtası (`assets/maps/<harita>-board.webp`; su çizgisi tahtanın su çizgisine denk gelecek şekilde yerleşir, uzun ekranda görüntü büyür), 5 kaptanı (teknede yuvarlak portre olarak durur; sıra ve bonuslar Ejder Gölü'ndekiyle aynıdır: bonussuz, nişangah, gelir, altın, hasar), 21 yaratık kartı (01–15 ana liste, 16–21 renk varyantı) ve bir bossu vardır. Kartlar, boss ve kaptanlar harita başına tek bir resimde durur (`assets/maps/pack-<harita>.webp`: 6×4 hücre 192 px kart, altında 230×250 px beş portre). Yayın 511 dosyayla sınırlı olduğu için böyle yapıldı. Oyun bu resmi yükleyince parçalara ayırır: tahtada küçük canvas'lar, sayfalarda blob adresleri kullanılır. Kartlar karonun tamamını kaplar. Boss listenin sonunda sonsuz aralıkla durur, yani yalnızca boss olarak gelir. Zorluk ×2,1'den ×3,5'e çıkar, her harita 10 boss ister. Tahtadaki top, olta ucu, tekne ve ışık incisi (+1 top) haritanın rengine boyanır; metinler ortak "ada" diliyle (yaratıklar kıyıya çıkar) 6 dilde gelir. Yaratık adları Türkçe ve İngilizcedir; diğer dillerde şimdilik İngilizce görünür. Veri `PACK_MAPS` içindedir.

**Harita adları:** Her harita bir av yeridir; adın ikinci kelimesi bir su ya da kıyıdır (Koy, Göl, Deniz, Bataklık, Irmak, Havuz, Nehir, Fiyort, Kıyı…). Sıra: Mercan Koyu, Büyülü Göl, Yıldız Denizi, Dino Bataklığı, Şurup Irmağı, Arena Havuzu, Sakura Nehri, Viking Fiyordu, Nil Kıyısı, Ejder Gölü, Lav Gölü, Buz Deliği, Zümrüt Çağlayan, Işıltılı Bataklık, Köprü Altı, Fener Kıyısı, Hayalet Koyu, Bulut Gölü, Saat Kanalı, Kristal Pınar, Bal Deresi, Atlantis, Kutup Denizi, Anka Kaynağı, Kozmik Girdap. Ad 6 dilde çevrilidir; kayıtlar harita kimliğiyle tutulduğu için eski adlarla kaydedilmiş ilerleme korunur.

Dino Bataklığı'nda tahta parşömen renktedir; alt kısımda çit, çimen ve volkanlı, eğrelti otlu, fosilli bir manzara vardır. Kâşif tahta bir sandıkta durur, top sayısı yanında yazar; taşlar pastel renkli, can rozetleri yuvarlaktır.

Arena Havuzu'nda tahta mavi gökyüzüdür; zemin çizgisinin hemen üstünde seyircili arena tribünleri, altta kırmızı-altın korkuluk ve kum zemin vardır; kumda güneş amblemi, defne dalları ve en altta kırmızı-altın menderes şeridi çizilidir. Şurup Irmağı'nda kurabiye sırasının altında pembe krema akar, zemin çikolatalı pasta katmanlarıdır; çerçeve külah gibi, top sayısı pembe bir etikette yazar. Sakura Nehri'nde bambu çitin altında dağlı, toriili, taş fenerli bir manzara vardır. Viking Fiyordu'nda karlı dağlar zemin çizgisinin üstünde durur; kalkan sırasının altında şelaleli kayalıklar ve kuzey ışığı yansıyan su vardır, çerçeve örgülü ahşaptır. Nil Kıyısı'nda soluk piramitlerin altında mavi-altın friz, altında tapınaklı, papirüslü ve nilüferli Nil manzarası vardır; kahraman altın kanatlı bir teknededir. Ejder Gölü'nde sisli kuleler arka planda durur; mazgalların altında sancaklı, ışıklı pencereli taş duvar ve vadi manzarası vardır, harita adı lacivert levhadadır. Bu haritalarda da taşlar pastel renkli, can rozetleri yuvarlaktır.

Her haritanın 22 türü vardır: 15 ana tür, 6 ara sıra çıkan tür ve 1 patlayan bomba. Arena Havuzu'nda metinler "savaşçı" ve "yendin" diliyle yazılır. Sakura Nehri'nde metinler "ruh" der. Tahtada ayrıca altın yaratıklar, zırhlı, bölünen, kayan ve iyileştiren yaratıklar, tamponlar, sekme taşları, kapılar ve yardımcılar (güç halkası, prizma, zıplama yayı) çıkar.

## İlerleme

- **Jokerler:** Her 5 turda 14 jokerden biri seçilir (zehir, bölünme, delici, patlama, şimşek, sekme, güç, mıknatıs, hız, takviye, çift atış, ekstra kalp, kalkan; zamana karşı modda ek süre). Jokerler seviye atlar. Top sınırı dolduysa Takviye jokeri top yerine güç verir.
- **Atölye:** Altınla 9 kalıcı yükseltme alınır: gelir, hasar, başlangıç topu, olta, kalkan, şans, XP, güç ve joker seçeneği.
- **Kaptanlar:** 10 haritada toplam 50 kaptan vardır. Her kaptanın yemine özel bir gücü vardır (kritik vuruş, delme, zincir, alev, patlama). Bu güç kaptan seviye atladıkça büyür, ayrıca altınla da yükseltilebilir. Mercan Koyu'nun 5 kaptanı (Ali Kaptan, Kristof Kolomb, Kaptan Martı, Kara Sakal, Kaptan Kanca) Atölye'de ve Profil'de kendi portreleriyle görünür (`assets/maps/cap-*.webp`); oyunda da bu portrelere benzeyen şapka, sakal, ceket ve tekneleriyle çizilir. Büyülü Göl'ün 5 büyücüsü (Çırak Nur, Yıldızcı Bilge, Baykuş Hoca, Simyacı Zümrüt, Kızıl Usta) ve Dino Bataklığı'nın 5 avcısı (Kaşif Can, Profesör Fosil, Bekçi Mert, Mağara Kızı Lal, Dino Efe) ve Şurup Irmağı'nın 5 ustası (Aşçı Pelin, Şekerci Dede, Lolipop Leo, Prenses Lale, Usta Kakao) ve Arena Havuzu'nun 5 gladyatörü (Gladyatör Tiber, Okçu Livia, Tüccar Marko, Kraliçe Kaia, Aslan Yürek) ve Yıldız Denizi'nin 5 mürettebatı (Astronot Ece, Kaptan Nova, Robot R-7, Uzaylı Zip, Komutan Yıldız) ve Sakura Nehri'nin 5 samurayı (Samuray Kenji, Ninja Yuki, Gezgin Hiro, Prenses Sakura, Şogun Kuro) ve Viking Fiyordu'nun 5 vikingi (Genç Erik, Kalkan Kızı Sigrid, Kaşif Leif, Bilge Ingrid, Kral Harald) ve Nil Kıyısı'nın 5 kaşifi (Kaşif Nil, Yazıcı Amira, Muhafız Şahin, Kraliçe Nefer, Firavun Ramses) ve Ejder Gölü'nün 5 ejderhası (Yavru Ejder, Yeşil Ejder, Kızıl Ejder, Kara Ejder, Ejderha Kral; eskiden şövalyelerdi, oyunda da surun üstünde kendi renkleriyle ejderha olarak çizilir; metinler "yem" der) de Atölye'de ve Profil'de kendi portreleriyle görünür.
- **Canlı resimleri:** Mercan Koyu'nun 22 deniz canlısı ve Büyülü Göl'ün 22 büyülü yaratığı, Yıldız Denizi'nin 22 uzay yaratığı, Dino Bataklığı'nın 22 dinozoru Şurup Irmağı'nın 22 tatlısı ve Arena Havuzu'nun 22 hayvanı (Arena faresi'nden Arena Kralı'na; eskiden gladyatör figürleriydi, koleksiyon yeni isimlere taşınır) ve Sakura Nehri'nin 22 Japon yaratığı (Orman ruhu'ndan Ejder İmparator'a; eskiden samuray figürleriydi, koleksiyon yeni isimlere taşınır) ve Viking Fiyordu'nun 22 kuzey yaratığı (Lemming'den Derinlerin Kralı'na; eskiden viking figürleriydi, koleksiyon yeni isimlere taşınır) ve Nil Kıyısı'nın 22 çöl yaratığı (Skarabe'den Çöl Firavunu'na) ve Ejder Gölü'nün 22 ejderha yemi (Ballı armut'tan Altın nar'a, patlayan Alev kirazı; her ejderhanın yemleri bir aşama, eskiden kale yaratıklarıydı, koleksiyon yeni isimlere taşınır) tasarımcının çizimlerinden kesilmiş, arka planı temizlenmiş resimlerdir (`assets/maps/sp-sea-*.webp`, `assets/maps/sp-arc-*.webp`, `assets/maps/sp-space-*.webp`, `assets/maps/sp-dino-*.webp`, `assets/maps/sp-candy-*.webp`, `assets/maps/sp-arena-*.webp`, `assets/maps/sp-samurai-*.webp`, `assets/maps/sp-viking-*.webp`, `assets/maps/sp-egypt-*.webp`, `assets/maps/sp-castle-*.webp`). Mercan Koyu'nun oyun tahtası tasarımcının ekranına göre çizilir: krem zemin, krem kartlar, yuvarlak can rozetleri, turkuaz su, ışık huzmeleri ve dipte mercan resifi (`assets/maps/sea-reef.webp`). Büyülü Göl'ün tahtası da tasarımcının ekranına göre çizilir: sisli lavanta hava, iki yanda gotik pencereler, mor taşlı altın çerçeve, altın kenarlı mor rün şeridi, altında mor taş tuğla duvar, havada süzülen ve altı mor parlayan taş kaidede büyücü, canlıya göre pembe, krem ya da yeşil kartlar, yuvarlak can rozetleri, kırmızı çerçeveli ve BOSS kurdeleli boss kartı, top sayısı kaidenin yanında; harita adı altın kenarlı mor bir şeritte yazar. Yıldız Denizi'nin tahtası da tasarımcının ekranına göre çizilir: soluk mavi gri oyun alanı, camgöbeği ışık çizgili çelik çerçeve, camgöbeği parlayan ufuk çizgisi, altında yıldızlı derin uzay ve dipte halkalı gezegenli kayalık manzara (`assets/maps/space-floor.webp`), koyu kartlar, yuvarlak can rozetleri, iticileri parlayan uçan platformda astronot ve top sayısı platformun üstünde; harita adı iki yanında halkalı gezegen simgeleri olan metal bir şeritte yazar. Yıldız Denizi ve Sakura yaratıkları ile Ejder Gölü yemleri kartlardaki resimli arka planlarıyla birlikte yuvarlak köşeli karolar olarak kesilmiştir. Oyunda hafifçe nefes alıp sallanırlar; resim yüklenene kadar eski çizim görünür.
- **Atölye:** Tasarımcının ekranına göre: çekiç, kanca ve halat çizimi, ortada büyük başlık, sağda altın ve elmas hapları, tek sıra sekmeler, yuvarlak köşeli satırlar ve altın paralı sarı fiyat düğmeleri. Yükseltmeler sekmesinde her yükseltmenin boyalı bir simge karosu vardır (`assets/ui/up-*.webp`), satırlar kesik çizgiyle ayrılır, "Sonraki:" camgöbeği yazar, son seviyedeki yükseltmenin düğmesi yeşil "✓ Tamam" olur; Kapat düğmesi altın kenarlı laciverttir. Kaptan satırlarında seviye yalnızca sahip olunan kaptanlarda, XP çubuğu ve "XP / sonraki seviye" ile ayrı bir etikette görünür; sahip olunmayan kaptanlarda seviye yazmaz.
- **Sıralama:** Atölye, Profil ve Ayarlar ile aynı altın ve halat çerçeveli parşömen; Kapat düğmesi altın kenarlı laciverttir. Harita seçici açılır listedir. Seçilen haritanın resmi ve rengiyle bir kürsü sahnesi gelir; 1-2-3 sandıklarının üstünde o haritada dünya sıralamasındaki ilk üç oyuncunun resmi durur (platformun verdiği profil resmi, yoksa oynadığı kaptanın portresi, yoksa adının baş harfi). Altında 4. sıradan sonrası, en iyi turun ve harita rekorların listelenir. Skor satırı artık oyuncunun kaptanını (`cap`) da gönderir; sunucu 10 haritanın rekorlarını tutar.
- **Profil:** Tasarımcının ekranına göre altın ve halat çerçeveli parşömen. Sol üstteki yuvarlak resme dokununca oyuncu kendi resmini seçer: cihazdan bir fotoğraf (192 px'e küçültülüp yalnızca bu cihazda saklanır), sahip olduğu kaptanlardan biri ya da koleksiyonda yakaladığı bir canlı. Bu resim sıralama kürsüsünde de oyuncunun kendi yerinde görünür. Koleksiyon harita resimli kartlarla, görünümler büyük bir önizlemeyle, rozetler madalyon olarak gösterilir (dokununca nasıl kazanıldığı yazar).
- **Sıralama haritası:** Harita seçimi oyunun temasına uygun açılır bir menüdür; atlastaki tüm haritalar listelenir, rekorun varsa yanında yazar.
- **Düello:** Oda kodu (6 karakter) ya da davet linkiyle katılınır. Her turun sırası, canlıları, bonusları ve engelleri yalnızca odanın tohumuna ve tur sayısına bağlıdır; iki oyuncu aynı tahtayı oynar. Düello oyunu kaydedilip sonradan sürdürülmez.
- **Mola:** Oyun ekranında harita adının solunda soluk, yuvarlak bir mola düğmesi vardır (atış sürerken soluklaşır ve basılmaz). Dokununca küçük bir parşömen kart açılır: "Devam et" ya da "Haritalara dön". Oyun kaydedilir; aynı haritaya girince kaldığın yerden devam edilir. Zamana karşı modda kart açıkken süre durur.
- **Özel canlılar:** Her özel canlının sol üst köşesinde büyük, nefes alan bir rozet ve kendine özgü bir efekti vardır. Zırhlı: çelik çerçeve, perçinler ve üstünden geçen bir parıltı; zırh kırılınca metal kıymıkları saçılır ve "Zırh kırıldı!" yazar. Bölünen: ortasında yanıp sönen sarı bir çatlak; yakalanınca sarı parıltı. Kayan: kayacağı yöne akan oklar, kayarken hız çizgileri. İyileştiren: yeşil hale ve yükselen artılar; iyileştirdiği canlıya yeşil bir ışın gider. Altın: tahtanın dışında nabız gibi atan altın hale ve $ rozeti; yakalanınca altın saçılır ve kazanılan altın yazar. Bomba: fitili kıvılcım saçan rozet; patlayınca büyük bir patlama dalgası ve kıvılcımlar.
- **Yardımcılar:** Hepsi daha anlaşılır, üç boyutlu görünen çizimlerle gelir: mor parıltılı ve sarmal kollu Kara delik, beyaz ışını üç renge ayıran cam Prizma, dişli altın Güç halkası (×2), çelik yaylı ve pembe tablalı Zıplama yayı, içinde dönen ışık olan taş halkalı Portal (eşlerden biri camgöbeği, öteki pembe), siyah tabanlı kırmızı Tampon düğmesi, yüzeyli gri Taş ve "+5" etiketli altın kronometre Saat. Bir yardımcı devreye girince ekranda kendi efekti çıkar (`hfx`): Kara delik sarmal bir girdap ve hedeflediği canlıya uzanan mor bir ışın çizer, ekran hafif sarsılır; Prizma yeni üç topun yönünde pembe, mavi ve sarı ışınlar saçar; Güç halkası altın halkalar ve ışınlarla parlar, ekran hafif sarsılır; Yay yukarı doğru pembe bir ışık sütunu ve yükselen oklar çıkarır; Portal giriş ile çıkış arasında kesik bir çizgi çeker ve iki uçta halka açar; Tampon kırmızı, Taş gri bir halka ve kıvılcım; Saat yeşil-altın halkalar. Güç halkasından geçen top uçuş boyunca dönen kesik altın bir halka, prizmadan çıkan toplar renk değiştiren bir halka taşır. Aynı anda en çok 24 yardımcı efekti çizilir; "Sakin" ayarında efektler kapanır.
- **Boss sandığı:** Boss yenilince tahtanın ortasına bir sandık düşer, sallanır, açılır; ışınlar ve altınlar, elmaslar saçılır. Üstte "Boss yenildi!", altta kazanılan altın ve elmas yazar. Haritanın boss dizisi sahnesi sandıktan sonra gelir.
- **Kombo yazısı:** "7 AV!" gibi yazılar artık canlıların üstüne değil, tahtanın altındaki suya, opak bir şeridin içinde çıkar.
- **Yem toplama:** Tahtadaki toplanabilir yemlerin (solucan, yumurta, defne tacı…) arkasında harita renginde nabız gibi atan bir hale, dönen kesik bir halka ve "+1" etiketi vardır.
- **Güçlerin:** Güç destesinde artık seçili kaptanın resmiyle bir kaptan gücü çipi de durur. Destedeki herhangi bir çipe dokununca "Güçlerin" kartı açılır: kaptan gücü (adı, seviyesi, şu anki etkisi) ve seçilen her joker (seviyesi ve şu anki etkisi). Kaptan gücü tetiklendiğinde canlının üstünde adı yazar ("Kritik vuruş ×2", "Zincir"…).
- **Güç seçimi:** Her 5 turda açılan güç ekranı haritanın temasına göre değişir: harita renginde sade bir çerçeve ve kağıt; üstte haritanın bossu ile "35. tur tamam" etiketi ve "Bir güç seç" başlığı. Kartlar alt alta üç yatay kart olarak dizilir: solda gücün boyanmış resmi (`assets/ui/pw-<anahtar>.webp`, 14 gücün hepsi için; resmi olmayan bir güç gelirse eski çizim yedek olarak kullanılır), sağda yazılar. Takviye ve Ek süre resimlerinde anlık değer (+4, +20s) köşede yazar. Eski yedek çizim: o haritanın kendi canlıları ve oyuncunun seçili yemi (Patlama'da dört komşuya fışkıran oklar, Delici'de canlıların arasından geçen top, Bölünme'de ikiye ayrılan top, Zehir'de alevler, Şimşek'te canlılar arası zincir, Rikoşe'de duvardan seken yol, Kalkan'da korunan çizgi…). Resmin sol üst köşesinde "Yeni güç" ya da "Seviye 2" etiketi durur; yanında adı, açıklaması, yükseltmelerde soluk "Önce: …" satırı ve hangi güçle iyi gittiği yazar; altta altın simgeli "Kartları yenile" düğmesi. Yenileme her seferinde yeni bir el çeker ve az önce gösterilen kartları dışarıda bırakır (yeterli güç kalmadıysa tekrar gelebilirler); fiyatı her yenilemede ikiye katlanır (40, 80, 160…).
- **Etkinlikler:** Profil › Etkinlikler sekmesindedir (Sıralama'dan kaldırıldı). Her etkinliğin oyundaki gibi mürekkep çizgili bir rozeti (altın para, şamandıra, kristal, altın balık, kaptan şapkası, sandık…) ve ne yaptığını söyleyen kısa bir etiketi ("2× altın", "+3 top" gibi) vardır; kartta hedef, ilerleme çubuğu ve elmas ödülü görünür.
- **Diller:** Sayfa başlıkları her dilde tek satıra sığacak şekilde küçülür (sığmazsa iki satıra geçer). Dil değişince açık harita ekranı da yeni dilde yeniden çizilir.
- **Yemler:** Eski "Görünüm" sekmesinin adı artık Yemler (6 dilde). Atölye'de ve Profil'de seçili yem denizin üstünde uçan bir afişte, tüm yemler çizilmiş kürelerle 3 sütunlu kartlarda gösterilir (renk noktası, ad, Seç / fiyat / Seçili). Atölye ve Olta Tazeleme ekranı da profil gibi altın ve halat çerçeveli parşömendir.
- **Profil adı ve resmi:** "Oyuncu profili" yazısı kaldırıldı; ada dokunulan kalemle ad orada değiştirilir ve sıralamaya gönderilir. Koleksiyondan seçilen canlı, resmin boş kenarları kırpılıp kafası öne gelecek şekilde yuvarlak portreye çevrilir. Sekmelerin içindeki tekrar eden başlıklar kaldırıldı, yalnız sayaçlar kaldı.
- **Boss rozeti:** Oyun ekranının sol üstünde logo yerine haritanın bossu ve tur sayısı durur. Boss kendi doğasına göre hareket eder: Kraken ve Derinlerin Kralı yüzer, Gölge ejderi ve Ejder İmparator süzülür, Kara delik döner, Dino Kral tepinir, Şeker Kral jöle gibi esner, Arena Kralı kükrer, Çöl Firavunu sallanır, Altın nar parlar. Rekor kırılınca boss zıplar. Zaman modunda puan gösterir.
- **Görünümler:** 12 görünüm topun rengini, izini ve güç efektlerinin rengini değiştirir.
- **Görevler ve etkinlikler:** Günlük, haftalık ve aylık görevler vardır. Her hafta 3 küresel etkinlik açılır ve her birinin haftalık hedefi elmas verir. 7 günlük giriş ödülü de vardır.
- **Rozetler:** 30 rozet; her biri altın verir. Yeni 11 rozet: 300. tur, 5 bin av, 50'lik zincir, 100 altın canlı, 10 ve 50 boss, 30 günlük seri, seviye 5 kaptan, 15 kaptan, 5 haritada 10. tur ve toplam 20 yükseltme. Profil › Rozetler tasarımcının ekranına göre 3 sütunlu, boyalı amblemler ve krem ad kurdeleleriyle gösterilir (`assets/badges/*.webp`; yeni rozetlerin amblemleri aynı mine-altın tarzında kodda çizilir). Kazanılanın üstünde yeşil tik vardır; kazanılmayan gümüş gridir, kilitlidir ve ödül altını bir hapta yazar. Başlıkta kazanılan/toplam sayısı görünür.

## Ekranlar

- **Açılış:** Hookly logosu, canlı bir deniz sahnesinde. Oyun yalnızca "Başlamak için dokun" düğmesiyle açılır. Ardından günde bir kez haftanın etkinlikleri, sonra günlük ödül gelir.
- **Haritalar (ana ekran):** Açılıştan sonra gelen ekran; oyundan üstteki Haritalar düğmesiyle dönülür. Solda olta sayacı (🎣 3/3), sağda altın (🪙) koyu deniz yeşili haplardadır; altta Atölye, Sıralama, Profil, Ayarlar krem renkli yuvarlak bir şeritte durur (yeni bir şey varsa pembe nokta). Yolda bir tekne oyuncunun bulunduğu haritaya ilerler; her durağın yanında yalnızca haritanın adı yazar.
- **Oyun ekranı:** Üstte durdurma tuşu ve olta hapı (koyu deniz yeşili), ortada haritanın adı, sağda canlı pembe kalpler. Yaratık kırılınca renkli parçalar ve beyaz damlacıklar saçılır (sıcak haritalarda kıvılcım); top çarptığı yerde kısa kıvılcım çizer, suya inerken küçük bir sıçrama yapar.
- **Harita kartı:** Bir haritaya dokununca ortada açılır: haritanın kaptanlı resmi, numarası, sonraki haritanın nasıl açılacağı ve iki düğme (Serbest, Zamana Karşı). Kilitli haritada açılma koşulu ve elmasla açma görünür.
- **Atölye:** Yükseltmeler, kaptanlar, görünümler ve elmas.
- **Sıralama:** Serbest oyunun en iyi turu ve zamana karşı skoru dünya genelinde. Düello da bu ekrandadır.
- **Profil:** Oltaların ve rekorların. Alt sekmelerde koleksiyon (harita başına tür defteri), kaptanlar, görünümler, rozetler, görevler ve etkinlikler yer alır. Kaptanlar sekmesinde bir kaptanın resmine dokununca resim ekranın büyük kısmını kaplayacak şekilde büyür; herhangi bir yere dokununca kapanır.
- **Ayarlar:** Parşömen sayfa, halat çerçeve ve diğer sayfalarla aynı boyda "AYARLAR" başlığı (çark ve altın sayacı yok). Dünya ikonlu dil seçimi (6 dil, seçili olan lacivert ve ✓), çizimli ikonlu açma-kapama satırları (ses, müzik, titreşim, otomatik hızlanma, hareketi azalt), Rehber ve Eğitimi tekrarla düğmeleri, büyük sarı "Oyuna dön" düğmesi.
- **Rehber:** Bütün kurallar ve kartlar oyunun içinde, Ayarlar › Rehber'de anlatılır.

## Satın alma ve reklam

- **Elmas:** Google Play üzerinden alınır: 100 elmas 4,99 $, 550 elmas 11,99 $, 1.200 elmas 19,99 $. Atölye'de altına çevrilir (20 → 1k, 100 → 6k, 250 → 16k). Reklamları kaldırma ve başlangıç paketi de satılır. Kurulumu [docs/ANDROID.md](docs/ANDROID.md) içinde.
- **Reklam:** Oyunun ortasında reklam yoktur. Tek ara reklam iki oyun arasında, "Yeniden"e basınca gelir: ilk gün ve ilk 3 oyunda hiç gelmez, en çok 3 dakikada bir gelir, altınla geçilemez (sadece "Reklamları kaldır" kapatır).
- **Ödüllü reklam (isteğe bağlı, günde en çok 10):** oyun sonunda bir kez devam etmek, oyunda kazanılan altını 2 katına çıkarmak, günlük ödülü 2 katı almak, olta doldurmak, seriyi kurtarmak. Uygulamada Google AdMob kullanılır, tarayıcıda bir yer tutucu çıkar.

## Diller ve erişilebilirlik

Türkçe, English, Español, Português, Deutsch, العربية. 25 haritanın bütün yaratık adları, notları ve kaptan unvanları altı dilde çevrilidir. Arapçada ekran sağdan sola döner. Dil telefonun dilinden seçilir, Ayarlar'dan değiştirilebilir. Ayarlar'da ses, titreşim, otomatik hızlanma ve "hareketi azalt" seçenekleri vardır. Büyük sayılar 1k, 1.5k, 2M biçiminde gösterilir. Telefon, tablet ve geniş ekran düzenleri vardır.

**Akıcılık:** Tahtadaki her yaratığın karo zemini, kırpılmış resmi ve can etiketi küçük önbellek resimlerinden çizilir; yakalamalarda altın ve sekme noktaları kare başına en çok bir kez güncellenir. Telefon yavaş kalırsa oyun kendiliğinden hafif moda geçer.

## Bilgisayarda denemek

```bash
npm run serve
```

Ardından tarayıcıda `http://localhost:8080` adresini aç. Adresin sonuna `#debug` eklersen testlerin kullandığı geliştirici yardımcıları açılır (`window.__sk`).

## Klasörler

| Yol | İçerik |
|---|---|
| `src/hooook.html` | Oyunun kaynağı (tek dosya) |
| `www/` | Uygulamaya giren derlenmiş oyun ve gömülü yazı tipleri |
| `play/` | Tarayıcı sürümü (GitHub Pages) |
| `android/` | Capacitor'ın ürettiği Android Studio projesi |
| `assets/` | Simge, açılış ekranı ve logo kaynakları; `assets/maps` harita ekranı görselleri (`tools/atlas-art.py` üretir) |
| `server/` | İsteğe bağlı sıralama ve kayıt sunucusu |
| `store/` | Play Store görselleri ve 6 dilde metinler |
| `tests/` | Otomatik testler (Playwright) |
| `tools/` | Derleme, denge simülasyonu ve mağaza görseli araçları |
| `docs/` | Rehberler: Android, sunucu, geliştirme, denge, yayın |

Oyun internetsiz çalışır. Yazı tipleri (Fredoka, Archivo, IBM Plex Mono, IBM Plex Sans Arabic; SIL OFL) gömülüdür, kayıtlar cihazda tutulur (`localStorage`).

## Uygulama kimliği

`capacitor.config.json` içindeki uygulama kimliği **`com.mrtunahan.fisherman`**, uygulama adı **Hookly**. Uygulama kimliği Play Store'a ilk yüklemeden sonra değiştirilemez.

## Geliştirme

Değişiklikler `src/hooook.html`'de yapılır, `npm run build` ile `www/` ve `play/` üretilir, `npm test` bütün testleri çalıştırır. Sunucuda imzalı Android paketi için:

```bash
./scripts/android-derle.sh <versionCode> <versionName>
```

Ayrıntılar: [docs/GELISTIRME.md](docs/GELISTIRME.md), [docs/DENGE.md](docs/DENGE.md). Yayın öncesi kurulum (reklam, satın alma, Firebase, Play Games): [docs/YAYIN-KURULUMU.md](docs/YAYIN-KURULUMU.md). Sunucu: [docs/SUNUCU.md](docs/SUNUCU.md).
