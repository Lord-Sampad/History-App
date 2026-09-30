import { EmpireTheme } from '../constants/empires';
import { EraPreference } from '../store/useAuthStore';
import { ERA_FONTS } from '../constants/typography';
import {
  AppTheme,
  ThemeColors,
  THEME_PALETTES,
  getThemeColors,
  resolveThemeColor,
  getNativeWindVars,
} from '../constants/themeColors';

export type { AppTheme, ThemeColors };
export { THEME_PALETTES, resolveThemeColor, getNativeWindVars };

export function getActiveThemeColors(
  theme: AppTheme,
  empire?: EmpireTheme | null,
  fontColorId?: string
): ThemeColors {
  return getThemeColors(theme, empire, fontColorId);
}

/**
 * Dynamically applies CSS variables to document.documentElement on Web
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
