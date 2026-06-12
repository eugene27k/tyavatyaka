/**
 * Тяватяка color palette. Warm, calm, trustworthy — the brand is gentle support
 * for anxious moms (PRD §12 tone). Body-on-background contrast ≥ 4.5:1 (WCAG AA,
 * architecture §6.6). `sos` is the always-visible crisis-button red (E4).
 */
export const colors = {
  // Brand
  primary: '#7C6BAF', // calm lavender-violet
  primaryDark: '#5E4F8A',
  primaryContrast: '#FFFFFF',

  // Surfaces
  background: '#FFFFFF',
  surface: '#F6F4FB',
  border: '#E5E1F0',

  // Text (all ≥4.5:1 on background)
  textPrimary: '#1F2430', // ~13:1
  textSecondary: '#4A5160', // ~7:1
  textMuted: '#6B7280', // ~4.7:1

  // Semantic
  sos: '#D7263D', // crisis red (E4 SOS button)
  success: '#2E7D5B',
  warning: '#B26A00',
} as const;

export type ColorToken = keyof typeof colors;
