import { Container, Title } from "@mantine/core";
import { DictionarySearch } from "@/components/dictionary-search";

export const dynamic = "force-dynamic";

export default function DictionaryPage() {
  return (
    <Container size="sm" py="lg">
      <Title order={1} fz="xl" mb="md">
        Từ điển
      </Title>
      <DictionarySearch />
    </Container>
  );
}
