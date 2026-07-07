import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/user";
import { StudySession } from "@/components/study-session";

export const dynamic = "force-dynamic";

export default async function TodayStudyPage() {
  const userId = await getUserId();

  // Find all cards due for review across all decks
  const dueCards = await prisma.card.findMany({
    where: {
      reviews: {
        some: {
          userId,
          nextReview: { lte: new Date() },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  const deck = {
    id: "today",
    name: "Ôn tập tổng hợp",
    cards: dueCards,
  };

  return (
    <StudySession
      deck={deck}
      meta={{
        dueCount: dueCards.length,
        newCount: 0,
        totalInDeck: dueCards.length,
      }}
    />
  );
}
