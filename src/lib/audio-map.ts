import { readFileSync, existsSync } from "fs";
import { join } from "path";

const audioMapPath = join(process.cwd(), "data", "baolingo_audio", "word_audio_map.json");

interface AudioMap {
  [word: string]: {
    male?: string;
    female?: string;
  };
}

let audioMapCache: AudioMap | null = null;

export function getAudioMap(): AudioMap {
  if (audioMapCache) return audioMapCache;
  if (existsSync(audioMapPath)) {
    audioMapCache = JSON.parse(readFileSync(audioMapPath, "utf-8"));
  } else {
    audioMapCache = {};
  }
  return audioMapCache!;
}

export function getAudioPath(word: string, gender: "male" | "female" = "male"): string | null {
  const map = getAudioMap();
  const entry = map[word];
  if (!entry) return null;
  const filename = entry[gender];
  if (!filename) return null;
  return `/api/audio/${filename}`;
}
