#!/usr/bin/env bash
# Dijalankan cron di server: tarik branch production, aktifkan jika ada rilis baru.
# Pemakaian: bash release.sh /home/<user>/moordencreative
set -euo pipefail

APP="$1"
PHP="${PHP_BIN:-php}"

exec 9>"$APP/deploy.lock"
flock -n 9 || exit 0

cd "$APP/repo"
git fetch -q --depth 1 origin production
SHA=$(git rev-parse FETCH_HEAD)
REL="$APP/releases/$SHA"

# Rilis yang sudah ada (berhasil atau gagal) tidak diulang; hapus foldernya untuk mencoba lagi.
[ -e "$REL" ] && exit 0

echo "$(date '+%F %T') mulai rilis $SHA"
test -f "$APP/shared/.env" || { echo "File $APP/shared/.env belum dibuat"; exit 1; }
mkdir -p "$REL" "$APP/shared/storage/app/public" "$APP/shared/storage/logs" \
  "$APP/shared/storage/framework/cache/data" "$APP/shared/storage/framework/sessions" \
  "$APP/shared/storage/framework/views"

git archive FETCH_HEAD | tar xf - -C "$REL"

cd "$REL"
ln -sfn "$APP/shared/.env" .env
ln -sfn "$APP/shared/storage" storage
"$PHP" artisan storage:link
"$PHP" artisan migrate --force
"$PHP" artisan optimize

ln -sfn "$REL" "$APP/current"
cp "$REL/deploy/release.sh" "$APP/release.sh"

# Simpan 5 rilis terakhir untuk rollback.
cd "$APP/releases" && ls -1t | tail -n +6 | xargs -r rm -rf
echo "$(date '+%F %T') rilis $SHA aktif"
