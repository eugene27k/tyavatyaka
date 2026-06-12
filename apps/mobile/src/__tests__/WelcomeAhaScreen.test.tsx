import { fireEvent, render } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { WelcomeAhaScreen } from '@/screens/WelcomeAhaScreen';
import { WELCOME_MESSAGE_STATIC, WELCOME_QUICK_REPLIES } from '@/data/welcomeMessageStatic';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

function renderScreen() {
  const navigation = { reset: jest.fn(), navigate: jest.fn() };
  const utils = render(
    <SafeAreaProvider initialMetrics={metrics}>
      <WelcomeAhaScreen
        navigation={navigation as never}
        route={{ key: 'w', name: 'WelcomeAha' } as never}
      />
    </SafeAreaProvider>,
  );
  return { ...utils, navigation };
}

describe('WelcomeAhaScreen (E1-S10 static stub)', () => {
  it('renders the static welcome message and all 3 quick-reply chips', () => {
    const { getByText } = renderScreen();
    expect(getByText(WELCOME_MESSAGE_STATIC)).toBeTruthy();
    for (const reply of WELCOME_QUICK_REPLIES) {
      expect(getByText(reply.label)).toBeTruthy();
    }
  });

  it('tapping a quick-reply enters the chat with that opener (reset to Main)', () => {
    const { getByText, navigation } = renderScreen();
    fireEvent.press(getByText('Розкажу про сон'));
    expect(navigation.reset).toHaveBeenCalledWith({
      index: 0,
      routes: [{ name: 'Main', params: { opener: 'Розкажу про сон' } }],
    });
  });

  it('shows the medical disclaimer (E1-S14 — first AI surface)', () => {
    const { getByText } = renderScreen();
    expect(getByText(/У надзвичайній ситуації телефонуй 116-123/)).toBeTruthy();
  });
});
