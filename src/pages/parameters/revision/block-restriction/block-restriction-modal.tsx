import { useState } from 'react';
import type { MutableRefObject } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';
import { VscError } from 'react-icons/vsc';

import { FormDatePicker, FormInput, Modal } from 'components';
import Search from 'components/search';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import ENDPOINTS from 'constants/endpoints';
import { useModal, useNotification, useReactMutate } from 'hooks';
import { hasChanges } from 'utils';

import { blockRestrictionSchema } from './block-restriction-types';

import type { BlockRestrictionFormState, BlockRestrictionSchema } from './block-restriction-types';
import type { SelectOption } from 'components';
import type { ModalOnOkProps } from 'components/modal/modal-types';
import type { LineForParameters, LineSearch, UseState } from 'types';

type AircraftModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  invalidate: () => void;
  formState: BlockRestrictionFormState;
  revisionId: string;
  opcoId?: string;
  sessionId?: string;
  undoKindsRef?: MutableRefObject<string[]>;
  redoKindsRef?: MutableRefObject<string[]>;
};

function BlockRestrictionModal(props: AircraftModalProps) {
  const { open, setOpen, formState, invalidate, revisionId, opcoId, sessionId, undoKindsRef, redoKindsRef } = props;
  const { isNew, values, selectedBlockRestriction } = formState;
  const { modal: deleteErrorModal } = useModal();
  const [expandOnSelect, setExpandOnSelect] = useState(false);

  const [newSelectedLine, setNewSelectedLine] = useState<SelectOption<LineForParameters>>({
    name: selectedBlockRestriction?.lineName ?? '',
    value: selectedBlockRestriction?.lineId ?? '',
  });

  const { t } = useTranslation();

  const { control, trigger, getValues, reset } = useForm<BlockRestrictionSchema>({
    values,
    mode: 'onChange',
    resolver: zodResolver(blockRestrictionSchema),
  });

  const { mutate, isLoading } = useReactMutate();

  const { notification } = useNotification();

  const onSelectChange = (option: SelectOption<LineSearch>) => {
    const { value, name } = option;

    setNewSelectedLine({ value, name });
  };

  function handleOk({ onSuccessCallback }: { onSuccessCallback: () => void }) {
    onSuccessCallback();
  }

  const onSubmit = async ({ onFailedCallback, onSuccessCallback }: ModalOnOkProps) => {
    const isFormValid = await trigger();

    if (!isFormValid) {
      onFailedCallback();

      return;
    }

    onFailedCallback();

    const currentValues = getValues();

    if (!hasChanges<BlockRestrictionFormState['values']>(values, currentValues)) {
      notification({
        variant: 'info',
        content: t('utils.notification.record-already-exists'),
        autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
      });

      onFailedCallback();

      return;
    }

    mutate(
      {
        url: isNew
          ? ENDPOINTS.PARAMETERS.BLOCK_RESTRICTION.DATA
          : ENDPOINTS.PARAMETERS.BLOCK_RESTRICTION.BY_ID(formState.selectedBlockRestriction.blockRestrictionId),
        method: isNew ? 'POST' : 'PUT',
        headers: {
          'X-Session-ID': sessionId || '',
        },
        json: {
          ...getValues(),
          lineId: newSelectedLine.value,
          revisionId,
        },
      },
      {
        onSettled: (_, error) => {
          const data = error?.data;

          if (error?.data) {
            const message = Array.isArray(data?.message) ? data?.message.join(' ') : (data?.message ?? '');

            if (/associated with/i.test(message ?? '')) {
              deleteErrorModal({
                variant: 'info',
                logo: <VscError className="size-16 text-cardinal-700" />,
                title: t('texts.notifications.prevent-update-failed-to-delete-title'),
                subTitle: (
                  <Trans
                    i18nKey="texts.notifications.prevent-update-failed-to-delete-description"
                    values={{
                      parameter: 'Block Restriction',
                      module: 'Events',
                    }}
                  />
                ),
                onOk: handleOk,
              });

              onSuccessCallback();

              return;
            }

            const alreadyExists = error.data.message?.includes('already exists');
            const cannotCreate = error.data.error === 'BLOCK_RESTRICTION_EVENT_CONFLICT';

            const failedDuplicateKey = isNew
              ? 'texts.notifications.failed-to-create-duplicate'
              : 'texts.notifications.failed-to-edit-duplicate';

            const failedKey = isNew ? 'texts.notifications.failed-to-create' : 'texts.notifications.failed-to-edit';

            let i18nKey:
              | 'texts.notifications.cannot-create-block-restriction'
              | 'texts.notifications.failed-to-create-duplicate'
              | 'texts.notifications.failed-to-edit-duplicate'
              | 'texts.notifications.failed-to-create'
              | 'texts.notifications.failed-to-edit';

            if (alreadyExists) {
              i18nKey = failedDuplicateKey as typeof i18nKey;
            } else if (cannotCreate) {
              i18nKey = 'texts.notifications.cannot-create-block-restriction';
            } else {
              i18nKey = failedKey as typeof i18nKey;
            }

            notification({
              variant: 'error',
              content: (
                <Trans
                  i18nKey={i18nKey}
                  values={{
                    type: t('pages.parameters.block-restriction-parameters.title'),
                    name: isNew ? newSelectedLine.name : selectedBlockRestriction?.lineName,
                  }}
                />
              ),
              autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
            });

            if (undoKindsRef && redoKindsRef && undoKindsRef.current && redoKindsRef.current) {
              undoKindsRef.current.push(t('pages.parameters.block-restriction-parameters.title'));
              redoKindsRef.current = [];
            }

            onFailedCallback();
          } else {
            notification({
              variant: 'success',
              content: (
                <Trans
                  i18nKey={isNew ? 'texts.notifications.created-successfully' : 'texts.notifications.updated-successfully'}
                  values={{
                    type: t('pages.parameters.block-restriction-parameters.title'),
                    name: isNew ? newSelectedLine.name : selectedBlockRestriction?.lineName,
                  }}
                />
              ),
              autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
            });

            onSuccessCallback();
            invalidate();
          }
        },
      },
    );
  };

  const onClosed = () => {
    setOpen(false);
    reset();
  };

  return (
    <Modal
      shouldReRender
      variant="windowWithNoOverflow"
      footerStyle={expandOnSelect ? 'pt-40' : ''}
      title={
        isNew
          ? t('pages.parameters.block-restriction-parameters.edit-modal-title-new')
          : t('pages.parameters.block-restriction-parameters.edit-modal-title')
      }
      subTitle={t('pages.parameters.block-restriction-parameters.edit-modal-title-subtitle')}
      open={open}
      setOpen={setOpen}
      onCancel={onClosed}
      onClose={onClosed}
      onOk={onSubmit}
      okButtonContent={isNew ? t('pages.parameters.created') : t('pages.parameters.updated')}
      disableOnOkButton={isLoading}>
      <div className="flex flex-col gap-3">
        <Search.Line
          label={t('pages.parameters.block-restriction-parameters.table.headers.line')}
          controller={{ control, name: 'lineId' }}
          onSelectOption={onSelectChange}
          value={newSelectedLine.value}
          opCoId={opcoId}
          revisionId={revisionId || ''}
        />

        <FormDatePicker
          popoverProps={{
            zIndex: 350,
            withinPortal: false,
            position: 'bottom-start',
            onOpen: () => setExpandOnSelect(true),
            onClose: () => setExpandOnSelect(false),
          }}
          label={t('pages.parameters.block-restriction-parameters.table.headers.initial-date')}
          controller={{
            control,
            name: 'initialDate',
          }}
        />

        <FormDatePicker
          popoverProps={{
            zIndex: 350,
            withinPortal: false,
            position: 'bottom-start',
            onOpen: () => setExpandOnSelect(true),
            onClose: () => setExpandOnSelect(false),
          }}
          label={t('pages.parameters.block-restriction-parameters.table.headers.end-date')}
          controller={{
            control,
            name: 'endDate',
          }}
        />

        <FormInput
          label={t('pages.parameters.block-restriction-parameters.table.headers.description')}
          controller={{ control, name: 'description' }}
        />
      </div>
    </Modal>
  );
}

export default BlockRestrictionModal;
