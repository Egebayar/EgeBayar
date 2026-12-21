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
    return JSONResponse({"status": "ok"})

class FreshStaticFiles(StaticFiles):
    async def get_response(self, path, scope):
        response = await super().get_response(path, scope)
        if path.endswith((".html", ".js")):
            response.headers["Cache-Control"] = "no-cache"
        return response

app.mount("/", FreshStaticFiles(directory=WEB, html=True), name="web")
