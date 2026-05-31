import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * E0-S1 hello-world placeholder. UA-only hardcoded strings — no `t()` indirection
 * per DEC-PRD-019 (architecture §6.7).
 *
 * Real welcome flow lands in E1-S1 (splash + first launch) and E1-S10 (aha welcome).
 */
export function WelcomeScreen(): React.JSX.Element {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title} accessibilityRole="header" accessibilityLabel="Тяватяка">
          Тяватяка
        </Text>
        <Text style={styles.subtitle} accessibilityLabel="Foundation у роботі">
          Foundation у роботі — інші story додадуть UI
        </Text>
        <Text style={styles.disclaimer}>Тяватяка не замінює лікаря або психотерапевта</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: '#334155',
    textAlign: 'center',
    marginBottom: 24,
  },
  disclaimer: {
    fontSize: 13,
    lineHeight: 18,
    color: '#64748B',
    textAlign: 'center',
  },
});
