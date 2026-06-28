"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Container, Title, Text, Button, Group, Card, Progress, TextInput } from "@mantine/core";
import { IconRotate, IconCheck, IconX, IconArrowRight } from "@tabler/icons-react";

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
  const [cards, setCards] = useState<CardItem[]>(deck.cards);
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<"correct" | "wrong" | null>(null);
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
    if (result || !card) return;
    const isCorrect = normalize(input) === normalize(card.chinese);
    setResult(isCorrect ? "correct" : "wrong");
    if (isCorrect) setScore((s) => s + 1);
  };

  const handleNext = () => {
    setResult(null);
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
        <Text size="lg" fw={500} mb={4}>
          {card.meaning}
        </Text>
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
            if (result) handleNext();
            else handleCheck();
          }
        }}
        error={result === "wrong"}
        disabled={!!result}
        styles={{ input: { textAlign: "center", fontSize: "20px" } }}
        mb="sm"
      />

      {result === "correct" && (
        <Card withBorder radius="md" p="sm" mb="sm" bg="green.0" bd="green.6">
          <Group gap="xs">
            <IconCheck size={18} color="var(--mantine-color-green-6)" />
            <Text c="green.7" fw={500}>Đúng!</Text>
          </Group>
        </Card>
      )}

      {result === "wrong" && (
        <Card withBorder radius="md" p="sm" mb="sm" bg="red.0" bd="red.6">
          <Group gap="xs">
            <IconX size={18} color="var(--mantine-color-red-6)" />
            <Text c="red.7" fw={500}>
              Sai. Đáp án: <strong>{card.chinese}</strong>
            </Text>
          </Group>
        </Card>
      )}

      {result && (
        <Button
          fullWidth
          mt="md"
          rightSection={<IconArrowRight size={16} />}
          onClick={handleNext}
        >
          {index >= cards.length - 1 ? "Xem kết quả" : "Tiếp"}
        </Button>
      )}

      {!result && (
        <Button fullWidth mt="md" onClick={handleCheck}>
          Kiểm tra
        </Button>
      )}
    </Container>
  );
}
