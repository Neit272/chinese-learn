"use client";

import { useCallback, useRef, useEffect, useState } from "react";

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

  useEffect(() => {
    loadAudioMap().then(setAudioMap);
  }, []);

  const playWord = useCallback(
    (word: string, gender: "male" | "female" = "female") => {
      const entry = audioMap[word];
      const filename = entry?.[gender];
      if (filename) {
        const url = `/api/audio/${filename}`;
        if (audioRef.current) {
          audioRef.current.pause();
        }
        audioRef.current = new Audio(url);
        audioRef.current.play().catch(() => {});
      }
    },
    [audioMap]
  );

  return { playWord, hasAudio: Object.keys(audioMap).length > 0 };
}
