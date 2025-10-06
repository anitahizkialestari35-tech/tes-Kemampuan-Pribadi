import { useState, useEffect, useCallback } from "react";

export default function useProgress(kategori, level) {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Start progress saat mount
  useEffect(() => {
    startProgress();
  }, [kategori, level]);

  // START progress
  const startProgress = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/progress/${kategori}/${level}/start`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Start gagal");
      const data = await res.json();
      setStatus(data);
      setError(null);
      return data;
    } catch (err) {
      console.error("startProgress error:", err);
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [kategori, level]);

  // REFRESH status
  const refreshStatus = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/progress/${kategori}/${level}/status`);
      if (!res.ok) throw new Error("Gagal ambil status");
      const data = await res.json();
      setStatus(data);
      setError(null);
      return data;
    } catch (err) {
      console.error("refreshStatus error:", err);
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [kategori, level]);

  // JAWAB soal (query string: pilihan, kunci)
  const jawab = useCallback(
    async (pilihan, kunci) => {
      try {
        setLoading(true);
        const res = await fetch(
          `/api/progress/${kategori}/${level}/jawab?pilihan=${pilihan}&kunci=${kunci}`,
          { method: "POST" }
        );
        if (!res.ok) throw new Error("Gagal kirim jawaban");
        const data = await res.json();
        setStatus(data);
        setError(null);
        return data;
      } catch (err) {
        console.error("jawab error:", err);
        setError(err.message);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [kategori, level]
  );

  return {
    status,
    loading,
    error,
    startProgress,
    refreshStatus,
    jawab,
  };
}
