"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useMotionValue, useTransform, useAnimation } from "motion/react";
import { Container, Text, Button, Progress, Group, Card, ActionIcon, Stack } from "@mantine/core";
import { IconArrowLeft, IconArrowRight, IconRotate, IconVolume } from "@tabler/icons-react";
import { useMediaQuery } from "@mantine/hooks";
import { getQualityFromSwipe } from "@/lib/sm2";
import { highlightVocab } from "@/components/highlight-vocab";
import { useAudio } from "@/hooks/use-audio";

interface CardItem {
  id: string;
  chinese: string;
  pinyin: string;
  meaning: string;
  exampleSentence: string;
  notes: string;
}

interface DeckItem {
  id: string;
  name: string;
  cards: CardItem[];
}

function submitReview(cardId: string, deckId: string, quality: number) {
  fetch(`/api/decks/${deckId}/review`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cardId, quality }),
  });
}

export function StudySession({ deck }: { deck: DeckItem }) {
  const router = useRouter();
  const [queue, setQueue] = useState<CardItem[]>(() => [...deck.cards]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [stats, setStats] = useState({ correct: 0, total: 0 });

  const currentCard = queue[currentIndex];
  const totalCards = queue.length + stats.total;
  const doneCards = stats.total;

  const isTablet = useMediaQuery("(min-width: 768px)");

  // Framer Motion Drag values
  const x = useMotionValue(0);
  const controls = useAnimation();

  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0.5, 0.9, 1, 0.9, 0.5]);

  // Ánh sáng màu nền động theo cử chỉ kéo (đỏ hồng bên trái, xanh lá bên phải)
  const bgGlow = useTransform(
    x,
    [-150, 0, 150],
    [
      "rgba(250, 82, 82, 0.15)", // Đỏ nhạt khi kéo sang trái
      "rgba(0, 0, 0, 0)",        // Trong suốt ở giữa
      "rgba(64, 192, 87, 0.15)"  // Xanh lá nhạt khi kéo sang phải
    ]
  );

  const rightIndicatorOpacity = useTransform(x, [30, 100], [0, 1]); // Đã thuộc (kéo sang phải)
  const leftIndicatorOpacity = useTransform(x, [-100, -30], [1, 0]); // Chưa thuộc (kéo sang trái)

  const handleReview = useCallback(
    (direction: "left" | "right") => {
      if (!currentCard) return;

      const quality = getQualityFromSwipe(direction);
      submitReview(currentCard.id, deck.id, quality);

      if (direction === "right") {
        setStats((s) => ({ ...s, correct: s.correct + 1 }));
      }
      setStats((s) => ({ ...s, total: s.total + 1 }));
      setFlipped(false);

      if (direction === "left") {
        setQueue((q) => {
          const newQ = [...q];
          newQ.push(currentCard);
          return newQ;
        });
      }

      if (currentIndex >= queue.length - 1) {
        setCompleted(true);
      } else {
        setCurrentIndex((i) => i + 1);
      }
    },
    [currentCard, currentIndex, queue.length, deck.id]
  );

  const handleDragEnd = async (event: any, info: any) => {
    const threshold = 120;
    if (info.offset.x > threshold) {
      // Vuốt sang phải -> Đã thuộc (Good)
      await controls.start({ x: 300, opacity: 0, transition: { duration: 0.15 } });
      handleReview("right");
      x.set(0);
      controls.set({ x: 0, opacity: 1 });
    } else if (info.offset.x < -threshold) {
      // Vuốt sang trái -> Chưa thuộc (Again)
      await controls.start({ x: -300, opacity: 0, transition: { duration: 0.15 } });
      handleReview("left");
      x.set(0);
      controls.set({ x: 0, opacity: 1 });
    } else {
      // Thả ra ở giữa -> Nảy lại bằng hiệu ứng spring
      controls.start({ x: 0, opacity: 1, transition: { type: "spring", stiffness: 300, damping: 20 } });
    }
  };

  const handleFlipToggle = () => {
    // Chỉ lật nếu không đang kéo
    if (Math.abs(x.get()) < 5) {
      setFlipped((f) => !f);
    }
  };

  const forceSwipe = async (direction: "left" | "right") => {
    const tx = direction === "right" ? 300 : -300;
    await controls.start({ x: tx, opacity: 0, transition: { duration: 0.15 } });
    handleReview(direction);
    x.set(0);
    controls.set({ x: 0, opacity: 1 });
  };


  if (completed) {
    const accuracy =
      stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;

    return (
      <Container size="sm" py="xl" ta="center">
        <Text fz="xl" fw={700} mb="lg">
          Hoàn thành
        </Text>
        <Group justify="center" mb="xl">
          <Card withBorder p="lg" radius="md">
            <Text fz={32} fw={700} c="green.6">
              {stats.correct}
            </Text>
            <Text size="sm" c="dimmed">
              Đúng
            </Text>
          </Card>
          <Card withBorder p="lg" radius="md">
            <Text fz={32} fw={700}>
              {accuracy}%
            </Text>
            <Text size="sm" c="dimmed">
              Chính xác
            </Text>
          </Card>
        </Group>
        <Button
          variant="light"
          color="pink"
          onClick={() => router.push(`/decks/${deck.id}`)}
        >
          Về bộ thẻ
        </Button>
      </Container>
    );
  }

  if (!currentCard) {
    return (
      <Container size="sm" py="xl" ta="center">
        <Text c="dimmed">Không có thẻ nào để học.</Text>
        <Button
          variant="light"
          color="pink"
          mt="md"
          onClick={() => router.push(`/decks/${deck.id}`)}
        >
          Về bộ thẻ
        </Button>
      </Container>
    );
  }

  const { playWord } = useAudio();

  const mainContent = (
    <div style={{ position: "relative", width: "100%", minHeight: 320 }}>
      {/* Glow nền đổi màu động */}
      <motion.div
        style={{
          position: "absolute",
          inset: -10,
          borderRadius: "var(--mantine-radius-lg)",
          backgroundColor: bgGlow,
          zIndex: 0,
          filter: "blur(12px)",
          pointerEvents: "none",
        }}
      />

      {/* Nhãn chỉ dẫn vuốt */}
      <motion.div
        style={{
          position: "absolute",
          left: 20,
          top: "50%",
          y: "-50%",
          opacity: rightIndicatorOpacity,
          zIndex: 10,
          pointerEvents: "none",
          backgroundColor: "var(--mantine-color-green-6)",
          color: "white",
          padding: "8px 16px",
          borderRadius: "var(--mantine-radius-xl)",
          fontWeight: 600,
          boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        }}
      >
        Đã thuộc ✓
      </motion.div>

      <motion.div
        style={{
          position: "absolute",
          right: 20,
          top: "50%",
          y: "-50%",
          opacity: leftIndicatorOpacity,
          zIndex: 10,
          pointerEvents: "none",
          backgroundColor: "var(--mantine-color-red-6)",
          color: "white",
          padding: "8px 16px",
          borderRadius: "var(--mantine-radius-xl)",
          fontWeight: 600,
          boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        }}
      >
        Chưa thuộc ✗
      </motion.div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentCard.id}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1, transition: { duration: 0.15 } }}
          exit={{ opacity: 0, transition: { duration: 0 } }}
        >
          <motion.div
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.7}
            onDragEnd={handleDragEnd}
            animate={controls}
            onClick={handleFlipToggle}
            style={{
              x,
              rotate,
              opacity,
              perspective: "1000px",
              touchAction: "none",
              userSelect: "none",
              cursor: "grab",
              zIndex: 2,
            }}
          >
            <motion.div
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              style={{
                transformStyle: "preserve-3d",
                position: "relative",
                width: "100%",
                minHeight: 280,
              }}
            >
              <Card
                withBorder
                radius="lg"
                padding="xl"
                style={{
                  backfaceVisibility: "hidden",
                  minHeight: 280,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  boxShadow: "var(--mantine-shadow-sm)",
                }}
              >
                <Text fz={64} fw={500} className="songti-font" style={{ lineHeight: 1.2 }}>
                  {currentCard.chinese}
                </Text>
                <ActionIcon
                  variant="subtle"
                  color="pink"
                  size="lg"
                  mt={4}
                  mb="md"
                  onClick={(e) => {
                    e.stopPropagation();
                    playWord(currentCard.chinese);
                  }}
                >
                  <IconVolume size={22} />
                </ActionIcon>
                <Text size="sm" c="dimmed">
                  Chạm để lật thẻ
                </Text>
              </Card>

              <Card
                withBorder
                radius="lg"
                padding="xl"
                style={{
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  boxShadow: "var(--mantine-shadow-sm)",
                }}
              >
                <Text fz={64} fw={500} className="songti-font" style={{ lineHeight: 1.2 }}>
                  {currentCard.chinese}
                </Text>
                <ActionIcon
                  variant="subtle"
                  color="pink"
                  size="lg"
                  mt={4}
                  mb="xs"
                  onClick={(e) => {
                    e.stopPropagation();
                    playWord(currentCard.chinese);
                  }}
                >
                  <IconVolume size={22} />
                </ActionIcon>
                <Text size="lg" c="dimmed" mb={4}>
                  {currentCard.pinyin}
                </Text>
                <Text size="md">{currentCard.meaning}</Text>
                {(() => {
                  const s = currentCard.exampleSentence;
                  if (!s) return null;
                  const idx = s.lastIndexOf(" (");
                  if (idx === -1) {
                    return <Text size="sm" mt="md">{s}</Text>;
                  }
                  return (
                    <>
                      <Text size="sm" mt="md" style={{ lineHeight: 1.6 }}>
                        {highlightVocab(s.slice(0, idx), currentCard.chinese)}
                      </Text>
                      <Text size="xs" c="dimmed" mt={2}>
                        {s.slice(idx + 2, -1)}
                      </Text>
                    </>
                  );
                })()}
              </Card>
            </motion.div>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </div>
  );

  return (
    <Container size={isTablet ? "lg" : "sm"} py="lg">
      <Group justify="space-between" mb="md">
        <Button
          variant="subtle"
          color="gray"
          leftSection={<IconRotate size={16} />}
          onClick={() => router.push(`/decks/${deck.id}`)}
        >
          Thoát
        </Button>
        <Text size="sm" c="dimmed">
          {doneCards + 1}/{totalCards}
        </Text>
      </Group>

      <Progress
        value={((doneCards + 1) / totalCards) * 100}
        color="pink"
        size="sm"
        mb="xl"
      />

      {isTablet ? (
        <div style={{ display: "flex", gap: "24px", alignItems: "flex-start" }}>
          <div style={{ width: "30%", flexShrink: 0 }}>
            <Card withBorder radius="lg" p="md">
              <Text fw={700} size="lg" mb={2} lineClamp={1}>
                {deck.name}
              </Text>
              <Text size="xs" c="dimmed" mb="md">
                Đã ôn: {doneCards}/{totalCards} thẻ
              </Text>
              <Text fw={600} size="sm" mb="xs">
                Từ vựng trong bộ
              </Text>
              <Stack gap="xs" style={{ maxHeight: "calc(100vh - 320px)", overflowY: "auto", paddingRight: 4 }}>
                {deck.cards.map((c, idx) => {
                  const isCurrent = currentCard && c.id === currentCard.id;
                  return (
                    <Group
                      key={c.id}
                      justify="space-between"
                      p="xs"
                      wrap="nowrap"
                      style={{
                        borderRadius: "var(--mantine-radius-sm)",
                        backgroundColor: isCurrent ? "rgba(230, 73, 128, 0.08)" : "transparent",
                        border: isCurrent ? "1px solid rgba(230, 73, 128, 0.25)" : "1px solid transparent",
                      }}
                    >
                      <div style={{ overflow: "hidden" }}>
                        <Text fw={isCurrent ? 700 : 500} size="sm" c={isCurrent ? "pink.6" : "inherit"} lineClamp={1}>
                          {c.chinese}
                        </Text>
                        <Text size="xs" c="dimmed" lineClamp={1}>
                          {c.pinyin}
                        </Text>
                      </div>
                      <Text size="xs" c="dimmed">
                        {idx + 1}
                      </Text>
                    </Group>
                  );
                })}
              </Stack>
            </Card>
          </div>
          <div style={{ flex: 1 }}>
            {mainContent}
            {flipped && (
              <Group justify="center" mt="xl" grow>
                <Button
                  variant="outline"
                  color="red"
                  size="md"
                  leftSection={<IconArrowLeft size={16} />}
                  onClick={() => forceSwipe("left")}
                >
                  Chưa thuộc
                </Button>
                <Button
                  variant="filled"
                  color="pink"
                  size="md"
                  rightSection={<IconArrowRight size={16} />}
                  onClick={() => forceSwipe("right")}
                >
                  Đã thuộc
                </Button>
              </Group>
            )}
          </div>
        </div>
      ) : (
        <>
          {mainContent}
          {flipped && (
            <Group justify="center" mt="xl" grow>
              <Button
                variant="outline"
                color="red"
                size="md"
                leftSection={<IconArrowLeft size={16} />}
                onClick={() => forceSwipe("left")}
              >
                Chưa thuộc
              </Button>
              <Button
                variant="filled"
                color="pink"
                size="md"
                rightSection={<IconArrowRight size={16} />}
                onClick={() => forceSwipe("right")}
              >
                Đã thuộc
              </Button>
            </Group>
          )}
        </>
      )}
    </Container>
  );
}
