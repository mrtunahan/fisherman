# Play Store mağaza girişi (arama için düzenlenmiş)

Bu metinler Play Console → **Kullanıcı sayısını artırın → Mağaza varlığı → Ana mağaza girişi** sayfasına yapıştırılır. Diğer diller aynı sayfadaki **Çeviriler** bölümünden eklenir. Görseller `store/<dil>/` klasöründe.

## Neden bu isim ve metinler?

- **Oyun adı (en çok 30 karakter):** Google Play aramasında en ağır basan alan ad. "Hooook" kimse tarafından aranmayan özgün bir kelime; yanına türün arama kelimesini ekledik ("Top Sektirme Oyunu", "Bounce Ball Puzzle"). Telefondaki uygulama adı "Hooook" olarak kalır; bu yalnızca mağazadaki başlık.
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
| `screenshot-1.png` … `screenshot-6.png` | 1080 × 1920 | Telefon ekran görüntüleri (sırayla yükle) |
| `feature-graphic.png` | 1024 × 500 | Öne çıkan grafik |
| `store/icon-512.png` | 512 × 512 | Uygulama simgesi (değişmedi) |

Ekran görüntüsü başlıkları: 1) Nişan al, sektir, hepsini yakala · 2) Her 25 turda dev bir boss · 3) 10 dünya, 220 sevimli yaratık · 4) Kaptanını seç, yem gücünü büyüt · 5) Her hafta yeni etkinlik ve görev · 6) Arkadaşına bağlantıyla meydan oku.

İlk iki ekran görüntüsü en önemlisi: arama sonuçlarında çoğu zaman sadece onlar görünür. Bu yüzden ilk ikisi oyunun kendisini (nişan alma ve boss) gösteriyor.

Görselleri yeniden üretmek için: `npm run store-images` (ya da tek dil için `node tools/store-images.js tr`).

---

## Türkçe (tr-TR)

**Oyun adı** (26/30):
```
Hooook: Top Sektirme Oyunu
```

Diğer isim seçenekleri: `Hooook: Top Fırlat & Yakala` · `Hooook: Bulmaca Top Oyunu`

**Kısa açıklama** (77/80):
```
Topu fırlat, duvardan sektir, 220 yaratığı yakala! İnternetsiz bulmaca oyunu.
```

**Tam açıklama** (2078/4000):
```
Nişan al, topu fırlat, duvarlardan sektir ve yaratıkları yakala! Hooook, tek parmakla oynanan, öğrenmesi kolay ama bırakması zor bir top sektirme ve bulmaca oyunu.

Her yaratığın üstündeki sayı, kaç vuruşta yakalanacağını gösterir. Yaratıklar her turda bir sıra yaklaşır. Doğru açıyı bul, toplarını sektir, zincirleme vuruşlarla tahtayı temizle. Her tur bir zeka oyunu, her atış yeni bir strateji.

🌍 10 FARKLI DÜNYA
• Deniz: balıklar, ahtapotlar ve balon balıkları
• Akademi: büyücüler ve karanlık canavarlar
• Uzay: astronotlar, uzaylılar ve gezegenler
• Dino Vadisi: kaşifler ve sevimli dinozorlar
• Şeker Diyarı: şekerciler ve yaramaz tatlılar
• Gladyatör Arenası: aslanlar, boğalar ve filler
• Samuray Vadisi: tilki ruhları, oniler ve ejderler
• Viking Fiyordu: troller, deniz yılanı ve buz ejderi
• Firavun Çölü: mumyalar, kobralar ve sfenks
• Ejderha Kalesi: goblinler, zırhlar ve ejderhalar

🎣 50 KAPTAN VE YEM GÜÇLERİ
Her dünyada 5 kaptan seni bekliyor. Her kaptanın yemi kendine özgü bir güçle atılır: kritik vuruş, delici yem, zincir, alev ve patlama. Kaptanın seviyesi arttıkça gücü de büyür.

🎯 HER OYUN FARKLI
• Her 25 turda dev bir boss: yen, hazine sandığını kap
• Zırhlı, bölünen, kayan ve iyileştiren özel yaratıklar
• Tamponlar, sekme taşları, ışınlanma kapıları, güç halkası, prizma ve zıplama yayı
• 13 güç kartı: zehir, şimşek, bölünme, rikoşe ve fazlası
• Oltaların ve kalplerin: her olta 3 can taşır, hepsi kırılınca oyun biter

🏆 REKABET VE ÖDÜLLER
• Arkadaşına bağlantıyla meydan oku: aynı tahtada kim daha ileri gidecek?
• Herkesin aynı tahtada yarıştığı günlük oyun
• Her hafta 3 yeni etkinlik ve etkinlik görevleri
• Günlük, haftalık ve aylık görevler
• Rozetler, giriş takvimi, akvaryum koleksiyonu ve top görünümleri

✨ NEDEN HOOOOK?
• Tek parmakla oynanır, kısa molalar için ideal
• İnternet olmadan da oynayabilirsin
• Rahatlatıcı müzik ve sevimli el çizimi tarz
• Türkçe dahil 6 dil
• Her yaşa uygun, şiddet içermez

Top oyunları, tuğla kırma, nişan alma ve bulmaca oyunlarını seviyorsan Hooook tam sana göre. Oltanı at, sektir, hepsini yakala!
```

---

## English (en-US)

**Oyun adı** (26/30):
```
Hooook: Bounce Ball Puzzle
```

Diğer isim seçenekleri: `Hooook: Ball Bounce & Catch` · `Hooook: Aim & Bounce Balls`

**Kısa açıklama** (78/80):
```
Aim, bounce and catch 220 cute creatures! A relaxing offline ball puzzle game.
```

**Tam açıklama** (2033/4000):
```
Aim, throw, bounce off the walls and catch them all! Hooook is a one-finger ball bounce puzzle game that is easy to learn and hard to put down.

The number on each creature shows how many hits it takes to catch it. Every round the creatures move one row closer. Find the perfect angle, bounce your balls and clear the board with chain combos. Every round is a little brain teaser, every shot a new strategy.

🌍 10 WORLDS
• Sea: fish, octopuses and pufferfish
• Academy: wizards and shadowy monsters
• Space: astronauts, aliens and planets
• Dino Valley: explorers and cute dinosaurs
• Candy Land: candy makers and cheeky sweets
• Gladiator Arena: lions, bulls and elephants
• Samurai Valley: fox spirits, oni and dragons
• Viking Fjord: trolls, a sea serpent and an ice dragon
• Pharaoh Desert: mummies, cobras and a sphinx
• Dragon Castle: goblins, haunted armour and dragons

🎣 50 CAPTAINS AND BAIT POWERS
Five captains wait in every world. Each captain throws bait with a power of its own: critical hit, piercing bait, chain, flame and blast. Powers grow as your captain levels up.

🎯 EVERY RUN IS DIFFERENT
• A giant boss every 25 rounds: beat it and grab the treasure chest
• Armoured, splitting, sliding and healing creatures
• Bumpers, bounce stones, portals, power rings, prisms and springs
• 13 power cards: poison, lightning, split, ricochet and more
• Rods and hearts: each rod carries 3 lives, the run ends when all rods break

🏆 COMPETE AND COLLECT
• Challenge a friend with a link: who gets further on the same board?
• A daily board where everyone plays the same puzzle
• 3 new events every week with event goals
• Daily, weekly and monthly quests
• Badges, a login calendar, an aquarium collection and ball skins

✨ WHY HOOOOK?
• One-finger controls, perfect for short breaks
• Play offline, no internet needed
• Relaxing music and a cute hand-drawn style
• 6 languages
• Family friendly, no violence

If you enjoy ball games, brick breakers, aiming games and puzzles, Hooook is for you. Cast, bounce, catch them all!
```

---

## Español (es-ES)

**Oyun adı** (28/30):
```
Hooook: Juego de Bola Rebote
```

Diğer isim seçenekleri: `Hooook: Lanza y Rebota`

**Kısa açıklama** (78/80):
```
¡Apunta, rebota y atrapa 220 criaturas! Puzle de bolas relajante sin internet.
```

**Tam açıklama** (1594/4000):
```
¡Apunta, lanza, rebota en las paredes y atrápalos a todos! Hooook es un juego de puzle de rebote de bolas que se juega con un dedo: fácil de aprender y difícil de dejar.

El número de cada criatura indica cuántos golpes necesitas para atraparla. En cada ronda las criaturas bajan una fila. Busca el ángulo perfecto, haz rebotar tus bolas y limpia el tablero con combos en cadena.

🌍 10 MUNDOS
Mar, Academia, Espacio, Valle Dino, País de los Dulces, Arena de Gladiadores, Valle Samurái, Fiordo Vikingo, Desierto del Faraón y Castillo del Dragón, cada uno con sus criaturas, capitanes y música.

🎣 50 CAPITANES Y PODERES DEL CEBO
Cada capitán lanza el cebo con su propio poder: golpe crítico, cebo perforante, cadena, llama y explosión. Los poderes crecen con el nivel del capitán.

🎯 CADA PARTIDA ES DISTINTA
• Un jefe gigante cada 25 rondas con cofre de tesoro
• Criaturas acorazadas, que se dividen, se deslizan o curan
• Parachoques, piedras, portales, anillos de poder, prismas y muelles
• 13 cartas de poder: veneno, rayo, división, rebote y más
• Cañas y corazones: cada caña tiene 3 vidas

🏆 COMPITE Y COLECCIONA
• Reta a un amigo con un enlace en el mismo tablero
• Tablero diario igual para todos
• 3 eventos nuevos cada semana
• Misiones diarias, semanales y mensuales
• Insignias, calendario de recompensas, acuario y aspectos de bola

✨ POR QUÉ HOOOOK
• Se juega con un dedo, ideal para pausas cortas
• Juega sin internet
• Música relajante y estilo dibujado a mano
• Apto para toda la familia

Si te gustan los juegos de bolas, rompe ladrillos, puntería y puzles, Hooook es para ti.
```

---

## Português (pt-BR)

**Oyun adı** (29/30):
```
Hooook: Jogo de Bola Quicando
```

Diğer isim seçenekleri: `Hooook: Mire e Quique`

**Kısa açıklama** (79/80):
```
Mire, quique e pegue 220 criaturas! Quebra-cabeça de bolas relaxante e offline.
```

**Tam açıklama** (1554/4000):
```
Mire, lance, quique nas paredes e pegue todos! Hooook é um jogo de quebra-cabeça com bolas que quicam, jogado com um dedo: fácil de aprender e difícil de largar.

O número em cada criatura mostra quantos golpes são precisos para pegá-la. A cada rodada as criaturas descem uma fileira. Encontre o ângulo perfeito, faça as bolas quicarem e limpe o tabuleiro com combos em cadeia.

🌍 10 MUNDOS
Mar, Academia, Espaço, Vale Dino, Terra dos Doces, Arena dos Gladiadores, Vale Samurai, Fiorde Viking, Deserto do Faraó e Castelo do Dragão, cada um com suas criaturas, capitães e música.

🎣 50 CAPITÃES E PODERES DA ISCA
Cada capitão lança a isca com um poder próprio: golpe crítico, isca perfurante, corrente, chama e explosão. Os poderes crescem com o nível do capitão.

🎯 CADA PARTIDA É DIFERENTE
• Um chefe gigante a cada 25 rodadas com baú de tesouro
• Criaturas blindadas, que se dividem, deslizam ou curam
• Para-choques, pedras, portais, anéis de poder, prismas e molas
• 13 cartas de poder: veneno, raio, divisão, ricochete e mais
• Varas e corações: cada vara tem 3 vidas

🏆 COMPITA E COLECIONE
• Desafie um amigo com um link no mesmo tabuleiro
• Tabuleiro diário igual para todos
• 3 eventos novos toda semana
• Missões diárias, semanais e mensais
• Emblemas, calendário de prêmios, aquário e visuais de bola

✨ POR QUE HOOOOK
• Jogado com um dedo, ótimo para pausas curtas
• Jogue sem internet
• Música relaxante e estilo desenhado à mão
• Para toda a família

Se você gosta de jogos de bola, quebra-tijolos, mira e quebra-cabeças, Hooook é para você.
```

---

## Deutsch (de-DE)

**Oyun adı** (27/30):
```
Hooook: Ball Abprall Puzzle
```

Diğer isim seçenekleri: `Hooook: Zielen & Fangen`

**Kısa açıklama** (80/80):
```
Zielen, abprallen, 220 süße Wesen fangen! Entspanntes Ball-Puzzle ohne Internet.
```

**Tam açıklama** (1569/4000):
```
Zielen, werfen, von den Wänden abprallen lassen und alle fangen! Hooook ist ein Ball-Puzzle, das man mit einem Finger spielt: leicht zu lernen und schwer aus der Hand zu legen.

Die Zahl auf jedem Wesen zeigt, wie viele Treffer es braucht. Jede Runde rücken die Wesen eine Reihe näher. Finde den perfekten Winkel, lass deine Bälle abprallen und räume das Brett mit Kettenkombos ab.

🌍 10 WELTEN
Meer, Akademie, Weltall, Dino-Tal, Zuckerland, Gladiatorenarena, Samurai-Tal, Wikingerfjord, Pharaonenwüste und Drachenburg, jede mit eigenen Wesen, Kapitänen und Musik.

🎣 50 KAPITÄNE UND KÖDERKRÄFTE
Jeder Kapitän wirft seinen Köder mit eigener Kraft: kritischer Treffer, Durchschlag, Kette, Flamme und Explosion. Die Kräfte wachsen mit dem Level des Kapitäns.

🎯 JEDER LAUF IST ANDERS
• Alle 25 Runden ein Riesenboss mit Schatztruhe
• Gepanzerte, sich teilende, gleitende und heilende Wesen
• Puffer, Abprallsteine, Portale, Kraftringe, Prismen und Federn
• 13 Kraftkarten: Gift, Blitz, Teilung, Abpraller und mehr
• Angeln und Herzen: jede Angel trägt 3 Leben

🏆 WETTKAMPF UND SAMMELN
• Fordere Freunde per Link auf demselben Brett heraus
• Tägliches Brett, für alle gleich
• Jede Woche 3 neue Events
• Tägliche, wöchentliche und monatliche Aufgaben
• Abzeichen, Login-Kalender, Aquarium und Ball-Skins

✨ WARUM HOOOOK
• Mit einem Finger spielbar, ideal für kurze Pausen
• Ohne Internet spielbar
• Entspannende Musik und handgezeichneter Stil
• Für die ganze Familie

Wenn du Ballspiele, Steine-Zerbrecher, Zielspiele und Puzzles magst, ist Hooook genau richtig für dich.
```

---

## العربية (ar)

**Oyun adı** (26/30):
```
Hooook: لعبة الكرة المرتدة
```

Diğer isim seçenekleri: `Hooook: صوّب واصطد`

**Kısa açıklama** (76/80):
```
صوّب وارتدّ واصطد 220 مخلوقًا لطيفًا! لعبة ألغاز كرات مريحة تعمل بلا إنترنت.
```

**Tam açıklama** (1156/4000):
```
صوّب، ارمِ، اجعل الكرة ترتد عن الجدران واصطدها كلها! Hooook لعبة ألغاز بالكرات المرتدة تُلعب بإصبع واحد: سهلة التعلم وصعبة الترك.

الرقم على كل مخلوق يبيّن عدد الضربات اللازمة لاصطياده. في كل جولة تقترب المخلوقات صفًا. ابحث عن الزاوية المثالية وارتدّ بكراتك ونظّف اللوحة بسلاسل من الضربات.

🌍 10 عوالم
البحر والأكاديمية والفضاء ووادي الديناصورات وأرض الحلوى وساحة المصارعين ووادي الساموراي ومضيق الفايكنغ وصحراء الفرعون وقلعة التنين، ولكل عالم مخلوقاته وقباطنته وموسيقاه.

🎣 50 قبطانًا وقوى الطُعم
كل قبطان يرمي طُعمه بقوة خاصة: ضربة حرجة، طُعم خارق، سلسلة، لهب وانفجار. وتكبر القوة مع مستوى القبطان.

🎯 كل جولة مختلفة
• زعيم عملاق كل 25 جولة مع صندوق كنز
• مخلوقات مدرعة ومنقسمة ومنزلقة وشافية
• مصدّات وحجارة ارتداد وبوابات وحلقات قوة ومناشير ونوابض
• 13 بطاقة قوة: سُم وبرق وانقسام وارتداد والمزيد
• الصنارات والقلوب: كل صنارة تحمل 3 أرواح

🏆 نافِس واجمع
• تحدَّ صديقك برابط على اللوحة نفسها
• لوحة يومية واحدة للجميع
• 3 فعاليات جديدة كل أسبوع
• مهام يومية وأسبوعية وشهرية
• شارات وتقويم دخول وحوض أسماك ومظاهر للكرة

✨ لماذا Hooook؟
• تُلعب بإصبع واحد، مثالية للاستراحات القصيرة
• العب بلا إنترنت
• موسيقى هادئة وأسلوب مرسوم باليد
• مناسبة لكل العائلة
```
