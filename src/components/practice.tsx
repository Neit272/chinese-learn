"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Container, Title, Text, Button, Group, Card, Progress, ActionIcon, Stack } from "@mantine/core";
import { IconRotate, IconVolume, IconCheck, IconX, IconRefresh, IconArrowLeft } from "@tabler/icons-react";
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

export function Practice({ deck, allCards = deck.cards }: { deck: DeckItem; allCards?: CardItem[] }) {
  const router = useRouter();
  const { playWord } = useAudio();

  // Questions state
  const [questions, setQuestions] = useState<CardItem[]>([]);
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [wrongIds, setWrongIds] = useState<Set<string>>(new Set());

  // Distinguish original questions from retries
  const [isRetryMode, setIsRetryMode] = useState(false);

  const question = questions[index];

  // Distractors from allCards
  const options = useMemo(() => {
    if (!question) return [];
    // Distractors are wrong choices: unique meanings that don't match the current question
    const otherMeanings = Array.from(
      new Set(
        allCards
          .filter((c) => c.id !== question.id && c.meaning.trim() !== question.meaning.trim())
          .map((c) => c.meaning.trim())
      )
    );
    const wrong = shuffle(otherMeanings).slice(0, 3);
    return shuffle([...wrong, question.meaning.trim()]);
  }, [question, allCards]);

  const handleStartQuiz = (limit: number) => {
    const shuffled = shuffle(deck.cards);
    const selectedQuestions = limit === -1 ? shuffled : shuffled.slice(0, Math.min(shuffled.length, limit));
    setQuestions(selectedQuestions);
    setIndex(0);
    setSelected(null);
    setScore(0);
    setDone(false);
    setWrongIds(new Set());
    setIsRetryMode(false);
    setStarted(true);
  };

  const handleRetryWrong = () => {
    const wrongCards = deck.cards.filter((c) => wrongIds.has(c.id));
    setQuestions(shuffle(wrongCards));
    setIndex(0);
    setSelected(null);
    setScore(0);
    setDone(false);
    setWrongIds(new Set());
    setIsRetryMode(true);
  };

  const handleSelect = (choice: string) => {
    if (selected || !question) return;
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

  // If there are 0 learned cards in the deck
  if (deck.cards.length === 0) {
    return (
      <Container size="sm" py="xl" ta="center">
        <Text fz="lg" fw={600} mb="xs">Chưa có dữ liệu ôn tập</Text>
        <Text c="dimmed" mb="xl" size="sm">
          Bài kiểm tra chỉ hiển thị các từ vựng bạn đã từng nhấn học. Hãy vào mục &quot;Học&quot; để tích lũy từ vựng trước nhé!
        </Text>
        <Group justify="center" gap="sm">
          <Button
            variant="filled"
            color="pink"
            onClick={() => router.push(`/decks/${deck.id}/study`)}
          >
            Học ngay
          </Button>
          <Button
            variant="light"
            color="pink"
            onClick={() => router.push("/")}
          >
            Quay lại trang chủ
          </Button>
        </Group>
      </Container>
    );
  }

  // Setup Screen (if not started yet)
  if (!started) {
    return (
      <Container size="sm" py="xl">
        <Card withBorder p="xl" radius="md">
          <Title order={3} ta="center" mb="sm">Kiểm tra từ vựng</Title>
          <Text size="sm" c="dimmed" ta="center" mb="xl">
            Bộ thẻ: <strong>{deck.name}</strong> ({deck.cards.length} từ đã học)
          </Text>

          <Text size="sm" fw={600} mb="md" ta="center">Chọn số lượng câu hỏi:</Text>
          <Stack gap="sm">
            {deck.cards.length >= 10 && (
              <Button color="pink" variant="light" onClick={() => handleStartQuiz(10)}>
                10 câu ngẫu nhiên
              </Button>
            )}
            {deck.cards.length >= 20 && (
              <Button color="pink" variant="light" onClick={() => handleStartQuiz(20)}>
                20 câu ngẫu nhiên
              </Button>
            )}
            {deck.cards.length >= 50 && (
              <Button color="pink" variant="light" onClick={() => handleStartQuiz(50)}>
                50 câu ngẫu nhiên
              </Button>
            )}
            <Button color="pink" onClick={() => handleStartQuiz(-1)}>
              Tất cả ({deck.cards.length} câu)
            </Button>
          </Stack>

          <Button
            variant="subtle"
            color="gray"
            mt="xl"
            fullWidth
            leftSection={<IconArrowLeft size={16} />}
            onClick={() => router.push("/")}
          >
            Quay lại trang chủ
          </Button>
        </Card>
      </Container>
    );
  }

  // Done Screen
  if (done) {
    const totalWrong = wrongIds.size;
    return (
      <Container size="sm" py="xl" ta="center">
        <Title order={2} mb="lg">
          {isRetryMode ? "Hoàn thành ôn tập câu sai" : "Hoàn thành kiểm tra"}
        </Title>
        <Group justify="center" mb="xl" gap="md">
          <Card withBorder p="lg" radius="md" style={{ minWidth: 120 }}>
            <Text fz={32} fw={700} c="pink.6">
              {score}/{questions.length}
            </Text>
            <Text size="sm" c="dimmed">
              Chính xác
            </Text>
          </Card>
          {totalWrong > 0 && (
            <Card withBorder p="lg" radius="md" style={{ minWidth: 120 }}>
              <Text fz={32} fw={700} c="red.6">
                {totalWrong}
              </Text>
              <Text size="sm" c="dimmed">
                Câu chưa thuộc
              </Text>
            </Card>
          )}
        </Group>

        <Stack gap="sm" style={{ maxWidth: 280, margin: "0 auto" }}>
          {totalWrong > 0 && (
            <Button
              color="red"
              variant="filled"
              leftSection={<IconRefresh size={16} />}
              onClick={handleRetryWrong}
            >
              Ôn lại {totalWrong} câu sai
            </Button>
          )}
          <Button
            variant="light"
            color="pink"
            leftSection={<IconRefresh size={16} />}
            onClick={() => setStarted(false)}
          >
            Làm bài test mới
          </Button>
          <Button
            variant="subtle"
            color="gray"
            onClick={() => router.push("/")}
          >
            Quay lại trang chủ
          </Button>
        </Stack>
      </Container>
    );
  }

  // Question render is safe because of setup screen and guards above
  if (!question) return null;

  const isAnswered = selected !== null;
  const showCorrectIcon = (choice: string) => isAnswered && choice === question.meaning;
  const showWrongIcon = (choice: string) => isAnswered && choice === selected && selected !== question.meaning;

  return (
    <Container size="sm" py="lg">
      <Group justify="space-between" mb="md">
        <Button
          variant="subtle"
          color="gray"
          leftSection={<IconRotate size={16} />}
          onClick={() => setStarted(false)}
          px={0}
        >
          Dừng kiểm tra
        </Button>
        <Text size="sm" c="dimmed">
          {index + 1}/{questions.length} {isRetryMode && "(Ôn câu sai)"}
        </Text>
      </Group>

      <Progress
        value={((index + 1) / questions.length) * 100}
        color="pink"
        size="sm"
        mb="xl"
      />

      <Group justify="center" gap="xs" mb="lg">
        <Text ta="center" size="xl" fw={600} className="songti-font" style={{ fontSize: 32 }}>
          {question.chinese}
        </Text>
        <ActionIcon
          variant="subtle"
          color="pink"
          size="lg"
          onClick={() => playWord(question.chinese)}
        >
          <IconVolume size={22} />
        </ActionIcon>
      </Group>

      <Text ta="center" size="sm" c="dimmed" mb="xl">
        Nghĩa của từ trên là gì?
      </Text>

      {options.map((choice) => {
        const isCurrentCorrect = showCorrectIcon(choice);
        const isCurrentWrong = showWrongIcon(choice);

        return (
          <Card
            key={choice}
            withBorder
            radius="md"
            mb="sm"
            padding="md"
            style={{
              cursor: isAnswered ? "default" : "pointer",
              backgroundColor: isCurrentCorrect
                ? "var(--mantine-color-green-0)"
                : isCurrentWrong
                ? "var(--mantine-color-red-0)"
                : undefined,
              borderColor: isCurrentCorrect
                ? "var(--mantine-color-green-6)"
                : isCurrentWrong
                ? "var(--mantine-color-red-6)"
                : undefined,
              transition: "all 0.2s ease",
            }}
            onClick={() => handleSelect(choice)}
          >
            <Group justify="space-between" wrap="nowrap">
              <Text fw={500}>{choice}</Text>
              {isCurrentCorrect && <IconCheck size={20} color="var(--mantine-color-green-6)" />}
              {isCurrentWrong && <IconX size={20} color="var(--mantine-color-red-6)" />}
            </Group>
          </Card>
        );
      })}

      {isAnswered && (
        <Button fullWidth mt="md" color="pink" onClick={next} size="lg">
          {index >= questions.length - 1 ? "Xem kết quả" : "Tiếp theo"}
        </Button>
      )}
    </Container>
  );
}
