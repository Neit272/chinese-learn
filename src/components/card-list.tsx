"use client";

import { useState } from "react";
import { Card, Text, Group, Drawer, Stack, Divider } from "@mantine/core";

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
      {cards.map((card) => (
        <Card
          key={card.id}
          withBorder
          radius="md"
          mb="xs"
          padding="sm"
          style={{ cursor: "pointer" }}
          onClick={() => setSelected(card)}
        >
          <Group gap="xs" wrap="nowrap" align="baseline">
            <Text fw={600} size="md" style={{ minWidth: 60 }}>
              {card.chinese}
            </Text>
            <Text c="dimmed" size="sm" style={{ minWidth: 80 }}>
              {card.pinyin}
            </Text>
            <Text c="dimmed" size="sm" lineClamp={1}>
              {card.meaning}
            </Text>
          </Group>
        </Card>
      ))}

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
