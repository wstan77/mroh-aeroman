import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import Chip from './chip';

describe('Chip component', () => {
  it('renders children correctly', () => {
    render(<Chip>Chip Content</Chip>);

    expect(screen.getByText('Chip Content')).toBeInTheDocument();
  });

  it('renders startAdornment and endAdornment correctly', () => {
    render(
      <Chip startAdornment={<span>Start</span>} endAdornment={<span>End</span>}>
        Chip Content
      </Chip>,
    );

    expect(screen.getByText('Start')).toBeInTheDocument();
    expect(screen.getByText('End')).toBeInTheDocument();
  });

  it('handles the onClick event correctly', () => {
    const handleClick = vi.fn();

    render(
      <Chip endAdornment={<span>End</span>} onClick={handleClick}>
        Chip Content
      </Chip>,
    );

    const buttonElement = screen.getByRole('button');

    fireEvent.click(buttonElement);

    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
