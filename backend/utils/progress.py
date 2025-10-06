# backend/progress.py
import json
import os
import threading
from typing import Dict, Optional


class ProgressHandler:
    # ---- KONFIGURASI DURASI ----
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

    def __init__(self, kategori: str, level: str):
        if kategori not in self.DURASI_CONFIG or str(level) not in self.DURASI_CONFIG[kategori]:
            raise ValueError(f"Kategori '{kategori}' atau level '{level}' tidak valid.")

        self.kategori = kategori
        self.level = str(level)

        # total soal langsung = angka level
        self.total_soal = int(self.level)

        # durasi diambil dari config
        self.durasi_menit = self.DURASI_CONFIG[kategori][self.level]

        self.soal_selesai = 0
        self.benar = 0
        self.salah = 0
        self.status = "not_started"  # bisa 'not_started', 'running', 'finished'
        self.waktu_digunakan = 0  # dalam detik

    def start(self):
        self.status = "running"
        self.soal_selesai = 0
        self.benar = 0
        self.salah = 0
        self.waktu_digunakan = 0

    def update(self, selesai: int = 0, benar: int = 0, salah: int = 0, waktu_digunakan: Optional[int] = None):
        self.soal_selesai = min(self.total_soal, self.soal_selesai + selesai)
        self.benar = min(self.soal_selesai, self.benar + benar)
        self.salah = min(self.soal_selesai, self.salah + salah)
        if waktu_digunakan is not None:
            self.waktu_digunakan = waktu_digunakan

        if self.soal_selesai >= self.total_soal:
            self.status = "finished"
        else:
            self.status = "running"

    def reset(self):
        self.soal_selesai = 0
        self.benar = 0
        self.salah = 0
        self.status = "not_started"
        self.waktu_digunakan = 0

    def get_status(self) -> Dict:
        return {
            "kategori": self.kategori,
            "level": self.level,
            "total_soal": self.total_soal,
            "durasi_menit": self.durasi_menit,
            "soal_selesai": self.soal_selesai,
            "benar": self.benar,
            "salah": self.salah,
            "status": self.status,
            "waktu_digunakan": self.waktu_digunakan,
        }

    def to_dict(self) -> Dict:
        return {
            "kategori": self.kategori,
            "level": self.level,
            "total_soal": self.total_soal,
            "durasi_menit": self.durasi_menit,
            "soal_selesai": self.soal_selesai,
            "benar": self.benar,
            "salah": self.salah,
            "status": self.status,
            "waktu_digunakan": self.waktu_digunakan,
        }

    @classmethod
    def from_dict(cls, data: Dict):
        obj = cls(data["kategori"], data["level"])
        obj.soal_selesai = int(data.get("soal_selesai", 0))
        obj.benar = int(data.get("benar", 0))
        obj.salah = int(data.get("salah", 0))
        obj.status = data.get("status", "not_started")
        obj.waktu_digunakan = int(data.get("waktu_digunakan", 0))
        return obj


# ===== Penyimpanan Progress (Thread-safe + simpan ke file) =====
_STORE_LOCK = threading.Lock()
_PROGRESS: Dict[str, ProgressHandler] = {}
_PERSIST_PATH = os.path.join(os.path.dirname(__file__), "progress_store.json")


def _key_for(kategori: str, level: str, session_id: Optional[str] = None) -> str:
    base = f"{kategori}-{level}"
    return f"{base}-{session_id}" if session_id else base


def load_from_disk():
    global _PROGRESS
    if not os.path.exists(_PERSIST_PATH):
        return
    try:
        with open(_PERSIST_PATH, "r", encoding="utf-8") as f:
            raw = json.load(f)
        with _STORE_LOCK:
            for k, v in raw.items():
                p = ProgressHandler.from_dict(v)
                _PROGRESS[k] = p
    except Exception as e:
        print(f"[Progress] Gagal load dari disk: {e}")


def save_to_disk():
    try:
        with _STORE_LOCK:
            data_to_save = {k: p.to_dict() for k, p in _PROGRESS.items()}
        with open(_PERSIST_PATH, "w", encoding="utf-8") as f:
            json.dump(data_to_save, f, ensure_ascii=False, indent=2)
    except Exception as e:
        print(f"[Progress] Gagal simpan ke disk: {e}")


def get_progress(kategori: str, level: str, session_id: Optional[str] = None) -> ProgressHandler:
    key = _key_for(kategori, level, session_id)
    with _STORE_LOCK:
        if key not in _PROGRESS:
            _PROGRESS[key] = ProgressHandler(kategori, level)
        return _PROGRESS[key]


def remove_progress(kategori: str, level: str, session_id: Optional[str] = None):
    key = _key_for(kategori, level, session_id)
    with _STORE_LOCK:
        if key in _PROGRESS:
            del _PROGRESS[key]
    save_to_disk()


# Load state ketika modul pertama kali diimport
load_from_disk()
