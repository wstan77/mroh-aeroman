import { useTranslation } from 'react-i18next';
import { LuX } from 'react-icons/lu';

import Chip from 'components/chip';

import type { OpCo } from 'types';

const FilterKey = {
  Company: 'Company',
  RevisionName: 'Revision Name',
  RevisionCode: 'Revision Code',
  WeekNumber: 'Week Number',
  IsOfficial: 'Official revision',
} as const;

type FilterSummaryProps = {
  data: {
    [FilterKey.Company]: { data: string[]; onClear: (value: string[]) => void };
    [FilterKey.RevisionName]: { data: string[]; onClear: (value: string[]) => void };
    [FilterKey.RevisionCode]: { data: string[]; onClear: (value: string[]) => void };
    [FilterKey.WeekNumber]: { data: string[]; onClear: (value: string[]) => void };
    [FilterKey.IsOfficial]: { data: boolean | undefined; onClear: (value: boolean) => void };
  };
  opcoList: OpCo[];
};

function FilterSummary({ data, opcoList }: FilterSummaryProps) {
  const { t } = useTranslation();

  return (
    <div className="items flex flex-wrap gap-2">
      {Object.entries(data).map(([key, value]) => {
        const valueData = value.data;

        if ((Array.isArray(valueData) && valueData.length === 0) || valueData === undefined) {
          return null;
        }

        return (
          <Chip key={key}>
            {typeof valueData === 'boolean' ? (
              <>
                <strong>{`${t('pages.home.official-revision')}:`}</strong>

                {t('pages.home.revision-official')}
              </>
            ) : (
              <>
                <strong>{`${key}:`}</strong>

                {key === 'Company' && Array.isArray(valueData)
                  ? valueData
                      .map((code) => {
                        const opco = opcoList.find((opco) => opco.id === code);

                        return opco?.opcoName || code;
                      })
                      .join(', ')
                  : (() => {
                      if (Array.isArray(valueData)) {
                        return valueData.join(', ');
                      }

                      return null;
                    })()}
              </>
            )}

            <LuX
              className="cursor-pointer"
              onClick={() => {
                let clearValue: string[] | boolean | undefined;

                if (key === FilterKey.IsOfficial) {
                  clearValue = undefined;
                } else if (typeof valueData === 'boolean') {
                  clearValue = false;
                } else {
                  clearValue = [];
                }

                (value.onClear as (v: typeof clearValue) => void)(clearValue);
              }}
            />
          </Chip>
        );
      })}
    </div>
  );
}

export default FilterSummary;
