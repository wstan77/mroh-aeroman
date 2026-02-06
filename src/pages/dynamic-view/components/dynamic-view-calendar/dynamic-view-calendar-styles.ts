import { tv } from 'tailwind-variants';

export const CalendarStyles = tv({
  slots: {
    container: 'flex h-screen w-screen max-w-[1213px] flex-col bg-gray-50',
    calendar: 'm-4 flex flex-1 flex-col overflow-hidden rounded-lg',
    calendarHeader: 'flex h-10 max-h-6',
    headerFixed: 'w-[67px]',
    hangarNameContainer:
      'flex min-w-[33px] flex-1 flex-col items-center justify-center border-r-[0.985px] border-solid border-[#E0E5F1] bg-white text-[13px] font-bold shadow-[0px_1.971px_3.941px_0px_rgba(17,24,39,0.16)]',
    headerCell:
      'height-[24px] flex-1 content-center border-r border-gray-200 bg-white text-center text-[11px] font-bold uppercase text-gray-500',
    cellFixed: 'flex h-fit',
    hangarWrapper: 'flex',
    hangarName: 'text-lg mb-2 text-center',
    lineName:
      'text-sm text-shadow-sm flex min-h-[66px] min-w-[33px] flex-1 items-center justify-center border-b border-r border-gray-200 bg-white py-1 text-center text-gray-800 shadow-md',
    hangarContent: 'flex flex-1 flex-col',
    lineRow: 'flex flex-1 bg-neutral-200',
    dropCell:
      'relative min-h-[50px] flex-1 border border-gray-200 p-1 after:pointer-events-none after:absolute after:left-0 after:top-1/2 after:h-xxxxs after:w-full after:-translate-y-1/2 after:transform after:border-t after:border-dashed after:border-[#E0E5F1B2] after:content-[""]',
    draggableEvent: 'cursor-grab rounded bg-blue-200 p-1 text-center',
    calendarBody: 'flex flex-1 flex-col',
  },
});
