import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/user";

export async function POST(request: Request) {
  try {
    const userId = await getUserId();
    const body = await request.json();
    const { name, newCardLimit, writingLimit } = body;

    if (name === undefined || newCardLimit === undefined) {
      return NextResponse.json(
        { error: "name and newCardLimit are required" },
        { status: 400 }
      );
    }

    const parsedLimit = Number(newCardLimit);
    if (!Number.isFinite(parsedLimit)) {
      return NextResponse.json(
        { error: "newCardLimit must be a finite number" },
        { status: 400 }
      );
    }
    const limit = Math.max(1, Math.min(100, Math.round(parsedLimit)));
    let wLimit: number | undefined;
    if (writingLimit !== undefined) {
      const parsedWLimit = Number(writingLimit);
      if (!Number.isFinite(parsedWLimit)) {
        return NextResponse.json(
          { error: "writingLimit must be a finite number" },
          { status: 400 }
        );
      }
      wLimit = Math.max(1, Math.min(100, Math.round(parsedWLimit)));
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        name: String(name).trim() || "Người dùng",
        newCardLimit: limit,
        ...(wLimit !== undefined && { writingLimit: wLimit }),
      },
    });

    return NextResponse.json(user);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to update settings" },
      { status: 500 }
    );
  }
}
