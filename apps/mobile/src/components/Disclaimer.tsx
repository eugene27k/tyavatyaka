import { StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';

import { colors, typography } from '@/theme';

const DEFAULT_TEXT = 'Тяватяка не замінює лікаря або психотерапевта';

interface DisclaimerProps {
  /** Override the default medical disclaimer copy. */
  text?: string;
  style?: StyleProp<TextStyle>;
}

/**
 * Medical disclaimer (REG-17 / Apple Guideline 1.4.1). Reused across every
 * relevant screen; the E1-S14 placement audit verifies coverage. Muted caption
 * styling — present but not alarming.
 */
export function Disclaimer({ text = DEFAULT_TEXT, style }: DisclaimerProps): React.JSX.Element {
  return (
    <Text style={[styles.text, style]} accessibilityRole="text">
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: { ...typography.caption, color: colors.textMuted, textAlign: 'center' },
});
