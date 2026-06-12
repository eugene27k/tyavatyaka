import { apiPostAuthed } from './api';
import type { DevicePlatform } from './push';

/** Register a push token with the backend (E1-S8 AC #3). Requires a valid access token. */
export async function registerDevice(pushToken: string, platform: DevicePlatform): Promise<void> {
  await apiPostAuthed('/api/v1/users/me/devices', {
    push_token: pushToken,
    platform,
  });
}
