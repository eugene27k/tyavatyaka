import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ConsentUpdateScreen } from '@/screens/ConsentUpdateScreen';
import * as authApi from '@/lib/authApi';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

function renderScreen(
  changeSummaryUk: string | null = '- Оновили розділ про дані\n- Додали контакти',
) {
  const navigation = { reset: jest.fn(), navigate: jest.fn() };
  const utils = render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ConsentUpdateScreen
        navigation={navigation as never}
        route={
          { key: 'cu', name: 'ConsentUpdate', params: { version: '2.0', changeSummaryUk } } as never
        }
      />
    </SafeAreaProvider>,
  );
  return { ...utils, navigation };
}

describe('ConsentUpdateScreen (E1-S13)', () => {
  afterEach(() => jest.restoreAllMocks());

  it('renders the title and change-summary bullets', () => {
    const { getByText } = renderScreen();
    expect(getByText('Ми оновили правила')).toBeTruthy();
    expect(getByText('Оновили розділ про дані')).toBeTruthy();
    expect(getByText('Додали контакти')).toBeTruthy();
  });

  it('«Прийняти» records consent at the current version and enters the app', async () => {
    const spy = jest.spyOn(authApi, 'recordConsent').mockResolvedValue(undefined);
    const { getByText, navigation } = renderScreen();

    fireEvent.press(getByText('Прийняти і продовжити'));

    // Marketing is intentionally omitted so the backend preserves the prior opt-in.
    await waitFor(() => expect(spy).toHaveBeenCalledWith({ terms: true, medicalDisclaimer: true }));
    await waitFor(() =>
      expect(navigation.reset).toHaveBeenCalledWith({ index: 0, routes: [{ name: 'Main' }] }),
    );
  });

  it('«Не приймаю» requires confirmation before deleting', async () => {
    const del = jest.spyOn(authApi, 'deleteAccount').mockResolvedValue(undefined);
    const { getByText, navigation } = renderScreen();

    fireEvent.press(getByText('Не приймаю → Видалити акаунт'));
    // Confirmation dialog now visible; nothing deleted yet.
    expect(getByText('Це видалить твій акаунт назавжди. Продовжити?')).toBeTruthy();
    expect(del).not.toHaveBeenCalled();

    fireEvent.press(getByText('Так, видалити'));
    await waitFor(() => expect(del).toHaveBeenCalled());
    await waitFor(() =>
      expect(navigation.reset).toHaveBeenCalledWith({ index: 0, routes: [{ name: 'Welcome' }] }),
    );
  });

  it('renders without bullets when there is no change summary', () => {
    const { getByText } = renderScreen(null);
    expect(getByText('Ми оновили правила')).toBeTruthy();
  });
});
