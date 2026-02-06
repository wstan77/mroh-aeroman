import { zodResolver } from '@hookform/resolvers/zod';
import { t } from 'i18next';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { FormDatePicker, Modal } from 'components';

import type { ModalOnOkProps } from 'components/modal/modal-types';

const closureSchema = z.object({
  closureDate: z
    .date({
      required_error: 'Closure date is required',
      invalid_type_error: 'Invalid date',
    })
    .nullable(),
});

type ClosureSchema = z.infer<typeof closureSchema>;

export type ClosureModalProps = {
  open: boolean;
  initialDate: Date | null;
  onSave: (date: Date | null) => void;
  onClose: () => void;
};

export function ClosureModal({ open, initialDate, onSave, onClose }: ClosureModalProps) {
  const { control, handleSubmit } = useForm<ClosureSchema>({
    resolver: zodResolver(closureSchema),
    mode: 'onChange',
    values: {
      closureDate: initialDate,
    },
  });

  const handleOk = ({ onSuccessCallback, onFailedCallback }: ModalOnOkProps) => {
    handleSubmit((data) => {
      if (data.closureDate === null) {
        onFailedCallback();

        return;
      }

      onSave(data.closureDate);
      onSuccessCallback();
      onClose();
    })();
  };

  return (
    <Modal
      shouldReRender
      role="dialog"
      aria-labelledby="Edit revision settings"
      variant="window"
      className="w-full max-w-[710px]"
      open={open}
      title={t('pages.dynamic-view.closure-modal.title')}
      subTitle={t('pages.dynamic-view.closure-modal.subtitle')}
      okButtonContent={t('pages.dynamic-view.closure-modal.buttons.save')}
      cancelButtonContent={t('pages.dynamic-view.closure-modal.buttons.cancel')}
      onOk={handleOk}
      onCancel={onClose}>
      <div className="text-start">
        <h6 className="mb-2 text-[18px] font-semibold text-[#272F3B]">{t('pages.dynamic-view.closure-modal.heading')}</h6>

        <p className="mb-2 text-[#272F3B]">{t('pages.dynamic-view.closure-modal.text1')}</p>

        <p className="mb-2 text-[#272F3B]">
          <span className="mr-1 font-semibold">{t('pages.dynamic-view.closure-modal.example')}</span>

          {t('pages.dynamic-view.closure-modal.text2')}
        </p>

        <div className="w-[305px]">
          <FormDatePicker controller={{ control, name: 'closureDate' }} popoverProps={{ zIndex: 350 }} />
        </div>
      </div>
    </Modal>
  );
}
