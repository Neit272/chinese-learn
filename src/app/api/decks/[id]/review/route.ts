import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/user";
import { calculateSM2 } from "@/lib/sm2";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: deckId } = await params;
  const userId = await getUserId();
  const body = await request.json();
  const { cardId, quality } = body;

  if (!cardId || quality == null) {
    return NextResponse.json(
      { error: "cardId and quality are required" },
      { status: 400 }
    );
  }

  const existing = await prisma.review.findUnique({
    where: { cardId_userId: { cardId, userId } },
  });

  const prev = existing
    ? {
        ease: existing.ease,
        interval: existing.interval,
        repetitions: existing.repetitions,
        nextReview: existing.nextReview,
      }
    : { ease: 2.5, interval: 0, repetitions: 0, nextReview: new Date() };

  const next = calculateSM2(quality, prev);

  const review = await prisma.review.upsert({
    where: { cardId_userId: { cardId, userId } },
    create: {
      cardId,
      userId,
      ease: next.ease,
      interval: next.interval,
      repetitions: next.repetitions,
      nextReview: next.nextReview,
    },
    update: {
      ease: next.ease,
      interval: next.interval,
      repetitions: next.repetitions,
      nextReview: next.nextReview,
    },
  });

  await prisma.progress.upsert({
    where: { userId_deckId: { userId, deckId } },
    create: {
      userId,
      deckId,
      cardsLearned: quality >= 3 ? 1 : 0,
      cardsTotal: await prisma.card.count({ where: { deckId } }),
    },
    update: {
      cardsLearned: { increment: quality >= 3 ? 1 : 0 },
    },
  });

  return NextResponse.json(review);
}
