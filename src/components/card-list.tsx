"use client";

import { useState, useMemo } from "react";
import { Card, Text, Group, Drawer, Stack, Divider, ActionIcon, TextInput, Badge, Box } from "@mantine/core";
import { IconVolume, IconSearch, IconChevronRight } from "@tabler/icons-react";
import { useAudio } from "@/hooks/use-audio";
import { highlightVocab } from "@/components/highlight-vocab";

interface CardItem {
  id: string;
  chinese: string;
  pinyin: string;
  meaning: string;
  exampleSentence: string;
  notes: string;
}

export function CardList({ cards }: { cards: CardItem[] }) {
  const [selected, setSelected] = useState<CardItem | null>(null);
  const [search, setSearch] = useState("");

  const { playWord } = useAudio();

  const filtered = useMemo(() => {
    if (!search.trim()) return cards;
    const q = search.trim().toLowerCase();
    return cards.filter(
      (c) =>
        c.chinese.includes(q) ||
        c.pinyin.toLowerCase().includes(q) ||
        c.meaning.toLowerCase().includes(q)
    );
  }, [cards, search]);

  if (cards.length === 0) {
    return (
      <Card withBorder p="xl" radius="lg" ta="center">
        <Text c="dimmed" size="sm">
          Chưa có thẻ nào trong bộ này.
        </Text>
      </Card>
    );
  }

  return (
    <>
      <TextInput
        placeholder="Tìm từ vựng, bính âm hoặc nghĩa..."
        leftSection={<IconSearch size={16} />}
        value={search}
        onChange={(e) => setSearch(e.currentTarget.value)}
        mb="md"
        radius="md"
        size="md"
      />

      {filtered.length === 0 ? (
        <Text c="dimmed" ta="center" py="xl" size="sm">
          Không tìm thấy từ vựng nào phù hợp cho &quot;{search}&quot;
        </Text>
      ) : (
        <Stack gap="xs">
          {filtered.map((card) => (
            <Card
              key={card.id}
              withBorder
              radius="md"
              padding="sm"
              style={{
                cursor: "pointer",
                transition: "border-color 0.15s ease, transform 0.15s ease",
              }}
              onClick={() => setSelected(card)}
            >
              <Group justify="space-between" wrap="nowrap" align="center">
                <Group gap="sm" wrap="nowrap" align="center" style={{ flex: 1, minWidth: 0 }}>
                  <Text fw={600} fz={20} className="songti-font" style={{ minWidth: 54, lineHeight: 1.2 }}>
                    {card.chinese}
                  </Text>
                  <ActionIcon
                    variant="subtle"
                    color="pink"
                    size="sm"
                    radius="xl"
                    onClick={(e) => {
                      e.stopPropagation();
                      playWord(card.chinese);
                    }}
                  >
                    <IconVolume size={16} />
                  </ActionIcon>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <Text size="xs" fw={500} c="pink.6" lineClamp={1}>
                      {card.pinyin}
                    </Text>
                    <Text size="sm" c="dimmed" lineClamp={1}>
                      {card.meaning}
                    </Text>
                  </div>
                </Group>
                <IconChevronRight size={16} color="var(--mantine-color-gray-4)" style={{ flexShrink: 0 }} />
              </Group>
            </Card>
          ))}
        </Stack>
      )}

      <Drawer
        opened={!!selected}
        onClose={() => setSelected(null)}
        position="bottom"
        size="70%"
        radius="lg"
        title={
          <Group gap="xs" align="center">
            <Text fw={700} fz={24} className="songti-font">
              {selected?.chinese}
            </Text>
            <ActionIcon
              variant="light"
              color="pink"
              size="md"
              radius="xl"
              onClick={() => selected && playWord(selected.chinese)}
            >
              <IconVolume size={18} />
            </ActionIcon>
          </Group>
        }
      >
        {selected && (
          <Stack gap="md" mt="xs">
            <Box>
              <Text size="xs" fw={600} c="dimmed" tt="uppercase" mb={2}>
                Bính âm (Pinyin)
              </Text>
              <Text size="md" fw={600} c="pink.6">
                {selected.pinyin}
              </Text>
            </Box>

            <Divider />

            <Box>
              <Text size="xs" fw={600} c="dimmed" tt="uppercase" mb={2}>
                Nghĩa tiếng Việt
              </Text>
              <Text size="md" fw={500}>
                {selected.meaning}
              </Text>
            </Box>

            {selected.exampleSentence && (
              <>
                <Divider />
                <Box>
                  <Text size="xs" fw={600} c="dimmed" tt="uppercase" mb={4}>
                    Câu ví dụ minh họa
                  </Text>
                  {(() => {
                    const s = selected.exampleSentence;
                    const idx = s.lastIndexOf(" (");
                    if (idx === -1) {
                      return (
                        <Text size="sm" style={{ lineHeight: 1.6 }}>
                          {highlightVocab(s, selected.chinese)}
                        </Text>
                      );
                    }
                    return (
                      <>
                        <Text size="sm" style={{ lineHeight: 1.6 }}>
                          {highlightVocab(s.slice(0, idx), selected.chinese)}
                        </Text>
                        <Text size="xs" c="dimmed" mt={3}>
                          {s.slice(idx + 2, -1)}
                        </Text>
                      </>
                    );
                  })()}
                </Box>
              </>
            )}

            {selected.notes && (
              <>
                <Divider />
                <Box>
                  <Text size="xs" fw={600} c="dimmed" tt="uppercase" mb={2}>
                    Ghi chú
                  </Text>
                  <Text size="sm" c="dimmed">
                    {selected.notes}
                  </Text>
                </Box>
              </>
            )}
          </Stack>
        )}
      </Drawer>
    </>
  );
}

