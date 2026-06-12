import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { EmailScreen } from '@/screens/EmailScreen';
import * as authApi from '@/lib/authApi';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

function renderEmail() {
  const navigation = { navigate: jest.fn() };
  const utils = render(
    <SafeAreaProvider initialMetrics={metrics}>
      <EmailScreen navigation={navigation as never} route={{ key: 'e', name: 'Email' } as never} />
    </SafeAreaProvider>,
  );
  return { ...utils, navigation };
}

describe('EmailScreen', () => {
  afterEach(() => jest.restoreAllMocks());

  it('disables «Надіслати код» until the email is valid', () => {
    const { getByText } = renderEmail();
    // Button label present; pressing while empty should not call requestOtp.
    const spy = jest.spyOn(authApi, 'requestOtp');
    fireEvent.press(getByText('Надіслати код'));
    expect(spy).not.toHaveBeenCalled();
  });

  it('requests an OTP and navigates to Otp with the email on valid submit', async () => {
    const spy = jest.spyOn(authApi, 'requestOtp').mockResolvedValue(undefined);
    const { getByLabelText, getByText, navigation } = renderEmail();

    fireEvent.changeText(getByLabelText('Поле для email'), 'anna@example.com');
    fireEvent.press(getByText('Надіслати код'));

    await waitFor(() => expect(spy).toHaveBeenCalledWith('anna@example.com'));
    expect(navigation.navigate).toHaveBeenCalledWith('Otp', { email: 'anna@example.com' });
  });

  it('shows an error when the OTP request fails', async () => {
    jest.spyOn(authApi, 'requestOtp').mockRejectedValue(new Error('network'));
    const { getByLabelText, getByText, findByText, navigation } = renderEmail();

    fireEvent.changeText(getByLabelText('Поле для email'), 'anna@example.com');
    fireEvent.press(getByText('Надіслати код'));

    expect(await findByText(/Не вдалося надіслати код/)).toBeTruthy();
    expect(navigation.navigate).not.toHaveBeenCalled();
  });
});
