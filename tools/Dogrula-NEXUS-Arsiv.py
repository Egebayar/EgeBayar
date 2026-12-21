#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Check a NEXUS 2027 source snapshot after unpacking it.

Usage: python tools/Dogrula-NEXUS-Arsiv.py
No external Python packages required.
This verifies the presence of source files and card counts only; it is not
a browser end-to-end test or a security audit.
"""
from pathlib import Path
import json
import sys

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "web" / "nexus"

REQUIRED = [
    "gradian-2027.html",
    "gradian-mono-2027.html",
    "index.html",
    "2027-app.html",
    "gradian-apps.js",
    "gradian-app-theme.css",
    "gradian-os.js",
    "gradian-earth.js",
    "gradian-studio.js",
    "gradian-music.js",
    "gradian-code.js",
    "gradian-connect.js",
    "nexus-os.html",
    "nexus-earth.html",
    "nexus-studio.html",
    "e-music.html",
    "nexus-code.html",
    "nexus-connect.html",
    "NEXUS-Fare-Yardimcisi.ps1",
]
EXTRA = [
    ROOT / "app" / "main.py",
    ROOT / "requirements.txt",
    ROOT / "web" / "astra-ai" / "index.html",
    ROOT / "NEXUS-2027-PAKET" / "README.md",
]

checks = []
for name in REQUIRED:
    p = WEB / name
    checks.append((str(p.relative_to(ROOT)), p.is_file() and p.stat().st_size > 0))
for p in EXTRA:
    checks.append((str(p.relative_to(ROOT)), p.is_file() and p.stat().st_size > 0))

winter = WEB / "gradian-2027.html"
mono = WEB / "gradian-mono-2027.html"

if winter.is_file():
    text = winter.read_text(encoding="utf-8")
    checks += [
        ("Winter: 6 application cards", text.count('data-kind="app"') == 6),
        ("Winter: 10 classic cards", text.count('data-kind="classic"') == 10),
        ("Winter: brown snowy background", 'snow-right' in text),
        ("Winter: Ege Bayar watermark", 'EGE BAYAR' in text),
        ("Winter: removed old apps heading", 'Altı büyük uygulama' not in text),
        ("Winter: all 6 launchers", all(n in text for n in
            ("nexus-os.html", "nexus-earth.html", "nexus-studio.html",
             "e-music.html", "nexus-code.html", "nexus-connect.html"))),
    ]

if mono.is_file():
    m = mono.read_text(encoding="utf-8")
    checks += [
        ("Mono: 16 cards", m.count('data-kind="app"') == 6 and m.count('data-kind="classic"') == 10),
        ("Mono: black and white body", '<body class="noir">' in m),
        ("Mono: cursor lighting", 'grNoirPointer' in m),
    ]

ok = True
for name, passed in checks:
    print(("[OK]   " if passed else "[FAIL] ") + name)
    ok &= passed

report = {
    "name": "NEXUS 2027 GRADIAN source inventory check",
    "passed": bool(ok),
    "checks": len(checks),
    "failures": [name for name, passed in checks if not passed],
    "note": "Only file and static HTML checks. Browser functionality not tested.",
}
print("\n" + json.dumps(report, ensure_ascii=False, indent=2))
sys.exit(0 if ok else 1)
