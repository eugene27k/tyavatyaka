import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Button } from '@/components/Button';
import { ScreenContainer } from '@/components/ScreenContainer';
import { CONCERN_OPTIONS, updateConcerns, type Concern } from '@/lib/childrenApi';
import { colors, radius, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Concerns'>;

/**
 * Initial-concerns multi-select (E1-S7). Tap chips to toggle 1–9 standardized
 * tags; «Готово» enables at ≥1. On save → PATCH /children/{id} → next (E1-S8).
 * UA-only hardcoded copy (DEC-PRD-019).
 */
export function ConcernsScreen({ route, navigation }: Props): React.JSX.Element {
  const { childId } = route.params;
  const [selected, setSelected] = useState<Set<Concern>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const toggle = (value: Concern): void => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
    if (error) setError(null);
  };

  const onDone = async (): Promise<void> => {
    if (selected.size < 1) return;
    setSaving(true);
    setError(null);
    try {
      // Preserve the canonical option order in the payload.
      const ordered = CONCERN_OPTIONS.map((o) => o.value).filter((v) => selected.has(v));
      await updateConcerns(childId, ordered);
      // Concerns saved → push-permission prompt (E1-S8), carrying the child id
      // so the temperament quiz (E1-S9) can attach its result.
      navigation.navigate('PushPermission', { childId });
    } catch {
      setError('Не вдалося зберегти. Перевір інтернет і спробуй ще раз.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title} accessibilityRole="header">
          Що тебе зараз найбільше турбує?
        </Text>
        <Text style={styles.subtitle}>Можна обрати декілька</Text>

        <View style={styles.chips}>
          {CONCERN_OPTIONS.map((opt) => {
            const isOn = selected.has(opt.value);
            return (
              <Pressable
                key={opt.value}
                onPress={() => toggle(opt.value)}
                style={[styles.chip, isOn && styles.chipSelected]}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isOn }}
                accessibilityLabel={opt.label}
              >
                <Text style={[styles.chipText, isOn && styles.chipTextSelected]}>
                  {isOn ? '✓ ' : ''}
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {error ? (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label="Готово"
          onPress={() => void onDone()}
          disabled={selected.size < 1}
          loading={saving}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  body: { paddingVertical: spacing.lg },
  title: { ...typography.title, color: colors.textPrimary, marginBottom: spacing.xs },
  subtitle: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.lg },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 44,
    justifyContent: 'center',
  },
  chipSelected: { backgroundColor: colors.primary },
  chipText: { ...typography.body, color: colors.primary },
  chipTextSelected: { color: colors.primaryContrast },
  error: { ...typography.caption, color: colors.sos, marginTop: spacing.md },
  footer: { gap: spacing.sm, paddingTop: spacing.sm },
});
