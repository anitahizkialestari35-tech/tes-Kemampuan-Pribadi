# backend/api/__init__.py
from fastapi import FastAPI
from .progress_routes import router as progress_router
from .soal_routes import router as soal_router
from .timer_routes import router as timer_router
from .history_routes import router as history_routes

def register_all_routers(app: FastAPI):
    app.include_router(progress_router, prefix="/api/progress", tags=["Progress"])
    app.include_router(soal_router, prefix="/api/soal", tags=["Soal"])
    app.include_router(timer_router, prefix="/api/timer", tags=["Timer"])
    app.include_router(history_routes, prefix="/api/history", tags=["History"])
    



