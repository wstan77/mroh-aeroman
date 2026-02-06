import { useTranslation } from 'react-i18next';
import { LuChevronRight, LuClipboardEdit, LuLayoutList, LuPlus } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';

import { hangar1 } from 'assets/images';
import { ROUTES } from 'constants/routes';

import {
  buttonsContainerStyles,
  containerStyles,
  heroButtonIconStyles,
  heroButtonStyles,
  iconStyles,
  innerContainerStyles,
  logIcoStyles,
  separatorStyles,
  textStyles,
  titleStyles,
} from './hero-section-styles';

type HeroSectionProps = {
  onClickCreateRevision: () => void;
};

function HeroSection(props: HeroSectionProps) {
  const { onClickCreateRevision } = props;

  const { t } = useTranslation();
  const navigate = useNavigate();

  const onClickRevisionLogs = () => {
    navigate(ROUTES.UPLOADS_LOGS);
  };

  return (
    <div
      className={containerStyles()}
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.2), rgba(0, 0, 0, 0.2)), url(${hangar1})`,
      }}>
      <div className={innerContainerStyles()}>
        <h1 className={titleStyles()}>{t('pages.home.my-workspace')}</h1>

        <div className={buttonsContainerStyles()}>
          <button type="button" className={heroButtonStyles()} onClick={onClickCreateRevision}>
            <LuClipboardEdit className={iconStyles()} />

            <span className={separatorStyles()}> </span>

            <p className={textStyles()}>{t('pages.home.create-revision')}</p>

            <LuPlus className={heroButtonIconStyles()} />
          </button>

          <button type="button" className={heroButtonStyles()} onClick={onClickRevisionLogs}>
            <LuLayoutList className={logIcoStyles()} />

            <span className={separatorStyles()} />

            <p className={textStyles()}>{t('pages.home.upload-log')}</p>

            <LuChevronRight className={heroButtonIconStyles()} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default HeroSection;
