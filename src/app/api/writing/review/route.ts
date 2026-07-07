import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/user";

export async function POST(req: Request) {
  const userId = await getUserId();
  const { cardId } = await req.json();

  if (!cardId) {
    return NextResponse.json({ error: "cardId is required" }, { status: 400 });
  }

  // Record that the user completed writing this card
  const writingReview = await prisma.writingReview.upsert({
    where: {
      cardId_userId: { cardId, userId },
    },
    create: {
      cardId,
      userId,
    },
    update: {
      updatedAt: new Date(),
    },
  });

  return NextResponse.json({ success: true, writingReview });
}
