import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Button } from '@/components/Button';
import { ScreenContainer } from '@/components/ScreenContainer';
import { TEMPERAMENT_QUIZ } from '@/data/temperamentQuiz';
import { scoreTemperament, updateTemperament, type TemperamentTag } from '@/lib/temperament';
import { colors, radius, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'TemperamentQuiz'>;

const TOTAL = TEMPERAMENT_QUIZ.length;

/**
 * Temperament quiz (E1-S9 / E9-S2). One question per screen, progress «X з 8»,
 * chip answers (incl. «Не знаю» = skip), «Назад» to revise. Selecting an answer
 * advances; the final answer scores → saves tags → result screen. UA-only copy.
 */
export function TemperamentQuizScreen({ route, navigation }: Props): React.JSX.Element {
  const { childId } = route.params;
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<TemperamentTag[][]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const question = TEMPERAMENT_QUIZ[index]!;

  const finish = async (all: TemperamentTag[][]): Promise<void> => {
    setSaving(true);
    setError(null);
    const tags = scoreTemperament(all);
    try {
      await updateTemperament(childId, tags);
      navigation.navigate('TemperamentResult', { childId, tags });
    } catch {
      setError('Не вдалося зберегти. Перевір інтернет і спробуй ще раз.');
    } finally {
      setSaving(false);
    }
  };

  const choose = (optionTags: TemperamentTag[]): void => {
    const next = [...answers];
    next[index] = optionTags;
    setAnswers(next);
    if (index + 1 < TOTAL) {
      setIndex(index + 1);
    } else {
      void finish(next);
    }
  };

  const goBack = (): void => {
    if (index > 0) setIndex(index - 1);
  };

  return (
    <ScreenContainer>
      <View style={styles.body}>
        <Text style={styles.progress}>
          {index + 1} з {TOTAL}
        </Text>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${((index + 1) / TOTAL) * 100}%` }]} />
        </View>

        <Text style={styles.prompt} accessibilityRole="header">
          {question.prompt}
        </Text>

        <View style={styles.options}>
          {question.options.map((opt) => (
            <Pressable
              key={opt.label}
              onPress={() => choose(opt.tags)}
              disabled={saving}
              style={styles.option}
              accessibilityRole="button"
              accessibilityLabel={opt.label}
            >
              <Text style={styles.optionText}>{opt.label}</Text>
            </Pressable>
          ))}
        </View>

        {error ? (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        ) : null}
      </View>

      <View style={styles.footer}>
        {index > 0 ? (
          <Button label="Назад" variant="link" onPress={goBack} disabled={saving} />
        ) : null}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, paddingTop: spacing.lg },
  progress: { ...typography.caption, color: colors.textSecondary, marginBottom: spacing.xs },
  track: {
    height: 6,
    borderRadius: radius.sm,
    backgroundColor: colors.border,
    overflow: 'hidden',
    marginBottom: spacing.xl,
  },
  fill: { height: 6, borderRadius: radius.sm, backgroundColor: colors.primary },
  prompt: { ...typography.title, color: colors.textPrimary, marginBottom: spacing.lg },
  options: { gap: spacing.sm },
  option: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    minHeight: 48,
    justifyContent: 'center',
  },
  optionText: { ...typography.body, color: colors.textPrimary },
  error: { ...typography.caption, color: colors.sos, marginTop: spacing.md },
  footer: { gap: spacing.sm },
});
