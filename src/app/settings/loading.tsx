import { Container, Skeleton } from "@mantine/core";

export default function SettingsLoading() {
  return (
    <Container size="sm" py="lg">
      <Skeleton height={32} width={100} mb="lg" radius="sm" />
      <Skeleton height={100} radius="md" mb="md" />
      <Skeleton height={120} radius="md" mb="md" />
      <Skeleton height={60} radius="md" mb="md" />
    </Container>
  );
}
