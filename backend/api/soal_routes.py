# backend/api/useSoal_routes.py
from fastapi import APIRouter, HTTPException
from pathlib import Path
import json
from datetime import timedelta  


# NEW: fungsi bantu untuk format detik → HH:MM:SS
def format_hms(total_seconds: int) -> str:  
    hrs = total_seconds // 3600
    mins = (total_seconds % 3600) // 60
    secs = total_seconds % 60
    return f"{hrs:02d}:{mins:02d}:{secs:02d}"

router = APIRouter()

# Konfigurasi durasi (menit) ⚡ sesuai instruksi kamu, pakai silogisme & analitis
DURASI_CONFIG = {
    "silogisme": {
        "10": 9, "20": 18, "30": 27, "40": 36,
        "50": 45, "60": 54, "70": 60, "80": 70, "90": 80
    },
    "analitis": {
        "10": 9, "20": 18, "30": 27, "40": 36,
        "50": 45, "60": 54, "70": 60, "80": 70, "90": 80
    },
}

BASE_DIR = Path(__file__).resolve().parent.parent / "data" / "kategori"


# ------------------- Ambil semua soal -------------------
@router.get("/{kategori}/{level}")
def get_all_soal(kategori: str, level: str):
    kategori = kategori.lower()
    if kategori not in DURASI_CONFIG or level not in DURASI_CONFIG[kategori]:
        raise HTTPException(status_code=400, detail="Kategori/Level tidak valid")
    
    # NEW: ambil menit dari config lalu ubah ke detik
    menit = DURASI_CONFIG[kategori][level]  
    total_seconds = menit * 60  

    file_name = f"soal{kategori.capitalize()}{level}.json"
    file_path = BASE_DIR / kategori / file_name

    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File soal tidak ditemukan")

    try:
        with open(file_path, "r", encoding="utf-8") as f:
            soal_data = json.load(f)
    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="File soal rusak/invalid")

    if isinstance(soal_data, list):
        soal_list = soal_data
    elif isinstance(soal_data, dict):
        soal_list = list(soal_data.values())
    else:
        raise HTTPException(status_code=500, detail="Format soal tidak dikenali")

    return {
        "kategori": kategori,
        "level": level,
        "total": len(soal_list),
        "soal": soal_list or [],
       "timer": menit,                          # tetap dalam menit (lama)
        "timer_hms": format_hms(total_seconds),  # NEW: tambahan tampilan HH:MM:SS
    }


# ------------------- Ambil satu soal -------------------
@router.get("/{kategori}/{level}/{session_id}")
def get_soal_by_id(kategori: str, level: str, session_id: str):
    kategori = kategori.lower()
    if kategori not in DURASI_CONFIG or level not in DURASI_CONFIG[kategori]:
        raise HTTPException(status_code=400, detail="Kategori/Level tidak valid")

    file_name = f"soal{kategori.capitalize()}{level}.json"
    file_path = BASE_DIR / kategori / file_name

    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File soal tidak ditemukan")

    try:
        with open(file_path, "r", encoding="utf-8") as f:
            soal_data = json.load(f)
    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="File soal rusak/invalid")

    if isinstance(soal_data, list):
        idx = int(session_id) - 1
        if idx < 0 or idx >= len(soal_data):
            raise HTTPException(status_code=404, detail="Soal tidak ditemukan")
        soal_item = {"session_id": session_id, **soal_data[idx]}
    elif isinstance(soal_data, dict):
        if session_id not in soal_data:
            raise HTTPException(status_code=404, detail="Soal tidak ditemukan")
        soal_item = {"session_id": session_id, **soal_data[session_id]}
    else:
        raise HTTPException(status_code=500, detail="Format soal tidak dikenali")

    return soal_item
