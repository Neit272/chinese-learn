# Chinese-Learn v2 — Project Plan

## Core Goal
Build a Chinese learning flashcard web app focused on **tablet and mobile** users.

---

## Tech Stack

| Layer | Version |
|---|---|
| Node.js | 26.4.0 (mise) |
| Framework | Next.js 16 (App Router, `--webpack`) |
| UI | Mantine 9 (auto-hide bottom nav) |
| Animation | Motion 12 (import from `motion/react`) |
| State | Zustand 5 |
| Data fetching | TanStack Query 5 |
| ORM | Prisma 7 + SQLite |
| Chinese | hanzi-writer + hanzi-writer-data |
| Auth | Demo mode (`getUserId()` fallback) |
| Date | dayjs |

## Directory Structure

```
Chinese-Learn/
├── src/
│   ├── app/              — Pages (App Router)
│   │   ├── layout.tsx    — MantineProvider, QueryProvider, BottomNav
│   │   ├── page.tsx      — Dashboard
│   │   ├── decks/
│   │   │   └── [deckId]/
│   │   │       ├── page.tsx           — Deck detail
│   │   │       └── study/page.tsx     — Study session
│   │   ├── practice/
│   │   │   └── [deckId]/page.tsx      — Quiz
│   │   ├── dictionary/page.tsx        — Tra từ
│   │   ├── grammar/
│   │   │   ├── page.tsx               — Danh sách
│   │   │   └── [slug]/page.tsx        — Chi tiết
│   │   └── settings/page.tsx          — Cài đặt
│   ├── components/
│   │   ├── layout/
│   │   │   └── bottom-nav.tsx         — Auto-hide on scroll
│   │   └── ui/                        — Re-export Mantine components
│   ├── lib/
│   │   ├── prisma.ts                  — Prisma singleton
│   │   ├── user.ts                    — getUserId() demo fallback
│   │   └── query.ts                   — QueryProvider
│   └── hooks/
│       ├── use-scroll-direction.ts    — For bottom nav hide/show
│       └── use-swipe.ts               — For flashcard gestures
├── prisma/
│   ├── schema.prisma                  — 6 models (User, Deck, Card, Review, GrammarPoint, Progress)
│   ├── dev.db                         — SQLite (gitignored)
│   └── seed.ts                        — Import data/export/*.json
├── data/
│   ├── DATA.md                        — Hướng dẫn khôi phục dữ liệu
│   ├── chinese-learn-dump.sql.gz      — SQL dump backup
│   └── export/                        — 23 JSON files (seed data source)
│       ├── hsk30_{1..9}.json          — HSK 3.0 (đã lọc English)
│       ├── hsk20_{1..6}.json          — HSK 2.0
│       ├── hanyu_{1..6}.json          — Giáo trình Hán ngữ
│       ├── grammar_points.json        — 350 điểm ngữ pháp
│       └── summary.json               — Danh sách bộ từ
├── DESIGN.md                          — UI/UX design spec (pink accent, Tabler icons, no emojis, mobile-first)
├── next.config.ts
├── package.json
├── .gitignore
├── .mise.toml                         — node = "26"
└── AGENTS.md                          — THIS FILE
```

## Pages & Routes

| Route | Component | Description |
|---|---|---|
| `/` | Dashboard | Thống kê, danh sách deck |
| `/decks/[deckId]` | DeckDetail | Chi tiết deck + card list |
| `/decks/[deckId]/study` | StudySession | Flashcards + SM-2 review |
| `/practice/[deckId]` | PracticeQuiz | Trắc nghiệm |
| `/dictionary` | DictionarySearch | Tra từ |
| `/grammar` | GrammarList | Danh sách ngữ pháp theo HSK level |
| `/grammar/[slug]` | GrammarDetail | Chi tiết ngữ pháp (bottom sheet) |
| `/settings` | Settings | Cài đặt người dùng |

## API Routes

| Endpoint | Method | Description |
|---|---|---|
| `/api/seed` | POST | Seed database từ data/export/ |
| `/api/decks` | GET | Danh sách deck |
| `/api/decks/[id]` | GET | Deck + cards |
| `/api/decks/[id]/review` | POST | SM-2 review (tạo/cập nhật Review record) |
| `/api/dictionary?q=` | GET | Tra từ vựng |
| `/api/practice/[deckId]` | GET | Câu hỏi trắc nghiệm ngẫu nhiên |

## Database Models (6)

1. **User** — id, name, email, newCardLimit
2. **Deck** — id, name, description, group, hskLevel, isPublic, userId
3. **Card** — id, chinese, pinyin, meaning, exampleSentence, notes, deckId
4. **Review** — id, cardId, userId, ease, interval, repetitions, nextReview
5. **GrammarPoint** — id, name, chinese, slug, hskLevel, order, structures (JSON)
6. **Progress** — id, userId, deckId, cardsLearned, cardsTotal, streak

Key unique constraint: `Review(cardId, userId)` — mỗi user chỉ review 1 card 1 lần (SM-2 state).

## Build Pipeline

### Phase 1 — Scaffold
1. `npx create-next-app@latest . --typescript --app --src-dir --no-turbopack --import-alias "@/*"`
2. Install deps: `mantine/core/hooks/form/notifications`, `motion`, `zustand`, `@tanstack/react-query`, `prisma`, `@prisma/client/adapter-better-sqlite3`, `better-sqlite3`, `hanzi-writer-data`, `dayjs`
3. Config Mantine provider + theme
4. Prisma schema (6 models) + `prisma generate`
5. `.env` with `DATABASE_URL="file:./dev.db"`
6. Core libs: `prisma.ts`, `user.ts`, `query.ts`

### Phase 2 — Layout
7. `bottom-nav.tsx` — auto-hide on scroll (useScrollDirection hook)
8. Root layout: MantineProvider + QueryProvider + AppShell

### Phase 3 — Data
9. `prisma/seed.ts` — import data/export/*.json vào DB
10. `POST /api/seed` — API endpoint wrapper
11. `package.json` script: `"seed": "npx tsx prisma/seed.ts"`

### Phase 4 — Pages (in order)
12. Dashboard (`/`) — danh sách deck, thống kê
13. Deck detail (`/decks/[id]`) — card list, create card form
14. Study session (`/decks/[id]/study`) — SM-2 spaced repetition, swipe gesture
15. Practice quiz (`/practice/[id]`) — trắc nghiệm
16. Dictionary (`/dictionary`) — search + filter
17. Grammar (`/grammar`, `/grammar/[slug]`) — danh sách + chi tiết
18. Settings (`/settings`) — tên, giới hạn card/ngày

### Phase 5 — Polish
19. Motion page transitions
20. Skeleton loading (Mantine Skeleton)
21. Dark mode (Mantine built-in)
22. Touch targets ≥ 44px, font ≥ 16px

## Mobile-First UI Rules

- **Bottom nav** auto-hide khi scroll xuống, hiện khi scroll lên
- **Bottom sheets** (Mantine Drawer position="bottom") thay modal
- **Touch targets** tối thiểu 44x44px
- **Font size** tối thiểu 16px (tránh zoom iOS)
- **Swipe gesture** cho flashcard (Motion `pan` gesture)
- **Skeleton loading** cho mọi page

## Data Notes

- Seed data in `data/export/` is the **source of truth**
- `chinese-learn-dump.sql.gz` is full SQLite backup fallback
- HSK 3.0 cấp 7-9 còn sót ~200-260 từ English-only chưa lọc hết
- Grammar structures stored as JSON string
- Auth disabled — `getUserId()` always returns demo user

## Key Commands

```bash
npm run dev --webpack    # Start dev server
npm run seed             # Seed database
npm run db:dump          # Backup SQLite
npm run db:restore       # Restore from backup
npx prisma generate      # Regenerate Prisma client
```

## AI Agent Instructions

When working on this project:
1. Always use `--webpack` flag for dev/build (Turbopack can't bundle better-sqlite3)
2. Dynamic route params are Promises — `params: Promise<{...}>`
3. Mantine v9 + Motion v12 imports: `motion/react`, `@mantine/core`, etc.
4. No Tailwind v3 — Mantine handles styling via PostCSS + CSS modules
5. Database path: `file:./dev.db` (relative to `prisma/` directory)
6. After `npm install`, run `npx prisma generate` before dev
7. UI/UX design spec is in `DESIGN.md` — read it before building pages
8. Primary color is `pink` (NOT grape/magenta) — set `theme.primaryColor: 'pink'` in MantineProvider
9. No emojis anywhere — use `@tabler/icons-react` for all icons
10. Bottom sheets with Mantine Drawer `position="bottom"` instead of modals
11. Always run browser tests or UI verification in headless mode (headless/running in background) to avoid opening external browser windows on the user's system.

## Baolingo Audio Integration

Audio files from Baolingo.app extracted via public API and stored locally:

| Item | Value |
|---|---|
| Cards extracted | 15,531 from 23 decks |
| Audio files downloaded | 46,588 (46,441 OK, 147 missing) |
| Storage location | `data/baolingo_audio/phonetics/` and `data/baolingo_audio/examples/` |
| Word map | `data/baolingo_audio/word_audio_map.json` |

### How to re-extract (if needed)
```bash
node download_audio.mjs    # resume download of missing files
```

To re-extract card data from Baolingo API:
```bash
npx playwright install chromium
node baolingo_extract_inc.mjs   # saves to /tmp/baolingo_extract_*
```

### Key API endpoints (Baolingo — all public!)
| Endpoint | Description |
|---|---|
| `GET /api/vocabulary/public` | All decks (encrypted) |
| `GET /api/vocabulary/public/{deckId}/groups` | Groups for a deck (encrypted) |
| `GET /api/vocabulary/public/{deckId}/groups/{groupId}/cards` | Cards in a group (encrypted) |

### AES Decryption
- Static AES-256-GCM key (base64): `9WhqeKWE76hZhDdtLY2DsIQjt3gWNmNajMYoiaZbSqk=`
- IV = first 12 bytes of base64-decoded data; ciphertext = rest
- Key derivation: HMAC-SHA256 with salt `"parroto.kr.2026.salt.v1"` from secret `ea` matrix

### Audio URL pattern
```
https://assets.baolingo.app/decks/{deckId}/audio/phonetics/{cardId}_{gender}_{hash}.mp3
https://assets.baolingo.app/decks/{deckId}/audio/examples/{cardId}_example_{hash}.mp3
```

### Audio integration in app
- `src/hooks/use-audio.ts` — client hook (`playWord()`)
- `src/app/api/audio/[filename]/route.ts` — serves MP3 from `data/baolingo_audio/`
- `src/app/api/audio-map/route.ts` — returns word → filename JSON map
- Speaker buttons (IconVolume) added to: study session, card list, practice quiz, dictionary
