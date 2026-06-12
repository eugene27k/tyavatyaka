import { render } from '@testing-library/react-native';

import { Disclaimer, DISCLAIMER_COMPACT, DISCLAIMER_FULL } from '@/components/Disclaimer';

describe('Disclaimer (E1-S14 variants)', () => {
  it('renders the compact one-liner by default', () => {
    const { getByText } = render(<Disclaimer />);
    expect(getByText(DISCLAIMER_COMPACT)).toBeTruthy();
  });

  it('renders the full copy incl. the crisis line for the full variant', () => {
    const { getByText } = render(<Disclaimer variant="full" />);
    expect(getByText(DISCLAIMER_FULL)).toBeTruthy();
    expect(DISCLAIMER_FULL).toMatch(/116-123/);
  });

  it('renders the warning variant with the full crisis copy', () => {
    const { getByText } = render(<Disclaimer variant="warning" />);
    expect(getByText(DISCLAIMER_FULL)).toBeTruthy();
  });

  it('honors a copy override', () => {
    const { getByText } = render(<Disclaimer text="Custom" />);
    expect(getByText('Custom')).toBeTruthy();
  });
});
