import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Button } from '@/components/Button';
import { Disclaimer } from '@/components/Disclaimer';
import { ScreenContainer } from '@/components/ScreenContainer';
import { isValidEmail, requestOtp } from '@/lib/authApi';
import { colors, radius, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Email'>;

/**
 * Email entry (E1-S3 AC #1/#2/#3). Validates the email client-side, requests an
 * OTP, then navigates to the code screen. UA-only hardcoded copy (DEC-PRD-019).
 */
export function EmailScreen({ navigation }: Props): React.JSX.Element {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const valid = isValidEmail(email);

  const onSubmit = async (): Promise<void> => {
    if (!valid) {
      setError('Перевір, будь ласка, адресу електронної пошти');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await requestOtp(email);
      navigation.navigate('Otp', { email: email.trim() });
    } catch {
      setError('Не вдалося надіслати код. Перевір інтернет і спробуй ще раз.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.body}>
        <Text style={styles.title} accessibilityRole="header">
          Введи свій email
        </Text>
        <Text style={styles.subtitle}>Надішлемо 6-значний код для входу — без пароля.</Text>

        <TextInput
          style={styles.input}
          value={email}
          onChangeText={(t) => {
            setEmail(t);
            if (error) setError(null);
          }}
          placeholder="email@приклад.com"
          placeholderTextColor={colors.textMuted}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          inputMode="email"
          accessibilityLabel="Поле для email"
          onSubmitEditing={() => void onSubmit()}
          returnKeyType="send"
        />
        {error ? (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        ) : null}
      </View>

      <View style={styles.footer}>
        <Button
          label="Надіслати код"
          onPress={() => void onSubmit()}
          loading={loading}
          disabled={!valid}
        />
        <Disclaimer style={styles.disclaimer} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, justifyContent: 'center' },
  title: { ...typography.title, color: colors.textPrimary, marginBottom: spacing.sm },
  subtitle: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.lg },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    minHeight: 48,
    backgroundColor: colors.surface,
  },
  error: { ...typography.caption, color: colors.sos, marginTop: spacing.sm },
  footer: { gap: spacing.sm },
  disclaimer: { marginTop: spacing.sm },
});
