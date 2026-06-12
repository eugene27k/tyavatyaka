import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { ChildProfileScreen } from '@/screens/ChildProfileScreen';
import { ConcernsScreen } from '@/screens/ConcernsScreen';
import { ConsentScreen } from '@/screens/ConsentScreen';
import { ConsentUpdateScreen } from '@/screens/ConsentUpdateScreen';
import { EmailScreen } from '@/screens/EmailScreen';
import { MainScreen } from '@/screens/MainScreen';
import { MotherProfileScreen } from '@/screens/MotherProfileScreen';
import { OtpScreen } from '@/screens/OtpScreen';
import { PushPermissionScreen } from '@/screens/PushPermissionScreen';
import { SplashScreen } from '@/screens/SplashScreen';
import { TemperamentQuizScreen } from '@/screens/TemperamentQuizScreen';
import { TemperamentResultScreen } from '@/screens/TemperamentResultScreen';
import { WelcomeAhaScreen } from '@/screens/WelcomeAhaScreen';
import { WelcomeScreen } from '@/screens/WelcomeScreen';
import type { TemperamentTag } from '@/lib/temperament';

/**
 * Root navigation stack.
 *
 * Splash (initial) → token routing → Welcome or Main. Welcome → Email (E1-S3)
 * → Otp(email) → Consent (E1-S4) → MotherProfile (E1-S5) → ChildProfile (E1-S6)
 * → Concerns(childId) (E1-S7) → PushPermission(childId) (E1-S8) → TemperamentQuiz
 * (E1-S9) → TemperamentResult → WelcomeAha (E1-S10 static stub) → Main. No
 * language picker — E1-S2 deferred (DEC-PRD-020). The dynamic AI welcome is the
 * S3 upgrade (LLM). Tab navigator lands in E2/E5.
 *
 * @see _bmad-output/planning-artifacts/epics/.../epics.md → E1-S1, E1-S3–S10
 */
export type RootStackParamList = {
  Splash: undefined;
  Welcome: { notice?: 'revoked' } | undefined;
  Email: undefined;
  Otp: { email: string };
  Consent: undefined;
  MotherProfile: undefined;
  ChildProfile: undefined;
  Concerns: { childId: string };
  PushPermission: { childId: string };
  TemperamentQuiz: { childId: string };
  TemperamentResult: { childId: string; tags: TemperamentTag[] };
  WelcomeAha: undefined;
  ConsentUpdate: { version: string; changeSummaryUk: string | null };
  Main: { opener?: string } | undefined;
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
      <Stack.Screen name="TemperamentQuiz" component={TemperamentQuizScreen} />
      <Stack.Screen name="TemperamentResult" component={TemperamentResultScreen} />
      <Stack.Screen name="WelcomeAha" component={WelcomeAhaScreen} />
      <Stack.Screen name="ConsentUpdate" component={ConsentUpdateScreen} />
      <Stack.Screen name="Main" component={MainScreen} />
    </Stack.Navigator>
  );
}
