import { render } from '@testing-library/react-native';

import { WelcomeScreen } from '@/screens/WelcomeScreen';

describe('WelcomeScreen', () => {
  it('renders the literal Тяватяка title (hardcoded UA, no i18n indirection)', () => {
    const { getByText } = render(<WelcomeScreen />);
    expect(getByText('Тяватяка')).toBeTruthy();
  });

  it('renders the foundation-in-progress subtitle', () => {
    const { getByText } = render(<WelcomeScreen />);
    expect(getByText(/Foundation у роботі/)).toBeTruthy();
  });

  it('renders the medical disclaimer (REG-17 baseline)', () => {
    const { getByText } = render(<WelcomeScreen />);
    expect(getByText(/не замінює лікаря або психотерапевта/)).toBeTruthy();
  });
});
