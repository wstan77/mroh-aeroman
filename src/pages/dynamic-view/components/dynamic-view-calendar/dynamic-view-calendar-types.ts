import type { EditFormData, Hangars } from 'types';
import type { ViewHangar } from 'types/render';

export interface DrawMonthCellParams {
  ctx: CanvasRenderingContext2D;
  hangar: ViewHangar;
  x: number;
  y: number;
  month: number;
  year: number;
  CELL_WIDTH: number;
  CELL_HEIGHT: number;
  blockRestrictionRef: React.MutableRefObject<
    {
      xStart: number;
      xEnd: number;
      yStart: number;
      yEnd: number;
      restriction: {
        blockRestrictionId: string;
        initialDate: Date;
        endDate: Date;
        lineId: string;
        description: string;
        lineName: string;
      };
    }[]
  >;
  lineId: string;
  lineName?: string;
}

export interface CalendarDrawOptions {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  months: { month: number; year: number }[];
  hangars: Hangars[];
  CELL_WIDTH: number;
  CELL_HEIGHT: number;
  PADDING: number;
  FLAG_SIZE: number;
  MAX_FLAGS_TO_SHOW: number;
  SIDEBAR_WIDTH: number;
  HANGAR_WIDTH: number;
  HEADER_HEIGHT: number;
  setRestrictionNotice: (notice: { x: number; y: number; text: string } | null) => void;
  drawEvent: () => void;
}

export type LineSize = Record<string, Record<string, number>>;

export type CopyEventDataResult = {
  successes: EditFormData[];
  failures?: { id: string; reason: string }[];
};
