import { useState } from 'react';

import { Switch } from '@mantine/core';

import { withMemoization } from 'utils';

import ToggleStyles from './toggle-styles';

import type { SwitchProps } from '@mantine/core';

type ToggleProps = SwitchProps & {
  checked?: boolean;
};

function ToggleComponent(props: ToggleProps) {
  const { checked = false, onChange, ...rest } = props;
  const [localChecked, setLocalChecked] = useState(checked);

  return (
    <Switch
      {...rest}
      className={ToggleStyles()}
      styles={{ track: { height: '24px', width: '44px' } }}
      color="#CA2539"
      checked={localChecked}
      onChange={(event) => {
        setLocalChecked(event.currentTarget.checked);

        if (onChange) {
          onChange(event);
        }
      }}
    />
  );
}

const Toggle = withMemoization({ Component: ToggleComponent, watchedProps: ['checked'] });

export default Toggle;
