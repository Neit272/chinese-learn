"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AudioPrefs {
  gender: "male" | "female";
  setGender: (g: "male" | "female") => void;
}

export const useAudioPrefs = create<AudioPrefs>()(
  persist(
    (set) => ({
      gender: "female",
      setGender: (g) => set({ gender: g }),
    }),
    { name: "audio-prefs" }
  )
);
