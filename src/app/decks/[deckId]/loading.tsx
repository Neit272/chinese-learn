import { Container, Skeleton, Group } from "@mantine/core";

export default function DeckDetailLoading() {
  return (
    <Container size="sm" py="lg">
      <Skeleton height={24} width={80} mb="md" radius="sm" />
      <Group justify="space-between" mb="xs">
        <Skeleton height={28} width="60%" radius="sm" />
        <Skeleton height={24} width={70} radius="xl" />
      </Group>
      <Group grow mb="lg" mt="md">
        <Skeleton height={42} radius="md" />
        <Skeleton height={42} radius="md" />
      </Group>
      <Skeleton height={32} radius="md" mb="md" />
      <Skeleton height={52} radius="md" mb="xs" />
      <Skeleton height={52} radius="md" mb="xs" />
      <Skeleton height={52} radius="md" mb="xs" />
    </Container>
  );
}
