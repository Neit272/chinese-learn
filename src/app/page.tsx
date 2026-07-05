import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/user";
import { Container, Title, Text, SimpleGrid, Paper, Group, ActionIcon, RingProgress, Stack, Tooltip } from "@mantine/core";
import { IconFlame, IconCalendarClock, IconCheck, IconPlus } from "@tabler/icons-react";
import { DeckList } from "@/components/deck-list";
import { SealStamp } from "@/components/ui/seal-stamp";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";

dayjs.extend(isoWeek);

function getGreeting(name: string): string {
  const hour = new Date().getHours();
  const time = hour < 12 ? "sáng" : hour < 18 ? "chiều" : "tối";
  return `Chào ${name}, buổi ${time} tốt lành!`;
}

export default async function Home() {
  const userId = await getUserId();

  const startOfWeek = dayjs().startOf("isoWeek").toDate();
  const endOfWeek = dayjs().endOf("isoWeek").toDate();
  const startOfToday = dayjs().startOf("day").toDate();

  const [user, decks, totalCards, dueCount, progress, reviewsThisWeek, learnedToday, dueReviews] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.deck.findMany({
      where: { userId },
      include: { _count: { select: { cards: true } } },
      orderBy: { name: "asc" },
    }),
    prisma.card.count(),
    prisma.review.count({ where: { userId, nextReview: { lte: new Date() } } }),
    prisma.progress.findMany({ where: { userId } }),
    prisma.review.findMany({
      where: {
        userId,
        updatedAt: { gte: startOfWeek, lte: endOfWeek },
      },
      select: { updatedAt: true },
    }),
    prisma.review.count({
      where: {
        userId,
        updatedAt: { gte: startOfToday },
      },
    }),
    prisma.review.findMany({
      where: {
        userId,
        nextReview: { lte: new Date() },
      },
      include: {
        card: { select: { deckId: true } },
      },
    }),
  ]);

  const totalLearned = progress.reduce((s, p) => s + p.cardsLearned, 0);
  const streak = progress.length > 0 ? Math.max(...progress.map((p) => p.streak)) : 0;

  // Nhóm số từ cần ôn theo deckId
  const dueCountByDeck: Record<string, number> = {};
  for (const r of dueReviews) {
    const dId = r.card.deckId;
    dueCountByDeck[dId] = (dueCountByDeck[dId] || 0) + 1;
  }

  // Đánh dấu các ngày đã học trong tuần (1 = T2, 7 = CN)
  const activeDays = new Set<number>();
  for (const r of reviewsThisWeek) {
    activeDays.add(dayjs(r.updatedAt).isoWeekday());
  }

  const dailyLimit = user?.newCardLimit ?? 20;
  const dailyProgressPercent = Math.min(100, Math.round((learnedToday / dailyLimit) * 100));

  const decksWithProgress = decks.map((deck) => {
    const dp = progress.find((p) => p.deckId === deck.id);
    return {
      id: deck.id,
      name: deck.name,
      group: deck.group,
      hskLevel: deck.hskLevel,
      cardCount: deck._count.cards,
      learned: dp?.cardsLearned ?? 0,
      dueCount: dueCountByDeck[deck.id] ?? 0,
    };
  });

  const weekDays = [
    { label: "T2", dayNum: 1 },
    { label: "T3", dayNum: 2 },
    { label: "T4", dayNum: 3 },
    { label: "T5", dayNum: 4 },
    { label: "T6", dayNum: 5 },
    { label: "T7", dayNum: 6 },
    { label: "CN", dayNum: 7 },
  ];

  return (
    <Container size="sm" py="lg">
      <Group justify="space-between" align="center" mb="lg">
        <Group gap="sm" align="center">
          <SealStamp text="学" size={32} />
          <div>
            <Title order={1} fz="xl">
              {getGreeting(user?.name ?? "bạn")}
            </Title>
            <Text c="dimmed" size="sm">
              Hôm nay học tiếp nhé!
            </Text>
          </div>
        </Group>
        <Tooltip label={`Mục tiêu ngày: ${learnedToday}/${dailyLimit} thẻ`}>
          <Group gap={6}>
            <RingProgress
              size={60}
              thickness={6}
              roundCaps
              sections={[{ value: dailyProgressPercent, color: "pink" }]}
              label={
                <Text size="xs" ta="center" fw={700} c="pink.6">
                  {dailyProgressPercent}%
                </Text>
              }
            />
          </Group>
        </Tooltip>
      </Group>

      {/* Weekly Streak Tracker */}
      <Paper withBorder p="md" radius="md" mb="md">
        <Group gap="xs" mb="sm">
          <IconFlame size={20} color="var(--mantine-color-pink-6)" />
          <Text size="sm" fw={600}>
            Lịch sử học tuần này (Streak: {streak} ngày)
          </Text>
        </Group>
        <Group gap="xs" justify="space-between" mt="sm">
          {weekDays.map((wd) => {
            const isCompleted = activeDays.has(wd.dayNum);
            const isToday = dayjs().isoWeekday() === wd.dayNum;
            return (
              <Stack key={wd.dayNum} gap={4} align="center" style={{ flex: 1 }}>
                <Text size="xs" c="dimmed" fw={500}>
                  {wd.label}
                </Text>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: isCompleted
                      ? "var(--mantine-color-pink-6)"
                      : "transparent",
                    border: isToday
                      ? "2px dashed var(--mantine-color-pink-6)"
                      : isCompleted
                      ? "none"
                      : "1px solid var(--mantine-color-gray-3)",
                    color: isCompleted
                      ? "white"
                      : isToday
                      ? "var(--mantine-color-pink-6)"
                      : "inherit",
                    fontWeight: isToday || isCompleted ? 600 : 400,
                    fontSize: 12,
                    boxShadow: isCompleted ? "0 2px 6px rgba(230, 73, 128, 0.3)" : "none",
                  }}
                >
                  {isCompleted ? "✓" : wd.dayNum === 7 ? "CN" : wd.dayNum + 1}
                </div>
              </Stack>
            );
          })}
        </Group>
      </Paper>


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
