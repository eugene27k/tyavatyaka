import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { MainScreen } from '@/screens/MainScreen';
import { OTPScreen } from '@/screens/OTPScreen';
import { SplashScreen } from '@/screens/SplashScreen';
import { WelcomeScreen } from '@/screens/WelcomeScreen';

/**
 * Root navigation stack.
 *
 * Splash is the initial route (E1-S1): it shows the wordmark ~1.5s then resets
 * to Welcome (no token) or Main (token present). No language picker — E1-S2
 * deferred to Phase 3 (DEC-PRD-020); Welcome → OTP (signup, E1-S3) directly.
 *
 * Tab navigator lands in E2/E5 once real screens exist.
 *
 * @see _bmad-output/planning-artifacts/epics/.../epics.md → E1-S1, E0-S1 AC #2
 */
export type RootStackParamList = {
  Splash: undefined;
  Welcome: undefined;
  OTP: undefined;
  Main: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator(): React.JSX.Element {
  return (
    <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="OTP" component={OTPScreen} />
      <Stack.Screen name="Main" component={MainScreen} />
    </Stack.Navigator>
  );
}
