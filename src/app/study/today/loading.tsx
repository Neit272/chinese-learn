import { Container, Skeleton } from "@mantine/core";

export default function TodayStudyLoading() {
  return (
    <Container size="sm" py="lg">
      <Skeleton height={32} width="30%" mb="lg" radius="sm" />
      <Skeleton height={8} width="100%" mb="xl" radius="sm" />
      <Skeleton height={280} radius="md" />
    </Container>
  );
}
