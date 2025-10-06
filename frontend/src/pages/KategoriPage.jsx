// src/pages/KategoriPage.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import "./KategoriPage.css"; // ⬅️ hubungkan CSS eksternal

// Konfigurasi kategori & level (durasi hanya contoh)
const DURASI_CONFIG = {
  silogisme: {
    "10": 9, "20": 18, "30": 27, "40": 36,
    "50": 45, "60": 54, "70": 60, "80": 70, "90": 80
  },
  analitis: {
    "10": 9, "20": 18, "30": 27, "40": 36,
    "50": 45, "60": 54, "70": 60, "80": 70, "90": 80
  },
};

export default function KategoriPage() {
  const navigate = useNavigate();

  const handleClick = (kategori, level) => {
    console.log("Kategori:", kategori, "Level:", level);
    console.log("Durasi detik:", DURASI_CONFIG[kategori][level]);
    navigate(`/latihan-soal/${kategori}/${level}`);
  };

  return (
    <div className="kategori-container">
      <h1 className="judul">Pilih Kategori & Level Soal</h1>
  
      <div className="kategori-grid">
        {Object.entries(DURASI_CONFIG).map(([kategori, levels]) => (
          <div key={kategori} className="kategori-card">
            <h2>{kategori.charAt(0).toUpperCase() + kategori.slice(1)}</h2>
            <div className="level-list">
              {Object.keys(levels).map((level) => (
                <button
                  key={level}
                  className="level-btn"
                  onClick={() => handleClick(kategori, level)}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
  
      <button className="back-btn" onClick={() => navigate("/")}>
        ← Kembali ke Beranda
      </button>
    </div>
  );
  }
  