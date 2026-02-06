import { useEffect } from 'react';

function useLockBackButton(active: boolean) {
  useEffect(() => {
    if (!active) {
      return;
    }

    const handlePopState = () => {
      window.history.go(1);
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [active]);
}

export default useLockBackButton;
