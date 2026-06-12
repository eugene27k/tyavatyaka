import { fireEvent, render } from '@testing-library/react-native';

import { SosButton } from '@/components/SosButton';
import { CRISIS_RESOURCES } from '@/data/crisisResources';

describe('SosButton (E4-S7 core)', () => {
  it('opens the crisis-resources sheet on press', () => {
    const { getByLabelText, queryByText, getByText } = render(<SosButton />);
    expect(queryByText(/Потрібна допомога/)).toBeNull();

    fireEvent.press(getByLabelText('SOS — екстрена допомога'));

    expect(getByText(/Потрібна допомога/)).toBeTruthy();
    expect(getByText(CRISIS_RESOURCES[0]!.name)).toBeTruthy();
  });
});
