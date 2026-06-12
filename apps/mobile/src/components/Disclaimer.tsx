import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

/**
 * Medical disclaimer (REG-17 / Apple Guideline 1.4.1). One component, three
 * variants (E1-S14 AC #4) so every relevant screen renders consistent copy that
 * the placement audit can verify:
 *
 * - `compact`  one-liner for unobtrusive spots (welcome footer, chat footer).
 * - `full`     complete copy incl. the crisis line — for EPDS / paywall / about.
 * - `warning`  prominent, bordered — for red-flag / crisis escalation (the SOS
 *              action itself is added by the escalation screen, E4).
 */
export type DisclaimerVariant = 'compact' | 'full' | 'warning';

export const DISCLAIMER_COMPACT = 'Тяватяка не замінює лікаря або психотерапевта';
export const DISCLAIMER_FULL =
  'Тяватяка — інформаційний сервіс. Вона не замінює лікаря або психотерапевта. У надзвичайній ситуації телефонуй 116-123.';

interface DisclaimerProps {
  variant?: DisclaimerVariant;
  /** Override the copy for this variant (rarely needed). */
  text?: string;
  style?: StyleProp<ViewStyle>;
}

function copyFor(variant: DisclaimerVariant): string {
  return variant === 'compact' ? DISCLAIMER_COMPACT : DISCLAIMER_FULL;
}

export function Disclaimer({
  variant = 'compact',
  text,
  style,
}: DisclaimerProps): React.JSX.Element {
  const body = text ?? copyFor(variant);

  if (variant === 'compact') {
    return (
      <Text style={[styles.compact, style as StyleProp<TextStyle>]} accessibilityRole="text">
        {body}
      </Text>
    );
  }

  // full + warning render in a bordered block so they read as a deliberate notice.
  return (
    <View
      style={[styles.block, variant === 'warning' ? styles.warningBlock : styles.fullBlock, style]}
      accessibilityRole={variant === 'warning' ? 'alert' : 'text'}
    >
      <Text style={variant === 'warning' ? styles.warningText : styles.fullText}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  compact: { ...typography.caption, color: colors.textMuted, textAlign: 'center' },
  block: { borderRadius: radius.md, padding: spacing.md, borderWidth: 1 },
  fullBlock: { backgroundColor: colors.surface, borderColor: colors.border },
  fullText: { ...typography.caption, color: colors.textSecondary },
  warningBlock: { backgroundColor: colors.surface, borderColor: colors.sos },
  warningText: { ...typography.body, color: colors.sos },
});
