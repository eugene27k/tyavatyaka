import { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { ScreenContainer } from '@/components/ScreenContainer';
import { resolveStartRoute } from '@/lib/session';
import { useAuthStore } from '@/stores/useAuthStore';
import { colors, typography } from '@/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const SPLASH_MS = 1500;

/**
 * Splash (AC #1): shows the wordmark ~1.5s, then routes returning users (E1-S12).
 * `resolveStartRoute` does a silent refresh — valid session → Main, expired/
 * revoked → Welcome, offline → optimistic Main. New users → Welcome.
 */
export function SplashScreen({ navigation }: Props): React.JSX.Element {
  const setAuthenticated = useAuthStore((s) => s.setAuthenticated);

  useEffect(() => {
    let cancelled = false;
    const started = Date.now();

    const decide = async (): Promise<void> => {
      const { route, userId } = await resolveStartRoute();
      const elapsed = Date.now() - started;
      const wait = Math.max(0, SPLASH_MS - elapsed);
      setTimeout(() => {
        if (cancelled) return;
        if (route === 'Main') {
          setAuthenticated(true, userId);
        }
        navigation.reset({ index: 0, routes: [{ name: route }] });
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
