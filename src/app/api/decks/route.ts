import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const decks = await prisma.deck.findMany({
    include: {
      _count: { select: { cards: true } },
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json(decks);
}
