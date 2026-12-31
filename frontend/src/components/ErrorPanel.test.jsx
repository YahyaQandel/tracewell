import { render, screen } from '@testing-library/react';
import { ErrorPanel } from './ErrorPanel';

describe('ErrorPanel', () => {
  it('keeps an empty role=alert container in the accessibility tree before the first error', () => {
    render(<ErrorPanel id="p" message={null} counter={0} />);
    const panel = screen.getByRole('alert');
    expect(panel).toBeInTheDocument();
    expect(panel).not.toHaveAttribute('hidden');
    expect(panel).toBeEmptyDOMElement();
  });

  it('the same container receives the message (live region is not remounted)', () => {
    const { rerender } = render(<ErrorPanel id="p" message={null} counter={0} />);
    const before = screen.getByRole('alert');
    rerender(<ErrorPanel id="p" message="Boom." counter={1} />);
    expect(screen.getByRole('alert')).toBe(before);
    expect(before).toHaveTextContent('Boom.');
    expect(before).not.toHaveAttribute('hidden');
  });
});
