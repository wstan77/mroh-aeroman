import { useState } from 'react';

import { FormSelect } from 'components/react-hook-form';
import { PARAMETERS } from 'constants/endpoints';
import { useReactQuery } from 'hooks';

import Select from '../select';

import type { SelectOption, SelectProps } from '../select-types';
import type { FieldValues, UseControllerProps } from 'react-hook-form';
import type { OpCo, OpCoApiResponse } from 'types';

type OpcoSelectProps<T extends FieldValues> = Omit<SelectProps<OpCo>, 'options'> & {
  valueKey?: keyof OpCo;
  controller?: UseControllerProps<T>;
};

function Opco<T extends FieldValues>(props: OpcoSelectProps<T>) {
  const { controller, valueKey = 'id', ...rest } = props;
  const [options, setOptions] = useState<SelectOption<OpCo>[]>([]);

  const { isFetching } = useReactQuery<OpCoApiResponse<OpCo>>({
    url: PARAMETERS.OP_CO.FIND,
    onSuccess: (response) => {
      if (response.data) {
        const currentOptions: SelectOption<OpCo>[] = response.data.items.map((opco) => {
          return {
            name: opco.opcoName,
            value: opco[valueKey].toString(),
            data: opco,
          };
        });

        setOptions(currentOptions);
      }
    },
    onError: () => {
      setOptions([]);
    },
  });

  return controller ? (
    <FormSelect loading={isFetching} disabled={isFetching} options={options} controller={controller} {...rest} />
  ) : (
    <Select options={options} loading={isFetching} {...rest} />
  );
}

export default Opco;
