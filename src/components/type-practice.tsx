"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Container, Title, Text, Button, Group, Card, Progress, TextInput, ActionIcon } from "@mantine/core";
import { IconRotate, IconArrowRight, IconVolume } from "@tabler/icons-react";
import { useAudio } from "@/hooks/use-audio";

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

function normalize(str: string): string {
  return str.trim().replace(/\s+/g, "");
}

export function TypePractice({
  deck,
  isLimitReached = false,
}: {
  deck: DeckItem;
  isLimitReached?: boolean;
}) {
  const router = useRouter();
  const { playWord } = useAudio();
  const [cards, setCards] = useState<CardItem[]>(deck.cards);
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState("");
  const [inputState, setInputState] = useState<"idle" | "correct" | "wrong">("idle");
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setCards((prev) => {
      if (prev.length > 0 && prev[0].id === deck.cards[0]?.id) return prev;
      return shuffle(deck.cards);
    });
  }, [deck.cards]);

  const card = cards[index];

  const submitWritingReview = (cardId: string) => {
    fetch("/api/writing/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cardId }),
    }).catch(() => {});
  };

  const handleCheck = () => {
    if (inputState !== "idle" || !card) return;
    const isCorrect = normalize(input) === normalize(card.chinese);
    if (isCorrect) {
      setInputState("correct");
      setScore((s) => s + 1);
      if (!isLimitReached) submitWritingReview(card.id);
    } else {
      setInput(card.chinese);
      setInputState("wrong");
    }
  };

  const handleNext = () => {
    setInputState("idle");
    setInput("");
    if (index >= cards.length - 1) {
      setDone(true);
    } else {
      setIndex((i) => i + 1);
    }
  };

  useEffect(() => {
    if (!done) inputRef.current?.focus();
  }, [index, done]);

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
              {score}/{cards.length}
            </Text>
            <Text size="sm" c="dimmed">
              Từ viết đạt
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
          {score < cards.length && (
            <Button
              variant="filled"
              color="pink"
              onClick={() => {
                setIndex(0);
                setInput("");
                setInputState("idle");
                setScore(0);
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
          {index + 1}/{cards.length}
        </Text>
      </Group>

      <Progress
        value={((index + 1) / cards.length) * 100}
        color="pink"
        size="sm"
        mb="xl"
      />

      <Card withBorder radius="lg" padding="xl" mb="lg" ta="center">
        <Text size="lg" fw={500} mb={4}>
          {card.meaning}
        </Text>
        <Text size="sm" c="dimmed" mb={inputState !== "idle" ? "xs" : 0}>
          {card.pinyin}
        </Text>
        {inputState !== "idle" && (
          <Text fz={28} fw={700} c={inputState === "correct" ? "green.6" : "red.6"} mt="xs">
            {card.chinese}
          </Text>
        )}
        <Group justify="center" mt="xs">
          <ActionIcon
            variant="subtle"
            color="pink"
            size="md"
            onClick={() => playWord(card.chinese)}
          >
            <IconVolume size={18} />
          </ActionIcon>
        </Group>
      </Card>

      <TextInput
        ref={inputRef}
        size="lg"
        placeholder="Nhập Hán tự..."
        value={input}
        onChange={(e) => setInput(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            if (inputState !== "idle") handleNext();
            else handleCheck();
          }
        }}
        disabled={inputState !== "idle"}
        styles={{
          input: {
            textAlign: "center",
            fontSize: "24px",
            fontWeight: 700,
            borderColor: inputState === "correct"
              ? "var(--mantine-color-green-6)"
              : inputState === "wrong"
              ? "var(--mantine-color-red-6)"
              : undefined,
            color: inputState === "correct"
              ? "var(--mantine-color-green-6)"
              : inputState === "wrong"
              ? "var(--mantine-color-red-6)"
              : undefined,
          },
        }}
        mb="sm"
      />

      {inputState !== "idle" && (
        <Button
          fullWidth
          mt="md"
          rightSection={<IconArrowRight size={16} />}
          onClick={handleNext}
        >
          {index >= cards.length - 1 ? "Xem kết quả" : "Tiếp"}
        </Button>
      )}

      {inputState === "idle" && (
        <Button fullWidth mt="md" onClick={handleCheck}>
          Kiểm tra
        </Button>
      )}
    </Container>
  );
}
