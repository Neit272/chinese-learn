import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/user";
import { Container, Title, Text, Group } from "@mantine/core";
import { CardList } from "@/components/card-list";
import { BackButton, GroupActions, DeckBadge } from "@/components/deck-nav";
import dayjs from "dayjs";

export const dynamic = "force-dynamic";

export default async function DeckDetailPage({
  params,
}: {
  params: Promise<{ deckId: string }>;
}) {
  const { deckId } = await params;
  const userId = await getUserId();

  const deck = await prisma.deck.findUnique({
    where: { id: deckId },
    include: {
      cards: { orderBy: { chinese: "asc" } },
      _count: { select: { cards: true } },
    },
  });

  if (!deck) {
    notFound();
  }

  const startOfToday = dayjs().startOf("day").toDate();

  // Count of new vocab cards studied today (Review records created today)
  const newReviewsToday = await prisma.review.count({
    where: {
      userId,
      createdAt: { gte: startOfToday },
    },
  });

  // Count of new writing cards practiced today (WritingReview records created today)
  const newWritingToday = await prisma.writingReview.count({
    where: {
      userId,
      createdAt: { gte: startOfToday },
    },
  });

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { newCardLimit: true, writingLimit: true },
  });
  const newCardLimit = user?.newCardLimit ?? 20;
  const writingLimit = user?.writingLimit ?? 10;

  const isStudyDisabled = newReviewsToday >= newCardLimit;
  const isWritingDisabled = newWritingToday >= writingLimit;

  return (
    <Container size="sm" py="lg">
      <Group mb="md">
        <BackButton />
      </Group>

      <Group justify="space-between" align="flex-start" mb="xs">
        <div style={{ flex: 1 }}>
          <Title order={1} fz="xl">
            {deck.name}
          </Title>
          {deck.description && (
            <Text c="dimmed" size="sm">
              {deck.description}
            </Text>
          )}
        </div>
        {deck.hskLevel && <DeckBadge level={deck.hskLevel} />}
      </Group>

      <GroupActions
        deckId={deckId}
        isStudyDisabled={isStudyDisabled}
        isWritingDisabled={isWritingDisabled}
      />

      <Text size="sm" c="dimmed" mb="md">
        {deck._count.cards} thẻ
      </Text>

      <CardList cards={deck.cards} />
    </Container>
  );
}
