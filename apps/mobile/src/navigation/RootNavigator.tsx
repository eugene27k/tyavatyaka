import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { ChildProfileScreen } from '@/screens/ChildProfileScreen';
import { ConcernsScreen } from '@/screens/ConcernsScreen';
import { ConsentScreen } from '@/screens/ConsentScreen';
import { EmailScreen } from '@/screens/EmailScreen';
import { MainScreen } from '@/screens/MainScreen';
import { MotherProfileScreen } from '@/screens/MotherProfileScreen';
import { OtpScreen } from '@/screens/OtpScreen';
import { PushPermissionScreen } from '@/screens/PushPermissionScreen';
import { SplashScreen } from '@/screens/SplashScreen';
import { WelcomeScreen } from '@/screens/WelcomeScreen';

/**
 * Root navigation stack.
 *
 * Splash (initial) → token routing → Welcome or Main. Welcome → Email (E1-S3)
 * → Otp(email) → Consent (E1-S4) → MotherProfile (E1-S5) → ChildProfile (E1-S6)
 * → Concerns(childId) (E1-S7) → PushPermission (E1-S8) → Main. No language
 * picker — E1-S2 deferred (DEC-PRD-020). Temperament quiz (E1-S9) + aha welcome
 * (E1-S10) will slot in after PushPermission. Tab navigator lands in E2/E5.
 *
 * @see _bmad-output/planning-artifacts/epics/.../epics.md → E1-S1, E1-S3–S8
 */
export type RootStackParamList = {
  Splash: undefined;
  Welcome: undefined;
  Email: undefined;
  Otp: { email: string };
  Consent: undefined;
  MotherProfile: undefined;
  ChildProfile: undefined;
  Concerns: { childId: string };
  PushPermission: undefined;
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
      <Stack.Screen name="MotherProfile" component={MotherProfileScreen} />
      <Stack.Screen name="ChildProfile" component={ChildProfileScreen} />
      <Stack.Screen name="Concerns" component={ConcernsScreen} />
      <Stack.Screen name="PushPermission" component={PushPermissionScreen} />
      <Stack.Screen name="Main" component={MainScreen} />
    </Stack.Navigator>
  );
}
