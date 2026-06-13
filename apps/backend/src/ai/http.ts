import { AiUnavailableError } from './provider';

/** LLM call timeout (E2 tech note: ≤60s for a full reply; we cap lower per attempt). */
const DEFAULT_TIMEOUT_MS = 30_000;

/**
 * POST JSON to an LLM endpoint with a hard timeout. Throws `AiUnavailableError`
 * (never including the URL or any header, so an API key can't leak into logs) on
 * timeout, network failure, non-2xx, or unparseable body.
 */
export async function postJson(
  url: string,
  body: unknown,
  headers: Record<string, string> = {},
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let res: Response;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    // AbortError on timeout, TypeError on network failure — name only, no url.
    throw new AiUnavailableError(`request failed (${(err as Error).name})`);
  } finally {
    clearTimeout(timer);
  }

  const text = await res.text();
  if (!res.ok) {
    throw new AiUnavailableError(`upstream ${res.status}`);
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new AiUnavailableError('unparseable upstream response');
  }
}
