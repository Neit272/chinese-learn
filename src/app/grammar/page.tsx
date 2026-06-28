import { Container, Title } from "@mantine/core";
import { prisma } from "@/lib/prisma";
import { GrammarList } from "@/components/grammar-list";

export const dynamic = "force-dynamic";

export default async function GrammarPage() {
  const points = await prisma.grammarPoint.findMany({
    orderBy: [{ hskLevel: "asc" }, { order: "asc" }],
  });

  return (
    <Container size="sm" py="lg">
      <Title order={1} fz="xl" mb="md">
        Ngữ pháp
      </Title>
      <GrammarList points={points} />
    </Container>
  );
}
