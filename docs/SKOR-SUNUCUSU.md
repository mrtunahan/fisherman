# Çevrimiçi sıralama ve bulut yedeği

Hooook, Android uygulamasında çevrimiçi sıralama ve "ilerlemeni yedekle" özelliği için kendi sunucunda çalışan küçük bir servis kullanır: `server/hooook-server.js`. Ek paket gerekmez, yalnızca Node.js 18 veya üstü yeterlidir. Veriler tek bir JSON dosyasında tutulur.

Bu özellik, oyundaki `API_URL` boş olduğu sürece kapalıdır. Kapalıyken oyun eskisi gibi yalnızca cihazdaki rekorları gösterir.

## Neden bir alan adı gerekiyor?

Android uygulamaları yalnızca **HTTPS** adreslerine bağlanır. HTTPS sertifikası almak için bir alan adı gerekir; çıplak IP adresiyle (84.46.241.81) olmaz. İki seçenek:

- Kendi alan adın varsa bir alt alan aç, örneğin `oyun.alanadin.com`, ve DNS'te sunucunun IP'sine yönlendir (A kaydı).
- Alan adın yoksa ücretsiz bir alt alan adı kullan, örneğin duckdns.org.

Aşağıda `oyun.alanadin.com` yerine kendi adresini yaz.

## 1. Servisi kur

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
Description=Hooook skor sunucusu
After=network.target

[Service]
Environment=PORT=8787
Environment=DATA=/var/lib/hooook/data.json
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

`{"ok":true,...}` görmelisin.

## 2. HTTPS ile dışarı aç (nginx + Let's Encrypt)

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

## 3. Oyunda aç

Oyunun kaynağında `const API_URL = '';` satırını bul ve adresini yaz:

```
const API_URL = 'https://oyun.alanadin.com';
```

Sonra yeni sürüm derle. Oyunda:

- **Sıralama** ekranı dünya sıralamasını gösterir (Genel / harita bazında, Tüm zamanlar / Bugün).
- **Ayarlar**'da "Oyuncu adın", "İlerlemeni yedekle" ve "Kodla geri yükle" çıkar. Yedek kodu ile ilerleme başka telefona taşınır.

## 4. Gizlilik ve Play Console

Bu özellik açıldığında oyun şu verileri senin sunucuna gönderir: rastgele bir oyuncu kimliği, oyuncunun yazdığı takma ad, rekorlar ve (yedek alındığında) oyun ilerlemesi. Yayına almadan önce:

- Gizlilik politikasına (`privacy/index.html`) bu bölümü ekle.
- Play Console → **Veri güvenliği** formunda "Uygulama etkinliği / oyun ilerlemesi" ve "Kullanıcı kimlikleri (takma ad)" verilerinin toplandığını, şifreli aktarıldığını ve silme isteği yapılabileceğini işaretle.

Veriler `/var/lib/hooook/data.json` dosyasındadır; bir oyuncunun verisini silmek için o dosyadan kaydını çıkarıp servisi yeniden başlatman yeterli.
