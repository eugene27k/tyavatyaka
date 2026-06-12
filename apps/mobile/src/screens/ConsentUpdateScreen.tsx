import { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Button } from '@/components/Button';
import { ScreenContainer } from '@/components/ScreenContainer';
import { deleteAccount, recordConsent } from '@/lib/authApi';
import { useAuthStore } from '@/stores/useAuthStore';
import { colors, radius, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'ConsentUpdate'>;

/** Split a change summary into bullet lines (markdown «- »/«• » or newlines). */
function toBullets(summary: string | null): string[] {
  if (!summary) return [];
  return summary
    .split('\n')
    .map((l) => l.replace(/^[-•*]\s*/, '').trim())
    .filter((l) => l.length > 0);
}

/**
 * Consent re-acceptance (E1-S13). Blocking screen shown on launch when the legal
 * docs changed (major bump) since the user's last acceptance. «Прийняти» records
 * consent at the current version → app; «Не приймаю» confirms, then deletes the
 * account (GDPR Art. 17). UA-only copy.
 */
export function ConsentUpdateScreen({ route, navigation }: Props): React.JSX.Element {
  const { changeSummaryUk } = route.params;
  const signOut = useAuthStore((s) => s.signOut);
  const setAuthenticated = useAuthStore((s) => s.setAuthenticated);

  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bullets = toBullets(changeSummaryUk);

  const onAccept = async (): Promise<void> => {
    setSubmitting(true);
    setError(null);
    try {
      // Omit marketing → the backend keeps the user's existing preference rather
      // than revoking it (re-acceptance is about the required terms only).
      await recordConsent({ terms: true, medicalDisclaimer: true });
      // Only now is the session fully usable (re-acceptance passed).
      setAuthenticated(true);
      navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
    } catch {
      setError('Не вдалося зберегти. Перевір інтернет і спробуй ще раз.');
    } finally {
      setSubmitting(false);
    }
  };

  const onConfirmDelete = async (): Promise<void> => {
    setConfirmOpen(false);
    setSubmitting(true);
    try {
      await deleteAccount();
    } catch {
      // Even if delete fails, sign out locally — they declined the new terms.
    } finally {
      await signOut();
      navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
    }
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={styles.title} accessibilityRole="header">
          Ми оновили правила
        </Text>
        <Text style={styles.intro}>
          Ми оновили Умови користування та Політику конфіденційності. Будь ласка, ознайомся і
          підтверди згоду, щоб продовжити.
        </Text>

        {bullets.length > 0 ? (
          <View style={styles.bullets}>
            {bullets.map((line, i) => (
              <View key={i} style={styles.bulletRow}>
                <Text style={styles.bulletDot}>•</Text>
                <Text style={styles.bulletText}>{line}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {error ? (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label="Прийняти і продовжити"
          onPress={() => void onAccept()}
          loading={submitting}
        />
        <Button
          label="Не приймаю → Видалити акаунт"
          variant="link"
          onPress={() => setConfirmOpen(true)}
          disabled={submitting}
        />
      </View>

      <Modal
        visible={confirmOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmOpen(false)}
      >
        <View style={styles.backdrop}>
          <View style={styles.dialog} accessibilityViewIsModal accessibilityRole="alert">
            <Text style={styles.dialogText}>Це видалить твій акаунт назавжди. Продовжити?</Text>
            <Button
              label="Так, видалити"
              variant="secondary"
              onPress={() => void onConfirmDelete()}
              loading={submitting}
            />
            <Button label="Скасувати" variant="link" onPress={() => setConfirmOpen(false)} />
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  body: { paddingVertical: spacing.lg, gap: spacing.md },
  title: { ...typography.title, color: colors.textPrimary },
  intro: { ...typography.body, color: colors.textSecondary },
  bullets: { gap: spacing.sm, marginTop: spacing.xs },
  bulletRow: { flexDirection: 'row', gap: spacing.sm },
  bulletDot: { ...typography.body, color: colors.primary },
  bulletText: { ...typography.body, color: colors.textPrimary, flex: 1 },
  error: { ...typography.caption, color: colors.sos },
  footer: { gap: spacing.sm, paddingTop: spacing.sm },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  dialog: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  dialogText: { ...typography.body, color: colors.textPrimary, marginBottom: spacing.sm },
});
