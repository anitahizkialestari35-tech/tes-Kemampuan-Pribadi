// frontend/src/components/PembahasanBox.jsx
import React, { useState } from "react";


export default function PembahasanBox({ pembahasan }) {
  const [show, setShow] = useState(false);

  return (
    <div className="pembahasan-wrapper">
      {/* Tombol selalu ada */}
      <div className="pembahasan-action">
        <button 
          className="pembahasan-btn"
          onClick={() => setShow((prev) => !prev)}
        >
          {show ? "Sembunyikan Pembahasan" : "Tampilkan Pembahasan"}
        </button>
      </div>

      {/* Kotak pembahasan hanya muncul kalau show = true */}
      {show && (
        <div className="pembahasan-box">
          {pembahasan || "Pembahasan belum tersedia untuk soal ini."}
        </div>
      )}
    </div>
  );
}
