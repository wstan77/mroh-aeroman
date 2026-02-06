import type { UseState } from 'types';

export type SummaryModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  revisionId?: string;
  timeframe: number;
  startDate: string;
};

export type SummaryTableItem = {
  airframe: number;
  backshop: number;
  blHsPerDayAirfBackS: number;
  budget: number;
  components: number;
  engineering: number;
  heatMap: number;
  interiors: number;
  maximumCapacity: number;
  month: string;
  ndt: number;
  paint: number;
  subtotalAirfBackS: number;
  totalBLHs: number;
  varBudget: number;
};

export type SummaryTableProps = {
  items: SummaryTableItem[] | undefined;
};

export type BLHsSummaryGet = {
  withoutOverflow: {
    months: SummaryTableItem[];
  };
  withOverflow: {
    months: SummaryTableItem[];
  };
};
