import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import path from "path";
import fs from "fs";

const PROJECT_ROOT = process.cwd();

// Setup Prisma Client for SQLite
const adapter = new PrismaBetterSqlite3({
  url: path.join(PROJECT_ROOT, "prisma", "dev.db"),
});
const prisma = new PrismaClient({ adapter });

const EXPORT_DIR = path.join(PROJECT_ROOT, "data", "export");

// Vietnamese accented characters regex
const viAccentsRegex = /[áàảãạăắằẳẵặâấầẩẫậéèẻẽẹêếềểễệíìỉĩịóòỏõọôốồổỗộơớờởỡợúùủũụưứừửữựýỳỷỹỵđ]/i;

// Common English words list (lowercased)
const commonEngWords = new Set([
  "the", "and", "of", "to", "a", "in", "for", "on", "with", "at", "by", "from", 
  "or", "as", "an", "that", "is", "be", "it", "this", "have", "has", "not", 
  "was", "but", "are", "they", "we", "you", "his", "her", "their", "its", "one", 
  "two", "first", "second", "some", "other", "any", "all", "more", "about", 
  "who", "which", "what", "where", "when", "why", "how", "up", "out", "into", 
  "over", "after", "many", "than", "then", "them", "these", "so", "some", 
  "no", "into", "can", "may", "will", "would", "should", "could"
]);

// English specific letters: w, z, f, j
const engLettersRegex = /[wzfj]/i;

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
  console.log("Starting data cleaning pipeline...");

  const files = fs.readdirSync(EXPORT_DIR).filter(
    (f) => f.endsWith(".json") && f !== "summary.json" && f !== "grammar_points.json"
  );

  const validCardIds = new Set<string>();
  let totalOriginalCards = 0;
  let totalCleanedCards = 0;

  for (const file of files) {
    const filePath = path.join(EXPORT_DIR, file);
    const data = JSON.parse(fs.readFileSync(filePath, "utf-8")) as DeckJson;
    
    const originalCount = data.cards.length;
    totalOriginalCards += originalCount;

    // Filter out English-only cards
    const cleanCards = data.cards.filter((card) => {
      const trimmedMeaning = card.meaning.trim();
      
      // 1. Remove empty meaning cards
      if (!trimmedMeaning) {
        return false;
      }

      // Strip pinyin tone brackets first to avoid false positives (e.g. [xī dài] matching 'à')
      const cleanMeaning = card.meaning.replace(/\[[^\]]*\]/g, "").replace(/\([^)]*\)/g, "");
      const hasViAccents = viAccentsRegex.test(cleanMeaning);
      
      if (!hasViAccents) {
        // Run advanced heuristic patterns to check if it's English
        const englishPatterns = [
          /[wzfj]/i,               // English-only letters
          /ea/i, /ee/i, /oo/i, /ou/i, /ow/i, /sh/i, // English-only vowel/consonant pairs
          // Double letters
          /ll/i, /pp/i, /tt/i, /ff/i, /ss/i, /rr/i, /dd/i, /bb/i, /gg/i, /mm/i, /nn/i,
          
          // Word endings that NEVER happen in Vietnamese
          /[a-z]r\b/i,             // e.g. car, air, sugar, paper, general
          /[a-z]d\b/i,             // e.g. and, second, word, land
          /[a-z]s\b/i,             // e.g. is, as, this, class, status
          /[a-z]l\b/i,             // e.g. general, special, imperial, oil
          /[a-z]x\b/i,             // e.g. box, six, tax
          /[a-z]k\b/i,             // e.g. book, work, talk, walk
          /[a-z]f\b/i,             // e.g. half, brief, leaf
          /[a-z]th\b/i,            // e.g. truth, with, both, path, worth
          
          // English common suffixes
          /tion\b/i, /ment\b/i, /nce\b/i, /tive\b/i, /sive\b/i, /ous\b/i, /ble\b/i, /ure\b/i,
          /ing\b/i, /ed\b/i, /est\b/i, /ent\b/i, /ant\b/i, /ore\b/i, /ite\b/i, /ise\b/i,
          /ize\b/i, /ate\b/i, /one\b/i, /ire\b/i, /ade\b/i, /ive\b/i,
          
          // Syllable-initial consonant clusters (impossible in Vietnamese)
          /\bst[a-z]/i, /\bsp[a-z]/i, /\bsn[a-z]/i, /\bsm[a-z]/i, /\bsl[a-z]/i, /\bsc[a-z]/i, 
          /\bsk[a-z]/i, /\bpr[a-z]/i, /\bpl[a-z]/i, /\bbr[a-z]/i, /\bbl[a-z]/i, /\bcr[a-z]/i, 
          /\bcl[a-z]/i, /\bdr[a-z]/i, /\bfl[a-z]/i, /\bfr[a-z]/i, /\bgl[a-z]/i, /\bgr[a-z]/i, 
          /\bstr[a-z]/i, /\bspl[a-z]/i, /\bspr[a-z]/i, /\bthr[a-z]/i
        ];

        // Explicit list of known English keywords to catch short exceptions (e.g. arm, candy, hey)
        const englishKeywords = new Set([
          "theme", "song", "islam", "market", "economy", "mosquito", "net", 
          "monthly", "ticket", "say", "axle", "arabic", "carbon", "dioxide", "co2", 
          "geology", "nightclub", "nightspot", "large", "hotpot", "coll", "moment", 
          "surname", "human", "body", "system", "setup", "hey", "online", "night", 
          "embrace", "bosom", "carry", "support", "oxygen", "chemistry", "muslim", 
          "candy", "arm", "honey", "vision", "eyesight", "key", "aluminum", "tin",
          "bestow", "confer", "grant", "taiwan", "person", "ostentatiously", "poised",
          "self-assured", "boldly"
        ]);

        const meaningWords = card.meaning.toLowerCase().split(/[\s,;\(\)\.\?!\-\/]+/);
        const hasCommonEngWord = meaningWords.some((w) => commonEngWords.has(w) || englishKeywords.has(w));
        
        const matchesEngPattern = englishPatterns.some((p) => {
          return p.test(card.meaning);
        });
        
        const isEnglishCandidate = hasCommonEngWord || matchesEngPattern || card.meaning.length > 20;
        
        if (isEnglishCandidate) {
          // Check if there is a Vietnamese translation in the example sentence
          const hasViExample = card.exampleSentence && viAccentsRegex.test(card.exampleSentence);
          
          if (!hasViExample) {
            // This is a purely English card with no Vietnamese translation -> REMOVE IT
            return false;
          }
        }
      }
      
      // Keep this card
      validCardIds.add(card.id);
      return true;
    });

    const cleanedCount = cleanCards.length;
    totalCleanedCards += cleanedCount;
    const removedCount = originalCount - cleanedCount;

    if (removedCount > 0) {
      console.log(`- File ${file}: Removed ${removedCount} English-only cards. Remaining: ${cleanedCount}/${originalCount}`);
      
      // Save the cleaned JSON back to disk
      data.cards = cleanCards;
      data.cardCount = cleanedCount;
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
    }
  }

  console.log(`\nJSON files cleaned. Total cards: ${totalOriginalCards} -> ${totalCleanedCards} (Removed ${totalOriginalCards - totalCleanedCards} cards)`);

  // Connect to database and delete invalid cards
  console.log("\nConnecting to database to prune cards...");
  const dbBeforeCount = await prisma.card.count();
  
  // Prune cards from DB not present in validCardIds (using chunked deletions to prevent parameter limit issues)
  const dbCards = await prisma.card.findMany({ select: { id: true } });
  const dbCardIds = dbCards.map((c) => c.id);
  const idsToDelete = dbCardIds.filter((id) => !validCardIds.has(id));

  console.log(`Found ${idsToDelete.length} cards in DB to delete.`);
  let deletedCount = 0;
  for (let i = 0; i < idsToDelete.length; i += 500) {
    const chunk = idsToDelete.slice(i, i + 500);
    const result = await prisma.card.deleteMany({
      where: {
        id: { in: chunk },
      },
    });
    deletedCount += result.count;
  }

  const dbAfterCount = await prisma.card.count();
  console.log(`Database pruning done. Card count: ${dbBeforeCount} -> ${dbAfterCount} (Deleted ${deletedCount} records)`);

  // Update cardsTotal in Progress table for each deck
  console.log("\nRecalculating Progress cardsTotal counts...");
  const progresses = await prisma.progress.findMany();
  
  for (const progress of progresses) {
    const cardsTotal = await prisma.card.count({
      where: { deckId: progress.deckId },
    });
    
    // Clamp cardsLearned so it does not exceed the new total
    const cardsLearned = Math.min(progress.cardsLearned, cardsTotal);

    await prisma.progress.update({
      where: { id: progress.id },
      data: {
        cardsTotal,
        cardsLearned,
      },
    });
  }

  console.log("Recalculation complete. Data cleaning pipeline finished successfully!");
}

main()
  .catch((e) => {
    console.error("Clean script failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
