"use client";

import { useRouter } from "next/navigation";
import { Accordion, Card, Group, Text, Progress, ActionIcon, Badge } from "@mantine/core";
import { IconPlayerPlayFilled } from "@tabler/icons-react";
import { motion } from "motion/react";

interface DeckItem {
  id: string;
  name: string;
  group: string;
  hskLevel: string;
  cardCount: number;
  learned: number;
  dueCount?: number;
}

const MotionCard = motion.create(Card as any);


const GROUP_LABELS: Record<string, string> = {
  HSK_2_0: "HSK 2.0",
  HSK_3_0: "HSK 3.0",
  HANYU: "Giáo trình Hán ngữ",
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

export function DeckList({ decks, isStudyDisabled = false }: { decks: DeckItem[]; isStudyDisabled?: boolean }) {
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

  const groupOrder: Record<string, number> = {
    HSK_3_0: 1,
    HSK_2_0: 2,
    HANYU: 3,
    GIÁO_TRÌNH_HÁN_NGỮ: 3,
  };

  const grouped = groupDecks(decks);
  const groupKeys = Object.keys(grouped).sort((a, b) => {
    const orderA = groupOrder[a] ?? 99;
    const orderB = groupOrder[b] ?? 99;
    return orderA - orderB;
  });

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
                  <MotionCard
                    key={deck.id}
                    withBorder
                    radius="md"
                    mb="sm"
                    padding="md"
                    style={{ cursor: "pointer" }}
                    onClick={() => router.push(`/decks/${deck.id}`)}
                    whileHover={{ y: -3, scale: 1.01 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <Group justify="space-between" mb={6} wrap="nowrap">
                      <div style={{ flex: 1 }}>
                        <Group gap="xs" align="center" mb={4} wrap="nowrap">
                          <Text fw={500} size="sm" lineClamp={1}>
                            {deck.name}
                          </Text>
                          {deck.hskLevel && (
                            <Badge color="pink" variant="light" size="xs" radius="sm" style={{ flexShrink: 0 }}>
                              HSK {deck.hskLevel}
                            </Badge>
                          )}
                        </Group>
                      </div>
                      <Group gap="xs" wrap="nowrap" style={{ flexShrink: 0 }}>
                        {deck.dueCount !== undefined && deck.dueCount > 0 && (
                          <Badge color="red" variant="light" size="xs">
                            {deck.dueCount} cần ôn
                          </Badge>
                        )}
                        <ActionIcon
                          variant="light"
                          color="pink"
                          size="lg"
                          radius="xl"
                          disabled={isStudyDisabled}
                          style={{ opacity: isStudyDisabled ? 0.5 : 1 }}
                          title={isStudyDisabled ? "Đã đạt giới hạn từ mới hôm nay" : "Học bộ thẻ này"}
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/decks/${deck.id}/study`);
                          }}
                        >
                          <IconPlayerPlayFilled size={16} />
                        </ActionIcon>
                      </Group>
                    </Group>
                    <Progress value={pct} color="pink" size="sm" radius="xl" />
                    <Text size="xs" c="dimmed" mt={4}>
                      {deck.learned}/{deck.cardCount} thẻ đã học
                    </Text>
                  </MotionCard>
                );
              })}
            </Accordion.Panel>
          </Accordion.Item>
        );
      })}
    </Accordion>
  );
}
