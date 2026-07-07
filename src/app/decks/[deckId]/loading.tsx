import { Container, Skeleton, Group, Stack } from "@mantine/core";

export default function DeckDetailLoading() {
  return (
    <Container size="sm" py="lg">
      <Skeleton height={20} width={80} mb="xl" radius="sm" />
      
      <Group justify="space-between" mb="xs">
        <div style={{ flex: 1 }}>
          <Skeleton height={28} width="50%" mb="xs" radius="sm" />
          <Skeleton height={16} width="80%" radius="sm" />
        </div>
        <Skeleton height={20} width={60} radius="sm" />
      </Group>

      <Group grow mb="xs" mt="md">
        <Skeleton height={36} radius="sm" />
        <Skeleton height={36} radius="sm" />
      </Group>
      <Group grow mb="lg">
        <Skeleton height={36} radius="sm" />
        <Skeleton height={36} radius="sm" />
      </Group>

      <Skeleton height={16} width={60} mb="md" radius="sm" />
      <Skeleton height={42} mb="md" radius="sm" />

      <Stack gap="xs">
        <Skeleton height={50} radius="md" />
        <Skeleton height={50} radius="md" />
        <Skeleton height={50} radius="md" />
        <Skeleton height={50} radius="md" />
        <Skeleton height={50} radius="md" />
      </Stack>
    </Container>
  );
}
