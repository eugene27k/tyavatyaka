import { apiPostAuthed } from './api';

export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
}

interface WireMessage {
  id: string;
  role: string;
  content: string;
  created_at: string;
}

interface SendResponse {
  conversation_id: string;
  user_message: WireMessage;
  ai_message: WireMessage;
}

/** RFC-4122-ish v4 id for idempotency (Math.random is fine for a client key). */
export function uuidv4(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function toMessage(w: WireMessage): ChatMessage {
  return { id: w.id, role: w.role === 'assistant' ? 'assistant' : 'user', content: w.content };
}

export interface SendResult {
  conversationId: string;
  userMessage: ChatMessage;
  aiMessage: ChatMessage;
}

/**
 * Send a chat turn (E2-S3). `conversationId` is 'new' for the first message, then
 * the id returned here. A fresh idempotency key is generated per send so a retry
 * of the *same* call wouldn't double-post. Requires a valid access token.
 */
export async function sendMessage(content: string, conversationId: string): Promise<SendResult> {
  const res = await apiPostAuthed<SendResponse>('/api/v1/conversations/messages', {
    content,
    conversation_id: conversationId,
    client_message_id: uuidv4(),
  });
  return {
    conversationId: res.conversation_id,
    userMessage: toMessage(res.user_message),
    aiMessage: toMessage(res.ai_message),
  };
}
