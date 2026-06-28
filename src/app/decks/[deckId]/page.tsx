import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Container, Title, Text, Group, TextInput } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";
import { CardList } from "@/components/card-list";
import { BackButton, GroupActions, DeckBadge } from "@/components/deck-nav";

export const dynamic = "force-dynamic";

export default async function DeckDetailPage({
  params,
}: {
  params: Promise<{ deckId: string }>;
}) {
  const { deckId } = await params;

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

      <GroupActions deckId={deckId} />

      <Text size="sm" c="dimmed" mb="md">
        {deck._count.cards} thẻ
      </Text>

      <TextInput
        placeholder="Tìm thẻ..."
        leftSection={<IconSearch size={16} />}
        mb="md"
        disabled
      />

      <CardList cards={deck.cards} />
    </Container>
  );
}
