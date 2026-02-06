import { render, screen } from '@testing-library/react';
import i18n from 'i18next';
import { I18nextProvider } from 'react-i18next';
import { vi } from 'vitest';

import TestWrapper from 'tests/utils/test-wrapper';

import RevisionFilters from './revision-filters';

import type { OpCo } from 'types';

const mockOnSubmitFilters = vi.fn();

function renderWithProviders(ui: React.ReactNode) {
  return render(
    <TestWrapper>
      <I18nextProvider i18n={i18n}>{ui}</I18nextProvider>
    </TestWrapper>,
  );
}

const mockOpcosList: OpCo[] = [
  { id: '4545', opcoName: 'aeroman', logoBlobUrl: '', createdAt: new Date(), updatedAt: new Date() },
  { id: '4555', opcoName: 'Test', logoBlobUrl: '', createdAt: new Date(), updatedAt: new Date() },
];

describe('RevisionFilters Component', () => {
  beforeEach(() => {
    mockOnSubmitFilters.mockClear();
  });

  it('renders correctly and displays initial filters text', () => {
    renderWithProviders(<RevisionFilters onSubmitFilters={mockOnSubmitFilters} opcosList={mockOpcosList} />);

    expect(screen.getByText(/Filters/)).toBeInTheDocument();
  });

  it('calls onSubmitFilters with the correct initial data', () => {
    renderWithProviders(<RevisionFilters onSubmitFilters={mockOnSubmitFilters} opcosList={mockOpcosList} />);

    expect(mockOnSubmitFilters).toHaveBeenCalledWith({
      opCoId: '',
      revisionName: '',
      revisionCode: '',
      weekNumber: '',
      isOfficial: false,
      page: 1,
      pageSize: 6,
    });
  });
});
