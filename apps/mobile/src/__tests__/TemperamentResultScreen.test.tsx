import { fireEvent, render } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { TemperamentResultScreen } from '@/screens/TemperamentResultScreen';
import { TEMPERAMENT_DESCRIPTIONS } from '@/data/temperamentDescriptions';
import type { TemperamentTag } from '@/lib/temperament';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

function renderScreen(tags: TemperamentTag[]) {
  const navigation = { reset: jest.fn(), navigate: jest.fn() };
  const utils = render(
    <SafeAreaProvider initialMetrics={metrics}>
      <TemperamentResultScreen
        navigation={navigation as never}
        route={{ key: 'r', name: 'TemperamentResult', params: { childId: 'k', tags } } as never}
      />
    </SafeAreaProvider>,
  );
  return { ...utils, navigation };
}

describe('TemperamentResultScreen (E1-S9 / E9-S3)', () => {
  it('renders a card (name + description) per tag', () => {
    const { getByText } = renderScreen(['sensitive', 'high-energy']);
    expect(getByText(TEMPERAMENT_DESCRIPTIONS.sensitive.name)).toBeTruthy();
    expect(getByText(TEMPERAMENT_DESCRIPTIONS.sensitive.description)).toBeTruthy();
    expect(getByText(TEMPERAMENT_DESCRIPTIONS['high-energy'].name)).toBeTruthy();
  });

  it('shows the incomplete-quiz message when there are no tags', () => {
    const { getByText } = renderScreen([]);
    expect(getByText(/Ми поки не зібрали достатньо відповідей/)).toBeTruthy();
  });

  it('«Зрозуміло, продовжити» enters the app (reset to Main)', () => {
    const { getByText, navigation } = renderScreen(['easy-adaptation']);
    fireEvent.press(getByText('Зрозуміло, продовжити'));
    expect(navigation.reset).toHaveBeenCalledWith({ index: 0, routes: [{ name: 'Main' }] });
  });
});
