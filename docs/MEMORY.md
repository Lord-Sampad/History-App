# Project Context & Living Memory (MEMORY)

## 1. Project Overview & Current State

* **Project**: The Nocturne Archives (History App)
* **Active Phase**: **Phase 2 — Core Chronology & AI Engine Refinement** (Transitioning into Phase 3)
* **Core Mission**: Build an editorial, museum-grade historical discovery engine pairing chronological "On This Day" archives with an intelligent, artifact-linked AI Archivist.
* **Architecture System**: Expo SDK 57, React Native 0.86, React 19, NativeWind v4, Zustand 5, Google GenAI SDK.

---

## 2. Active Tasks Roadmap

| Priority | Task ID | Description | Status | Target Module |
| :--- | :--- | :--- | :--- | :--- |
| **P1** | `TASK-01` | Build out the `src/app/saved.tsx` screen for unified retrieval of bookmarked historical events, saved AI excerpts, and favorite museum artifacts. | 🟡 In Progress | `src/app/saved.tsx` |
| **P1** | `TASK-02` | Implement thematic collections in `src/app/exhibits.tsx` (e.g., "The Silk Road", "Renaissance Masters", "Lost Civilizations"). | 🟡 Queued | `src/app/exhibits.tsx` |
| **P2** | `TASK-03` | Add full offline search filtering for historical events and saved chronicles in the local cache. | ⚪ Planned | `src/app/index.tsx` |
| **P2** | `TASK-04` | Enhance `ImageViewer.tsx` with smooth pinch-to-zoom gestures and artifact metadata overlays using Reanimated v4. | ⚪ Planned | `src/components/ImageViewer.tsx` |
| **P3** | `TASK-05` | Add export capability (Markdown / PDF card) for saved archival insights and AI conversations. | ⚪ Planned | `src/app/archive/` |

---

## 3. Completed Milestones

* [x] **Milestone 1: Project Setup & Modern Expo 57 Baseline**
  * Initialized Expo SDK 57 template with TypeScript, React Native 0.86, and React 19.
  * Configured NativeWind v4 (`nativewind/preset`) with CSS variable tokens in `global.css`.
  * Integrated Playfair Display and Plus Jakarta Sans Google Fonts via Expo Font loaders.
* [x] **Milestone 2: "On This Day" Chronological Feed**
  * Integrated Wikimedia On-This-Day REST API with date-keyed local caching (`@onthisday_v3_{MM}_{DD}`).
  * Implemented era segmentation algorithm (`ancient`, `medieval`, `modern`) with timeline jump navigation.
  * Created `EventCard`, `CompactCard`, and date selector dialog (`PopupDialog`).
* [x] **Milestone 3: The Nocturne AI Archivist**
  * Configured Google GenAI SDK (`@google/genai`) with Gemini 2.5 Flash.
  * Enforced strict JSON response schema (`answer_text`, `wiki_references`, `action_chips`, `era_keyword`).
  * Built transparent failover pipeline to OpenRouter for guaranteed uptime.
  * Connected Met Museum Open Access API to automatically fetch physical artifacts matching conversation topics.
  * Implemented multi-turn chat sessions with pinned history and persona depth/tone customization.
* [x] **Milestone 4: Native In-App Wikipedia Reader**
  * Constructed `/wiki/[title]` section-based reader with table-of-contents navigation.
  * Implemented in-memory LRU cache (capped at 20 articles) and persistent recent-pages history in `useWikiStore`.
  * Added long-press / tap context referencing to inject historical text directly into the AI Archivist.

---

## 4. Architectural Decision Log (ADR)

### ADR-001: Adoption of Expo Router v57 File-Based Routing
* **Context**: The app requires deep linking, sub-stack navigation (e.g., `/archive/chat`, `/wiki/[title]`), and tab synchronization.
* **Decision**: Adopt Expo Router v57 native directory routing with typed routes enabled in `app.json`.
* **Consequences**: Eliminates boilerplate navigation configs; route paths directly map to the filesystem; provides declarative navigation.

### ADR-002: NativeWind v4 with OLED CSS Variables
* **Context**: Need high-speed utility-first styling with dynamic theme variables without runtime JavaScript style calculation bottlenecks.
* **Decision**: Use NativeWind v4 paired with CSS custom properties (`:root` in `global.css`) and Tailwind preset configuration.
* **Consequences**: Native performance on mobile; centralized hex codes in one place; easy dark mode and OLED optimizations.

### ADR-003: Zustand with Partitioned AsyncStorage Persistence
* **Context**: Storing large raw HTML articles or full API responses in `AsyncStorage` risks hitting mobile storage quota limits (`QuotaExceededError`) and slow serialization.
* **Decision**: Use Zustand v5 with `persist` middleware and explicit `partialize` methods to persist only session IDs, bookmarks, and settings. Large HTML responses are kept in-memory with an LRU cap of 20 items.
* **Consequences**: Ultra-fast app launches, zero storage quota errors, clean cache hygiene.

### ADR-004: Dual-Engine AI Architecture (Gemini 2.5 Flash + OpenRouter Fallback)
* **Context**: The conversational historian is a core MVP experience; downtime or rate limits from a single API provider ruin the experience.
* **Decision**: Primary calls target Google GenAI Gemini 2.5 Flash with structured outputs. If errors or rate limits occur, automatically fallback to OpenRouter's `google/gemini-2.5-flash` endpoint.
* **Consequences**: 99.9% uptime for AI interactions; transparent to the end user.

### ADR-005: Strict Modular Component Architecture
* **Context**: Large monolithic screen files harm maintainability, prevent reuse, and violate project governance rules.
* **Decision**: Mandate small, reusable components in `src/components/` (< 150 lines per component where possible). Every new feature must evaluate existing components before creating new ones.
* **Consequences**: Consistent UI, faster refactoring, clean separation of concerns.

---

## 5. Cross-Reference Index

* **Product Requirements**: See [PRD.md](file:///g:/python/History%20App/docs/PRD.md) for full vision, scope, and user stories.
* **System Architecture**: See [ARCHITECTURE.md](file:///g:/python/History%20App/docs/ARCHITECTURE.md) for data flows, tech stack, and schemas.
* **Coding Standards**: See [RULES.md](file:///g:/python/History%20App/docs/RULES.md) for conventions, component rules, and commit formats.
* **Visual Direction**: See [DESIGN.md](file:///g:/python/History%20App/docs/DESIGN.md) for color tokens, typography, and component styling.
