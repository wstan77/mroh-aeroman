import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

const { DEV } = process.env;

type RevisionsStore = {
  selectedRevision: string | undefined;
  selectedRevisionId: string | undefined;
  opcoImage: string | undefined;
  opcoCode: string | undefined;
  opcoId: string | undefined; // NEW
  revisionCode: string | undefined;
  currentTab: string | undefined;
  currentSubmenuTab: string | undefined;
  currentRevenueOptionTab: string | undefined;
  selectedReportTab: string | undefined;
  setSelectedRevision: (id: string | undefined) => void;
  setSelectedRevisionId: (id: string | undefined) => void;
  setOpcoImage: (image: string | undefined) => void;
  setOpcoCode: (code: string | undefined) => void;
  setOpcoId: (id: string | undefined) => void;
  setRevisionCode: (code: string | undefined) => void;
  setCurrentTab: (tab: string | undefined) => void;
  setCurrentSubmenuTab: (submenuTab: string | undefined) => void;
  setCurrentRevenueOptionTab: (revenueTab: string | undefined) => void;
  setSelectedReportTab: (tab: string | undefined) => void;
  resetSelectedReportTab: () => void;
  resetSelectedRevision: () => void;
  resetSelectedRevisionId: () => void;
  resetOpcoImage: () => void;
  resetOpcoCode: () => void;
  resetOpcoId: () => void;
  resetRevisionCode: () => void;
  resetCurrentTab: () => void;
  resetCurrentSubmenuTab: () => void;
  resetCurrentRevenueOptionTab: () => void;
  resetAll: () => void;
};

export const initialRevisionsStore: Pick<
  RevisionsStore,
  | 'selectedRevision'
  | 'selectedRevisionId'
  | 'opcoImage'
  | 'opcoCode'
  | 'opcoId'
  | 'revisionCode'
  | 'currentTab'
  | 'currentSubmenuTab'
  | 'currentRevenueOptionTab'
  | 'selectedReportTab'
> = {
  selectedRevision: undefined,
  selectedRevisionId: undefined,
  opcoImage: undefined,
  opcoCode: undefined,
  opcoId: undefined,
  revisionCode: undefined,
  currentTab: undefined,
  currentSubmenuTab: undefined,
  currentRevenueOptionTab: undefined,
  selectedReportTab: undefined,
};

export const revisionsStore = create<RevisionsStore>()(
  devtools(
    persist(
      (set) => ({
        ...initialRevisionsStore,
        setSelectedRevision: (id) => {
          set({ selectedRevision: id }, false, 'setSelectedRevision');
        },
        setSelectedRevisionId: (id) => {
          set({ selectedRevisionId: id }, false, 'setSelectedRevisionId');
        },
        setOpcoImage: (image) => {
          set({ opcoImage: image }, false, 'setOpcoImage');
        },
        setOpcoCode: (code) => {
          set({ opcoCode: code }, false, 'setOpcoCode');
        },
        setOpcoId: (id) => {
          set({ opcoId: id }, false, 'setOpcoId');
        },
        setRevisionCode: (code) => {
          set({ revisionCode: code }, false, 'setRevisionCode');
        },
        setCurrentTab: (tab) => {
          set({ currentTab: tab }, false, 'setCurrentTab');
        },
        setCurrentSubmenuTab: (submenuTab) => {
          set({ currentSubmenuTab: submenuTab }, false, 'setCurrentSubmenuTab');
        },
        setCurrentRevenueOptionTab: (revenueTab) => {
          set({ currentRevenueOptionTab: revenueTab }, false, 'setCurrentRevenueOptionTab');
        },
        setSelectedReportTab: (tab) => {
          set({ selectedReportTab: tab }, false, 'setSelectedReportTab');
        },
        resetSelectedReportTab: () => {
          set({ selectedReportTab: undefined }, false, 'resetSelectedReportTab');
        },
        resetSelectedRevision: () => {
          set({ selectedRevision: undefined }, false, 'resetSelectedRevision');
        },
        resetSelectedRevisionId: () => {
          set({ selectedRevisionId: undefined }, false, 'resetSelectedRevisionId');
        },
        resetOpcoImage: () => {
          set({ opcoImage: undefined }, false, 'resetOpcoImage');
        },
        resetOpcoCode: () => {
          set({ opcoCode: undefined }, false, 'resetOpcoCode');
        },
        resetOpcoId: () => {
          set({ opcoId: undefined }, false, 'resetOpcoId');
        },
        resetRevisionCode: () => {
          set({ revisionCode: undefined }, false, 'resetRevisionCode');
        },
        resetCurrentTab: () => {
          set({ currentTab: undefined }, false, 'resetCurrentTab');
        },
        resetCurrentSubmenuTab: () => {
          set({ currentSubmenuTab: undefined }, false, 'resetCurrentSubmenuTab');
        },
        resetCurrentRevenueOptionTab: () => {
          set({ currentRevenueOptionTab: undefined }, false, 'resetCurrentRevenueOptionTab');
        },
        resetAll: () => {
          set(
            {
              selectedRevision: undefined,
              selectedRevisionId: undefined,
              opcoImage: undefined,
              opcoCode: undefined,
              opcoId: undefined,
              revisionCode: undefined,
              currentTab: undefined,
              currentSubmenuTab: undefined,
              currentRevenueOptionTab: undefined,
              selectedReportTab: undefined,
            },
            false,
            'resetAll',
          );

          localStorage.removeItem('revisions-storage');
        },
      }),
      {
        name: 'revisions-storage',
        partialize: (state) => ({
          selectedRevision: state.selectedRevision,
          selectedRevisionId: state.selectedRevisionId,
          opcoCode: state.opcoCode,
          opcoId: state.opcoId,
          opcoImage: state.opcoImage,
          revisionCode: state.revisionCode,
        }),
      },
    ),
    {
      name: 'revisions',
      enabled: String(DEV) === 'true',
    },
  ),
);
