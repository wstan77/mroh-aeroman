import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TestWrapper } from '../../tests/utils';

import { useAuthStore } from './use-store';

import type { AuthenticationResult } from '@azure/msal-browser';

/* cspell:disable */
const accessToken = [
  'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9',
  'eyJpc3MiOiJ0ZXN0IiwiaWF0IjoxNjA1MTYxMjg1LCJleHAiOjE5MjA2OTQwODUsImF1ZCI6ImFwaSIsInN1YiI6InRlc3QifQ',
  'OpUt54_eL0i4TdNOzmmzjs8EL3_8YuD_5phrJmYBrmw',
];

function TestStore() {
  const { isLogged, setLogin } = useAuthStore();

  const onClick = () => {
    setLogin({
      accessToken: accessToken.join('.'),
    } as AuthenticationResult);
  };

  return (
    <div>
      <span>{`logged: ${JSON.stringify(isLogged)}`}</span>

      <button type="button" onClick={onClick}>
        LogIn
      </button>
    </div>
  );
}

describe('hooks/use-store', () => {
  it('should dispatch data and return the response', async () => {
    render(
      <TestWrapper>
        <TestStore />
      </TestWrapper>,
    );

    expect(screen.getByText('logged: false')).toBeInTheDocument();
    expect(screen.queryByText('logged: true')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /LogIn/i }));

    expect(screen.getByText('logged: true')).toBeInTheDocument();
  });
});
