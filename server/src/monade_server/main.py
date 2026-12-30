"""HTTP entry point: the API and, once built, the web app."""

import logging
from importlib.metadata import version
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.staticfiles import StaticFiles

from monade_server.analysis import AnalysisError, AnalysisResult, Analyzer
from monade_server.model import analyzer_from_environment

logger = logging.getLogger("uvicorn.error")

MAX_IMAGE_BYTES = 5 * 1024 * 1024
ACCEPTED_MEDIA_TYPES = {"image/jpeg", "image/png", "image/webp"}
WEB_BUILD = Path(__file__).resolve().parents[3] / "apps" / "web" / "dist"


async def read_image(request: Request) -> bytes:
    # The image is sent as the raw body: a multipart upload would be written to
    # a temporary file by the framework, and images must stay in memory.
    image = bytearray()
    async for chunk in request.stream():
        image.extend(chunk)
        if len(image) > MAX_IMAGE_BYTES:
            raise HTTPException(status_code=413, detail="Image too large")
    if not image:
        raise HTTPException(status_code=400, detail="Empty image")
    return bytes(image)


def create_app(analyzer: Analyzer, web_build: Path = WEB_BUILD) -> FastAPI:
    app = FastAPI(title="Monade", version=version("monade-server"))

    @app.get("/health")
    async def health() -> dict[str, str]:
        return {"status": "ok", "version": app.version}

    @app.post("/api/v1/analyze")
    async def analyze(request: Request) -> AnalysisResult:
        media_type = request.headers.get("content-type", "").split(";")[0].strip().lower()
        if media_type not in ACCEPTED_MEDIA_TYPES:
            raise HTTPException(status_code=415, detail="Unsupported image type")
        image = await read_image(request)
        try:
            return await analyzer.analyze(image, media_type)
        except AnalysisError as error:
            logger.error("Analysis failed: %s", error)
            raise HTTPException(status_code=502, detail="Analysis failed") from error

    # Serving the app and the API from one address avoids any CORS setup.
    if web_build.is_dir():
        app.mount("/", StaticFiles(directory=web_build, html=True), name="web")

    return app


app = create_app(analyzer_from_environment())
