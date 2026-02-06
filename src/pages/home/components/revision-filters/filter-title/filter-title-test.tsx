import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

import FilterTitle from './filter-title';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

describe('FilterTitle', () => {
  const clearAllFiltersMock = vi.fn();

  it('should render filter title and clear button', () => {
    render(<FilterTitle disabledClearButton={false} clearAllFilters={clearAllFiltersMock} />);

    expect(screen.getByText('pages.home.filter-title')).toBeInTheDocument();

    const clearButton = screen.getByText('pages.home.clear-all');

    expect(clearButton).toBeInTheDocument();
  });

  it('should not disable the clear button when disabledClearButton is true', () => {
    render(<FilterTitle disabledClearButton clearAllFilters={clearAllFiltersMock} />);

    const clearButton = screen.getByText('pages.home.clear-all');

    expect(clearButton).toBeEnabled();
  });

  it('should call clearAllFilters when the button is clicked', () => {
    render(<FilterTitle disabledClearButton clearAllFilters={clearAllFiltersMock} />);

    const clearButton = screen.getByText('pages.home.clear-all');

    fireEvent.click(clearButton);

    expect(clearAllFiltersMock).toHaveBeenCalledTimes(1);
  });
});
