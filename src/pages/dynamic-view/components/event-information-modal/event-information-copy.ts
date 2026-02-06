import dayjs from 'dayjs';

import { DATE } from 'constants/formats';

import type { Event, EventSegment } from 'types/api/dynamic-view/dynamic-view';

interface EventInformation extends Event {
  eventSegmentations: EventSegment[];
}

interface Props {
  event: EventInformation;
  holidays?: (string | undefined)[] | undefined;
}

export function copyEventToClipboard({ event, holidays }: Props): string {
  const { dates, eventInformation, flags, eventSegments, blhsAndRates } = event;
  const { dateIn } = dates ?? {};
  const { blhs, rates } = blhsAndRates ?? {};

  let stringEvent: string = '';

  let dateString = `Dates: \nIn: ${dateIn && dayjs(new Date(dateIn)).format(DATE.DAY_MONTH_YEAR_SLASH)} `;

  dateString += `Out: ${dates?.dateOut} `;
  dateString += `TAT: ${dates?.tat} days\n`;
  dateString += `Holidays: ${holidays?.length === 0 ? 'No added' : holidays} \n`;
  stringEvent += dateString;

  let eventInformationString = 'Event Information\n';

  eventInformationString += `Customer: ${eventInformation?.customerName} `;
  eventInformationString += `Check Type: ${eventInformation?.checkTypeName}\n`;
  eventInformationString += `Additional Information: ${eventInformation?.additionalInformation} `;
  eventInformationString += `Fleet Type: ${eventInformation?.fleetType}\n`;
  eventInformationString += `Tail Number: ${eventInformation?.tailNumber} `;
  eventInformationString += `Ship Number: ${eventInformation?.shipNumber}\n`;
  eventInformationString += `Line: ${eventInformation?.lineName} `;
  eventInformationString += `Customer Line: ${eventInformation?.customerLine}\n`;
  eventInformationString += `Work Order: ${eventInformation?.workOrder} \n`;
  stringEvent += eventInformationString;

  let flagsString = 'Flags\n';

  flagsString += `Commercial: ${flags.commercial && flags.commercial.length > 0 ? flags.commercial?.map((f) => f.name).join(', ') : '-----'} \n`;
  flagsString += `Operational: ${flags.operational && flags.operational.length > 0 ? flags.operational?.map((f) => f.name).join(', ') : '-----'}\n`;
  stringEvent += flagsString;

  let segmentationString = 'Event Segmentation\n';

  (eventSegments || [])
    .map((segment, index) => {
      segmentationString += `Segment: ${index + 1}\n`;
      segmentationString += `Line ID: ${segment.lineId}\n`;
      segmentationString += `TAT: ${segment.tat} days\n`;
      segmentationString += `Comment: ${segment.comments}\n`;
      segmentationString += `Date In: ${dayjs(segment.dateIn).format(DATE.DAY_MONTH_YEAR_SLASH)}\n`;

      return segment;
    })
    .join('\n');

  stringEvent += segmentationString;

  let blhsAndRatesString = 'BLHs & Rates\n';

  blhsAndRatesString += 'BLHs\n';
  blhsAndRatesString += `Airframe: ${blhs.airframe} `;
  blhsAndRatesString += `Backshop: ${blhs.backshop} `;
  blhsAndRatesString += `Engineering: ${blhs.engineering} `;
  blhsAndRatesString += `Interior: ${blhs.interior} `;
  blhsAndRatesString += `NDT: ${blhs.ndt} `;
  blhsAndRatesString += `Paint: ${blhs.paint} `;
  blhsAndRatesString += `Total BLHs: ${blhs.totalBlhs} \n`;
  blhsAndRatesString += 'Rates\n';
  blhsAndRatesString += `Airframe Rate: ${rates.airframeRate} `;
  blhsAndRatesString += `Backshop Rate: ${rates.backshopRate} `;
  blhsAndRatesString += `Engineering Rate: ${rates.engineeringRate} `;
  blhsAndRatesString += `Interior Rate: ${rates.interiorRate} `;
  blhsAndRatesString += `Components Rate: ${rates.componentsRate} `;
  blhsAndRatesString += `NDT Rate: ${rates.ndtRate} `;
  blhsAndRatesString += `Airframe Mat. Rate: ${rates.airframeMatRate} `;
  blhsAndRatesString += `Backshop Mat. Rate: ${rates.backshopMatRate} `;
  blhsAndRatesString += `Components Mat. Rate: ${rates.componentMatRate} `;
  blhsAndRatesString += `Miscellaneous Rate: ${rates.miscellaneousRate} `;
  stringEvent += blhsAndRatesString;

  return stringEvent;
}
