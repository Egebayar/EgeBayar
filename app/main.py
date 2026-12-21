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
    """Check that the final NEXUS portal, all project cards and app assets exist."""
    base = WEB / "nexus"
    required = [
        "index.html", "gradian-2027.html", "nexus-stable-2027.html",
        "legacy-3.3.html", "gradian-winter-2027.html",
        "gradian-mono-2027.html",
        "2027-app.html", "gradian-apps.js", "gradian-app-theme.css",
        "nexus-globe-2027.js", "nexus-stable-2027.js", "nexus-stable-2027.css",
        "assets/nexus-os-cover.svg", "assets/nexus-connect-cover.svg",
        "nexus-os.html", "nexus-earth.html", "nexus-studio.html",
        "e-music.html", "nexus-code.html", "nexus-connect.html",
        "gradian-os.js", "gradian-earth.js", "gradian-studio.js",
        "gradian-music.js", "gradian-code.js", "gradian-connect.js",
    ]
    try:
        html = (base / "index.html").read_text(encoding="utf-8")
        apps = html.count('data-type="apps"')
        web = html.count('data-type="web"')
        misc = html.count('data-type="html"')
        ready = (
            apps == 6 and web == 7 and misc == 4
            and "NEXUS 2027 · FINAL STABLE" in html
            and all((base / filename).is_file() for filename in required)
        )
    except (OSError, UnicodeError):
        ready, apps, web, misc = False, 0, 0, 0
    return JSONResponse(
        {"status": "ok" if ready else "incomplete",
         "version": "NEXUS 2027 Final Stable 27.5",
         "project_cards": apps + web + misc, "apps": apps,
         "web_projects": web, "html_and_admin": misc},
        status_code=200 if ready else 503,
    )

class FreshStaticFiles(StaticFiles):
    async def get_response(self, path, scope):
        response = await super().get_response(path, scope)
        if path.endswith((".html", ".js")):
            response.headers["Cache-Control"] = "no-cache"
        return response

app.mount("/", FreshStaticFiles(directory=WEB, html=True), name="web")
