import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/user";
import { calculateSM2 } from "@/lib/sm2";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getUserId();
  const body = await request.json();
  const { cardId, quality } = body;

  if (!cardId || typeof cardId !== "string" || typeof quality !== "number" || !Number.isFinite(quality)) {
    return NextResponse.json(
      { error: "cardId (string) and quality (number) are required" },
      { status: 400 }
    );
  }

  const card = await prisma.card.findUnique({
    where: { id: cardId },
    select: { deckId: true },
  });

  if (!card) {
    return NextResponse.json({ error: "Card not found" }, { status: 404 });
  }

  const deckId = card.deckId;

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

  const wasLearnedBefore = existing && existing.repetitions > 0;
  const isLearnedNow = next.repetitions > 0;
  let learnedDiff = 0;
  if (!wasLearnedBefore && isLearnedNow) {
    learnedDiff = 1;
  } else if (wasLearnedBefore && !isLearnedNow) {
    learnedDiff = -1;
  }

  const cardsTotal = await prisma.card.count({ where: { deckId } });
  const existingProgress = await prisma.progress.findUnique({
    where: { userId_deckId: { userId, deckId } },
  });

  const currentLearned = existingProgress ? existingProgress.cardsLearned : 0;
  const newLearned = Math.max(0, Math.min(cardsTotal, currentLearned + learnedDiff));

  await prisma.progress.upsert({
    where: { userId_deckId: { userId, deckId } },
    create: {
      userId,
      deckId,
      cardsLearned: isLearnedNow ? 1 : 0,
      cardsTotal,
    },
    update: {
      cardsLearned: newLearned,
    },
  });

  return NextResponse.json(review);
}
