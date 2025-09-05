Param(
  [string]$Label = "run"
)

$env:TARGET_URL = $env:TARGET_URL -ne $null ? $env:TARGET_URL : "http://localhost:3000/api/ping"
$env:RATE       = $env:RATE       -ne $null ? $env:RATE       : "300"
$env:DURATION   = $env:DURATION   -ne $null ? $env:DURATION   : "60s"
$env:VUS        = $env:VUS        -ne $null ? $env:VUS        : "50"
$env:MAX_VUS    = $env:MAX_VUS    -ne $null ? $env:MAX_VUS    : "200"
$env:METHOD     = $env:METHOD     -ne $null ? $env:METHOD     : "GET"
$env:PAYLOAD    = $env:PAYLOAD    -ne $null ? $env:PAYLOAD    : ""
$env:HEADERS    = $env:HEADERS    -ne $null ? $env:HEADERS    : "{}"

New-Item -ItemType Directory -Force -Path reports | Out-Null

docker run --rm `
  -e TARGET_URL="$env:TARGET_URL" `
  -e RATE="$env:RATE" `
  -e DURATION="$env:DURATION" `
  -e VUS="$env:VUS" `
  -e MAX_VUS="$env:MAX_VUS" `
  -e METHOD="$env:METHOD" `
  -e PAYLOAD="$env:PAYLOAD" `
  -e HEADERS="$env:HEADERS" `
  -v "${PWD}:/work" -w /work `
  grafana/k6:latest run `
  --summary-export "reports/$Label.json" `
  tools/load/k6/load_test.js

Write-Host "✅ Guardado: reports/$Label.json"