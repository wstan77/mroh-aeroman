import { Images } from 'assets';

import RevisionInfoCardStyles from './revision-info-card-styles';

interface RevisionInfoCardProps {
  revisionName: string;
  revisionCode: string;
  imageUrl?: string;
}

function RevisionInfoCard({ revisionName, revisionCode, imageUrl }: RevisionInfoCardProps) {
  const { container, banner, contentContainer, title, subtitle } = RevisionInfoCardStyles();

  return (
    <div className={container()}>
      <div className={banner()}>
        <img src={imageUrl || Images.aeronmanLogo} alt="Revision Logo" />
      </div>

      <div className={contentContainer()}>
        <span className={title()}>{revisionName}</span>

        <span className={subtitle()}>
          Revision Code:
          {revisionCode}
        </span>
      </div>
    </div>
  );
}

export default RevisionInfoCard;
