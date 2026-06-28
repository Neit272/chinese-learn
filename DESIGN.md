# Chinese-Learn v2 — UI/UX Design

> Design Read: Learning/flashcard app for mobile/tablet Chinese learners, with a calm & focused aesthetic, leaning toward Mantine 9 + restrained Motion + pink accent.

## Three Dials

| Dial | Value | Rationale |
|---|---|---|
| DESIGN_VARIANCE | 5 | Learning app — predictable layout, not artsy chaos |
| MOTION_INTENSITY | 5 | Swipe + page transitions, but no excessive animation |
| VISUAL_DENSITY | 4 | Airy on tablet, room for Chinese characters |

## Color Palette

**Primary accent — Pink** (`pink.6` / `#e64980`). Warm rose, NOT magenta.
- `grape` is the magenta/purple — do not use as primary.

| Role | Light | Dark |
|---|---|---|
| Surface | `gray.0` | `dark.8` |
| Elevated surface | `white` | `dark.6` |
| Primary accent | `pink.6` (#e64980) | `pink.4` (#f06595) |
| Text primary | `gray.9` | `gray.0` |
| Text secondary | `gray.6` | `gray.4` |
| Correct answer | `green.6` | `green.4` |
| Wrong answer | `red.6` | `red.4` |

- **One accent only** — pink is the single accent. No secondary accent.
- No AI-purple gradients, no warm-beige/cream backgrounds, no neon glows.

## Typography

- **System font stack** — built-in CJK support on iOS/Android (PingFang on iOS, Noto Sans CJK on Android, or system default CJK). No custom font loading.
- Minimum 16px body text (project mandate, avoids iOS zoom).
- Chinese characters in flashcards: 24–32px for clarity.
- Headlines: Mantine `Title` component, not oversized.

## Icons

- Library: `@tabler/icons-react` (Mantine ecosystem default).
- No emojis anywhere in UI or code.
- One icon family per project — only Tabler.

## Navigation

**Bottom nav** — 5 tabs, auto-hide on scroll down (useScrollDirection hook):

| Icon | Tab | Route |
|---|---|---|
| IconLayoutDashboard | Dashboard | `/` |
| IconBooks | Decks | `/decks` |
| IconSearch | Dictionary | `/dictionary` |
| IconBookOpenText | Grammar | `/grammar` |
| IconSettings | Settings | `/settings` |

- Bottom nav fixed at bottom, slides down when scrolling down, slides up when scrolling up.
- Touch targets minimum 44x44px.
- Active tab highlighted with pink accent.

## Layout Principles

- **Mobile (< 768px):** Single column, full-bleed cards, bottom sheets for details.
- **Tablet (768+):** Wider whitespace, max-width ~720px centered content.
- **Bottom sheets** (Mantine Drawer `position="bottom"`) instead of modals on mobile.
- **Skeleton loading** (Mantine Skeleton) on every page.
- **Dark mode** from day one — respect `prefers-color-scheme`.

## Page-by-Page Design

### 1. Dashboard (`/`)

```
┌──────────────────────────┐
│ 早上好!            [🔥] 7│  <- IconFlame for streak
│                          │
│ ┌──────┐ ┌──────┐       │  <- stat cards, 2-across grid
│ │[📅]  │ │[✓]   │       │     IconCalendarClock, IconCheck
│ │ Due  │ │Learned│       │
│ │  12  │ │  48   │       │
│ └──────┘ └──────┘       │
│                          │
│ ┌──────────────────────┐ │  <- deck list cards
│ │ HSK 3.0 Tập 1    ██░░│ │     each with progress bar
│ │ 24/50 cards learned  │ │
│ └──────────────────────┘ │
│ ┌──────────────────────┐ │
│ │ Hán ngữ 1        ███░│ │
│ │ 42/60 cards learned  │ │
│ └──────────────────────┘ │
│          [＋]            │  <- IconPlus FAB (bottom right)
└──────────────────────────┘
```

- Greeting based on time of day (dayjs).
- Streak counter with IconFlame.
- Stat cards in 2-column grid.
- Deck cards full-width with Mantine RingProgress or Progress.
- Skeleton: 2 stat card skeletons + 3 deck card skeletons.

### 2. Deck Detail (`/decks/[deckId]`)

```
┌── ← [←] Decks ──────────┐  <- IconArrowLeft back button
│ HSK 3.0 Tập 1    HSK 3  │  <- deck name + Badge for HSK
│ 350 từ vựng cơ bản      │  <- description
│                          │
│ ┌──────────────────────┐ │
│ │ [▶] Study   [📝] Quiz │ │  <- 2 CTAs side by side (filled + outline)
│ └──────────────────────┘ │  <- IconPlayerPlay, IconClipboardText
│       24/50 learned      │  <- progress text
│                          │
│ ┌──────────────────────┐ │
│ │ [🔍] Search cards    │ │  <- TextInput with IconSearch
│ └──────────────────────┘ │
│                          │
│ 我        wǒ       I/me  │  <- card list rows
│ 你好    nǐ hǎo   hello   │     Chinese (bold) | pinyin | meaning
│ 谢谢    xiè xie  thanks  │     tap -> bottom sheet detail
│ ...                      │
└──────────────────────────┘
```

- Header with back arrow + deck name + HSK level badge.
- Two CTAs: "Study" (filled pink), "Quiz" (outline pink).
- Searchable card list.
- Tap card -> bottom sheet showing full details (example sentence, notes).

### 3. Study Session (`/decks/[deckId]/study`)

```
┌──────── 3/20 ───────────┐  <- progress bar at top
│                          │
│                          │
│                          │
│       你好               │  <- Chinese character, large centered
│                          │     Motion `drag="x"` with spring physics
│   ← again       good →   │
│                          │
│                          │
│                          │
│      Tap to reveal       │  <- tap flips to back
└──────────────────────────┘
```

- Card front: Chinese only, 24-32px, centered.
- Card back (reveal): pinyin, meaning, example sentence.
- Swipe right (good): ease++, interval grows (SM-2).
- Swipe left (again): reset, back to queue.
- Motion spring: `stiffness: 300, damping: 30`.
- Top progress bar: current card / total.
- Session complete screen: stats (correct, streak, time, accuracy).

### 4. Practice Quiz (`/practice/[deckId]`)

```
┌──────────────────────────┐
│ Question 3/10     ███░░  │  <- progress dots
│                          │
│ "你好" có nghĩa là gì?   │  <- question text
│                          │
│ ┌──────────────────────┐ │
│ │ A. Cảm ơn            │ │  <- option buttons, 48px min height
│ ├──────────────────────┤ │
│ │ B. Xin chào     ✓    │ │  <- correct = green highlight
│ ├──────────────────────┤ │
│ │ C. Tạm biệt          │ │  <- wrong = red highlight + show correct
│ ├──────────────────────┤ │
│ │ D. Xin lỗi           │ │
│ └──────────────────────┘ │
│                          │
│      ✅ Đúng!            │  <- brief feedback below
└──────────────────────────┘
```

- 4 multiple choice options, large touch targets (48px+).
- Immediate feedback: correct turns green, wrong turns red.
- End screen: score summary + "Review wrong cards" option.

### 5. Dictionary (`/dictionary`)

```
┌──────────────────────────┐
│ [🔍] Tra từ...          │  <- large search bar, auto-focus
│                          │
│ [HSK 3] [HSK 2] [Hán ngữ]│  <- Chip filters, horizontal scroll
│                          │
│ ┌──────────────────────┐ │
│ │ 学习                   │ │  <- result card
│ │ xuéxí              HSK3│ │
│ │ to study / to learn   │ │
│ │ "我在学习中文"         │ │
│ └──────────────────────┘ │
│ ┌──────────────────────┐ │
│ │ 学校                   │ │
│ │ xuéxiào         Hán ngữ│ │
│ │ school                │ │
│ └──────────────────────┘ │
└──────────────────────────┘
```

- Search: debounced, results animate in.
- Filter chips (multi-select) for HSK level / source deck.
- Tap result -> bottom sheet: full detail (sentences, source, add-to-deck option).
- Empty state: "Search for a word" with icon.
- No results state: "No results found" with suggestion.

### 6. Grammar List (`/grammar`)

```
┌──────────────────────────┐
│ Ngữ pháp                │
│                          │
│ HSK 1 ▾                 │  <- Accordion, collapsible sections
│ ┌──────────────────────┐ │
│ │ 了 (le)    completed │ │  <- grammar point card
│ │ "我吃了"             │ │     name + brief description + example
│ ├──────────────────────┤ │
│ │ 的 (de)    possessive│ │
│ │ "我的书"             │ │
│ └──────────────────────┘ │
│                          │
│ HSK 2 ▾                 │
│ ...                      │
└──────────────────────────┘
```

- Grouped by HSK level via Mantine Accordion.
- Each grammar point: name, chinese, brief description, short example.
- Tap -> navigate to grammar detail.
- Skeleton: accordion placeholders.

### 7. Grammar Detail (`/grammar/[slug]`)

```
┌──────────────────────────┐
│ ═══  drag handle  ═════  │  <- Mantine Drawer position="bottom"
│                          │
│ 了 (le)                  │  <- heading
│ Aspect particle          │
│                          │
│ Cấu trúc                 │
│   Verb + 了              │  <- Code highlight for structure
│                          │
│ Cách dùng                │
│ 了 indicates completion  │
│ of an action             │
│                          │
│ Ví dụ                    │
│ • 我吃了 → I ate         │
│ • 他来了 → He came       │
│ • 她走了 → She left      │
│                          │
│ ┌──────────────────────┐ │
│ │ [→] 过, 着           │ │  <- related grammar links
│ └──────────────────────┘ │
└──────────────────────────┘
```

- Rendered as a bottom sheet (Drawer position="bottom", size="100%" or "90%").
- Grammar structure in highlighted code block.
- Examples list with English translation.
- Related grammar points as navigation links.

### 8. Settings (`/settings`)

```
┌──────────────────────────┐
│ Cài đặt                 │
│                          │
│ ┌──────────────────────┐ │
│ │ 👤 Tên hiển thị      │ │  <- TextInput with icon
│ │ [________________]   │ │
│ └──────────────────────┘ │
│ ┌──────────────────────┐ │
│ │ 📊 Giới hạn card/ngày│ │  <- Slider with value label
│ │ [───●────────────] 20│ │
│ └──────────────────────┘ │
│                          │
│ ┌──────────────────────┐ │
│ │ 🌙 Chế độ tối     🔘 │ │  <- Switch for dark mode
│ └──────────────────────┘ │
│                          │
│ About v2.0.0            │
└──────────────────────────┘
```

- Simple form layout with sections.
- Name field, daily limit slider, dark mode toggle.

## Animation & Interaction

| Element | Pattern | Implementation |
|---|---|---|
| Flashcard swipe | Spring physics, drag gesture | `motion.div` `drag="x"`, `onDragEnd` -> SM-2 |
| Page transitions | Fade + slide-up (0.3s) | Motion `AnimatePresence` |
| Bottom nav | Slide up/down on scroll | `useScrollDirection` -> `useTransform` (y) |
| Skeleton loading | Pulse animation | Mantine `Skeleton` component |
| Card list appear | Staggered fade-in | Motion `whileInView`, `staggerChildren: 0.06` |
| Button press | `scale: 0.97` | CSS `:active` transform |
| Bottom sheet | Slide-up drawer | Mantine `Drawer position="bottom"` |
| Answer feedback | Scale bounce + color flash | Motion `animate` with spring |

## Mobile-First Rules

- Bottom nav auto-hide on scroll.
- Bottom sheets (Drawer) replace modals.
- Touch targets >= 44x44px (48px for interactive cards).
- Font size >= 16px.
- Swipe gesture for flashcards (Motion pan).
- Skeleton loading on every page.
- `min-h-[100dvh]` instead of `h-screen` (iOS Safari fix).

## Forbidden Patterns

- No emojis in code or UI — use Tabler icons instead.
- No AI-purple gradients, no glassmorphism.
- No magenta (`grape` in Mantine palette) as primary.
- No warm-beige/cream backgrounds.
- No centered hero with generic gradient.
- No Inter font — system CJK stack instead.
- No three equal feature cards pattern.
- No `mcpServers` key in opencode config — use `mcp` instead.
