import type { MutableRefObject } from 'react';

import type { EventDetails, EventFormValues } from './create-event-schema';
import type { SelectOption } from 'components/select/select-types';
import type { Flag, Holiday, UseState } from 'types';

export interface CreateEventProps {
  open: boolean;
  setOpen: UseState<boolean>;
  title?: string;
  subTitle?: string;
  details: EventDetails;
  isNew: boolean;
  revisionId: string;
  refetch: () => void;
  editFormData: EventFormValues | null;
  setEditFormData: UseState<EventFormValues | null>;
  setEventId: UseState<string | null>;
  loadingEvent: boolean;
  eventId: string | null;
  sessionId: string | null;
  undoKindsRef: MutableRefObject<string[]>;
  redoKindsRef: MutableRefObject<string[]>;
  defaultFlags?: SelectOption<Flag>[];
  defaultSelectedOperationalFlags?: SelectOption<any>[];
  editLocalValues: Record<string, string | undefined>;
  holidayOptions: SelectOption<Holiday>[];
  setIsEditing: UseState<boolean>;
  closureDate: Date | null;
  operationalFlags?: SelectOption<Flag>[];
}

export type OriginalEvemtItem = {
  line: string;
  comments: string;
  dateIn?: Date | null | undefined;
  tat?: number | null | undefined;
};

export type TransformedEventItem = {
  lineId: string;
  dateIn: string;
  tat: number;
  comments: string;
  id?: string;
};

export type AssignRatesResponse = {
  year: number;
  rateId: string;
  customerId: string;
  level: number;
  airframeRate: string;
  backshopRate: string;
  engineeringRate: string;
  interiorsRate: string;
  ndtRate: string;
  componentsRate: string;
  paintRate: string;
};
