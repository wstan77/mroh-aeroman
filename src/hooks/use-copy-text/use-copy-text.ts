import { useTranslation } from 'react-i18next';

import { useNotification } from 'hooks/use-notification';

function useCopyToClipboard() {
  const { notification } = useNotification();
  const { t } = useTranslation();

  const copyTextToClipboard = (text: string) => {
    navigator.clipboard
      .writeText(text)
      .then(() => notification({ variant: 'success', content: t('utils.notification.success'), autoCloseDuration: 3000 }))
      .catch((err) => {
        console.error('Failed to copy text: ', err);
      });
  };

  return { copyTextToClipboard };
}

export default useCopyToClipboard;
