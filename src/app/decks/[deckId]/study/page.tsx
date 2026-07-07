import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/user";
import { StudySession } from "@/components/study-session";
import dayjs from "dayjs";

export const dynamic = "force-dynamic";

export default async function StudyPage({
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

  // Count how many new cards have been learned today
  const newReviewsToday = await prisma.review.count({
    where: {
      userId,
      createdAt: { gte: startOfToday },
    },
  });

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { newCardLimit: true },
  });
  const newCardLimit = user?.newCardLimit ?? 20;

  const remainingNewCards = Math.max(0, newCardLimit - newReviewsToday);

  let studyCards;
  let isReviewMode;

  if (remainingNewCards > 0) {
    // Load new cards (no Review record)
    studyCards = await prisma.card.findMany({
      where: { deckId, reviews: { none: { userId } } },
      orderBy: { createdAt: "asc" },
      take: remainingNewCards,
    });
    isReviewMode = false;
  } else {
    // Limit reached — load all studied cards for review (no SM-2 update)
    studyCards = await prisma.card.findMany({
      where: {
        deckId,
        reviews: { some: { userId } },
      },
      orderBy: { createdAt: "asc" },
    });
    isReviewMode = true;
  }

  const totalInDeck = await prisma.card.count({ where: { deckId } });

  // Check if user has ever studied this deck (for first-time guide)
  const hasStudiedDeck = await prisma.review.findFirst({
    where: { userId, card: { deckId } },
    select: { id: true },
  });
  const showGuide = !hasStudiedDeck;

  return (
    <StudySession
      deck={{ ...deck, cards: studyCards }}
      meta={{ dueCount: 0, newCount: studyCards.length, totalInDeck }}
      isReviewMode={isReviewMode}
      showGuide={showGuide}
    />
  );
}
