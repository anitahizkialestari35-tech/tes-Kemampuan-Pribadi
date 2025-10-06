
from fastapi import APIRouter, HTTPException
from typing import List
from datetime import datetime
from pathlib import Path
import json, os

router = APIRouter()

# ---- PATH FILE HISTORY ----
DATA_DIR = Path("backend/data")
HISTORY_FILE = DATA_DIR / "history.json"


# ---- FILE HANDLER ----
def load_history() -> List[dict]:
    """Membaca file history"""
    if not HISTORY_FILE.exists():
        return []
    try:
        with open(HISTORY_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="Format file history rusak")


def save_history(data: List[dict]):
    """Menyimpan file history"""
    os.makedirs(DATA_DIR, exist_ok=True)
    try:
        with open(HISTORY_FILE, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal menyimpan history: {str(e)}")


# ---- ENDPOINTS ----
@router.get("/")
def get_history():
    """
    Endpoint GET /api/history/
    Ambil semua riwayat pengguna
    """
    return load_history()


# ---- ROUTE TAMBAH HISTORY ---- 
@router.post(
    "/add/{user_id}/{session_id}/{kategori}/{level}/{currentIndex}/"
    "{remaining}/{benar}/{salah}/{tidakTerjawab}/{totalSoal}/{isFinished}/{duration}"
)
def add_history(
    user_id: str,
    session_id: str,
    kategori: str,
    level: str,
    currentIndex: int,
    remaining: int,
    benar: int,
    salah: int,
    tidakTerjawab: int,
    totalSoal: int,
    isFinished: int,  # dikirim 0/1, disimpan bool
    duration: int,
):
    history = load_history()

    # ✅ validasi konsistensi: benar + salah + tidakTerjawab = totalSoal
    expected_tidakTerjawab = max(totalSoal - (benar + salah), 0)
    if tidakTerjawab != expected_tidakTerjawab:
        tidakTerjawab = expected_tidakTerjawab

    record = {
        "user_id": user_id,
        "session_id": session_id,
        "kategori": kategori,
        "level": level,
        "currentIndex": currentIndex,
        "remaining": remaining,
        "benar": benar,
        "salah": salah,
        "tidakTerjawab": tidakTerjawab,
        "totalSoal": totalSoal,
        "isFinished": bool(isFinished),
        "duration": duration,
        "timestamp": datetime.now().isoformat(),
    }

    history.append(record)
    save_history(history)

    return {"status": "ok", "saved": record}



