import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/**
 * Thin wrapper around expo-notifications (E1-S8) so screens depend on a small,
 * mockable surface rather than the native module directly. Real token retrieval
 * (`getDevicePushTokenAsync` → FCM/APNs) needs a native dev build + push creds;
 * the contract here is what the UI + backend agree on.
 */

export type DevicePlatform = 'ios' | 'android';

export interface PushRegistration {
  granted: boolean;
  platform: DevicePlatform;
  token?: string;
  /** False when iOS has permanently denied — the UI should point to Settings. */
  canAskAgain: boolean;
}

function currentPlatform(): DevicePlatform {
  return Platform.OS === 'ios' ? 'ios' : 'android';
}

/**
 * Ask for notification permission (if not already decided) and, when granted,
 * fetch the native push token. Never throws — returns `granted: false` on any
 * denial or failure so onboarding can continue (AC #4).
 */
export async function requestPushPermissionAndToken(): Promise<PushRegistration> {
  const platform = currentPlatform();
  try {
    const current = await Notifications.getPermissionsAsync();
    let status = current.status;
    let canAskAgain = current.canAskAgain;

    if (status !== 'granted' && canAskAgain) {
      const requested = await Notifications.requestPermissionsAsync();
      status = requested.status;
      canAskAgain = requested.canAskAgain;
    }

    if (status !== 'granted') {
      return { granted: false, platform, canAskAgain };
    }

    const token = await Notifications.getDevicePushTokenAsync();
    return { granted: true, platform, token: String(token.data), canAskAgain };
  } catch {
    return { granted: false, platform, canAskAgain: false };
  }
}
