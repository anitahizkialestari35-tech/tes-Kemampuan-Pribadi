import React from "react";

export default function HistoryList({ history }) {
  if (!history || history.length === 0) {
    return <p className="text-gray-500">Belum ada riwayat latihan.</p>;
  }

  return (
    <ul className="space-y-3">
      {history.map((item, idx) => (
        <li key={idx} className="p-3 border rounded-md shadow-sm bg-white">
          <div className="font-semibold">
            {item.kategori} - Level {item.level}
          </div>
          <div className="text-sm text-gray-600">
            Benar: {item.benar}, Salah: {item.salah}, Kosong: {item.tidakTerjawab}
          </div>
          <div className="text-xs text-gray-400">
            Selesai: {item.isFinished ? "Ya" : "Tidak"} | 
            Durasi: {item.duration}s
          </div>
          <div className="text-xs text-gray-400">📅 {new Date(item.timestamp).toLocaleString()}</div>
        </li>
      ))}
    </ul>
  );
}
