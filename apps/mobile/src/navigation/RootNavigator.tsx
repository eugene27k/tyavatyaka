import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { MainScreen } from '@/screens/MainScreen';
import { OTPScreen } from '@/screens/OTPScreen';
import { WelcomeScreen } from '@/screens/WelcomeScreen';

/**
 * Root navigation stack for E0-S1.
 *
 * 3 placeholder screens: Welcome (initial), OTP, Main. No language picker —
 * E1-S2 deferred to Phase 3 per DEC-PRD-020 (UA-only MVP).
 *
 * Tab navigator and bottom-tab structure land in E2 / E5 once we have real screens.
 *
 * @see _bmad-output/planning-artifacts/epics/.../epics.md → E0-S1 AC #2
 */
export type RootStackParamList = {
  Welcome: undefined;
  OTP: undefined;
  Main: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator(): React.JSX.Element {
  return (
    <Stack.Navigator initialRouteName="Welcome" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="OTP" component={OTPScreen} />
      <Stack.Screen name="Main" component={MainScreen} />
    </Stack.Navigator>
  );
}
