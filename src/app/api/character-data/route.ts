import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET(request: NextRequest) {
  const char = request.nextUrl.searchParams.get("char");

  if (!char || char.length !== 1) {
    return NextResponse.json({ error: "Invalid character" }, { status: 400 });
  }

  // 1. Try reading from local node_modules (local dev)
  const localFilePath = path.join(
    process.cwd(),
    "node_modules",
    "hanzi-writer-data",
    `${char}.json`
  );

  try {
    if (fs.existsSync(localFilePath)) {
      const content = fs.readFileSync(localFilePath, "utf-8");
      const data = JSON.parse(content);
      return NextResponse.json(data, {
        headers: {
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }
  } catch {
    // Continue to CDN fallback
  }

  // 2. Fetch from jsdelivr CDN fallback (Vercel Serverless environment)
  try {
    const cdnUrl = `https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/${encodeURIComponent(char)}.json`;
    const res = await fetch(cdnUrl);
    if (res.ok) {
      const data = await res.json();
      return NextResponse.json(data, {
        headers: {
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }
  } catch {
    // Return 404 below
  }

  return NextResponse.json({ error: "Character data not found" }, { status: 404 });
}
