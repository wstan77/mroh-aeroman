import type { ForwardedRef } from 'react';

import { FaChartGantt } from 'react-icons/fa6';
import { LuChevronRight } from 'react-icons/lu';

import { Button } from 'components/button';
import { withForwardRef } from 'utils';

import cardStyles, {
  cardDescriptionStyles,
  cardHeaderStyles,
  cardListItemStyles,
  cardListStyles,
  cardOptionsStyles,
  cardTitleStyles,
  cardTitleTextStyles,
  viewSectionButton,
} from './revision-summary-card-styles';

import type { RevisionSummaryCardProps } from './revision-summary-card-types';

function Component(props: RevisionSummaryCardProps, ref: ForwardedRef<HTMLDivElement>) {
  const {
    children,
    className,
    title,
    description,
    action,
    selected,
    listItems,
    actionHref,
    onClickItem,
    onViewSection,
    ...restOfProps
  } = props;

  return (
    <div {...restOfProps} className={cardStyles({ selected, className })} ref={ref}>
      <div className={cardHeaderStyles()}>
        <div className={cardTitleStyles({ selected })}>
          <FaChartGantt size={29} />

          <h3 className={cardTitleTextStyles()}>{title}</h3>
        </div>

        <a
          href={actionHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            if (onViewSection) {
              e.preventDefault();
              onViewSection?.();
            }
          }}>
          <Button variant="secondary" size="small" endAdornment={<LuChevronRight size={24} />} className={viewSectionButton()}>
            View Section
          </Button>
        </a>
      </div>

      <p className={cardDescriptionStyles()}>{description}</p>

      {listItems?.length ? (
        <ul className={cardListStyles()}>
          {listItems.map((item) => (
            <li
              key={item.id}
              className={cardListItemStyles()}
              onClick={() => onClickItem?.(item)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  onClickItem?.(item);
                }
              }}>
              {item.name}
            </li>
          ))}
        </ul>
      ) : null}

      <div className={cardOptionsStyles()}>{children}</div>
    </div>
  );
}

Component.displayName = 'RevisionSummaryCard';

const RevisionSummaryCard = withForwardRef(Component);

export default RevisionSummaryCard;
