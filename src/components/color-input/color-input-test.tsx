import { render, screen } from '@testing-library/react';

import { TestWrapper } from '../../tests/utils';

import ColorInput from './color-input';

describe('ColorInput component', () => {
  it('renders correctly with default props', () => {
    render(
      <TestWrapper>
        <ColorInput />
      </TestWrapper>,
    );

    expect(screen.getByPlaceholderText('pick a color')).toBeInTheDocument();
  });

  it('displays the correct placeholder text', () => {
    render(
      <TestWrapper>
        <ColorInput placeholder="select a color" />
      </TestWrapper>,
    );

    expect(screen.getByPlaceholderText('select a color')).toBeInTheDocument();
  });

  it('disallows input when disallowInput is true', () => {
    render(
      <TestWrapper>
        <ColorInput disallowInput />
      </TestWrapper>,
    );

    const inputElement = screen.getByPlaceholderText('pick a color');

    expect(inputElement).toHaveAttribute('readonly');
  });

  it('allows input when disallowInput is false', () => {
    render(
      <TestWrapper>
        <ColorInput disallowInput={false} />
      </TestWrapper>,
    );

    const inputElement = screen.getByPlaceholderText('pick a color');

    expect(inputElement).not.toHaveAttribute('readonly');
  });

  it('displays the correct value', () => {
    render(
      <TestWrapper>
        <ColorInput value="#ff0000" />
      </TestWrapper>,
    );

    const inputElement = screen.getByDisplayValue('#FF0000');

    expect(inputElement).toBeInTheDocument();
  });
});
