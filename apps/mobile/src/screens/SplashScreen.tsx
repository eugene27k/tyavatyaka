import { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { ScreenContainer } from '@/components/ScreenContainer';
import { resolveLaunch } from '@/lib/session';
import { useAuthStore } from '@/stores/useAuthStore';
import { colors, typography } from '@/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const SPLASH_MS = 1500;

/**
 * Splash (AC #1): shows the wordmark ~1.5s, then routes via `resolveLaunch` —
 * silent refresh (E1-S12) + a legal-version re-acceptance check (E1-S13). Valid
 * session → Main (or ConsentUpdate if terms changed); expired/revoked → Welcome;
 * offline → optimistic Main. New users → Welcome.
 */
export function SplashScreen({ navigation }: Props): React.JSX.Element {
  const setAuthenticated = useAuthStore((s) => s.setAuthenticated);

  useEffect(() => {
    let cancelled = false;
    const started = Date.now();

    const decide = async (): Promise<void> => {
      const decision = await resolveLaunch();
      const elapsed = Date.now() - started;
      const wait = Math.max(0, SPLASH_MS - elapsed);
      setTimeout(() => {
        if (cancelled) return;
        // Pass `?? undefined` so a null userId never clobbers a value already in
        // the store (undefined = "leave unchanged" per the store contract).
        if (decision.route === 'ConsentUpdate' && decision.consent) {
          // Hydrate identity but do NOT mark authenticated until re-acceptance
          // passes on the ConsentUpdate screen.
          setAuthenticated(false, decision.userId ?? undefined);
          navigation.reset({
            index: 0,
            routes: [
              {
                name: 'ConsentUpdate',
                params: {
                  version: decision.consent.version,
                  changeSummaryUk: decision.consent.changeSummaryUk,
                },
              },
            ],
          });
          return;
        }
        if (decision.route === 'Main') {
          setAuthenticated(true, decision.userId ?? undefined);
          navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
          return;
        }
        // Welcome — carry a security notice (E1-S11 revoked session) when present.
        navigation.reset({
          index: 0,
          routes: [
            { name: 'Welcome', params: decision.notice ? { notice: decision.notice } : undefined },
          ],
        });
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
