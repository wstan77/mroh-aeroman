import { useTranslation } from 'react-i18next';

import { FileWarning } from 'assets/icons';

import styles from './table-not-found-styles';

import type { TableNotFoundProps } from './table-not-found-types';

const { icon, container, containerTitle, containerDescription } = styles({});

const TableNotFound: React.FC<TableNotFoundProps> = ({ title, description }) => {
  const { t } = useTranslation();

  return (
    <div className={container()}>
      <FileWarning className={icon()} />

      <p className={containerTitle()}>{title || t('components.table-not-found.table-not-found-title')}</p>

      <p className={containerDescription()}>{description || t('components.table-not-found.table-not-found-description')}</p>
    </div>
  );
};

export default TableNotFound;
