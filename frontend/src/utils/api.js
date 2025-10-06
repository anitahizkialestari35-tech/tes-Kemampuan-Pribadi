
// src/utils/api.js
const API_BASE =
  import.meta.env.VITE_API_BASE_URL ||
  (window.location.hostname === "localhost"
    ? "http://localhost:8000"
    : window.location.origin);

export { API_BASE };  // 👉 supaya bisa dipakai const API_BASE = import...

/* ================== SOAL ================== */

/**
 * Ambil soal tes kecermatan (array soal langsung dari backend)
 */
export async function fetchSoal(kategori, level) {
  const res = await fetch(`${API_BASE}/api/soal/${kategori}/${level}`);
  if (!res.ok) throw new Error(`Gagal ambil soal: HTTP ${res.status}`);
  return res.json();
}

/* ================== TIMER ================== */

/**
 * Ambil status timer
 */
export async function fetchTimerStatus({ kategori, level, session_id }) {
  const url = session_id
    ? `${API_BASE}/api/timer/status/${kategori}/${level}/${session_id}`
    : `${API_BASE}/api/timer/status/${kategori}/${level}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Gagal ambil timer: HTTP ${res.status}`);
  return res.json();
}

/* ================== PROGRESS ================== */

/**
 * Ambil status progress
 */
export async function fetchProgressStatus({ kategori, level, session_id }) {
  const url = `${API_BASE}/api/progress/${kategori}/${level}/status/${session_id}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Gagal ambil progress: HTTP ${res.status}`);
  return res.json();
}

/**
 * Mulai progress baru
 */
export async function startProgress({ kategori, level, session_id }) {
  const url = `${API_BASE}/api/progress/${kategori}/${level}/start/${session_id}`;
  const res = await fetch(url, { method: "POST" });
  if (!res.ok) throw new Error(`Gagal start progress: HTTP ${res.status}`);
  return res.json();
}

/**
 * Update progress
 */
export async function updateProgress({ kategori, level, session_id, ...data }) {
  const url = `${API_BASE}/api/progress/${kategori}/${level}/update/${session_id}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(`Gagal update progress: HTTP ${res.status}`);
  return res.json();
}

/**
 * Reset progress
 */
export async function resetProgress({ kategori, level, session_id }) {
  const url = `${API_BASE}/api/progress/${kategori}/${level}/reset/${session_id}`;
  const res = await fetch(url, { method: "POST" });
  if (!res.ok) throw new Error(`Gagal reset progress: HTTP ${res.status}`);
  return res.json();
}

/* ================== HISTORY ================== */

/**
 * Simpan history hasil tes
 */
export async function addHistory({
  userId,
  sessionId,
  kategori,
  level,
  currentIndex,
  remaining,
  benar,
  salah,
  tidakTerjawab,
  isFinished,
  duration,
}) {
  const url = `${API_BASE}/api/history/add/${userId}/${sessionId}/${kategori}/${level}/${currentIndex}/${remaining}/${benar}/${salah}/${tidakTerjawab}/${isFinished}/${duration}`;
  const res = await fetch(url, { method: "POST" });
  if (!res.ok) throw new Error(`Gagal simpan history: HTTP ${res.status}`);
  return res.json();
}

/**
 * Ambil semua history user
 */
export async function fetchHistory(userId) {
  const url = `${API_BASE}/api/history/${userId}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Gagal ambil history: HTTP ${res.status}`);
  return res.json();
}

/**
 * Hapus history tertentu
 */
export async function deleteHistory(historyId) {
  const url = `${API_BASE}/api/history/delete/${historyId}`;
  const res = await fetch(url, { method: "DELETE" });
  if (!res.ok) throw new Error(`Gagal hapus history: HTTP ${res.status}`);
  return res.json();
}


