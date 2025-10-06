#!/bin/bash
# start.sh

# Cek apakah ada PORT dari environment (Render/Replit)
PORT=${PORT:-8000}

echo "🚀 Menjalankan FastAPI di port $PORT ..."
uvicorn backend.main:app --host 0.0.0.0 --port=$PORT
