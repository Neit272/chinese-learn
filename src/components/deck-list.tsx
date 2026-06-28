"use client";

import { useRouter } from "next/navigation";
import { Accordion, Card, Group, Text, Progress, ActionIcon } from "@mantine/core";
import { IconPlayerPlayFilled } from "@tabler/icons-react";

interface DeckItem {
  id: string;
  name: string;
  group: string;
  hskLevel: string;
  cardCount: number;
  learned: number;
}

const GROUP_LABELS: Record<string, string> = {
  HSK_2_0: "HSK 2.0",
  HSK_3_0: "HSK 3.0",
  GIÁO_TRÌNH_HÁN_NGỮ: "Giáo trình Hán ngữ",
};

function groupDecks(decks: DeckItem[]): Record<string, DeckItem[]> {
  const groups: Record<string, DeckItem[]> = {};
  for (const d of decks) {
    const key = d.group || "Khác";
    if (!groups[key]) groups[key] = [];
    groups[key].push(d);
  }
  return groups;
}

export function DeckList({ decks }: { decks: DeckItem[] }) {
  const router = useRouter();

  if (decks.length === 0) {
    return (
      <Card withBorder p="xl" radius="md" ta="center">
        <Text c="dimmed" size="sm">
          Chưa có bộ thẻ nào.
        </Text>
      </Card>
    );
  }

  const grouped = groupDecks(decks);
  const groupKeys = Object.keys(grouped).sort();

  return (
    <Accordion variant="separated" defaultValue={groupKeys[0]}>
      {groupKeys.map((group) => {
        const label = GROUP_LABELS[group] || group;
        return (
          <Accordion.Item key={group} value={group}>
            <Accordion.Control>
              <Text fw={600}>{label}</Text>
            </Accordion.Control>
            <Accordion.Panel>
              {grouped[group].map((deck) => {
                const pct =
                  deck.cardCount > 0
                    ? Math.round((deck.learned / deck.cardCount) * 100)
                    : 0;

                return (
                  <Card
                    key={deck.id}
                    withBorder
                    radius="md"
                    mb="sm"
                    padding="md"
                    style={{ cursor: "pointer" }}
                    onClick={() => router.push(`/decks/${deck.id}`)}
                  >
                    <Group justify="space-between" mb={6}>
                      <div style={{ flex: 1 }}>
                        <Text fw={500} size="sm" lineClamp={1}>
                          {deck.name}
                        </Text>
                        {deck.hskLevel && (
                          <Text size="xs" c="dimmed">
                            HSK {deck.hskLevel}
                          </Text>
                        )}
                      </div>
                      <ActionIcon
                        variant="light"
                        color="pink"
                        size="lg"
                        radius="xl"
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/decks/${deck.id}/study`);
                        }}
                      >
                        <IconPlayerPlayFilled size={16} />
                      </ActionIcon>
                    </Group>
                    <Progress value={pct} color="pink" size="sm" radius="xl" />
                    <Text size="xs" c="dimmed" mt={4}>
                      {deck.learned}/{deck.cardCount} thẻ đã học
                    </Text>
                  </Card>
                );
              })}
            </Accordion.Panel>
          </Accordion.Item>
        );
      })}
    </Accordion>
  );
}
