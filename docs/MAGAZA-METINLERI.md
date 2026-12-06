# Play Store mağaza girişi (arama için düzenlenmiş)

Bu metinler Play Console → **Kullanıcı sayısını artırın → Mağaza varlığı → Ana mağaza girişi** sayfasına yapıştırılır. Diğer diller aynı sayfadaki **Çeviriler** bölümünden eklenir. Görseller `store/<dil>/` klasöründe.

## Neden bu isim ve metinler?

- **Oyun adı (en çok 30 karakter):** Google Play aramasında en ağır basan alan ad. Her dilde "Hookly" ve oyunu iki kelimeyle anlatan bir alt başlık: At ve Kır · Cast & Break · Lanza y Rompe · Lança e Quebra · Werfen & Brechen · ارمِ واكسر. Telefondaki uygulama adı yalnızca "Hookly"; alt başlık sadece mağazada görünür.
- **Kısa açıklama (en çok 80 karakter):** İkinci en önemli alan. Ana kelimeler: top, sektir, yakala, bulmaca, internetsiz.
- **Tam açıklama:** Kelimeler doğal cümlelerin içinde ve birkaç kez geçiyor (top oyunu, tuğla kırma, nişan alma, bulmaca, zeka oyunu, internetsiz). Aynı kelimeyi art arda sıralamak (doldurma) Google kurallarına aykırı ve sıralamayı düşürür; bu yüzden yapılmadı.
- **Kurallara uyum:** "En iyi", "1 numara", "ücretsiz", fiyat ya da indirim gibi ifadeler ve başka oyunların adları **kullanılmadı**; Google bunları başlıkta ve görsellerde yasaklıyor.

## Türkçe için arama kelimeleri

| Kelime | Nerede geçiyor |
|---|---|
| top sektirme / top oyunu | Başlık, kısa ve tam açıklama |
| bulmaca, zeka oyunu | Kısa ve tam açıklama |
| internetsiz oyun | Kısa ve tam açıklama |
| tuğla kırma, nişan alma | Tam açıklamanın sonu |
| balık / yaratık yakalama | Tam açıklama |

Etiketler (**Mağaza ayarları → Etiketler**) zaten uygun: Arcade, Bulmaca, Fiziğe dayalı, Gündelik, Tuğla kırma.

## Görseller

Her dil için `store/<dil>/` klasöründe:

| Dosya | Ölçü | Play Console alanı |
|---|---|---|
| `screenshot-1.png` … `screenshot-8.png` | 1080 × 1920 (9:16) | Telefon ekran görüntüleri (sırayla yükle, 8'in hepsi) |
| `fold-1x1.png` | 1800 × 1800 (1:1) | Katlanabilir: açık ekran 1:1 |
| `fold-4x3.png` | 2048 × 1536 (4:3) | Katlanabilir: açık ekran 4:3 |
| `fold-10x16.png` | 1200 × 1920 (10:16) | Katlanabilir: dış ekran 10:16 |
| `feature-graphic.png` | 1024 × 500 | Öne çıkan grafik |
| `store/icon-512.png` | 512 × 512 | Uygulama simgesi (yeni Hookly simgesi; köşeleri Play kendisi yuvarlar) |

Ekran görüntüsü başlıkları: 1) Nişan al, sektir, hepsini yakala · 2) Bossları yen, yeni haritayı aç · 3) 25 harita, tek macera yolu · 4) 2. Kaptan atışını aynen tekrarlar · 5) Arkadaşlarınla canlı düello · 6) Kürsüye çık, rövanş iste · 7) Kaptanını seç, yem gücünü büyüt · 8) 180 saniye, dünya sıralaması.

İlk iki ekran görüntüsü en önemlisi: arama sonuçlarında çoğu zaman sadece onlar görünür. Bu yüzden ilk ikisi oyunun kendisini (nişan alma ve boss) gösteriyor. Canlı düello ekranları (5 ve 6) yerel sunucu açılarak 4 oyunculu gerçek bir odada çekilir (`tools/store-duel-shots.js`).

Görselleri yeniden üretmek için: `npm run store-images` (ya da tek dil için `node tools/store-images.js tr`).

---

## Türkçe (tr-TR)

**Oyun adı** (17/30):
```
Hookly: At ve Kır
```


**Kısa açıklama** (75/80):
```
Nişan al, sektir, yakala! 25 haritada top bulmacası ve arkadaşlarla düello.
```

**Tam açıklama** (2210/4000):
```
Nişan al, topu fırlat, duvarlardan sektir ve yaratıkları yakala! Hookly, tek parmakla oynanan, öğrenmesi kolay ama bırakması zor bir top sektirme ve bulmaca oyunu.

Her yaratığın üstündeki sayı, kaç vuruşta yakalanacağını gösterir. Yaratıklar her turda bir sıra yaklaşır. Doğru açıyı bul, toplarını sektir, zincirleme vuruşlarla tahtayı temizle. Her tur küçük bir zeka oyunu, her atış yeni bir strateji.

🌍 25 HARİTALIK MACERA YOLU
Mercan Koyu'ndan başla; Büyülü Göl, Yıldız Denizi, Dino Bataklığı, Viking Fiyordu, Nil Kıyısı, Ejder Gölü, Lav Gölü, Buz Deliği, Hayalet Koyu, Atlantis, Kutup Denizi ve daha fazlasını geçerek Kozmik Girdap'a ulaş. Her haritanın kendi yaratıkları, kaptanları, müziği ve bossları var. Bossları yen, yolun devamını aç.

🎣 KAPTANLAR VE YEM GÜÇLERİ
Her kaptanın yemi kendine özgü bir güçle atılır: kritik vuruş, delici yem, zincir, alev ve patlama. Kaptanın seviyesi arttıkça gücü de büyür.

🃏 15 GÜÇ KARTI
Zehir, şimşek, bölünme, rikoşe, mıknatıs, çift atış, ek süre ve daha fazlası. Yeni 2. Kaptan kartıyla 20 saniye boyunca ikinci bir kaptan tahtaya çıkar ve senin atışlarını aynı yönde, aynı güçle tekrarlar!

🎯 HER OYUN FARKLI
• Zırhlı, bölünen, kayan ve iyileştiren özel yaratıklar
• Tamponlar, sekme taşları, ışınlanma kapıları, güç halkası, prizma, zıplama yayı ve kara delik
• Her oyuna bir oltayla, 3 kalple çık; oltalar zamanla dolar

⚔️ CANLI DÜELLO
• Arkadaşlarınla aynı anda, aynı tahtada yarış
• Herkes eşit başlar: yükseltmeler ve bonuslar düelloda kapalı
• Maç sonunda kürsü töreni, tek dokunuşla rövanş
• İstersen bağlantıyla meydan oku: arkadaşın aynı tahtada seni geçmeye çalışsın

🏆 REKABET VE ÖDÜLLER
• Zamana Karşı: 180 saniyede en çok yakalayan dünya sıralamasına girer
• Her hafta 3 yeni etkinlik ve etkinlik görevleri
• Günlük, haftalık ve aylık görevler
• Rozetler, giriş takvimi, akvaryum koleksiyonu ve top görünümleri

✨ NEDEN HOOKLY?
• Tek parmakla oynanır, kısa molalar için ideal
• Macera modu internet olmadan da oynanır
• Rahatlatıcı müzik ve sevimli el çizimi tarz
• Türkçe dahil 6 dil
• Her yaşa uygun, şiddet içermez

Top oyunları, tuğla kırma, nişan alma ve bulmaca oyunlarını seviyorsan Hookly tam sana göre. Oltanı at, sektir, hepsini yakala!
```

---

## English (en-US)

**Oyun adı** (20/30):
```
Hookly: Cast & Break
```


**Kısa açıklama** (79/80):
```
Aim, bounce, catch! A ball puzzle across 25 maps, plus live duels with friends.
```

**Tam açıklama** (2203/4000):
```
Aim, throw, bounce off the walls and catch them all! Hookly is a one-finger ball bounce puzzle game that is easy to learn and hard to put down.

The number on each creature shows how many hits it takes to catch it. Every round the creatures move one row closer. Find the perfect angle, bounce your balls and clear the board with chain combos. Every round is a little brain teaser, every shot a new strategy.

🌍 A 25-MAP ADVENTURE ROAD
Start at Coral Cove and travel through Enchanted Lake, Star Sea, Dino Swamp, Viking Fjord, Nile Shore, Dragon Lake, Lava Lake, Ice Hole, Ghost Cove, Atlantis, Polar Sea and more, all the way to the Cosmic Whirlpool. Every map has its own creatures, captains, music and bosses. Beat the bosses to open the road ahead.

🎣 CAPTAINS AND BAIT POWERS
Each captain throws bait with a power of its own: critical hit, piercing bait, chain, flame and blast. Powers grow as your captain levels up.

🃏 15 POWER CARDS
Poison, lightning, split, ricochet, magnet, double throw, extra time and more. With the new Second Captain card, a second captain joins the board for 20 seconds and repeats your throws in the same direction with the same power!

🎯 EVERY RUN IS DIFFERENT
• Armoured, splitting, sliding and healing creatures
• Bumpers, bounce stones, portals, power rings, prisms, springs and a black hole
• Each run takes one rod and gives you 3 hearts; rods refill over time

⚔️ LIVE DUELS
• Race your friends at the same time on the same board
• Everyone starts equal: upgrades and bonuses are off in duels
• A podium ceremony at the end and a one-tap rematch
• Or send a challenge link and let a friend try to beat you on the same board

🏆 COMPETE AND COLLECT
• Time Attack: catch the most in 180 seconds and climb the world ranking
• 3 new events every week with event goals
• Daily, weekly and monthly quests
• Badges, a login calendar, an aquarium collection and ball skins

✨ WHY HOOKLY?
• One-finger controls, perfect for short breaks
• Adventure mode works offline
• Relaxing music and a cute hand-drawn style
• 6 languages
• Family friendly, no violence

If you enjoy ball games, brick breakers, aiming games and puzzles, Hookly is for you. Cast, bounce, catch them all!
```

---

## Español (es-ES)

**Oyun adı** (21/30):
```
Hookly: Lanza y Rompe
```


**Kısa açıklama** (78/80):
```
¡Apunta, rebota y atrapa 220 criaturas! Puzle de bolas relajante sin internet.
```

**Tam açıklama** (1594/4000):
```
¡Apunta, lanza, rebota en las paredes y atrápalos a todos! Hookly es un juego de puzle de rebote de bolas que se juega con un dedo: fácil de aprender y difícil de dejar.

El número de cada criatura indica cuántos golpes necesitas para atraparla. En cada ronda las criaturas bajan una fila. Busca el ángulo perfecto, haz rebotar tus bolas y limpia el tablero con combos en cadena.

🌍 10 MUNDOS
Mar, Academia, Espacio, Valle Dino, País de los Dulces, Arena de Gladiadores, Valle Samurái, Fiordo Vikingo, Desierto del Faraón y Castillo del Dragón, cada uno con sus criaturas, capitanes y música.

🎣 50 CAPITANES Y PODERES DEL CEBO
Cada capitán lanza el cebo con su propio poder: golpe crítico, cebo perforante, cadena, llama y explosión. Los poderes crecen con el nivel del capitán.

🎯 CADA PARTIDA ES DISTINTA
• Cada mapa tiene sus jefes: vénce a todos para abrir el camino
• Criaturas acorazadas, que se dividen, se deslizan o curan
• Parachoques, piedras, portales, anillos de poder, prismas y muelles
• 14 comodines: veneno, rayo, división, rebote, tiempo extra y más
• Cada partida usa una caña y te da 3 corazones; las cañas se recargan

🏆 COMPITE Y COLECCIONA
• Reta a un amigo con un enlace en el mismo tablero
• Contrarreloj: atrapa lo máximo en 180 segundos y sube en el ranking mundial
• 3 eventos nuevos cada semana
• Misiones diarias, semanales y mensuales
• Insignias, calendario de recompensas, acuario y aspectos de bola

✨ POR QUÉ HOOOOK
• Se juega con un dedo, ideal para pausas cortas
• Juega sin internet
• Música relajante y estilo dibujado a mano
• Apto para toda la familia

Si te gustan los juegos de bolas, rompe ladrillos, puntería y puzles, Hookly es para ti.
```

---

## Português (pt-BR)

**Oyun adı** (22/30):
```
Hookly: Lança e Quebra
```


**Kısa açıklama** (79/80):
```
Mire, quique e pegue 220 criaturas! Quebra-cabeça de bolas relaxante e offline.
```

**Tam açıklama** (1554/4000):
```
Mire, lance, quique nas paredes e pegue todos! Hookly é um jogo de quebra-cabeça com bolas que quicam, jogado com um dedo: fácil de aprender e difícil de largar.

O número em cada criatura mostra quantos golpes são precisos para pegá-la. A cada rodada as criaturas descem uma fileira. Encontre o ângulo perfeito, faça as bolas quicarem e limpe o tabuleiro com combos em cadeia.

🌍 10 MUNDOS
Mar, Academia, Espaço, Vale Dino, Terra dos Doces, Arena dos Gladiadores, Vale Samurai, Fiorde Viking, Deserto do Faraó e Castelo do Dragão, cada um com suas criaturas, capitães e música.

🎣 50 CAPITÃES E PODERES DA ISCA
Cada capitão lança a isca com um poder próprio: golpe crítico, isca perfurante, corrente, chama e explosão. Os poderes crescem com o nível do capitão.

🎯 CADA PARTIDA É DIFERENTE
• Cada mapa tem seus chefes: vença todos para abrir o caminho
• Criaturas blindadas, que se dividem, deslizam ou curam
• Para-choques, pedras, portais, anéis de poder, prismas e molas
• 14 coringas: veneno, raio, divisão, ricochete, tempo extra e mais
• Cada partida usa uma vara e dá 3 corações; as varas recarregam

🏆 COMPITA E COLECIONE
• Desafie um amigo com um link no mesmo tabuleiro
• Contra o Tempo: pegue o máximo em 180 segundos e suba no ranking mundial
• 3 eventos novos toda semana
• Missões diárias, semanais e mensais
• Emblemas, calendário de prêmios, aquário e visuais de bola

✨ POR QUE HOOOOK
• Jogado com um dedo, ótimo para pausas curtas
• Jogue sem internet
• Música relaxante e estilo desenhado à mão
• Para toda a família

Se você gosta de jogos de bola, quebra-tijolos, mira e quebra-cabeças, Hookly é para você.
```

---

## Deutsch (de-DE)

**Oyun adı** (24/30):
```
Hookly: Werfen & Brechen
```

Diğer isim seçeneği: `Hookly: Wurf & Bruch`

**Kısa açıklama** (80/80):
```
Zielen, abprallen, 220 süße Wesen fangen! Entspanntes Ball-Puzzle ohne Internet.
```

**Tam açıklama** (1569/4000):
```
Zielen, werfen, von den Wänden abprallen lassen und alle fangen! Hookly ist ein Ball-Puzzle, das man mit einem Finger spielt: leicht zu lernen und schwer aus der Hand zu legen.

Die Zahl auf jedem Wesen zeigt, wie viele Treffer es braucht. Jede Runde rücken die Wesen eine Reihe näher. Finde den perfekten Winkel, lass deine Bälle abprallen und räume das Brett mit Kettenkombos ab.

🌍 10 WELTEN
Meer, Akademie, Weltall, Dino-Tal, Zuckerland, Gladiatorenarena, Samurai-Tal, Wikingerfjord, Pharaonenwüste und Drachenburg, jede mit eigenen Wesen, Kapitänen und Musik.

🎣 50 KAPITÄNE UND KÖDERKRÄFTE
Jeder Kapitän wirft seinen Köder mit eigener Kraft: kritischer Treffer, Durchschlag, Kette, Flamme und Explosion. Die Kräfte wachsen mit dem Level des Kapitäns.

🎯 JEDER LAUF IST ANDERS
• Jede Karte hat ihre Bosse: besiege alle, dann geht der Weg weiter
• Gepanzerte, sich teilende, gleitende und heilende Wesen
• Puffer, Abprallsteine, Portale, Kraftringe, Prismen und Federn
• 14 Joker: Gift, Blitz, Teilung, Abpraller, Extrazeit und mehr
• Jedes Spiel kostet eine Angel und gibt dir 3 Herzen; Angeln füllen sich auf

🏆 WETTKAMPF UND SAMMELN
• Fordere Freunde per Link auf demselben Brett heraus
• Zeitrennen: fange in 180 Sekunden am meisten und steig in der Weltrangliste
• Jede Woche 3 neue Events
• Tägliche, wöchentliche und monatliche Aufgaben
• Abzeichen, Login-Kalender, Aquarium und Ball-Skins

✨ WARUM HOOOOK
• Mit einem Finger spielbar, ideal für kurze Pausen
• Ohne Internet spielbar
• Entspannende Musik und handgezeichneter Stil
• Für die ganze Familie

Wenn du Ballspiele, Steine-Zerbrecher, Zielspiele und Puzzles magst, ist Hookly genau richtig für dich.
```

---

## العربية (ar)

**Oyun adı** (18/30):
```
Hookly: ارمِ واكسر
```


**Kısa açıklama** (76/80):
```
صوّب وارتدّ واصطد 220 مخلوقًا لطيفًا! لعبة ألغاز كرات مريحة تعمل بلا إنترنت.
```

**Tam açıklama** (1156/4000):
```
صوّب، ارمِ، اجعل الكرة ترتد عن الجدران واصطدها كلها! Hookly لعبة ألغاز بالكرات المرتدة تُلعب بإصبع واحد: سهلة التعلم وصعبة الترك.

الرقم على كل مخلوق يبيّن عدد الضربات اللازمة لاصطياده. في كل جولة تقترب المخلوقات صفًا. ابحث عن الزاوية المثالية وارتدّ بكراتك ونظّف اللوحة بسلاسل من الضربات.

🌍 10 عوالم
البحر والأكاديمية والفضاء ووادي الديناصورات وأرض الحلوى وساحة المصارعين ووادي الساموراي ومضيق الفايكنغ وصحراء الفرعون وقلعة التنين، ولكل عالم مخلوقاته وقباطنته وموسيقاه.

🎣 50 قبطانًا وقوى الطُعم
كل قبطان يرمي طُعمه بقوة خاصة: ضربة حرجة، طُعم خارق، سلسلة، لهب وانفجار. وتكبر القوة مع مستوى القبطان.

🎯 كل جولة مختلفة
• لكل خريطة زعماؤها: اهزمهم جميعًا ليُفتح الطريق
• مخلوقات مدرعة ومنقسمة ومنزلقة وشافية
• مصدّات وحجارة ارتداد وبوابات وحلقات قوة ومناشير ونوابض
• 14 ورقة: سُم وبرق وانقسام وارتداد ووقت إضافي والمزيد
• كل لعبة تستهلك صنارة وتمنحك 3 قلوب؛ وتمتلئ الصنارات مع الوقت

🏆 نافِس واجمع
• تحدَّ صديقك برابط على اللوحة نفسها
• ضد الوقت: اصطد أكثر ما يمكن في 180 ثانية وتقدّم في الترتيب العالمي
• 3 فعاليات جديدة كل أسبوع
• مهام يومية وأسبوعية وشهرية
• شارات وتقويم دخول وحوض أسماك ومظاهر للكرة

✨ لماذا Hookly؟
• تُلعب بإصبع واحد، مثالية للاستراحات القصيرة
• العب بلا إنترنت
• موسيقى هادئة وأسلوب مرسوم باليد
• مناسبة لكل العائلة
```
