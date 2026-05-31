import * as SecureStore from 'expo-secure-store';

import { clearToken, getToken, setToken } from '@/lib/secureStorage';

jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    setItemAsync: jest.fn(async (key: string, value: string) => {
      store.set(key, value);
    }),
    getItemAsync: jest.fn(async (key: string) => store.get(key) ?? null),
    deleteItemAsync: jest.fn(async (key: string) => {
      store.delete(key);
    }),
    // Test-only escape hatch so each test starts from an empty store —
    // makes the suite order-independent (the Map lives in this closure).
    __reset: () => store.clear(),
  };
});

beforeEach(() => {
  (SecureStore as unknown as { __reset: () => void }).__reset();
});

describe('secureStorage', () => {
  it('round-trips a dummy auth_token through SecureStore', async () => {
    await setToken('dummy-jwt-xyz');
    const fetched = await getToken();
    expect(fetched).toBe('dummy-jwt-xyz');
  });

  it('returns null when no token is stored', async () => {
    const fetched = await getToken();
    expect(fetched).toBeNull();
  });

  it('clearToken removes the stored value', async () => {
    await setToken('to-be-cleared');
    await clearToken();
    const fetched = await getToken();
    expect(fetched).toBeNull();
  });
});
