#!/usr/bin/env bash
set -eo pipefail
cd "$(dirname "$0")/.."
root=$PWD
case "$1" in
  register-customer|login-customer) export CUSTOMER_DEMO="$1" ;;
  *) exit 2 ;;
esac
base="$root/docs/testing/$CUSTOMER_DEMO"
mkdir -p "$base/bukti"
export DEMO_RUN_DIR
DEMO_RUN_DIR=$(mktemp -d "$base/bukti/run-$(TZ=Asia/Jakarta date +%Y%m%d-%H%M%S)-XXXXXX")
export DEMO_STARTED=$(date +%s%3N)
echo "Laporan setelah selesai: $DEMO_RUN_DIR/index.html"
phase=ENV
work=
record() {
  printf '%s\t%s\t%s\t%s\n' "$(date +%s%3N)" "$1" "$2" "$3" >> "$DEMO_RUN_DIR/events.tsv"
}
finish() {
  local rc=$?
  trap - EXIT
  cd "$root"
  if [[ -n "$phase" ]]; then record "$phase" FAILED "Proses berhenti (exit $rc)"; fi
  if [[ -n "$work" ]]; then
    if rm -rf -- "$work"; then
      record WORK PASSED "Salinan sementara dihapus"
    else
      record WORK FAILED "Gagal menghapus salinan sementara"
      rc=1
    fi
  fi
  if command -v node >/dev/null; then
    node scripts/customer-report.mjs "$rc" || rc=1
  else
    echo "FAILED · Node Linux tidak tersedia. Periksa events.tsv." > "$DEMO_RUN_DIR/report.md"
    echo "Laporan: $DEMO_RUN_DIR/report.md"
    rc=1
  fi
  exit "$rc"
}
trap finish EXIT

if [[ -z ${DISPLAY:-} ]]; then
  echo "DISPLAY kosong. Jalankan dari WSLg atau desktop Linux dengan X11/XWayland." >&2
  exit 1
fi
linux_node() {
  node -e 'const [major, minor] = process.versions.node.split(".").map(Number)
    process.exit(process.platform === "linux" && (major > 22 || major === 22 && minor >= 12) ? 0 : 1)' 2>/dev/null
}
if ! linux_node && [[ -s "${NVM_DIR:-$HOME/.nvm}/nvm.sh" ]]; then
  source "${NVM_DIR:-$HOME/.nvm}/nvm.sh" --no-use
  nvm use 24
fi
linux_node || { echo "Gunakan Node.js Linux 22.12+ atau nvm install 24." >&2; exit 1; }
echo "Menyiapkan demo dengan Node $(node -v) di Linux..."
npm_path=$(command -v npm)
[[ "$npm_path" != /mnt/* && "$npm_path" != *.exe ]] || { echo "Gunakan npm Linux." >&2; exit 1; }
npm_version=$(npm -v)
docker_version=$(docker version --format '{{.Server.Version}}')
record ENV PASSED "DISPLAY tersedia, Node $(node -v), npm $npm_version, Docker $docker_version"
phase=DEPS

# Keep native modules off Windows mounts and run a fresh snapshot of local sources.
cache="${XDG_CACHE_HOME:-$HOME/.cache}/rapihin-register"
mkdir -p "$cache"
if ! cmp -s package-lock.json "$cache/package-lock.json" ||
   ! cmp -s package.json "$cache/package.json" || [[ ! -f "$cache/.installed" ]]; then
  cp package.json package-lock.json "$cache/"
  (cd "$cache" && rm -f .installed && npm ci --no-audit --no-fund && touch .installed)
fi
if [[ -z ${CHROMIUM_PATH:-} ]]; then
  node "$cache/node_modules/playwright-core/cli.js" install chromium --no-shell
fi
libs="$cache/libs/usr/lib/$(uname -m)-linux-gnu"
if [[ -d "$libs" ]]; then
  export LD_LIBRARY_PATH="$libs${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
fi

work=$(mktemp -d "$cache/run.XXXXXXXX")
mkdir -p "$work/docs" "$work/tests/integration"
ln -s "$PWD/docs/testing" "$work/docs/testing"
ln -s "$cache/node_modules" "$work/node_modules"
tar --exclude='.wrangler' --exclude='.dev.vars*' --exclude='.env*' --exclude='test-results' \
  -cf - db/local db/migrations packages public scripts server services/notification src tests/integration \
  package.json index.html vite.config.js tsconfig.json | tar -xf - -C "$work"
cd "$work"
record DEPS PASSED "Dependensi Linux dan salinan sumber siap"
phase=SCRIPT
node tests/integration/"${CUSTOMER_DEMO}-headed.mjs"
record SCRIPT PASSED "Proses Node selesai (exit 0)"
phase=
