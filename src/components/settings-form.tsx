"use client";

import { useState } from "react";
import { Card, TextInput, Slider, Switch, Group, Text, Button, SegmentedControl } from "@mantine/core";
import { IconUser, IconCalendarClock, IconMoon, IconVolume } from "@tabler/icons-react";
import { useMantineColorScheme } from "@mantine/core";
import { useAudioPrefs } from "@/hooks/use-audio-prefs";
import { useAppSettings } from "@/hooks/use-app-settings";

interface UserData {
  id: string;
  name: string;
  newCardLimit: number;
  writingLimit: number;
}

export function SettingsForm({ user }: { user: UserData | null }) {
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const { gender, setGender } = useAudioPrefs();
  const { amoledMode, setAmoledMode } = useAppSettings();
  const [name, setName] = useState(user?.name ?? "");
  const [limit, setLimit] = useState(user?.newCardLimit ?? 20);
  const [writingLimit, setWritingLimit] = useState(user?.writingLimit ?? 10);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const isDark = colorScheme === "dark";

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, newCardLimit: limit, writingLimit }),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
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
        <Group gap="xs" mb="md">
          <IconCalendarClock size={18} color="var(--mantine-color-pink-5)" />
          <Text size="sm" fw={500}>
            Thẻ viết mới mỗi ngày
          </Text>
        </Group>
        <Text ta="center" fz={28} fw={700} c="pink.6" mb="xs">
          {Math.max(1, writingLimit)}
        </Text>
        <Slider
          min={0}
          max={100}
          step={5}
          value={writingLimit}
          onChange={setWritingLimit}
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




      <Card withBorder radius="md" padding="md" mb="md">
        <Group gap="xs" mb="md">
          <IconVolume size={18} color="var(--mantine-color-pink-5)" />
          <Text size="sm" fw={500}>
            Giọng đọc
          </Text>
        </Group>
        <SegmentedControl
          value={gender}
          onChange={(v) => setGender(v as "male" | "female")}
          data={[
            { value: "male", label: "Nam" },
            { value: "female", label: "Nữ" },
          ]}
          fullWidth
          color="pink"
        />
      </Card>

      <Button fullWidth color="pink" onClick={handleSave} loading={loading} disabled={loading}>
        {saved ? "Đã lưu thành công" : "Lưu cài đặt"}
      </Button>
    </>
  );
}
