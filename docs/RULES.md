# Engineering & Coding Guidelines (RULES)

## 1. Core Architectural Tenets

1. **Expo SDK 57 Standards**: Always adhere to Expo SDK 57 APIs and best practices (see https://docs.expo.dev/versions/v57.0.0/). Take advantage of React 19 Compiler support and Expo Router file-based routing.
2. **Component Modularity (Zero Monoliths)**: Keep files focused and small. Every component must adhere to the Single Responsibility Principle. Files exceeding 150–200 lines must be evaluated for decomposition into modular child components.
3. **Reuse First, Build Second**: When implementing a new feature, first inspect existing components in `src/components/` (e.g., `TopAppBar`, `PopupDialog`, `ItemCard`, `CompactCard`, `IconButton`, `AnimatedEmptyState`, `ErrorPopup`). Modify or compose existing components before writing new primitives.
4. **Design Preservation**: Do not alter established design tokens, typography styles, or layout paradigms unless explicitly instructed by the user. Maintain the dark academia aesthetic consistently across every screen.
5. **Mandatory Caching**: External APIs (Wikimedia, Met Museum, Google Image Search) must be cached locally via `AsyncStorage` or file storage. Never trigger un-cached API calls on screen remounts.
6. **Tailwind via NativeWind**: All UI styling must utilize NativeWind class names mapped to CSS variables. Do not use inline style objects except for dynamic layout measurements or specialized Reanimated animated styles.

---

## 2. Naming Conventions

| Entity | Pattern | Example | Notes |
| :--- | :--- | :--- | :--- |
| **Directories** | `kebab-case` or lowercase | `src/components/chat/`, `src/app/archive/` | Predictable cross-platform path resolution |
| **Component Files** | `PascalCase.tsx` | `EventCard.tsx`, `ThinkingIndicator.tsx` | Matches exported React component name |
| **Hook Files** | `camelCase.ts` | `useWikiRouting.ts`, `useSavedMessages.ts` | Must start with the `use` prefix |
| **Store Files** | `camelCase.ts` | `useChatStore.ts`, `useWikiStore.ts` | Named after the primary Zustand hook |
| **Service Files** | `camelCase.ts` | `geminiService.ts`, `metMuseumService.ts` | Encapsulates third-party API communication |
| **Utility Files** | `camelCase.ts` | `deduplicate.ts`, `formatDate.ts` | Pure functions with no React dependencies |
| **Types / Interfaces**| `PascalCase` | `EventItem`, `ChatMessage`, `Artifact` | Exported directly from services or stores |
| **Variables / Consts**| `camelCase` / `UPPER_CASE`| `currentDate`, `SYSTEM_INSTRUCTION`, `MONTHS` | Uppercase reserved for immutable globals |

---

## 3. Component Structure & Assembly

All components should adhere to a uniform structure:

```tsx
// 1. External imports
import React, { memo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

// 2. Internal components, services, constants, hooks
import { typography } from '@/constants/typography';
import { IconButton } from '@/components/IconButton';
import type { EventItem } from '@/services/wikipedia';

// 3. Explicit Props Interface
interface EventCardProps {
  item: EventItem;
  categoryName?: string;
  onReadMore: (item: EventItem) => void;
}

// 4. Component Implementation
export const EventCard = memo(({ item, categoryName, onReadMore }: EventCardProps) => {
  // Hooks & derived state

  // Handlers

  // Render tree with NativeWind classes
  return (
    <View className="p-4 mb-4 rounded-2xl bg-surface-container border border-outline">
      <Text className="text-primary" style={typography.semiBold}>
        {item.year}
      </Text>
      <Text className="text-on-surface mt-1" style={typography.regular}>
        {item.text}
      </Text>
    </View>
  );
});

EventCard.displayName = 'EventCard';
```

### Component Rules
* **Memoization**: Wrap list items (`EventCard`, `CompactCard`, `ChatMessage`) in `React.memo` to eliminate unnecessary re-renders during rapid scrolling.
* **Prop Typing**: Every component must declare an explicit TypeScript interface or type for its props. Never use `any`.
* **Centralized Typography**: Apply fonts via the centralized `typography` constant (`style={typography.serif}`) rather than arbitrary inline string literals.

---

## 4. State Management & Storage Rules

1. **Zustand for Global State**: Keep domain state in designated stores (`useChatStore`, `useWikiStore`, `useUIStore`). Do not pollute global state with ephemeral form or input states.
2. **Selective AsyncStorage Hydration (`partialize`)**:
   * When using `zustand/middleware/persist`, always use `partialize` to exclude large temporary buffers (such as raw HTML responses or uncompressed network payloads).
   * Persist user preferences, saved identifiers, pinned session lists, and lightweight metadata.
3. **Cache Invalidation & Budgeting**:
   * In-memory caches (such as Wikipedia article HTML in `useWikiStore`) must enforce an upper boundary (e.g., maximum 20 articles) using LRU eviction.
   * Daily feeds must key caches by date (e.g., `@onthisday_v3_{MM}_{DD}`) to ensure evergreen caching without stale conflicts.

---

## 5. Error Handling & Network Resilience

1. **No Silent Failures**: All async operations (`fetch`, storage transactions, LLM inference) must be wrapped in `try / catch / finally` blocks.
2. **Dual-Model Fallbacks**: For AI inference, wrap primary API calls with automated failover:
   ```typescript
   try {
     return await callGoogleGemini(prompt, history);
   } catch (geminiError) {
     console.warn('Gemini API primary failed, failing over to OpenRouter:', geminiError);
     return await fallbackToOpenRouter(prompt, history);
   }
   ```
3. **Graceful User Experience**: Never display raw runtime stack traces to the user. Present `ErrorPopup` or `AnimatedEmptyState` with a clear explanation and an actionable "Retry" button.
4. **Network Guard**: Check network status or handle fetch timeouts gracefully when performing remote queries.

---

## 6. Styling Rules (NativeWind & Tailwind)

1. **Use Semantic Tokens**: Always use semantic design tokens defined in `global.css` and `tailwind.config.js`:
   * `bg-background`, `bg-surface`, `bg-surface-container`, `bg-surface-container-low`, `bg-surface-container-high`
   * `text-primary`, `text-on-surface`, `text-on-surface-variant`, `text-on-surface-subtle`
   * `border-outline`, `border-outline-variant`
2. **Avoid Arbitrary Values**: Avoid hardcoding hex strings (e.g., `bg-[#121212]`). Use the designated CSS variables so future theme adjustments propagate globally.
3. **CSS Interop**: If styling 3rd-party primitives (e.g., `Animated.View`, `LinearGradient`), declare `cssInterop` in root or use explicit style passing.

---

## 7. Git Commit & Code Review Standards

Adhere to the **Conventional Commits** specification:

* `feat: <description>`: Introduces a new feature (e.g., `feat(exhibits): add curated bronze age gallery view`).
* `fix: <description>`: Resolves a bug (e.g., `fix(chat): prevent duplicate message submissions on enter`).
* `refactor: <description>`: Code changes that neither fix a bug nor add a feature (e.g., `refactor(components): extract SectionHeader into atomic component`).
* `perf: <description>`: Performance improvements (e.g., `perf(wiki): memoize article section renderer`).
* `docs: <description>`: Documentation changes (e.g., `docs(architecture): document met museum api integration`).
* `chore: <description>`: Build tasks, package updates, config changes (e.g., `chore(deps): bump expo to 57.0.22`).
