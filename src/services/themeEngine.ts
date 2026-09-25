import { EmpireTheme } from '../constants/empires';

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
  appbarBg: string;
  bottombarBg: string;
}

export const THEME_PALETTES: Record<AppTheme, ThemeColors> = {
  dark: {
    background: '#080808',
    surface: '#0a0a0a',
    surfaceContainer: '#1c1c1c',
    surfaceContainerLow: '#151515',
    surfaceContainerHigh: '#2a2a2a',
    surfaceContainerLowest: '#050505',
    primary: '#fccf7c',
    onPrimary: '#1A150B',
    primaryContainer: '#332B1A',
    onPrimaryContainer: '#F2D89C',
    secondaryContainer: '#2a2416',
    onSurface: '#EEEEEE',
    onSurfaceVariant: '#A3A3A3',
    onSurfaceSubtle: '#737373',
    outline: '#222222',
    outlineVariant: '#1a1a1a',
    appbarBg: '#0a0a0a',
    bottombarBg: '#151515',
  },
  parchment: {
    background: '#f4ede0',
    surface: '#ebe2d0',
    surfaceContainer: '#e2d7c1',
    surfaceContainerLow: '#eedec7',
    surfaceContainerHigh: '#d8cbb2',
    surfaceContainerLowest: '#fcf9f2',
    primary: '#94681c',
    onPrimary: '#ffffff',
    primaryContainer: '#ecd8aa',
    onPrimaryContainer: '#3b2803',
    secondaryContainer: '#dfcb9f',
    onSurface: '#2b2317',
    onSurfaceVariant: '#5c4e3b',
    onSurfaceSubtle: '#82725d',
    outline: '#c7b9a1',
    outlineVariant: '#dcd0bc',
    appbarBg: '#ebe2d0',
    bottombarBg: '#eedec7',
  },
  light: {
    background: '#f8f9fa',
    surface: '#ffffff',
    surfaceContainer: '#f1f3f5',
    surfaceContainerLow: '#f8f9fa',
    surfaceContainerHigh: '#e9ecef',
    surfaceContainerLowest: '#ffffff',
    primary: '#b8860b',
    onPrimary: '#ffffff',
    primaryContainer: '#fff3cd',
    onPrimaryContainer: '#533f03',
    secondaryContainer: '#fae8b4',
    onSurface: '#1a1a1a',
    onSurfaceVariant: '#495057',
    onSurfaceSubtle: '#6c757d',
    outline: '#ced4da',
    outlineVariant: '#dee2e6',
    appbarBg: '#ffffff',
    bottombarBg: '#f8f9fa',
  },
};

import { FONT_COLOR_OPTIONS } from '../constants/fontColors';
import { ERA_FONTS } from '../constants/typography';
import { EraPreference } from '../store/useAuthStore';

export function getActiveThemeColors(
  theme: AppTheme,
  empire?: EmpireTheme | null,
  fontColorId?: string
): ThemeColors {
  const basePalette = THEME_PALETTES[theme] || THEME_PALETTES.dark;
  const colors: ThemeColors = {
    ...basePalette,
    primary: empire?.primaryColor || basePalette.primary,
    secondaryContainer: empire?.secondaryColor || basePalette.secondaryContainer,
  };

  if (fontColorId && fontColorId !== 'default') {
    const customFont = FONT_COLOR_OPTIONS.find((f) => f.id === fontColorId);
    if (customFont) {
      colors.onSurface = customFont.color;
      colors.onSurfaceVariant = customFont.variantColor;
    }
  }

  return colors;
}

/**
 * Dynamically applies the CSS variables to document.documentElement on Web
 * and updates root theme attributes for instant application-wide re-theming.
 */
export function applyTheme(
  theme: AppTheme,
  empire?: EmpireTheme | null,
  fontColorId?: string,
  era?: EraPreference
) {
  const colors = getActiveThemeColors(theme, empire, fontColorId);

  if (typeof document !== 'undefined') {
    const root = document.documentElement;

    root.style.setProperty('--color-background', colors.background);
    root.style.setProperty('--color-surface', colors.surface);
    root.style.setProperty('--color-surface-container', colors.surfaceContainer);
    root.style.setProperty('--color-surface-container-low', colors.surfaceContainerLow);
    root.style.setProperty('--color-surface-container-high', colors.surfaceContainerHigh);
    root.style.setProperty('--color-surface-container-lowest', colors.surfaceContainerLowest);
    
    root.style.setProperty('--color-primary', colors.primary);
    root.style.setProperty('--color-on-primary', colors.onPrimary);
    root.style.setProperty('--color-primary-container', colors.primaryContainer);
    root.style.setProperty('--color-on-primary-container', colors.onPrimaryContainer);
    root.style.setProperty('--color-secondary-container', colors.secondaryContainer);

    root.style.setProperty('--color-on-surface', colors.onSurface);
    root.style.setProperty('--color-on-surface-variant', colors.onSurfaceVariant);
    root.style.setProperty('--color-on-surface-subtle', colors.onSurfaceSubtle);

    root.style.setProperty('--color-outline', colors.outline);
    root.style.setProperty('--color-outline-variant', colors.outlineVariant);

    root.style.setProperty('--color-appbar-bg', colors.appbarBg);
    root.style.setProperty('--color-bottombar-bg', colors.bottombarBg);

    if (era && ERA_FONTS[era]) {
      const eraFont = ERA_FONTS[era];
      root.style.setProperty('--font-serif', `'${eraFont.serif}', serif`);
      root.style.setProperty('--font-sans', `'${eraFont.regular}', sans-serif`);
    }

    root.setAttribute('data-theme', theme);

    if (document.body) {
      document.body.style.backgroundColor = colors.background;
      document.body.style.color = colors.onSurface;
    }
  }
}


