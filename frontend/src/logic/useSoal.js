// frontend/src/hooks/useSoal.js
import { useState, useEffect, useCallback } from "react";

const API_BASE = "/api/soal";

export default function useSoal(kategori, level, sessionId) {
  const [soalList, setSoalList] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [current, setCurrent] = useState(null);
  const [progres, setProgres] = useState({
    total_soal: 0,
    sudah_jawab: 0,
    benar: 0,
    salah: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // FETCH soal
  const fetchSoal = useCallback(async () => {
    if (!kategori || !level || !sessionId) return;
    try {
      setLoading(true);
      const res = await fetch(
        `${API_BASE}?kategori=${encodeURIComponent(kategori)}&level=${encodeURIComponent(
          level
        )}&session_id=${encodeURIComponent(sessionId)}`
      );
      if (!res.ok) throw new Error("Gagal mengambil soal");
      const data = await res.json();
      setSoalList(Array.isArray(data.soal) ? data.soal : []);
      setCurrentIndex(0);
      setCurrent(data.soal && data.soal.length > 0 ? data.soal[0] : null);
      setError(null);
    } catch (err) {
      console.error("fetchSoal error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [kategori, level, sessionId]);

  // FETCH progres
  const fetchProgres = useCallback(async () => {
    if (!kategori || !level || !sessionId) return;
    try {
      const res = await fetch(
        `${API_BASE}/progres?kategori=${encodeURIComponent(kategori)}&level=${encodeURIComponent(
          level
        )}&session_id=${encodeURIComponent(sessionId)}`
      );
      if (!res.ok) throw new Error("Gagal mengambil progres");
      const data = await res.json();
      setProgres(data);
    } catch (err) {
      console.error("fetchProgres error:", err);
    }
  }, [kategori, level, sessionId]);

  // Jawab soal
  const jawabSoal = useCallback(
    async (jawaban_user) => {
      if (!current) return;
      setLoading(true);
      try {
        const body = {
          session_id: sessionId,
          kategori,
          level,
          soal_id: current.id,
          jawaban_user,
        };
        const res = await fetch(`${API_BASE}/jawab`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error("Gagal mengirim jawaban");
        const data = await res.json();
        setProgres(data.progres);

        // pindah ke soal berikutnya
        setCurrentIndex((prev) => {
          const next = prev + 1;
          if (next < soalList.length) {
            setCurrent(soalList[next]);
            return next;
          }
          return prev; // kalau sudah habis
        });
      } catch (err) {
        console.error("jawabSoal error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [current, kategori, level, sessionId, soalList]
  );

  // Navigasi soal
  const prevSoal = useCallback(() => {
    setCurrentIndex((i) => {
      const prev = Math.max(0, i - 1);
      setCurrent(soalList[prev] || null);
      return prev;
    });
  }, [soalList]);

  const nextSoal = useCallback(() => {
    setCurrentIndex((i) => {
      const next = Math.min(soalList.length - 1, i + 1);
      setCurrent(soalList[next] || null);
      return next;
    });
  }, [soalList]);

  // Ambil soal & progres pertama kali
  useEffect(() => {
    fetchSoal();
    fetchProgres();
  }, [fetchSoal, fetchProgres]);

  return {
    soalList,
    current,
    currentIndex,
    progres,
    loading,
    error,
    jawabSoal,
    prevSoal,
    nextSoal,
    refreshSoal: fetchSoal,
    refreshProgres: fetchProgres,
  };
}
