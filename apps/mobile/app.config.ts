import type { ExpoConfig } from 'expo/config';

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
