import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { ConsentScreen } from '@/screens/ConsentScreen';
import { EmailScreen } from '@/screens/EmailScreen';
import { MainScreen } from '@/screens/MainScreen';
import { OtpScreen } from '@/screens/OtpScreen';
import { SplashScreen } from '@/screens/SplashScreen';
import { WelcomeScreen } from '@/screens/WelcomeScreen';

/**
 * Root navigation stack.
 *
 * Splash (initial) → token routing → Welcome or Main. Welcome → Email (E1-S3)
 * → Otp(email) → Consent (E1-S4) → Main. No language picker — E1-S2 deferred
 * (DEC-PRD-020). Tab navigator lands in E2/E5.
 *
 * @see _bmad-output/planning-artifacts/epics/.../epics.md → E1-S1, E1-S3, E1-S4
 */
export type RootStackParamList = {
  Splash: undefined;
  Welcome: undefined;
  Email: undefined;
  Otp: { email: string };
  Consent: undefined;
  Main: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator(): React.JSX.Element {
  return (
    <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="Email" component={EmailScreen} />
      <Stack.Screen name="Otp" component={OtpScreen} />
      <Stack.Screen name="Consent" component={ConsentScreen} />
      <Stack.Screen name="Main" component={MainScreen} />
    </Stack.Navigator>
  );
}
