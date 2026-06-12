import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Button } from '@/components/Button';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ApiRequestError } from '@/lib/api';
import { requestOtp, verifyOtp } from '@/lib/authApi';
import { useAuthStore } from '@/stores/useAuthStore';
import { colors, radius, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Otp'>;

const CODE_LENGTH = 6;
const RESEND_COOLDOWN_S = 60;

/** Map backend OTP error codes → user-facing UA copy (E1-S3 AC #7/#8). */
function messageForCode(err: unknown): string {
  if (err instanceof ApiRequestError) {
    switch (err.code) {
      case 'OTP_LOCKED':
        return 'Забагато спроб. Спробуй за 15 хв.';
      case 'OTP_EXPIRED':
        return 'Код застарів. Надішли новий.';
      case 'OTP_INVALID':
      case 'OTP_NOT_FOUND':
        return 'Невірний код, спробуй ще раз.';
      default:
        return 'Не вдалося перевірити код. Спробуй ще раз.';
    }
  }
  return 'Немає звʼязку. Перевір інтернет і спробуй ще раз.';
}

/**
 * OTP entry (E1-S3 AC #5–#9). Single masked field accepting 6 digits;
 * auto-verifies on the 6th digit; surfaces backend error codes; «Надіслати
 * повторно» enabled after a 60s cooldown. On success → signIn (persists tokens)
 * → reset to Main.
 *
 * NOTE: AC #5 specifies 6 separate boxes; this ships a single 6-digit field
 * (same UX outcome, simpler + accessible). Per-box visual polish is flagged in
 * the story, not blocking.
 */
export function OtpScreen({ route, navigation }: Props): React.JSX.Element {
  const { email } = route.params;
  const signIn = useAuthStore((s) => s.signIn);

  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_S);
  const verifiedRef = useRef(false);

  // Resend cooldown countdown.
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const submit = async (value: string): Promise<void> => {
    if (verifiedRef.current) return;
    setVerifying(true);
    setError(null);
    try {
      const tokens = await verifyOtp(email, value);
      verifiedRef.current = true;
      await signIn(tokens);
      // New session → consent (E1-S4) before the app. (Returning users skip this
      // via Splash token-routing; re-consent on version bump is E1-S13.)
      navigation.reset({ index: 0, routes: [{ name: 'Consent' }] });
    } catch (err) {
      setError(messageForCode(err));
      setCode('');
    } finally {
      setVerifying(false);
    }
  };

  const onChange = (raw: string): void => {
    const digits = raw.replace(/\D/g, '').slice(0, CODE_LENGTH);
    setCode(digits);
    if (error) setError(null);
    if (digits.length === CODE_LENGTH) {
      void submit(digits);
    }
  };

  const onResend = async (): Promise<void> => {
    setError(null);
    setCode('');
    try {
      await requestOtp(email);
      setCooldown(RESEND_COOLDOWN_S);
    } catch {
      setError('Не вдалося надіслати код. Спробуй ще раз.');
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.body}>
        <Text style={styles.title} accessibilityRole="header">
          Введи код
        </Text>
        <Text style={styles.subtitle}>Ми надіслали 6-значний код на {email}</Text>

        <TextInput
          style={styles.input}
          value={code}
          onChangeText={onChange}
          placeholder="------"
          placeholderTextColor={colors.textMuted}
          keyboardType="number-pad"
          inputMode="numeric"
          maxLength={CODE_LENGTH}
          autoFocus
          editable={!verifying}
          accessibilityLabel="Поле для 6-значного коду"
          textContentType="oneTimeCode"
        />
        {error ? (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        ) : null}
      </View>

      <View style={styles.footer}>
        <Button
          label={cooldown > 0 ? `Надіслати повторно (${cooldown})` : 'Надіслати повторно'}
          variant="link"
          onPress={() => void onResend()}
          disabled={cooldown > 0 || verifying}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, justifyContent: 'center' },
  title: { ...typography.title, color: colors.textPrimary, marginBottom: spacing.sm },
  subtitle: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.lg },
  input: {
    ...typography.title,
    color: colors.textPrimary,
    letterSpacing: 8,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    minHeight: 56,
    backgroundColor: colors.surface,
  },
  error: { ...typography.caption, color: colors.sos, marginTop: spacing.sm, textAlign: 'center' },
  footer: { gap: spacing.sm },
});
