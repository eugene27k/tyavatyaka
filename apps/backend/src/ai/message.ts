/**
 * Chat message validation (E2-S3). Pure + DB-free. The request creates a user
 * turn and returns the AI turn; `client_message_id` makes retries idempotent
 * (Architecture §9.1), `conversation_id` is 'new' or an existing conversation's id.
 */

export const MESSAGE_MIN = 1;
export const MESSAGE_MAX = 4000;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(v: unknown): v is string {
  return typeof v === 'string' && UUID_RE.test(v);
}

export interface MessageInput {
  content: string;
  conversationId: string; // 'new' | uuid
  clientMessageId: string;
  childId?: string;
}

export type MessageValidation =
  | { ok: true; value: MessageInput }
  | { ok: false; error: string; code: string };

export function validateMessageInput(body: unknown): MessageValidation {
  if (typeof body !== 'object' || body === null) {
    return { ok: false, error: 'Request body must be an object', code: 'VALIDATION_ERROR' };
  }
  const b = body as Record<string, unknown>;

  if (typeof b.content !== 'string') {
    return { ok: false, error: 'content is required', code: 'VALIDATION_ERROR' };
  }
  const content = b.content.trim();
  if (content.length < MESSAGE_MIN || content.length > MESSAGE_MAX) {
    return {
      ok: false,
      error: `content must be ${MESSAGE_MIN}-${MESSAGE_MAX} characters`,
      code: 'VALIDATION_ERROR',
    };
  }

  const conversationId = b.conversation_id;
  if (conversationId !== 'new' && !isUuid(conversationId)) {
    return {
      ok: false,
      error: 'conversation_id must be "new" or a uuid',
      code: 'VALIDATION_ERROR',
    };
  }

  if (!isUuid(b.client_message_id)) {
    return { ok: false, error: 'client_message_id must be a uuid', code: 'VALIDATION_ERROR' };
  }

  if (b.child_id !== undefined && b.child_id !== null && !isUuid(b.child_id)) {
    return { ok: false, error: 'child_id must be a uuid', code: 'VALIDATION_ERROR' };
  }

  const value: MessageInput = {
    content,
    conversationId,
    clientMessageId: b.client_message_id,
  };
  if (isUuid(b.child_id)) value.childId = b.child_id;
  return { ok: true, value };
}
