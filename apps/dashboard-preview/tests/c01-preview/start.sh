#!/usr/bin/env bash
set -euo pipefail
umask 077

root=$(git -C "$(dirname "$0")" rev-parse --show-toplevel)
app="$root/apps/dashboard-preview"
state="$(dirname "$root")/.c01-forecasts-evidence"
mkdir -p "$state/npm-home"
cd "$app"
revision=$(git rev-parse HEAD)
git diff --quiet HEAD -- tests/c01-preview lib/time-series-viewer/forecast-portfolio-to-time-series-viewer.ts

actual_revision() {
  curl -fsSI --max-time 1 http://127.0.0.1:3671/ 2>/dev/null |
    awk 'tolower($1) == "x-preview-revision:" { gsub(/\r/, "", $2); print $2 }'
}
current=$(actual_revision || true)
if [[ "${1:-}" == --stop ]]; then
  if [[ -z "$current" ]]; then exit 0; fi
  pid=$(cat "$state/preview.pid")
  [[ "$pid" =~ ^[1-9][0-9]*$ ]]
  ps -p "$pid" -o command= | grep -Fq 'tests/c01-preview/server.ts'
  kill "$pid"
  exit 0
fi
if [[ "$current" == "$revision" ]]; then
  printf 'Forecasts Preview już działa, %s\n' "$revision"
  exit 0
fi
if [[ -n "$current" ]]; then
  printf 'Na 3671 działa inna rewizja. Najpierw zatrzymaj własny proces Preview.\n' >&2
  exit 1
fi

launcher=(npm exec --offline --yes --package=tsx@4.22.3 -- tsx --tsconfig tsconfig.json tests/c01-preview/server.ts)
if ! env -i PATH="$PATH" HOME="$state/npm-home" "${launcher[@]}" --check > "$state/preview-check.log" 2>&1; then
  launcher=(npm exec --yes --package=tsx@4.22.3 -- tsx --tsconfig tsconfig.json tests/c01-preview/server.ts)
  env -i PATH="$PATH" HOME="$state/npm-home" "${launcher[@]}" --check > "$state/preview-check.log" 2>&1
fi
nohup env -i PATH="$PATH" HOME="$state/npm-home" PREVIEW_REVISION="$revision" PREVIEW_PID_FILE="$state/preview.pid" "${launcher[@]}" > "$state/preview.log" 2>&1 </dev/null &
for ((i=0; i<25; i++)); do
  if [[ "$(actual_revision || true)" == "$revision" ]]; then
    printf 'Forecasts Preview działa na 3671, %s\n' "$revision"
    exit 0
  fi
  sleep 1
done
cat "$state/preview.log" >&2
exit 1
