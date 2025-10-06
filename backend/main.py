# backend/main.py

from pathlib import Path
from fastapi import FastAPI, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
import json

# --- Inisialisasi path BASE_DIR dan static_dir di bagian atas ---
BASE_DIR = Path(__file__).resolve().parent.parent
static_dir = Path(__file__).parent / "static"

# Import config dan router dari backend
from backend.core.config import settings
from backend.api import register_all_routers

# Inisialisasi FastAPI
app = FastAPI(
    title=settings.APP_TITLE,
    description=settings.APP_DESCRIPTION,
    version=settings.APP_VERSION,
)

# Setup CORS
def setup_cors(app_instance: FastAPI):
    app_instance.add_middleware(
        CORSMiddleware,
        allow_origins=[settings.FRONTEND_ORIGIN],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

setup_cors(app)

# ✅ Daftarkan router modular
register_all_routers(app)

# Mount static files (frontend hasil build)
app.mount("/", StaticFiles(directory=static_dir, html=True), name="root")

# ✅ Mount folder opsional: assets, fonts, icons
for folder in ["assets", "fonts", "icons"]:
    sub_path = static_dir / folder
    if sub_path.exists() and sub_path.is_dir():
        app.mount(f"/{folder}", StaticFiles(directory=sub_path), name=folder)



# 📌 Favicon
@app.get("/favicon.ico", include_in_schema=False)
def favicon():
    fav = static_dir / "favicon.png"
    if fav.exists():
        return FileResponse(fav)
    return Response(status_code=404)

# 📌 Fallback ke index.html (SPA mode React Router)
@app.get("/{full_path:path}", include_in_schema=False)
def serve_spa(full_path: str = ""):
    if full_path.startswith("api/"):
        return Response(status_code=404)

    index_file = static_dir / "index.html"
    if index_file.exists():
        return FileResponse(index_file)

    return JSONResponse(
        status_code=404,
        content={"detail": "Frontend belum dibuild. Jalankan `npm run build` di folder frontend dan copy hasil ke backend/static."},
    )



