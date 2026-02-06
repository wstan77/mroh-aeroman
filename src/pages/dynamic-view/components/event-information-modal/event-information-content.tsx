import dayjs from 'dayjs';
import { t } from 'i18next';

import { DATE } from 'constants/formats';

import { EventInformationStyles } from './event-information-styles';

import type { BLHsRates, DatesProps, EventInformationProps, FlagsProps, Segment } from './event-information-types';

const {
  collapsedContent,
  collapsedTitle,
  collapsedText,
  segmentTitle,
  finishline,
  rowContent,
  colContent,
  contentItem: newContentItem,
} = EventInformationStyles();

export function DatesSection({ dateIn, dateOut, Tat, holidays }: DatesProps) {
  return (
    <div className={collapsedContent()}>
      <div className={rowContent()}>
        <div className={colContent()}>
          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.date-in')}</p>

            <p className={collapsedText()}>{dateIn && dayjs(dateIn).format(DATE.DAY_MONTH_YEAR_SLASH)}</p>
          </div>
        </div>

        <div className={colContent()}>
          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.date-out')}</p>

            <p className={collapsedText()}>{dateOut && dayjs(dateOut).format(DATE.DAY_MONTH_YEAR_SLASH)}</p>
          </div>
        </div>
      </div>

      <div className={rowContent()}>
        <div className={colContent()}>
          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.tat')}</p>

            <p className={collapsedText()}>{`${Tat} days`}</p>
          </div>
        </div>
      </div>

      <div className={rowContent()}>
        <div className={colContent()}>
          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.holidays')}</p>

            <p className={collapsedText()}>{holidays && holidays?.length > 0 ? holidays : 'No added'}</p>
          </div>
        </div>
      </div>

      <span className={finishline()} />
    </div>
  );
}

export function EventInformationSection({
  customer,
  checkType,
  additionalInformation,
  fleetType,
  tailNumber,
  shipNumber,
  line,
  customerLine,
  workOrder,
}: EventInformationProps) {
  return (
    <div className={collapsedContent()}>
      <div className={rowContent()}>
        <div className={colContent()}>
          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.customer-code')}</p>

            <p className={collapsedText()}>{customer}</p>
          </div>
        </div>

        <div className={colContent()}>
          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.check-type')}</p>

            <p className={collapsedText()}>{checkType}</p>
          </div>
        </div>
      </div>

      <div className={rowContent()}>
        <div className={colContent()}>
          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.additional-information')}</p>

            <p className={collapsedText()}>{additionalInformation}</p>
          </div>
        </div>

        <div className={colContent()}>
          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.fleet-type')}</p>

            <p className={collapsedText()}>{fleetType}</p>
          </div>
        </div>
      </div>

      <div className={rowContent()}>
        <div className={colContent()}>
          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.aircraft-number')}</p>

            <p className={collapsedText()}>{tailNumber}</p>
          </div>
        </div>

        <div className={colContent()}>
          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.ship-number')}</p>

            <p className={collapsedText()}>{shipNumber}</p>
          </div>
        </div>
      </div>

      <div className={rowContent()}>
        <div className={colContent()}>
          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.line')}</p>

            <p className={collapsedText()}>{line}</p>
          </div>
        </div>

        <div className={colContent()}>
          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.customer-line')}</p>

            <p className={collapsedText()}>{customerLine}</p>
          </div>
        </div>
      </div>

      <div className={rowContent()}>
        <div className={colContent()}>
          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.work-order')}</p>

            <p className={collapsedText()}>{workOrder}</p>
          </div>
        </div>
      </div>

      <span className={finishline()} />
    </div>
  );
}

export function FlagsSection({ commercial, operational }: FlagsProps) {
  return (
    <div className={collapsedContent()}>
      <div className={rowContent()}>
        <div className={colContent()}>
          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.commercial-flags')}</p>

            <p className={collapsedText()}>
              {commercial && commercial.length > 0
                ? [...commercial]
                    .sort((a, b) => (a.flagOrder ?? 0) - (b.flagOrder ?? 0))
                    .map((f) => f.name)
                    .join(', ')
                : '-----'}
            </p>
          </div>
        </div>

        <div className={colContent()}>
          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.operational-flags')}</p>

            <p className={collapsedText()}>
              {operational && operational.length > 0
                ? [...operational]
                    .sort((a, b) => (a.flagOrder ?? 0) - (b.flagOrder ?? 0))
                    .map((f) => f.name || f.flagName)
                    .join(', ')
                : '-----'}
            </p>
          </div>
        </div>
      </div>

      <span className={finishline()} />
    </div>
  );
}

export function EventSegmentationSection({ lane, dateIn, tat, comments, index }: Segment) {
  return (
    <div className={collapsedContent()} key={lane?.id || index}>
      <p className={segmentTitle()}>{`${t('pages.dynamic-view.event-information-modal.segment')} ${index + 1}`}</p>

      <div className={rowContent()}>
        <div className={colContent()}>
          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.line')}</p>

            <p className={collapsedText()}>{lane?.lineName || t('unknown')}</p>
          </div>
        </div>

        <div className={colContent()}>
          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.date-in')}</p>

            <p className={collapsedText()}>{dayjs(dateIn).format(DATE.DAY_MONTH_YEAR_SLASH)}</p>
          </div>
        </div>
      </div>

      <div className={rowContent()}>
        <div className={colContent()}>
          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.tat')}</p>

            <p className={collapsedText()}>{`${tat} days`}</p>
          </div>
        </div>

        <div className={colContent()}>
          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.comments')}</p>

            <p className={collapsedText()}>{comments}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BhlRatesSection({ rates, blhs }: BLHsRates) {
  return (
    <div className={collapsedContent()}>
      <div className={rowContent()}>
        <div className={colContent()}>
          <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.blhs')}</p>

          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.airframe')}</p>

            <p className={collapsedText()}>{blhs?.airframe}</p>
          </div>

          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.backshop')}</p>

            <p className={collapsedText()}>{blhs?.backshop}</p>
          </div>

          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.engineering')}</p>

            <p className={collapsedText()}>{blhs?.engineering}</p>
          </div>

          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.interior')}</p>

            <p className={collapsedText()}>{blhs?.interior}</p>
          </div>

          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.ndt')}</p>

            <p className={collapsedText()}>{blhs?.ndt}</p>
          </div>

          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.paint')}</p>

            <p className={collapsedText()}>{blhs?.paint}</p>
          </div>

          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.total-blhs')}</p>

            <p className={collapsedText()}>{blhs?.totalBlhs}</p>
          </div>
        </div>

        <div className={colContent()}>
          <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.rates')}</p>

          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.airframe-rate')}</p>

            <p className={collapsedText()}>{rates?.airframeRate}</p>
          </div>

          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.backshop-rate')}</p>

            <p className={collapsedText()}>{rates?.backshopRate}</p>
          </div>

          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.engineering-rate')}</p>

            <p className={collapsedText()}>{rates?.engineeringRate}</p>
          </div>

          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.interior-rate')}</p>

            <p className={collapsedText()}>{rates?.interiorRate}</p>
          </div>

          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.components')}</p>

            <p className={collapsedText()}>{blhs?.components}</p>
          </div>

          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.ndt-rate')}</p>

            <p className={collapsedText()}>{rates?.ndtRate}</p>
          </div>

          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.components-rate')}</p>

            <p className={collapsedText()}>{rates?.componentsRate}</p>
          </div>

          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.paint-rate')}</p>

            <p className={collapsedText()}>{rates?.paintRate}</p>
          </div>

          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.airframe-mat-rate')}</p>

            <p className={collapsedText()}>{rates?.airframeMatRate}</p>
          </div>

          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.backshop-mat-rate')}</p>

            <p className={collapsedText()}>{rates?.backshopMatRate}</p>
          </div>

          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.component-mat-rate')}</p>

            <p className={collapsedText()}>{rates?.componentMatRate}</p>
          </div>

          <div className={newContentItem()}>
            <p className={collapsedTitle()}>{t('pages.dynamic-view.event-information-modal.miscellaneous-rate')}</p>

            <p className={collapsedText()}>{rates?.miscellaneousRate}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
