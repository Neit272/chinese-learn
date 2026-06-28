# Data Package — Chinese-Learn

## Overview

All data sources are already tracked in git. The only thing **not** in git is the SQLite database file (`dev.db`), which is now backed up here.

---

## What's in git (always available after clone)

### Raw Source Data (`src/lib/data/json/`)
| File | `name` field (self-describing) | Nguồn | Cards |
|---|---|---|---|
| `hsk_1.json` | `"HSK 3.0 - Cấp 1"` | HSK 3.0 — cge.edu.vn | 541 |
| `hsk_2.json` | `"HSK 3.0 - Cấp 2"` | HSK 3.0 — cge.edu.vn | 888 |
| `hsk_3.json` | `"HSK 3.0 - Cấp 3"` | HSK 3.0 — cge.edu.vn | 1,385 |
| `hsk_4.json` | `"HSK 3.0 - Cấp 4"` | HSK 3.0 — cge.edu.vn | 1,006 |
| `hsk_5.json` | `"HSK 3.0 - Cấp 5"` | HSK 3.0 — cge.edu.vn | 2,303 |
| `hsk_6.json` | `"HSK 3.0 - Cấp 6"` | HSK 3.0 — cge.edu.vn | 1,813 |
| `hsk_7.json` | `"HSK 3.0 - Cấp 7"`  (merged, `meaning` có english) | HSK 3.0 — GitHub + Baolingo | ~2,297 |
| `hsk_8.json` | `"HSK 3.0 - Cấp 8"`  (merged, `meaning` có english) | HSK 3.0 — GitHub + Baolingo | ~2,296 |
| `hsk_9.json` | `"HSK 3.0 - Cấp 9"`  (merged, `meaning` có english) | HSK 3.0 — GitHub + Baolingo | ~2,298 |
| `hsk2_1.json` | `"HSK 2.0 - Cấp 1"` | HSK 2.0 — GitHub `drkameleon/...` | 150 |
| `hsk2_2.json` | `"HSK 2.0 - Cấp 2"` | HSK 2.0 — GitHub `drkameleon/...` | 147 |
| `hsk2_3.json` | `"HSK 2.0 - Cấp 3"` | HSK 2.0 — GitHub `drkameleon/...` | 298 |
| `hsk2_4.json` | `"HSK 2.0 - Cấp 4"` | HSK 2.0 — GitHub `drkameleon/...` | 598 |
| `hsk2_5.json` | `"HSK 2.0 - Cấp 5"` | HSK 2.0 — GitHub `drkameleon/...` | 1,300 |
| `hsk2_6.json` | `"HSK 2.0 - Cấp 6"` | HSK 2.0 — GitHub `drkameleon/...` | 2,500 |
| `hanyu_quyen1.json` | (array) mỗi word có `difficulty: "HSK1"`, `group: bài học` | Giáo trình Hán ngữ — Baolingo | ~700 |
| `hanyu_quyen2.json` | (array) mỗi word có `difficulty: "HSK2"`, `group: bài học` | Giáo trình Hán ngữ — Baolingo | ~800 |
| `hanyu_quyen3.json` | (array) mỗi word có `difficulty: "HSK3"`, `group: bài học` | Giáo trình Hán ngữ — Baolingo | ~700 |
| `hanyu_quyen4.json` | (array) mỗi word có `difficulty: "HSK4"`, `group: bài học` | Giáo trình Hán ngữ — Baolingo | ~600 |
| `hanyu_quyen5.json` | (array) mỗi word có `difficulty: "HSK5"`, `group: bài học` | Giáo trình Hán ngữ — Baolingo | ~700 |
| `hanyu_quyen6.json` | (array) mỗi word có `difficulty: "HSK6"`, `group: bài học` | Giáo trình Hán ngữ — Baolingo | ~700 |
| `baolingo_grammar.json` | `summary.source: "https://baolingo.app/vi/grammar"` | Baolingo grammar | 350 điểm |
| `baolingo_hsk79_vocab.json` | (array) mỗi word có `difficulty: "HSK7-9"` | Baolingo HSK 7-9 (raw, dùng để merge) | — |

### Seed Scripts (`src/lib/data/`)
- `seed.ts` — imports JSON files, creates decks + cards (filters English-only definitions)
- `seedGrammar.ts` — imports `baolingo_grammar.json`, creates GrammarPoint records

Both check `existingCount` first — they are **idempotent** (skip if data exists).

### Extraction Scripts (`scripts/`)
- `scrape_baolingo_hsk16.js` — scraped HSK 1-6 from Baolingo
- `scrape_baolingo_hanyu.js` — scraped Giáo trình Hán ngữ
- `baolingo_decrypt_hook.js`, `baolingo_decrypt_local.js` — decrypt Baolingo payload
- `baolingo_extract.js`, `baolingo_extract2.js` — extract Baolingo data
- `merge_hsk16.py` — merged HSK 3.0 levels 1-6 from cge.edu.vn
- `merge_hsk79.py` — merged HSK 3.0 levels 7-9 from GitHub + Baolingo
- `crawl_vocapy_public.py` — crawler for Vocapy
- `fix_notes.py` — post-processing fix
- `rebuild-better-sqlite3.js` — helper to rebuild native module

### Schema (`prisma/schema.prisma`)
6 models: User, Deck, Card, Review, GrammarPoint, Progress

---

## Restoring the Database

### Option A: Restore from SQL dump (fastest)
```bash
# 1. Clone repo & install deps
git clone <repo-url>
cd Chinese-Learn
npm install
npm rebuild better-sqlite3

# 2. Restore database
gunzip -k data/chinese-learn-dump.sql.gz
sqlite3 dev.db < data/chinese-learn-dump.sql

# 3. Generate Prisma client
npx prisma generate

# 4. Ready to run
npm run dev --webpack
```

### Option B: Seed from scratch (re-runs import logic)
```bash
# 1. Clone repo & install deps
git clone <repo-url>
cd Chinese-Learn
npm install
npm rebuild better-sqlite3

# 2. Push schema + generate client
npx prisma db push
npx prisma generate

# 3. Start app once to create DB tables
npm run dev --webpack

# 4. Hit the seed API endpoint
curl -X POST http://localhost:3000/api/seed
# This creates 21 decks + 21,605 cards + 350 grammar points
```

---

## Hanzi Writer Data

The npm package `hanzi-writer-data@2.0.1` provides stroke data for ~9,574 CJK chars. It covers all 3,144 unique CJK characters in the database. The package is installed automatically via `npm install`.

---

## Installed Skills

| Skill | Location |
|---|---|
| design-taste-frontend | `~/.agents/skills/design-taste-frontend/SKILL.md` |
| frontend-design | `.agents/skills/frontend-design/SKILL.md` |
| frontend-responsive | `.agents/skills/frontend-responsive/SKILL.md` |

Skills are tracked in `skills-lock.json`. Re-install via OpenCode after clone.

---

## Cleaned Export (`data/export/`)

Data exported directly from the SQLite database (after English filtering, cleaned):

| File | Nguồn | Cards |
|---|---|---|
| `hsk30_{1..9}.json` | HSK 3.0 Cấp 1-9 | ~14,856 |
| `hsk20_{1..6}.json` | HSK 2.0 Cấp 1-6 | ~4,993 |
| `hanyu_{1..6}.json` | Giáo trình Hán ngữ Quyển 1-6 | ~2,756 |
| `grammar_points.json` | 350 điểm ngữ pháp | — |
| `summary.json` | Danh sách bộ từ + số lượng | — |

Each card file contains `{name, group, hskLevel, cardCount, cards[]}` with fields:
`chinese, pinyin, meaning, exampleSentence, notes`.

## File sizes

| Component | Size |
|---|---|
| Full database (SQLite) | 6.5 MB |
| SQL dump (compressed) | 1.9 MB |
| Cleaned export (JSON) | 7.4 MB |
| All raw JSON data files | ~13 MB |
| Hanzi Writer package | ~15 MB |
| Node modules | ~700 MB |

---

## Re-exporting from DB

If you modify the DB and want a fresh export:

```bash
bash scripts/export-db.sh
```

---

## Notes

- The SQL dump uses SQLite `.dump` format — compatible with any SQLite version.
- The two user accounts in the DB are `demo@chinese-learn.local` and `demo@example.com` (demo users, no password).
- Auth is disabled in the app — `getUserId()` falls back to demo user.
- Node.js v25.2.1 requires `better-sqlite3` to be compiled from source via `node-gyp`.
