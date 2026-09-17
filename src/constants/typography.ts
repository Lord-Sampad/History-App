/**
 * Named font-family style constants.
 * Use these instead of inline fontFamily strings to prevent typos and enable
 * easy global font changes.
 *
 * Usage:  style={typography.semiBold}
 */
export const typography = {
  regular:  { fontFamily: 'PlusJakartaSans_400Regular' },
  medium:   { fontFamily: 'PlusJakartaSans_500Medium' },
  semiBold: { fontFamily: 'PlusJakartaSans_600SemiBold' },
  serif:    { fontFamily: 'PlayfairDisplay_600SemiBold' },
  serifMed: { fontFamily: 'PlayfairDisplay_500Medium' },
} as const;
