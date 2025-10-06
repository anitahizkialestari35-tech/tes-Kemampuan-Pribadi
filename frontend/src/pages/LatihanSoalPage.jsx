// frontend/src/pages/LatihanSoalPage.jsx
import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./LatihanSoalPage.css";
import useHistoryStore from "../store/useHistoryStore"; // 🆕 untuk simpan history ke zustand
import useResultStore from "../store/useResultStore.js";

import { API_BASE, fetchSoal, updateProgress, addHistory } from "../utils/api";



import useTimer from "../logic/useTimer";

import BackButton from "../components/BackButton";
import FinishMessage from "../components/FinishMessage";
import KategoriCard from "../components/KategoriCard";
import PilihanJawaban from "../components/PilihanJawaban";
import ProgressBar from "../components/ProgressBar.jsx";
import RiwayatTable from "../components/RiwayatTable";
import SoalDisplay from "../components/SoalDisplay";
import PembahasanBox from "../components/PembahasanBox.jsx";


/** Fallback durasi (detik) — backend kasih menit, jadi harus dikali 60 */
const DURASI_CONFIG = {
  silogisme: {
    "10": 9 * 60, "20": 18 * 60, "30": 27 * 60, "40": 36 * 60, // 🆕 kalikan menit * 60
    "50": 45 * 60, "60": 54 * 60, "70": 60 * 60, "80": 70 * 60, "90": 80 * 60
  },
  analitis: {
    "10": 9 * 60, "20": 18 * 60, "30": 27 * 60, "40": 36 * 60,
    "50": 45 * 60, "60": 54 * 60, "70": 60 * 60, "80": 70 * 60, "90": 80 * 60
  }
}; // 🆕 konsisten detik
;

function uuid() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export default function LatihanSoalPage() {
  const navigate = useNavigate();
  

  // --- Ambil & validasi parameter URL ---
const { kategori: rawKategori, level: rawLevel } = useParams();



  const validKategori = ["silogisme", "analitis"];
  const validLevel = ["10", "20", "30", "40", "50", "60", "70", "80", "90"];

  const kategori = validKategori.includes(rawKategori) ? rawKategori : "silogisme"; // 🆕 fallback ke silogisme (bukan angka)
  const level = validLevel.includes(rawLevel) ? rawLevel : "10"; // 🆕 fallback default ke 10

  
  // --- Session ID (dipakai timer & progress backend) ---
  const [sessionId] = useState(() => {
    const existing = localStorage.getItem("session_id");
    const sid = existing || uuid();
    localStorage.setItem("session_id", sid);
    return sid;
  });

  // --- State utama ---
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [soalList, setSoalList] = useState([]); // array of soal
  const [currentIndex, setCurrentIndex] = useState(0);

 // Timer/progress
 const defaultDurasi = DURASI_CONFIG[kategori]?.[level] ?? 600; // 🆕 fallback 600 detik (10 menit)
 const [duration, setDuration] = useState(defaultDurasi);
 const [remaining, setRemaining] = useState(defaultDurasi);
 const pollRef = useRef(null);

 function normalizeSoalPayload(payload) {
  const raw = payload?.soal ?? payload;

  // backend selalu kasih array of object → kita pastikan tetap array
  if (!Array.isArray(raw)) return [];

  return raw.map((s) => ({
    // ID/nomor soal
    id: s.id ?? null,

    // soal harus string, bukan array
    teks_soal: typeof s.teks_soal === "string" ? s.teks_soal : "",

    // pilihan biarkan dalam bentuk object {A: "...", B: "..."}
    pilihan:
      s.pilihan && typeof s.pilihan === "object"
        ? s.pilihan
        : {},

    // jawaban benar, konsisten pakai key ("A", "B", dst)
    jawaban: s.jawaban_benar ?? s.jawaban ?? null,

    // 🆕 tambahkan pembahasan
    pembahasan: s.pembahasan ?? "",
  }));
}

// --- Pagination --- 
const PaginationSoal = ({ totalSoal, currentSoal, onChange }) => {
  return (
    <div className="pagination-container">
      {Array.from({ length: totalSoal }, (_, i) => (
        <button
          key={i + 1}
          className={`soal-btn ${currentSoal === i ? "active" : ""}`}
          onClick={() => onChange(i)}
        >
          {i + 1}
        </button>
      ))}
    </div>
  );
};



// --- API: start progress ---
const startProgress = useCallback(async () => {
try {
await fetch(`${API_BASE}/api/progress/${kategori}/${level}/start/${sessionId}`, {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({}), // body kosong
});
console.log("✅ startProgress sukses");
} catch (e) {
console.warn("⚠️ progress/start gagal:", e);
}
}, [API_BASE, kategori, level, sessionId]);

useEffect(() => {
let cancelled = false;

const fetchSoal = async () => {
try {
setLoading(true);
setError("");
setSoalList([]);

// 🔄 Ambil soal dari backend
const res = await fetch(`${API_BASE}/api/soal/${kategori}/${level}`);
if (!res.ok) throw new Error("Gagal ambil soal");
const data = await res.json();

if (cancelled) return;

// ✅ Normalisasi soal (karena backend bisa return dict atau list)
const parsedSoal = normalizeSoalPayload(data);
setSoalList(parsedSoal);

// sesudah (perbaikan: backend kirim menit → konversi ke detik)
const durFromBackend = data?.timer ?? defaultDurasi;
const totalDur =
  typeof durFromBackend === "number"
    ? durFromBackend * 60   // ⬅️ konversi menit ke detik
    : defaultDurasi;
    
setDuration(totalDur);
setRemaining(totalDur);

// 🆕 start progress setelah soal berhasil di-load
await startProgress();

// 🆕 start timer (opsional)
try {
 await fetch(
   `${API_BASE}/api/timer/start/${encodeURIComponent(kategori)}/${encodeURIComponent(level)}/${encodeURIComponent(sessionId)}`,
   { method: "POST" }
 );
} catch (e) {
 console.warn("⚠️ start timer gagal (mungkin sudah berjalan):", e);
}

console.log("✅ Soal ter-load:", {
 jumlah: parsedSoal.length,
 durasi: totalDur,
});
} catch (err) {
if (!cancelled) {
 console.error("❌ Error load:", err);
 setError(err?.message || "Terjadi kesalahan saat memuat soal.");
}
} finally {
if (!cancelled) setLoading(false);
}
};

fetchSoal();
return () => {
cancelled = true;
};
}, [kategori, level, sessionId, startProgress]);

  // --- Polling timer backend tiap 1 detik untuk sinkron remaining time ---
  useEffect(() => {
    if (loading) return;

    async function poll() {
      try {
       const res = await fetch(
         `${API_BASE}/api/timer/status/${encodeURIComponent(kategori)}/${encodeURIComponent(level)}/${encodeURIComponent(sessionId)}`
       );
       
        
        if (res.ok) {
          const data = await res.json();
          if (typeof data?.remaining_seconds === "number") {
            setRemaining(Math.max(0, Math.floor(data.remaining_seconds)));
          }
        }
      } catch (e) {
        // kalau gagal polling, diamkan saja; FE tetap pakai nilai terakhir
      }
    }

    poll(); // initial
    pollRef.current = setInterval(poll, 1000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
      pollRef.current = null;
    };
  }, [loading, kategori, level, sessionId]);

  // --- Progress percentage (berdasarkan duration yang kita pegang) ---
  const progressPct = useMemo(() => {
    if (!duration || duration <= 0) return 0;
    const used = Math.max(0, duration - remaining);
    return Math.min(100, Math.round((used / duration) * 100));
  }, [duration, remaining]);


  // Flag selesai
  const [isFinished, setIsFinished] = useState(false);
  const finishedRef = useRef(false); // guard supaya hanya sekali

 
  // --- Handler jawaban (optional update progress ke backend) ---
  const [benar, setBenar] = useState(0);
  const [salah, setSalah] = useState(0);
  const tidakTerjawab = useMemo(() => {
    if (isFinished) {
      // setelah latihan selesai, hitung normal
      return soalList.length - (benar + salah);
    }
    // saat latihan masih berjalan, soal aktif jangan dihitung belum terjawab
    return soalList.length - (benar + salah + 1);
  }, [soalList.length, benar, salah, isFinished]);
  


  
 // Zustand store
 const { setResult } = useResultStore();
const addHistory = useHistoryStore((state) => state.addHistory);


  // Reset skor ketika ganti kategori/level
  useEffect(() => {
    setBenar(0);
    setSalah(0);
  }, [kategori, level]);

  // --- API: update progress ---
async function kirimUpdateProgress({ isSelesai = 0, benar, salah, tidakTerjawab }) {
try {
await fetch(`${API_BASE}/api/progress/${kategori}/${level}/update/${sessionId}`, {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({
 selesai: isSelesai,
 benar,
 salah,
 waktu_digunakan: duration - remaining, // hitung waktu terpakai
}),
});
} catch (e) {
console.warn("⚠️ progress/update gagal:", e);
}
}

  // --- API: simpan history ---
  async function simpanHistory({
    user_id = "guest",
    session_id,
    kategori,
    level,
    currentIndex,
    remaining,
    benar,
    salah,
    tidakTerjawab, // <- wajib sekarang
    isFinished,
    duration,
  }) {
    try {
      // pastikan totalSoal sesuai jumlah soal actual
      const totalSoal = soalList.length;
  
      const url = `${API_BASE}/api/history/add/${
        encodeURIComponent(user_id)
      }/${encodeURIComponent(session_id)}/${encodeURIComponent(kategori)}/${encodeURIComponent(level)}/${currentIndex}/${remaining}/${benar}/${salah}/${tidakTerjawab}/${totalSoal}/${isFinished ? 1 : 0}/${duration}`;
  
      const response = await fetch(url, { method: "POST" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      console.log("✅ History tersimpan ke backend:", data);
    } catch (error) {
      console.warn("⚠️ simpanHistory fallback ke local:", error);
      addHistory({
        user_id: user_id || "guest",
        session_id,
        kategori,
        level,
        currentIndex,
        remaining,
        benar,
        salah,
        tidakTerjawab,
        isFinished,
        duration,
        id: Date.now(),
        offline: true,
      });
    }
  }
  
  // --- Fungsi akhiri latihan ---
const finishLatihan = useCallback(
  async (override) => {
    if (finishedRef.current) return;
    finishedRef.current = true;

    
    const hasil = {
      kategori,
      level,
      totalSoal: soalList.length,
      durasi: duration,
      benar: override?.benar ?? benar,
      salah: override?.salah ?? salah,
      tidakTerjawab, // ← langsung pakai hasil useMemo
    };

    // --- Update progress terakhir ke backend ---
    kirimUpdateProgress({
      isSelesai: 1,
      benar: hasil.benar,
      salah: hasil.salah,
      tidakTerjawab: hasil.tidakTerjawab,
    });

    // --- Simpan ke history backend / fallback local ---
    await simpanHistory({
      kategori,
      level,
      session_id: sessionId,
      currentIndex: soalList.length,
      remaining,
      benar: hasil.benar,
      salah: hasil.salah,
      tidakTerjawab: hasil.tidakTerjawab,
      isFinished: true,
      duration,
    });

    // --- Simpan hasil ke zustand (untuk Result Page) ---
    setResult(hasil);
    setIsFinished(true);
  },
  [benar, salah, soalList, kategori, level, duration, sessionId, setResult]
);

  // --- Handler jawab soal ---
  const handleJawab = (pilihan) => {
    if (!soalList.length || remaining <= 0 || isFinished) return;

   
    const isCorrect = pilihan === current.jawaban;

    const nextBenar = isCorrect ? benar + 1 : benar;
    const nextSalah = !isCorrect ? salah + 1 : salah;
    const nextIndex = currentIndex + 1;

    setBenar(nextBenar);
    setSalah(nextSalah);

    if (nextIndex < soalList.length && remaining > 0) {
      setCurrentIndex(nextIndex);

      kirimUpdateProgress({
        isSelesai: 0,
        benar: nextBenar,
        salah: nextSalah,
        tidakTerjawab,
      });

      simpanHistory({
        kategori,
        level,
        session_id: sessionId,
        soalList,
        currentIndex: nextIndex,
        remaining,
        benar: nextBenar,
        salah: nextSalah,
        tidakTerjawab,
        isFinished: false,
        duration,
      });
    } else {
      // soal habis → akhiri
      finishLatihan({ benar: nextBenar, salah: nextSalah, tidakTerjawab });
    }
  };

 // --- Timer countdown ---
useEffect(() => {
  if (!soalList.length || isFinished) return;

  const interval = setInterval(() => {
    setRemaining((prev) => {
      if (prev <= 1) {
        clearInterval(interval);
        finishLatihan({ benar, salah, tidakTerjawab });
        return 0;
      }

      // ✅ langsung simpan progress tanpa setTidakTerjawab
      simpanHistory({
        kategori,
        level,
        session_id: sessionId,
        soalList,
        currentIndex,
        remaining: prev - 1,
        benar,
        salah,
        tidakTerjawab, // computed
        isFinished: false,
        duration,
      });

      kirimUpdateProgress({
        isSelesai: 0,
        benar,
        salah,
        tidakTerjawab, // computed
      });

      return prev - 1;
    });
  }, 1000);

  return () => clearInterval(interval);
}, [soalList, isFinished, duration, benar, salah, currentIndex, tidakTerjawab]);

  
 // --- Snapshot awal ---
useEffect(() => {
  if (soalList.length > 0) {
    const awalTidakTerjawab = Math.max(0, soalList.length - (benar + salah));
    simpanHistory({
      kategori,
      level,
      session_id: sessionId,
      currentIndex: 0,
      remaining,
      benar: 0,
      salah: 0,
      tidakTerjawab: awalTidakTerjawab, // <-- perbaikan di sini
      isFinished: false,
      duration,
    });
  }
}, [soalList]); // tetap trigger saat soalList berubah

  
  

  // --- Navigate otomatis setelah selesai ---
  useEffect(() => {
    if (isFinished) {
      console.log("HASIL AKHIR:", { benar, salah, tidakTerjawab });
      navigate("/result");
    }
  }, [isFinished]);
  


  // --- UI ---
if (loading) {
  return (
    <div className="loading-container">
      <div className="loading-spinner"></div>
      <p className="loading-text">Memuat soal...</p>
    </div>
  );
}

if (error) {
  return (
    <div className="error-container">
      <p className="error-message">Gagal memuat: {error}</p>
      <button className="back-btn" onClick={() => navigate("/")}>
        ← Kembali ke Kategori
      </button>
    </div>
  );
}

const total = soalList.length;
const current = soalList[currentIndex];


// NEW: fungsi format detik -> "HH:MM:SS"
function formatHMS(seconds) {
  // pastikan integer dan non-negatif
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}


return (
  <div className="latihan-container">
    {/* Header */}
    <div className="latihan-header">
      <div className="header-info">
        <span className="kategori-icon">📘</span>
        <span>{kategori} | Soal {currentIndex + 1} / {total}</span>
      </div>
      <div className="latihan-timer">
  {formatHMS(remaining)}
      </div>
    </div>

    {/* Soal */}
    <div className="soal-container">
      <div className="soal-title">Soal nomor {currentIndex + 1}</div>
      <div className="soal-box">{current?.teks_soal}</div>
    </div>

    {/* Pilihan */}
    <div className="pilihan-container">
      <div className="pilihan-title">Pilih jawaban berikut :</div>
      <div className="pilihan-list">
        {Object.entries(current?.pilihan ?? {}).map(([key, value]) => (
          <button
            key={key}
            className={`pilihan-button ${remaining <= 0 ? "disabled" : ""}`}
            onClick={() => remaining > 0 && handleJawab(key)}
            disabled={remaining <= 0}
          >
            <b>{key}.</b> {value}
          </button>
        ))}
      </div>
    </div>
    <PembahasanBox pembahasan={current?.pembahasan} />


    
    {/* Footer */}
    <div className="latihan-footer">
      <button className="back-btn kecil" onClick={() => navigate("/")}>
        ← Kembali
      </button>
      
      
       
        {/* Pagination soal */}
<PaginationSoal
  totalSoal={soalList.length}
  currentSoal={currentIndex}
  onChange={setCurrentIndex}
/>
    </div>
  </div>
);
}



