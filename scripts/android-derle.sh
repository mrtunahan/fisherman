#!/usr/bin/env bash
# Sunucuda imzalı Android paketi (.aab) üretir.
# Kullanım: ./scripts/android-derle.sh 2 1.1
#   2   = versionCode (her Play Console yüklemesinde bir öncekinden büyük olmalı)
#   1.1 = oyuncuların gördüğü sürüm adı (isteğe bağlı)
set -euo pipefail
cd "$(dirname "$0")/.."
VC="${1:?versionCode ver: ./scripts/android-derle.sh 2}"
VN="${2:-1.$((VC - 1))}"
if [ ! -f android/keystore.properties ]; then echo "android/keystore.properties yok. docs/ANDROID.md 'Sunucuda derleme' bölümüne bak."; exit 1; fi
git pull --ff-only
npm ci --omit=dev
node tools/build.js
npx cap sync android
cd android
./gradlew --no-daemon bundleRelease -Pvc="$VC" -Pvn="$VN"
echo
echo "Hazır (versionCode $VC, sürüm $VN):"
echo "  $(pwd)/app/build/outputs/bundle/release/app-release.aab"
