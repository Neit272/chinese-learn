"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useMotionValue, useTransform, useAnimation } from "motion/react";
import { Container, Text, Button, Progress, Group, Card, ActionIcon, Stack, Badge, Modal } from "@mantine/core";
import { IconRotate, IconVolume, IconFlame, IconSparkles, IconSwipe, IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { useMediaQuery } from "@mantine/hooks";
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

interface StudyMeta {
  dueCount: number;
  newCount: number;
  totalInDeck: number;
}

function submitReview(cardId: string, deckId: string, quality: number) {
  fetch(`/api/decks/${deckId}/review`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cardId, quality }),
  });
}

export function StudySession({ deck, meta, isReviewMode = false, showGuide = false }: { deck: DeckItem; meta?: StudyMeta; isReviewMode?: boolean; showGuide?: boolean }) {
  const router = useRouter();
  const [queue, setQueue] = useState<CardItem[]>(() => [...deck.cards]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [masteredIds, setMasteredIds] = useState<Set<string>>(() => new Set());
  const [flipped, setFlipped] = useState(false);
  const [completed, setCompleted] = useState(false);

  const currentCard = queue[currentIndex];
  const totalCards = deck.cards.length;
  const masteredCount = masteredIds.size;

  const isTablet = useMediaQuery("(min-width: 768px)");
  const { playWord } = useAudio();
  const [guideOpen, setGuideOpen] = useState(showGuide);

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

  const handleReviewWithQuality = useCallback(
    (quality: number) => {
      if (!currentCard) return;

      // In review mode, don't submit to SM-2 (no schedule impact)
      if (!isReviewMode) {
        submitReview(currentCard.id, deck.id, quality);
      }

      const isKnown = quality >= 3;

      if (isKnown) {
        setMasteredIds((prev) => new Set(prev).add(currentCard.id));
      }
      setFlipped(false);

      // Quality < 3 means "Again" — re-add card to end of queue to review again
      if (!isKnown) {
        setQueue((q) => [...q, currentCard]);
      }

      if (currentIndex >= queue.length - 1 && isKnown) {
        setCompleted(true);
      } else {
        setCurrentIndex((i) => i + 1);
      }
    },
    [currentCard, currentIndex, queue.length, deck.id, isReviewMode]
  );

  const dismissGuide = () => setGuideOpen(false);

  const handleReview = useCallback(
    (direction: "left" | "right") => {
      dismissGuide();
      handleReviewWithQuality(direction === "right" ? 4 : 1);
    },
    [handleReviewWithQuality]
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
    return (
      <Container size="sm" py="xl" ta="center">
        <Text fz="xl" fw={700} mb="lg">
          {isReviewMode ? "Đã ôn xong!" : "Hoàn thành phiên học"}
        </Text>
        <Group justify="center" mb="xl">
          <Card withBorder p="lg" radius="md" style={{ minWidth: 160 }}>
            <Text fz={36} fw={700} c="pink.6">
              {totalCards}
            </Text>
            <Text size="sm" c="dimmed">
              Từ vựng đã thuộc
            </Text>
          </Card>
        </Group>
        <Group justify="center" gap="sm">
          <Button
            variant="light"
            color="pink"
            onClick={() => router.push(deck.id === "today" ? "/" : `/decks/${deck.id}`)}
          >
            {deck.id === "today" ? "Về trang chủ" : "Về bộ thẻ"}
          </Button>
          {!isReviewMode && deck.id !== "today" && (
            <Button
              variant="filled"
              color="pink"
              onClick={() => {
                const idsStr = deck.cards.map((c) => c.id).join(",");
                router.push(`/practice/${deck.id}?ids=${idsStr}`);
              }}
            >
              Kiểm tra từ vừa ôn
            </Button>
          )}
        </Group>
      </Container>
    );
  }

  if (!currentCard || deck.cards.length === 0) {
    return (
      <Container size="sm" py="xl" ta="center">
        <IconSparkles size={48} color="var(--mantine-color-pink-4)" style={{ marginBottom: 16 }} />
        <Text fz="xl" fw={700} mb="xs">
          {isReviewMode ? "Đã ôn xong!" : "Tuyệt vời!"}
        </Text>
        <Text c="dimmed" mb="lg">
          {isReviewMode
            ? "Bạn đã ôn hết các thẻ đến hạn trong bộ này."
            : meta && meta.totalInDeck > 0
              ? "Bạn đã ôn hết tất cả thẻ đến hạn. Hẹn gặp lại!"
              : "Không có thẻ nào trong bộ này."}
        </Text>
        <Button
          variant="light"
          color="pink"
          onClick={() => router.push("/")}
        >
          Quay lại trang chủ
        </Button>
      </Container>
    );
  }

  const guideModal = (
    <Modal
      opened={guideOpen}
      onClose={dismissGuide}
      withCloseButton={false}
      centered
      padding="xl"
      radius="lg"
      size="sm"
    >
      <Stack ta="center" gap="lg">
        <IconSwipe size={48} color="var(--mantine-color-pink-5)" style={{ margin: "0 auto" }} />
        <Text fz="lg" fw={700}>Lật thẻ bằng cử chỉ</Text>
        <Text size="sm" c="dimmed">
          Vuốt thẻ sang phải nếu bạn đã thuộc từ này, sang trái nếu chưa thuộc.
        </Text>
        <Group justify="center" gap="xl" grow>
          <Stack ta="center" gap={4}>
            <IconChevronLeft size={32} color="var(--mantine-color-red-6)" style={{ margin: "0 auto" }} />
            <Text size="sm" fw={600} c="red.6">Chưa thuộc</Text>
            <Text size="xs" c="dimmed">Vuốt trái</Text>
          </Stack>
          <Stack ta="center" gap={4}>
            <IconChevronRight size={32} color="var(--mantine-color-green-6)" style={{ margin: "0 auto" }} />
            <Text size="sm" fw={600} c="green.6">Đã thuộc</Text>
            <Text size="xs" c="dimmed">Vuốt phải</Text>
          </Stack>
        </Group>
        <Text size="xs" c="dimmed">Chạm vào thẻ để xem pinyin, nghĩa và ví dụ.</Text>
        <Button fullWidth color="pink" onClick={dismissGuide}>
          Đã hiểu
        </Button>
      </Stack>
    </Modal>
  );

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

      {/* Pills — nằm dưới card (low z-index), lộ ra khi card vuốt đi */}
      <motion.div
        style={{
          position: "absolute",
          left: 20,
          top: "50%",
          y: "-50%",
          opacity: rightIndicatorOpacity,
          zIndex: 0,
          pointerEvents: "none",
          backgroundColor: "var(--mantine-color-green-6)",
          color: "white",
          padding: "8px 16px",
          borderRadius: "var(--mantine-radius-xl)",
          fontWeight: 600,
          boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
        }}
      >
        Đã thuộc
      </motion.div>
      <motion.div
        style={{
          position: "absolute",
          right: 20,
          top: "50%",
          y: "-50%",
          opacity: leftIndicatorOpacity,
          zIndex: 0,
          pointerEvents: "none",
          backgroundColor: "var(--mantine-color-red-6)",
          color: "white",
          padding: "8px 16px",
          borderRadius: "var(--mantine-radius-xl)",
          fontWeight: 600,
          boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
        }}
      >
        Chưa thuộc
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
              zIndex: 1,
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
    <>
      {guideModal}
      <Container size={isTablet ? "lg" : "sm"} py="lg">
        <Group justify="space-between" mb="xs">
          <Button
            variant="subtle"
            color="gray"
            size="xs"
            leftSection={<IconRotate size={16} />}
            onClick={() => router.push(deck.id === "today" ? "/" : `/decks/${deck.id}`)}
          >
            Thoát
          </Button>
          <Text size="sm" fw={600} c="dimmed">
            {masteredCount}/{totalCards}
          </Text>
        </Group>

        <Progress
          value={totalCards > 0 ? (masteredCount / totalCards) * 100 : 0}
          color="pink"
          size="sm"
          radius="xl"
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
                  Đã thuộc: {masteredCount}/{totalCards} thẻ
                </Text>
                <Text fw={600} size="sm" mb="xs">
                  Từ vựng trong bộ
                </Text>
                <Stack gap="xs" style={{ maxHeight: "calc(100vh - 320px)", overflowY: "auto", paddingRight: 4 }}>
                  {deck.cards.map((c, idx) => {
                    const isCurrent = currentCard && c.id === currentCard.id;
                    const isMastered = masteredIds.has(c.id);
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
                          <Group gap={6} wrap="nowrap">
                            <Text fw={isCurrent ? 700 : 500} size="sm" c={isCurrent ? "pink.6" : "inherit"} lineClamp={1}>
                              {c.chinese}
                            </Text>
                            {isMastered && (
                              <Badge color="green" variant="light" size="xs" p={4} circle>
                                ✓
                              </Badge>
                            )}
                          </Group>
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
            </div>
          </div>
        ) : (
          <>
            {mainContent}
          </>
        )}
      </Container>
    </>
  );
}
