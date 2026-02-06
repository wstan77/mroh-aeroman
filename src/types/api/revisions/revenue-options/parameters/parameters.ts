import type { ApiPaginatedGetParams } from '../../../api';

export type RevenueOptionsParametersType = 'LABOR' | 'ENGINEERING' | 'MATERIAL' | 'MISCELLANEOUS';
export type RevenueOptionsParametersPathType = 'labor' | 'engineering' | 'material' | 'miscellaneous';

export type RevenueOptionsParametersRubric =
  | 'airframe'
  | 'backshop'
  | 'components'
  | 'engineering'
  | 'interiors'
  | 'miscellaneous'
  | 'nonDestructiveTest'
  | 'paint';

export type RevenueOptionsParametersRubricType =
  | 'AIRFRAME_LABOR'
  | 'AIRFRAME_MATERIAL'
  | 'AIRFRAME_MISCELLANEOUS'
  | 'BACKSHOP_LABOR'
  | 'BACKSHOP_MATERIAL'
  | 'COMPONENTS_LABOR'
  | 'COMPONENTS_MATERIAL'
  | 'ENGINEERING_LABOR'
  | 'ENGINEERING'
  | 'INTERIORS_LABOR'
  | 'MISCELLANEOUS'
  | 'NON_DESTRUCTIVE_TEST_LABOR'
  | 'PAINT_LABOR';

export type RevenueOptionsParameterRubric = {
  id?: string;
  type: RevenueOptionsParametersRubricType;
  value: number;
  billableLaborHours?: number;
  createdAt?: Date;
  updatedAt?: Date;
};

export type RevenueOptionsParameter = {
  id: string;
  type: RevenueOptionsParametersType;
  revisionId: string;
  customerId: string;
  aircraftId: string;
  checkTypeId: string;
  lineId: string;
  workOrder: string;
  customerLine: string;
  isAssociatedToEvent: boolean;
  registrationDate: Date;
  dateIn: Date | null;
  dateOut: Date | null;
  comment: string;
  customerCode: string;
  customerName: string;
  aircraftTailNumber: string;
  checkTypeName: string;
  checkTypeAdditionalInfo: string;
  lineCode: string;
  lineName: string;
  createdAt: Date;
  updatedAt: Date;
  rubrics: Record<RevenueOptionsParametersRubric, RevenueOptionsParameterRubric>;
};

export type RevenueOptionsParameterGetParams = ApiPaginatedGetParams & {
  revisionId?: string;
  type?: RevenueOptionsParametersType;
  sortBy?: string;
  sortDirection?: string;
  searchText?: string;
  searchDate?: string;
};

export type RevenueOptionsParameterDownloadGetParams = {
  revisionId: string;
  type: RevenueOptionsParametersType;
  searchText?: string;
};

export type RevenueOptionsParameterPostBody = {
  type: RevenueOptionsParametersType;
  revisionId: string;
  customerId: string;
  aircraftId: string;
  checkTypeId: string;
  lineId: string;
  workOrder: string;
  customerLine: string;
  isAssociatedToEvent: boolean;
  registrationDate: string;
  dateIn: string;
  dateOut: string;
  comment: string;
  replace: boolean;
  rubrics: Record<RevenueOptionsParametersRubric, RevenueOptionsParameterRubric[]>;
};

export type RevenueOptionsParameterPutBody = {
  revisionId: string;
  type: RevenueOptionsParametersType;
  customerId: string;
  aircraftId: string;
  checkTypeId: string;
  lineId: string;
  workOrder: string;
  customerLine: string;
  isAssociatedToEvent: true;
  registrationDate: string;
  dateIn: string;
  dateOut: string;
  rubrics: RevenueOptionsParameterRubric[];
};
