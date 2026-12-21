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
    """Verify the actual winter portal and its six app entrypoints before reporting healthy."""
    hub = WEB / "nexus" / "gradian-2027.html"
    six = [
        "nexus-os.html", "nexus-earth.html", "nexus-studio.html",
        "e-music.html", "nexus-code.html", "nexus-connect.html",
    ]
    modules = [
        "gradian-apps.js", "gradian-os.js", "gradian-earth.js",
        "gradian-studio.js", "gradian-music.js", "gradian-code.js",
        "gradian-connect.js", "2027-app.html",
    ]
    try:
        source = hub.read_text(encoding="utf-8")
        cards = source.count('data-kind="app"') + source.count('data-kind="classic"')
        complete = (
            6 == source.count('data-kind="app"')
            and 10 == source.count('data-kind="classic"')
            and all((WEB / "nexus" / name).is_file() for name in six + modules)
            and (WEB / "nexus" / "NEXUS-Fare-Yardimcisi.ps1").is_file()
        )
    except (OSError, UnicodeError):
        complete, cards = False, 0
    return JSONResponse(
        {"status": "ok" if complete else "incomplete", "theme": "2027 Gradian Winter", "cards": cards, "app_files": 6},
        status_code=200 if complete else 503,
    )

class FreshStaticFiles(StaticFiles):
    async def get_response(self, path, scope):
        response = await super().get_response(path, scope)
        if path.endswith((".html", ".js")):
            response.headers["Cache-Control"] = "no-cache"
        return response

app.mount("/", FreshStaticFiles(directory=WEB, html=True), name="web")
