import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme';

interface ScreenContainerProps {
  children: React.ReactNode;
  /** Center children vertically + horizontally (welcome/splash style screens). */
  centered?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Standard screen wrapper: safe-area aware, brand background, consistent
 * horizontal padding. Use for every onboarding screen so insets + padding stay
 * uniform.
 */
export function ScreenContainer({
  children,
  centered = false,
  style,
}: ScreenContainerProps): React.JSX.Element {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={[styles.content, centered && styles.centered, style]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, paddingHorizontal: spacing.lg, paddingVertical: spacing.lg },
  centered: { alignItems: 'center', justifyContent: 'center' },
});
