// src/pages/ResultPage.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import useResultStore from "../store/useResultStore";
import "./ResultPage.css";
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

export default function ResultPage() {
  const navigate = useNavigate();
  const result = useResultStore((s) => s.result);

  if (!result) {
    return (
      <div className="result-container">
        <h2>Hasil tidak tersedia</h2>
        <button onClick={() => navigate("/")}>← Kembali ke Beranda</button>
      </div>
    );
  }

  const { benar, salah, tidakTerjawab, totalSoal, durasi, kategori, level } = result;
const skor = totalSoal > 0 ? Math.round((benar / totalSoal) * 100) : 0;

const data = [
  { name: "Benar", value: benar },
  { name: "Salah", value: salah },
  { name: "Tidak Dijawab", value: tidakTerjawab }, // ✅ perbaikan
];

  const COLORS = ["#28a745", "#dc3545", "#6c757d"];

  return (
    <div className="result-container">
      <h1>Hasil Latihan</h1>
      <p>
        Kategori: <b>{kategori}</b> | Level: <b>{level}</b>
      </p>

      <div className="result-summary">
        <div className="summary-box benar">✅ Benar: {benar}</div>
        <div className="summary-box salah">❌ Salah: {salah}</div>
        <div className="summary-box tidak">⏸ tidakTerjawab : {tidakTerjawab}</div>
        <p>Total Soal: {totalSoal}</p>

</div>
      

<div className="score-box">
<h2>Skor Akhir: {skor}</h2>
<p>Total Soal: {totalSoal}</p> {/* ✅ ganti total → totalSoal */}
<p>Waktu digunakan: {durasi} detik</p>
</div>


      <div className="chart-box">
        <PieChart width={320} height={240}>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) =>
              `${name} ${(percent * 100).toFixed(0)}%`
            }
            outerRadius={90}
            dataKey="value"
          >
            {data.map((entry, i) => (
              <Cell key={`cell-${i}`} fill={COLORS[i]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </div>

      <div className="result-actions">
        <button onClick={() => navigate("/kategori")}>← Kategori</button>
        <button onClick={() => navigate("/history")}>📜 Lihat Riwayat</button>
        <button onClick={() => navigate(`/latihan-soal/${kategori}/${level}`)}>
          🔄 Ulangi Tes
        </button>
      </div>
    </div>
        
  );
}
