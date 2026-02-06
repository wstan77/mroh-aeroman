import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { TestWrapper } from '../../tests/utils';

import MultipleMonthPicker from './multiple-month-picker';

const mockSetCurrentDate = vi.fn();

vi.mock('@microsoft/applicationinsights-web', () => ({
  ApplicationInsights: class {
    loadAppInsights = vi.fn();
    trackPageView = vi.fn();
    trackEvent = vi.fn();
    trackException = vi.fn();
    trackTrace = vi.fn();
    startTrackEvent = vi.fn();
    stopTrackEvent = vi.fn();
    flush = vi.fn();
    addTelemetryInitializer = vi.fn();
  },
}));

describe('MultipleMonthPicker Component', () => {
  it('renders correctly with default props', () => {
    render(
      <TestWrapper>
        <MultipleMonthPicker months={12} setCurrentDate={mockSetCurrentDate} />
      </TestWrapper>,
    );

    const input = screen.getByText('2025, Jan - 2025, Dec');

    expect(input).toBeInTheDocument();
  });

  it('increments the month correctly when forward button is clicked', () => {
    render(
      <TestWrapper>
        <MultipleMonthPicker months={12} setCurrentDate={mockSetCurrentDate} />
      </TestWrapper>,
    );

    const forwardButton = screen.getByRole('button', { name: /forward/i });

    fireEvent.click(forwardButton);

    expect(screen.getByText('2026, Jan - 2026, Dec')).toBeInTheDocument();
  });

  it('decrements the month correctly when backward button is clicked', () => {
    render(
      <TestWrapper>
        <MultipleMonthPicker months={12} setCurrentDate={mockSetCurrentDate} />
      </TestWrapper>,
    );

    const backwardButton = screen.getByRole('button', { name: /backward/i });

    fireEvent.click(backwardButton);

    expect(screen.getByText('2024, Jan - 2024, Dec')).toBeInTheDocument();
  });
});
