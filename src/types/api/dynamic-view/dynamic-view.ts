import type { ApiPaginatedGetParams } from '../api';
import type { FlatViewLine, ItemView } from 'types/render';

export interface DynamicView {
  hangars: Hangars[];
  redoAvailable: boolean;
  undoAvailable: boolean;
}

export interface Hangars {
  id: string;
  name: string;
  code: string;
  blockRestrictions: DynamicViewblockRestriction[];
  lines: DynamicViewLine[];
  order: number;
}

export interface DynamicViewblockRestriction {
  initialDate: Date;
  endDate: Date;
  lineId: string;
  description: string;
  blockRestrictionId: string;
  lineName: string;
}

export interface DynamicViewLine {
  id: string;
  name: string;
  events: Event[];
  code: string;
  lineHeight: number;
  order: number;
}

export type UpdateTuple = [Event, FlatViewLine];

export interface Event {
  id: string;
  name: string;
  hangar: string;
  line: string;
  lineId: string;
  initialDate: Date;
  endDate: Date;
  isOverlapping: boolean;
  category: string;
  categoryEndProbability: number;
  customerBackgroundColor: string;
  customerCode: string;
  customer: string;
  checkType: string;
  additionalInformation: string;
  fleetType: string;
  fleetSize: number;
  tailNumber: string;
  shipNumber: string;
  customerLine: string;
  workOrder: string;
  /**
   * Height multiplier of the event.
   * Unit: Lane units.
   * Acceptable range: positive 1 to 4.5 in 0.5 increments.
   * Represents the relative vertical span of the event in the hangar lanes so it can be scaled
   * by the individual lane heights.
   */
  height: number;
  tat: string;
  holidays: number;
  airframeRate: number;
  airframeMaterialRate: number;
  totalBLHs: number;
  blHsPerDay: number;
  isPinned: boolean;
  flags: Flags;
  eventSegments: EventSegment[];
  dates?: {
    dateIn: Date;
    dateOut: Date;
    holidays: [];
    tat: number;
  };
  border?: { color: string; line: string };
  eventInformation?: {
    additionalInformation: string;
    customerName: string;
    customerId: string;
    customerCode: string;
    customerLine: string;
    checkTypeName: string;
    checkTypeId: string;
    fleetType: string;
    lineCode: string;
    lineId: string;
    lineName: string;
    tailNumber: string;
    tailNumberId: string;
    shipNumber: string;
    workOrder: string;
  };
  blhsAndRates: BlhsAndRates;
}

export interface EventSegment {
  id: string;
  eventId: string;
  lineId: string;
  dateIn: Date;
  tat: number;
  comments: string;
}

export interface Flags {
  financial: DynamicViewFlag[];
  operational: DynamicViewFlag[];
  commercial: DynamicViewFlag[];
  planning?: DynamicViewFlag[];
  other: DynamicViewFlag[];
}

export interface DynamicViewFlag {
  id: string;
  name: string;
  order: number;
  url: string;
  flagOrder?: number;
  flagName?: string;
}

export type DynamicViewFiltersState = {
  customer: string[];
  category: string[];
  fleetType: string[];
  checkType: string[];
};

type flag = {
  eventId: string;
  flagId: string;
  name: string;
  flagCode?: string;
  flagName?: string;
  revisionId?: string;
  id?: string;
  flagStatus?: string;
  icon?: string;
  description: string;
  flagOrder: number;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
};

export type EditFormSegment = {
  line: string;
  tat: number | null;
  dateIn: Date | null;
  comments: string;
  lineId?: string;
  id?: string;
};

export interface EditFormData {
  id: string;
  revisionId: string;
  dates: Dates;
  eventInformation: EventInformation;
  flags: { financial: flag[]; operational: flag[]; commercial: flag[]; other: flag[]; planning: flag[] };

  eventSegmentations: EditFormSegment[];
  blhsAndRates: BlhsAndRates;
  createdBy: string;
  createdAt: Date;
  lastModifiedBy: string;
  updatedAt: Date;
  customerName: string;
  checkTypeName: string;
  lineName: string;
  additionalInformation: string;
  categoryName: string;
}

export interface BlhsAndRates {
  blhs: Blhs;
  rates: Rates;
}

export interface Blhs {
  airframe: number;
  backshop: number;
  engineering: number;
  interior: number;
  ndt: number;
  components: number;
  paint: number;
  totalBlhs: number;
}

export interface Rates {
  airframeRate: number;
  backshopRate: number;
  engineeringRate: number;
  interiorRate: number;
  ndtRate: number;
  componentsRate: number;
  paintRate: number;
  airframeMaterialRate: number;
  backshopMaterialRate: number;
  componentMaterialRate: number;
  miscellaneousRate: number;
  airframeMatRate: number;
  backshopMatRate: number;
  componentMatRate: number;
}

export interface Dates {
  dateIn: Date;
  dateOut: Date;
  tat: number;
  holidays: [];
}

export interface EventInformation {
  isPinned: boolean;
  isHideEventHMS: boolean;
  customerId: string;
  checkTypeId: string;
  tailNumber: string;
  lineId: string;
  patternId: string;
  categoryId: string;
  workOrder: string;
  customerLine: string;
  billingEfficiency: string;
  customerName: string;
  checkTypeName: string;
  lineName: string;
  additionalInformation: string;
  categoryName: string;
  tailNumberId: string;
  aircraftId?: string;
  fleetTypeId?: string;
  patternType?: string;
}

export interface StartSessionResponse {
  sessionId: string;
  createdAt: string;
  message: string;
}

export type FlatLine = {
  index: number;
  hangarId: string;
  hangarName: string;
  hangarOrder?: number;
  lineId: string;
  lineName: string;
  lineCode?: string;
  lineOrder?: number;
  events: ItemView[];
  lineHeight?: number;
};

export type WorkOrdersGetParams = ApiPaginatedGetParams & {
  startDate?: string | null;
  endDate?: string | null;
};

export type WorkOrders = {
  eventId: string;
  workOrderNumber: string;
  dateIn: Date;
  dateOut: Date;
  customerCode: string;
  checkTypeName: string;
  additionalInformation: string;
  tailNumber: string;
  fleetTypeName: string;
  formattedDateOut: string;
  formattedDateIn: string;
};

export type FlagType = 'operational' | 'commercial' | 'financial' | 'planning' | 'other';

export type FlagImage = {
  type: FlagType;
  imgUrl: string;
  order: number;
};
