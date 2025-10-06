import { create } from "zustand";
import { persist } from "zustand/middleware";

const API_BASE = "/api/soal";

const useSoalStore = create(
  persist(
    (set, get) => ({
      soalList: [],
      currentIndex: 0,
      current: null,
      progres: {
        total: 0,
        terjawab: 0,
        benar: 0,
        salah: 0,
      },
      loading: false,
      error: null,
      sessionId: null,
      kategori: null,
      level: null,

      // 🔹 Inisialisasi latihan
      initLatihan: async (kategori, level, sessionId) => {
        set({ loading: true, error: null, kategori, level, sessionId });
        try {
          const res = await fetch(`${API_BASE}/${kategori}/${level}`);
          if (!res.ok) throw new Error("Gagal mengambil soal");
          const data = await res.json();

          set({
            soalList: data.soal,
            currentIndex: 0,
            current: data.soal.length > 0 ? data.soal[0] : null,
            progres: {
              total: data.total,
              terjawab: 0,
              benar: 0,
              salah: 0,
            },
          });
        } catch (err) {
          console.error("initLatihan error:", err);
          set({ error: err.message });
        } finally {
          set({ loading: false });
        }
      },

      // 🔹 Jawab soal
      jawabSoal: (soalId, pilihan) => {
        const { soalList, currentIndex, progres } = get();
        const soal = soalList.find((s) => s.id === soalId);
        if (!soal) return;

        const benarJawaban = soal.kunci?.toUpperCase();
        let { benar, salah, terjawab } = progres;

        if (pilihan === benarJawaban) benar++;
        else salah++;
        terjawab++;

        // update progres + pindah soal
        const nextIndex =
          currentIndex + 1 < soalList.length ? currentIndex + 1 : currentIndex;

        set({
          progres: { ...progres, benar, salah, terjawab },
          currentIndex: nextIndex,
          current: soalList[nextIndex] || soal,
        });
      },

      // 🔹 Navigasi soal
      prevSoal: () => {
        const { currentIndex, soalList } = get();
        const prev = Math.max(0, currentIndex - 1);
        set({ currentIndex: prev, current: soalList[prev] });
      },
      nextSoal: () => {
        const { currentIndex, soalList } = get();
        const next = Math.min(soalList.length - 1, currentIndex + 1);
        set({ currentIndex: next, current: soalList[next] });
      },

      // 🔹 Reset store
      clearSoal: () =>
        set({
          soalList: [],
          currentIndex: 0,
          current: null,
          progres: { total: 0, terjawab: 0, benar: 0, salah: 0 },
          sessionId: null,
          kategori: null,
          level: null,
        }),
    }),
    {
      name: "soal-session", // persist ke localStorage
    }
  )
);

export default useSoalStore;
