import { fireEvent, render } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { WelcomeScreen } from '@/screens/WelcomeScreen';

// Minimal SafeAreaProvider metrics so SafeAreaView renders synchronously in tests.
const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

function renderWelcome(params?: { notice?: 'revoked' }) {
  const navigation = { navigate: jest.fn() };
  const utils = render(
    <SafeAreaProvider initialMetrics={metrics}>
      <WelcomeScreen
        navigation={navigation as never}
        route={{ key: 'w', name: 'Welcome', params } as never}
      />
    </SafeAreaProvider>,
  );
  return { ...utils, navigation };
}

describe('WelcomeScreen', () => {
  it('renders the value-proposition title (hardcoded UA)', () => {
    const { getByText } = renderWelcome();
    expect(getByText(/твоя 24\/7 підтримка у материнстві/)).toBeTruthy();
  });

  it('renders the subtitle and the medical disclaimer (REG-17)', () => {
    const { getByText } = renderWelcome();
    expect(getByText(/AI-помічниця для мам із дитиною 6–24 місяців/)).toBeTruthy();
    expect(getByText(/не замінює лікаря або психотерапевта/)).toBeTruthy();
  });

  it('«Почати» navigates to the signup (OTP) flow', () => {
    const { getByText, navigation } = renderWelcome();
    fireEvent.press(getByText('Почати'));
    expect(navigation.navigate).toHaveBeenCalledWith('Email');
  });

  it('«Увійти» link navigates to the login (OTP) flow', () => {
    const { getByText, navigation } = renderWelcome();
    fireEvent.press(getByText('Вже маю акаунт → Увійти'));
    expect(navigation.navigate).toHaveBeenCalledWith('Email');
  });

  it('shows the security banner after a revoked session, and not otherwise', () => {
    expect(renderWelcome().queryByText(/Сесію завершено з міркувань безпеки/)).toBeNull();
    expect(
      renderWelcome({ notice: 'revoked' }).getByText(/Сесію завершено з міркувань безпеки/),
    ).toBeTruthy();
  });
});
