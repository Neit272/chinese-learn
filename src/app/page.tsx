import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/user";
import { Container, Title, Text, SimpleGrid, Paper, Group, Stack, Button } from "@mantine/core";

export const dynamic = "force-dynamic";
import { IconFlame, IconCalendarClock, IconCheck, IconPlus } from "@tabler/icons-react";
import { DeckList } from "@/components/deck-list";
import { SealStamp } from "@/components/ui/seal-stamp";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";

dayjs.extend(isoWeek);



export default async function Home() {
  const userId = await getUserId();

  const startOfWeek = dayjs().startOf("isoWeek").toDate();
  const endOfWeek = dayjs().endOf("isoWeek").toDate();
  const startOfToday = dayjs().startOf("day").toDate();

  const [
    user,
    decks,
    totalCards,
    dueCount,
    progress,
    reviewsThisWeek,
    writingThisWeek,
    learnedToday,
    dueReviews,
    allReviews,
    allWritingReviews,
  ] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.deck.findMany({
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
    prisma.writingReview.findMany({
      where: {
        userId,
        updatedAt: { gte: startOfWeek, lte: endOfWeek },
      },
      select: { updatedAt: true },
    }),
    prisma.review.count({
      where: {
        userId,
        createdAt: { gte: startOfToday },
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
    prisma.review.findMany({
      where: { userId },
      select: { updatedAt: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.writingReview.findMany({
      where: { userId },
      select: { updatedAt: true },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  const totalLearned = progress.reduce((s, p) => s + p.cardsLearned, 0);

  // Dynamic user streak calculation from all study & writing activities
  let streak = 0;
  const reviewDates = [
    ...allReviews.map((r) => dayjs(r.updatedAt).format("YYYY-MM-DD")),
    ...allWritingReviews.map((w) => dayjs(w.updatedAt).format("YYYY-MM-DD")),
  ];
  const uniqueDates = Array.from(new Set(reviewDates)).sort((a, b) => b.localeCompare(a));
  const todayStr = dayjs().format("YYYY-MM-DD");
  const yesterdayStr = dayjs().subtract(1, "day").format("YYYY-MM-DD");

  if (uniqueDates.length > 0) {
    if (uniqueDates[0] === todayStr || uniqueDates[0] === yesterdayStr) {
      streak = 1;
      let expectedDate = dayjs(uniqueDates[0]);
      for (let i = 1; i < uniqueDates.length; i++) {
        expectedDate = expectedDate.subtract(1, "day");
        const expectedStr = expectedDate.format("YYYY-MM-DD");
        if (uniqueDates[i] === expectedStr) {
          streak++;
        } else {
          break;
        }
      }
    }
  }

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
  for (const w of writingThisWeek) {
    activeDays.add(dayjs(w.updatedAt).isoWeekday());
  }

  const dailyLimit = user?.newCardLimit ?? 20;
  const isStudyDisabled = learnedToday >= dailyLimit;

  // Sắp xếp thứ tự các deck: HSK 3.0 lên đầu, HSK 2.0 tiếp theo, Giáo trình Hán ngữ xuống cuối
  const groupOrder: Record<string, number> = {
    "HSK_3_0": 1,
    "HSK_2_0": 2,
    "HANYU": 3,
  };

  const sortedDecks = [...decks].sort((a, b) => {
    const orderA = groupOrder[a.group] ?? 99;
    const orderB = groupOrder[b.group] ?? 99;
    if (orderA !== orderB) {
      return orderA - orderB;
    }
    return a.name.localeCompare(b.name);
  });

  const decksWithProgress = sortedDecks.map((deck) => {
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

  const hour = new Date().getHours();
  const timeStr = hour < 12 ? "sáng" : hour < 18 ? "chiều" : "tối";

  return (
    <Container size="sm" py="lg">
      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); filter: drop-shadow(0 0 2px rgba(230,73,128,0.3)); }
          50% { transform: scale(1.15); filter: drop-shadow(0 0 8px rgba(230,73,128,0.7)); }
          100% { transform: scale(1); filter: drop-shadow(0 0 2px rgba(230,73,128,0.3)); }
        }
        @keyframes border-pulse {
          0% { border-color: rgba(230, 73, 128, 0.4); box-shadow: 0 0 0 0 rgba(230, 73, 128, 0.2); }
          50% { border-color: rgba(230, 73, 128, 0.8); box-shadow: 0 0 0 5px rgba(230, 73, 128, 0); }
          100% { border-color: rgba(230, 73, 128, 0.4); box-shadow: 0 0 0 0 rgba(230, 73, 128, 0); }
        }
        .animate-pulse-flame {
          animation: pulse 2s infinite ease-in-out;
        }
        .animate-today-glow {
          animation: border-pulse 2s infinite ease-in-out;
        }
      `}</style>

      {/* Dashboard Greeting Header */}
      <Group justify="space-between" align="center" mb="lg" wrap="nowrap">
        <Group gap="xs" align="center" style={{ minWidth: 0, flex: 1, wrap: "nowrap" }}>
          <div style={{ flexShrink: 0 }}>
            <SealStamp text="学" size={32} />
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <Title order={1} fz={{ base: "lg", sm: "xl" }} style={{ 
              whiteSpace: "nowrap", 
              overflow: "hidden", 
              textOverflow: "ellipsis",
              lineHeight: 1.2
            }}>
              Chào {user?.name ?? "bạn"}!
            </Title>
            <Text c="dimmed" size="xs" style={{ 
              whiteSpace: "nowrap", 
              overflow: "hidden", 
              textOverflow: "ellipsis"
            }}>
              Buổi {timeStr} vui vẻ!
            </Text>
          </div>
        </Group>
        

      </Group>

      {/* Weekly Streak Tracker */}
      <Paper withBorder p="md" radius="md" mb="md" style={{ overflow: "hidden" }}>
        <Group justify="space-between" align="center" mb="xs">
          <Group gap="xs">
            <div className="animate-pulse-flame" style={{ display: "flex", alignItems: "center" }}>
              <IconFlame size={24} color="var(--mantine-color-pink-6)" style={{ fill: "var(--mantine-color-pink-6)" }} />
            </div>
            <div>
              <Text size="sm" fw={700} style={{ lineHeight: 1.2 }}>
                Chuỗi học tập
              </Text>
              <Text size="xs" c="dimmed">
                {activeDays.has(dayjs().isoWeekday())
                  ? "Tuyệt vời! Bạn đã giữ lửa hôm nay"
                  : "Học ngay hôm nay để giữ chuỗi"}
              </Text>
            </div>
          </Group>
          <Paper withBorder px="xs" py={2} radius="md" style={{ background: "var(--mantine-color-pink-6)", borderColor: "var(--mantine-color-pink-7)", flexShrink: 0 }}>
            <Text size="xs" fw={700} c="white">
              {streak} NGÀY
            </Text>
          </Paper>
        </Group>

        <Group gap={4} justify="space-between" mt="md" wrap="nowrap">
          {weekDays.map((wd) => {
            const isCompleted = activeDays.has(wd.dayNum);
            const isToday = dayjs().isoWeekday() === wd.dayNum;
            
            return (
              <Stack key={wd.dayNum} gap={4} align="center" style={{ flex: 1 }}>
                <Text size="xs" c="dimmed" fw={600}>
                  {wd.label}
                </Text>
                
                <div
                  className={isToday && !isCompleted ? "animate-today-glow" : ""}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    position: "relative",
                    backgroundColor: isCompleted
                      ? "var(--mantine-color-pink-6)"
                      : "transparent",
                    border: isToday && !isCompleted
                      ? "2px dashed var(--mantine-color-pink-5)"
                      : isCompleted
                      ? "1px solid var(--mantine-color-pink-6)"
                      : "1px solid var(--mantine-color-gray-3)",
                    color: isCompleted
                      ? "white"
                      : isToday
                      ? "var(--mantine-color-pink-6)"
                      : "var(--mantine-color-gray-6)",
                    boxShadow: isCompleted ? "0 2px 6px rgba(230, 73, 128, 0.2)" : "none",
                    transition: "transform 0.2s ease",
                  }}
                >
                  {isCompleted ? (
                    <IconFlame size={16} color="white" style={{ fill: "white" }} />
                  ) : (
                    <Text size="xs" fw={isToday ? 700 : 400}>
                      {wd.dayNum === 7 ? "CN" : wd.dayNum + 1}
                    </Text>
                  )}
                </div>
              </Stack>
            );
          })}
        </Group>
      </Paper>

      {dueCount > 0 && (
        <Paper
          withBorder
          p="md"
          radius="md"
          mb="md"
          style={{
            background: "linear-gradient(135deg, rgba(230, 73, 128, 0.03) 0%, rgba(230, 73, 128, 0) 100%)",
            borderColor: "rgba(230, 73, 128, 0.2)",
          }}
        >
          <Group justify="space-between" align="center" wrap="nowrap">
            <div>
              <Text fw={600} size="sm">Ôn tập tổng hợp hôm nay</Text>
              <Text size="xs" c="dimmed">Bạn có {dueCount} từ vựng từ tất cả bộ thẻ cần ôn tập.</Text>
            </div>
            <Button
              color="pink"
              size="xs"
              radius="md"
              component="a"
              href="/study/today"
            >
              Ôn ngay
            </Button>
          </Group>
        </Paper>
      )}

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

      {totalLearned === 0 && dueCount === 0 && (
        <Paper
          withBorder
          p="lg"
          radius="md"
          mb="xl"
          style={{
            borderColor: "var(--mantine-color-pink-2)",
            backgroundColor: "rgba(230, 73, 128, 0.01)",
          }}
        >
          <Text fw={600} size="md" mb={6} c="pink.6">
            Bắt đầu học tiếng Trung ngay!
          </Text>
          <Text size="sm" c="dimmed" style={{ lineHeight: 1.5 }}>
            Chào mừng bạn đến với Chinese-Learn! Hãy bấm nút học ở bất kỳ bộ thẻ HSK hoặc Giáo trình Hán ngữ nào bên dưới để bắt đầu học những từ vựng đầu tiên nhé.
          </Text>
        </Paper>
      )}

      <Text size="sm" fw={600} mb="sm">
        Bộ thẻ của bạn
      </Text>

      <DeckList decks={decksWithProgress} isStudyDisabled={isStudyDisabled} />

    </Container>
  );
}
