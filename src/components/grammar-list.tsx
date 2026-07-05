"use client";

import { useState } from "react";
import { Card, Text, Group, Stack, Drawer, Divider, Badge, Accordion, Timeline } from "@mantine/core";
import { motion } from "motion/react";
import { formatGrammar } from "@/components/format-text";

interface GrammarPoint {
  id: string;
  name: string;
  chinese: string;
  slug: string;
  hskLevel: string;
  order: number;
  structures: string;
}

interface Structure {
  pattern: string;
  display?: { vi?: string; en?: string };
  meaning?: { vi?: string; en?: string };
}

const HSK_LABELS: Record<string, string> = {
  "7": "HSK 7-9",
};

const MotionCard = motion.create(Card as any);

function displayLevel(level: string): string {
  return HSK_LABELS[level] ?? `HSK ${level}`;
}

function groupByLevel(points: GrammarPoint[]): Record<string, GrammarPoint[]> {
  const groups: Record<string, GrammarPoint[]> = {};
  for (const p of points) {
    const key = displayLevel(p.hskLevel);
    if (!groups[key]) groups[key] = [];
    groups[key].push(p);
  }
  return groups;
}

function parseStructures(structures: string): Structure[] {
  try {
    return JSON.parse(structures);
  } catch {
    return [];
  }
}

function preview(text: string): string {
  const idx = text.indexOf(". ");
  if (idx === -1 || text.length <= 200) return text;
  return text.slice(0, idx + 1);
}

// Component phụ tô màu cú pháp trực quan
function GrammarStructure({ pattern }: { pattern: string }) {
  if (!pattern) return null;

  const parts = pattern.split("+");

  return (
    <Group gap="xs" align="center" wrap="wrap">
      {parts.map((part, index) => {
        const trimmed = part.trim();
        if (!trimmed) return null;

        // Nếu là placeholder (Latin hoặc kết thúc bằng dấu chấm)
        const isPlaceholder = /[a-zA-Z]/.test(trimmed) || trimmed.endsWith(".");

        return (
          <Group key={index} gap="xs" align="center" style={{ display: "inline-flex" }}>
            {index > 0 && (
              <Text size="sm" c="dimmed" fw={500}>
                +
              </Text>
            )}
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "3px 8px",
                borderRadius: "var(--mantine-radius-sm)",
                fontSize: "13px",
                fontWeight: isPlaceholder ? 500 : 700,
                backgroundColor: isPlaceholder
                  ? "var(--mantine-color-gray-1)"
                  : "rgba(230, 73, 128, 0.08)",
                color: isPlaceholder
                  ? "var(--mantine-color-gray-7)"
                  : "var(--mantine-color-pink-6)",
                border: isPlaceholder
                  ? "1px solid var(--mantine-color-gray-3)"
                  : "1px solid rgba(230, 73, 128, 0.25)",
              }}
            >
              {trimmed}
            </div>
          </Group>
        );
      })}
    </Group>
  );
}

export function GrammarList({ points }: { points: GrammarPoint[] }) {
  const [selected, setSelected] = useState<GrammarPoint | null>(null);
  const grouped = groupByLevel(points);
  const levels = Object.keys(grouped).sort();

  return (
    <>
      <Accordion variant="separated" defaultValue={levels[0]}>
        {levels.map((level) => (
          <Accordion.Item key={level} value={level}>
            <Accordion.Control>
              <Text fw={600}>{level}</Text>
            </Accordion.Control>
            <Accordion.Panel py="md">
              <Timeline active={-1} bulletSize={16} lineWidth={1.5} color="pink">
                {grouped[level].map((point) => {
                  const structs = parseStructures(point.structures);
                  const first = structs[0];

                  return (
                    <Timeline.Item
                      key={point.id}
                      bullet={
                        <div
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            backgroundColor: "var(--mantine-color-pink-6)",
                          }}
                        />
                      }
                    >
                      <MotionCard
                        withBorder
                        radius="md"
                        mb="md"
                        padding="md"
                        ml="xs"
                        style={{ cursor: "pointer" }}
                        onClick={() => setSelected(point)}
                        whileHover={{ x: 4 }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      >
                        <Group gap="xs" mb="xs">
                          <Text fw={700} size="md" c="pink.6" className="songti-font">
                            {point.chinese}
                          </Text>
                          <Text c="dimmed" size="sm" fw={500}>
                            {point.name}
                          </Text>
                        </Group>

                        {first && (
                          <Stack gap="xs">
                            <GrammarStructure pattern={first.pattern} />
                            {first.display?.vi && (
                              <Text size="sm" c="dimmed">
                                {formatGrammar(first.display.vi)}
                              </Text>
                            )}
                            {first.meaning?.vi && (
                              <Text size="sm" style={{ lineHeight: 1.6 }}>
                                {formatGrammar(preview(first.meaning.vi))}
                              </Text>
                            )}
                          </Stack>
                        )}

                        {structs.length > 1 && (
                          <Text size="xs" c="pink.6" fw={600} mt="xs">
                            +{structs.length - 1} cấu trúc khác
                          </Text>
                        )}
                      </MotionCard>
                    </Timeline.Item>
                  );
                })}
              </Timeline>
            </Accordion.Panel>
          </Accordion.Item>
        ))}
      </Accordion>

      <Drawer
        opened={!!selected}
        onClose={() => setSelected(null)}
        position="bottom"
        size="85%"
        title={selected ? `${selected.chinese} — ${selected.name}` : ""}
        padding="lg"
        styles={{
          title: { fontWeight: 700, fontSize: "18px", color: "var(--mantine-color-pink-6)" },
        }}
      >
        {selected && (
          <Stack gap="md">
            <Group gap="xs">
              <Badge color="pink" variant="light" size="sm">
                {displayLevel(selected.hskLevel)}
              </Badge>
            </Group>

            {parseStructures(selected.structures).map((s, i) => (
              <Card key={i} withBorder radius="md" p="md">
                <div style={{ marginBottom: "12px" }}>
                  <GrammarStructure pattern={s.pattern} />
                </div>

                {s.display?.vi && (
                  <Text size="sm" c="dimmed" mb="xs">
                    {formatGrammar(s.display.vi)}
                  </Text>
                )}

                {s.meaning?.vi && (
                  <>
                    <Divider my="xs" />
                    <Text size="sm" style={{ lineHeight: 1.7 }}>
                      {formatGrammar(s.meaning.vi, true)}
                    </Text>
                  </>
                )}
              </Card>
            ))}
          </Stack>
        )}
      </Drawer>
    </>
  );
}
