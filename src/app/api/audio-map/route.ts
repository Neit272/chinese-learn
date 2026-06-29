import { NextResponse } from "next/server";
import { readFileSync, existsSync } from "fs";
import { join } from "path";

export async function GET() {
  const mapPath = join(process.cwd(), "data", "baolingo_audio", "word_audio_map.json");

  if (!existsSync(mapPath)) {
    return NextResponse.json({});
  }

  const raw = JSON.parse(readFileSync(mapPath, "utf-8"));

  // Simplify: just return { word: { male: filename, female: filename } }
  // which is exactly what's in word_audio_map.json already
  return NextResponse.json(raw, {
    headers: {
      "Cache-Control": "public, max-age=3600",
    },
  });
}
