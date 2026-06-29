"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Container, Title, Text, Button, Group, Card, Progress, ActionIcon } from "@mantine/core";
import { IconRotate, IconVolume } from "@tabler/icons-react";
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

export function Practice({ deck }: { deck: DeckItem }) {
  const router = useRouter();
  const { playWord } = useAudio();
  const [questions] = useState(() => {
    return shuffle(deck.cards).slice(0, Math.min(deck.cards.length, 10));
  });
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [wrongIds, setWrongIds] = useState<Set<string>>(new Set());

  const question = questions[index];
  const options = useMemo(() => {
    if (!question) return [];
    const wrong = shuffle(
      deck.cards.filter((c) => c.id !== question.id)
    ).slice(0, 3);
    return shuffle([...wrong.map((c) => c.meaning), question.meaning]);
  }, [question, deck.cards]);

  if (done) {
    return (
      <Container size="sm" py="xl" ta="center">
        <Title order={2} mb="lg">
          Quiz Complete
        </Title>
        <Group justify="center" mb="xl">
          <Card withBorder p="lg" radius="md">
            <Text fz={32} fw={700} c="pink.6">
              {score}/{questions.length}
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

  if (!question) {
    return (
      <Container size="sm" py="xl" ta="center">
        <Text c="dimmed">Không đủ thẻ để làm bài kiểm tra.</Text>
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

  const handleSelect = (choice: string) => {
    if (selected) return;
    setSelected(choice);
    const isCorrect = choice === question.meaning;
    if (isCorrect) {
      setScore((s) => s + 1);
    } else {
      setWrongIds((s) => new Set(s).add(question.id));
    }
  };

  const next = () => {
    setSelected(null);
    if (index >= questions.length - 1) {
      setDone(true);
    } else {
      setIndex((i) => i + 1);
    }
  };

  const isCorrect = (choice: string) =>
    selected && choice === question.meaning;
  const isWrong = (choice: string) =>
    selected && choice === selected && selected !== question.meaning;

  return (
    <Container size="sm" py="lg">
      <Group justify="space-between" mb="md">
        <Button
          variant="subtle"
          color="gray"
          leftSection={<IconRotate size={16} />}
          onClick={() => router.push(`/decks/${deck.id}`)}
          px={0}
        >
          Thoát
        </Button>
        <Text size="sm" c="dimmed">
          {index + 1}/{questions.length}
        </Text>
      </Group>

      <Progress
        value={((index + 1) / questions.length) * 100}
        color="pink"
        size="sm"
        mb="xl"
      />

      <Group justify="center" gap="xs" mb="lg">
        <Text ta="center" size="lg">
          &quot;{question.chinese}&quot; nghĩa là gì?
        </Text>
        <ActionIcon
          variant="subtle"
          color="pink"
          size="lg"
          onClick={() => playWord(question.chinese)}
        >
          <IconVolume size={20} />
        </ActionIcon>
      </Group>

      {options.map((choice) => (
        <Card
          key={choice}
          withBorder
          radius="md"
          mb="sm"
          padding="md"
          style={{
            cursor: selected ? "default" : "pointer",
            backgroundColor: isCorrect(choice)
              ? "var(--mantine-color-green-0)"
              : isWrong(choice)
              ? "var(--mantine-color-red-0)"
              : undefined,
            borderColor: isCorrect(choice)
              ? "var(--mantine-color-green-6)"
              : isWrong(choice)
              ? "var(--mantine-color-red-6)"
              : undefined,
          }}
          onClick={() => handleSelect(choice)}
        >
          <Text fw={500}>{choice}</Text>
        </Card>
      ))}

      {selected && (
        <Button fullWidth mt="md" onClick={next}>
          {index >= questions.length - 1 ? "Xem kết quả" : "Tiếp"}
        </Button>
      )}
    </Container>
  );
}
