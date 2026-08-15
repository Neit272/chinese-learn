"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Group, Text, Progress, ActionIcon, Badge, SegmentedControl, Stack } from "@mantine/core";
import { IconPlayerPlayFilled, IconChevronRight, IconBook2 } from "@tabler/icons-react";
import { motion, AnimatePresence } from "motion/react";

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
  HSK_3_0: "HSK 3.0",
  HSK_2_0: "HSK 2.0",
  HANYU: "Hán ngữ",
  GIÁO_TRÌNH_HÁN_NGỮ: "Hán ngữ",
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

  const [activeGroup, setActiveGroup] = useState<string>(groupKeys[0] || "HSK_3_0");

  if (decks.length === 0) {
    return (
      <Card withBorder p="xl" radius="lg" ta="center">
        <IconBook2 size={40} color="var(--mantine-color-pink-4)" style={{ margin: "0 auto 12px" }} />
        <Text fw={600} size="md" mb={4}>Chưa có bộ thẻ nào</Text>
        <Text c="dimmed" size="sm">
          Dữ liệu bộ từ vựng sẽ xuất hiện tại đây khi được khởi tạo.
        </Text>
      </Card>
    );
  }

  const currentDecks = grouped[activeGroup] || [];

  return (
    <Stack gap="md">
      {groupKeys.length > 1 && (
        <SegmentedControl
          value={activeGroup}
          onChange={setActiveGroup}
          data={groupKeys.map((g) => ({
            value: g,
            label: GROUP_LABELS[g] || g,
          }))}
          color="pink"
          fullWidth
          radius="md"
          size="sm"
          styles={{
            root: {
              backgroundColor: "var(--mantine-color-default)",
              border: "1px solid var(--mantine-color-default-border)",
            },
            label: {
              fontWeight: 600,
              fontSize: "13px",
            },
          }}
        />
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={activeGroup}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
        >
          <Stack gap="xs">
            {currentDecks.map((deck) => {
              const pct =
                deck.cardCount > 0
                  ? Math.round((deck.learned / deck.cardCount) * 100)
                  : 0;

              return (
                <MotionCard
                  key={deck.id}
                  withBorder
                  radius="lg"
                  padding="md"
                  style={{
                    cursor: "pointer",
                    transition: "border-color 0.2s ease, box-shadow 0.2s ease",
                  }}
                  onClick={() => router.push(`/decks/${deck.id}`)}
                  whileHover={{ y: -2, scale: 1.005 }}
                  whileTap={{ scale: 0.99 }}
                  transition={{ type: "spring", stiffness: 350, damping: 25 }}
                >
                  <Group justify="space-between" mb={8} wrap="nowrap">
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Group gap="xs" align="center" mb={4} wrap="nowrap">
                        <Text fw={600} size="sm" lineClamp={1}>
                          {deck.name}
                        </Text>
                        {deck.hskLevel && (
                          <Badge color="pink" variant="light" size="xs" radius="sm" style={{ flexShrink: 0 }}>
                            HSK {deck.hskLevel}
                          </Badge>
                        )}
                      </Group>
                      <Text size="xs" c="dimmed">
                        {deck.learned} / {deck.cardCount} thẻ đã học
                      </Text>
                    </div>

                    <Group gap="xs" wrap="nowrap" style={{ flexShrink: 0 }}>
                      {deck.dueCount !== undefined && deck.dueCount > 0 && (
                        <Badge color="red" variant="light" size="xs">
                          {deck.dueCount} cần ôn
                        </Badge>
                      )}
                      <ActionIcon
                        variant={isStudyDisabled ? "subtle" : "light"}
                        color="pink"
                        size="lg"
                        radius="xl"
                        title={isStudyDisabled ? "Ôn tập các từ đã học" : "Học bộ thẻ này"}
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/decks/${deck.id}/study`);
                        }}
                      >
                        <IconPlayerPlayFilled size={15} />
                      </ActionIcon>
                    </Group>
                  </Group>

                  <Group gap="xs" align="center">
                    <Progress
                      value={pct}
                      color="pink"
                      size="sm"
                      radius="xl"
                      style={{ flex: 1 }}
                    />
                    <Text size="xs" fw={600} c="pink.6" style={{ minWidth: 32, textAlign: "right" }}>
                      {pct}%
                    </Text>
                  </Group>
                </MotionCard>
              );
            })}
          </Stack>
        </motion.div>
      </AnimatePresence>
    </Stack>
  );
}

