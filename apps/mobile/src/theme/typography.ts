/**
 * Type scale. 16px base / 24px line-height for body — readable for a sleep-
 * deprived parent (PRD E2-S1 a11y note). Uses system fonts (no custom font
 * loading in MVP).
 */
export const typography = {
  title: { fontSize: 28, lineHeight: 36, fontWeight: '700' as const },
  heading: { fontSize: 22, lineHeight: 30, fontWeight: '700' as const },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' as const },
  bodyStrong: { fontSize: 16, lineHeight: 24, fontWeight: '600' as const },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' as const },
  button: { fontSize: 16, lineHeight: 20, fontWeight: '600' as const },
} as const;

export type TypographyToken = keyof typeof typography;
