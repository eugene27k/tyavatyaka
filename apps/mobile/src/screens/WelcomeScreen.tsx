import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Button } from '@/components/Button';
import { Disclaimer } from '@/components/Disclaimer';
import { ScreenContainer } from '@/components/ScreenContainer';
import { colors, radius, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

/**
 * Welcome screen (AC #2/#3). Value proposition + CTA before any data is asked.
 * UA-only hardcoded copy (DEC-PRD-019). «Почати» → signup (E1-S3; OTP route for
 * now); «Увійти» → login (same OTP route until E1-S3 splits the flows).
 *
 * Illustration is a styled placeholder — a real SVG (mom + child) is a design
 * task (DESIGN TODO); not blocking.
 */
export function WelcomeScreen({ route, navigation }: Props): React.JSX.Element {
  const revoked = route.params?.notice === 'revoked';
  return (
    <ScreenContainer>
      {revoked ? (
        <View style={styles.notice} accessibilityRole="alert">
          <Text style={styles.noticeText}>
            Сесію завершено з міркувань безпеки. Увійди знову, будь ласка.
          </Text>
        </View>
      ) : null}
      <View style={styles.body}>
        <View
          style={styles.illustration}
          accessibilityRole="image"
          accessibilityLabel="Ілюстрація: мама з дитиною на руках"
        >
          <Text style={styles.illustrationEmoji}>🤱</Text>
        </View>

        <Text style={styles.title} accessibilityRole="header">
          Тяватяка — твоя 24/7 підтримка у материнстві
        </Text>
        <Text style={styles.subtitle}>
          AI-помічниця для мам із дитиною 6–24 місяців. Українською. Конфіденційно.
        </Text>
      </View>

      <View style={styles.footer}>
        <Button label="Почати" onPress={() => navigation.navigate('Email')} />
        <Button
          label="Вже маю акаунт → Увійти"
          variant="link"
          onPress={() => navigation.navigate('Email')}
        />
        {/* Full disclaimer here is the single notice that covers the whole onboarding
            funnel (E1-S14 audit) — incl. the crisis line. */}
        <Disclaimer variant="full" style={styles.disclaimer} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  notice: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primary,
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  noticeText: { ...typography.caption, color: colors.textPrimary },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  illustration: {
    width: 160,
    height: 160,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  illustrationEmoji: { fontSize: 72 },
  title: {
    ...typography.title,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: spacing.sm,
  },
  footer: { gap: spacing.sm },
  disclaimer: { marginTop: spacing.sm },
});
