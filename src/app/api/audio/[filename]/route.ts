import { NextRequest, NextResponse } from "next/server";
import { readFileSync, existsSync } from "fs";
import { join } from "path";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  const { filename } = await params;

  if (!filename.match(/^[a-f0-9]{24}_(male|female|example)\.mp3$/)) {
    return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
  }

  const type = filename.includes("_example") ? "examples" : "phonetics";
  const filePath = join(process.cwd(), "data", "baolingo_audio", type, filename);

  if (!existsSync(filePath)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const buffer = readFileSync(filePath);
  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "audio/mpeg",
      "Content-Length": String(buffer.length),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
