# Technical Architecture Document

## 1. System Overview & Technology Stack

The Nocturne Archives is engineered as a cross-platform (iOS, Android, Web) mobile application leveraging **Expo SDK 57** and modern React Native architecture (New Architecture / React 19 Compiler compatible).

```
+-------------------------------------------------------------------------+
|                        Presentation Layer (UI)                         |
|   Expo Router (Tabs & Stacks) | NativeWind v4 | Reanimated v4 | SVG    |
+------------------------------------+------------------------------------+
                                     |
+------------------------------------+------------------------------------+
|                         State & Coordination                            |
|             Zustand Stores (Chat, Wiki, UI) + Custom Hooks             |
+------------------------------------+------------------------------------+
                                     |
+------------------+-----------------+------------------+-----------------+
|  Wikimedia API   |  Google GenAI   |  Met Museum API  |  Local Storage  |
| (OnThisDay/Feed) | (Gemini Flash)  |  (Open Access)   | (AsyncStorage)  |
+------------------+-----------------+------------------+-----------------+
```

### Complete Technology Stack

| Layer | Technology | Version | Purpose / Rationale |
| :--- | :--- | :--- | :--- |
| **Mobile Runtime** | Expo SDK | `~57.0.22` | Bleeding-edge Expo SDK supporting React Native 0.86 and React 19 |
| **Language** | TypeScript | `~6.0.3` | End-to-end type safety across API responses, stores, and components |
| **UI Framework** | React Native / React | `0.86.3` / `19.2.3` | Native cross-platform rendering engine |
| **Routing** | Expo Router | `~57.0.21` | File-based deep linking, typed routes, nested layouts |
| **Styling** | NativeWind / Tailwind CSS | `v4.2.7` / `v3.4.19` | Utility-first styling via CSS variables and preset integration |
| **Animation & Gestures** | Reanimated / Gesture Handler | `^4.5.1` / `~2.32.0` | 60/120 FPS native UI thread animations and touch interactions |
| **Global State** | Zustand | `^5.0.15` | Lightweight, boilerplate-free state with selective persistence |
| **Local Persistence** | React Native AsyncStorage | `2.2.0` | Robust offline caching of feeds, sessions, and bookmarks |
| **AI / LLM Engine** | `@google/genai` (Gemini 2.5) | `^2.22.0` | Structured JSON generation, fast inference; OpenRouter fallback |
| **Typography** | Expo Google Fonts | Playfair / Jakarta | Editorial serif headings & high-legibility sans-serif body |
| **Image & Media** | `expo-image` | `~57.0.5` | Memory-optimized progressive image caching and rendering |
| **Vector Icons** | `@expo/vector-icons` | `^15.1.1` | Native MaterialIcons, Feather, and custom SVG icons |

---

## 2. Scalable Directory Structure

The codebase is organized modularly under `src/` to separate route entrypoints, reusable UI primitives, domain services, and reactive stores:

```
History App/
├── docs/                        # Foundational project governance & specs
│   ├── PRD.md                   # Product requirements & user stories
│   ├── ARCHITECTURE.md          # System architecture, stack, & data flow
│   ├── RULES.md                 # Strict coding & component guidelines
│   ├── DESIGN.md                # UI/UX direction, hex palette, typography
│   └── MEMORY.md                # Project context, roadmap, & decision log
├── assets/                      # Static branding, splash images, and fonts
├── scripts/                     # Project maintenance and reset scripts
├── src/
│   ├── app/                     # Expo Router file-based route definitions
│   │   ├── _layout.tsx          # Root tab layout, font loading, global providers
│   │   ├── index.tsx            # Main "On This Day" chronologies screen
│   │   ├── exhibits.tsx         # Curated thematic historical collections
│   │   ├── saved.tsx            # Bookmarked events, artifacts, and excerpts
│   │   ├── archive/             # AI Archivist conversational feature group
│   │   │   ├── _layout.tsx      # Archive sub-stack layout
│   │   │   ├── index.tsx        # Archive hub, recent sessions, search prompts
│   │   │   ├── chat.tsx         # Active multi-turn AI consultation room
│   │   │   └── images.tsx       # Archival image discovery grid
│   │   └── wiki/                # In-app Wikipedia reading feature group
│   │       ├── _layout.tsx      # Wiki sub-stack layout
│   │       ├── index.tsx        # Reading history & featured articles
│   │       └── [title].tsx      # Dynamic deep article reader with TOC
│   ├── components/              # Modular, reusable UI components
│   │   ├── AIconn/              # Contextual AI action overlays
│   │   │   ├── FloatingAIAction.tsx # Global floating AI entrypoint
│   │   │   └── SelectableAIText.tsx # Contextual text highlighting to AI
│   │   ├── animations/          # Reanimated wrappers & entrance effects
│   │   ├── chat/                # AI Archivist chat primitives
│   │   │   ├── ChatInputBar.tsx # Input bar with reference chips & submit
│   │   │   ├── ChatMessage.tsx  # Markdown message bubble with actions
│   │   │   └── ThinkingIndicator.tsx # Elegant pulse animation during inference
│   │   ├── states/              # Graceful error, empty, and loading states
│   │   │   ├── AnimatedEmptyState.tsx # Archival empty state illustration
│   │   │   └── ErrorPopup.tsx   # Modal error dialog with retry callback
│   │   ├── wiki/                # Wikipedia reader components
│   │   │   ├── ArticleViewer.tsx# Section-based HTML parser & renderer
│   │   │   └── WikiHeader.tsx   # Article hero banner with thumbnail
│   │   ├── BottomNavBar.tsx     # Custom tactile bottom navigation bar
│   │   ├── CompactCard.tsx      # Compact list item for Births & Deaths
│   │   ├── EventCard.tsx        # Hero card for historical events with image
│   │   ├── IconButton.tsx       # Accessible icon touch target
│   │   ├── Icons.tsx            # Unified vector icon mappings
│   │   ├── ImageCard.tsx        # Archival image preview card
│   │   ├── ImageViewer.tsx      # Fullscreen pinch-to-zoom modal
│   │   ├── ItemCard.tsx         # Generic archival item container
│   │   ├── MessageBox.tsx       # Callout dialogue container
│   │   ├── PopupDialog.tsx      # Reusable modal sheet overlay
│   │   ├── SectionHeader.tsx    # Editorial uppercase section title
│   │   ├── SectionLabel.tsx     # Subtitle label with accent indicator
│   │   ├── SettingsModal.tsx    # Archivist tone & depth preferences modal
│   │   ├── SkeletonView.tsx     # Shimmer skeleton loader primitive
│   │   └── TopAppBar.tsx        # Standardized top header with action buttons
│   ├── constants/               # Universal design tokens & constants
│   │   └── typography.ts        # Typeface style objects & typography presets
│   ├── hooks/                   # Custom business logic & data hooks
│   │   ├── useSavedMessages.ts  # Filter saved chat insights
│   │   └── useWikiRouting.ts    # Safe deep-linking to in-app wiki articles
│   ├── services/                # External API clients & network integration
│   │   ├── geminiService.ts     # Google GenAI & OpenRouter API client
│   │   ├── googleImageSearch.ts # Image search scraping client
│   │   ├── metMuseumService.ts  # Metropolitan Museum of Art Open Access API
│   │   ├── museumApis.ts        # Combined museum API registry
│   │   └── wikipedia.ts         # Wikimedia On-This-Day & Article feed client
│   ├── store/                   # Zustand global state slices
│   │   ├── useChatStore.ts      # Multi-turn chat sessions & settings
│   │   ├── useUIStore.ts        # Modals, active sheets, and theme toggles
│   │   └── useWikiStore.ts      # Visited pages & in-memory article caching
│   ├── utils/                   # Pure helper functions
│   │   └── deduplicate.ts       # Array deduplication by key/id
│   └── global.css               # Tailwind directives & CSS variable tokens
├── app.json                     # Expo configuration manifest
├── tailwind.config.js           # NativeWind preset & theme color mappings
└── tsconfig.json                # TypeScript compiler configuration
```

---

## 3. Data Flow Overview

### Flow A: "On This Day" Chronology Fetching & Caching
1. `src/app/index.tsx` calculates current date (`month`, `day`).
2. Checks `AsyncStorage` with key `@onthisday_v3_{MM}_{DD}`.
3. **Cache Hit**: Immediately parses and returns cached `OnThisDayData` without network call.
4. **Cache Miss**: Calls `https://api.wikimedia.org/feed/v1/wikipedia/en/onthisday/all/{MM}/{DD}`.
5. Normalizes events into `EventItem` objects and tags with era (`ancient`, `medieval`, `modern`) based on the year.
6. Serializes and commits data to `AsyncStorage` for future offline instant-loads.

### Flow B: AI Archivist Consultation & Artifact Coupling
1. User types prompt (or injects highlighted text from Wikipedia/OnThisDay).
2. `useChatStore` appends user message to active session and triggers `isThinking = true`.
3. `geminiService.ts` calls Google Gemini 2.5 Flash with `SYSTEM_INSTRUCTION` and strict JSON schema (`responseSchema`).
4. If Google GenAI fails (network, quota, API outage), the service catches and transparently routes to OpenRouter `google/gemini-2.5-flash`.
5. The model outputs structured JSON containing `answer_text`, `wiki_references`, `action_chips`, and `era_keyword`.
6. Concurrently, if `era_keyword` is provided and settings permit, `metMuseumService.fetchArtifact()` searches the Met Museum Open Access API for an authentic physical artifact.
7. Response message and artifact are merged and saved to persistent store.

### Flow C: Wikipedia Reading & Memory Budgeting
1. User clicks "Read More" on any card or citation.
2. `useWikiRouting` navigates to `/wiki/[title]`.
3. `useWikiStore` checks in-memory `cache[title]`.
4. If uncached, queries `https://en.wikipedia.org/api/rest_v1/page/mobile-sections/{title}`.
5. Parsed article is stored in memory. The store enforces an LRU memory cap: maximum 20 full HTML articles in memory to prevent app memory spikes.
6. Only article titles and metadata are persisted to `AsyncStorage` (`partialize: state => ({ recentPages: state.recentPages })`) to avoid `QuotaExceededError`.

---

## 4. Core Data Schemas & State Contracts

### 4.1 Chronology Domain (`wikipedia.ts`)
```typescript
export type Era = 'ancient' | 'medieval' | 'modern';

export interface EventItem {
  id: string;
  year: number;
  text: string;
  image: string | null;
  title: string | null;
  extract: string | null;
  type: 'event' | 'birth' | 'death';
  era?: Era;
}

export interface OnThisDayData {
  events: EventItem[];
  births: EventItem[];
  deaths: EventItem[];
}
```

### 4.2 AI Archivist Domain (`useChatStore.ts`)
```typescript
export interface Artifact {
  objectID: number;
  title: string;
  primaryImageSmall: string;
  objectDate: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  wiki_references?: string[];
  action_chips?: string[];
  era_keyword?: string;
  artifact?: Artifact | null;
  isSaved?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  timestamp: number;
  messages: ChatMessage[];
  isPinned?: boolean;
}

export interface ChatSettings {
  responseDepth: 'standard' | 'tldr' | 'eli5' | 'deep_dive';
  responseTone: 'neutral' | 'academic' | 'storyteller';
  fetchArtifacts: boolean;
}
```

### 4.3 Storage & Persistence Strategy
* **Storage Provider**: `@react-native-async-storage/async-storage` via Zustand `persist` middleware.
* **Storage Key Namespace**:
  * `@onthisday_v3_{MM}_{DD}`: Chronology daily cache.
  * `chat-store-v2`: Chat sessions, pinned conversations, and persona settings.
  * `wiki-store`: Visited article history (excluding massive raw HTML payloads).
  * `@saved_items_v1`: Bookmarked events, artifacts, and highlights.
