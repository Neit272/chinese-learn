"use client";

import { Group, Button, Badge } from "@mantine/core";
import { IconArrowLeft, IconPlayerPlayFilled, IconClipboardText, IconPencil, IconWriting } from "@tabler/icons-react";
import { useRouter } from "next/navigation";

export function BackButton() {
  const router = useRouter();
  return (
    <Button
      variant="subtle"
      color="gray"
      leftSection={<IconArrowLeft size={18} />}
      onClick={() => router.push("/")}
      px={0}
    >
      Bộ thẻ
    </Button>
  );
}

export function GroupActions({ deckId }: { deckId: string }) {
  const router = useRouter();
  return (
    <>
      <Group grow mb="xs" mt="md">
        <Button
          leftSection={<IconPlayerPlayFilled size={16} />}
          onClick={() => router.push(`/decks/${deckId}/study`)}
          fullWidth
        >
          Học
        </Button>
        <Button
          variant="outline"
          color="pink"
          leftSection={<IconClipboardText size={16} />}
          onClick={() => router.push(`/practice/${deckId}`)}
          fullWidth
        >
          Kiểm tra
        </Button>
      </Group>
      <Group grow mb="lg">
        <Button
          variant="outline"
          color="pink"
          leftSection={<IconPencil size={16} />}
          onClick={() => router.push(`/practice/${deckId}/type`)}
          fullWidth
        >
          Viết
        </Button>
        <Button
          variant="outline"
          color="pink"
          leftSection={<IconWriting size={16} />}
          onClick={() => router.push(`/practice/${deckId}/handwrite`)}
          fullWidth
        >
          Tập viết
        </Button>
      </Group>
    </>
  );
}

export function DeckBadge({ level }: { level: string }) {
  return (
    <Badge color="pink" variant="light">
      HSK {level}
    </Badge>
  );
}
