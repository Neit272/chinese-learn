import { Container, Skeleton } from "@mantine/core";

export default function GrammarLoading() {
  return (
    <Container size="sm" py="lg">
      <Skeleton height={32} width={100} mb="md" radius="sm" />
      <Skeleton height={52} radius="md" mb="xs" />
      <Skeleton height={52} radius="md" mb="xs" />
      <Skeleton height={52} radius="md" mb="xs" />
    </Container>
  );
}
