import { Container, SimpleGrid, Skeleton } from "@mantine/core";

export default function DashboardLoading() {
  return (
    <Container size="sm" py="lg">
      <Skeleton height={32} width="40%" mb="lg" radius="sm" />

      <SimpleGrid cols={{ base: 2 }} spacing="sm" mb="xl">
        <Skeleton height={100} radius="md" />
        <Skeleton height={100} radius="md" />
      </SimpleGrid>

      <Skeleton height={20} width="30%" mb="sm" radius="sm" />

      <Skeleton height={90} radius="md" mb="sm" />
      <Skeleton height={90} radius="md" mb="sm" />
      <Skeleton height={90} radius="md" mb="sm" />
    </Container>
  );
}
