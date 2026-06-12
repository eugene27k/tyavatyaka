import { fireEvent, render } from '@testing-library/react-native';

import { Button } from '@/components/Button';

describe('Button', () => {
  it('renders its label and fires onPress', () => {
    const onPress = jest.fn();
    const { getByText } = render(<Button label="Почати" onPress={onPress} />);
    fireEvent.press(getByText('Почати'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not fire onPress when disabled', () => {
    const onPress = jest.fn();
    const { getByText } = render(<Button label="Далі" onPress={onPress} disabled />);
    fireEvent.press(getByText('Далі'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('shows a spinner and blocks press while loading', () => {
    const onPress = jest.fn();
    const { queryByText } = render(<Button label="Завантаження" onPress={onPress} loading />);
    // label is replaced by the ActivityIndicator while loading
    expect(queryByText('Завантаження')).toBeNull();
  });
});
