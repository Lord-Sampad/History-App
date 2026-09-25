import { useMemo } from 'react';
import { useAuthStore, EraPreference } from '../store/useAuthStore';

export interface EraFontConfig {
  id: EraPreference;
  eraName: string;
  fontName: string;
  serif: string;
  serifMed: string;
  regular: string;
  medium: string;
  semiBold: string;
  sampleText: string;
}

export const ERA_FONTS: Record<EraPreference, EraFontConfig> = {
  antiquity: {
    id: 'antiquity',
    eraName: 'Classical Antiquity',
    fontName: 'Cinzel Monumental',
    serif: 'Cinzel_600SemiBold',
    serifMed: 'Cinzel_400Regular',
    regular: 'PlusJakartaSans_400Regular',
    medium: 'PlusJakartaSans_500Medium',
    semiBold: 'Cinzel_600SemiBold',
    sampleText: 'SENATVS POPVLVSQVE ROMANVS',
  },
  medieval: {
    id: 'medieval',
    eraName: 'Medieval & Crusades',
    fontName: 'MedievalSharp Gothic',
    serif: 'MedievalSharp_400Regular',
    serifMed: 'MedievalSharp_400Regular',
    regular: 'PlusJakartaSans_400Regular',
    medium: 'PlusJakartaSans_500Medium',
    semiBold: 'MedievalSharp_400Regular',
    sampleText: 'Anno Domini • Chronicles of the Realm',
  },
  early_modern: {
    id: 'early_modern',
    eraName: 'Renaissance & Sail',
    fontName: 'EB Garamond Humanist',
    serif: 'EBGaramond_600SemiBold',
    serifMed: 'EBGaramond_500Medium',
    regular: 'EBGaramond_400Regular',
    medium: 'EBGaramond_500Medium',
    semiBold: 'EBGaramond_600SemiBold',
    sampleText: 'De Humani Corporis Fabrica',
  },
  contemporary: {
    id: 'contemporary',
    eraName: 'Industrial & Global',
    fontName: 'Playfair & Modern Sans',
    serif: 'PlayfairDisplay_600SemiBold',
    serifMed: 'PlayfairDisplay_500Medium',
    regular: 'PlusJakartaSans_400Regular',
    medium: 'PlusJakartaSans_500Medium',
    semiBold: 'PlusJakartaSans_600SemiBold',
    sampleText: 'The Age of Discovery & Global Innovation',
  },
};

/**
 * Named font-family style constants with dynamic getters that track the selected historical era.
 *
 * Usage:  style={typography.serif}
 */
export const typography = {
  get regular() {
    const era = useAuthStore.getState()?.eraPreference || 'antiquity';
    return { fontFamily: ERA_FONTS[era]?.regular || 'PlusJakartaSans_400Regular' };
  },
  get medium() {
    const era = useAuthStore.getState()?.eraPreference || 'antiquity';
    return { fontFamily: ERA_FONTS[era]?.medium || 'PlusJakartaSans_500Medium' };
  },
  get semiBold() {
    const era = useAuthStore.getState()?.eraPreference || 'antiquity';
    return { fontFamily: ERA_FONTS[era]?.semiBold || 'PlusJakartaSans_600SemiBold' };
  },
  get serif() {
    const era = useAuthStore.getState()?.eraPreference || 'antiquity';
    return { fontFamily: ERA_FONTS[era]?.serif || 'Cinzel_600SemiBold' };
  },
  get serifMed() {
    const era = useAuthStore.getState()?.eraPreference || 'antiquity';
    return { fontFamily: ERA_FONTS[era]?.serifMed || 'Cinzel_400Regular' };
  },
};

/**
 * React hook to reactively subscribe to the active era typography in components.
 */
export function useTypography() {
  const eraPreference = useAuthStore((s) => s.eraPreference);
  const activeConfig = ERA_FONTS[eraPreference] || ERA_FONTS.antiquity;

  return useMemo(
    () => ({
      config: activeConfig,
      regular: { fontFamily: activeConfig.regular },
      medium: { fontFamily: activeConfig.medium },
      semiBold: { fontFamily: activeConfig.semiBold },
      serif: { fontFamily: activeConfig.serif },
      serifMed: { fontFamily: activeConfig.serifMed },
    }),
    [activeConfig]
  );
}
