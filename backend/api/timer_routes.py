# backend/routes/timer_routes.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timedelta

router = APIRouter()


class TimerRequest(BaseModel):
    kategori: str
    level: str
    session_id: Optional[str] = None


# ----- TIMER HANDLER -----
class TimerHandler:
    # Durasi default sesuai kategori & level (dalam menit!)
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

    def __init__(self, kategori: str, level: str, duration_minutes: Optional[int] = None):
        if kategori not in self.DURASI_CONFIG or level not in self.DURASI_CONFIG[kategori]:
            raise HTTPException(status_code=400, detail="Kategori atau level tidak tersedia")

        if duration_minutes is None:
            duration_minutes = self.DURASI_CONFIG[kategori][level]

        self.kategori = kategori
        self.level = level
        self.duration = timedelta(minutes=duration_minutes)
        self.start_time: Optional[datetime] = None
        self.running = False

    def start(self):
        self.start_time = datetime.now()
        self.running = True

    def stop(self):
        self.running = False

    def reset(self):
        self.start_time = None
        self.running = False

    def get_time(self) -> float:
        """Waktu yang sudah dipakai (detik)"""
        if not self.start_time:
            return 0
        return (datetime.now() - self.start_time).total_seconds()

    def get_remaining_time(self) -> float:
        if not self.start_time:
            return self.duration.total_seconds()
        elapsed = datetime.now() - self.start_time
        remaining = self.duration - elapsed
        return max(0, remaining.total_seconds())

    def format_hms(self, seconds: Optional[float] = None) -> str:
        """Format detik menjadi HH:MM:SS"""
        if seconds is None:
            seconds = self.get_remaining_time()
        seconds = int(seconds)
        h = seconds // 3600
        m = (seconds % 3600) // 60
        s = seconds % 60
        return f"{h:02}:{m:02}:{s:02}"

    def is_running(self) -> bool:
        return self.running

    def get_status(self):
        remaining = self.get_remaining_time()
        return {
            "kategori": self.kategori,
            "level": self.level,
            "running": self.running,
            "waktu_digunakan": self.get_time(),
            "remaining_seconds": remaining,
            "remaining_hms": self.format_hms(remaining)
        }


# ----- ACTIVE TIMERS -----
active_timers = {}

def get_timer(kategori: str, level: str, session_id: Optional[str] = None) -> TimerHandler:
    """Ambil atau buat timer berdasarkan session_id"""
    key = f"{kategori}-{level}-{session_id or 'default'}"
    if key not in active_timers:
        active_timers[key] = TimerHandler(kategori, level)
    return active_timers[key]


# ----- ENDPOINTS -----
@router.get("/status/{kategori}/{level}/{session_id}")
def get_status(kategori: str, level: str, session_id: str):
    t = get_timer(kategori, level, session_id)
    return t.get_status()

@router.post("/start/{kategori}/{level}/{session_id}")
def start_timer(kategori: str, level: str, session_id: str):
    t = get_timer(kategori, level, session_id)
    t.start()
    return t.get_status()

@router.post("/stop/{kategori}/{level}/{session_id}")
def stop_timer(kategori: str, level: str, session_id: str):
    t = get_timer(kategori, level, session_id)
    t.stop()
    return t.get_status()

@router.post("/reset/{kategori}/{level}/{session_id}")
def reset_timer(kategori: str, level: str, session_id: str):
    t = get_timer(kategori, level, session_id)
    t.reset()
    return t.get_status()
