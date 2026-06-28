"use client";

import { useState, useEffect, useCallback } from "react";
import {
  TextInput,
  Card,
  Text,
  Group,
  Badge,
  Drawer,
  Stack,
  Divider,
} from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";
import { highlightVocab } from "@/components/highlight-vocab";

interface CardResult {
  id: string;
  chinese: string;
  pinyin: string;
  meaning: string;
  exampleSentence: string;
  notes: string;
  deck: { name: string; hskLevel: string };
}

export function DictionarySearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CardResult[]>([]);
  const [selected, setSelected] = useState<CardResult | null>(null);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/dictionary?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data);
      } catch {
        setResults([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <>
      <TextInput
        placeholder="Tìm từ, pinyin, hoặc nghĩa..."
        leftSection={<IconSearch size={16} />}
        value={query}
        onChange={(e) => setQuery(e.currentTarget.value)}
        autoFocus
        mb="md"
        size="lg"
      />

      {results.map((card) => (
        <Card
          key={card.id}
          withBorder
          radius="md"
          mb="xs"
          padding="sm"
          style={{ cursor: "pointer" }}
          onClick={() => setSelected(card)}
        >
          <Group justify="space-between" mb={2}>
            <Text fw={600} size="md">
              {card.chinese}
            </Text>
            <Badge size="xs" variant="light" color="pink">
              {card.deck.name}
            </Badge>
          </Group>
          <Text size="sm" c="dimmed">
            {card.pinyin}
          </Text>
          <Text size="sm">{card.meaning}</Text>
        </Card>
      ))}

      {query && results.length === 0 && (
        <Text c="dimmed" ta="center" mt="xl">
          Không tìm thấy kết quả cho &quot;{query}&quot;
        </Text>
      )}

      <Drawer
        opened={!!selected}
        onClose={() => setSelected(null)}
        position="bottom"
        size="60%"
        title={selected?.chinese}
      >
        {selected && (
          <Stack gap="sm">
            <div>
              <Text size="sm" fw={600}>
                Pinyin
              </Text>
              <Text c="dimmed">{selected.pinyin}</Text>
            </div>
            <Divider />
            <div>
              <Text size="sm" fw={600}>
                Nghĩa
              </Text>
              <Text c="dimmed">{selected.meaning}</Text>
            </div>
            {selected.exampleSentence && (
              <>
                <Divider />
                <div>
                  <Text size="sm" fw={600}>
                    Ví dụ
                  </Text>
                  <Text c="dimmed">{highlightVocab(selected.exampleSentence, selected.chinese)}</Text>
                </div>
              </>
            )}
            <Divider />
            <Text size="xs" c="dimmed">
              Nguồn: {selected.deck.name}
            </Text>
          </Stack>
        )}
      </Drawer>
    </>
  );
}
