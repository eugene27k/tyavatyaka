import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { MainScreen } from '@/screens/MainScreen';
import { WELCOME_MESSAGE_STATIC } from '@/data/welcomeMessageStatic';
import * as chatApi from '@/lib/chatApi';

jest.mock('@/lib/chatApi', () => ({ sendMessage: jest.fn() }));
const mockSend = chatApi.sendMessage as jest.MockedFunction<typeof chatApi.sendMessage>;

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

function renderChat(params?: { opener?: string }) {
  const navigation = { navigate: jest.fn(), reset: jest.fn() };
  return render(
    <SafeAreaProvider initialMetrics={metrics}>
      <MainScreen
        navigation={navigation as never}
        route={{ key: 'm', name: 'Main', params } as never}
      />
    </SafeAreaProvider>,
  );
}

describe('MainScreen chat (E2-S1/S2/S3)', () => {
  afterEach(() => jest.clearAllMocks());

  it('seeds the conversation with the welcome message', () => {
    const { getByText } = renderChat();
    expect(getByText(WELCOME_MESSAGE_STATIC)).toBeTruthy();
  });

  it('sends a message and shows the user turn + AI reply', async () => {
    mockSend.mockResolvedValue({
      conversationId: 'c1',
      userMessage: { id: 'u1', role: 'user', content: 'малюк не спить' },
      aiMessage: { id: 'a1', role: 'assistant', content: 'Сон — це справді виснажливо.' },
    });
    const { getByLabelText, getByText } = renderChat();

    fireEvent.changeText(getByLabelText('Поле для повідомлення'), 'малюк не спить');
    fireEvent.press(getByLabelText('Надіслати'));

    expect(getByText('малюк не спить')).toBeTruthy(); // optimistic
    await waitFor(() => expect(mockSend).toHaveBeenCalledWith('малюк не спить', 'new'));
    await waitFor(() => expect(getByText('Сон — це справді виснажливо.')).toBeTruthy());
  });

  it('uses the returned conversation id on the next send', async () => {
    mockSend.mockResolvedValue({
      conversationId: 'conv-9',
      userMessage: { id: 'u1', role: 'user', content: 'перше' },
      aiMessage: { id: 'a1', role: 'assistant', content: 'відповідь' },
    });
    const { getByLabelText } = renderChat();

    fireEvent.changeText(getByLabelText('Поле для повідомлення'), 'перше');
    fireEvent.press(getByLabelText('Надіслати'));
    await waitFor(() => expect(mockSend).toHaveBeenCalledWith('перше', 'new'));

    fireEvent.changeText(getByLabelText('Поле для повідомлення'), 'друге');
    fireEvent.press(getByLabelText('Надіслати'));
    await waitFor(() => expect(mockSend).toHaveBeenLastCalledWith('друге', 'conv-9'));
  });

  it('shows an error when the send fails', async () => {
    mockSend.mockRejectedValue(new Error('network'));
    const { getByLabelText, findByText } = renderChat();

    fireEvent.changeText(getByLabelText('Поле для повідомлення'), 'привіт');
    fireEvent.press(getByLabelText('Надіслати'));

    expect(await findByText(/Не вдалося надіслати/)).toBeTruthy();
  });

  it('auto-sends the quick-reply opener from the aha screen', async () => {
    mockSend.mockResolvedValue({
      conversationId: 'c1',
      userMessage: { id: 'u1', role: 'user', content: 'Розкажу про сон' },
      aiMessage: { id: 'a1', role: 'assistant', content: 'Сон — це справді виснажливо.' },
    });
    renderChat({ opener: 'Розкажу про сон' });
    await waitFor(() => expect(mockSend).toHaveBeenCalledWith('Розкажу про сон', 'new'));
  });
});
