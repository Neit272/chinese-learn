import { Container, Skeleton, Group } from "@mantine/core";

export default function PracticeLoading() {
  return (
    <Container size="sm" py="lg">
      <Group justify="space-between" mb="md">
        <Skeleton height={36} width={60} radius="sm" />
        <Skeleton height={20} width={60} radius="sm" />
      </Group>
      <Skeleton height={8} radius="xl" mb="xl" />
      <Skeleton height={24} width="80%" mx="auto" mb="lg" radius="sm" />
      <Skeleton height={52} radius="md" mb="sm" />
      <Skeleton height={52} radius="md" mb="sm" />
      <Skeleton height={52} radius="md" mb="sm" />
      <Skeleton height={52} radius="md" mb="sm" />
    </Container>
  );
}
