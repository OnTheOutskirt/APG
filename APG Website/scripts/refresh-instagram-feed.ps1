# OPTIONAL / UNUSED by the live homepage path (static JSON feed is shipped instead).
# Can still refresh via Instagram Graph API if configured later.
# Requires Node 18+ and scripts/instagram-config.json.
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root

$configPath = Join-Path $PSScriptRoot "instagram-config.json"
if (-not (Test-Path $configPath)) {
  Write-Error @"
Missing scripts/instagram-config.json

Copy scripts/instagram-config.example.json to scripts/instagram-config.json
and fill in igUserId + accessToken. Full Meta setup steps are in README.md.
"@
}

node (Join-Path $PSScriptRoot "refresh-instagram-feed.mjs")
if ($LASTEXITCODE -ne 0) {
  exit $LASTEXITCODE
}
