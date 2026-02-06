import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

import OpcoList from './opco-list';

describe('OpcoList', () => {
  const handleOpcosMock = vi.fn();

  const options = [
    { id: '4545', opcoName: 'Option 1', logoBlobUrl: '', createdAt: new Date(), updatedAt: new Date() },
    { id: '4555', opcoName: 'Option 2', logoBlobUrl: '', createdAt: new Date(), updatedAt: new Date() },
    { id: '5', opcoName: 'Option 3', logoBlobUrl: '', createdAt: new Date(), updatedAt: new Date() },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render all options as checkboxes', () => {
    render(<OpcoList selectedOpcos={['1']} handleOpcos={handleOpcosMock} options={options} />);

    for (const option of options) {
      expect(screen.getByLabelText(option.opcoName)).toBeInTheDocument();
    }
  });

  it('should check the checkbox if the option is selected', () => {
    render(<OpcoList selectedOpcos={['1', '3']} handleOpcos={handleOpcosMock} options={options} />);

    expect(screen.getByLabelText('Option 1')).toBeChecked();
    expect(screen.getByLabelText('Option 2')).not.toBeChecked();
    expect(screen.getByLabelText('Option 3')).toBeChecked();
  });

  it('should call handleOpcos when a checkbox is clicked', () => {
    render(<OpcoList selectedOpcos={['1']} handleOpcos={handleOpcosMock} options={options} />);

    const option1Checkbox = screen.getByLabelText('Option 1');

    fireEvent.click(option1Checkbox);

    expect(handleOpcosMock).toHaveBeenCalledWith('1');
  });

  it('should not call handleOpcos when checkbox is clicked and already selected', () => {
    render(<OpcoList selectedOpcos={['1']} handleOpcos={handleOpcosMock} options={options} />);

    const option1Checkbox = screen.getByLabelText('Option 1');

    fireEvent.click(option1Checkbox);

    expect(handleOpcosMock).toHaveBeenCalledTimes(1);
  });
});
