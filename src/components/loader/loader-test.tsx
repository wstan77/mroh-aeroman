import { render, screen } from '@testing-library/react';

// Update the import path to the correct relative location, for example:
import { TestWrapper } from '../../tests/utils';
// Or create 'src/tests/utils.tsx' if it does not exist.

import Loader from './loader';

describe('components/loader', () => {
  it('renders without crashing', () => {
    render(
      <TestWrapper>
        <Loader />
      </TestWrapper>,
    );

    const svg = screen.getByRole('img');

    expect(svg).toBeInTheDocument();
    expect(svg.childNodes).toHaveLength(1);
  });

  it('renders the value correctly', () => {
    render(
      <TestWrapper>
        <Loader value={75} suffix="%" />
      </TestWrapper>,
    );

    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  it('renders circular variant correctly', () => {
    render(
      <TestWrapper>
        <Loader variant="circular" />
      </TestWrapper>,
    );

    const svg = screen.getByRole('img');

    expect(svg.childNodes).toHaveLength(2);
  });

  it('renders custom color correctly', () => {
    render(
      <TestWrapper>
        <Loader className="stroke-yellow-500" />
      </TestWrapper>,
    );

    const img = screen.getByRole('img');
    // eslint-disable-next-line testing-library/no-node-access
    const wrapper = img.parentElement as HTMLElement;

    expect(wrapper).toHaveClass('stroke-yellow-500');
  });

  it('renders custom size correctly', () => {
    render(
      <TestWrapper>
        <Loader size={50} />
      </TestWrapper>,
    );

    const svg = screen.getByRole('img');

    expect(svg).toHaveStyle({
      width: '50px',
      height: '50px',
    });
  });

  it('renders layout variant correctly', () => {
    render(
      <TestWrapper>
        <Loader layout />
      </TestWrapper>,
    );

    const { parentNode } = screen.getByRole('img');

    expect(parentNode).toHaveClass('absolute inset-0 h-dvh w-dvw');
  });

  it('renders absolute variant correctly', () => {
    render(
      <TestWrapper>
        <Loader absolute />
      </TestWrapper>,
    );

    const { parentNode } = screen.getByRole('img');

    expect(parentNode).toHaveClass('absolute');
  });

  it('renders fullSize variant correctly', () => {
    render(
      <TestWrapper>
        <Loader fullSize />
      </TestWrapper>,
    );

    const svg = screen.getByRole('img');
    // eslint-disable-next-line testing-library/no-node-access
    const wrapper = svg.parentElement as HTMLElement;

    expect(wrapper).toHaveClass('size-full');
  });

  it('renders blurBackdrop variant correctly', () => {
    render(
      <TestWrapper>
        <Loader blurBackdrop />
      </TestWrapper>,
    );

    const { parentNode } = screen.getByRole('img');

    expect(parentNode).toHaveClass('backdrop-blur');
  });
});
