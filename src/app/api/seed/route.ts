import { NextResponse } from "next/server";

export async function POST() {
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
