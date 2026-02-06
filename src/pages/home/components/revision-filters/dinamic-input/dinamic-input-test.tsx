import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

import DinamicInput from './dinamic-input';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

const mockActiveFilters = {
  opCoIds: [],
  revisionNames: [],
  revisionCodes: [],
  weekNumbers: '',
  isOfficial: false,
};

describe('DinamicInput', () => {
  const handleInputsMock = vi.fn();
  const currentInputsMock: string[] = [];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render input and list', () => {
    render(
      <DinamicInput
        handleInputs={handleInputsMock}
        currentInputs={currentInputsMock}
        placeholder="Add an item"
        type="revisionName"
        activeFilters={mockActiveFilters}
      />,
    );

    expect(screen.getByPlaceholderText('Add an item')).toBeInTheDocument();

    expect(screen.getByText('pages.home.enter-button')).toBeInTheDocument();
  });

  it('should update input value when typed', () => {
    render(
      <DinamicInput
        handleInputs={handleInputsMock}
        currentInputs={currentInputsMock}
        placeholder="Add an item"
        type="revisionName"
        activeFilters={mockActiveFilters}
      />,
    );

    const input = screen.getByPlaceholderText('Add an item');

    fireEvent.change(input, { target: { value: 'New item' } });

    expect(input).toHaveValue('New item');
  });

  it('should add item when Enter key is pressed', () => {
    render(
      <DinamicInput
        handleInputs={handleInputsMock}
        currentInputs={currentInputsMock}
        placeholder="Add an item"
        type="revisionName"
        activeFilters={mockActiveFilters}
      />,
    );

    const input = screen.getByPlaceholderText('Add an item');

    fireEvent.change(input, { target: { value: 'New item' } });

    const enterButton = screen.getByText('pages.home.enter-button');

    fireEvent.click(enterButton);

    expect(screen.getByText('New item')).toBeInTheDocument();
    expect(handleInputsMock).toHaveBeenCalledWith(['New item']);
  });

  it('should toggle checkbox when clicked', () => {
    render(
      <DinamicInput
        handleInputs={handleInputsMock}
        currentInputs={['item 1']}
        placeholder="Add an item"
        type="revisionName"
        activeFilters={mockActiveFilters}
      />,
    );

    const input = screen.getByPlaceholderText('Add an item');

    fireEvent.change(input, { target: { value: 'Item 2' } });

    const enterButton = screen.getByText('pages.home.enter-button');

    fireEvent.click(enterButton);

    const checkbox = screen.getByText('Item 2');

    fireEvent.click(checkbox);

    expect(checkbox).not.toBeChecked();
    expect(handleInputsMock).toHaveBeenCalledWith(['item 1', 'Item 2']);
  });

  it('should not add item if input is empty', () => {
    render(
      <DinamicInput
        handleInputs={handleInputsMock}
        currentInputs={currentInputsMock}
        placeholder="Add an item"
        type="revisionName"
        activeFilters={mockActiveFilters}
      />,
    );

    const input = screen.getByPlaceholderText('Add an item');

    fireEvent.change(input, { target: { value: '' } });

    const enterButton = screen.getByText('pages.home.enter-button');

    fireEvent.click(enterButton);

    expect(handleInputsMock).not.toHaveBeenCalled();
  });
});
