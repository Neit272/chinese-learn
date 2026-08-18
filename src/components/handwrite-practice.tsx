"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Container, Title, Text, Button, Group, Card, Progress, Badge } from "@mantine/core";
import { useMantineColorScheme } from "@mantine/core";
import { IconRotate, IconPlayerPlay, IconArrowLeft, IconArrowRight } from "@tabler/icons-react";
import HanziWriter from "hanzi-writer";

interface CardItem {
  id: string;
  chinese: string;
  pinyin: string;
  meaning: string;
}

interface DeckItem {
  id: string;
  name: string;
  cards: CardItem[];
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function HandwritePractice({
  deck,
  isLimitReached = false,
}: {
  deck: DeckItem;
  isLimitReached?: boolean;
}) {
  const router = useRouter();
  const { colorScheme } = useMantineColorScheme();
  const isDark = colorScheme === "dark";

  const [cards, setCards] = useState<CardItem[]>(deck.cards);
  const [cardIndex, setCardIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [totalChars, setTotalChars] = useState(0);
  const [done, setDone] = useState(false);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    setCards((prev) => {
      if (prev.length > 0 && prev[0].id === deck.cards[0]?.id) return prev;
      return shuffle(deck.cards);
    });
  }, [deck.cards]);

  const card = cards[cardIndex];
  const chars = card ? card.chinese.split("") : [];
  const currentChar = chars[charIndex] ?? "";

  const containerRef = useRef<HTMLDivElement>(null);
  const writerRef = useRef<HanziWriter | null>(null);

  const colors = useMemo(
    () => isDark
      ? { strokeColor: "#e64980", drawingColor: "#e64980", highlightColor: "#e03131", highlightCompleteColor: "#51cf66", outlineColor: "#f49bb3" }
      : { strokeColor: "#333", drawingColor: "#000", highlightColor: "#e03131", highlightCompleteColor: "#51cf66", outlineColor: "#CCC" },
    [isDark]
  );

  const startQuiz = useCallback(() => {
    if (!writerRef.current) return;
    writerRef.current.quiz({
      showHintAfterMisses: 2,
      highlightOnComplete: true,
      leniency: 1.5,
      onComplete: (summary) => {
        const passed = summary.totalMistakes <= 3;
        setFeedback(passed ? "correct" : "wrong");
        if (passed) setScore((s) => s + 1);
        setTotalChars((t) => t + 1);
      },
    });
  }, []);

  const initWriter = useCallback(
    (char: string) => {
      if (!containerRef.current) return;
      writerRef.current?.cancelQuiz();
      writerRef.current = null;
      containerRef.current.innerHTML = "";
      setLoadError(false);

      try {
        const writer = HanziWriter.create(containerRef.current, char, {
          width: 280,
          height: 280,
          padding: 20,
          strokeColor: colors.strokeColor,
          outlineColor: colors.outlineColor,
          drawingColor: colors.drawingColor,
          highlightColor: colors.highlightColor,
          highlightCompleteColor: colors.highlightCompleteColor,
          drawingWidth: 8,
          strokeWidth: 3,
          showCharacter: false,
          showOutline: true,
          charDataLoader: async (c: string) => {
            try {
              const res = await fetch(`/api/character-data?char=${encodeURIComponent(c)}`);
              if (res.ok) return await res.json();
            } catch {
              // Ignore and fallback to CDN
            }

            const cdnRes = await fetch(`https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/${encodeURIComponent(c)}.json`);
            if (!cdnRes.ok) throw new Error("Character data not found");
            return await cdnRes.json();
          },
        });

        writerRef.current = writer;
        return writer;
      } catch {
        setLoadError(true);
      }
    },
    [colors]
  );

  useEffect(() => {
    if (!card) return;
    setFeedback(null);
    setLoadError(false);
    setIsAnimating(true);

    const writer = initWriter(currentChar);
    if (!writer) return;

    writer
      .showCharacter()
      .then(() => writer.animateCharacter())
      .then(() => writer.hideCharacter({ duration: 300 }))
      .then(() => {
        startQuiz();
        setIsAnimating(false);
      })
      .catch(() => {
        setLoadError(true);
        setIsAnimating(false);
      });

    return () => {
      writerRef.current?.cancelQuiz();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card?.id, currentChar, initWriter, startQuiz]);

  const handleDemo = () => {
    if (!writerRef.current || !card) return;
    setIsAnimating(true);
    setFeedback(null);
    writerRef.current.cancelQuiz();
    writerRef.current
      .showCharacter()
      .then(() => writerRef.current?.animateCharacter())
      .then(() => writerRef.current?.hideCharacter({ duration: 300 }))
      .then(() => {
        startQuiz();
        setIsAnimating(false);
      });
  };

  const handleRewrite = () => {
    if (!writerRef.current || !card) return;
    setFeedback(null);
    writerRef.current.cancelQuiz();
    writerRef.current
      .hideCharacter({ duration: 200 })
      .then(() => startQuiz());
  };

  const handlePrevChar = () => {
    setFeedback(null);
    if (charIndex > 0) setCharIndex((i) => i - 1);
  };

  const submitWritingReview = (cardId: string) => {
    fetch("/api/writing/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cardId }),
    }).catch(() => {});
  };

  const handleNextChar = () => {
    setFeedback(null);
    if (charIndex < chars.length - 1) {
      setCharIndex((i) => i + 1);
    } else {
      // Completed writing all characters of this card
      if (!isLimitReached) submitWritingReview(card.id);
      
      if (cardIndex >= cards.length - 1) {
        setDone(true);
      } else {
        setCharIndex(0);
        setCardIndex((i) => i + 1);
      }
    }
  };

  const totalCardsToPractice = cards.reduce(
    (sum, c) => sum + Math.max(c.chinese.length, 1),
    0
  );

  if (done) {
    return (
      <Container size="sm" py="xl" ta="center">
        <Title order={2} mb="xs">
          Hoàn thành tập viết
        </Title>
        <Text c="dimmed" size="sm" mb="lg">
          {isLimitReached
            ? "Bạn đã hoàn thành phiên ôn tập viết chữ Hán."
            : "Bạn đã hoàn thành tập viết và đạt giới hạn từ mới hôm nay!"}
        </Text>
        <Group justify="center" mb="xl">
          <Card withBorder p="lg" radius="md">
            <Text fz={32} fw={700} c="pink.6">
              {score}/{totalChars}
            </Text>
            <Text size="sm" c="dimmed">
              Ký tự viết đạt
            </Text>
          </Card>
        </Group>
        <Group justify="center" gap="sm">
          <Button
            variant="light"
            color="pink"
            onClick={() => router.push("/")}
          >
            Quay lại trang chủ
          </Button>
          {score < totalChars && (
            <Button
              variant="filled"
              color="pink"
              onClick={() => {
                setCardIndex(0);
                setCharIndex(0);
                setScore(0);
                setTotalChars(0);
                setDone(false);
              }}
            >
              Tập viết lại các từ này
            </Button>
          )}
        </Group>
      </Container>
    );
  }

  if (!card) {
    return (
      <Container size="sm" py="xl" ta="center">
        <Text c="dimmed">Không có thẻ nào.</Text>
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

  return (
    <Container size="sm" py="lg" pb={100}>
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
          {cardIndex + 1}/{cards.length}
        </Text>
      </Group>

      <Progress
        value={((cardIndex * Math.max(card.chinese.length, 1) + charIndex + 1) / totalCardsToPractice) * 100}
        color="pink"
        size="sm"
        mb="xl"
      />

      <Card withBorder radius="lg" padding="md" mb="md" ta="center">
        <Group justify="center" gap={4} mb={8}>
          {chars.map((c, i) => (
            <Text
              key={i}
              fz={i === charIndex ? 36 : 24}
              fw={700}
              c={i === charIndex ? undefined : "dimmed"}
              style={{ opacity: i === charIndex ? 1 : 0.35 }}
            >
              {c}
            </Text>
          ))}
        </Group>
        <Text size="sm" c="dimmed">
          {card.pinyin}
        </Text>
        <Text size="sm" c="dimmed">
          {card.meaning}
        </Text>
        {chars.length > 1 && (
          <Badge size="sm" color="pink" variant="light" mt="xs">
            {charIndex + 1}/{chars.length}
          </Badge>
        )}
      </Card>

      <div
        ref={containerRef}
        style={{
          width: 280,
          height: 280,
          margin: "0 auto",
          touchAction: "none",
        }}
      />

      {loadError && (
        <Text c="red.6" size="sm" ta="center" mb="md">
          Không thể tải dữ liệu chữ &quot;{currentChar}&quot;.
        </Text>
      )}

      <Group justify="center" mt="md" mb="lg">
        <Button
          variant="outline"
          color="pink"
          leftSection={<IconPlayerPlay size={16} />}
          onClick={handleDemo}
          disabled={isAnimating}
        >
          Xem
        </Button>
        <Button
          variant="outline"
          color="pink"
          onClick={handleRewrite}
          disabled={isAnimating}
        >
          Viết lại
        </Button>
      </Group>

      {feedback && (
        <Group mt="md">
          {charIndex > 0 && (
            <Button
              variant="light"
              color="gray"
              leftSection={<IconArrowLeft size={16} />}
              onClick={handlePrevChar}
              style={{ flex: 1 }}
            >
              Ký tự trước
            </Button>
          )}
          <Button
            color="pink"
            rightSection={charIndex < chars.length - 1 ? <IconArrowRight size={16} /> : undefined}
            onClick={handleNextChar}
            style={{ flex: 1 }}
          >
            {charIndex < chars.length - 1
              ? "Ký tự tiếp"
              : cardIndex >= cards.length - 1
              ? "Xem kết quả"
              : "Thẻ tiếp"}
          </Button>
        </Group>
      )}
    </Container>
  );
}
