import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { node } from '../../mocks';
import { TestWrapper } from '../../tests/utils';

import useReactMutate from './use-react-mutate';

import type { UseReactMutateOptions } from './use-react-mutate-types';

type Users = {
  id: number;
  name: string;
  email: string;
};

const sendButton = vi.fn();

function TestReactMutate(props: UseReactMutateOptions) {
  const { mutateAsync, response } = useReactMutate<Users[]>();

  const onSendClick = async () => {
    sendButton();

    await mutateAsync(props);
  };

  if (response?.error) {
    return <div>{response?.error?.message}</div>;
  }

  return (
    <div>
      <div>
        <span>name</span>

        <span>{response?.data?.[0].name}</span>
      </div>

      <div>
        <button type="button" onClick={onSendClick}>
          send
        </button>
      </div>
    </div>
  );
}

describe('hooks/use-react-query', () => {
  afterAll(() => node.close());
  afterEach(() => node.resetHandlers());
  beforeAll(() => node.listen({ onUnhandledRequest: 'bypass' }));

  it('should dispatch data and return the response', async () => {
    render(
      <TestWrapper>
        <TestReactMutate url="http://localhost/mroh-backend-hms/api/users" />
      </TestWrapper>,
    );

    expect(screen.queryByText('John Doe')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /send/i }));

    expect(sendButton).toHaveBeenCalled();
  });

  it('should return a error response on error url', async () => {
    render(
      <TestWrapper>
        <TestReactMutate url="http://localhost/mroh-backend-hms/api/error" />
      </TestWrapper>,
    );

    await userEvent.click(screen.getByRole('button', { name: /send/i }));

    expect(sendButton).toHaveBeenCalled();

    expect(screen.queryByText('John Doe')).not.toBeInTheDocument();
  });
});
