param(
  [int]$Port = 8080
)

$ErrorActionPreference = 'Stop'
$RepoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $RepoRoot

function Get-LanIpv4Addresses {
  $ips = @()
  try {
    $ips = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction Stop |
      Where-Object {
        $_.IPAddress -ne '127.0.0.1' -and
        $_.IPAddress -notlike '169.254.*' -and
        $_.InterfaceAlias -notmatch 'vEthernet|WSL|Loopback|VirtualBox|VMware'
      } |
      Select-Object -ExpandProperty IPAddress -Unique
  } catch {
    $ips = @()
  }

  if (-not $ips -or $ips.Count -eq 0) {
    $ips = [System.Net.Dns]::GetHostAddresses([System.Net.Dns]::GetHostName()) |
      Where-Object { $_.AddressFamily -eq 'InterNetwork' -and $_.IPAddressToString -ne '127.0.0.1' } |
      ForEach-Object { $_.IPAddressToString } |
      Select-Object -Unique
  }
  return $ips
}

$lanIps = @(Get-LanIpv4Addresses)
$primaryIp = if ($lanIps.Count -gt 0) { $lanIps[0] } else { 'localhost' }
$localBaseUrl = "http://${primaryIp}:$Port/"
$qrSheetUrl = "${localBaseUrl}qr-codes.html?base=$([uri]::EscapeDataString($localBaseUrl))"

Write-Host ""
Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host "  National Mathematics Day 2026 - Local Stall Server (Fallback)" -ForegroundColor Cyan
Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host "  Laptop URL   : http://localhost:$Port/" -ForegroundColor Green
foreach ($ip in $lanIps) {
  Write-Host "  Phone Wi-Fi  : http://${ip}:$Port/" -ForegroundColor Yellow
}
Write-Host "  Local QR Sheet: $qrSheetUrl" -ForegroundColor White
Write-Host ""
Write-Host "  Tip: Visitors on the same Wi-Fi/hotspot can scan the QR codes" -ForegroundColor Gray
Write-Host "       on the Local QR Sheet above even with zero internet." -ForegroundColor Gray
Write-Host "  Press Ctrl+C to stop the server." -ForegroundColor Gray
Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host ""

$pythonCmd = Get-Command python -ErrorAction SilentlyContinue
$nodeCmd = Get-Command node -ErrorAction SilentlyContinue

if ($nodeCmd) {
  & $nodeCmd.Source (Join-Path $RepoRoot 'scripts\static-server.js') $Port
} elseif ($pythonCmd) {
  & $pythonCmd.Source -m http.server $Port --bind 0.0.0.0
} else {
  Write-Error "Neither Node.js nor Python was found on PATH."
  exit 1
}
