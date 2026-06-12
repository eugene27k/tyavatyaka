import { useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Button } from '@/components/Button';
import { ScreenContainer } from '@/components/ScreenContainer';
import { registerDevice } from '@/lib/devicesApi';
import { requestPushPermissionAndToken } from '@/lib/push';
import { colors, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'PushPermission'>;

/**
 * Push-permission pre-prompt (E1-S8). Explains the value before the OS dialog,
 * then «Дозволити нагадування» triggers the native request + registers the token;
 * «Поки що ні» skips. Either path continues to the app — push is optional (AC #4).
 * If iOS has permanently denied, we point the user to Settings. UA-only copy.
 */
export function PushPermissionScreen({ route, navigation }: Props): React.JSX.Element {
  const { childId } = route.params;
  const [loading, setLoading] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  const goNext = (): void => {
    // → temperament quiz (E1-S9), scoped to the just-created child.
    navigation.navigate('TemperamentQuiz', { childId });
  };

  const onAllow = async (): Promise<void> => {
    setLoading(true);
    setHint(null);
    try {
      const result = await requestPushPermissionAndToken();
      if (result.granted && result.token) {
        try {
          await registerDevice(result.token, result.platform);
        } catch {
          // Token save failed — proceed anyway; a later login refreshes it.
        }
        goNext();
        return;
      }
      // Denied. iOS permanent denial → nudge to Settings; otherwise just continue.
      if (!result.canAskAgain) {
        setHint('Увімкнути нагадування можна у Налаштуваннях.');
        return;
      }
      goNext();
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.body}>
        <Text style={styles.title} accessibilityRole="header">
          Нагадування
        </Text>
        <Text style={styles.text}>
          Я можу нагадати тобі про щоденну паузу для себе (1 раз на день) і про щось важливе. Більше
          — не буду.
        </Text>
        {hint ? (
          <Text style={styles.hint} accessibilityRole="alert">
            {hint}
          </Text>
        ) : null}
      </View>

      <View style={styles.footer}>
        <Button label="Дозволити нагадування" onPress={() => void onAllow()} loading={loading} />
        {hint ? (
          <Button
            label="Відкрити Налаштування"
            variant="secondary"
            onPress={() => void Linking.openSettings()}
          />
        ) : null}
        <Button label="Поки що ні" variant="link" onPress={goNext} disabled={loading} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, justifyContent: 'center' },
  title: { ...typography.title, color: colors.textPrimary, marginBottom: spacing.md },
  text: { ...typography.body, color: colors.textSecondary },
  hint: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.md },
  footer: { gap: spacing.sm },
});
