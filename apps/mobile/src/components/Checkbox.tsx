import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

interface CheckboxProps {
  checked: boolean;
  onToggle: () => void;
  label: string;
  accessibilityLabel?: string;
}

/**
 * Accessible checkbox with a tappable label (E1-S4 consent). Min 44dp row,
 * `accessibilityRole="checkbox"` + checked state for screen readers.
 */
export function Checkbox({
  checked,
  onToggle,
  label,
  accessibilityLabel,
}: CheckboxProps): React.JSX.Element {
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={accessibilityLabel ?? label}
      style={styles.row}
    >
      <View style={[styles.box, checked && styles.boxChecked]}>
        {checked ? <Text style={styles.tick}>✓</Text> : null}
      </View>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    minHeight: 44,
    paddingVertical: spacing.xs,
  },
  box: {
    width: 24,
    height: 24,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
    marginTop: 2,
  },
  boxChecked: { backgroundColor: colors.primary },
  tick: { color: colors.primaryContrast, fontSize: 16, fontWeight: '700', lineHeight: 18 },
  label: { ...typography.body, color: colors.textPrimary, flex: 1 },
});
