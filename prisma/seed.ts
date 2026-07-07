import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

const PROJECT_ROOT = process.cwd();

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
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

  // Batch: delete existing cards, then insert all at once
  await prisma.card.deleteMany({ where: { deckId: deck.id } });
  await prisma.card.createMany({
    data: cards.map((card) => ({
      id: card.id,
      chinese: card.chinese,
      pinyin: card.pinyin.replace(/\//g, ""),
      meaning: card.meaning,
      exampleSentence: card.exampleSentence,
      notes: card.notes,
      deckId: deck.id,
    })),
  });

  return { name, cardsAdded: cards.length };
}

async function seedGrammarPoints(filePath: string) {
  const content = JSON.parse(
    fs.readFileSync(filePath, "utf-8")
  ) as GrammarJson;

  await prisma.grammarPoint.deleteMany();

  const items = content.items.map((item) => {
    let structures = item.structures;
    if (typeof structures === "object") {
      structures = JSON.stringify(structures);
    }
    return {
      id: item.id,
      name: item.name,
      chinese: item.chinese,
      slug: item.slug,
      hskLevel: item.hskLevel.toString(),
      order: item.order,
      structures,
    };
  });

  await prisma.grammarPoint.createMany({ data: items });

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
      process.stdout.write(`  ${file}: processing...`);
      const result = await seedDeckFile(filePath);
      console.log(` ${result.cardsAdded} cards`);
      totalCards += result.cardsAdded;
    } else if (file === "grammar_points.json") {
      process.stdout.write(`  ${file}: processing...`);
      const result = await seedGrammarPoints(filePath);
      console.log(` ${result.grammarPointsAdded} grammar points`);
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
