import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();

  if (!q) {
    return NextResponse.json([]);
  }

  const cards = await prisma.card.findMany({
    where: {
      OR: [
        { chinese: { contains: q } },
        { pinyin: { contains: q } },
        { meaning: { contains: q } },
      ],
    },
    take: 30,
    orderBy: { chinese: "asc" },
    include: {
      deck: { select: { name: true, hskLevel: true } },
    },
  });

  return NextResponse.json(cards);
}
