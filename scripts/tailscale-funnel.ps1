# Share ILOVEPDFF on the public internet through Tailscale Funnel.
# Funnel must be enabled for your tailnet in the Tailscale admin console.
# Usage:  powershell -ExecutionPolicy Bypass -File .\scripts\tailscale-funnel.ps1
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

Write-Host "Publishing http://127.0.0.1:$Port to the public internet with Tailscale Funnel..." -ForegroundColor Cyan

# `tailscale funnel` waits for the feature to be enabled in the admin console when it
# is not available yet, so run it with a time limit and show the enable link instead.
$outFile = Join-Path $env:TEMP 'ILOVEPDFF-funnel.out.txt'
$errFile = Join-Path $env:TEMP 'ILOVEPDFF-funnel.err.txt'
Remove-Item -LiteralPath $outFile, $errFile -ErrorAction SilentlyContinue
$proc = Start-Process -FilePath $tailscale -ArgumentList 'funnel', '--bg', '--yes', "$Port" -RedirectStandardOutput $outFile -RedirectStandardError $errFile -PassThru -WindowStyle Hidden
$exited = $proc.WaitForExit(25000)
if (-not $exited) { Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue }
$output = ((Get-Content -LiteralPath $outFile -ErrorAction SilentlyContinue) + (Get-Content -LiteralPath $errFile -ErrorAction SilentlyContinue)) -join "`n"
$code = if ($exited) { $proc.ExitCode } else { 1 }

if ($code -ne 0) {
    if ($output.Trim()) { Write-Host $output.Trim() }
    if ($output -match 'https://login\.tailscale\.com/\S+') {
        Write-Host ''
        Write-Host "Open this link to enable Funnel for your tailnet:  $($Matches[0])" -ForegroundColor Yellow
    }
    Write-Host ''
    Write-Host 'Funnel also needs, in the Tailscale admin console: DNS -> HTTPS Certificates enabled, and Access Controls -> Funnel allowed for this device.' -ForegroundColor Yellow
    Write-Host 'Then run this script again.' -ForegroundColor Yellow
    exit 1
}

Write-Host ''
Write-Host 'Done. ILOVEPDFF is now available on the public internet at:' -ForegroundColor Green
& $tailscale funnel status
Write-Host ''
Write-Host 'To stop sharing publicly:  tailscale funnel reset'
Write-Host 'To go back to tailnet-only sharing:  tailscale serve reset ; powershell -ExecutionPolicy Bypass -File .\scripts\tailscale-serve.ps1'
