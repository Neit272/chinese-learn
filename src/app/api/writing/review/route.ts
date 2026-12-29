import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/user";

export async function POST(req: Request) {
  const userId = await getUserId();
  const { cardId } = await req.json();

  if (!cardId || typeof cardId !== "string") {
    return NextResponse.json({ error: "cardId must be a non-empty string" }, { status: 400 });
  }

  const card = await prisma.card.findUnique({ where: { id: cardId }, select: { id: true } });
  if (!card) {
    return NextResponse.json({ error: "Card not found" }, { status: 404 });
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
