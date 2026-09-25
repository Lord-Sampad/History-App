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
    surface: 'rgba(14, 14, 16, 0.82)',
    surfaceContainer: 'rgba(26, 26, 28, 0.76)',
    surfaceContainerLow: 'rgba(20, 20, 22, 0.78)',
    surfaceContainerHigh: 'rgba(42, 42, 46, 0.82)',
    surfaceContainerLowest: 'rgba(8, 8, 10, 0.88)',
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
    appbarBg: 'rgba(6, 6, 8, 0.94)',
    bottombarBg: 'rgba(6, 6, 8, 0.94)',
  },
  parchment: {
    background: '#fff9e9',
    surface: 'rgba(247, 243, 232, 0.86)',
    surfaceContainer: 'rgba(234, 227, 205, 0.80)',
    surfaceContainerLow: 'rgba(241, 235, 216, 0.84)',
    surfaceContainerHigh: 'rgba(228, 220, 195, 0.88)',
    surfaceContainerLowest: 'rgba(255, 255, 255, 0.92)',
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
    appbarBg: 'rgba(234, 227, 205, 0.95)',
    bottombarBg: 'rgba(234, 227, 205, 0.95)',
  },
  light: {
    background: '#fbf9f8',
    surface: 'rgba(250, 249, 246, 0.86)',
    surfaceContainer: 'rgba(237, 232, 223, 0.80)',
    surfaceContainerLow: 'rgba(245, 242, 235, 0.84)',
    surfaceContainerHigh: 'rgba(230, 224, 213, 0.88)',
    surfaceContainerLowest: 'rgba(255, 255, 255, 0.92)',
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
    appbarBg: 'rgba(245, 242, 235, 0.96)',
    bottombarBg: 'rgba(245, 242, 235, 0.96)',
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
  era?: EraPreference,
  backgroundFlag?: string
) {
  const colors = getActiveThemeColors(theme, empire, fontColorId);

  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    const hasFlag = !!backgroundFlag && backgroundFlag !== 'none';

    root.setAttribute('data-has-flag', hasFlag ? 'true' : 'false');
    root.setAttribute('data-theme', theme);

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

    if (document.body) {
      document.body.style.backgroundColor = colors.background;
      document.body.style.color = colors.onSurface;
    }
  }
}


