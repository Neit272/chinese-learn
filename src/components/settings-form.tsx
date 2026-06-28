"use client";

import { useState } from "react";
import { Card, TextInput, Slider, Switch, Group, Text, Button } from "@mantine/core";
import { IconUser, IconCalendarClock, IconMoon } from "@tabler/icons-react";
import { useMantineColorScheme } from "@mantine/core";

interface UserData {
  id: string;
  name: string;
  newCardLimit: number;
}

export function SettingsForm({ user }: { user: UserData | null }) {
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const [name, setName] = useState(user?.name ?? "");
  const [limit, setLimit] = useState(user?.newCardLimit ?? 20);
  const [saved, setSaved] = useState(false);
  const isDark = colorScheme === "dark";

  const handleSave = async () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <>
      <Card withBorder radius="md" padding="md" mb="md">
        <Group gap="xs" mb="xs">
          <IconUser size={18} color="var(--mantine-color-pink-5)" />
          <Text size="sm" fw={500}>
            Tên hiển thị
          </Text>
        </Group>
        <TextInput
          placeholder="Tên của bạn"
          value={name}
          onChange={(e) => setName(e.currentTarget.value)}
        />
      </Card>

      <Card withBorder radius="md" padding="md" mb="md">
        <Group gap="xs" mb="md">
          <IconCalendarClock size={18} color="var(--mantine-color-pink-5)" />
          <Text size="sm" fw={500}>
            Thẻ mới mỗi ngày
          </Text>
        </Group>
        <Text ta="center" fz={28} fw={700} c="pink.6" mb="xs">
          {Math.max(1, limit)}
        </Text>
        <Slider
          min={0}
          max={100}
          step={5}
          value={limit}
          onChange={setLimit}
          marks={[
            { value: 0, label: "1" },
            { value: 50, label: "50" },
            { value: 100, label: "100" },
          ]}
          mb="xl"
        />
      </Card>

      <Card withBorder radius="md" padding="md" mb="md">
        <Group justify="space-between">
          <Group gap="xs">
            <IconMoon size={18} color="var(--mantine-color-pink-5)" />
            <div>
              <Text size="sm" fw={500}>
                Chế độ tối
              </Text>
              <Text size="xs" c="dimmed">
                {isDark ? "Tối" : "Sáng"}
              </Text>
            </div>
          </Group>
          <Switch
            checked={isDark}
            onChange={() => setColorScheme(isDark ? "light" : "dark")}
            color="pink"
          />
        </Group>
      </Card>

      <Button fullWidth color="pink" onClick={handleSave}>
        {saved ? "Đã lưu" : "Lưu"}
      </Button>
    </>
  );
}
