#!/usr/bin/env bash
# Hookly web sitesini (tanıtım, destek, gizlilik, app-ads.txt, tarayıcı sürümü) bu sunucuda yayınlar.
# Kullanım (sunucuda, repo klasöründe):  sudo ./scripts/site-kur.sh fisherman.dolcefarniente.com.tr
# Güncellemek için: git pull && sudo ./scripts/site-kur.sh fisherman.dolcefarniente.com.tr
# Önce alan adının DNS'inde bu sunucunun IP'sine giden bir A kaydı olmalı.
set -euo pipefail
DOMAIN="${1:?alan adı ver: sudo ./scripts/site-kur.sh fisherman.dolcefarniente.com.tr}"
ROOT=/var/www/hookly
REPO="$(cd "$(dirname "$0")/.." && pwd)"

command -v nginx >/dev/null || apt-get install -y nginx
command -v rsync >/dev/null || apt-get install -y rsync
command -v certbot >/dev/null || apt-get install -y certbot python3-certbot-nginx

mkdir -p "$ROOT"
rsync -a --delete \
  "$REPO/site/" "$ROOT/" \
  --exclude privacy --exclude support --exclude play
for d in privacy support play; do rsync -a --delete "$REPO/$d/" "$ROOT/$d/"; done
chmod -R a+rX "$ROOT"

CONF=/etc/nginx/sites-available/hookly-site
if [ ! -f "$CONF" ] || ! grep -q "server_name $DOMAIN;" "$CONF"; then
  cat > "$CONF" <<NGINX
server {
    listen 80;
    server_name $DOMAIN;
    root $ROOT;
    index index.html;
    location = /app-ads.txt { default_type text/plain; add_header Cache-Control "no-cache"; }
    location /api/ {
        proxy_pass http://127.0.0.1:8787;
        proxy_set_header X-Forwarded-For \$remote_addr;
    }
    location / { try_files \$uri \$uri/ =404; }
}
NGINX
  ln -sf "$CONF" /etc/nginx/sites-enabled/hookly-site
  nginx -t && systemctl reload nginx
  certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos --register-unsafely-without-email --redirect || \
    echo "!! Sertifika alınamadı: DNS kaydı henüz yayılmamış olabilir. Birkaç dakika sonra tekrar çalıştır."
else
  nginx -t && systemctl reload nginx
fi

echo "Hazır. Kontrol:"
echo "  https://$DOMAIN/app-ads.txt"
echo "  https://$DOMAIN/privacy/   https://$DOMAIN/support/   https://$DOMAIN/api/health"
