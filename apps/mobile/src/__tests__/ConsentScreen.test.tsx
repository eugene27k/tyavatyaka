import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ConsentScreen } from '@/screens/ConsentScreen';
import * as authApi from '@/lib/authApi';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

const REQUIRED_1 = 'Я погоджуюсь з Умовами користування та Політикою конфіденційності';
const REQUIRED_2 =
  'Я розумію, що Тяватяка — не лікар і не психотерапевт, і не замінює професійну медичну допомогу';

function renderConsent() {
  const navigation = { reset: jest.fn(), navigate: jest.fn() };
  const utils = render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ConsentScreen
        navigation={navigation as never}
        route={{ key: 'c', name: 'Consent' } as never}
      />
    </SafeAreaProvider>,
  );
  return { ...utils, navigation };
}

describe('ConsentScreen', () => {
  afterEach(() => jest.restoreAllMocks());

  it('keeps «Прийняти і продовжити» disabled until both required boxes are checked', () => {
    const spy = jest.spyOn(authApi, 'recordConsent').mockResolvedValue(undefined);
    const { getByText } = renderConsent();

    fireEvent.press(getByText('Прийняти і продовжити')); // disabled → no-op
    expect(spy).not.toHaveBeenCalled();

    fireEvent.press(getByText(REQUIRED_1)); // only one required checked
    fireEvent.press(getByText('Прийняти і продовжити'));
    expect(spy).not.toHaveBeenCalled();
  });

  it('records consent and resets to MotherProfile once both required boxes are checked', async () => {
    const spy = jest.spyOn(authApi, 'recordConsent').mockResolvedValue(undefined);
    const { getByText, navigation } = renderConsent();

    fireEvent.press(getByText(REQUIRED_1));
    fireEvent.press(getByText(REQUIRED_2));
    fireEvent.press(getByText('Прийняти і продовжити'));

    await waitFor(() =>
      expect(spy).toHaveBeenCalledWith({
        terms: true,
        medicalDisclaimer: true,
        marketingEmails: false,
      }),
    );
    await waitFor(() =>
      expect(navigation.reset).toHaveBeenCalledWith({
        index: 0,
        routes: [{ name: 'MotherProfile' }],
      }),
    );
  });

  it('«Не погоджуюсь» deletes the account and returns to Welcome', async () => {
    const del = jest.spyOn(authApi, 'deleteAccount').mockResolvedValue(undefined);
    const { getByText, navigation } = renderConsent();

    fireEvent.press(getByText('Не погоджуюсь → Видалити акаунт'));

    await waitFor(() => expect(del).toHaveBeenCalled());
    await waitFor(() =>
      expect(navigation.reset).toHaveBeenCalledWith({ index: 0, routes: [{ name: 'Welcome' }] }),
    );
  });
});
