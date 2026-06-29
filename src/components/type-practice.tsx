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

export function TypePractice({ deck }: { deck: DeckItem }) {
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

  const handleCheck = () => {
    if (inputState !== "idle" || !card) return;
    const isCorrect = normalize(input) === normalize(card.chinese);
    if (isCorrect) {
      setInputState("correct");
      setScore((s) => s + 1);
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
        <Title order={2} mb="lg">
          Hoàn thành
        </Title>
        <Group justify="center" mb="xl">
          <Card withBorder p="lg" radius="md">
            <Text fz={32} fw={700} c="pink.6">
              {score}/{cards.length}
            </Text>
            <Text size="sm" c="dimmed">
              Điểm
            </Text>
          </Card>
        </Group>
        <Group justify="center">
          <Button
            variant="light"
            color="pink"
            onClick={() => router.push(`/decks/${deck.id}`)}
          >
            Về bộ thẻ
          </Button>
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
        <Group justify="center" gap="xs" mb={4}>
          <Text size="lg" fw={500}>
            {card.meaning}
          </Text>
          <ActionIcon
            variant="subtle"
            color="pink"
            size="sm"
            onClick={() => playWord(card.chinese)}
          >
            <IconVolume size={16} />
          </ActionIcon>
        </Group>
        <Text size="sm" c="dimmed">
          {card.pinyin}
        </Text>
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
