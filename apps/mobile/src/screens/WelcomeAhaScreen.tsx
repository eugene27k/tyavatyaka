import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Disclaimer } from '@/components/Disclaimer';
import { ScreenContainer } from '@/components/ScreenContainer';
import {
  WELCOME_MESSAGE_STATIC,
  WELCOME_QUICK_REPLIES,
  type WelcomeQuickReply,
} from '@/data/welcomeMessageStatic';
import { colors, radius, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'WelcomeAha'>;

/**
 * Aha welcome (E1-S10, S1 static stub). The first-session "presence in 30
 * seconds": one static AI bubble + 3 hard-wired quick-reply chips. No backend AI
 * call (E2 not built) — tapping a chip enters the app; wiring the tap into a real
 * first chat message + AI reply is the E2/S3 upgrade. First-session only;
 * returning users skip this (Splash → Main). UA-only copy.
 */
export function WelcomeAhaScreen({ navigation }: Props): React.JSX.Element {
  const enterApp = (reply?: WelcomeQuickReply): void => {
    // The chosen quick-reply becomes the first chat message (E1-S10 AC #5); a bare
    // "continue" (no reply) just enters the chat.
    navigation.reset({
      index: 0,
      routes: [{ name: 'Main', params: reply ? { opener: reply.label } : undefined }],
    });
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.bubble}>
          <Text style={styles.bubbleText}>{WELCOME_MESSAGE_STATIC}</Text>
        </View>
      </ScrollView>

      <View style={styles.replies}>
        {WELCOME_QUICK_REPLIES.map((reply) => (
          <Pressable
            key={reply.concern}
            onPress={() => enterApp(reply)}
            style={styles.chip}
            accessibilityRole="button"
            accessibilityLabel={reply.label}
          >
            <Text style={styles.chipText}>{reply.label}</Text>
          </Pressable>
        ))}
        {/* First AI-interaction surface → full disclaimer incl. the crisis line (E1-S14). */}
        <Disclaimer variant="full" style={styles.disclaimer} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  body: { flexGrow: 1, justifyContent: 'flex-end', paddingVertical: spacing.lg },
  bubble: {
    alignSelf: 'flex-start',
    maxWidth: '90%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  bubbleText: { ...typography.body, color: colors.textPrimary },
  replies: { gap: spacing.sm, paddingTop: spacing.md },
  chip: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipText: { ...typography.body, color: colors.primary },
  disclaimer: { marginTop: spacing.sm },
});
