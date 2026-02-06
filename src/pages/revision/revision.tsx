import { useEffect, useState } from 'react';

import { Skeleton } from '@mantine/core';
import { t } from 'i18next';
import { LuCopy, LuFileEdit } from 'react-icons/lu';
import { useNavigate, useParams } from 'react-router-dom';

import { Images } from 'assets';
import { Breadcrumbs, RevisionSummaryCard, Tooltip } from 'components';
import { PARAMETERS, REVISIONS } from 'constants/endpoints';
import { ROUTES } from 'constants/routes';
import { useReactQuery } from 'hooks';
import useCopyToClipboard from 'hooks/use-copy-text';
import RevisionModal from 'pages/home/components/revision-modal';
import { initialRevisionFormState } from 'pages/home/components/revision-modal/revision-modal-data';
import { revisionsStore } from 'store';

import RevisionStyles from './revision-styles';

import type { RevisionFormState } from 'pages/home/components/revision-modal/revision-modal-types';
import type { OpCo, OpCoApiResponse, RevisionGet, Revision as RevisionType } from 'types';

const {
  container,
  banner,
  innerContainer,
  middleContainer,
  bannerTitle,
  bannerSubtitle,
  copyOption,
  editOption,
  lastContainer,
  dashboard,
  containerContent,
} = RevisionStyles();

const OpcoImages = {
  'North State': Images.nortStateLogo,
  Aeroman: Images.aeronmanLogo,
  'TechOps MX': Images.techopsmxLogo,
  Flightstar: Images.flightstarLogo,
  default: Images.mrohMainLogo,
};

const defaultRevenueItem = {
  id: 'blhs-revenue-management',
  name: t('pages.revenue-options.menu.blhs-revenue-management'),
};

function Revision() {
  const { revisionId } = useParams();
  const store = revisionsStore.getState();
  const {
    setSelectedRevision,
    setSelectedRevisionId,
    setOpcoCode,
    setCurrentTab,
    setCurrentSubmenuTab,
    setCurrentRevenueOptionTab,
    selectedRevisionId,
    setOpcoImage,
    opcoImage,
    setOpcoId,
    setRevisionCode,
    setSelectedReportTab,
  } = store;

  const [opcos, setOpcos] = useState<{ value: string; name: string; code: string }[]>([]);

  const navigate = useNavigate();

  useEffect(() => {
    setCurrentTab(t('pages.parameters.general-parameters-id'));
    setCurrentSubmenuTab('');
  }, [setCurrentTab, setCurrentSubmenuTab]);

  const onClickItem = (item: { id: string; name: string }) => {
    setCurrentTab(t('pages.parameters.revision-parameters-id'));
    setCurrentSubmenuTab(item.id);

    if (selectedRevisionId) {
      navigate(ROUTES.REVISION.BY_ID.PARAMETERS.replace(':revisionId', selectedRevisionId));
    }
  };

  const onClickRevenueOption = (item: { id: string; name: string }) => {
    setCurrentRevenueOptionTab(item.id);
    navigate(`/revision/${revisionId}/revenue-options`);
  };

  const onClickReportsOption = (item: { id: string; name: string }) => {
    navigate(`/revision/${revisionId}/reports/${item.id}`);
    setSelectedReportTab(item.id);
  };

  const onClickDynamicViewOption = (item: { id: string; name: string }) => {
    const match = item.id.match(/\d+/);

    const months = match ? Number(match[0]) : 12;

    navigate(`/revision/${revisionId}/dynamic-view?view=${months}`);
  };

  const { copyTextToClipboard } = useCopyToClipboard();
  const [open, setOpen] = useState(false);
  const [formState, setFormState] = useState<RevisionFormState>(initialRevisionFormState);
  const [localRevision, setLocalRevision] = useState<RevisionType | undefined>(undefined);
  const [opcoLogoSrc, setOpcoLogoSrc] = useState<string | null>(null);

  const HMSDynamicDescription = 'Graphical representation of the events configurations and distribution across the OpCo';
  const parametersDescription = 'Create and edit revision parameters for the current revision';
  const reportsDescription = 'Repository of key summary reports for better insights and decision-making';
  const dynamicViewOptions = [
    {
      id: '12-months',
      name: '12 Months (Current View)',
    },
    {
      id: '24-months',
      name: '24 Months',
    },
    {
      id: '36-months',
      name: '36 Months',
    },
  ];

  const currentOpco = opcos.find((company) => company.value === localRevision?.opCoId);

  const { isFetching } = useReactQuery<RevisionGet>({
    url: REVISIONS.BY_ID.INDEX(revisionId || ''),
    searchParams: {
      page: 1,
    },
    onSuccess: (response) => {
      if (response.data) {
        const revision = response.data;

        setSelectedRevision(revision.revisionName);
        setSelectedRevisionId(revision.revisionId);
        setLocalRevision(revision as unknown as RevisionType);
        setRevisionCode(revision.revisionCode.toString());

        const year = new Date(revision.year, 0, 1);

        setFormState({
          isNew: false,
          selected: revision as unknown as RevisionType,
          values: {
            isNew: false,
            closure: new Date(revision.closure),
            comment: revision.comment,
            isOfficial: revision.isOfficial,
            fromRevision: revision.fromRevision || '',
            year,
            week: revision.week.toString(),
            revisionName: revision.revisionName,
            opCo: revision.opCoId,
            revisionType: revision.revisionType,
            typeOfCopy: '',
            copyEndDate: null,
            copyStartDate: null,
            creationMethod: '',
          },
        });
      }
    },
  });

  const { isFetching: isFetchingOpcos } = useReactQuery<OpCoApiResponse<OpCo>>({
    url: PARAMETERS.OP_CO.FIND,
    onSuccess: (response) => {
      if (response.data) {
        const currentOptions = response.data.items.map((opco) => {
          return {
            name: opco.opcoName,
            value: opco.id,
            code: opco.opcoCode,
          };
        });

        setOpcos(currentOptions);
      }
    },
    onError: () => {
      setOpcos([]);
    },
    enabled: true,
  });

  useEffect(() => {
    if (opcos.length > 0 && localRevision?.opCoId) {
      const currentValue = opcos.find((opco) => opco.value === localRevision.opCoId);

      setOpcoImage(currentValue?.name || 'default');

      let opcoLogoSrc = 'default';

      if (currentOpco?.name && currentOpco.name in OpcoImages) {
        opcoLogoSrc = OpcoImages[currentOpco.name as keyof typeof OpcoImages];
      } else if (!isFetchingOpcos) {
        opcoLogoSrc = OpcoImages.default;
      }

      setOpcoLogoSrc(opcoLogoSrc);
      setOpcoCode(currentValue?.code);
      setOpcoId(currentValue?.value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opcos, localRevision?.opCoId, setOpcoImage, currentOpco?.name, isFetchingOpcos]);

  const onEditRevision = () => {
    setOpen(true);
  };

  const copyValues = [localRevision?.revisionName, localRevision?.revisionCode];

  return (
    <>
      <Skeleton visible={isFetching}>
        <Breadcrumbs
          customPaths={{ '/revision': `Revision ${localRevision?.revisionName}` }}
          ignoreLastSegment
          defaultFormmat
        />
      </Skeleton>

      <div className={container()}>
        <div className={banner()}>
          <Skeleton visible={isFetchingOpcos && isFetching} className={innerContainer()}>
            <div>{opcoLogoSrc && opcoImage ? <img width={252} height={45} src={opcoLogoSrc} alt="OpcoLogo" /> : null}</div>
          </Skeleton>

          <Skeleton visible={isFetching} className={middleContainer()}>
            <div>
              <div className={containerContent()}>
                <Tooltip label={localRevision?.revisionName} position="bottom-end">
                  <span className={bannerTitle()}>{localRevision?.revisionName}</span>
                </Tooltip>

                <span className={bannerSubtitle()}>
                  Revision Code:
                  {localRevision?.revisionCode}
                </span>
              </div>
            </div>
          </Skeleton>

          <div className={lastContainer()}>
            <div className={containerContent()}>
              <button
                className={copyOption()}
                onClick={() => copyTextToClipboard(copyValues.filter(Boolean).join(' '))}
                type="button">
                <LuCopy />
                Copy Info
              </button>

              <button className={editOption()} type="button" onClick={onEditRevision}>
                <LuFileEdit />
                Edit revision settings
              </button>
            </div>
          </div>
        </div>

        <div className={dashboard()}>
          <RevisionSummaryCard
            title="HMS Dynamic"
            description={HMSDynamicDescription}
            actionHref="#"
            listItems={dynamicViewOptions}
            onClickItem={onClickDynamicViewOption}
            onViewSection={() => onClickDynamicViewOption(dynamicViewOptions[0])}
          />

          <RevisionSummaryCard
            title="Revenue Options"
            description={t('pages.revenue-options.menu.description')}
            actionHref="x"
            listItems={[
              { id: 'blhs-revenue-management', name: t('pages.revenue-options.menu.blhs-revenue-management') },
              { id: 'events-management', name: t('pages.revenue-options.menu.events-management') },
            ]}
            onClickItem={onClickRevenueOption}
            onViewSection={() => onClickRevenueOption(defaultRevenueItem)}
          />

          <RevisionSummaryCard
            actionHref="#"
            title="Parameters"
            description={parametersDescription}
            listItems={[
              { id: t('pages.parameters.heatmap'), name: t('pages.parameters.heatmap') },
              { id: t('pages.parameters.block-restriction'), name: t('pages.parameters.block-restriction') },
              { id: t('pages.parameters.holidays'), name: t('pages.parameters.holidays') },
            ]}
            onClickItem={onClickItem}
            onViewSection={() => onClickItem({ id: t('pages.parameters.heat-map'), name: t('pages.parameters.heatmap') })}
          />

          <RevisionSummaryCard
            title="Reports"
            description={reportsDescription}
            actionHref="x"
            listItems={[
              { id: 'blh', name: t('pages.reports.type-of-report.revenue-database') },
              { id: 'forecast', name: t('pages.reports.type-of-report.forecast-report') },
              { id: 'hms', name: t('pages.reports.type-of-report.hms-report') },
            ]}
            onViewSection={() => onClickReportsOption({ id: t('pages.reports.type-of-report.revenue-database'), name: '' })}
            onClickItem={onClickReportsOption}
          />
        </div>

        <RevisionModal open={open} setOpen={setOpen} formState={formState} invalidate={() => {}} />
      </div>
    </>
  );
}

export default Revision;
