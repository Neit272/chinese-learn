import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET(request: NextRequest) {
  const char = request.nextUrl.searchParams.get("char");

  if (!char || char.length !== 1) {
    return NextResponse.json({ error: "Invalid character" }, { status: 400 });
  }

  const filePath = path.join(
    process.cwd(),
    "node_modules",
    "hanzi-writer-data",
    `${char}.json`
  );

  try {
    const content = fs.readFileSync(filePath, "utf-8");
    const data = JSON.parse(content);
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Character data not found" }, { status: 404 });
  }
}
