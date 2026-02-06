import { forwardRef, memo, useEffect, useState } from 'react';
import type { ForwardedRef, JSX } from 'react';

import { useDropzone } from 'react-dropzone';
import { useTranslation } from 'react-i18next';
import { IoIosCloseCircleOutline } from 'react-icons/io';
import { LuFile, LuFileWarning, LuUploadCloud } from 'react-icons/lu';

import Loader from 'components/loader';
import { isEmpty } from 'utils';

import dropzoneStyles from './dropzone-styles';

import type { DropzoneMessage, DropzoneProps } from './dropzone-types';

const defaultMessage: DropzoneMessage = {};

const { container, iconContainer, messageContainer, browseButton, icon, closeIcon, subtitle, neutralIcon } = dropzoneStyles();

function Component(props: DropzoneProps, ref: ForwardedRef<HTMLDivElement>) {
  const {
    isLoading = false,
    isUploading = false,
    message = defaultMessage,
    invalidFile,
    multiple = false,
    disabled,
    dragZoneError,
    onClear,
    ...DropzoneOptions
  } = props;

  const { t } = useTranslation();

  const { open, getRootProps, getInputProps, isFocused, isDragActive, isDragAccept, isDragReject, acceptedFiles } = useDropzone(
    {
      noClick: true,
      noKeyboard: true,
      disabled: isLoading || isUploading,
      multiple,

      ...DropzoneOptions,
    },
  );

  const [rejectedCleared, setRejectedCleared] = useState(false);

  const handleClearDropZone = () => {
    setRejectedCleared(true);
    onClear?.();
  };

  useEffect(() => {
    if (isDragActive) {
      setRejectedCleared(false);
    }
  }, [isDragActive]);

  const isActuallyRejected = (isDragReject || invalidFile) && !rejectedCleared;

  const renderIcon = () => {
    switch (true) {
      case isLoading || isUploading: {
        return <Loader className={icon()} />;
      }

      case isActuallyRejected: {
        return <LuFileWarning className={icon()} data-dragreject={isActuallyRejected} />;
      }

      case !isEmpty(acceptedFiles): {
        return <LuFile className={icon()} />;
      }

      default: {
        return <LuUploadCloud className={icon()} data-dragaccept={isDragAccept} />;
      }
    }
  };

  const renderMessage = () => {
    switch (true) {
      case isActuallyRejected: {
        return message.rejected ?? t('components.dropzone.file-type-not-supported');
      }

      case isDragAccept: {
        return message.accepted || t('components.dropzone.drop-your-files-here');
      }

      case isDragActive: {
        return message.active || t('components.dropzone.file-processing-complete');
      }

      case isLoading: {
        return message.loading || t('components.dropzone.loading');
      }

      case isUploading: {
        return message.uploading || t('components.dropzone.uploading');
      }

      default: {
        return (
          <>
            <p>{t('components.dropzone.drag-and-drop')}</p>

            <span>{t('components.dropzone.or')}</span>

            <button
              type="button"
              onClick={open}
              className={browseButton()}
              data-dragactive={isDragActive || isLoading || isUploading}>
              {t('components.dropzone.browse')}
            </button>
          </>
        );
      }
    }
  };

  return (
    <div
      ref={ref}
      data-dragaccept={isDragAccept}
      data-dragreject={isActuallyRejected}
      data-focus={isFocused}
      data-dropactive={acceptedFiles}
      className={container()}
      data-disabled={disabled}
      {...getRootProps()}>
      <input {...getInputProps()} />

      <div className={iconContainer()}>
        {dragZoneError && isActuallyRejected ? (
          <>
            <LuFile className={icon()} data-dragreject={isActuallyRejected} />

            <div className="flex">
              <p className="text-body-xs-semibold text-cardinal-700">{dragZoneError.fileName}</p>

              <IoIosCloseCircleOutline
                className={closeIcon()}
                data-dragreject={isActuallyRejected}
                onClick={handleClearDropZone}
              />
            </div>

            <p className="text-cardinal-700">{dragZoneError.message}</p>
          </>
        ) : (
          <>
            {renderIcon()}

            {!isEmpty(acceptedFiles) && !invalidFile ? (
              <div>
                <div className="flex justify-center">
                  <p className="text-body-xs-semibold">{acceptedFiles[0].name}</p>

                  <IoIosCloseCircleOutline
                    className={neutralIcon()}
                    data-dragreject={isActuallyRejected}
                    onClick={handleClearDropZone}
                  />
                </div>

                <p className={subtitle()}>{t('components.dropzone.file-processing')}</p>
              </div>
            ) : undefined}
          </>
        )}

        {isEmpty(acceptedFiles) && !dragZoneError ? (
          <div className={messageContainer()} data-dragreject={isActuallyRejected}>
            {renderMessage()}
          </div>
        ) : null}
      </div>
    </div>
  );
}

const Dropzone = memo(forwardRef<HTMLDivElement, DropzoneProps>(Component)) as (props: DropzoneProps) => JSX.Element;

export default Dropzone;
