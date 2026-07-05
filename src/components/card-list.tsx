"use client";

import { useState, useMemo } from "react";
import { Card, Text, Group, Drawer, Stack, Divider, ActionIcon, TextInput } from "@mantine/core";
import { IconVolume, IconSearch } from "@tabler/icons-react";
import { useAudio } from "@/hooks/use-audio";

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
      <Card withBorder p="xl" radius="md" ta="center">
        <Text c="dimmed" size="sm">
          Chưa có thẻ nào trong bộ này.
        </Text>
      </Card>
    );
  }

  return (
    <>
      <TextInput
        placeholder="Tìm thẻ..."
        leftSection={<IconSearch size={16} />}
        value={search}
        onChange={(e) => setSearch(e.currentTarget.value)}
        mb="md"
      />

      {filtered.length === 0 ? (
        <Text c="dimmed" ta="center" py="xl" size="sm">
          Không tìm thấy thẻ nào cho &quot;{search}&quot;
        </Text>
      ) : (
        filtered.map((card) => (
        <Card
          key={card.id}
          withBorder
          radius="md"
          mb="xs"
          padding="sm"
          style={{ cursor: "pointer" }}
          onClick={() => setSelected(card)}
        >
          <Group gap="xs" wrap="nowrap" align="center">
            <Text fw={600} size="md" style={{ minWidth: 60 }}>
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
            <Text c="dimmed" size="sm" style={{ minWidth: 80 }}>
              {card.pinyin}
            </Text>
            <Text c="dimmed" size="sm" lineClamp={1}>
              {card.meaning}
            </Text>
          </Group>
        </Card>
      )))}

      <Drawer
        opened={!!selected}
        onClose={() => setSelected(null)}
        position="bottom"
        size="60%"
        title={
          <Group gap="xs">
            <Text>{selected?.chinese}</Text>
            <ActionIcon
              variant="subtle"
              color="pink"
              size="sm"
              onClick={() => selected && playWord(selected.chinese)}
            >
              <IconVolume size={16} />
            </ActionIcon>
          </Group>
        }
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
                  <Text c="dimmed">{selected.exampleSentence}</Text>
                </div>
              </>
            )}
            {selected.notes && (
              <>
                <Divider />
                <div>
                  <Text size="sm" fw={600}>
                    Ghi chú
                  </Text>
                  <Text c="dimmed">{selected.notes}</Text>
                </div>
              </>
            )}
          </Stack>
        )}
      </Drawer>
    </>
  );
}
