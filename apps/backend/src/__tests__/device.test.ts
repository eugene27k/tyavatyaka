import { PLATFORMS, validateDeviceInput } from '../users/device';

describe('validateDeviceInput (E1-S8)', () => {
  it('accepts a valid token + platform and trims the token', () => {
    const r = validateDeviceInput({ push_token: '  ExponentPushToken[abc]  ', platform: 'ios' });
    expect(r).toEqual({
      ok: true,
      value: { pushToken: 'ExponentPushToken[abc]', platform: 'ios' },
    });
  });

  it('accepts every platform', () => {
    for (const p of PLATFORMS) {
      expect(validateDeviceInput({ push_token: 'tok', platform: p }).ok).toBe(true);
    }
  });

  it('rejects an empty / whitespace token', () => {
    expect(validateDeviceInput({ push_token: '', platform: 'ios' }).ok).toBe(false);
    expect(validateDeviceInput({ push_token: '   ', platform: 'ios' }).ok).toBe(false);
  });

  it('rejects a non-string token', () => {
    expect(validateDeviceInput({ push_token: 123, platform: 'ios' }).ok).toBe(false);
  });

  it('rejects an unknown platform', () => {
    expect(validateDeviceInput({ push_token: 'tok', platform: 'web' }).ok).toBe(false);
  });

  it('rejects an over-long token', () => {
    expect(validateDeviceInput({ push_token: 'x'.repeat(513), platform: 'android' }).ok).toBe(
      false,
    );
  });

  it('rejects a non-object body', () => {
    expect(validateDeviceInput(null).ok).toBe(false);
  });
});
