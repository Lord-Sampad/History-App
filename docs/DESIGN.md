# UI/UX Design System & Direction

## 1. Visual Identity & Design Philosophy

**The Nocturne Archives** visual identity is rooted in **Dark Academia, Museum Curation, and Cinematic Luxury**. 

Rather than standard software utility aesthetics, the interface evokes the sensation of stepping into an illuminated, private archival vault at midnight. It balances high-contrast OLED legibility with warm, antiquarian gold accents and classical serif typography.

### Design Tenets
1. **OLED Depth & Atmosphere**: Ultra-deep blacks (`#080808`, `#0a0a0a`) create immense visual contrast, conserve mobile battery power, and allow historical artifacts to visually float on the screen.
2. **Burnished Gold Accents**: Instead of harsh neons, a calibrated golden hue (`#fccf7c`) guides the eye to interactive highlights, dates, and badges.
3. **Editorial Typography**: A dual-typeface system pairing classical editorial serifs for titles with crisp geometric sans-serif for high-density historical texts.
4. **Tactile Hierarchy**: Subtly elevated card surfaces (`#1c1c1c`) bordered with hairline dividers (`#222222`) create clear, tactile spatial layering without visual noise.

---

## 2. Color Palette & Exact Hex Tokens

The color palette is managed via CSS variables in `src/global.css` and mapped into Tailwind tokens via `tailwind.config.js`.

### 2.1 Core Surfaces & Canvas

| Token Name | Hex Code | Purpose / Application |
| :--- | :--- | :--- |
| `background` | `#080808` | Primary screen canvas background (OLED true black) |
| `surface` | `#0a0a0a` | App bars, sheet headers, base layout surfaces |
| `surface-container-lowest` | `#050505` | Recessed inputs, deep wells, code blocks |
| `surface-container-low` | `#151515` | Default scroll view canvas and base containers |
| `surface-container` | `#1c1c1c` | Primary interactive cards (`EventCard`, `CompactCard`) |
| `surface-container-high` | `#2a2a2a` | Elevated chips, pill filters, modals, dropdowns |

### 2.2 Primary Accents & Gold Spectrum

| Token Name | Hex Code | Purpose / Application |
| :--- | :--- | :--- |
| `primary` | `#fccf7c` | Brand accent, active tabs, timeline dates, primary CTA |
| `on-primary` | `#1A150B` | Text or icon color inside solid primary gold buttons |
| `primary-container` | `#332B1A` | Subtle gold-tinted surface for badge backgrounds |
| `on-primary-container` | `#F2D89C` | High-contrast gold text on dark gold containers |
| `secondary-container` | `#2a2416` | Warm burnished container for secondary chips |

### 2.3 Text & Content Colors

| Token Name | Hex Code | Purpose / Application |
| :--- | :--- | :--- |
| `on-surface` | `#EEEEEE` | Primary headers, article titles, high-emphasis text |
| `on-surface-variant`| `#A3A3A3` | Body copy, historical narratives, secondary labels |
| `on-surface-subtle` | `#737373` | Timestamps, metadata, disabled states, captions |

### 2.4 Outlines & Borders

| Token Name | Hex Code | Purpose / Application |
| :--- | :--- | :--- |
| `outline` | `#222222` | Standard card borders, dialog boundaries |
| `outline-variant` | `#1a1a1a` | Hairline dividers, subtle horizontal rules, nav borders |

---

## 3. Typography Scale & Font System

The application employs two Google Fonts via Expo Font loaders:
* **Editorial Display Font**: `Playfair Display` (`PlayfairDisplay_600SemiBold`, `PlayfairDisplay_500Medium`)
* **Clean Reading & UI Font**: `Plus Jakarta Sans` (`PlusJakartaSans_600SemiBold`, `PlusJakartaSans_500Medium`, `PlusJakartaSans_400Regular`)

### Centralized Typography Tokens (`src/constants/typography.ts`)

```typescript
export const typography = {
  regular:  { fontFamily: 'PlusJakartaSans_400Regular' },
  medium:   { fontFamily: 'PlusJakartaSans_500Medium' },
  semiBold: { fontFamily: 'PlusJakartaSans_600SemiBold' },
  serif:    { fontFamily: 'PlayfairDisplay_600SemiBold' },
  serifMed: { fontFamily: 'PlayfairDisplay_500Medium' },
} as const;
```

### Type Hierarchy Specifications

| Role | Font Family | Size | Weight / Style | Tailwind Classes |
| :--- | :--- | :--- | :--- | :--- |
| **Display Hero** | Playfair Display | 28–32px | SemiBold | `text-3xl text-on-surface tracking-wider` |
| **Section Header**| Plus Jakarta Sans | 14–16px | SemiBold / Caps | `text-sm text-primary tracking-widest uppercase` |
| **Article Title** | Playfair Display | 22–24px | Medium / SemiBold | `text-2xl text-on-surface font-serif` |
| **Card Title** | Plus Jakarta Sans | 16–18px | SemiBold | `text-base text-on-surface font-semibold` |
| **Body Narrative**| Plus Jakarta Sans | 14–15px | Regular (Leading 22) | `text-sm text-on-surface-variant leading-6` |
| **Badge / Chip** | Plus Jakarta Sans | 11–12px | Medium | `text-xs text-primary font-medium tracking-wide` |
| **Timestamp/Meta**| Plus Jakarta Sans | 10–12px | Regular | `text-[11px] text-on-surface-subtle` |

---

## 4. Spacing & Grid System

All layouts adhere to a standard 4px baseline grid:

```
--spacing-xs: 4px   (gap-1, p-1)   - Inner chip padding, hairline margins
--spacing-sm: 8px   (gap-2, p-2)   - Element grouping, icon button padding
--spacing-md: 16px  (gap-4, p-4)   - Standard card internal padding, screen margins
--spacing-lg: 24px  (gap-6, p-6)   - Section spacing, modal margins
--spacing-xl: 32px  (gap-8, p-8)   - Major module separation, hero offsets
```

### Screen Padding Guidelines
* **Mobile Screen Container**: `paddingHorizontal: 16px` to `20px`.
* **Top App Bar Height**: `56px` + device status bar insets.
* **Bottom Navigation Bar Height**: `64px` + device home indicator bottom insets.
* **Card Margins**: `marginBottom: 12px` to `16px`.

---

## 5. Component Styling Specifications

### 5.1 Buttons & Action Controls

* **Primary Solid Button (Gold)**:
  ```html
  <TouchableOpacity className="px-5 py-3 rounded-full bg-primary flex-row items-center justify-center active:opacity-90">
    <Text className="text-on-primary text-sm" style={typography.semiBold}>Explore Era</Text>
  </TouchableOpacity>
  ```
* **Filter Pill / Era Chip (High Surface)**:
  ```html
  <TouchableOpacity className="flex-row items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-high border border-primary-container">
    <MaterialIcons name="museum" size={16} color="#fccf7c" />
    <Text className="text-xs text-primary tracking-wide" style={typography.medium}>Ancient</Text>
  </TouchableOpacity>
  ```
* **Circular Icon Button**:
  ```html
  <TouchableOpacity className="w-10 h-10 rounded-full bg-surface-container border border-outline flex items-center justify-center active:bg-surface-container-high">
    <MaterialIcons name="tune" size={20} color="#A3A3A3" />
  </TouchableOpacity>
  ```

### 5.2 Cards & Containers

* **Historical Event Card (`EventCard`)**:
  ```html
  <View className="mb-4 rounded-2xl bg-surface-container border border-outline overflow-hidden">
    <!-- Optional Archival Image with gradient overlay -->
    <!-- Content body -->
    <View className="p-4">
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-xs text-primary uppercase tracking-wider" style={typography.semiBold}>1492 CE</Text>
        <Text className="text-[11px] text-on-surface-subtle" style={typography.regular}>Modern Era</Text>
      </View>
      <Text className="text-sm text-on-surface leading-5 mb-3" style={typography.regular}>...</Text>
    </View>
  </View>
  ```
* **Compact Card (`CompactCard` for Births & Deaths)**:
  ```html
  <View className="flex-row items-center p-3 mb-2 rounded-xl bg-surface-container-low border border-outline-variant">
    <View className="w-12 h-12 rounded-lg bg-surface-container-high overflow-hidden mr-3">
      <!-- Thumbnail -->
    </View>
    <View className="flex-1">
      <Text className="text-xs text-primary font-semibold">1879 CE</Text>
      <Text className="text-sm text-on-surface font-medium" numberOfLines={1}>Albert Einstein</Text>
    </View>
  </View>
  ```

### 5.3 Text Inputs & Chat Bar (`ChatInputBar`)

* **Input Container**:
  ```html
  <View className="flex-row items-center px-4 py-2 rounded-2xl bg-surface-container border border-outline">
    <TextInput 
      className="flex-1 text-sm text-on-surface py-2"
      placeholder="Inquire of the archivist..."
      placeholderTextColor="#737373"
      style={typography.regular}
    />
    <TouchableOpacity className="w-9 h-9 rounded-xl bg-primary items-center justify-center ml-2">
      <MaterialIcons name="arrow-upward" size={20} color="#1A150B" />
    </TouchableOpacity>
  </View>
  ```

### 5.4 Modals & Sheets (`PopupDialog`)

* **Modal Container**:
  * Backdrop: `rgba(0, 0, 0, 0.75)` with blur effect.
  * Sheet Container: `bg-surface-container border border-outline rounded-3xl p-6`.
