import { useState } from 'react';
import { Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { CRISIS_INTRO, CRISIS_RESOURCES } from '@/data/crisisResources';
import { colors, radius, spacing, typography } from '@/theme';

/**
 * Always-available crisis affordance (E4-S7 core). A compact SOS pill that opens
 * a sheet of static crisis resources — never depends on AI or network, so it
 * works the moment a mom needs it. Reused by the red-flag escalation modal (E4-S5).
 */
export function SosButton(): React.JSX.Element {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        style={styles.pill}
        accessibilityRole="button"
        accessibilityLabel="SOS — екстрена допомога"
      >
        <Text style={styles.pillText}>SOS</Text>
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.sheet} accessibilityViewIsModal accessibilityRole="alert">
            <Text style={styles.title} accessibilityRole="header">
              Потрібна допомога?
            </Text>
            <Text style={styles.intro}>{CRISIS_INTRO}</Text>

            {CRISIS_RESOURCES.map((r) => (
              <Pressable
                key={r.name}
                onPress={() => void Linking.openURL(r.action)}
                style={styles.row}
                accessibilityRole="button"
                accessibilityLabel={`${r.name}. ${r.detail}`}
              >
                <Text style={styles.rowName}>{r.name}</Text>
                <Text style={styles.rowDetail}>{r.detail}</Text>
              </Pressable>
            ))}

            <Pressable
              onPress={() => setOpen(false)}
              style={styles.close}
              accessibilityRole="button"
              accessibilityLabel="Закрити"
            >
              <Text style={styles.closeText}>Закрити</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  pill: {
    minWidth: 44,
    minHeight: 32,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.sos,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillText: { ...typography.caption, color: colors.primaryContrast, fontWeight: '700' },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  sheet: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  title: { ...typography.heading, color: colors.sos },
  intro: { ...typography.body, color: colors.textPrimary, marginBottom: spacing.xs },
  row: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    minHeight: 48,
    justifyContent: 'center',
  },
  rowName: { ...typography.bodyStrong, color: colors.textPrimary },
  rowDetail: { ...typography.caption, color: colors.textSecondary },
  close: {
    alignSelf: 'center',
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  closeText: { ...typography.button, color: colors.primary },
});
