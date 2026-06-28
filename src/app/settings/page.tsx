import { Container, Title, Text } from "@mantine/core";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/user";
import { SettingsForm } from "@/components/settings-form";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const userId = await getUserId();
  const user = await prisma.user.findUnique({ where: { id: userId } });

  return (
    <Container size="sm" py="lg">
      <Title order={1} fz="xl" mb="lg">
        Cài đặt
      </Title>
      <SettingsForm user={user} />
      <Text size="xs" c="dimmed" ta="center" mt="xl">
        Chinese-Learn v2.0.0
      </Text>
    </Container>
  );
}
