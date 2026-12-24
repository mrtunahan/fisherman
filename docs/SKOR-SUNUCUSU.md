# Çevrimiçi sıralama, bulut yedeği ve canlı düello

Hookly; çevrimiçi sıralama, "ilerlemeni yedekle" ve **canlı düello** için kendi sunucunda çalışan küçük bir servis kullanır: `server/hooook-server.js` (Node.js 18 veya üstü). Skorlar ve yedekler tek bir JSON dosyasında, düello odaları **PostgreSQL**'de tutulur.

Bu özellikler oyundaki `API_URL` boş olduğu sürece kapalıdır. Kapalıyken oyun yalnızca cihazdaki rekorları gösterir ve Düello sekmesi "Düello için internet gerekli" uyarısı verir.

## Canlı düello nasıl çalışır?

- Kurucu Düello sekmesinde türü (Klasik / Hedef tur / Süreli), tur sayısını ya da süreyi, **oyuncu sayısını (2–5)** ve haritayı seçip **Oda kur**'a basar. 6 karakterlik bir oda kodu ve davet linki (`.../play/?r=KOD`) çıkar.
- Diğerleri linke dokunur ya da kodu girer. Oda dolunca ya da oyun başlayınca yeni oyuncu alınmaz. Kurucu, en az bir rakip odaya girmeden **Başlat**'a basamaz (sunucu da reddeder).
- Başlatınca sunucu ortak bir başlangıç anı belirler; iki oyuncu 3-2-1 sayar ve aynı tahtada aynı anda başlar.
- Oyun sırasında iki taraf da saniyede bir kendi skorunu yazar ve rakibinkini okur; ekranın üstünde canlı "Sen – Rakip" çubuğu (3+ kişide herkesin skoru ve senin sıran) görünür.
- Hedef turda biri son turu bitirince, süreli oyunda süre dolunca iki oyunda birden biter. Klasikte elenen oyuncu bekler, rakibi onu geçince ya da o da elenince biter. Oyundan çıkan ya da 25 saniye ses vermeyen oyuncu hükmen kaybeder.
- Sonunda kazanana kupa ve konfeti, 2. ve 3.'ye madalya, kaybedene yağmur bulutu, berabere kalınca el sıkışma şovu ve 3+ kişide tam sıralama çıkar.

**Sunucuyu güncellemek:** düello kodu değiştiğinde sunucuda `cd ~/fisherman && git pull && systemctl restart hooook` yeterlidir.

Odalar 24 saat sonra veritabanından kendiliğinden silinir.

## Haftalık sıralama, arkadaşlar ve takımlar

Kurallar `server/social.js` dosyasında; sunucu ve oyunun önizleme modu (sunucusuz, örnek verilerle) aynı dosyayı kullanır. Veriler aynı `data.json` dosyasında tutulur.

- **Hafta** pazartesi 00:00 Türkiye saatinde başlar. Sunucu her dakika haftanın dönüp dönmediğine bakar; dönünce ödülleri dağıtır, takım XP'lerini sıfırlar.
- **Haftalık bireysel sıralama:** haftanın en iyi tek tur skoru (Serbest mod). Ödül: 1. 100, 2. 75, 3. 50, 4–10. 20 elmas.
- **Haftalık takım sıralaması:** üyelerin o hafta takımdayken kazandığı XP toplamı. İlk 3 takımın her üyesine 50 / 35 / 20 elmas. Ödül için hafta bitiminde en az 3 gündür takımda olmak ve o hafta en az 50 XP katkı yapmak gerekir.
- **Takım:** kurmak 100 elmas, en fazla 30 üye, ad benzersiz ve küfür filtresinden geçer, logo hazır setten (30 amblem × 8 renk), açık ya da onaylı. Lider ve isteğe bağlı yardımcı; kapalı takımda istekleri ikisi onaylar. Lider ayrılınca yardımcı, yoksa en eski üye lider olur; son üye çıkınca takım kapanır. Takımdan ayrılan 24 saat yeni takıma giremez. Takım adı 3 kişi tarafından şikâyet edilirse gizlenir.
- **Arkadaşlar:** her oyuncunun 8 haneli açık bir arkadaş kodu vardır (gizli oyuncu kimliği hiçbir listede görünmez). Koda istek gönderilir, en fazla 100 arkadaş. Engellenen kişi istek ve davet gönderemez.
- **Hile koruması:** haftalık tur skoru en fazla 3000; haftalık XP, son gönderimden bu yana geçen süreye göre sınırlıdır.
- Ödüller oyuncu oyuna girince "Haftalık ödülün hazır" kutusunda çıkar; "Al" denince elmas eklenir (bir kez).

Uç noktalar: `GET /api/me`, `GET /api/week`, `GET /api/teams`, `GET /api/team`, `POST /api/friend`, `POST /api/team`, `POST /api/claim`.

## Neden bir alan adı gerekiyor?

Android uygulamaları yalnızca **HTTPS** adreslerine bağlanır. HTTPS sertifikası almak için bir alan adı gerekir; çıplak IP adresiyle (84.46.241.81) olmaz. Şu an ücretsiz `84-46-241-81.sslip.io` adresi kullanılıyor (kayıt gerekmez, IP'ye kendiliğinden gider). Diğer seçenekler:

- Kendi alan adın varsa bir alt alan aç, örneğin `oyun.alanadin.com`, ve DNS'te sunucunun IP'sine yönlendir (A kaydı).
- Alan adın yoksa ücretsiz bir alt alan adı kullan, örneğin duckdns.org.

Aşağıda `oyun.alanadin.com` yerine kendi adresini yaz.

## 1. PostgreSQL veritabanını hazırla

Sunucunda PostgreSQL zaten kurulu (çevrimdışı asistanın kullandığı). Düello için ona ayrı bir kullanıcı ve veritabanı açıyoruz; asistanın verisine dokunulmaz.

Güçlü bir şifre üret ve not al:

```bash
openssl rand -hex 16
```

Kullanıcıyı ve veritabanını oluştur (`SIFRE` yerine az önceki çıktıyı yaz):

```bash
sudo -u postgres psql -c "CREATE ROLE hooook LOGIN PASSWORD 'SIFRE';"
```

```bash
sudo -u postgres psql -c "CREATE DATABASE hooook OWNER hooook;"
```

Tabloyu kur (servis açılışta bunu kendisi de yapar; elle kurmak bağlantıyı da test eder):

```bash
cd ~/fisherman && git pull
```

```bash
PGPASSWORD='SIFRE' psql -h 127.0.0.1 -U hooook -d hooook -f server/schema.sql
```

`CREATE TABLE` ve `CREATE INDEX` görmelisin. Bağlantı reddedilirse `pg_hba.conf` içinde `127.0.0.1/32` için `scram-sha-256` (ya da `md5`) satırı olduğundan emin ol, sonra `sudo systemctl reload postgresql`.

Servisin PostgreSQL sürücüsünü kur:

```bash
cd ~/fisherman/server && npm install --omit=dev
```

## 2. Servisi kur

Sunucuda:

```bash
cd ~/fisherman && git pull
sudo mkdir -p /var/lib/hooook
```

`/etc/systemd/system/hooook.service` dosyasını oluştur:

```bash
sudo nano /etc/systemd/system/hooook.service
```

İçine şunu yapıştır (`/root/fisherman` yolunu kendi klasörünle değiştir):

```
[Unit]
Description=Hookly skor ve düello sunucusu
After=network.target postgresql.service

[Service]
Environment=PORT=8787
Environment=DATA=/var/lib/hooook/data.json
Environment=DATABASE_URL=postgres://hooook:SIFRE@127.0.0.1:5432/hooook
Environment=ADMIN_KEY=EN-AZ-12-KARAKTERLIK-GIZLI-ANAHTAR
ExecStart=/usr/bin/node /root/fisherman/server/hooook-server.js
Restart=always

[Install]
WantedBy=multi-user.target
```

Başlat ve kontrol et:

```bash
sudo systemctl daemon-reload && sudo systemctl enable --now hooook
```

```bash
curl http://127.0.0.1:8787/api/health
```

`{"ok":true,...,"duels":"postgres"}` görmelisin. `"duels":"memory"` yazıyorsa `DATABASE_URL` okunmamıştır; `"postgres:down"` yazıyorsa şifreyi ya da veritabanı adını kontrol et. Kayıtlar için:

```bash
sudo journalctl -u hooook -n 30 --no-pager
```

Servis dosyasını değiştirdikten sonra:

```bash
sudo systemctl daemon-reload && sudo systemctl restart hooook
```

## 2b. Yönetim: hile işaretleri, sürüm, istatistik, hatalar

`ADMIN_KEY` en az 12 karakterlik, yalnızca senin bildiğin bir anahtardır (ör. `openssl rand -hex 16` çıktısı). Servis dosyasına `Environment=ADMIN_KEY=...` satırı eklendikten sonra:

```bash
sudo systemctl daemon-reload && sudo systemctl restart hooook
```

Komutlar sunucunun kendisinde, proje klasöründe çalışır; anahtarı servisten kendisi okur:

```bash
cd ~/fisherman/server && sudo node admin.js flags
```

| Komut | Ne yapar |
|---|---|
| `node admin.js flags` | Skoru sunucu kontrollerine takılan oyuncular (kod, ad, rekor, uyarı sayısı, neden) |
| `node admin.js clear KOD` | Oyuncunun uyarılarını siler, tekrar görünür |
| `node admin.js trust KOD` | Oyuncuyu bir daha gizlemez |
| `node admin.js ban KOD` | Oyuncuyu sıralamalardan ve ödüllerden çıkarır |
| `node admin.js version ios min=1.1.0 latest=1.1.1` | iOS için en düşük ve en yeni sürüm (Android için `android`) |
| `node admin.js stats 14` | Son 14 günün anonim sayaçları |
| `node admin.js errors` | Oyundan gelen hata raporları, gruplanmış |

**Hile koruması nasıl çalışır?** Oyun telefonda çalıştığı için bir skor hiçbir zaman tam kanıtlanamaz; sunucu yalnızca oynanması imkânsız skorları ayıklar: bir tur en az ~0,4 saniye sürdüğü için rekor, son skordan bu yana geçen süreden hızlı büyüyemez; yeni sürümler elin süresini de gönderir; hiçbir skor 3000'i geçemez. Takılan skor alınmaz ve bir uyarı sayılır; 3 uyarıdan sonra oyuncu başkalarının listelerinde ve haftalık ödüllerde görünmez (kendisi görmeye devam eder).

**Sürüm kontrolü:** `latest`, yüklü sürümden yeniyse oyun bir kez "Yeni sürüm var" der; `min`, yüklü sürümden yeniyse oyun güncellemeden açılmaz. Yeni sürüm mağazada **yayınlandıktan sonra** ayarla. Yalnızca 1.1.1 ve sonrası bu kontrolü yapar.

**Rastgele rakip:** Düello sekmesindeki "Rastgele rakip bul" `/api/match` ile çalışır; kuyruk bellekte tutulur, sunucu yeniden başlayınca boşalır (sorun değil).

## 3. HTTPS ile dışarı aç (nginx + Let's Encrypt)

```bash
sudo apt install -y nginx certbot python3-certbot-nginx
```

`/etc/nginx/sites-available/hooook`:

```
server {
    server_name oyun.alanadin.com;
    location /api/ {
        proxy_pass http://127.0.0.1:8787;
        proxy_set_header X-Forwarded-For $remote_addr;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/hooook /etc/nginx/sites-enabled/ && sudo nginx -t && sudo systemctl reload nginx
```

```bash
sudo certbot --nginx -d oyun.alanadin.com
```

Kontrol: tarayıcıda `https://oyun.alanadin.com/api/health` açılmalı.

## 4. Oyunda aç

Oyunun kaynağında (`src/hooook.html`) `const API_SERVER = '...'` satırına sunucunun adresini yaz:

```
const API_SERVER = 'https://84-46-241-81.sslip.io';
```

Şu an bu adres yazılı. Alan adı alırsan yalnızca bu satırı değiştirmen yeter. `#debug` ile açılan sürüm (testler) canlı sunucuya bağlanmaz.

Sonra yeni sürüm derle. Oyunda:

- **Sıralama** ekranı dünya sıralamasını gösterir (Genel / harita bazında, Tüm zamanlar / Bugün).
- **Sıralama → Düello** sekmesinde canlı düello açılır: oda kur, kodla katıl.
- **Ayarlar**'da "Oyuncu adın", "İlerlemeni yedekle" ve "Kodla geri yükle" çıkar. Yedek kodu ile ilerleme başka telefona taşınır.

## 5. Gizlilik ve Play Console

Bu özellik açıldığında oyun şu verileri senin sunucuna gönderir: rastgele bir oyuncu kimliği, oyuncunun yazdığı takma ad, rekorlar, haftalık skor ve XP, arkadaş listesi, takım adı/açıklaması, düello sırasında anlık skor ve (yedek alındığında) oyun ilerlemesi. Yayına almadan önce:

- Gizlilik politikasına (`privacy/index.html`) bu bölümü ekle.
- Play Console → **Veri güvenliği** formunda "Uygulama etkinliği / oyun ilerlemesi" ve "Kullanıcı kimlikleri (takma ad)" verilerinin toplandığını, şifreli aktarıldığını ve silme isteği yapılabileceğini işaretle.
- 1.1.1 ile gelen **anonim sayaçlar ve hata raporları** için: Play Console → Veri güvenliği'nde "Uygulama etkinliği → Uygulama etkileşimleri" ve "Uygulama bilgileri ve performansı → Kilitlenme günlükleri / Tanılama" (amaç: Analiz; kullanıcıyla ilişkilendirilmez; isteğe bağlı, oyuncu Ayarlar'dan kapatabilir). App Store Connect → Uygulama Gizliliği'nde "Kullanım Verileri → Ürün Etkileşimi" ve "Tanılama → Kilitlenme Verileri / Diğer Tanılama Verileri" (Analiz, **kimliğinize bağlı değil**, izleme için değil).

Skorlar ve yedekler `/var/lib/hooook/data.json` dosyasındadır, düello odaları 24 saat sonra kendiliğinden silinir; bir oyuncunun verisini silmek için o dosyadan kaydını çıkarıp servisi yeniden başlatman yeterli.
