import { useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Button } from '@/components/Button';
import { Checkbox } from '@/components/Checkbox';
import { ScreenContainer } from '@/components/ScreenContainer';
import { deleteAccount, recordConsent } from '@/lib/authApi';
import { useAuthStore } from '@/stores/useAuthStore';
import { colors, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Consent'>;

const TERMS_URL = 'https://tyavatyaka.com/legal/terms';
const PRIVACY_URL = 'https://tyavatyaka.com/legal/privacy';

/**
 * Consent screen (E1-S4). Two required checkboxes (terms+privacy, medical
 * disclaimer) gate the primary CTA; one optional (marketing). On accept →
 * record consent → Main. «Не погоджуюсь» deletes the just-created account and
 * returns to Welcome (AC #5). UA-only hardcoded copy (DEC-PRD-019).
 */
export function ConsentScreen({ navigation }: Props): React.JSX.Element {
  const signOut = useAuthStore((s) => s.signOut);

  const [terms, setTerms] = useState(false);
  const [medical, setMedical] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canContinue = terms && medical;

  const onAccept = async (): Promise<void> => {
    if (!canContinue) return;
    setSubmitting(true);
    setError(null);
    try {
      await recordConsent({ terms, medicalDisclaimer: medical, marketingEmails: marketing });
      // Consent given → basic mother profile (E1-S5) before the app.
      navigation.reset({ index: 0, routes: [{ name: 'MotherProfile' }] });
    } catch {
      setError('Не вдалося зберегти згоду. Спробуй ще раз.');
    } finally {
      setSubmitting(false);
    }
  };

  const onDecline = async (): Promise<void> => {
    setSubmitting(true);
    setError(null);
    try {
      await deleteAccount();
    } catch {
      // Even if the delete call fails, sign the user out locally — they declined.
    } finally {
      await signOut();
      navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.body}>
        <Text style={styles.title} accessibilityRole="header">
          Перш ніж почати
        </Text>

        <Checkbox
          checked={terms}
          onToggle={() => setTerms((v) => !v)}
          label="Я погоджуюсь з Умовами користування та Політикою конфіденційності"
        />
        <Button
          label="Відкрити Умови та Політику"
          variant="link"
          onPress={() => {
            void Linking.openURL(TERMS_URL);
            void Linking.openURL(PRIVACY_URL);
          }}
          style={styles.linkBtn}
        />

        <Checkbox
          checked={medical}
          onToggle={() => setMedical((v) => !v)}
          label="Я розумію, що Тяватяка — не лікар і не психотерапевт, і не замінює професійну медичну допомогу"
        />
        <Checkbox
          checked={marketing}
          onToggle={() => setMarketing((v) => !v)}
          label="Я погоджуюсь отримувати email-повідомлення про продукт (можна вимкнути)"
        />

        {error ? (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        ) : null}
      </View>

      <View style={styles.footer}>
        <Button
          label="Прийняти і продовжити"
          onPress={() => void onAccept()}
          disabled={!canContinue}
          loading={submitting}
        />
        <Button
          label="Не погоджуюсь → Видалити акаунт"
          variant="link"
          onPress={() => void onDecline()}
          disabled={submitting}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, justifyContent: 'center', gap: spacing.sm },
  title: { ...typography.title, color: colors.textPrimary, marginBottom: spacing.md },
  linkBtn: { alignSelf: 'flex-start', minHeight: 36 },
  error: { ...typography.caption, color: colors.sos, marginTop: spacing.sm },
  footer: { gap: spacing.sm },
});
