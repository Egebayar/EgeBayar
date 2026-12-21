# NEXUS 2027 GRADIAN / Yerel Baslatma
# Baslangicta sadece 127.0.0.1:8000 adresinde basit Python dosya sunucusu calistirir.
$ErrorActionPreference='Stop'
$here=Split-Path -Parent $MyInvocation.MyCommand.Path
$root=Split-Path -Parent $here
$web=Join-Path $root 'web'
$entry=Join-Path $web 'nexus\gradian-2027.html'
if (-not (Test-Path $entry)) {
    Write-Host "HATA: ZIP klasor yapisi eksik. web\nexus\gradian-2027.html bulunamadi." -ForegroundColor Red
    exit 1
}
Set-Location $root
Write-Host ""
Write-Host "NEXUS 2027 - GRADIAN WINTER" -ForegroundColor Cyan
Write-Host "Kok klasor: $root"
Write-Host "Tarayici: http://127.0.0.1:8000/nexus/gradian-2027.html"
Write-Host "Cikis: Ctrl+C"
Write-Host ""
$python=Get-Command python -ErrorAction SilentlyContinue
if($python){
    & $python.Source -m http.server 8000 --bind 127.0.0.1 --directory $web
} elseif(Get-Command py -ErrorAction SilentlyContinue) {
    & py -3 -m http.server 8000 --bind 127.0.0.1 --directory $web
} else {
    Write-Host "Python 3 bulunamadi. Python 3 kurup tekrar deneyin." -ForegroundColor Red
    exit 1
}