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
    <>
      <Group grow mb="xs" mt="md">
        <Button
          leftSection={<IconPlayerPlayFilled size={16} />}
          onClick={() => router.push(`/decks/${deckId}/study`)}
          fullWidth
          color="pink"
          title={isStudyDisabled ? "Ôn tập các từ đã học" : "Học từ mới"}
        >
          {isStudyDisabled ? "Ôn" : "Học"}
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
          title={isWritingDisabled ? "Ôn tập viết gõ các từ đã viết" : "Tập viết gõ phím từ mới"}
        >
          {isWritingDisabled ? "Ôn viết" : "Viết"}
        </Button>
        <Button
          variant="outline"
          color="pink"
          leftSection={<IconWriting size={16} />}
          onClick={() => router.push(`/practice/${deckId}/handwrite`)}
          fullWidth
          title={isWritingDisabled ? "Ôn tập viết tay các từ đã viết" : "Tập viết tay từ mới"}
        >
          {isWritingDisabled ? "Ôn tập viết" : "Tập viết"}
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
