# History App — Optimization Guide

> Focus: Extract reusable components, reduce duplication, improve performance. No features are removed.

---

## 1. Extract `SectionLabel` — Used Inline 4+ Times

**Problem:** The "Pinned Archives", "Saved Responses", "Institutional Archives" labels all repeat the same `flex-row items-center gap-1.5` + `MaterialIcons` + uppercase `Text` pattern inline everywhere.

**Create:** `src/components/SectionLabel.tsx`
```tsx
interface SectionLabelProps {
  icon: keyof typeof MaterialIcons.glyphMap;
  label: string;
  color?: string;
}

export const SectionLabel = ({ icon, label, color = '#e9c176' }: SectionLabelProps) => (
  <View className="flex-row items-center gap-1.5">
    <MaterialIcons name={icon} size={15} color={color} />
    <Text className="text-[11px] uppercase tracking-wider" style={[typography.semiBold, { color }]}>
      {label}
    </Text>
  </View>
);
```

**Replace in:**
- `archive/index.tsx` lines 90–95 (Pinned Archives label)
- `archive/index.tsx` lines 127–132 (Saved Responses label)
- `chat/ChatMessage.tsx` lines 138–143 (Institutional Archives label)
- `app/index.tsx` quick nav section

---

## 2. Extract `IconButton` — Used 10+ Times

**Problem:** The `w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center border border-outline` pattern is copy-pasted all over `archive/index.tsx`, `archive/chat.tsx`, and `wiki/[title].tsx`.

**Create:** `src/components/IconButton.tsx`
```tsx
interface IconButtonProps {
  icon: keyof typeof MaterialIcons.glyphMap;
  onPress: () => void;
  color?: string;
  size?: number;
  active?: boolean;
  disabled?: boolean;
  className?: string;
}

export const IconButton = ({ icon, onPress, color = '#d1c5b4', size = 20, active, disabled, className }: IconButtonProps) => (
  <TouchableOpacity
    onPress={onPress}
    disabled={disabled}
    className={`w-9 h-9 rounded-lg flex items-center justify-center border ${active ? 'bg-primary/20 border-primary/50' : 'bg-surface-container border-outline'} ${className}`}
  >
    <MaterialIcons name={icon} size={size} color={active ? '#e9c176' : color} />
  </TouchableOpacity>
);
```

**Replace in:**
- `archive/index.tsx` — history and settings buttons (lines 45–57)
- `archive/chat.tsx` — pin, settings, delete buttons (lines 114–133)
- `wiki/[title].tsx` — menu FAB (line 527)

---

## 3. Extract `SkeletonView` — Copy-Pasted Skeleton Loader

**Problem:** The skeleton loading state in `wiki/[title].tsx` (lines 466–485) is 20+ lines of repeated `View className="w-X/Y h-4 bg-surface-container rounded mb-2"` which is verbose and hard to maintain.

**Create:** `src/components/SkeletonView.tsx`
```tsx
interface SkeletonLineProps {
  width?: string;
  height?: number;
  className?: string;
}

export const SkeletonLine = ({ width = 'w-full', height = 4, className = 'mb-2' }: SkeletonLineProps) => (
  <View className={`${width} bg-surface-container rounded ${className}`} style={{ height }} />
);

export const SkeletonArticle = () => (
  <>
    <SkeletonLine width="w-3/4" height={28} className="mb-2" />
    <SkeletonLine width="w-1/2" height={20} className="mb-6" />
    <SkeletonLine /><SkeletonLine /><SkeletonLine width="w-5/6" /><SkeletonLine /><SkeletonLine width="w-4/5" className="mb-8" />
    <SkeletonLine width="w-2/5" height={20} className="mb-4" />
    <SkeletonLine /><SkeletonLine /><SkeletonLine width="w-3/4" className="mb-8" />
    <SkeletonLine height={160} className="rounded-lg mb-6" />
    <SkeletonLine /><SkeletonLine width="w-5/6" />
  </>
);
```

**Replace in:**
- `wiki/[title].tsx` lines 466–485 with `<Animated.View style={shimmerStyle} className="px-5 pt-4 flex-1"><SkeletonArticle /></Animated.View>`

---

## 4. Extract `ActionChipRow` from `ChatInputBar`

**Problem:** The action chips horizontal scroll inside `ChatInputBar.tsx` (lines 46–58) is tightly coupled to the input bar but is logically separate — it renders follow-up prompt suggestions.

**Create:** `src/components/chat/ActionChipRow.tsx`
```tsx
interface ActionChipRowProps {
  chips: string[];
  onChipPress: (chip: string) => void;
}

export const ActionChipRow = ({ chips, onChipPress }: ActionChipRowProps) => {
  if (chips.length === 0) return null;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      {chips.map((chip, idx) => (
        <TouchableOpacity key={idx} onPress={() => onChipPress(chip)}
          className="mr-2 rounded-full border border-primary/40 bg-surface-container-high px-3.5 py-1.5">
          <Text className="text-primary text-[11px] tracking-wide" style={typography.semiBold}>{chip}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};
```

**Replace in:**
- `ChatInputBar.tsx` lines 46–58 with `<ActionChipRow chips={actionChips} onChipPress={onChipPress ?? (() => {})} />`

---

## 5. Extract `ReferenceContextBadge` from `ChatInputBar`

**Problem:** The reference context pill (lines 60–70 of `ChatInputBar.tsx`) is self-contained and could also be reused in other places (e.g., if you build a compose screen).

**Create:** `src/components/chat/ReferenceContextBadge.tsx`
```tsx
interface ReferenceContextBadgeProps {
  text: string;
  onClear: () => void;
}

export const ReferenceContextBadge = ({ text, onClear }: ReferenceContextBadgeProps) => (
  <View className="flex-row items-center justify-between bg-surface-container rounded-lg p-2.5 mx-1 border border-outline/30 mb-1">
    <View className="flex-1 mr-2">
      <Text className="text-[10px] text-primary uppercase mb-0.5 tracking-wider font-semibold">Referencing Archive</Text>
      <Text className="text-on-surface-variant text-xs" numberOfLines={2}>{text}</Text>
    </View>
    <TouchableOpacity onPress={onClear} className="p-1.5 rounded-full bg-surface-container-high border border-outline/20">
      <MaterialIcons name="close" size={14} color="#d1c5b4" />
    </TouchableOpacity>
  </View>
);
```

**Replace in:**
- `ChatInputBar.tsx` lines 60–70

---

## 6. Extract `ThinkingIndicator` from `archive/chat.tsx`

**Problem:** The "Consulting Archives..." thinking indicator (lines 167–176 in `chat.tsx`) is a custom widget that would be straightforward to extract and potentially reuse or animate further.

**Create:** `src/components/chat/ThinkingIndicator.tsx`
```tsx
export const ThinkingIndicator = () => (
  <View className="flex-row items-center gap-2 pl-1 mb-6">
    <View className="w-6 h-6 rounded-md bg-surface-container-high flex items-center justify-center border border-outline">
      <MaterialIcons name="auto-stories" size={15} color="#e9c176" />
    </View>
    <Text className="text-[11px] text-primary tracking-wider uppercase" style={typography.semiBold}>
      Consulting Archives...
    </Text>
  </View>
);
```

**Replace in:**
- `archive/chat.tsx` `ListFooterComponent` (lines 167–176)

---

## 7. Memoize `EventCard` and `CompactCard` More Aggressively

**Problem:** `EventCard` is already wrapped in `React.memo`, but `CompactCard` is not. Both are rendered in long `ScrollView`/`FlatList` lists on the home screen and archive page, causing unnecessary re-renders when the parent state (like `showScrollTop`) changes.

**Fix in:** `src/components/CompactCard.tsx`
```tsx
// Change:
export const CompactCard = ({ ... }) => { ... }
// To:
export const CompactCard = React.memo(function CompactCard({ ... }) { ... });
```

Also add `React.memo` to `ItemCard.tsx` for the pinned sessions list.

---

## 8. Move Inline `deduplicate` Logic to a Utility

**Problem:** The `deduplicate` callback in `app/index.tsx` (lines 71–79) is a generic utility. If you add more data sources, you'd want this in a shared place.

**Create:** `src/utils/deduplicate.ts`
```ts
export function deduplicate<T extends { title: string | null; year: number }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter(e => {
    const key = `${e.title}-${e.year}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
```

**Replace in:**
- `app/index.tsx` — remove the `useCallback` wrapper and just call `deduplicate(data?.events?.filter(...))` inline.

---

## 9. Move the `useSavedMessages` Logic to a Custom Hook

**Problem:** The `archive/index.tsx` page computes `savedMessages` inline (lines 23–27) by flatMapping sessions. This could grow complex and is re-computed on every render.

**Create:** `src/hooks/useSavedMessages.ts`
```ts
import { useMemo } from 'react';
import { useChatStore } from '../store/useChatStore';

export function useSavedMessages() {
  const sessions = useChatStore(state => state.sessions);
  return useMemo(() =>
    sessions.flatMap(session =>
      session.messages
        .filter(msg => msg.isSaved)
        .map(msg => ({ session, msg }))
    ),
    [sessions]
  );
}
```

**Replace in:**
- `archive/index.tsx` lines 23–27 with `const savedMessages = useSavedMessages();`

---

## 10. Replace the Raw `<Image>` in `ChatMessage` with `expo-image`

**Problem:** `ChatMessage.tsx` uses the native `Image` from `react-native` for artifact images (line 2, 129). The rest of the app uses `expo-image` which has built-in disk caching, blurhash placeholders, and better performance on Android.

**Fix in:** `src/components/chat/ChatMessage.tsx`
```tsx
// Remove from imports:
import { View, Text, TouchableOpacity, Image, Share } from 'react-native';
// Replace with:
import { View, Text, TouchableOpacity, Share } from 'react-native';
import { Image } from 'expo-image';
```

Then update the Image props on line 128–132:
```tsx
<Image
  source={{ uri: message.artifact.primaryImageSmall }}
  className="w-full h-48"
  contentFit="cover"
  transition={250}
  cachePolicy="memory-disk"
/>
```

---

## 11. Use `useCallback` on Heavy `EventCard` Handlers

**Problem:** In `app/index.tsx`, `handleReadMore` is already memoized. But the `onSearchVideo` handler passed to `EventCard` is created inline as an arrow function on every render, which defeats `React.memo` on `EventCard`.

**Fix in:** `src/app/index.tsx`
```tsx
// Add alongside handleReadMore:
const handleSearchVideo = useCallback((item: EventItem) => {
  // future: deep-link to youtube or a video search
}, []);

// Then pass it to EventCard:
<EventCard ... onSearchVideo={handleSearchVideo} />
```

---

## 12. Extract `WikiArticleHeader` and `WikiFABs` from `wiki/[title].tsx`

**Problem:** `wiki/[title].tsx` is 611 lines long. Most of the complexity comes from the top app bar and the floating action buttons (TOC menu + scroll-to-top). These can be extracted to keep the page file under 300 lines.

**Create:** `src/components/wiki/WikiFABs.tsx`
```tsx
interface WikiFABsProps {
  showScrollTop: boolean;
  showToc: boolean;
  hasToc: boolean;
  onScrollTop: () => void;
  onOpenToc: () => void;
}

export const WikiFABs = ({ showScrollTop, hasToc, onScrollTop, onOpenToc }: WikiFABsProps) => (
  <>
    {hasToc && (
      <Animated.View entering={FadeIn.delay(300)} className="absolute top-4 left-4 z-20">
        <TouchableOpacity className="w-11 h-11 rounded-full bg-surface-container-high justify-center items-center ..."
          onPress={onOpenToc}>
          <MaterialIcons name="menu" size={24} color="var(--color-on-surface)" />
        </TouchableOpacity>
      </Animated.View>
    )}
    {showScrollTop && (
      <TouchableOpacity className="absolute right-5 bottom-[90px] w-12 h-12 rounded-full bg-primary ..."
        onPress={onScrollTop}>
        <MaterialIcons name="arrow-upward" size={24} color="var(--color-background)" />
      </TouchableOpacity>
    )}
  </>
);
```

---

## Summary Table

| # | New File | Replaces Repeated Code In |
|---|----------|--------------------------|
| 1 | `SectionLabel.tsx` | archive/index, chat, ChatMessage |
| 2 | `IconButton.tsx` | archive/index, archive/chat, wiki/[title] |
| 3 | `SkeletonView.tsx` | wiki/[title] loading state |
| 4 | `ActionChipRow.tsx` | ChatInputBar |
| 5 | `ReferenceContextBadge.tsx` | ChatInputBar |
| 6 | `ThinkingIndicator.tsx` | archive/chat |
| 7 | `React.memo` on CompactCard, ItemCard | archive/index, app/index |
| 8 | `utils/deduplicate.ts` | app/index |
| 9 | `hooks/useSavedMessages.ts` | archive/index |
| 10 | Switch to `expo-image` in ChatMessage | ChatMessage |
| 11 | `useCallback` on video handler | app/index |
| 12 | `WikiFABs.tsx` | wiki/[title] |
