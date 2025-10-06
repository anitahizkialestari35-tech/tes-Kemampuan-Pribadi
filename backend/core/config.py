from pydantic_settings import BaseSettings
from pathlib import Path

class Settings(BaseSettings):
    # Informasi Aplikasi
    APP_TITLE: str = "tes-Kemampuan-Pribad-CPNS-BUMN-BUMS"
    APP_DESCRIPTION: str = "Aplikasi untuk menguji kemampuan pribadi CPNS-BUMN-BUMS ."
    APP_VERSION: str = "1.0.0"

    # Environment
    DEBUG: bool = True
    APP_ENV: str = "development"

    # CORS
    FRONTEND_ORIGIN: str = "http://localhost:5173"
    ALLOWED_ORIGINS: str = "*"  # Bisa diatur via .env

    # Path Folder
    FRONTEND_DIST: Path = Path(__file__).resolve().parent.parent / "frontend" / "dist"
    STATIC_FOLDER: Path = Path(__file__).resolve().parent.parent / "static"
    GENERATED_FOLDER: Path = Path(__file__).resolve().parent.parent / "generated"

    class Config:
        env_file = ".env"  # Baca dari file .env jika ada
        env_file_encoding = 'utf-8'

settings = Settings()
