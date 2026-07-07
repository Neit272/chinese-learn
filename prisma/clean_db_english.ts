import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

const PROJECT_ROOT = process.cwd();

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const EXPORT_DIR = path.join(PROJECT_ROOT, "data", "export");

interface CardJson {
  id: string;
  chinese: string;
  pinyin: string;
  meaning: string;
  exampleSentence: string;
  notes: string;
}

interface DeckJson {
  name: string;
  group: string;
  hskLevel: number | null;
  cardCount: number;
  cards: CardJson[];
}

async function main() {
  const exportDir = path.join(PROJECT_ROOT, "data", "export");
  const files = fs.readdirSync(exportDir);

  let totalCleaned = 0;

  for (const file of files) {
    if (!file.startsWith("hsk") && !file.startsWith("hanyu")) continue;
    const filePath = path.join(exportDir, file);
    const content = JSON.parse(fs.readFileSync(filePath, "utf-8")) as DeckJson;

    const deckId = path.basename(file, ".json");
    let cleaned = 0;

    for (const card of content.cards) {
      if (
        card.chinese &&
        /^[\u4e00-\u9fff]+$/.test(card.chinese) &&
        !card.meaning.includes("(") &&
        !card.meaning.includes(")") &&
        card.meaning.length > 2
      ) {
        continue;
      }

      // Delete from database
      try {
        await prisma.card.delete({ where: { id: card.id } });
        cleaned++;
        totalCleaned++;
      } catch {
        // Card might not exist in DB
      }
    }

    if (cleaned > 0) {
      console.log(`  ${file}: removed ${cleaned} cards`);
    }
  }

  console.log(`\nTotal: ${totalCleaned} cards removed`);
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  prisma.$disconnect();
  process.exit(1);
});
