import { t } from 'i18next';

import { Tabs } from 'components';

import {
  Aircraft,
  Category,
  CheckTypeParameters,
  CustomerParameters,
  FleetTypeParameters,
  TypeOfRevisionParameters,
} from './general';
import FamilyFleetParameters from './general/family-fleet';
import { EventSizingParameter, Flags, HeatMap } from './revision';
import BlockRestriction from './revision/block-restriction';
import Hangar from './revision/hangar';
import { Holiday } from './revision/holiday';
import LineParameters from './revision/line';

const subNavigationGeneralParameters = [
  {
    id: t('pages.parameters.type-of-revision-id'),
    title: t('pages.parameters.typeOfRevision'),
    content: <TypeOfRevisionParameters />,
  },
  {
    id: t('pages.parameters.category'),
    title: t('pages.parameters.category'),
    content: <Category />,
  },

  {
    id: t('pages.parameters.customer'),
    title: t('pages.parameters.customer'),
    content: <CustomerParameters />,
  },
  {
    id: t('pages.parameters.family-fleet-id'),
    title: t('pages.parameters.family-fleet'),
    content: <FamilyFleetParameters />,
  },
  {
    id: t('pages.parameters.fleet-type-id'),
    title: t('pages.parameters.fleet-type'),
    content: <FleetTypeParameters />,
  },
  {
    id: t('pages.parameters.check-type-id'),
    title: t('pages.parameters.check-type'),
    content: <CheckTypeParameters />,
  },
  {
    id: t('pages.parameters.airCraft'),
    title: t('pages.parameters.airCraft'),
    content: <Aircraft />,
  },
];

const subNavigationRevisionParameters = [
  {
    id: t('pages.parameters.heatmap'),
    title: t('pages.parameters.heatmap'),
    content: <HeatMap />,
  },
  {
    id: t('pages.parameters.block-restriction'),
    title: t('pages.parameters.block-restriction'),
    content: <BlockRestriction />,
  },
  {
    id: t('pages.parameters.holidays'),
    title: t('pages.parameters.holidays'),
    content: <Holiday />,
  },
  {
    id: 'flags',
    title: t('pages.parameters.flags'),
    content: <Flags />,
  },
  {
    id: t('pages.parameters.hangar'),
    title: t('pages.parameters.hangar'),
    content: <Hangar />,
  },
  {
    id: t('pages.parameters.line.title'),
    title: t('pages.parameters.line.title'),
    content: <LineParameters />,
  },
  {
    id: t('pages.parameters.event-sizing.title'),
    title: t('pages.parameters.event-sizing.title'),
    content: <EventSizingParameter />,
  },
];

export function tabsGeneralParametersHeaders(defaultValue: string | undefined) {
  const generalParametersOptions = [
    t('pages.parameters.typeOfRevision'),
    t('pages.parameters.category'),
    t('pages.parameters.customer'),
    t('pages.parameters.family-fleet-id'),
    t('pages.parameters.fleet-type-id'),
    t('pages.parameters.check-type-id'),
    t('pages.parameters.airCraft'),
  ];
  const safeDefaultValue = defaultValue ?? '';
  const generalParametersDefaultvalue = generalParametersOptions.includes(safeDefaultValue)
    ? safeDefaultValue
    : t('pages.parameters.type-of-revision-id');

  return [
    {
      id: t('pages.parameters.general-parameters-id'),
      title: t('pages.parameters.general-parameters'),
      content: <Tabs variant="pills" tabs={subNavigationGeneralParameters} defaultValue={generalParametersDefaultvalue} />,
    },
    {
      id: t('pages.parameters.revision-parameters-id'),
      title: t('pages.parameters.revision-parameters'),
      content: (
        <Tabs
          variant="pills"
          tabs={subNavigationRevisionParameters}
          defaultValue={defaultValue || t('pages.parameters.heatmap')}
        />
      ),
    },
  ];
}
