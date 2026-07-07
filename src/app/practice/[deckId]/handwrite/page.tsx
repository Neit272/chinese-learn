import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/user";
import { HandwritePractice } from "@/components/handwrite-practice";
import dayjs from "dayjs";

export const dynamic = "force-dynamic";

export default async function HandwritePage({
  params,
}: {
  params: Promise<{ deckId: string }>;
}) {
  const { deckId } = await params;
  const userId = await getUserId();

  const deck = await prisma.deck.findUnique({
    where: { id: deckId },
    select: { id: true, name: true },
  });

  if (!deck) {
    notFound();
  }

  const startOfToday = dayjs().startOf("day").toDate();

  // Count how many new writing cards have been practiced today
  const newWritingToday = await prisma.writingReview.count({
    where: {
      userId,
      createdAt: { gte: startOfToday },
    },
  });

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { writingLimit: true },
  });
  const writingLimit = user?.writingLimit ?? 10;

  const isWritingLimitReached = newWritingToday >= writingLimit;

  let practiceCards = [];
  if (!isWritingLimitReached) {
    // Load unwritten cards (new characters to learn to write)
    practiceCards = await prisma.card.findMany({
      where: {
        deckId,
        writingReviews: {
          none: { userId },
        },
      },
      orderBy: { chinese: "asc" },
      take: Math.max(0, writingLimit - newWritingToday),
    });
  } else {
    // Load already written cards for review
    practiceCards = await prisma.card.findMany({
      where: {
        deckId,
        writingReviews: {
          some: { userId },
        },
      },
      orderBy: { chinese: "asc" },
    });
  }

  // Fallback to loading all cards if we have 0 new cards to study and limit isn't reached yet
  if (practiceCards.length === 0 && !isWritingLimitReached) {
    practiceCards = await prisma.card.findMany({
      where: { deckId },
      orderBy: { chinese: "asc" },
    });
  }

  return (
    <HandwritePractice
      deck={{
        id: deck.id,
        name: deck.name,
        cards: practiceCards,
      }}
      isLimitReached={isWritingLimitReached}
    />
  );
}
