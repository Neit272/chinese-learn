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

  const speakFallback = useCallback((text: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "zh-CN";
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  const playWord = useCallback(
    (word: string, override?: "male" | "female") => {
      const g = override ?? gender;
      const entry = audioMap[word];
      const filename = entry?.[g] || entry?.female || entry?.male;

      if (filename) {
        const url = `/api/audio/${filename}`;
        if (audioRef.current) {
          audioRef.current.pause();
        }
        const audio = new Audio(url);
        audioRef.current = audio;
        audio.play().catch(() => {
          // If network / 404 error on MP3, fallback to browser SpeechSynthesis
          speakFallback(word);
        });
      } else {
        // Direct fallback when word is not mapped
        speakFallback(word);
      }
    },
    [audioMap, gender, speakFallback]
  );

  return { playWord, hasAudio: true };
}
