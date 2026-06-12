import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { TemperamentQuizScreen } from '@/screens/TemperamentQuizScreen';
import { TEMPERAMENT_QUIZ } from '@/data/temperamentQuiz';
import * as temperament from '@/lib/temperament';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

function renderScreen(childId = 'kid-1') {
  const navigation = { reset: jest.fn(), navigate: jest.fn() };
  const utils = render(
    <SafeAreaProvider initialMetrics={metrics}>
      <TemperamentQuizScreen
        navigation={navigation as never}
        route={{ key: 'q', name: 'TemperamentQuiz', params: { childId } } as never}
      />
    </SafeAreaProvider>,
  );
  return { ...utils, navigation };
}

/** Answer every question by pressing its first option. */
function answerAllFirstOption(getByText: (t: string) => unknown): void {
  for (const q of TEMPERAMENT_QUIZ) {
    fireEvent.press(getByText(q.options[0]!.label) as never);
  }
}

describe('TemperamentQuizScreen (E1-S9)', () => {
  afterEach(() => jest.restoreAllMocks());

  it('shows progress and advances through all questions', () => {
    const { getByText, queryByText } = renderScreen();
    expect(getByText(`1 з ${TEMPERAMENT_QUIZ.length}`)).toBeTruthy();
    expect(getByText(TEMPERAMENT_QUIZ[0]!.prompt)).toBeTruthy();

    // Answer Q1 → Q2 visible.
    fireEvent.press(getByText(TEMPERAMENT_QUIZ[0]!.options[0]!.label));
    expect(getByText(`2 з ${TEMPERAMENT_QUIZ.length}`)).toBeTruthy();
    expect(getByText(TEMPERAMENT_QUIZ[1]!.prompt)).toBeTruthy();
    expect(queryByText(TEMPERAMENT_QUIZ[0]!.prompt)).toBeNull();
  });

  it('«Назад» returns to the previous question', () => {
    const { getByText, queryByText } = renderScreen();
    fireEvent.press(getByText(TEMPERAMENT_QUIZ[0]!.options[1]!.label)); // → Q2
    expect(queryByText('Назад')).toBeTruthy();
    fireEvent.press(getByText('Назад'));
    expect(getByText(`1 з ${TEMPERAMENT_QUIZ.length}`)).toBeTruthy();
    expect(getByText(TEMPERAMENT_QUIZ[0]!.prompt)).toBeTruthy();
  });

  it('on the final answer, saves tags and navigates to the result', async () => {
    const spy = jest.spyOn(temperament, 'updateTemperament').mockResolvedValue(undefined);
    const { getByText, navigation } = renderScreen('kid-9');

    answerAllFirstOption(getByText);

    await waitFor(() => expect(spy).toHaveBeenCalledTimes(1));
    expect(spy.mock.calls[0]![0]).toBe('kid-9');
    const savedTags = spy.mock.calls[0]![1];
    await waitFor(() =>
      expect(navigation.navigate).toHaveBeenCalledWith('TemperamentResult', {
        childId: 'kid-9',
        tags: savedTags,
      }),
    );
  });

  it('surfaces an error and stays on the quiz when saving fails', async () => {
    jest.spyOn(temperament, 'updateTemperament').mockRejectedValue(new Error('network'));
    const { getByText, findByText, navigation } = renderScreen();

    answerAllFirstOption(getByText);

    expect(await findByText(/Не вдалося зберегти/)).toBeTruthy();
    expect(navigation.navigate).not.toHaveBeenCalled();
  });
});
