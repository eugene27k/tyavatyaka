import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ConcernsScreen } from '@/screens/ConcernsScreen';
import * as childrenApi from '@/lib/childrenApi';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

function renderScreen(childId = 'child-1') {
  const navigation = { reset: jest.fn(), navigate: jest.fn() };
  const utils = render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ConcernsScreen
        navigation={navigation as never}
        route={{ key: 'c', name: 'Concerns', params: { childId } } as never}
      />
    </SafeAreaProvider>,
  );
  return { ...utils, navigation };
}

describe('ConcernsScreen (E1-S7)', () => {
  afterEach(() => jest.restoreAllMocks());

  it('keeps «Готово» disabled until at least one chip is selected', () => {
    const spy = jest.spyOn(childrenApi, 'updateConcerns').mockResolvedValue(undefined);
    const { getByText } = renderScreen();

    fireEvent.press(getByText('Готово')); // disabled → no-op
    expect(spy).not.toHaveBeenCalled();
  });

  it('saves selected concerns in canonical order and advances to PushPermission', async () => {
    const spy = jest.spyOn(childrenApi, 'updateConcerns').mockResolvedValue(undefined);
    const { getByText, getByLabelText, navigation } = renderScreen('abc');

    // Tap out of canonical order; payload must come back in option order.
    fireEvent.press(getByLabelText('Розвиток та мова')); // development
    fireEvent.press(getByLabelText('Сон малюка')); // sleep
    fireEvent.press(getByText('Готово'));

    await waitFor(() => expect(spy).toHaveBeenCalledWith('abc', ['sleep', 'development']));
    await waitFor(() =>
      expect(navigation.navigate).toHaveBeenCalledWith('PushPermission', { childId: 'abc' }),
    );
  });

  it('toggles a chip off when tapped twice', async () => {
    const spy = jest.spyOn(childrenApi, 'updateConcerns').mockResolvedValue(undefined);
    const { getByText, getByLabelText } = renderScreen('abc');

    fireEvent.press(getByLabelText('Сон малюка'));
    fireEvent.press(getByLabelText('Війна та безпека'));
    fireEvent.press(getByLabelText('Сон малюка')); // toggle sleep back off
    fireEvent.press(getByText('Готово'));

    await waitFor(() => expect(spy).toHaveBeenCalledWith('abc', ['war_safety']));
  });

  it('surfaces an error and stays put when the API call fails', async () => {
    jest.spyOn(childrenApi, 'updateConcerns').mockRejectedValue(new Error('network'));
    const { getByText, getByLabelText, findByText, navigation } = renderScreen();

    fireEvent.press(getByLabelText('Мої емоції / вигорання'));
    fireEvent.press(getByText('Готово'));

    expect(await findByText(/Не вдалося зберегти/)).toBeTruthy();
    expect(navigation.reset).not.toHaveBeenCalled();
  });
});
