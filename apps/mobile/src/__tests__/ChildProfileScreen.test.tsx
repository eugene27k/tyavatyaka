import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ChildProfileScreen } from '@/screens/ChildProfileScreen';
import * as childrenApi from '@/lib/childrenApi';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

// DOBs relative to the real "now" so the test is stable on any run date. Day 15
// avoids end-of-month edge effects.
function monthsAgo(months: number): { y: string; m: string; d: string } {
  const now = new Date();
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - months, 15));
  return { y: String(d.getUTCFullYear()), m: String(d.getUTCMonth() + 1), d: '15' };
}

function renderScreen() {
  const navigation = { reset: jest.fn(), navigate: jest.fn() };
  const utils = render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ChildProfileScreen
        navigation={navigation as never}
        route={{ key: 'c', name: 'ChildProfile' } as never}
      />
    </SafeAreaProvider>,
  );
  return { ...utils, navigation };
}

function fillDob(
  getByLabelText: (l: string) => unknown,
  parts: { y: string; m: string; d: string },
) {
  fireEvent.changeText(getByLabelText('День народження') as never, parts.d);
  fireEvent.changeText(getByLabelText('Місяць народження') as never, parts.m);
  fireEvent.changeText(getByLabelText('Рік народження') as never, parts.y);
}

describe('ChildProfileScreen (E1-S6)', () => {
  afterEach(() => jest.restoreAllMocks());

  it('keeps «Далі» disabled until name, DOB and gender are all set', () => {
    const spy = jest.spyOn(childrenApi, 'createChild');
    const { getByText, getByLabelText } = renderScreen();

    fireEvent.press(getByText('Далі'));
    expect(spy).not.toHaveBeenCalled();

    fireEvent.changeText(getByLabelText('Поле для імені малюка'), 'Тимко');
    fillDob(getByLabelText, monthsAgo(12)); // name + dob, no gender yet
    fireEvent.press(getByText('Далі'));
    expect(spy).not.toHaveBeenCalled();
  });

  it('saves an in-target child directly (no modal) and advances to Concerns', async () => {
    const spy = jest
      .spyOn(childrenApi, 'createChild')
      .mockResolvedValue({ id: 'c1', age_months: 12, out_of_target_age: false });
    const { getByText, getByLabelText, queryByText, navigation } = renderScreen();

    fireEvent.changeText(getByLabelText('Поле для імені малюка'), 'Тимко');
    fillDob(getByLabelText, monthsAgo(12));
    fireEvent.press(getByLabelText('Хлопчик'));
    fireEvent.press(getByText('Далі'));

    expect(queryByText(/Тяватяка зараз створена/)).toBeNull();
    await waitFor(() => expect(spy).toHaveBeenCalledTimes(1));
    await waitFor(() =>
      expect(navigation.navigate).toHaveBeenCalledWith('Concerns', { childId: 'c1' }),
    );
  });

  it('shows the out-of-target modal and saves only after «Так, продовжити»', async () => {
    const spy = jest
      .spyOn(childrenApi, 'createChild')
      .mockResolvedValue({ id: 'c2', age_months: 1, out_of_target_age: true });
    const { getByText, getByLabelText, navigation } = renderScreen();

    fireEvent.changeText(getByLabelText('Поле для імені малюка'), 'Немовля');
    fillDob(getByLabelText, monthsAgo(1)); // ~1 month → outside 4–28 band
    fireEvent.press(getByLabelText('Поки не скажу'));
    fireEvent.press(getByText('Далі'));

    expect(getByText(/Тяватяка зараз створена/)).toBeTruthy();
    expect(spy).not.toHaveBeenCalled();

    fireEvent.press(getByText('Так, продовжити'));
    await waitFor(() => expect(spy).toHaveBeenCalledTimes(1));
    await waitFor(() =>
      expect(navigation.navigate).toHaveBeenCalledWith('Concerns', { childId: 'c2' }),
    );
  });

  it('«Повернутись» dismisses the modal without saving', () => {
    const spy = jest.spyOn(childrenApi, 'createChild');
    const { getByText, getByLabelText, queryByText } = renderScreen();

    fireEvent.changeText(getByLabelText('Поле для імені малюка'), 'Немовля');
    fillDob(getByLabelText, monthsAgo(1));
    fireEvent.press(getByLabelText('Дівчинка'));
    fireEvent.press(getByText('Далі'));

    fireEvent.press(getByText('Повернутись'));
    expect(spy).not.toHaveBeenCalled();
    expect(queryByText(/Тяватяка зараз створена/)).toBeNull();
  });

  it('rejects a future date of birth with the UA error', async () => {
    const spy = jest.spyOn(childrenApi, 'createChild');
    const now = new Date();
    const { getByText, getByLabelText, findByText } = renderScreen();

    fireEvent.changeText(getByLabelText('Поле для імені малюка'), 'Майбутній');
    fillDob(getByLabelText, { y: String(now.getUTCFullYear() + 1), m: '6', d: '15' });
    fireEvent.press(getByLabelText('Хлопчик'));
    fireEvent.press(getByText('Далі'));

    expect(await findByText('Дата не може бути в майбутньому')).toBeTruthy();
    expect(spy).not.toHaveBeenCalled();
  });
});
