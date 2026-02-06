import { RestrictionNoticeStyles } from './restriction-notice-styles';

const { container } = RestrictionNoticeStyles();

interface RestrictionNoticeProps {
  text: string;
  positionX: number;
  positionY: number;
}

function RestrictionNotice({ text, positionX, positionY }: RestrictionNoticeProps) {
  return (
    <div
      className={container()}
      style={{
        left: `${positionX}px`,
        top: `${positionY}px`,
      }}>
      {text}
    </div>
  );
}

export default RestrictionNotice;
