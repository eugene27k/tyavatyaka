import { getAiProvider, AiUnavailableError, type AiProvider } from '../ai';
import { createFallbackProvider } from '../ai/fallbackProvider';
import { createGeminiProvider } from '../ai/geminiProvider';
import { createOpenAiProvider } from '../ai/openaiProvider';
import { loadEnv } from '../config/env';

const fetchMock = jest.fn();
beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

function resolveJson(json: unknown, ok = true, status = 200): void {
  fetchMock.mockResolvedValue({
    ok,
    status,
    text: () => Promise.resolve(JSON.stringify(json)),
  } as unknown as Response);
}

const user = [{ role: 'user' as const, content: 'малюк не спить' }];

describe('getAiProvider selection (E2-S6/S7)', () => {
  it('returns the mock when no keys are set', () => {
    expect(getAiProvider(loadEnv({ NODE_ENV: 'test' })).name).toBe('mock');
  });

  it('returns gemini when only GEMINI_API_KEY is set', () => {
    expect(getAiProvider(loadEnv({ NODE_ENV: 'test', GEMINI_API_KEY: 'g' })).name).toBe('gemini');
  });

  it('returns openai when only OPENAI_API_KEY is set', () => {
    expect(getAiProvider(loadEnv({ NODE_ENV: 'test', OPENAI_API_KEY: 'o' })).name).toBe('openai');
  });

  it('returns a Gemini-primary fallback chain when both keys are set', () => {
    const p = getAiProvider(
      loadEnv({ NODE_ENV: 'test', GEMINI_API_KEY: 'g', OPENAI_API_KEY: 'o' }),
    );
    expect(p.name).toBe('fallback(gemini>openai)');
  });
});

describe('geminiProvider', () => {
  it('sends system + history and parses the reply', async () => {
    resolveJson({ candidates: [{ content: { parts: [{ text: 'Сон виснажує.' }] } }] });
    const reply = await createGeminiProvider('secret-key', 'gemini-2.5-flash').generateReply(user, {
      childName: 'Соломійка',
    });
    expect(reply).toBe('Сон виснажує.');
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain('gemini-2.5-flash:generateContent');
    // Key goes in the header, never the URL.
    expect(url).not.toContain('secret-key');
    expect((init.headers as Record<string, string>)['x-goog-api-key']).toBe('secret-key');
    const body = JSON.parse(init.body as string) as {
      systemInstruction: unknown;
      contents: { role: string }[];
    };
    expect(body.systemInstruction).toBeTruthy();
    expect(body.contents[0]!.role).toBe('user');
  });

  it('throws AiUnavailableError on a 5xx WITHOUT leaking the key', async () => {
    resolveJson({}, false, 503);
    await expect(
      createGeminiProvider('secret-key', 'gemini-2.5-flash').generateReply(user, {}),
    ).rejects.toMatchObject({ name: 'AiUnavailableError' });
    await expect(
      createGeminiProvider('secret-key', 'gemini-2.5-flash').generateReply(user, {}),
    ).rejects.not.toThrow(/secret-key/);
  });

  it('throws when the response has no text', async () => {
    resolveJson({ candidates: [] });
    await expect(createGeminiProvider('k', 'm').generateReply(user, {})).rejects.toBeInstanceOf(
      AiUnavailableError,
    );
  });
});

describe('openaiProvider', () => {
  it('sends a system message + history and parses the reply', async () => {
    resolveJson({ choices: [{ message: { content: 'Я поруч.' } }] });
    const reply = await createOpenAiProvider('sk-secret', 'gpt-4o-mini').generateReply(user, {});
    expect(reply).toBe('Я поруч.');
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain('api.openai.com');
    const headers = init.headers as Record<string, string>;
    expect(headers.Authorization).toBe('Bearer sk-secret');
    const body = JSON.parse(init.body as string) as { messages: { role: string }[] };
    expect(body.messages[0]!.role).toBe('system');
  });

  it('throws AiUnavailableError on network failure', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    await expect(createOpenAiProvider('k', 'm').generateReply(user, {})).rejects.toBeInstanceOf(
      AiUnavailableError,
    );
  });
});

describe('fallbackProvider (AC #7)', () => {
  const ok = (name: string, text: string): AiProvider => ({
    name,
    generateReply: () => Promise.resolve(text),
  });
  const down = (name: string): AiProvider => ({
    name,
    generateReply: () => Promise.reject(new AiUnavailableError(`${name} down`)),
  });

  it('uses the first healthy provider', async () => {
    const p = createFallbackProvider([ok('a', 'from-a'), ok('b', 'from-b')]);
    expect(await p.generateReply(user, {})).toBe('from-a');
  });

  it('falls back to the next when the first is unavailable', async () => {
    const p = createFallbackProvider([down('a'), ok('b', 'from-b')]);
    expect(await p.generateReply(user, {})).toBe('from-b');
  });

  it('throws AiUnavailableError when all providers fail', async () => {
    const p = createFallbackProvider([down('a'), down('b')]);
    await expect(p.generateReply(user, {})).rejects.toBeInstanceOf(AiUnavailableError);
  });

  it('rethrows a non-AiUnavailable error (a real bug) instead of masking it', async () => {
    const boom: AiProvider = {
      name: 'boom',
      generateReply: () => Promise.reject(new Error('bug')),
    };
    await expect(
      createFallbackProvider([boom, ok('b', 'x')]).generateReply(user, {}),
    ).rejects.toThrow('bug');
  });
});
