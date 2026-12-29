import { NextResponse } from "next/server";
import { isSeedAuthorized } from "@/lib/security";

export async function POST(request: Request) {
  if (!isSeedAuthorized(request)) {
    return NextResponse.json(
      { success: false, error: "Forbidden: seeding is disabled or unauthorized" },
      { status: 403 }
    );
  }

  try {
    const { execSync } = await import("child_process");
    execSync("npx tsx prisma/seed.ts", {
      cwd: process.cwd(),
      stdio: "pipe",
      timeout: 300000,
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Seed failed:", error);
    return NextResponse.json(
      { success: false, error: "Seed failed" },
      { status: 500 }
    );
  }
}
