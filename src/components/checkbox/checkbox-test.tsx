import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { TestWrapper } from '../../tests/utils';

import Checkbox from './checkbox';

vi.mock('./checkbox-styles', () => ({
  default: vi.fn((props?: { variant?: string }) => `mocked-class-${props?.variant || 'default'}`),
}));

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

describe('Checkbox Component', () => {
  it('renders correctly with default props', () => {
    render(
      <TestWrapper>
        <Checkbox label="Default Checkbox" />
      </TestWrapper>,
    );

    expect(screen.getByLabelText('Default Checkbox')).toBeInTheDocument();
  });
});
