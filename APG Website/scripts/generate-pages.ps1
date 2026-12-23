# Regenerates blank architecture pages from scripts/pages.json
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root

$manifest = Get-Content (Join-Path $PSScriptRoot "pages.json") -Raw | ConvertFrom-Json
$count = 0

foreach ($page in $manifest) {
  $dir = Split-Path $page.file -Parent
  if ($dir -and $dir -ne ".") {
    New-Item -ItemType Directory -Force -Path $dir | Out-Null
  }

  $assetRoot = $page.root
  if ($assetRoot -eq "/") { $assetRoot = "./" }

  $title = [System.Net.WebUtility]::HtmlEncode($page.title)
  $desc = [System.Net.WebUtility]::HtmlEncode($page.description)
  $heading = [System.Net.WebUtility]::HtmlEncode($page.heading)

  $descTag = ""
  $ogDescTag = ""
  if (-not [string]::IsNullOrWhiteSpace($page.description)) {
    $descTag = "  <meta name=`"description`" content=`"$desc`">`r`n"
    $ogDescTag = "  <meta property=`"og:description`" content=`"$desc`">`r`n"
  }

  $html = @"
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>$title</title>
$descTag  <meta property="og:title" content="$title">
$ogDescTag  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Ascent Performance Group">
  <link rel="icon" href="${assetRoot}assets/img/favicon-32x32.webp" sizes="32x32" type="image/webp">
  <link rel="icon" href="${assetRoot}assets/img/favicon-192x192.webp" sizes="192x192" type="image/webp">
  <link rel="apple-touch-icon" href="${assetRoot}assets/img/favicon-180x180.webp">
  <meta name="msapplication-TileImage" content="${assetRoot}assets/img/favicon-270x270.webp">
  <link rel="stylesheet" href="${assetRoot}assets/css/site.css?v=20261223reveal3">
</head>
<body data-root="$assetRoot">
  <div id="site-header"></div>
  <main class="site-main" id="content">
    <h1 class="page-shell-title">$heading</h1>
    <p class="page-shell-note">Page architecture placeholder. Content coming soon.</p>
  </main>
  <div id="site-footer"></div>
  <script src="${assetRoot}assets/js/site.js?v=20261223footer1"></script>
</body>
</html>
"@

  $utf8NoBom = New-Object System.Text.UTF8Encoding $false
  [System.IO.File]::WriteAllText((Join-Path $root $page.file), $html, $utf8NoBom)
  $count++
}

Write-Host "Generated $count pages"
