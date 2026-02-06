import type { ForwardedRef } from 'react';

import { render, screen } from '@testing-library/react';
import dayjs from 'dayjs';

import withMemoization from './with-memoization';

type MockComponentProps = {
  value?: number;
};

function MockComponent(props: MockComponentProps, ref: ForwardedRef<HTMLDivElement>) {
  const { value } = props;

  return (
    <div ref={ref}>
      <div aria-label="title">Value:</div>

      <div aria-label="value">{value}</div>

      <div aria-label="date">{dayjs().valueOf()}</div>
    </div>
  );
}

describe('utils/with-memoization', () => {
  it('should render the component', () => {
    const ComponentWithMemoization = withMemoization({ Component: MockComponent });

    render(<ComponentWithMemoization />);

    expect(screen.getByLabelText('title')).toHaveTextContent('Value:');
  });

  it('should re render the component with same values', () => {
    const times = [];

    vi.useFakeTimers();

    const ComponentWithMemoization = withMemoization({ Component: MockComponent, shouldReRender: true });

    const { rerender } = render(<ComponentWithMemoization value={5} />);

    const time1 = screen.getByLabelText('date');

    times.push(time1.innerHTML);

    vi.advanceTimersByTime(10_000);

    rerender(<ComponentWithMemoization value={5} />);

    const time2 = screen.getByLabelText('date');

    times.push(time2.innerHTML);

    expect(times[0]).not.toBe(times[1]);
  });

  it('should re render the component with different values', () => {
    const values = [];

    const ComponentWithMemoization = withMemoization({ Component: MockComponent, watchedProps: ['value'] });

    const { rerender } = render(<ComponentWithMemoization value={0} />);

    const value = screen.getByLabelText('value');

    values.push(value.innerHTML);
    expect(value).toHaveTextContent('0');

    rerender(<ComponentWithMemoization value={6} />);

    const newValue = screen.getByLabelText('value');

    values.push(newValue.innerHTML);
    expect(newValue).toHaveTextContent('6');

    expect(values[0]).not.toBe(values[1]);
  });

  it('should re render the component with custom function', () => {
    const times = [];
    const shouldReRender = vi.fn(() => true);

    vi.useFakeTimers();

    const ComponentWithMemoization = withMemoization({ Component: MockComponent, shouldReRender });

    const { rerender } = render(<ComponentWithMemoization />);

    const time1 = screen.getByLabelText('date');

    times.push(time1.innerHTML);

    vi.advanceTimersByTime(10_000);

    rerender(<ComponentWithMemoization />);

    const time2 = screen.getByLabelText('date');

    times.push(time2.innerHTML);

    expect(times[0]).not.toBe(times[1]);
    expect(shouldReRender).toHaveBeenCalledTimes(1);
  });

  it('should not re render the component with same values', () => {
    const ComponentWithMemoization = withMemoization({ Component: MockComponent, watchedProps: ['value'] });

    const { rerender } = render(<ComponentWithMemoization />);

    const view = rerender(<ComponentWithMemoization value={5} />);

    expect(view).toBe(rerender(<ComponentWithMemoization value={5} />));
  });

  it('should not re render the component with different values', () => {
    const values = [];

    const ComponentWithMemoization = withMemoization({ Component: MockComponent, shouldReRender: false });

    const { rerender } = render(<ComponentWithMemoization value={0} />);

    const value = screen.getByLabelText('value');

    values.push(value.innerHTML);
    expect(value).toHaveTextContent('0');

    rerender(<ComponentWithMemoization value={6} />);

    const newValue = screen.getByLabelText('value');

    values.push(newValue.innerHTML);
    expect(newValue).toHaveTextContent('0');

    expect(values[0]).toBe(values[1]);
  });

  it('should not re render the component withot shouldReRender or watchedProps', () => {
    const values = [];

    const ComponentWithMemoization = withMemoization({ Component: MockComponent });

    const { rerender } = render(<ComponentWithMemoization value={0} />);

    const value = screen.getByLabelText('value');

    values.push(value.innerHTML);
    expect(value).toHaveTextContent('0');

    rerender(<ComponentWithMemoization value={6} />);

    const newValue = screen.getByLabelText('value');

    values.push(newValue.innerHTML);
    expect(newValue).toHaveTextContent('0');

    expect(values[0]).toBe(values[1]);
  });
});
