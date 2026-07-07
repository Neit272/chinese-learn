"use client";

import { useState, useEffect } from "react";
import {
  TextInput,
  Card,
  Text,
  Group,
  Badge,
  Stack,
  Divider,
  ActionIcon,
  Collapse,
  Box,
} from "@mantine/core";
import { IconSearch, IconVolume, IconChevronDown, IconChevronUp } from "@tabler/icons-react";
import { highlightVocab } from "@/components/highlight-vocab";
import { useAudio } from "@/hooks/use-audio";
import { motion, AnimatePresence } from "motion/react";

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
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { playWord } = useAudio();

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setExpandedId(null);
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

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <>
      <TextInput
        placeholder="Tìm từ, bính âm (pinyin), hoặc nghĩa tiếng Việt..."
        leftSection={<IconSearch size={16} />}
        value={query}
        onChange={(e) => setQuery(e.currentTarget.value)}
        autoFocus
        mb="md"
        size="lg"
      />

      <Stack gap="xs">
        {results.map((card) => {
          const isExpanded = expandedId === card.id;
          const hasDetails = card.exampleSentence || card.notes;

          return (
            <Card
              key={card.id}
              withBorder
              radius="md"
              padding="md"
              style={{
                cursor: "pointer",
                transition: "all 0.2s ease",
                borderColor: isExpanded ? "var(--mantine-color-pink-5)" : undefined,
                boxShadow: isExpanded ? "var(--mantine-shadow-xs)" : undefined,
              }}
              onClick={() => toggleExpand(card.id)}
            >
              <Group justify="space-between" align="center" wrap="nowrap">
                <Group gap="xs" align="center">
                  <Text fw={600} size="lg" className="songti-font" style={{ fontSize: 20 }}>
                    {card.chinese}
                  </Text>
                  <ActionIcon
                    variant="subtle"
                    color="pink"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      playWord(card.chinese);
                    }}
                  >
                    <IconVolume size={16} />
                  </ActionIcon>
                  <Text size="sm" c="dimmed" style={{ marginLeft: 4 }}>
                    ({card.pinyin})
                  </Text>
                </Group>
                <Group gap="xs" wrap="nowrap" style={{ flexShrink: 0 }}>
                  <Badge size="xs" variant="light" color="pink">
                    {card.deck.name}
                  </Badge>
                  {hasDetails && (
                    <ActionIcon variant="transparent" color="gray" size="sm">
                      {isExpanded ? <IconChevronUp size={16} /> : <IconChevronDown size={16} />}
                    </ActionIcon>
                  )}
                </Group>
              </Group>

              <Text size="sm" mt="xs" style={{ wordBreak: "break-word" }}>
                {card.meaning}
              </Text>

              <Collapse expanded={isExpanded}>
                <Box mt="md">
                  <Divider mb="xs" />
                  <Stack gap="xs">
                    {card.exampleSentence && (
                      <div>
                        <Text size="xs" fw={600} c="pink.6" mb={2}>
                          Ví dụ minh họa:
                        </Text>
                        {(() => {
                          const s = card.exampleSentence;
                          const idx = s.lastIndexOf(" (");
                          if (idx === -1) {
                            return (
                              <Text size="sm" style={{ lineHeight: 1.5 }}>
                                {highlightVocab(s, card.chinese)}
                              </Text>
                            );
                          }
                          return (
                            <>
                              <Text size="sm" style={{ lineHeight: 1.5 }}>
                                {highlightVocab(s.slice(0, idx), card.chinese)}
                              </Text>
                              <Text size="xs" c="dimmed" mt={1}>
                                {s.slice(idx + 2, -1)}
                              </Text>
                            </>
                          );
                        })()}
                      </div>
                    )}
                    {card.notes && (
                      <div>
                        <Text size="xs" fw={600} c="dimmed" mb={2}>
                          Ghi chú:
                        </Text>
                        <Text size="xs" c="dimmed">
                          {card.notes}
                        </Text>
                      </div>
                    )}
                  </Stack>
                </Box>
              </Collapse>
            </Card>
          );
        })}
      </Stack>

      {query && results.length === 0 && (
        <Text c="dimmed" ta="center" mt="xl" size="sm">
          Không tìm thấy từ vựng nào phù hợp cho &quot;{query}&quot;
        </Text>
      )}
    </>
  );
}
