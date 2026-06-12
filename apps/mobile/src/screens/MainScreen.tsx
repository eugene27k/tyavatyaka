import { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Disclaimer } from '@/components/Disclaimer';
import { SosButton } from '@/components/SosButton';
import { WELCOME_MESSAGE_STATIC } from '@/data/welcomeMessageStatic';
import { sendMessage, type ChatMessage } from '@/lib/chatApi';
import { colors, radius, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Main'>;

const WELCOME: ChatMessage = { id: 'welcome', role: 'assistant', content: WELCOME_MESSAGE_STATIC };

/**
 * Chat — the post-onboarding home (E2-S1/S2/S3). Renders the conversation, a text
 * input, and a typing indicator while the AI replies. Replies come from the
 * backend's pluggable AI provider (mock until LLM keys land). Seeded with the
 * static welcome; if a quick-reply `opener` arrives from the aha screen (E1-S10
 * AC #5), it's auto-sent as the first turn. UA-only copy.
 */
export function MainScreen({ route }: Props): React.JSX.Element {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const conversationId = useRef('new');
  const scrollRef = useRef<ScrollView>(null);
  const sendingRef = useRef(false);

  const scrollToEnd = (): void => {
    requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true }));
  };

  const send = async (raw: string): Promise<void> => {
    const text = raw.trim();
    if (!text || sendingRef.current) return;
    sendingRef.current = true;
    setError(null);
    const pending: ChatMessage = { id: `local-${Date.now()}`, role: 'user', content: text };
    setMessages((prev) => [...prev, pending]);
    setSending(true);
    scrollToEnd();
    try {
      const res = await sendMessage(text, conversationId.current);
      conversationId.current = res.conversationId;
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== pending.id),
        res.userMessage,
        res.aiMessage,
      ]);
    } catch {
      setError('Не вдалося надіслати. Перевір інтернет і спробуй ще раз.');
    } finally {
      sendingRef.current = false;
      setSending(false);
      scrollToEnd();
    }
  };

  const onSend = async (): Promise<void> => {
    const text = input.trim();
    if (!text) return;
    setInput('');
    await send(text);
  };

  // Auto-send the quick-reply opener from the aha welcome, once (E1-S10 AC #5).
  const opener = route.params?.opener;
  useEffect(() => {
    if (opener) void send(opener);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle} accessibilityRole="header">
            Тяватяка
          </Text>
          <SosButton />
        </View>
        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={styles.list}
          onContentSizeChange={scrollToEnd}
        >
          {messages.map((m) => (
            <View
              key={m.id}
              style={[m.role === 'user' ? styles.userBubble : styles.aiBubble]}
              accessibilityRole="text"
            >
              <Text style={m.role === 'user' ? styles.userText : styles.aiText}>{m.content}</Text>
            </View>
          ))}
          {sending ? (
            <View style={styles.aiBubble}>
              <Text style={[styles.aiText, styles.typing]}>Тяватяка пише…</Text>
            </View>
          ) : null}
        </ScrollView>

        {error ? (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        ) : null}

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Напиши повідомлення…"
            placeholderTextColor={colors.textMuted}
            multiline
            accessibilityLabel="Поле для повідомлення"
            editable={!sending}
          />
          <Pressable
            onPress={() => void onSend()}
            disabled={sending || input.trim().length === 0}
            style={[styles.send, (sending || input.trim().length === 0) && styles.sendDisabled]}
            accessibilityRole="button"
            accessibilityLabel="Надіслати"
          >
            <Text style={styles.sendText}>↑</Text>
          </Pressable>
        </View>
        <Disclaimer style={styles.disclaimer} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: { ...typography.heading, color: colors.primary },
  list: { padding: spacing.md, gap: spacing.sm },
  aiBubble: {
    alignSelf: 'flex-start',
    maxWidth: '85%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  userBubble: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  aiText: { ...typography.body, color: colors.textPrimary },
  userText: { ...typography.body, color: colors.primaryContrast },
  typing: { color: colors.textMuted },
  error: { ...typography.caption, color: colors.sos, paddingHorizontal: spacing.md },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  input: {
    ...typography.body,
    flex: 1,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    maxHeight: 120,
    minHeight: 44,
    backgroundColor: colors.surface,
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: { opacity: 0.5 },
  sendText: { color: colors.primaryContrast, fontSize: 20, fontWeight: '700' },
  disclaimer: { paddingVertical: spacing.xs },
});
