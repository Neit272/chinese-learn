"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AppSettings {
  amoledMode: boolean;
  setAmoledMode: (val: boolean) => void;
}

export const useAppSettings = create<AppSettings>()(
  persist(
    (set) => ({
      amoledMode: false,
      setAmoledMode: (val) => set({ amoledMode: val }),
    }),
    { name: "app-settings" }
  )
);
