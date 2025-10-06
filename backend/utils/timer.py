from fastapi import APIRouter
from pydantic import BaseModel
from ..utils import progress, timer  # import timer juga

router = APIRouter()  # ❌ jangan pakai prefix, karena sudah diatur di main.py

# ---- REQUEST MODEL ----
class ProgressRequest(BaseModel):
    selesai: int = 0
    benar: int = 0
    salah: int = 0
    waktu_digunakan: int | None = None


# ---- ENDPOINT ----
@router.get("/{kategori}/{level}/{session_id}/status")
def get_status(
    kategori: str,
    level: str,
    session_id: str
):
    """Ambil status progress + waktu timer"""
    p = progress.get_progress(kategori, level, session_id)

    try:
        t = timer.get_timer(kategori, level, session_id)
        p.waktu_digunakan = t.get_time()
    except Exception:
        pass

    return p.get_status()


@router.post("/{kategori}/{level}/{session_id}/start")
def start(
    kategori: str,
    level: str,
    session_id: str
):
    """Mulai progress + timer"""
    p = progress.get_progress(kategori, level, session_id)
    p.start()

    try:
        t = timer.get_timer(kategori, level, session_id)
        t.start()
    except Exception:
        pass

    progress.save_to_disk()
    return p.get_status()


@router.post("/{kategori}/{level}/{session_id}/update")
def update(
    kategori: str,
    level: str,
    session_id: str,
    req: ProgressRequest
):
    """Update progress"""
    p = progress.get_progress(kategori, level, session_id)
    p.update(
        selesai=req.selesai,
        benar=req.benar,
        salah=req.salah,
        waktu_digunakan=req.waktu_digunakan
    )
    progress.save_to_disk()
    return p.get_status()


@router.post("/{kategori}/{level}/{session_id}/reset")
def reset(
    kategori: str,
    level: str,
    session_id: str
):
    """Reset progress + timer"""
    p = progress.get_progress(kategori, level, session_id)
    p.reset()

    try:
        t = timer.get_timer(kategori, level, session_id)
        t.reset()
    except Exception:
        pass

    progress.save_to_disk()
    return p.get_status()