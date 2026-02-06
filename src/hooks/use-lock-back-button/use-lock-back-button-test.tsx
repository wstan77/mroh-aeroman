import { fireEvent, render } from '@testing-library/react';

import useLockBackButton from './use-lock-back-button';

function TestComponent({ active }: { active: boolean }) {
  useLockBackButton(active);

  return <div>Lock back button test</div>;
}

describe('hooks/useLockBackButton', () => {
  const originalGo = window.history.go;

  beforeEach(() => {
    vi.restoreAllMocks();
    window.history.go = originalGo;
  });

  it('should call history.go(1) when active and popstate is fired', () => {
    const goSpy = vi.spyOn(window.history, 'go').mockImplementation(() => {});

    render(<TestComponent active />);

    fireEvent.popState(window);

    expect(goSpy).toHaveBeenCalledTimes(1);
    expect(goSpy).toHaveBeenCalledWith(1);
  });

  it('should NOT call history.go when not active', () => {
    const goSpy = vi.spyOn(window.history, 'go').mockImplementation(() => {});

    render(<TestComponent active={false} />);

    fireEvent.popState(window);

    expect(goSpy).not.toHaveBeenCalled();
  });

  it('should remove listener when active changes from true to false', () => {
    const goSpy = vi.spyOn(window.history, 'go').mockImplementation(() => {});

    const { rerender, unmount } = render(<TestComponent active />);

    fireEvent.popState(window);
    expect(goSpy).toHaveBeenCalledTimes(1);

    rerender(<TestComponent active={false} />);

    fireEvent.popState(window);
    expect(goSpy).toHaveBeenCalledTimes(1);

    unmount();
    fireEvent.popState(window);
    expect(goSpy).toHaveBeenCalledTimes(1);
  });
});
