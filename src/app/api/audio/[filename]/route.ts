import { NextRequest, NextResponse } from "next/server";
import { readFileSync, existsSync } from "fs";
import { basename, join } from "path";
import { isValidAudioFilename } from "@/lib/security";

function getSupabaseStorageBase(): string | null {
  if (process.env.SUPABASE_AUDIO_STORAGE_URL) {
    return process.env.SUPABASE_AUDIO_STORAGE_URL;
  }
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    const bucket = process.env.SUPABASE_AUDIO_BUCKET || "Audio";
    return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}`;
  }
  const dbUrl = process.env.DATABASE_URL || "";
  const match = dbUrl.match(/postgres\.([a-z0-9]+):/i);
  if (match) {
    const projectRef = match[1];
    const bucket = process.env.SUPABASE_AUDIO_BUCKET || "Audio";
    return `https://${projectRef}.supabase.co/storage/v1/object/public/${bucket}`;
  }
  return null;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  const { filename } = await params;

  if (!isValidAudioFilename(filename)) {
    return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
  }

  const type = filename.includes("_example") ? "examples" : "phonetics";
  const filePath = join(process.cwd(), "data", "baolingo_audio", type, basename(filename));

  // 1. Serve from local filesystem if present (e.g. in local development)
  if (existsSync(filePath)) {
    const buffer = readFileSync(filePath);
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": String(buffer.length),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }

  // 2. Redirect to Supabase Storage CDN on deployed environments
  const storageBase = getSupabaseStorageBase();
  if (storageBase) {
    const remoteUrl = `${storageBase}/${type}/${filename}`;
    return NextResponse.redirect(remoteUrl, {
      status: 307,
      headers: {
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }

  return NextResponse.json({ error: "Audio file not found" }, { status: 404 });
}
