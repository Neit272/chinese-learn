"use client";

import { useState } from "react";
import { Card, Text, Group, Stack, Drawer, Divider, Badge, Accordion } from "@mantine/core";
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
            <Accordion.Panel>
              {grouped[level].map((point) => {
                const structs = parseStructures(point.structures);
                const first = structs[0];

                return (
                  <Card
                    key={point.id}
                    withBorder
                    radius="md"
                    mb="sm"
                    padding="md"
                    style={{ cursor: "pointer" }}
                    onClick={() => setSelected(point)}
                  >
                    <Group gap="xs" mb={4}>
                      <Text fw={600} size="md">
                        {point.chinese}
                      </Text>
                      <Text c="dimmed" size="sm">
                        {point.name}
                      </Text>
                    </Group>

                    {first && (
                      <>
                        <Text ff="monospace" size="sm" c="pink.7" fw={500} mb={2}>
                          {first.pattern}
                        </Text>
                        {first.display?.vi && (
                          <Text size="sm" c="dimmed" mb={4}>
                            {formatGrammar(first.display.vi)}
                          </Text>
                        )}
                        {first.meaning?.vi && (
                          <Text size="sm" style={{ lineHeight: 1.6 }}>
                            {formatGrammar(preview(first.meaning.vi))}
                          </Text>
                        )}
                      </>
                    )}

                    {structs.length > 1 && (
                      <Text size="xs" c="dimmed" mt={4}>
                        +{structs.length - 1} cấu trúc khác
                      </Text>
                    )}
                  </Card>
                );
              })}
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
                <Text fw={600} size="sm" mb="xs" ff="monospace">
                  {s.pattern}
                </Text>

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
