import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/user";
import { Container, Title, Text, SimpleGrid, Paper, Group, ActionIcon } from "@mantine/core";
import { IconFlame, IconCalendarClock, IconCheck, IconPlus } from "@tabler/icons-react";
import { DeckList } from "@/components/deck-list";

export const dynamic = "force-dynamic";

function getGreeting(name: string): string {
  const hour = new Date().getHours();
  const time = hour < 12 ? "sáng" : hour < 18 ? "chiều" : "tối";
  return `Chào ${name}, buổi ${time} tốt lành!`;
}

export default async function Home() {
  const userId = await getUserId();

  const [user, decks, totalCards, dueCount, progress] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.deck.findMany({
      where: { userId },
      include: { _count: { select: { cards: true } } },
      orderBy: { name: "asc" },
    }),
    prisma.card.count(),
    prisma.review.count({ where: { userId, nextReview: { lte: new Date() } } }),
    prisma.progress.findMany({ where: { userId } }),
  ]);

  const totalLearned = progress.reduce((s, p) => s + p.cardsLearned, 0);
  const streak = progress.length > 0 ? Math.max(...progress.map((p) => p.streak)) : 0;

  const decksWithProgress = decks.map((deck) => {
    const dp = progress.find((p) => p.deckId === deck.id);
    return {
      id: deck.id,
      name: deck.name,
      group: deck.group,
      hskLevel: deck.hskLevel,
      cardCount: deck._count.cards,
      learned: dp?.cardsLearned ?? 0,
    };
  });

  return (
    <Container size="sm" py="lg">
      <Group justify="space-between" mb="lg">
        <div>
          <Title order={1} fz="xl">
            {getGreeting(user?.name ?? "bạn")}
          </Title>
          <Text c="dimmed" size="sm">
            Hôm nay học tiếp nhé!
          </Text>
        </div>
        {streak > 0 && (
          <Group gap={4}>
            <IconFlame size={22} color="var(--mantine-color-pink-6)" />
            <Text fw={700} c="pink.6" size="lg">
              {streak}
            </Text>
          </Group>
        )}
      </Group>

      <SimpleGrid cols={{ base: 2 }} spacing="sm" mb="xl">
        <Paper withBorder p="md" radius="md">
          <Group gap="xs">
            <IconCalendarClock size={20} color="var(--mantine-color-pink-5)" />
            <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
              Cần ôn
            </Text>
          </Group>
          <Text fz={28} fw={700} mt={4}>
            {dueCount}
          </Text>
          <Text size="xs" c="dimmed">
            thẻ cần ôn
          </Text>
        </Paper>

        <Paper withBorder p="md" radius="md">
          <Group gap="xs">
            <IconCheck size={20} color="var(--mantine-color-green-6)" />
            <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
              Đã học
            </Text>
          </Group>
          <Text fz={28} fw={700} mt={4}>
            {totalLearned}
          </Text>
          <Text size="xs" c="dimmed">
            trên {totalCards} thẻ
          </Text>
        </Paper>
      </SimpleGrid>

      <Text size="sm" fw={600} mb="sm">
        Bộ thẻ của bạn
      </Text>

      <DeckList decks={decksWithProgress} />

      <ActionIcon
        variant="filled"
        color="pink"
        size="xl"
        radius="xl"
        style={{
          position: "fixed",
          bottom: 80,
          right: 16,
          zIndex: 100,
        }}
      >
        <IconPlus size={24} />
      </ActionIcon>
    </Container>
  );
}
