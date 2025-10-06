import { create } from "zustand";
import { persist } from "zustand/middleware";
import axios from "axios";

const API_BASE = "/api/history";

const useHistoryStore = create(
  persist(
    (set, get) => ({
      history: [],

      // ambil dari backend
      fetchHistory: async () => {
        try {
          const res = await axios.get(API_BASE + "/");
          set({ history: res.data });
        } catch (err) {
          console.error("Gagal ambil history:", err);
        }
      },

      // tambah manual (opsional, biasanya dipakai saat submit soal)
      addHistory: (record) => {
        const newHistory = [...get().history, record];
        set({ history: newHistory });
      },

      clearHistory: () => set({ history: [] }),
    }),
    {
      name: "user-history", // simpan ke localStorage supaya survive reload
    }
  )
);

export default useHistoryStore;
