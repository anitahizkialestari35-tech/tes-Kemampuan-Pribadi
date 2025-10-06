// frontend/src/hooks/useTimer.js
import { useEffect, useState, useRef, useCallback } from "react";

const API_BASE = "/api/timer"; // prefix backend

export default function useTimer(kategori, level, sessionId = null, pollInterval = 1000) {
  const [status, setStatus] = useState(null); // { remaining_seconds, is_running, ... }
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const pollRef = useRef(null);

  // --- Fetch status dari backend ---
  const fetchStatus = useCallback(async () => {
    try {
      const query = sessionId ? `?session_id=${encodeURIComponent(sessionId)}` : "";
      const res = await fetch(`${API_BASE}/status/${kategori}/${level}${query}`);
      if (!res.ok) throw new Error("Gagal fetch status timer");
      const data = await res.json();
      setStatus(data);
      setError(null);
    } catch (err) {
      console.error("[useTimer] fetchStatus error:", err);
      setError(err.message);
    }
  }, [kategori, level, sessionId]);

  // --- Start timer ---
  const start = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kategori, level, session_id: sessionId }),
      });
      if (!res.ok) throw new Error("Gagal memulai timer");
      await fetchStatus();
    } catch (err) {
      console.error("[useTimer] start error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [kategori, level, sessionId, fetchStatus]);

  // --- Stop timer ---
  const stop = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/stop`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kategori, level, session_id: sessionId }),
      });
      if (!res.ok) throw new Error("Gagal menghentikan timer");
      await fetchStatus();
    } catch (err) {
      console.error("[useTimer] stop error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [kategori, level, sessionId, fetchStatus]);

  // --- Reset timer ---
  const reset = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kategori, level, session_id: sessionId }),
      });
      if (!res.ok) throw new Error("Gagal mereset timer");
      await fetchStatus();
    } catch (err) {
      console.error("[useTimer] reset error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [kategori, level, sessionId, fetchStatus]);

  // --- Polling backend ---
  useEffect(() => {
    fetchStatus();
    pollRef.current = setInterval(fetchStatus, pollInterval);
    return () => clearInterval(pollRef.current);
  }, [fetchStatus, pollInterval]);

  return { status, loading, error, start, stop, reset, refresh: fetchStatus };
}
