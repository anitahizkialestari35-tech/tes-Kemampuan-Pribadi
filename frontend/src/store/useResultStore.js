// store/useResultStore.js
import { create } from "zustand";
import { persist } from "zustand/middleware";

const useResultStore = create(
  persist(
    (set) => ({
      result: null, // hasil latihan terakhir
      setResult: (data) => set({ result: data }),
      clearResult: () => set({ result: null }),
    }),
    {
      name: "latihan-result", // key untuk localStorage
      getStorage: () => localStorage, 
      // kalau mau sessionStorage tinggal ganti:
      // getStorage: () => sessionStorage,
    }
  )
);

export default useResultStore;
