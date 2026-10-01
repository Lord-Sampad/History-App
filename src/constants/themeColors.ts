import { EmpireTheme } from './empires';
import { FONT_COLOR_OPTIONS } from './fontColors';

export type AppTheme = 'dark' | 'light' | 'parchment';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceContainer: string;
  surfaceContainerLow: string;
  surfaceContainerHigh: string;
  surfaceContainerLowest: string;
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondaryContainer: string;
  onSurface: string;
  onSurfaceVariant: string;
  onSurfaceSubtle: string;
  outline: string;
  outlineVariant: string;
  surfaceContainerLowBorder: string;
  badgeContainerBg: string;
  badgeBorder: string;
  buttonBorder: string;
  appbarBg: string;
  appbarBorder: string;
  bottombarBg: string;
  bottombarBorder: string;
  error: string;
}

export const THEME_PALETTES: Record<AppTheme, ThemeColors> = {
  dark: {
    background: '#080808',
    surface: 'rgba(14, 14, 16, 0.85)',
    surfaceContainer: 'rgba(26, 26, 28, 0.80)',
    surfaceContainerLow: 'rgba(20, 20, 22, 0.82)',
    surfaceContainerHigh: 'rgba(42, 42, 46, 0.86)',
    surfaceContainerLowest: 'rgba(8, 8, 10, 0.92)',
    primary: '#fccf7c',
    onPrimary: '#1A150B',
    primaryContainer: '#332B1A',
    onPrimaryContainer: '#F2D89C',
    secondaryContainer: '#2a2416',
    onSurface: '#EEEEEE',
    onSurfaceVariant: '#A3A3A3',
    onSurfaceSubtle: '#737373',
    outline: 'rgba(255, 255, 255, 0.12)',
    outlineVariant: 'rgba(255, 255, 255, 0.08)',
    surfaceContainerLowBorder: 'rgba(255, 255, 255, 0.10)',
    badgeContainerBg: 'rgba(20, 20, 22, 0.82)',
    badgeBorder: 'rgba(255, 255, 255, 0.12)',
    buttonBorder: 'rgba(255, 255, 255, 0.12)',
    appbarBg: 'rgba(6, 6, 8, 0.96)',
    appbarBorder: 'rgba(255, 255, 255, 0.08)',
    bottombarBg: 'rgba(6, 6, 8, 0.96)',
    bottombarBorder: 'rgba(255, 255, 255, 0.08)',
    error: '#ef4444',
  },
  parchment: {
    background: '#fff9e9',
    surface: 'rgba(247, 243, 232, 0.90)',
    surfaceContainer: 'rgba(234, 227, 205, 0.85)',
    surfaceContainerLow: 'rgba(241, 235, 216, 0.88)',
    surfaceContainerHigh: 'rgba(228, 220, 195, 0.92)',
    surfaceContainerLowest: 'rgba(255, 255, 255, 0.95)',
    primary: '#882c15',
    onPrimary: '#ffffff',
    primaryContainer: '#a8432a',
    onPrimaryContainer: '#ffd8ce',
    secondaryContainer: '#fdc16d',
    onSurface: '#1e1c10',
    onSurfaceVariant: '#57423d',
    onSurfaceSubtle: '#8f8270',
    outline: 'rgba(68, 60, 51, 0.16)',
    outlineVariant: 'rgba(68, 60, 51, 0.10)',
    surfaceContainerLowBorder: 'rgba(68, 60, 51, 0.12)',
    badgeContainerBg: 'rgba(241, 235, 216, 0.88)',
    badgeBorder: 'rgba(68, 60, 51, 0.16)',
    buttonBorder: 'rgba(68, 60, 51, 0.16)',
    appbarBg: 'rgba(234, 227, 205, 0.97)',
    appbarBorder: 'rgba(68, 60, 51, 0.12)',
    bottombarBg: 'rgba(234, 227, 205, 0.97)',
    bottombarBorder: 'rgba(68, 60, 51, 0.12)',
    error: '#b91c1c',
  },
  light: {
    background: '#fbf9f8',
    surface: 'rgba(250, 249, 246, 0.90)',
    surfaceContainer: 'rgba(237, 232, 223, 0.85)',
    surfaceContainerLow: 'rgba(245, 242, 235, 0.88)',
    surfaceContainerHigh: 'rgba(230, 224, 213, 0.92)',
    surfaceContainerLowest: 'rgba(255, 255, 255, 0.95)',
    primary: '#785910',
    onPrimary: '#ffffff',
    primaryContainer: '#b38e42',
    onPrimaryContainer: '#3b2900',
    secondaryContainer: '#fed488',
    onSurface: '#1b1c1c',
    onSurfaceVariant: '#4e4638',
    onSurfaceSubtle: '#5c5c5c',
    outline: 'rgba(26, 26, 26, 0.14)',
    outlineVariant: 'rgba(26, 26, 26, 0.08)',
    surfaceContainerLowBorder: 'rgba(26, 26, 26, 0.10)',
    badgeContainerBg: 'rgba(245, 242, 235, 0.88)',
    badgeBorder: 'rgba(26, 26, 26, 0.14)',
    buttonBorder: 'rgba(26, 26, 26, 0.14)',
    appbarBg: 'rgba(245, 242, 235, 0.97)',
    appbarBorder: 'rgba(26, 26, 26, 0.10)',
    bottombarBg: 'rgba(245, 242, 235, 0.97)',
    bottombarBorder: 'rgba(26, 26, 26, 0.10)',
    error: '#dc2626',
  },
};

/**
 * Returns complete resolved colors ensuring every property is a concrete hex or rgba string.
 */
export function getThemeColors(
  theme: AppTheme,
  empire?: EmpireTheme | null,
  fontColorId?: string
): ThemeColors {
  const basePalette = THEME_PALETTES[theme] || THEME_PALETTES.dark;
  const colors: ThemeColors = {
    ...basePalette,
    // Allegiance does not override primary; keep base palette or allow secondary accent
    secondaryContainer: empire?.secondaryColor || basePalette.secondaryContainer,
  };

  // Font color selector changes the primary accent variable (instead of changing all body text)
  if (fontColorId && fontColorId !== 'default') {
    const customFont = FONT_COLOR_OPTIONS.find((f) => f.id === fontColorId);
    if (customFont) {
      colors.primary = customFont.previewColor || customFont.color;
    }
  }

  return colors;
}

/**
 * Maps CSS variable names like 'var(--color-primary)' to actual resolved theme colors.
 * Guarantees that native components (vector icons, LinearGradient, Svg) never crash or disappear on Android.
 */
export function resolveThemeColor(
  colorInput: string | undefined | null,
  activeColors: ThemeColors,
  fallback?: string
): string {
  if (!colorInput) return fallback || activeColors.primary;

  const trimmed = colorInput.trim();

  // If it's a CSS variable reference, map to concrete color
  switch (trimmed) {
    case 'var(--color-primary)':
      return activeColors.primary;
    case 'var(--color-on-primary)':
      return activeColors.onPrimary;
    case 'var(--color-primary-container)':
      return activeColors.primaryContainer;
    case 'var(--color-on-primary-container)':
      return activeColors.onPrimaryContainer;
    case 'var(--color-secondary-container)':
      return activeColors.secondaryContainer;
    case 'var(--color-background)':
      return activeColors.background;
    case 'var(--color-surface)':
      return activeColors.surface;
    case 'var(--color-surface-container)':
      return activeColors.surfaceContainer;
    case 'var(--color-surface-container-low)':
      return activeColors.surfaceContainerLow;
    case 'var(--color-surface-container-high)':
      return activeColors.surfaceContainerHigh;
    case 'var(--color-surface-container-lowest)':
      return activeColors.surfaceContainerLowest;
    case 'var(--color-on-surface)':
      return activeColors.onSurface;
    case 'var(--color-on-surface-variant)':
      return activeColors.onSurfaceVariant;
    case 'var(--color-on-surface-subtle)':
      return activeColors.onSurfaceSubtle;
    case 'var(--color-outline)':
      return activeColors.outline;
    case 'var(--color-outline-variant)':
      return activeColors.outlineVariant;
    case 'var(--color-appbar-bg)':
      return activeColors.appbarBg;
    case 'var(--color-bottombar-bg)':
      return activeColors.bottombarBg;
    case 'var(--color-error)':
      return activeColors.error;
    default:
      // If it still contains var(--...), extract or fallback
      if (trimmed.startsWith('var(')) {
        return fallback || activeColors.primary;
      }
      return trimmed;
  }
}

/**
 * Converts resolved colors into a dictionary for NativeWind's `vars()` runtime function.
 * This makes Tailwind utility classes (e.g., bg-background, text-primary, border-outline)
 * work natively on Android and iOS devices.
 */
export function getNativeWindVars(colors: ThemeColors): Record<string, string> {
  return {
    '--color-background': colors.background,
    '--color-surface': colors.surface,
    '--color-surface-container': colors.surfaceContainer,
    '--color-surface-container-low': colors.surfaceContainerLow,
    '--color-surface-container-high': colors.surfaceContainerHigh,
    '--color-surface-container-lowest': colors.surfaceContainerLowest,
    '--color-primary': colors.primary,
    '--color-on-primary': colors.onPrimary,
    '--color-primary-container': colors.primaryContainer,
    '--color-on-primary-container': colors.onPrimaryContainer,
    '--color-secondary-container': colors.secondaryContainer,
    '--color-on-surface': colors.onSurface,
    '--color-on-surface-variant': colors.onSurfaceVariant,
    '--color-on-surface-subtle': colors.onSurfaceSubtle,
    '--color-outline': colors.outline,
    '--color-outline-variant': colors.outlineVariant,
    '--color-surface-container-low-border': colors.surfaceContainerLowBorder,
    '--color-badge-container-bg': colors.badgeContainerBg,
    '--color-badge-border': colors.badgeBorder,
    '--color-button-border': colors.buttonBorder,
    '--color-appbar-bg': colors.appbarBg,
    '--color-appbar-border': colors.appbarBorder,
    '--color-bottombar-bg': colors.bottombarBg,
    '--color-bottombar-border': colors.bottombarBorder,
    '--color-error': colors.error,
  };
}
