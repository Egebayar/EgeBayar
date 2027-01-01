"""Serve the existing NEXUS web catalog and its standalone applications."""
from pathlib import Path
from fastapi import FastAPI
from fastapi.responses import RedirectResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

WEB = Path(__file__).resolve().parents[1] / "web"
app = FastAPI(title="NEXUS", docs_url=None, redoc_url=None, openapi_url=None)

@app.api_route("/", methods=["GET", "HEAD"], include_in_schema=False)
def home():
    return RedirectResponse("/nexus/gradian-2027.html", status_code=307)

@app.api_route("/healthz", methods=["GET", "HEAD"], include_in_schema=False)
def health():
    """Verify exact uploaded NEXUS 2027 design and the 16 linked project cards."""
    base = WEB / "nexus"
    files = [
        "index.html", "gradian-2027.html", "nexus-original-2027.html",
        "nexus-original-2027.css", "nexus-original-2027.js",
        "nexus-original-globe-2027.js", "legacy-3.3.html",
        "assets/nexus-os-cover.svg", "assets/nexus-connect-cover.svg",
        "nexus-admin-2027.html", "nexus-admin-2027.js", "nexus-auth-2027.js",
        "nexus-discord-2027.html", "nexus-battery-2027.html", "gradian-mono-2027.html",
        "gradian-bank.js", "gradian-earth-pro.css", "gradian-music-pro.css",
        "gradian-music-classic-2027.css",
        "nexus-desktop-2027.js", "nexus-desktop-2027.css",
        "manifest.webmanifest", "service-worker.js", "offline.html",
        "assets/nexus-2027-icon.svg", "assets/nexus-2027-192.png",
        "assets/nexus-2027-512.png", "gradian-earth-globe-3d.js",
        "2027-app.html", "gradian-apps.js", "gradian-app-theme.css",
        "nexus-os.html", "nexus-earth.html", "nexus-studio.html",
        "e-music.html", "nexus-code.html", "nexus-connect.html",
        "gradian-os.js", "gradian-earth.js", "gradian-studio.js",
        "gradian-music.js", "gradian-code.js", "gradian-connect.js",
    ]
    try:
        source = (base / "index.html").read_text(encoding="utf-8")
        cards_html = source.split('<nav id="apps"', 1)[1].split("</nav>", 1)[0]
        cards = cards_html.count("<a ")
        wide = cards_html.count('class="w"')
        complete = (
            cards == 16 and wide == 4
            and '<section id="intro">' in source
            and ">Başla</button>" in source
            and "nexus-original-globe-2027.js" in source
            and "Hoş geldiniz," in source
            and "2027-app.html?app=bank" in source
            and "nexus-admin-2027.html" in source
            and "nxembed=1" in source
            and 'class="nx-window"' in source
            and "2027-app.html?app=earth" in source
            and "2027-app.html?app=music" in source
            and "nexus-desktop-2027.js" in source
            and "nexus-desktop-2027.css" in source
            and 'rel="manifest"' in source
            and 'id="nx-workspace"' in source
            and 'id="nx-workspace-frame"' in source
            and all((base / file).is_file() for file in files)
        )
    except (OSError, UnicodeError, IndexError):
        complete, cards, wide = False, 0, 0
    return JSONResponse(
        {"status": "ok" if complete else "incomplete",
         "version": "NEXUS 2027 Desktop PWA 29.1",
         "project_cards": cards, "wide_cards": wide,
         "original_entrance": complete,
         "same_page_html_workspace": complete,
         "legacy_admin_window": complete,
         "direct_app_launch": complete,
         "music_classic_theme": complete,
         "api_fallbacks": True,
         "dock_files_present": complete,
         "pwa_files_present": complete,
         "earth_3d_module_present": complete},
        status_code=200 if complete else 503,
    )

class FreshStaticFiles(StaticFiles):
    async def get_response(self, path, scope):
        response = await super().get_response(path, scope)
        if path.endswith((".html", ".js")):
            response.headers["Cache-Control"] = "no-cache"
        return response

app.mount("/", FreshStaticFiles(directory=WEB, html=True), name="web")
