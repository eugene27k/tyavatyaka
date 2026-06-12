import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Button } from '@/components/Button';
import { ScreenContainer } from '@/components/ScreenContainer';
import {
  GENDER_OPTIONS,
  ageMonths,
  buildDateOfBirth,
  createChild,
  isFutureDate,
  isOutOfTargetAge,
  isValidChildName,
  MAX_AGE_YEARS,
  type Gender,
} from '@/lib/childrenApi';
import { colors, radius, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'ChildProfile'>;

/**
 * Child profile (E1-S6). Required name + date of birth (day/month/year) + gender;
 * an "is this your first child?" toggle. A DOB outside the 4–28-month supported
 * band raises an "are you sure" modal (AC #2); confirming saves with the
 * out_of_target flag (computed server-side). On save → next (E1-S7). UA-only copy.
 *
 * NOTE: AC tech note calls for a native date picker; this ships three numeric
 * fields (day/month/year) for testability without a dev/native build — flagged
 * as polish, not blocking.
 */
export function ChildProfileScreen({ navigation }: Props): React.JSX.Element {
  const [name, setName] = useState('');
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [gender, setGender] = useState<Gender | null>(null);
  const [isFirstChild, setIsFirstChild] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const nameValid = isValidChildName(name);
  const dob = buildDateOfBirth(year, month, day);
  const canSave = nameValid && dob !== null && gender !== null;

  const validate = (): string | null => {
    if (!nameValid) return 'Імʼя малюка має бути від 1 до 30 символів';
    if (dob === null) return 'Перевір дату народження';
    const now = new Date();
    if (isFutureDate(dob, now)) return 'Дата не може бути в майбутньому';
    if (ageMonths(dob, now) > MAX_AGE_YEARS * 12) return 'Перевір рік народження';
    if (gender === null) return 'Обери стать малюка';
    return null;
  };

  const doSave = async (): Promise<void> => {
    if (dob === null || gender === null) return;
    setConfirmOpen(false);
    setSaving(true);
    setError(null);
    try {
      const created = await createChild({ name, dateOfBirth: dob, gender, isFirstChild });
      // Child saved → initial concerns (E1-S7), scoped to this child.
      navigation.navigate('Concerns', { childId: created.id });
    } catch {
      setError('Не вдалося зберегти. Перевір інтернет і спробуй ще раз.');
    } finally {
      setSaving(false);
    }
  };

  const onSubmit = (): void => {
    const msg = validate();
    if (msg) {
      setError(msg);
      return;
    }
    setError(null);
    const months = ageMonths(dob!, new Date());
    if (isOutOfTargetAge(months)) {
      setConfirmOpen(true);
      return;
    }
    void doSave();
  };

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title} accessibilityRole="header">
          Розкажи про малюка
        </Text>

        <Text style={styles.label}>Імʼя малюка</Text>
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
          accessibilityLabel="Поле для імені малюка"
        />

        <Text style={styles.label}>Дата народження</Text>
        <View style={styles.dateRow}>
          <TextInput
            style={[styles.input, styles.dateField]}
            value={day}
            onChangeText={(t) => setDay(t.replace(/\D/g, '').slice(0, 2))}
            placeholder="День"
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            inputMode="numeric"
            accessibilityLabel="День народження"
          />
          <TextInput
            style={[styles.input, styles.dateField]}
            value={month}
            onChangeText={(t) => setMonth(t.replace(/\D/g, '').slice(0, 2))}
            placeholder="Місяць"
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            inputMode="numeric"
            accessibilityLabel="Місяць народження"
          />
          <TextInput
            style={[styles.input, styles.dateFieldYear]}
            value={year}
            onChangeText={(t) => setYear(t.replace(/\D/g, '').slice(0, 4))}
            placeholder="Рік"
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            inputMode="numeric"
            accessibilityLabel="Рік народження"
          />
        </View>

        <Text style={styles.label}>Стать</Text>
        <View style={styles.chips}>
          {GENDER_OPTIONS.map((opt) => {
            const selected = gender === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => setGender(opt.value)}
                style={[styles.chip, selected && styles.chipSelected]}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={opt.label}
              >
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>Це твоя перша дитина?</Text>
        <View style={styles.chips}>
          {[
            { value: true, label: 'Так' },
            { value: false, label: 'Ні' },
          ].map((opt) => {
            const selected = isFirstChild === opt.value;
            return (
              <Pressable
                key={opt.label}
                onPress={() => setIsFirstChild(opt.value)}
                style={[styles.chip, selected && styles.chipSelected]}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={`Перша дитина: ${opt.label}`}
              >
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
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
        <Button label="Далі" onPress={onSubmit} disabled={!canSave} loading={saving} />
      </View>

      <Modal
        visible={confirmOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmOpen(false)}
      >
        <View style={styles.backdrop}>
          <View style={styles.dialog} accessibilityViewIsModal accessibilityRole="alert">
            <Text style={styles.dialogText}>
              Тяватяка зараз створена для мам з малюками 6–24 місяців. Хочеш все одно спробувати?
            </Text>
            <Button label="Так, продовжити" onPress={() => void doSave()} loading={saving} />
            <Button label="Повернутись" variant="link" onPress={() => setConfirmOpen(false)} />
          </View>
        </View>
      </Modal>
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
  dateRow: { flexDirection: 'row', gap: spacing.sm },
  dateField: { flex: 1, textAlign: 'center' },
  dateFieldYear: { flex: 1.4, textAlign: 'center' },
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
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  dialog: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  dialogText: { ...typography.body, color: colors.textPrimary, marginBottom: spacing.sm },
});
