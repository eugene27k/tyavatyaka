import { validateMessageInput } from '../ai/message';

const UUID = '11111111-1111-4111-8111-111111111111';

describe('validateMessageInput (E2-S3)', () => {
  it('accepts a valid new-conversation message', () => {
    const r = validateMessageInput({
      content: '  Привіт  ',
      conversation_id: 'new',
      client_message_id: UUID,
    });
    expect(r).toEqual({
      ok: true,
      value: { content: 'Привіт', conversationId: 'new', clientMessageId: UUID },
    });
  });

  it('accepts an existing conversation uuid + child_id', () => {
    const r = validateMessageInput({
      content: 'текст',
      conversation_id: UUID,
      client_message_id: UUID,
      child_id: UUID,
    });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.childId).toBe(UUID);
  });

  it('rejects empty or whitespace content', () => {
    expect(
      validateMessageInput({ content: '   ', conversation_id: 'new', client_message_id: UUID }).ok,
    ).toBe(false);
  });

  it('rejects content over 4000 chars', () => {
    expect(
      validateMessageInput({
        content: 'x'.repeat(4001),
        conversation_id: 'new',
        client_message_id: UUID,
      }).ok,
    ).toBe(false);
  });

  it('rejects a conversation_id that is neither "new" nor a uuid', () => {
    expect(
      validateMessageInput({ content: 'hi', conversation_id: 'abc', client_message_id: UUID }).ok,
    ).toBe(false);
  });

  it('rejects a missing/invalid client_message_id', () => {
    expect(
      validateMessageInput({ content: 'hi', conversation_id: 'new', client_message_id: 'nope' }).ok,
    ).toBe(false);
  });

  it('rejects a non-object body', () => {
    expect(validateMessageInput(null).ok).toBe(false);
  });
});
