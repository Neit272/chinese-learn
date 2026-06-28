import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import path from "path";
import fs from "fs";

const PROJECT_ROOT = process.cwd();

const adapter = new PrismaBetterSqlite3({
  url: path.join(PROJECT_ROOT, "prisma", "dev.db"),
});
const prisma = new PrismaClient({ adapter });

const DEMO_USER_ID = "demo-user-0000-0000-000000000000";

interface DeckJson {
  name: string;
  group: string;
  hskLevel: number | null;
  cardCount: number;
  cards: CardJson[];
}

interface CardJson {
  id: string;
  chinese: string;
  pinyin: string;
  meaning: string;
  exampleSentence: string;
  notes: string;
}

interface GrammarJson {
  count: number;
  items: GrammarItemJson[];
}

interface GrammarItemJson {
  id: string;
  name: string;
  chinese: string;
  slug: string;
  hskLevel: number;
  order: number;
  rawItem: string;
  structures: string;
}

async function ensureDemoUser() {
  await prisma.user.upsert({
    where: { id: DEMO_USER_ID },
    create: {
      id: DEMO_USER_ID,
      name: "Demo User",
      email: "demo@chinese-learn.local",
    },
    update: {},
  });
}

async function seedDeckFile(filePath: string) {
  const content = JSON.parse(fs.readFileSync(filePath, "utf-8")) as DeckJson;
  const { name, group, hskLevel, cards } = content;
  const deckId = path.basename(filePath, ".json");

  const deck = await prisma.deck.upsert({
    where: { id: deckId },
    create: {
      id: deckId,
      name,
      group,
      hskLevel: hskLevel?.toString() ?? "",
      userId: DEMO_USER_ID,
    },
    update: { name },
  });

  for (const card of cards) {
    await prisma.card.upsert({
      where: { id: card.id },
      create: {
        id: card.id,
        chinese: card.chinese,
        pinyin: card.pinyin.replace(/\//g, ""),
        meaning: card.meaning,
        exampleSentence: card.exampleSentence,
        notes: card.notes,
        deckId: deck.id,
      },
      update: {
        chinese: card.chinese,
        pinyin: card.pinyin.replace(/\//g, ""),
        meaning: card.meaning,
      },
    });
  }

  return { name, cardsAdded: cards.length };
}

async function seedGrammarPoints(filePath: string) {
  const content = JSON.parse(
    fs.readFileSync(filePath, "utf-8")
  ) as GrammarJson;

  for (const item of content.items) {
    let structures = item.structures;
    if (typeof structures === "object") {
      structures = JSON.stringify(structures);
    }

    await prisma.grammarPoint.upsert({
      where: { id: item.id },
      create: {
        id: item.id,
        name: item.name,
        chinese: item.chinese,
        slug: item.slug,
        hskLevel: item.hskLevel.toString(),
        order: item.order,
        structures,
      },
      update: {
        name: item.name,
        chinese: item.chinese,
        hskLevel: item.hskLevel.toString(),
        structures,
      },
    });
  }

  return { grammarPointsAdded: content.items.length };
}

async function main() {
  console.log("Seeding database...\n");

  await ensureDemoUser();
  console.log("✓ Demo user ready\n");

  const exportDir = path.join(PROJECT_ROOT, "data", "export");
  const files = fs.readdirSync(exportDir);

  let totalCards = 0;

  for (const file of files) {
    const filePath = path.join(exportDir, file);

    if (file === "summary.json") {
      continue;
    }

    if (file.startsWith("hsk") || file.startsWith("hanyu")) {
      const result = await seedDeckFile(filePath);
      console.log(`  ${file}: ${result.cardsAdded} cards`);
      totalCards += result.cardsAdded;
    } else if (file === "grammar_points.json") {
      const result = await seedGrammarPoints(filePath);
      console.log(`  ${file}: ${result.grammarPointsAdded} grammar points`);
    }
  }

  console.log(`\n✓ Seeded ${totalCards} cards total`);

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  prisma.$disconnect();
  process.exit(1);
});
