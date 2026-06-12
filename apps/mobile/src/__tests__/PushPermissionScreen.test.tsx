import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { PushPermissionScreen } from '@/screens/PushPermissionScreen';
import { requestPushPermissionAndToken } from '@/lib/push';
import { registerDevice } from '@/lib/devicesApi';

// Factory mocks (no automock) so the real push.ts — and thus expo-notifications —
// is never required in jest.
jest.mock('@/lib/push', () => ({ requestPushPermissionAndToken: jest.fn() }));
jest.mock('@/lib/devicesApi', () => ({ registerDevice: jest.fn() }));

const mockRequest = requestPushPermissionAndToken as jest.MockedFunction<
  typeof requestPushPermissionAndToken
>;
const mockRegister = registerDevice as jest.MockedFunction<typeof registerDevice>;

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

function renderScreen(childId = 'child-1') {
  const navigation = { reset: jest.fn(), navigate: jest.fn() };
  const utils = render(
    <SafeAreaProvider initialMetrics={metrics}>
      <PushPermissionScreen
        navigation={navigation as never}
        route={{ key: 'p', name: 'PushPermission', params: { childId } } as never}
      />
    </SafeAreaProvider>,
  );
  return { ...utils, navigation };
}

describe('PushPermissionScreen (E1-S8)', () => {
  afterEach(() => jest.clearAllMocks());

  it('registers the token and advances to the quiz when permission is granted', async () => {
    mockRequest.mockResolvedValue({
      granted: true,
      platform: 'ios',
      token: 'tok-123',
      canAskAgain: true,
    });
    mockRegister.mockResolvedValue(undefined);
    const { getByText, navigation } = renderScreen('abc');

    fireEvent.press(getByText('Дозволити нагадування'));

    await waitFor(() => expect(mockRegister).toHaveBeenCalledWith('tok-123', 'ios'));
    await waitFor(() =>
      expect(navigation.navigate).toHaveBeenCalledWith('TemperamentQuiz', { childId: 'abc' }),
    );
  });

  it('continues to the quiz without registering when permission is denied (can ask again)', async () => {
    mockRequest.mockResolvedValue({ granted: false, platform: 'android', canAskAgain: true });
    const { getByText, navigation } = renderScreen('abc');

    fireEvent.press(getByText('Дозволити нагадування'));

    await waitFor(() =>
      expect(navigation.navigate).toHaveBeenCalledWith('TemperamentQuiz', { childId: 'abc' }),
    );
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it('shows a Settings hint and stays put on permanent denial', async () => {
    mockRequest.mockResolvedValue({ granted: false, platform: 'ios', canAskAgain: false });
    const { getByText, findByText, navigation } = renderScreen();

    fireEvent.press(getByText('Дозволити нагадування'));

    expect(await findByText(/Налаштуваннях/)).toBeTruthy();
    expect(getByText('Відкрити Налаштування')).toBeTruthy();
    expect(navigation.navigate).not.toHaveBeenCalled();
  });

  it('«Поки що ні» skips straight to the quiz without touching push', () => {
    const { getByText, navigation } = renderScreen('abc');

    fireEvent.press(getByText('Поки що ні'));

    expect(navigation.navigate).toHaveBeenCalledWith('TemperamentQuiz', { childId: 'abc' });
    expect(mockRequest).not.toHaveBeenCalled();
  });
});
