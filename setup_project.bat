@echo off
REM =======================================================
REM Setup Proyek tes Kemampuan Pribad CPNS BUMN BUMS(React + Vite + FastAPI)
REM =======================================================

echo 🚀 Membuat struktur folder proyek...
mkdir tes-Kemampuan-Pribad-CPNS-BUMN-BUMS
cd tes-Kemampuan-Pribad-CPNS-BUMN-BUMS
mkdir frontend
mkdir backend

REM =======================================================
REM 1. Setup FRONTEND (React + Vite + Tailwind + Zustand)
REM =======================================================
echo 📦 Setup Frontend (React + Vite + Tailwind + Zustand)...

cd frontend

REM Inisialisasi Vite + React
npm create vite@latest . -- --template react

REM Install dependensi React
npm install

REM Install TailwindCSS + PostCSS + Autoprefixer
npm install -D tailwindcss postcss autoprefixer

REM Init Tailwind config
npx tailwindcss init -p

REM Install Zustand untuk state management
npm install zustand

REM Buat file CSS utama
echo @tailwind base;> src\styles.css
echo @tailwind components;>> src\styles.css
echo @tailwind utilities;>> src\styles.css

REM Update vite.config.js agar output ke backend/static
echo import { defineConfig } from 'vite';> vite.config.js
echo import react from '@vitejs/plugin-react';>> vite.config.js
echo >> vite.config.js
echo export default defineConfig({>> vite.config.js
echo   plugins: [react()],>> vite.config.js
echo   build: {>> vite.config.js
echo     outDir: "../backend/static",>> vite.config.js
echo     emptyOutDir: true,>> vite.config.js
echo   },>> vite.config.js
echo   server: {>> vite.config.js
echo     port: 5173,>> vite.config.js
echo   }>> vite.config.js
echo });>> vite.config.js

cd ..

REM =======================================================
REM 2. Setup BACKEND (FastAPI + Uvicorn)
REM =======================================================
echo ⚙️ Setup Backend (FastAPI)...

cd backend

REM Buat virtual environment
python -m venv venv
call venv\Scripts\activate

REM Install dependensi backend
pip install fastapi uvicorn

REM Simpan dependensi ke requirements.txt
pip freeze > requirements.txt

REM Buat file main.py
echo from fastapi import FastAPI> main.py
echo from fastapi.staticfiles import StaticFiles>> main.py
echo from fastapi.responses import FileResponse>> main.py
echo import os>> main.py
echo.>> main.py
echo app = FastAPI()>> main.py
echo.>> main.py
echo # Mount static files (hasil build frontend)>> main.py
echo app.mount("/static", StaticFiles(directory="static"), name="static")>> main.py
echo.>> main.py
echo @app.get("/")>> main.py
echo async def serve_root():>> main.py
echo ^    return FileResponse(os.path.join("static", "index.html"))>> main.py

cd ..

REM =======================================================
REM 3. Instruksi Akhir
REM =======================================================
echo ✅ Setup selesai!
echo ----------------------------------------------
echo Untuk menjalankan proyek:
echo.
echo 1. Build frontend:
echo    cd frontend
echo    npm run build
echo.
echo 2. Jalankan backend:
echo    cd backend
echo    call venv\Scripts\activate
echo    uvicorn main:app --reload
echo.
echo Aplikasi tersedia di: http://127.0.0.1:8000
echo ----------------------------------------------

pause


