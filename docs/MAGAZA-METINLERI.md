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

Ekran görüntüsü başlıkları: 1) Nişan al, sektir, hepsini yakala · 2) Bossları yen, yeni haritayı aç · 3) 25 harita, tek macera yolu · 4) 2. Kaptan atışını aynen tekrarlar · 5) Arkadaşlarınla canlı düello · 6) 3 günlük etkinlik, elmas ödülleri · 7) Kaptanını seç, yem gücünü büyüt · 8) Rastgele rakip, tek dokunuşla düello.

İlk iki ekran görüntüsü en önemlisi: arama sonuçlarında çoğu zaman sadece onlar görünür. Bu yüzden ilk ikisi oyunun kendisini (nişan alma ve boss) gösteriyor. Canlı düello ekranı (5) yerel sunucu açılarak 4 oyunculu gerçek bir odada çekilir (`tools/store-duel-shots.js`).

Görselleri yeniden üretmek için: `npm run store-images` (ya da tek dil için `node tools/store-images.js tr`).

App Store ekran görüntüleri `store/<dil>/ios-1320/` (1320 × 2868, iPhone 6.9"), `store/<dil>/ios/` (1290 × 2796) ve `store/<dil>/ios-6.3/` (1206 × 2622) klasörlerindedir; `APPLE=1 npm run store-images` ile üretilir.

### Tanıtım videosu

Oyun oynanırken ekranda yazı olmadığı için tek video bütün dillerde kullanılır. `node tools/store-video.js` (ffmpeg gerekir) şunları yazar:

| Dosya | Nereye |
|---|---|
| `store/video/app-preview-886x1920.mp4` | App Store Connect → sürüm → iPhone 6.9" ekranı → **Uygulama Önizlemesi** (15–30 sn, 30 fps, H.264, sessiz stereo ses). Her dile aynı dosya yüklenebilir. |
| `store/video/promo-1080x1920.mp4` | YouTube'a "Liste dışı" olarak yükle, bağlantısını Play Console → Ana mağaza girişi → **Video** alanına yapıştır. Play yalnızca YouTube bağlantısı kabul eder. |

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


**Kısa açıklama** (73/80):
```
¡Apunta, rebota y atrapa! Puzle de bolas en 25 mapas y duelos con amigos.
```

**Tam açıklama** (2513/4000):
```
¡Apunta, lanza, rebota en las paredes y atrápalos a todos! Hookly es un juego de puzle de rebote de bolas que se juega con un dedo: fácil de aprender y difícil de dejar.

El número de cada criatura indica cuántos golpes necesitas para atraparla. En cada ronda las criaturas bajan una fila. Busca el ángulo perfecto, haz rebotar tus bolas y limpia el tablero con combos en cadena. Cada ronda es un pequeño reto mental y cada tiro, una nueva estrategia.

🌍 UN CAMINO DE AVENTURA CON 25 MAPAS
Empieza en la Cala de Coral y recorre el Lago Encantado, el Mar Estelar, el Pantano Dino, el Fiordo Vikingo, la Orilla del Nilo, el Lago del Dragón, el Lago de Lava, el Agujero en el Hielo, la Cala Fantasma, la Atlántida, el Mar Polar y mucho más hasta llegar al Remolino Cósmico. Cada mapa tiene sus propias criaturas, capitanes, música y jefes. Vence a los jefes para abrir el camino.

🎣 CAPITANES Y PODERES DEL CEBO
Cada capitán lanza el cebo con su propio poder: golpe crítico, cebo perforante, cadena, llama y explosión. Los poderes crecen con el nivel del capitán.

🃏 15 CARTAS DE PODER
Veneno, rayo, división, rebote, imán, doble lanzamiento, tiempo extra y más. Con la nueva carta Segundo capitán, otro capitán sube al tablero durante 20 segundos y repite tus tiros en la misma dirección y con la misma fuerza.

🎯 CADA PARTIDA ES DISTINTA
• Criaturas acorazadas, que se dividen, se deslizan o se curan
• Parachoques, piedras de rebote, portales, anillos de poder, prismas, muelles y un agujero negro
• Cada partida usa una caña y te da 3 corazones; las cañas se recargan con el tiempo

⚔️ DUELOS EN VIVO
• Compite con tus amigos al mismo tiempo y en el mismo tablero
• Todos empiezan igual: las mejoras y los bonus se desactivan en los duelos
• Ceremonia de podio al final y revancha con un toque
• O envía un enlace de desafío para que un amigo intente superarte en el mismo tablero

🏆 COMPITE Y COLECCIONA
• Contrarreloj: atrapa lo máximo en 180 segundos y sube en el ranking mundial
• 3 eventos nuevos cada semana con sus objetivos
• Misiones diarias, semanales y mensuales
• Insignias, calendario de recompensas, colección del acuario y aspectos de bola

✨ ¿POR QUÉ HOOKLY?
• Se juega con un dedo, ideal para pausas cortas
• El modo aventura funciona sin internet
• Música relajante y un estilo adorable dibujado a mano
• 6 idiomas
• Apto para toda la familia, sin violencia

Si te gustan los juegos de bolas, de romper ladrillos, de puntería y los puzles, Hookly es para ti. ¡Lanza, rebota y atrápalos a todos!
```

---

## Português (pt-BR)

**Oyun adı** (22/30):
```
Hookly: Lança e Quebra
```


**Kısa açıklama** (77/80):
```
Mire, quique e pegue! Quebra-cabeça de bolas em 25 mapas e duelos com amigos.
```

**Tam açıklama** (2391/4000):
```
Mire, lance, quique nas paredes e pegue todos! Hookly é um jogo de quebra-cabeça de bolas quicando que se joga com um dedo: fácil de aprender e difícil de largar.

O número em cada criatura mostra quantos golpes são necessários para pegá-la. A cada rodada as criaturas descem uma fileira. Encontre o ângulo perfeito, faça suas bolas quicarem e limpe o tabuleiro com combos em cadeia. Cada rodada é um pequeno desafio mental e cada lance, uma nova estratégia.

🌍 UM CAMINHO DE AVENTURA COM 25 MAPAS
Comece na Enseada de Coral e passe pelo Lago Encantado, Mar Estelar, Pântano Dino, Fiorde Viking, Margem do Nilo, Lago do Dragão, Lago de Lava, Buraco no Gelo, Enseada Fantasma, Atlântida, Mar Polar e muito mais até chegar ao Redemoinho Cósmico. Cada mapa tem suas próprias criaturas, capitães, música e chefes. Vença os chefes para abrir o caminho.

🎣 CAPITÃES E PODERES DA ISCA
Cada capitão lança a isca com um poder próprio: golpe crítico, isca perfurante, corrente, chama e explosão. Os poderes crescem com o nível do capitão.

🃏 15 CARTAS DE PODER
Veneno, raio, divisão, ricochete, ímã, lance duplo, tempo extra e mais. Com a nova carta Segundo capitão, outro capitão entra no tabuleiro por 20 segundos e repete seus lances na mesma direção e com a mesma força!

🎯 CADA PARTIDA É DIFERENTE
• Criaturas blindadas, que se dividem, deslizam ou se curam
• Para-choques, pedras de ricochete, portais, anéis de poder, prismas, molas e um buraco negro
• Cada partida usa uma vara e dá 3 corações; as varas recarregam com o tempo

⚔️ DUELOS AO VIVO
• Dispute com seus amigos ao mesmo tempo, no mesmo tabuleiro
• Todos começam iguais: melhorias e bônus ficam desligados nos duelos
• Cerimônia de pódio no final e revanche com um toque
• Ou envie um link de desafio para um amigo tentar te superar no mesmo tabuleiro

🏆 COMPITA E COLECIONE
• Contra o Tempo: pegue o máximo em 180 segundos e suba no ranking mundial
• 3 eventos novos toda semana com metas
• Missões diárias, semanais e mensais
• Emblemas, calendário de recompensas, coleção do aquário e visuais de bola

✨ POR QUE HOOKLY?
• Controle com um dedo, ideal para pausas curtas
• O modo aventura funciona sem internet
• Música relaxante e um estilo fofo desenhado à mão
• 6 idiomas
• Para toda a família, sem violência

Se você gosta de jogos de bola, quebra-tijolos, mira e quebra-cabeças, Hookly é para você. Lance, quique e pegue todos!
```

---

## Deutsch (de-DE)

**Oyun adı** (24/30):
```
Hookly: Werfen & Brechen
```

Diğer isim seçeneği: `Hookly: Wurf & Bruch`

**Kısa açıklama** (69/80):
```
Zielen, abprallen, fangen! Ballpuzzle mit 25 Karten und Live-Duellen.
```

**Tam açıklama** (2457/4000):
```
Zielen, werfen, von den Wänden abprallen lassen und alle fangen! Hookly ist ein Ball-Abprall-Puzzlespiel, das du mit einem Finger spielst: leicht zu lernen und schwer aus der Hand zu legen.

Die Zahl auf jedem Wesen zeigt, wie viele Treffer du brauchst, um es zu fangen. Jede Runde rücken die Wesen eine Reihe näher. Finde den perfekten Winkel, lass deine Bälle abprallen und räume das Brett mit Kettentreffern ab. Jede Runde ist eine kleine Denkaufgabe, jeder Wurf eine neue Strategie.

🌍 EIN ABENTEUERWEG MIT 25 KARTEN
Starte in der Korallenbucht und reise über Zaubersee, Sternensee, Dinosumpf, Wikingerfjord, Nilufer, Drachensee, Lavasee, Eisloch, Geisterbucht, Atlantis, Polarmeer und mehr bis zum Kosmischen Strudel. Jede Karte hat eigene Wesen, Kapitäne, Musik und Bosse. Besiege die Bosse, um den Weg freizumachen.

🎣 KAPITÄNE UND KÖDERKRÄFTE
Jeder Kapitän wirft seinen Köder mit einer eigenen Kraft: kritischer Treffer, durchbohrender Köder, Kette, Flamme und Explosion. Mit jedem Kapitänslevel wird die Kraft stärker.

🃏 15 KRAFTKARTEN
Gift, Blitz, Teilung, Abpraller, Magnet, Doppelwurf, Extrazeit und mehr. Mit der neuen Karte Zweiter Kapitän kommt für 20 Sekunden ein zweiter Kapitän aufs Brett und wiederholt deine Würfe in dieselbe Richtung mit derselben Kraft!

🎯 JEDE RUNDE IST ANDERS
• Gepanzerte, teilende, gleitende und heilende Wesen
• Bumper, Prallsteine, Portale, Kraftringe, Prismen, Sprungfedern und ein Schwarzes Loch
• Jede Runde kostet eine Angel und gibt dir 3 Herzen; Angeln füllen sich mit der Zeit auf

⚔️ LIVE-DUELLE
• Tritt gleichzeitig auf demselben Brett gegen deine Freunde an
• Alle starten gleich: Upgrades und Boni sind im Duell aus
• Siegerpodest am Ende und Revanche mit einem Tipp
• Oder schick einen Herausforderungslink, und deine Freunde versuchen, dich auf demselben Brett zu schlagen

🏆 MESSEN UND SAMMELN
• Zeitjagd: Fang in 180 Sekunden so viel wie möglich und steig in der Weltrangliste auf
• Jede Woche 3 neue Events mit Eventzielen
• Tägliche, wöchentliche und monatliche Aufgaben
• Abzeichen, Login-Kalender, Aquarium-Sammlung und Ball-Designs

✨ WARUM HOOKLY?
• Mit einem Finger spielbar, ideal für kurze Pausen
• Der Abenteuermodus funktioniert offline
• Entspannende Musik und ein niedlicher, handgezeichneter Stil
• 6 Sprachen
• Familienfreundlich, ohne Gewalt

Wenn du Ballspiele, Steine-Brechen, Zielspiele und Puzzles magst, ist Hookly genau das Richtige für dich. Werfen, abprallen, alle fangen!
```

---

## العربية (ar)

**Oyun adı** (18/30):
```
Hookly: ارمِ واكسر
```


**Kısa açıklama** (69/80):
```
صوّب وارتدّ واصطد! ألغاز كرات في 25 خريطة ومبارزات مباشرة مع أصدقائك.
```

**Tam açıklama** (1974/4000):
```
صوّب، وارمِ، واجعل الكرة ترتدّ عن الجدران، واصطد كل المخلوقات! Hookly لعبة ألغاز بكرات مرتدة تُلعب بإصبع واحد: سهلة التعلّم ويصعب تركها.

الرقم على كل مخلوق يبيّن عدد الضربات اللازمة لاصطياده. في كل جولة تقترب المخلوقات صفًا واحدًا. ابحث عن الزاوية المثالية، واجعل كراتك ترتدّ، ونظّف اللوحة بضربات متسلسلة. كل جولة تحدٍّ ذهني صغير، وكل رمية استراتيجية جديدة.

🌍 طريق مغامرة من 25 خريطة
ابدأ من خليج المرجان، ثم مرّ بالبحيرة المسحورة وبحر النجوم ومستنقع الديناصورات ومضيق الفايكنغ وضفة النيل وبحيرة التنين وبحيرة الحمم وحفرة الجليد وخليج الأشباح وأتلانتس والبحر القطبي وغيرها حتى تصل إلى الدوامة الكونية. لكل خريطة مخلوقاتها وقباطنتها وموسيقاها وزعماؤها. اهزم الزعماء لتفتح الطريق.

🎣 القباطنة وقوى الطُعم
يرمي كل قبطان طُعمه بقوة خاصة به: ضربة حرجة، وطُعم خارق، وسلسلة، ولهب، وانفجار. وتزداد القوة مع ارتفاع مستوى القبطان.

🃏 15 بطاقة قوة
سُم، وبرق، وانقسام، وارتداد، ومغناطيس، ورمية مزدوجة، ووقت إضافي، وغيرها. ومع بطاقة القبطان الثاني الجديدة، ينضم قبطان ثانٍ إلى اللوحة لمدة 20 ثانية ويكرر رمياتك في الاتجاه نفسه وبالقوة نفسها!

🎯 كل جولة مختلفة
• مخلوقات مدرّعة، وأخرى تنقسم أو تنزلق أو تشفي نفسها
• مصدّات، وأحجار ارتداد، وبوابات، وحلقات قوة، ومناشير، ونوابض، وثقب أسود
• كل جولة تستهلك صنارة واحدة وتمنحك 3 قلوب، والصنارات تمتلئ مع الوقت

⚔️ مبارزات مباشرة
• تنافس مع أصدقائك في الوقت نفسه وعلى اللوحة نفسها
• الجميع يبدأ متساويًا: الترقيات والمكافآت متوقفة في المبارزات
• منصة تتويج في النهاية وإعادة المباراة بلمسة واحدة
• أو أرسل رابط تحدٍّ ليحاول صديقك التفوق عليك على اللوحة نفسها

🏆 نافس واجمع
• ضد الوقت: اصطد أكبر عدد في 180 ثانية وتقدّم في الترتيب العالمي
• 3 فعاليات جديدة كل أسبوع مع أهدافها
• مهام يومية وأسبوعية وشهرية
• شارات، وتقويم تسجيل دخول، ومجموعة الحوض المائي، وأشكال للكرات

✨ لماذا Hookly؟
• تُلعب بإصبع واحد، مثالية للاستراحات القصيرة
• وضع المغامرة يعمل دون إنترنت
• موسيقى هادئة وأسلوب لطيف مرسوم باليد
• 6 لغات
• مناسبة لكل العائلة، بلا عنف

إذا كنت تحب ألعاب الكرات وتكسير الطوب والتصويب والألغاز، فإن Hookly لك. ارمِ، وارتدّ، واصطدها كلها!
```

## App Store uygulama içi ürünler (6 dil)

Apple sınırları: görünen ad en fazla 30, açıklama en fazla 45 karakter.

| Ürün | Dil | Görünen ad | Açıklama |
|---|---|---|---|
| `gems_small` | Türkçe | Bir avuç elmas | 100 elmas |
| | English (U.S.) | A Handful of Diamonds | 100 diamonds |
| | Spanish (Spain) | Un puñado de diamantes | 100 diamantes |
| | Portuguese (Portugal) | Um punhado de diamantes | 100 diamantes |
| | German | Eine Handvoll Diamanten | 100 Diamanten |
| | Arabic | حفنة ألماس | 100 ألماسة |
| `gems_medium` | Türkçe | Bir kova elmas | 550 elmas |
| | English (U.S.) | A Bucket of Diamonds | 550 diamonds |
| | Spanish (Spain) | Un cubo de diamantes | 550 diamantes |
| | Portuguese (Portugal) | Um balde de diamantes | 550 diamantes |
| | German | Ein Eimer Diamanten | 550 Diamanten |
| | Arabic | دلو ألماس | 550 ألماسة |
| `gems_large` | Türkçe | Bir sandık elmas | 1.200 elmas |
| | English (U.S.) | A Chest of Diamonds | 1,200 diamonds |
| | Spanish (Spain) | Un cofre de diamantes | 1.200 diamantes |
| | Portuguese (Portugal) | Um baú de diamantes | 1.200 diamantes |
| | German | Eine Truhe Diamanten | 1.200 Diamanten |
| | Arabic | صندوق ألماس | 1,200 ألماسة |
| `no_ads` | Türkçe | Reklamları kaldır | Oyunlar arası reklamlar kalkar |
| | English (U.S.) | Remove Ads | No more ads between runs |
| | Spanish (Spain) | Quitar anuncios | Sin anuncios entre partidas |
| | Portuguese (Portugal) | Remover anúncios | Sem anúncios entre partidas |
| | German | Werbung entfernen | Keine Werbung mehr zwischen Spielen |
| | Arabic | إزالة الإعلانات | لا إعلانات بين الألعاب |
| `starter_pack` | Türkçe | Başlangıç paketi | 150 elmas, 5.000 altın ve Kristof Kolomb |
| | English (U.S.) | Starter Pack | 150 diamonds, 5,000 gold, Captain Columbus |
| | Spanish (Spain) | Pack de inicio | 150 diamantes, 5.000 de oro y Colón |
| | Portuguese (Portugal) | Pacote inicial | 150 diamantes, 5.000 de ouro e Colombo |
| | German | Startpaket | 150 Diamanten, 5.000 Gold + Kolumbus |
| | Arabic | حزمة البداية | 150 ألماسة + 5,000 ذهب + كولومبوس |

## App Store sürüm sayfası (6 dil)

Uygulama adı ve alt başlık **App Information** sayfasına; tanıtım metni, açıklama, anahtar kelimeler ve adresler **sürüm (1.0.9)** sayfasına girilir. Dil, sağ üstteki dil menüsünden seçilir. **Açıklama** her dilde yukarıdaki Play bölümündeki **Tam açıklama** metninin aynısıdır.

Sınırlar: ad ve alt başlık 30, tanıtım metni 170, anahtar kelimeler 100 karakter (virgülle, boşluksuz; ad ve alt başlıktaki kelimeler tekrar yazılmaz, Apple onları zaten arar).

Her dilde ortak:

- **Support URL:** `https://fisherman.dolcefarniente.com.tr/support/`
- **Marketing URL:** `https://fisherman.dolcefarniente.com.tr/`
- **Privacy Policy URL** (App Privacy): `https://fisherman.dolcefarniente.com.tr/privacy/`
- **Copyright:** `2026 Ahmet Tunahan Korkmaz`

### Turkish

Açıklama: yukarıdaki **Türkçe (tr-TR)** bölümünün tam açıklaması.

**Ad:**
```
Hookly: At ve Kır
```
**Alt başlık (Subtitle):**
```
Top sektir, yakala, bulmaca
```
**Tanıtım metni (Promotional Text):**
```
Yeni: arkadaşlarınla canlı düello ve 2. Kaptan kartı! 25 haritalık macera yolunda nişan al, topu sektir, yaratıkların hepsini yakala.
```
**Anahtar kelimeler (Keywords):**
```
top,sektirme,zeka,internetsiz,tuğla,kırma,nişan,balık,yakalama,düello,arcade,strateji,rahatlatıcı
```

### English (U.S.)

Açıklama: yukarıdaki **English (en-US)** bölümünün tam açıklaması.

**Ad:**
```
Hookly: Cast & Break
```
**Alt başlık (Subtitle):**
```
Aim, bounce & catch puzzle
```
**Tanıtım metni (Promotional Text):**
```
New: live duels with friends and the 2nd Captain card! Aim, bounce your shots and catch every creature on a 25-map adventure road.
```
**Anahtar kelimeler (Keywords):**
```
ball,bouncer,brick,breaker,shooter,offline,fishing,monster,catch,duel,arcade,casual,relaxing,game
```

### Spanish (Spain)

Açıklama: yukarıdaki **Español (es-ES)** bölümünün tam açıklaması.

**Ad:**
```
Hookly: Lanza y Rompe
```
**Alt başlık (Subtitle):**
```
Apunta, rebota y atrapa
```
**Tanıtım metni (Promotional Text):**
```
Novedad: duelos en vivo con amigos y la carta 2.º Capitán. Apunta, rebota y atrapa a todas las criaturas en 25 mapas de aventura.
```
**Anahtar kelimeler (Keywords):**
```
bola,rebote,ladrillos,romper,puzzle,rompecabezas,sin,internet,pesca,monstruos,duelo,arcade,juego
```

### Portuguese (Portugal) / (Brazil)

Açıklama: yukarıdaki **Português (pt-BR)** bölümünün tam açıklaması.

**Ad:**
```
Hookly: Lança e Quebra
```
**Alt başlık (Subtitle):**
```
Mira, ricocheteia e apanha
```
**Tanıtım metni (Promotional Text):**
```
Novidade: duelos ao vivo com amigos e a carta 2.º Capitão! Mira, ricocheteia e apanha todas as criaturas em 25 mapas de aventura.
```
**Anahtar kelimeler (Keywords):**
```
bola,quicar,tijolos,quebrar,puzzle,quebra-cabeça,offline,pesca,monstros,duelo,arcade,jogo,casual
```

### German

Açıklama: yukarıdaki **Deutsch (de-DE)** bölümünün tam açıklaması.

**Ad:**
```
Hookly: Werfen & Brechen
```
**Alt başlık (Subtitle):**
```
Zielen, abprallen, fangen
```
**Tanıtım metni (Promotional Text):**
```
Neu: Live-Duelle mit Freunden und die Karte 2. Kapitän! Ziele, lass abprallen und fang alle Kreaturen auf 25 Abenteuerkarten.
```
**Anahtar kelimeler (Keywords):**
```
ball,abprallen,steine,brechen,puzzle,rätsel,offline,angeln,monster,fangen,duell,arcade,spiel
```

### Arabic

Açıklama: yukarıdaki **العربية (ar)** bölümünün tam açıklaması.

**Ad:**
```
Hookly: ارمِ واكسر
```
**Alt başlık (Subtitle):**
```
صوّب وارتد واصطد
```
**Tanıtım metni (Promotional Text):**
```
جديد: مبارزات مباشرة مع الأصدقاء وبطاقة القبطان الثاني! صوّب وارتد واصطد كل المخلوقات في 25 خريطة مغامرة.
```
**Anahtar kelimeler (Keywords):**
```
كرة,ارتداد,طوب,كسر,ألغاز,ذكاء,بدون,إنترنت,صيد,وحوش,مبارزة,أركيد,لعبة
```
