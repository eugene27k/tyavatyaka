import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Button } from '@/components/Button';
import { ScreenContainer } from '@/components/ScreenContainer';
import { UA_CITIES } from '@/data/cities';
import {
  AGE_GROUPS,
  isValidDisplayName,
  updateMotherProfile,
  type AgeGroup,
} from '@/lib/profileApi';
import { colors, radius, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'MotherProfile'>;

const CITY_DEBOUNCE_MS = 300;
const MAX_SUGGESTIONS = 6;

/**
 * Basic mother profile (E1-S5). Required name (2–30 code points) enables «Далі»;
 * optional city (debounced autocomplete over an embedded UA list, free text also
 * accepted) and age group (segmentation enum). On save → PATCH /me → next.
 * City/age can be skipped. UA-only hardcoded copy (DEC-PRD-019).
 */
export function MotherProfileScreen({ navigation }: Props): React.JSX.Element {
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [cityQuery, setCityQuery] = useState('');
  const [ageGroup, setAgeGroup] = useState<AgeGroup | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const nameValid = isValidDisplayName(name);

  // Debounce the city input before recomputing suggestions (AC tech note: 300ms).
  useEffect(() => {
    const t = setTimeout(() => setCityQuery(city.trim()), CITY_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [city]);

  const suggestions = useMemo(() => {
    const q = cityQuery.toLocaleLowerCase('uk');
    if (q.length < 2) return [];
    return UA_CITIES.filter((c) => c.toLocaleLowerCase('uk').includes(q)).slice(0, MAX_SUGGESTIONS);
  }, [cityQuery]);

  // Hide the dropdown once the input already equals the single remaining match.
  const showSuggestions =
    suggestions.length > 0 && !(suggestions.length === 1 && suggestions[0] === city);

  const onSubmit = async (): Promise<void> => {
    if (!nameValid) {
      setError('Імʼя має бути від 2 до 30 символів');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await updateMotherProfile({
        displayName: name,
        city: city.trim() || undefined,
        ageGroup: ageGroup ?? undefined,
      });
      // Mother profile saved → child profile (E1-S6).
      navigation.navigate('ChildProfile');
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
          Розкажи про себе
        </Text>

        <Text style={styles.label}>Як до тебе звертатись?</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={(t) => {
            setName(t);
            if (error) setError(null);
          }}
          placeholder="Імʼя"
          placeholderTextColor={colors.textMuted}
          maxLength={60}
          accessibilityLabel="Поле для імені"
          returnKeyType="next"
        />

        <Text style={styles.label}>Місто (не обовʼязково)</Text>
        <TextInput
          style={styles.input}
          value={city}
          onChangeText={setCity}
          placeholder="Почни вводити…"
          placeholderTextColor={colors.textMuted}
          maxLength={100}
          accessibilityLabel="Поле для міста"
          autoCorrect={false}
        />
        {showSuggestions ? (
          <View style={styles.suggestions}>
            {suggestions.map((c) => (
              <Pressable
                key={c}
                onPress={() => {
                  setCity(c);
                  setCityQuery(c);
                }}
                style={styles.suggestion}
                accessibilityRole="button"
                accessibilityLabel={`Обрати місто ${c}`}
              >
                <Text style={styles.suggestionText}>{c}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        <Text style={styles.label}>Скільки тобі років? (не обовʼязково)</Text>
        <View style={styles.chips}>
          {AGE_GROUPS.map((g) => {
            const selected = ageGroup === g;
            return (
              <Pressable
                key={g}
                onPress={() => setAgeGroup(selected ? null : g)}
                style={[styles.chip, selected && styles.chipSelected]}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={`Вік ${g}`}
              >
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{g}</Text>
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
          label="Далі"
          onPress={() => void onSubmit()}
          disabled={!nameValid}
          loading={saving}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  body: { paddingVertical: spacing.lg, gap: spacing.xs },
  title: { ...typography.title, color: colors.textPrimary, marginBottom: spacing.md },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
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
  suggestions: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    marginTop: spacing.xs,
    overflow: 'hidden',
  },
  suggestion: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, minHeight: 44 },
  suggestionText: { ...typography.body, color: colors.textPrimary },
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
  error: { ...typography.caption, color: colors.sos, marginTop: spacing.sm },
  footer: { gap: spacing.sm, paddingTop: spacing.sm },
});
