import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { MotherProfileScreen } from '@/screens/MotherProfileScreen';
import * as profileApi from '@/lib/profileApi';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

function renderScreen() {
  const navigation = { reset: jest.fn(), navigate: jest.fn() };
  const utils = render(
    <SafeAreaProvider initialMetrics={metrics}>
      <MotherProfileScreen
        navigation={navigation as never}
        route={{ key: 'm', name: 'MotherProfile' } as never}
      />
    </SafeAreaProvider>,
  );
  return { ...utils, navigation };
}

describe('MotherProfileScreen (E1-S5)', () => {
  afterEach(() => jest.restoreAllMocks());

  it('keeps «Далі» disabled until a valid name is entered', () => {
    const spy = jest.spyOn(profileApi, 'updateMotherProfile').mockResolvedValue(undefined);
    const { getByText, getByLabelText } = renderScreen();

    fireEvent.press(getByText('Далі')); // disabled (empty) → no-op
    expect(spy).not.toHaveBeenCalled();

    fireEvent.changeText(getByLabelText('Поле для імені'), 'A'); // 1 char, still invalid
    fireEvent.press(getByText('Далі'));
    expect(spy).not.toHaveBeenCalled();
  });

  it('submits name only (city/age skipped) and resets to Main', async () => {
    const spy = jest.spyOn(profileApi, 'updateMotherProfile').mockResolvedValue(undefined);
    const { getByText, getByLabelText, navigation } = renderScreen();

    fireEvent.changeText(getByLabelText('Поле для імені'), 'Анна');
    fireEvent.press(getByText('Далі'));

    await waitFor(() =>
      expect(spy).toHaveBeenCalledWith({
        displayName: 'Анна',
        city: undefined,
        ageGroup: undefined,
      }),
    );
    await waitFor(() =>
      expect(navigation.reset).toHaveBeenCalledWith({ index: 0, routes: [{ name: 'Main' }] }),
    );
  });

  it('includes a selected age group and a chosen city in the payload', async () => {
    const spy = jest.spyOn(profileApi, 'updateMotherProfile').mockResolvedValue(undefined);
    const { getByText, getByLabelText, navigation } = renderScreen();

    fireEvent.changeText(getByLabelText('Поле для імені'), 'Оля');
    fireEvent.changeText(getByLabelText('Поле для міста'), 'Київ');
    fireEvent.press(getByLabelText('Вік 30-34'));
    fireEvent.press(getByText('Далі'));

    await waitFor(() =>
      expect(spy).toHaveBeenCalledWith({ displayName: 'Оля', city: 'Київ', ageGroup: '30-34' }),
    );
    expect(navigation.reset).toHaveBeenCalled();
  });

  it('surfaces an error and stays put when the API call fails', async () => {
    jest.spyOn(profileApi, 'updateMotherProfile').mockRejectedValue(new Error('network'));
    const { getByText, getByLabelText, findByText, navigation } = renderScreen();

    fireEvent.changeText(getByLabelText('Поле для імені'), 'Іра');
    fireEvent.press(getByText('Далі'));

    expect(await findByText(/Не вдалося зберегти/)).toBeTruthy();
    expect(navigation.reset).not.toHaveBeenCalled();
  });
});
