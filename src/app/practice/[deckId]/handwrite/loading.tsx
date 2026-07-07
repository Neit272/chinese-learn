import { Container, Skeleton } from "@mantine/core";

export default function HandwritePracticeLoading() {
  return (
    <Container size="sm" py="lg">
      <Skeleton height={32} width="40%" mb="lg" radius="sm" />
      <Skeleton height={240} radius="md" mb="xl" />
      <Skeleton height={48} radius="md" mb="sm" />
      <Skeleton height={48} radius="md" />
    </Container>
  );
}
