import { Container, Skeleton } from "@mantine/core";

export default function DictionaryLoading() {
  return (
    <Container size="sm" py="lg">
      <Skeleton height={32} width={120} mb="md" radius="sm" />
      <Skeleton height={48} radius="md" mb="md" />
      <Skeleton height={72} radius="md" mb="xs" />
      <Skeleton height={72} radius="md" mb="xs" />
    </Container>
  );
}
