from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from ..utils import progress, timer

router = APIRouter()

# ---- REQUEST MODEL ----
class ProgressRequest(BaseModel):
    selesai: int = 0
    benar: int = 0
    salah: int = 0
    waktu_digunakan: int = 0


def validate_params(kategori: str, level: str, session_id: str | None = None):
    """
    Pastikan kategori & level valid sesuai sistem soal.
    session_id sekarang boleh berupa string UUID dari frontend.
    """
    from pathlib import Path
    import json

    DATA_DIR = Path("backend/data/kategori")
    filepath = DATA_DIR / kategori / f"soal{kategori}{level}.json"

    if not filepath.exists():
        raise HTTPException(status_code=404, detail="Data soal tidak ditemukan")

    with open(filepath, "r", encoding="utf-8") as f:
        data = json.load(f)

    if not isinstance(data, list):
        raise HTTPException(status_code=500, detail="Format soal harus list of object")

    # ✅ Ubah validasi session_id agar boleh berupa string UUID
    if session_id is not None and not isinstance(session_id, str):
        raise HTTPException(status_code=400, detail="session_id tidak valid")


# ---- ENDPOINT ----
@router.get("/{kategori}/{level}/status/{session_id}")
def get_status(kategori: str, level: str, session_id: str):
    """Ambil status progress + waktu timer"""
    validate_params(kategori, level, session_id)

    p = progress.get_progress(kategori, level, session_id)
    try:
        t = timer.get_timer(kategori, level, session_id)
        p.waktu_digunakan = t.get_time()
    except Exception:
        pass

    return p.get_status()


@router.post("/{kategori}/{level}/start/{session_id}")
def start(kategori: str, level: str, session_id: str):
    """Mulai progress + timer"""
    validate_params(kategori, level, session_id)

    p = progress.get_progress(kategori, level, session_id)
    p.start()

    try:
        t = timer.get_timer(kategori, level, session_id)
        t.start()
    except Exception:
        pass

    progress.save_to_disk()
    return p.get_status()


@router.post("/{kategori}/{level}/update/{session_id}")
def update(kategori: str, level: str, session_id: str, req: ProgressRequest):
    """Update progress"""
    validate_params(kategori, level, session_id)

    p = progress.get_progress(kategori, level, session_id)
    p.update(
        selesai=req.selesai,
        benar=req.benar,
        salah=req.salah,
        waktu_digunakan=req.waktu_digunakan,
    )

    progress.save_to_disk()
    return p.get_status()


@router.post("/{kategori}/{level}/reset/{session_id}")
def reset(kategori: str, level: str, session_id: str):
    """Reset progress + timer"""
    validate_params(kategori, level, session_id)

    p = progress.get_progress(kategori, level, session_id)
    p.reset()

    try:
        t = timer.get_timer(kategori, level, session_id)
        t.reset()
    except Exception:
        pass

    progress.save_to_disk()
    return p.get_status()
