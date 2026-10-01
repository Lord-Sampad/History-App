import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { View, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationBar } from 'expo-navigation-bar';
import { vars } from 'nativewind';
import { useAuthStore, EraPreference } from '../store/useAuthStore';
import { EmpireTheme } from '../constants/empires';
import { AppTheme, ThemeColors, applyTheme, getActiveThemeColors } from '../services/themeEngine';
import { getNativeWindVars } from '../constants/themeColors';

export interface ThemeContextValue {
  theme: AppTheme;
  empire: EmpireTheme;
  colors: ThemeColors;
  isDark: boolean;
  era: EraPreference;
  fontColor: string;
  backgroundFlag: string;
  setTheme: (theme: AppTheme) => Promise<void> | void;
  setEmpire: (empireId: string) => Promise<void> | void;
  setEra: (era: EraPreference) => Promise<void> | void;
  setFontColor: (colorId: string) => Promise<void> | void;
  setBackgroundFlag: (flagId: string) => Promise<void> | void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

interface ThemeProviderProps {
  children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const themePreference = useAuthStore((s) => s.themePreference);
  const favoriteEmpire = useAuthStore((s) => s.favoriteEmpire);
  const eraPreference = useAuthStore((s) => s.eraPreference);
  const fontColorPreference = useAuthStore((s) => s.fontColorPreference);
  const backgroundFlag = useAuthStore((s) => s.backgroundFlag);

  const setThemePreference = useAuthStore((s) => s.setThemePreference);
  const setEmpireStore = useAuthStore((s) => s.setEmpire);
  const setEraStore = useAuthStore((s) => s.setEraPreference);
  const setFontColorStore = useAuthStore((s) => s.setFontColorPreference);
  const setBackgroundFlagStore = useAuthStore((s) => s.setBackgroundFlag);

  const colors = useMemo(
    () => getActiveThemeColors(themePreference, favoriteEmpire, fontColorPreference),
    [themePreference, favoriteEmpire, fontColorPreference]
  );

  const isDark = themePreference === 'dark';

  // Apply CSS variables to NativeWind runtime via vars() so Tailwind classes function on Native Android/iOS
  const nativeWindVariables = useMemo(() => vars(getNativeWindVars(colors)), [colors]);

  // Synchronize CSS variables, fonts, and root dataset whenever theme, empire, font color, era, or background flag changes
  useEffect(() => {
    applyTheme(themePreference, favoriteEmpire, fontColorPreference, eraPreference, backgroundFlag);
  }, [themePreference, favoriteEmpire, fontColorPreference, eraPreference, backgroundFlag]);

  // Synchronize Android system navigation bar buttons with the current theme
  useEffect(() => {
    if (Platform.OS === 'android') {
      try {
        NavigationBar.setStyle(isDark ? 'dark' : 'light');
      } catch (err) {
        console.warn('[ThemeContext] NavigationBar setStyle error:', err);
      }
    }
  }, [isDark]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: themePreference,
      empire: favoriteEmpire,
      colors,
      isDark,
      era: eraPreference,
      fontColor: fontColorPreference,
      backgroundFlag,
      setTheme: setThemePreference,
      setEmpire: setEmpireStore,
      setEra: setEraStore,
      setFontColor: setFontColorStore,
      setBackgroundFlag: setBackgroundFlagStore,
    }),
    [
      themePreference,
      favoriteEmpire,
      colors,
      isDark,
      eraPreference,
      fontColorPreference,
      backgroundFlag,
      setThemePreference,
      setEmpireStore,
      setEraStore,
      setFontColorStore,
      setBackgroundFlagStore,
    ]
  );

  return (
    <ThemeContext.Provider value={value}>
      <View style={[{ flex: 1, backgroundColor: colors.background }, nativeWindVariables]}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        {Platform.OS === 'android' && (
          <NavigationBar style={isDark ? 'dark' : 'light'} />
        )}
        {children}
      </View>
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
