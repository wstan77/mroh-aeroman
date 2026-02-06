import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import FilterSummary from './filters-summary';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

vi.mock('components/chip', () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const opcoListMock = [
  { id: '4545', opcoName: 'Company A', logoBlobUrl: '', createdAt: new Date(), updatedAt: new Date() },
  { id: '4555', opcoName: 'Company B', logoBlobUrl: '', createdAt: new Date(), updatedAt: new Date() },
  { id: '5', opcoName: 'Company C', logoBlobUrl: '', createdAt: new Date(), updatedAt: new Date() },
];

describe('FilterSummary Component', () => {
  it('renders the component with filter data', () => {
    const mockData = {
      Company: {
        data: ['Company A', 'Company B'],
        onClear: vi.fn(),
      },
      'Revision Name': {
        data: ['Revision 1', 'Revision 2'],
        onClear: vi.fn(),
      },
      'Revision Code': {
        data: [],
        onClear: vi.fn(),
      },
      'Week Number': {
        data: ['Week 42'],
        onClear: vi.fn(),
      },
      'Official revision': {
        data: true,
        onClear: vi.fn(),
      },
    };

    render(<FilterSummary data={mockData} opcoList={opcoListMock} />);

    expect(screen.getByText('Company:')).toBeInTheDocument();
    expect(screen.getByText('Company A, Company B')).toBeInTheDocument();
    expect(screen.getByText('Revision Name:')).toBeInTheDocument();
    expect(screen.getByText('Revision 1, Revision 2')).toBeInTheDocument();
    expect(screen.getByText('Week:')).toBeInTheDocument();
    expect(screen.getByText('Week 42')).toBeInTheDocument();
    expect(screen.getByText('pages.home.type-of-revision:')).toBeInTheDocument();
    expect(screen.getByText('pages.home.revision-official')).toBeInTheDocument();
  });

  it('calls onClear when the close icon is clicked', () => {
    const mockOnClear = vi.fn();
    const mockData = {
      Company: {
        data: ['Company A'],
        onClear: mockOnClear,
      },
      'Official revision': {
        data: true,
        onClear: mockOnClear,
      },
      'Revision Name': {
        data: [],
        onClear: vi.fn(),
      },
      'Revision Code': {
        data: [],
        onClear: vi.fn(),
      },
      'Week Number': {
        data: [],
        onClear: vi.fn(),
      },
    };

    render(<FilterSummary data={mockData} opcoList={opcoListMock} />);

    const closeIcons = screen.getAllByTestId('close-icon');

    fireEvent.click(closeIcons[0]);

    expect(mockOnClear).toHaveBeenCalledWith([]);
  });

  it('does not render chips for empty fields or false boolean values', () => {
    const mockData = {
      Company: {
        data: [],
        onClear: vi.fn(),
      },
      'Official revision': {
        data: false,
        onClear: vi.fn(),
      },
      'Revision Name': {
        data: [],
        onClear: vi.fn(),
      },
      'Revision Code': {
        data: [],
        onClear: vi.fn(),
      },
      'Week Number': {
        data: [],
        onClear: vi.fn(),
      },
    };

    render(<FilterSummary data={mockData} opcoList={opcoListMock} />);

    expect(screen.queryByText('Company:')).not.toBeInTheDocument();
    expect(screen.queryByText('pages.home.type-of-revision:')).not.toBeInTheDocument();
  });
});
