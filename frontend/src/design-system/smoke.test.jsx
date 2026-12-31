import { render } from '@testing-library/react';
import { StatusIcon } from './components/core/StatusIcon';
import { Icon } from './components/core/Icon';
import { Button } from './components/core/Button';

describe('design system smoke', () => {
  it('StatusIcon running renders a non-empty svg (lucide registered)', () => {
    const { container } = render(<StatusIcon status="running" />);
    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg.childElementCount).toBeGreaterThan(0);
  });
  it('Icon log-out and circle-x render children', () => {
    for (const name of ['log-out', 'circle-x']) {
      const { container } = render(<Icon name={name} />);
      expect(container.querySelector('svg').childElementCount).toBeGreaterThan(0);
    }
  });
  it('Button renders', () => {
    const { getByRole } = render(<Button>Hi</Button>);
    expect(getByRole('button', { name: 'Hi' })).toBeInTheDocument();
  });
});
