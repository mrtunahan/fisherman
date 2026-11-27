#!/usr/bin/env bash
# Sunucudaki oyunu GitHub'daki son sürüme getirir.
set -euo pipefail
cd /var/www/hooook
git pull --ff-only
echo "Güncellendi: $(git log -1 --format='%h %s')"
