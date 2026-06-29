"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { Container, Text, Button, Progress, Group, Card, ActionIcon } from "@mantine/core";
import { IconArrowLeft, IconArrowRight, IconRotate, IconVolume } from "@tabler/icons-react";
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
  const [transitioning, setTransitioning] = useState(false);

  const currentCard = queue[currentIndex];
  const totalCards = queue.length + stats.total;
  const doneCards = stats.total;

  const pointerRef = useRef({ startX: 0, dragging: false });
  const flipRef = useRef<HTMLDivElement>(null);
  const wasDraggedRef = useRef(false);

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

  const animateOut = useCallback(
    (direction: "left" | "right", duration = 180) => {
      if (transitioning || !flipRef.current) return;
      setTransitioning(true);
      const tx = direction === "right" ? "100%" : "-100%";
      flipRef.current.style.transform = `translateX(${tx})`;
      flipRef.current.style.opacity = "0";
      flipRef.current.style.transition = `transform ${duration}ms ease, opacity ${duration}ms ease`;
      setTimeout(() => {
        handleReview(direction);
        setTransitioning(false);
      }, duration);
    },
    [handleReview, transitioning]
  );

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || transitioning) return;
    pointerRef.current = { startX: e.clientX, dragging: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!pointerRef.current.dragging && Math.abs(e.clientX - pointerRef.current.startX) < 5) return;
    pointerRef.current.dragging = true;
    const dx = e.clientX - pointerRef.current.startX;
    if (flipRef.current) {
      flipRef.current.style.transform = `translateX(${dx}px) rotate(${dx * 0.015}deg)`;
      flipRef.current.style.transition = "none";
      flipRef.current.style.opacity = `${Math.max(0, 1 - Math.abs(dx) / 350)}`;
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    const dx = e.clientX - pointerRef.current.startX;
    const wasDragged = pointerRef.current.dragging;
    wasDraggedRef.current = wasDragged;
    pointerRef.current.dragging = false;

    if (wasDragged && Math.abs(dx) > 80) {
      animateOut(dx > 0 ? "right" : "left");
    } else if (wasDragged) {
      if (flipRef.current) {
        flipRef.current.style.transform = "";
        flipRef.current.style.transition = "transform 0.2s ease, opacity 0.2s ease";
        flipRef.current.style.opacity = "1";
      }
    }
  };

  const handleFlipToggle = () => {
    if (!wasDraggedRef.current) {
      setFlipped((f) => !f);
    }
    wasDraggedRef.current = false;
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

  return (
    <Container size="sm" py="lg">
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

      <AnimatePresence mode="wait">
        <motion.div
          key={currentCard.id}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1, transition: { duration: 0.15 } }}
          exit={{ opacity: 0, transition: { duration: 0 } }}
        >
          <div
            ref={flipRef}
            onClick={handleFlipToggle}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            style={{
              perspective: "1000px",
              touchAction: "none",
              userSelect: "none",
              cursor: "grab",
            }}
          >
            <motion.div
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              style={{
                transformStyle: "preserve-3d",
                position: "relative",
                width: "100%",
                minHeight: 260,
              }}
            >
              <Card
                withBorder
                radius="lg"
                padding="xl"
                style={{
                  backfaceVisibility: "hidden",
                  minHeight: 260,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                }}
              >
                <Group gap="xs" justify="center" wrap="nowrap">
                  <Text fz={36} fw={700}>
                    {currentCard.chinese}
                  </Text>
                  <ActionIcon
                    variant="subtle"
                    color="pink"
                    size="lg"
                    onClick={(e) => {
                      e.stopPropagation();
                      playWord(currentCard.chinese);
                    }}
                  >
                    <IconVolume size={22} />
                  </ActionIcon>
                </Group>
                <Text size="sm" c="dimmed" mt="xl">
                    Chạm để xem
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
                }}
              >
                <Group gap="xs" justify="center" wrap="nowrap">
                  <Text fz={36} fw={700}>
                    {currentCard.chinese}
                  </Text>
                  <ActionIcon
                    variant="subtle"
                    color="pink"
                    size="lg"
                    onClick={(e) => {
                      e.stopPropagation();
                      playWord(currentCard.chinese);
                    }}
                  >
                    <IconVolume size={22} />
                  </ActionIcon>
                </Group>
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
          </div>
        </motion.div>
      </AnimatePresence>

      {flipped && (
        <Group justify="center" mt="xl" grow>
          <Button
            variant="outline"
            color="red"
            size="md"
            leftSection={<IconArrowLeft size={16} />}
            onClick={() => animateOut("left")}
          >
            Chưa thuộc
          </Button>
          <Button
            variant="filled"
            color="pink"
            size="md"
            rightSection={<IconArrowRight size={16} />}
            onClick={() => animateOut("right")}
          >
            Đã thuộc
          </Button>
        </Group>
      )}
    </Container>
  );
}
