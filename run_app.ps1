$ErrorActionPreference = "Stop"

$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$BundledPython = "C:\Users\nuri-\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"
$Python = if (Test-Path $BundledPython) { $BundledPython } else { "python" }

Set-Location $ProjectRoot
$env:PYTHONPATH = "vendor;."

& $Python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
