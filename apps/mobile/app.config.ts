import type { ExpoConfig } from 'expo/config';

// NOTE (E0-S1): No branded splash screen yet. In Expo SDK 56 the splash is
// configured via the `expo-splash-screen` config plugin (the legacy top-level
// `splash` key is gone). Branded splash is a design-dependent later story —
// the orphan `splash-icon.png` from the template was removed to avoid implying
// it's wired. The app shows the default splash until then.

const config: ExpoConfig = {
  name: 'Тяватяка',
  slug: 'tyavatyaka',
  scheme: 'tyavatyaka',
  version: '0.0.1',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  ios: {
    bundleIdentifier: 'com.tyavatyaka.mobile',
    supportsTablet: false,
  },
  android: {
    package: 'com.tyavatyaka.mobile',
    adaptiveIcon: {
      backgroundColor: '#FFFFFF',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  web: {
    favicon: './assets/favicon.png',
  },
};

export default config;
