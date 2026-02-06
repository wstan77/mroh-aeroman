import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import SearchRevision from './search-revision';

import type { Revision } from 'types/api';

const mockRevisions: Revision[] = [
  {
    revisionName: 'Revision 1',
    revisionCode: '',
    opCoId: '',
    fromRevision: null,
    revisionType: '',
    year: 0,
    week: 0,
    comment: '',
    baseline: new Date(),
    closure: new Date(),
    dateUploaded: new Date(),
    lastUpdated: new Date(),
    createdBy: '',
    lastEditedBy: '',
    official: false,
    revisionId: '1231-87441213123-45123123',
    createdByName: 'User 1',
    isOfficialName: 'No',
    revisionTypeName: 'Type A',
  },
  {
    revisionName: 'Revision 2',
    revisionCode: '',
    opCoId: '',
    fromRevision: null,
    revisionType: '',
    year: 0,
    week: 0,
    comment: '',
    baseline: new Date(),
    closure: new Date(),
    dateUploaded: new Date(),
    lastUpdated: new Date(),
    createdBy: '',
    lastEditedBy: '',
    official: false,
    revisionId: '1231-45551231-q3w41234',
    createdByName: 'User 2',
    isOfficialName: 'No',
    revisionTypeName: 'Type B',
  },
  {
    revisionName: 'Revision 3',
    revisionCode: '',
    opCoId: '',
    fromRevision: null,
    revisionType: '',
    year: 0,
    week: 0,
    comment: '',
    baseline: new Date(),
    closure: new Date(),
    dateUploaded: new Date(),
    lastUpdated: new Date(),
    createdBy: '',
    lastEditedBy: '',
    official: false,
    revisionId: '1231-as12421321-25566123',
    createdByName: 'User 3',
    isOfficialName: 'No',
    revisionTypeName: 'Type C',
  },
];

describe('searchRevision', () => {
  it('renders search Revision correctly', () => {
    render(<SearchRevision searchValue="" setSearchValue={vi.fn()} debouncedRequest={vi.fn()} items={mockRevisions} />);

    expect(screen.getByPlaceholderText('Search revisions')).toBeInTheDocument();
  });

  it('displays search results when typing', () => {
    const setSearchValue = vi.fn();

    render(
      <SearchRevision searchValue="Rev" setSearchValue={setSearchValue} debouncedRequest={vi.fn()} items={mockRevisions} />,
    );

    fireEvent.change(screen.getByPlaceholderText('Search revisions'), { target: { value: 'Rev' } });
    expect(screen.getByText('Revision 1')).toBeInTheDocument();
    expect(screen.getByText('Revision 2')).toBeInTheDocument();
  });

  it('clears the search input when the clear button is clicked', () => {
    const setSearchValue = vi.fn();

    render(
      <SearchRevision searchValue="Rev" setSearchValue={setSearchValue} debouncedRequest={vi.fn()} items={mockRevisions} />,
    );

    fireEvent.click(screen.getByRole('button', { name: /clear/i }));
    expect(setSearchValue).toHaveBeenCalledWith('');
  });

  it('disables the "Go to revision" button when no revision is selected', () => {
    render(<SearchRevision searchValue="" setSearchValue={vi.fn()} debouncedRequest={vi.fn()} items={mockRevisions} />);

    expect(screen.getByRole('button', { name: /go to revision/i })).toBeDisabled();
  });

  it('enables the "Go to revision" button when a revision is selected', () => {
    const setSearchValue = vi.fn();

    render(
      <SearchRevision
        searchValue="Revision 1"
        setSearchValue={setSearchValue}
        debouncedRequest={vi.fn()}
        items={mockRevisions}
      />,
    );

    fireEvent.click(screen.getByText('Revision 1'));
    expect(screen.getByRole('button', { name: /go to revision/i })).toBeEnabled();
  });
});
