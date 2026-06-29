"use client";

import { useCallback, useRef, useEffect, useState } from "react";
import { useAudioPrefs } from "@/hooks/use-audio-prefs";

interface AudioMap {
  [word: string]: { male: string; female: string };
}

let audioMapPromise: Promise<AudioMap> | null = null;

function loadAudioMap(): Promise<AudioMap> {
  if (!audioMapPromise) {
    audioMapPromise = fetch("/api/audio-map")
      .then((r) => r.json())
      .catch(() => ({}));
  }
  return audioMapPromise;
}

export function useAudio() {
  const [audioMap, setAudioMap] = useState<AudioMap>({});
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const gender = useAudioPrefs((s) => s.gender);

  useEffect(() => {
    loadAudioMap().then(setAudioMap);
  }, []);

  const playWord = useCallback(
    (word: string, override?: "male" | "female") => {
      const g = override ?? gender;
      const entry = audioMap[word];
      const filename = entry?.[g];
      if (filename) {
        const url = `/api/audio/${filename}`;
        if (audioRef.current) {
          audioRef.current.pause();
        }
        audioRef.current = new Audio(url);
        audioRef.current.play().catch(() => {});
      }
    },
    [audioMap, gender]
  );

  return { playWord, hasAudio: Object.keys(audioMap).length > 0 };
}
