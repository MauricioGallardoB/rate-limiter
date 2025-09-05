#!/usr/bin/env bash
set -euo pipefail

LABEL=${1:-run}
mkdir -p reports

# Defaults overrideable by environment variables
: "${TARGET_URL:=http://localhost:3000/api/ping}"
: "${RATE:=300}"
: "${DURATION:=60s}"
: "${VUS:=50}"
: "${MAX_VUS:=200}"
: "${METHOD:=GET}"
: "${PAYLOAD:=}"
: "${HEADERS:={}}"

docker run --rm \
  -e TARGET_URL="$TARGET_URL" \
  -e RATE="$RATE" \
  -e DURATION="$DURATION" \
  -e VUS="$VUS" \
  -e MAX_VUS="$MAX_VUS" \
  -e METHOD="$METHOD" \
  -e PAYLOAD="$PAYLOAD" \
  -e HEADERS="$HEADERS" \
  -v "$PWD:/work" -w /work \
  grafana/k6:latest run \
  --summary-export "reports/$LABEL.json" \
  tools/load/k6/load_test.js

echo "✅ Guardado: reports/$LABEL.json"