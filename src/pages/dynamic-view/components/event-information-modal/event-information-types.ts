import type { ApiPaginatedGetParams, LineForParameters } from 'types';
import type { DynamicViewFlag } from 'types/api/dynamic-view/dynamic-view';

export interface DatesProps {
  dateIn?: Date;
  dateOut?: Date;
  Tat?: number;
  holidays?: string;
}

export interface EventInformationProps {
  customer: string;
  checkType: string;
  additionalInformation: string;
  fleetType: string;
  tailNumber: string;
  shipNumber: string;
  line: string;
  customerLine: string;
  workOrder: string;
}

export interface FlagsProps {
  commercial?: DynamicViewFlag[];
  financial?: DynamicViewFlag[];
  operational?: DynamicViewFlag[];
  planning?: DynamicViewFlag[];
  other?: DynamicViewFlag[];
}

export interface Segment {
  dateIn: Date;
  lane: LineForParameters | undefined;
  tat: number;
  comments: string;
  index: number;
}

export interface Commercial {
  url: string;
  id: string;
}
export interface BLHsRates {
  blhs?: {
    airframe: number;
    backshop: number;
    engineering: number;
    interior: number;
    ndt: number;
    components: number;
    paint: number;
    totalBlhs: number;
  };
  rates?: {
    airframeRate: number;
    backshopRate: number;
    engineeringRate: number;
    interiorRate: number;
    ndtRate: number;
    componentsRate: number;
    paintRate: number;
    airframeMatRate: number;
    backshopMatRate: number;
    componentMatRate: number;
    miscellaneousRate: number;
  };
}

export interface ChangeLog {
  previous_value: string;
  recent_value: string;
  date: string;
  field: string;
  fieldId: string;
  username: string;
  editedBy: string;
}

export type ChangeLogGetParams = ApiPaginatedGetParams & ChangeLog;
