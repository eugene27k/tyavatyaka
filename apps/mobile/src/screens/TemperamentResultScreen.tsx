import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Button } from '@/components/Button';
import { ScreenContainer } from '@/components/ScreenContainer';
import { TEMPERAMENT_DESCRIPTIONS } from '@/data/temperamentDescriptions';
import type { TemperamentTag } from '@/lib/temperament';
import { colors, radius, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'TemperamentResult'>;

/**
 * Temperament result (E1-S9 / E9-S3). Shows the 3–5 dominant tags as warm,
 * strengths-first cards, then continues into the app. Tags are already saved by
 * the quiz screen. «Зрозуміло, продовжити» would lead to the AI welcome (E1-S10,
 * LLM-blocked) — for now it enters the app. UA-only copy.
 */
export function TemperamentResultScreen({ route, navigation }: Props): React.JSX.Element {
  const { tags } = route.params;

  const goNext = (): void => {
    // → static aha welcome (E1-S10), the first-session presence moment.
    navigation.navigate('WelcomeAha');
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={styles.title} accessibilityRole="header">
          Знайомство з малюком
        </Text>

        {tags.length === 0 ? (
          <Text style={styles.empty}>
            Ми поки не зібрали достатньо відповідей. Нічого страшного — я дізнаюсь про малюка з
            наших розмов.
          </Text>
        ) : (
          tags.map((tag: TemperamentTag) => {
            const info = TEMPERAMENT_DESCRIPTIONS[tag];
            return (
              <View key={tag} style={styles.card}>
                <Text style={styles.cardName}>{info.name}</Text>
                <Text style={styles.cardDesc}>{info.description}</Text>
              </View>
            );
          })
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Button label="Зрозуміло, продовжити" onPress={goNext} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  body: { paddingVertical: spacing.lg, gap: spacing.md },
  title: { ...typography.title, color: colors.textPrimary, marginBottom: spacing.sm },
  empty: { ...typography.body, color: colors.textSecondary },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xs,
  },
  cardName: { ...typography.heading, color: colors.textPrimary },
  cardDesc: { ...typography.body, color: colors.textSecondary },
  footer: { gap: spacing.sm, paddingTop: spacing.sm },
});
