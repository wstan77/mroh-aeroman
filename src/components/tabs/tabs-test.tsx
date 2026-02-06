import { fireEvent, render, screen } from '@testing-library/react';

import { TestWrapper } from '../../tests/utils';

import Tabs from './tabs';

import type { TabProps } from './tabs-types';

describe('Tabs Component', () => {
  const defaultProps: TabProps = {
    defaultValue: 'tab1',
    tabs: [
      { id: 'tab1', title: 'Tab 1', content: 'Content 1' },
      { id: 'tab2', title: 'Tab 2', content: 'Content 2' },
      { id: 'tab3', title: 'Tab 3', content: 'Content 3' },
    ],
  };

  it('renders all tabs correctly', () => {
    render(
      <TestWrapper>
        <Tabs {...defaultProps} />
      </TestWrapper>,
    );

    expect(screen.getByText('Tab 1')).toBeInTheDocument();
    expect(screen.getByText('Tab 2')).toBeInTheDocument();
    expect(screen.getByText('Tab 3')).toBeInTheDocument();
  });

  it('displays the correct content for the default tab', () => {
    render(
      <TestWrapper>
        <Tabs {...defaultProps} />
      </TestWrapper>,
    );

    expect(screen.getByText('Content 1')).toBeInTheDocument();

    expect(screen.queryByText('Content 2')).not.toBeInTheDocument();
    expect(screen.queryByText('Content 3')).not.toBeInTheDocument();
  });

  it('switches content when a tab is clicked', () => {
    render(
      <TestWrapper>
        <Tabs {...defaultProps} />
      </TestWrapper>,
    );

    fireEvent.click(screen.getByText('Tab 2'));

    expect(screen.getByText('Content 2')).toBeInTheDocument();

    expect(screen.queryByText('Content 1')).not.toBeInTheDocument();
  });
});
