import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import weekOfYear from 'dayjs/plugin/weekOfYear';

import FORMATS from 'constants/formats';

import type { RevisionFormState } from './revision-modal-types';
import type { Revision } from 'types';

dayjs.extend(weekOfYear);
dayjs.extend(isoWeek);

export function getWeekOptionsForYear(year: number) {
  const weeks = [];
  const endDate = dayjs(`${year}-12-31`);
  const lastWeek = endDate.isoWeek();

  for (let weekNum = 1; weekNum <= (lastWeek === 1 ? 52 : lastWeek); weekNum++) {
    const startOfWeek = dayjs().year(year).isoWeek(weekNum).startOf('isoWeek');
    const endOfWeek = startOfWeek.endOf('isoWeek');

    const startStr = startOfWeek.format(FORMATS.DATE.DAY_MONTH_DASH);
    const endStr = endOfWeek.format(FORMATS.DATE.DAY_MONTH_DASH);

    weeks.push({
      name: `Week ${weekNum} (${startStr} - ${endStr})`,
      value: weekNum.toString(),
    });
  }

  return weeks;
}

export const creationMethodOptions = [
  {
    name: 'New Blank Revision',
    value: 'new-blank-revision',
  },
  {
    name: 'From an Existing Revision',
    value: 'from-existing-revision',
  },
];

export const typeOfCopyOptions = [
  {
    name: 'Date Range',
    value: 'date-range',
  },
  {
    name: 'Entire Revision',
    value: 'entire-revision',
  },
];

export const initialRevisionFormState: RevisionFormState = {
  isNew: true,
  selected: {} as Revision,
  values: {
    isNew: true,
    year: null,
    week: '',
    revisionName: '',
    comment: '',
    opCo: '',
    fromRevision: '',
    creationMethod: '',
    typeOfCopy: '',
    copyStartDate: null,
    copyEndDate: null,
    revisionType: '',
    closure: null,
    isOfficial: false,
  },
};
