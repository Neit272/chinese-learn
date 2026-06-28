import { Container, Skeleton, Group } from "@mantine/core";

export default function StudyLoading() {
  return (
    <Container size="sm" py="lg">
      <Group justify="space-between" mb="md">
        <Skeleton height={36} width={60} radius="sm" />
        <Skeleton height={20} width={60} radius="sm" />
      </Group>
      <Skeleton height={8} radius="xl" mb="xl" />
      <Skeleton height={260} radius="lg" />
    </Container>
  );
}
