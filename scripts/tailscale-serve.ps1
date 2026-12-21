# Share ILOVEPDFF privately with your own Tailscale devices (tailnet only).
# Usage:  powershell -ExecutionPolicy Bypass -File .\scripts\tailscale-serve.ps1
param(
    [int]$Port = 3000
)

$ErrorActionPreference = 'Stop'

$tailscale = Join-Path $env:ProgramFiles 'Tailscale\tailscale.exe'
if (-not (Test-Path -LiteralPath $tailscale)) {
    $cmd = Get-Command tailscale -ErrorAction SilentlyContinue
    if ($cmd) { $tailscale = $cmd.Source }
    else {
        Write-Host 'Tailscale CLI was not found. Install Tailscale from https://tailscale.com/download/windows first.' -ForegroundColor Red
        exit 1
    }
}

try {
    $health = Invoke-RestMethod -Uri "http://127.0.0.1:$Port/api/health" -TimeoutSec 6
    if ($health.status -ne 'ok') {
        Write-Host "ILOVEPDFF is running on port $Port, but the PDF engine is not ready yet. Wait a few seconds and try again." -ForegroundColor Yellow
        exit 1
    }
} catch {
    Write-Host "ILOVEPDFF is not answering on http://127.0.0.1:$Port." -ForegroundColor Red
    Write-Host 'Start it first with:  docker compose up -d --build'
    exit 1
}

$status = (& $tailscale status 2>&1 | Out-String)
if ($LASTEXITCODE -ne 0 -or $status -match 'NoState|Logged out|stopped|not logged in|unexpected state') {
    Write-Host 'Tailscale is not connected on this machine yet.' -ForegroundColor Yellow
    Write-Host 'Sign in first, then run this script again:'
    Write-Host ''
    Write-Host '    tailscale up'
    Write-Host ''
    exit 1
}

Write-Host "Publishing http://127.0.0.1:$Port to your tailnet..." -ForegroundColor Cyan

# HTTPS Serve only works after it has been switched on once for the tailnet in the
# Tailscale admin console (DNS -> HTTPS Certificates). When it is not ready yet, fall
# back to tailnet-only HTTP on port 80, which needs no extra setup.
$info = (& $tailscale status --json 2>$null | Out-String) | ConvertFrom-Json
$httpsReady = $info.CertDomains -and @($info.CertDomains).Count -gt 0
$nodeId = $info.Self.ID

# Clear any older handler (for example a tailnet-only HTTP entry from before HTTPS
# was enabled) so the site is served only over HTTPS and HTTP does not show "Not secure".
& $tailscale serve reset *>&1 | Out-Null

if ($httpsReady) {
    $output = (& $tailscale serve --bg --yes $Port *>&1 | Out-String)
} else {
    Write-Host 'HTTPS is not enabled on your tailnet yet, so using tailnet-only HTTP on port 80.' -ForegroundColor Yellow
    if ($nodeId) {
        Write-Host "To switch on HTTPS later, visit:  https://login.tailscale.com/f/serve?node=$nodeId" -ForegroundColor Yellow
    }
    $output = (& $tailscale serve --bg --yes --http=80 $Port *>&1 | Out-String)
}
if ($LASTEXITCODE -ne 0) {
    Write-Host $output
    Write-Host 'Run "tailscale up" first if Tailscale is not signed in.' -ForegroundColor Yellow
    exit $LASTEXITCODE
}

Write-Host ''
Write-Host 'Done. ILOVEPDFF is now available to devices in your tailnet at:' -ForegroundColor Green
& $tailscale serve status
Write-Host ''
Write-Host 'To stop sharing:  tailscale serve reset'
