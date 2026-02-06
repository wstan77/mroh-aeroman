import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { node } from '../../mocks';
import { TestWrapper } from '../../tests/utils';

import useReactQuery from './use-react-query';

import type { UseReactQueryProps } from './use-react-query-types';

type Users = {
  id: number;
  name: string;
  email: string;
};

const cancelButton = vi.fn();
const removeButton = vi.fn();
const resetButton = vi.fn();
const invalidateButton = vi.fn();
const stopAutoRefreshButton = vi.fn();
const resumeAutoRefreshButton = vi.fn();
const debouncedRequestButton = vi.fn();

function TestReactQuery(props: UseReactQueryProps<Users[], unknown>) {
  const { enabled = true, url } = props;

  const {
    response,
    status,
    invalidate,
    cancel,
    remove,
    reset,
    stopAutoRefresh,
    resumeAutoRefresh,
    debouncedRequest,
    // failureCount,
  } = useReactQuery<Users[]>(props);

  if (status === 'pending' && enabled) {
    return <div>Loading</div>;
  }

  const onCancelClick = () => {
    cancelButton();
    cancel();
  };

  const onRemoveClick = () => {
    removeButton();
    remove();
  };

  const onResetClick = () => {
    resetButton();
    reset();
  };

  const onInvalidateClick = () => {
    invalidateButton();
    invalidate();
  };

  const onStopRefreshIntervalClick = () => {
    stopAutoRefreshButton();
    stopAutoRefresh(() => undefined);
  };

  const onResumeRefreshIntervalClick = () => {
    resumeAutoRefreshButton();
    resumeAutoRefresh(() => undefined);
  };

  const onDebouncedRequestClick = () => {
    debouncedRequestButton();
    debouncedRequest({ time: 200, listener: url });

    setTimeout(() => {
      debouncedRequest({ time: 200, listener: url });
    }, 100);
  };

  return (
    <div>
      <div>
        <span>name</span>

        <span>{response?.data?.[0].name}</span>
      </div>

      <div>
        <button type="button" onClick={onInvalidateClick}>
          invalidate
        </button>

        <button type="button" onClick={onCancelClick}>
          cancel
        </button>

        <button type="button" onClick={onRemoveClick}>
          remove
        </button>

        <button type="button" onClick={onResetClick}>
          reset
        </button>

        <button type="button" onClick={onStopRefreshIntervalClick}>
          stop refresh interval
        </button>

        <button type="button" onClick={onResumeRefreshIntervalClick}>
          resume refresh interval
        </button>

        <button type="button" onClick={onDebouncedRequestClick}>
          debounced request
        </button>
      </div>
    </div>
  );
}

describe('hooks/use-react-query', () => {
  afterAll(() => node.close());
  afterEach(() => node.resetHandlers());
  beforeAll(() => node.listen({ onUnhandledRequest: 'bypass' }));

  it('should debounce requests', async () => {
    render(
      <TestWrapper>
        <TestReactQuery url="http://localhost/mroh-backend-hms/api/users" enabled={false} />
      </TestWrapper>,
    );

    expect(screen.queryByText('John Doe')).not.toBeInTheDocument();

    await userEvent.dblClick(screen.getByRole('button', { name: /debounced request/i }));

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    expect(debouncedRequestButton).toHaveBeenCalledTimes(2);
  });

  it('should fetch data and return the response', async () => {
    render(
      <TestWrapper>
        <TestReactQuery url="http://localhost/mroh-backend-hms/api/users" />
      </TestWrapper>,
    );

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });
  });

  it('should fetch data and return the response and reset data', async () => {
    render(
      <TestWrapper>
        <TestReactQuery url="http://localhost/mroh-backend-hms/api/users" />
      </TestWrapper>,
    );

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    await userEvent.click(screen.getByText('reset'));

    expect(resetButton).toHaveBeenCalled();

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });
  });

  it('should fetch data and return the response and cancel data', async () => {
    render(
      <TestWrapper>
        <TestReactQuery url="http://localhost/mroh-backend-hms/api/users" />
      </TestWrapper>,
    );

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    await userEvent.click(screen.getByText('cancel'));

    expect(resetButton).toHaveBeenCalled();

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });
  });

  it('should fetch data and return the response and remove data', async () => {
    render(
      <TestWrapper>
        <TestReactQuery url="http://localhost/mroh-backend-hms/api/users" />
      </TestWrapper>,
    );

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    await userEvent.click(screen.getByText('remove'));

    expect(resetButton).toHaveBeenCalled();

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });
  });

  it('should fetch data and return the response with search params', async () => {
    render(
      <TestWrapper>
        <TestReactQuery url="http://localhost/mroh-backend-hms/api/users" searchParams={{ random: 'home' }} />
      </TestWrapper>,
    );

    expect(screen.getByText('Loading')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });
  });

  it('should fetch data and return the response and after trigger invalidate', async () => {
    render(
      <TestWrapper>
        <TestReactQuery url="http://localhost/mroh-backend-hms/api/users" />
      </TestWrapper>,
    );

    expect(screen.getByText('Loading')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    await userEvent.click(screen.getByText('invalidate'));

    expect(invalidateButton).toHaveBeenCalled();
  });

  it('should fetch data and return the response with auto refresh', async () => {
    render(
      <TestWrapper>
        <TestReactQuery url="http://localhost/mroh-backend-hms/api/users" refetchInterval={10_000} />
      </TestWrapper>,
    );

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    await userEvent.click(screen.getByRole('button', { name: /stop refresh interval/i }));

    expect(stopAutoRefreshButton).toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: /resume refresh interval/i }));

    expect(resumeAutoRefreshButton).toHaveBeenCalled();
  });

  it('should return a empty response on empty url', () => {
    render(
      <TestWrapper>
        <TestReactQuery url="" />
      </TestWrapper>,
    );

    expect(screen.queryByText('John Doe')).not.toBeInTheDocument();
  });
});
