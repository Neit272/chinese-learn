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

export function GroupActions({
  deckId,
  isStudyDisabled = false,
  isWritingDisabled = false,
}: {
  deckId: string;
  isStudyDisabled?: boolean;
  isWritingDisabled?: boolean;
}) {
  const router = useRouter();
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "16px", marginBottom: "20px" }}>
      <Button
        leftSection={<IconPlayerPlayFilled size={17} />}
        onClick={() => router.push(`/decks/${deckId}/study`)}
        color="pink"
        radius="md"
        size="sm"
        px="xs"
        styles={{
          root: {
            height: "46px",
            fontWeight: 600,
          },
          label: {
            whiteSpace: "nowrap",
          },
        }}
        title={isStudyDisabled ? "Ôn tập các từ đã học" : "Học từ mới"}
      >
        {isStudyDisabled ? "Ôn tập" : "Học từ"}
      </Button>
      <Button
        variant="light"
        color="pink"
        radius="md"
        size="sm"
        px="xs"
        leftSection={<IconClipboardText size={17} />}
        onClick={() => router.push(`/practice/${deckId}`)}
        styles={{
          root: {
            height: "46px",
            fontWeight: 600,
          },
          label: {
            whiteSpace: "nowrap",
          },
        }}
      >
        Kiểm tra
      </Button>
      <Button
        variant="default"
        radius="md"
        size="sm"
        px="xs"
        leftSection={<IconPencil size={17} color="var(--mantine-color-pink-6)" />}
        onClick={() => router.push(`/practice/${deckId}/type`)}
        styles={{
          root: {
            height: "46px",
            fontWeight: 600,
            border: "1px solid var(--mantine-color-default-border)",
          },
          label: {
            whiteSpace: "nowrap",
          },
        }}
        title={isWritingDisabled ? "Ôn tập gõ các từ đã viết" : "Luyện gõ từ mới"}
      >
        {isWritingDisabled ? "Ôn gõ" : "Luyện gõ"}
      </Button>
      <Button
        variant="default"
        radius="md"
        size="sm"
        px="xs"
        leftSection={<IconWriting size={17} color="var(--mantine-color-pink-6)" />}
        onClick={() => router.push(`/practice/${deckId}/handwrite`)}
        styles={{
          root: {
            height: "46px",
            fontWeight: 600,
            border: "1px solid var(--mantine-color-default-border)",
          },
          label: {
            whiteSpace: "nowrap",
          },
        }}
        title={isWritingDisabled ? "Ôn tập viết tay các từ đã viết" : "Tập viết tay từ mới"}
      >
        {isWritingDisabled ? "Ôn viết" : "Viết tay"}
      </Button>
    </div>
  );
}

export function DeckBadge({ level }: { level: string }) {
  return (
    <Badge color="pink" variant="light">
      HSK {level}
    </Badge>
  );
}
