import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/user";
import { Practice } from "@/components/practice";

export const dynamic = "force-dynamic";

export default async function PracticePage({
  params,
  searchParams,
}: {
  params: Promise<{ deckId: string }>;
  searchParams: Promise<{ ids?: string }>;
}) {
  const { deckId } = await params;
  const { ids } = await searchParams;
  const userId = await getUserId();

  if (deckId === "today") {
    let reviewedCards = [];
    if (ids) {
      const targetIds = ids.split(",");
      reviewedCards = await prisma.card.findMany({
        where: {
          id: { in: targetIds },
        },
        orderBy: { chinese: "asc" },
      });
    } else {
      reviewedCards = await prisma.card.findMany({
        where: {
          reviews: {
            some: { userId },
          },
        },
        orderBy: { chinese: "asc" },
      });
    }

    // 2. Fetch some sample cards from any deck to be distractors (say up to 100 cards)
    const allCards = await prisma.card.findMany({
      take: 100,
    });

    return (
      <Practice
        deck={{
          id: "today",
          name: "Ôn tập tổng hợp",
          cards: reviewedCards,
        }}
        allCards={allCards}
      />
    );
  }

  const deck = await prisma.deck.findUnique({
    where: { id: deckId },
    include: {
      cards: {
        orderBy: { chinese: "asc" },
      },
    },
  });

  if (!deck) {
    notFound();
  }

  let reviewedCards = [];
  if (ids) {
    const targetIds = ids.split(",");
    reviewedCards = deck.cards.filter((c) => targetIds.includes(c.id));
  } else {
    // Get the IDs of cards that have been reviewed by this user
    const reviews = await prisma.review.findMany({
      where: {
        userId,
        cardId: { in: deck.cards.map((c) => c.id) },
      },
      select: { cardId: true },
    });
    const reviewedCardIds = new Set(reviews.map((r) => r.cardId));

    // Filter deck.cards to only reviewed ones for the quiz questions
    reviewedCards = deck.cards.filter((c) => reviewedCardIds.has(c.id));
  }

  return (
    <Practice
      deck={{
        id: deck.id,
        name: deck.name,
        cards: reviewedCards,
      }}
      allCards={deck.cards}
    />
  );
}
