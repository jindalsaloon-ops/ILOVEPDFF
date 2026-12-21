# Starts a temporary public HTTPS tunnel from Cloudflare to the local API
# (127.0.0.1:3000) and prints the URL to use as API_ORIGIN for Cloudflare Pages.
# The quick-tunnel URL changes whenever this script restarts, so update the
# Pages project's API_ORIGIN variable and redeploy after a restart.
#
# Usage:  powershell -ExecutionPolicy Bypass -File .\scripts\cloudflare-tunnel.ps1

$ErrorActionPreference = 'Stop'
$Port = if ($env:APP_PORT) { $env:APP_PORT } else { 3000 }
$cloudflared = 'C:\Program Files (x86)\cloudflared\cloudflared.exe'
if (-not (Test-Path $cloudflared)) {
    $cmd = Get-Command cloudflared -ErrorAction SilentlyContinue
    if ($cmd) { $cloudflared = $cmd.Source }
}
if (-not (Test-Path $cloudflared)) {
    Write-Host 'cloudflared was not found. Install it with: winget install --id Cloudflare.cloudflared' -ForegroundColor Yellow
    exit 1
}

$health = "http://127.0.0.1:$Port/api/health"
try {
    $r = Invoke-WebRequest -Uri $health -UseBasicParsing -TimeoutSec 5
    if ($r.StatusCode -ne 200) { throw "status $($r.StatusCode)" }
} catch {
    Write-Host "ILOVEPDFF is not answering on $health. Start it with: docker compose up -d" -ForegroundColor Yellow
    exit 1
}

$log = Join-Path $env:TEMP 'ilovepdff-cloudflared.err.log'
Remove-Item $log -ErrorAction SilentlyContinue
$proc = Start-Process -FilePath $cloudflared -ArgumentList 'tunnel', '--protocol', 'http2', '--edge-ip-version', '4', '--url', "http://127.0.0.1:$Port", '--no-autoupdate' -RedirectStandardError $log -PassThru -WindowStyle Hidden

$url = $null
for ($i = 0; $i -lt 60 -and -not $url; $i++) {
    Start-Sleep -Milliseconds 500
    if (Test-Path $log) {
        $m = Select-String -Path $log -Pattern 'https://[a-z0-9-]+\.trycloudflare\.com' -AllMatches | Select-Object -First 1
        if ($m) { $url = $m.Matches[0].Value }
    }
}

if (-not $url) {
    Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
    Write-Host 'Could not start a Cloudflare quick tunnel.' -ForegroundColor Red
    if (Test-Path $log) { Get-Content $log | Select-Object -Last 10 }
    exit 1
}

# Wait until the public URL actually reaches the API.
$ok = $false
for ($i = 0; $i -lt 25 -and -not $ok; $i++) {
    $code = & curl.exe -s -o NUL -w '%{http_code}' --max-time 8 "$url/api/health" 2>$null
    if ($code -eq '200') { $ok = $true } else { Start-Sleep -Seconds 2 }
}

Write-Host ''
Write-Host "Cloudflare quick tunnel is running (PID $($proc.Id)):" -ForegroundColor Green
Write-Host "  $url" -ForegroundColor Cyan
Write-Host ''
Write-Host "Set API_ORIGIN=$url in Cloudflare Pages -> Settings -> Variables and Secrets," -ForegroundColor Yellow
Write-Host 'then redeploy (or retry the deployment). The URL changes every time this tunnel restarts.' -ForegroundColor Yellow
if (-not $ok) { Write-Host 'The tunnel has not become reachable yet; try the URL again in a few seconds.' -ForegroundColor Yellow }
