# Chinese Learn

Mobile-first Mandarin vocabulary, Hanzi stroke-order writing, and spaced-repetition flashcard application built with Next.js 16, React 19, Prisma, PostgreSQL, Mantine 9, and Hanzi Writer.

**Live Demo:** https://chinese-learn-hehe.vercel.app/

## Architecture

```mermaid
flowchart LR
    UI["Next.js 16 App Router (React 19 + Mantine 9)"] --> State["Zustand + TanStack Query"]
    UI --> API["Route Handlers (/api/*)"]
    API --> SM2["Spaced-Repetition Scheduler (src/lib/sm2.ts)"]
    API --> Auth["NextAuth v5 + Prisma Adapter"]
    API --> DB["PostgreSQL (Prisma ORM)"]
    API --> Audio["Audio Endpoint (/api/audio/[filename]) -> Local / Supabase CDN"]
    UI --> Hanzi["Hanzi Writer Stroke Engine"]
```

## Key Features

- **Spaced-Repetition Review Engine (`src/lib/sm2.ts`)**: Deterministic interval progression (`1 -> 3 -> 7 -> 14 -> ...` days) with lapse reset, quality score clamping, and swipe-to-grade mapping.
- **Interactive Hanzi Stroke Practice**: Animated stroke order guides and handwriting evaluation powered by `hanzi-writer` and `hanzi-writer-data`.
- **Structured Curriculum Datasets**: Pre-built HSK 2.0, HSK 3.0, Hanyu textbook decks, and grammar points stored in PostgreSQL via Prisma.
- **Hardened API Surface**:
  - `POST /api/seed` is locked behind `SEED_SECRET` (`x-seed-secret` header verified with `crypto.timingSafeEqual`) and disabled by default in production.
  - `GET /api/audio/[filename]` enforces a strict 24-hex filename allowlist plus `path.basename` check to prevent path traversal.
  - Mutating review and settings routes validate parameter types and finite numeric bounds.

## Local Setup

1. Copy environment variables:
   ```bash
   cp .env.example .env
   ```
2. Set `DATABASE_URL` (PostgreSQL). Optionally set `SEED_SECRET`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, and `SUPABASE_AUDIO_STORAGE_URL`.
3. Install dependencies and generate Prisma client:
   ```bash
   npm ci
   npx prisma generate
   ```
4. Seed vocabulary decks (optional):
   ```bash
   npm run seed
   ```
5. Run verification:
   ```bash
   npm run typecheck
   npm run lint
   npm test
   npm run build
   ```

## Automated Tests

Tests run with Vitest (`tests/core.test.ts`):

- Spaced-repetition interval progression, lapse resets, quality clamping, and swipe mapping.
- `POST /api/seed` production lock and constant-time secret verification.
- `GET /api/audio/[filename]` path traversal, null-byte, and malformed filename rejection.

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Mantine 9, Tailwind CSS v4, Motion, TanStack Query, Zustand, Hanzi Writer
- **Backend & Data**: Next.js Route Handlers, Prisma ORM 7 (`@prisma/adapter-pg`), PostgreSQL, NextAuth v5
- **Testing & CI**: Vitest, ESLint, GitHub Actions (`.github/workflows/ci.yml`)
