import { AiUnavailableError } from './provider';

/** LLM call timeout (E2 tech note: ≤60s for a full reply; we cap lower per attempt). */
const DEFAULT_TIMEOUT_MS = 30_000;

// Only forward known error names — a non-standard fetch could otherwise put the
// failing URL (with the key) into `.name`. Anything else → a generic label.
const SAFE_ERROR_NAMES = new Set(['AbortError', 'TypeError', 'FetchError']);

function safeName(err: unknown): string {
  const name = (err as Error)?.name ?? '';
  return SAFE_ERROR_NAMES.has(name) ? name : 'network error';
}

/**
 * POST JSON to an LLM endpoint with a hard timeout. ALWAYS throws
 * `AiUnavailableError` on any failure (timeout, network, non-2xx, body-read
 * failure, unparseable body) — so the fallback chain catches every transient
 * fault and never leaks the URL/headers/key into a message.
 */
export async function postJson(
  url: string,
  body: unknown,
  headers: Record<string, string> = {},
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    // Body read can itself fail (connection dropped after headers) — keep it
    // inside the try so it becomes an AiUnavailableError, not a raw TypeError.
    const text = await res.text();
    if (!res.ok) {
      throw new AiUnavailableError(`upstream ${res.status}`);
    }
    try {
      return JSON.parse(text) as unknown;
    } catch {
      throw new AiUnavailableError('unparseable upstream response');
    }
  } catch (err) {
    if (err instanceof AiUnavailableError) throw err;
    throw new AiUnavailableError(`request failed (${safeName(err)})`);
  } finally {
    clearTimeout(timer);
  }
}
