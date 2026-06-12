import { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { ScreenContainer } from '@/components/ScreenContainer';
import { getToken } from '@/lib/secureStorage';
import { useAuthStore } from '@/stores/useAuthStore';
import { colors, typography } from '@/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const SPLASH_MS = 1500;

/**
 * Splash (AC #1): shows the wordmark ~1.5s, then routes by token presence
 * (AC #4) — Main if a token exists, else Welcome. Presence-only for now; real
 * JWT/session validation lands with E1-S3/E1-S12 (needs the backend).
 */
export function SplashScreen({ navigation }: Props): React.JSX.Element {
  const setAuthenticated = useAuthStore((s) => s.setAuthenticated);

  useEffect(() => {
    let cancelled = false;
    const started = Date.now();

    const decide = async (): Promise<void> => {
      const token = await getToken();
      const elapsed = Date.now() - started;
      const wait = Math.max(0, SPLASH_MS - elapsed);
      setTimeout(() => {
        if (cancelled) return;
        if (token) {
          setAuthenticated(true);
          navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
        } else {
          navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
        }
      }, wait);
    };

    void decide();
    return () => {
      cancelled = true;
    };
  }, [navigation, setAuthenticated]);

  return (
    <ScreenContainer centered>
      <Text style={styles.wordmark} accessibilityRole="header">
        Тяватяка
      </Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  wordmark: { ...typography.title, fontSize: 40, lineHeight: 48, color: colors.primary },
});
