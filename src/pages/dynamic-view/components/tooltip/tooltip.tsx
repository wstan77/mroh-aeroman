import dayjs from 'dayjs';

import { FORMATS } from '../../../../constants';

import { TooltipStyles } from './tooltip-styles';

import type { Event } from 'types/api/dynamic-view/dynamic-view';

const {
  container,
  itemsContainer,
  items,
  itemsBold,
  itemsValue,
  flagsContainer,
  flagImage,
  flagItemContainer,
  flag,
  flagImageFinancial,
} = TooltipStyles();

interface TooltipProps {
  setTooltip: (value: { event: Event | null; x: number; y: number } | null) => void;
  tooltip: { event: Event | null; x: number; y: number };
  content?: string;
}

export function RenderFlags(flagsData: Event['flags']) {
  return Object.entries(flagsData).map(([category, flags]) => {
    if (!flags || flags.length === 0) {
      return null;
    }

    const sortedFlags = [...flags].sort((a, b) => a.order - b.order);

    return (
      <div key={category} className={flagItemContainer()}>
        <span className={itemsBold()}>{`${category}:`}</span>

        <div className={flag()}>
          {sortedFlags.map((flag) => (
            <img
              key={flag.id}
              src={flag.url}
              alt={flag.name ?? category}
              className={category === 'financial' ? flagImageFinancial() : flagImage()}
            />
          ))}
        </div>
      </div>
    );
  });
}

function Tooltip({ tooltip, content }: TooltipProps) {
  return (
    <div className={container()} style={{ left: tooltip.x, top: tooltip.y }}>
      <div className={itemsContainer()} role="alert" aria-atomic="true">
        {content && <div className={items()}>{content}</div>}

        {tooltip && tooltip.event && (
          <>
            <div className={items()}>
              <span className={itemsBold()}>Customer:</span>

              <span className={itemsValue()}>{tooltip.event.customer}</span>
            </div>

            <div className={items()}>
              <span className={itemsBold()}>Check Type:</span>

              <span className={itemsValue()}>{tooltip.event.checkType}</span>
            </div>

            <div className={items()}>
              <span className={itemsBold()}>Additional Information:</span>

              <span className={itemsValue()}>{tooltip.event.additionalInformation}</span>
            </div>

            <div className={items()}>
              <span className={itemsBold()}>Fleet Type:</span>

              <span className={itemsValue()}>{tooltip.event.fleetType}</span>
            </div>

            <div className={items()}>
              <span className={itemsBold()}>Tail Number:</span>

              <span className={itemsValue()}>{tooltip.event.tailNumber}</span>
            </div>

            <div className={items()}>
              <span className={itemsBold()}>Ship Number:</span>

              <span className={itemsValue()}>{tooltip.event.shipNumber}</span>
            </div>

            <div className={items()}>
              <span className={itemsBold()}>Line:</span>

              <span className={itemsValue()}>{tooltip.event.line}</span>
            </div>

            <div className={items()}>
              <span className={itemsBold()}>Customer Line:</span>

              <span className={itemsValue()}>{tooltip.event.customerLine}</span>
            </div>

            <div className={items()}>
              <span className={itemsBold()}>Work Order:</span>

              <span className={itemsValue()}>{tooltip.event.workOrder}</span>
            </div>

            <div className={items()}>
              <span className={itemsBold()}>Date In:</span>

              <span className={itemsValue()}>
                {dayjs(tooltip.event.initialDate).format(FORMATS.DATE.DAY_MONTH_YEAR_TWO_DIGIT_DASH)}
              </span>
            </div>

            <div className={items()}>
              <span className={itemsBold()}>Date Out:</span>

              <span className={itemsValue()}>
                {dayjs(tooltip.event.endDate).format(FORMATS.DATE.DAY_MONTH_YEAR_TWO_DIGIT_DASH)}
              </span>
            </div>

            <div className={items()}>
              <span className={itemsBold()}>TAT:</span>

              <span className={itemsValue()}>{tooltip.event.tat}</span>
            </div>

            <div className={items()}>
              <span className={itemsBold()}>Holidays:</span>

              <span className={itemsValue()}>{tooltip.event.holidays}</span>
            </div>

            <div className={items()}>
              <span className={itemsBold()}>Airframe Rate:</span>

              <span className={itemsValue()}>{`$${tooltip.event.airframeRate.toFixed(2)}`}</span>
            </div>

            <div className={items()}>
              <span className={itemsBold()}>Airframe Material Rate:</span>

              <span className={itemsValue()}>{`${tooltip.event.airframeMaterialRate.toFixed(2)}`}</span>
            </div>

            <div className={items()}>
              <span className={itemsBold()}>Total BLHs:</span>

              <span className={itemsValue()}>{tooltip.event.totalBLHs}</span>
            </div>

            <div className={items()}>
              <span className={itemsBold()}>BLHs/day:</span>

              <span className={itemsValue()}>{tooltip.event.blHsPerDay}</span>
            </div>

            <div className={items()}>
              <span className={itemsBold()}>Flags:</span>

              <div className={flagsContainer()}>{RenderFlags(tooltip.event.flags)}</div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Tooltip;
