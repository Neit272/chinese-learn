import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Practice } from "@/components/practice";

export const dynamic = "force-dynamic";

export default async function PracticePage({
  params,
}: {
  params: Promise<{ deckId: string }>;
}) {
  const { deckId } = await params;

  const deck = await prisma.deck.findUnique({
    where: { id: deckId },
    include: {
      cards: {
        orderBy: { chinese: "asc" },
      },
    },
  });

  if (!deck) {
    notFound();
  }

  return <Practice deck={deck} />;
}
