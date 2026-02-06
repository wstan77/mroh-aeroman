import type { Ref } from 'react';

import { Group, Radio, Tooltip } from '@mantine/core';
import { CiCircleInfo } from 'react-icons/ci';

import type { RadioProps as MantineRadioProps } from '@mantine/core';

type RadioOption = {
  value: string;
  label: string;
  tooltip?: string;
};

export type RadioButtonProps = MantineRadioProps & {
  variant?: 'group' | 'single';
  options?: RadioOption[];
  ref?: Ref<HTMLInputElement>;
};

function RadioButton(props: RadioButtonProps) {
  const { variant, name, label, description, value, options, ref, ...rest } = props;
  const radioOptions = options ?? [];

  if (variant === 'group') {
    let groupValue = '';

    if (typeof value === 'string') {
      groupValue = value;
    } else if (value !== undefined && value !== null) {
      groupValue = String(value);
    }

    return (
      <Radio.Group name={name} label={label} description={description} value={groupValue}>
        <Group mt="xl">
          {radioOptions.map((opt) => (
            <div key={opt.value} className="flex gap-2">
              <Radio
                key={opt.value}
                value={opt.value}
                label={opt.label}
                ref={ref}
                {...rest}
                color="#B51B32"
                variant="outline"
              />

              {opt.tooltip && (
                <Tooltip
                  label={opt.tooltip}
                  color="white"
                  withArrow
                  multiline
                  w={270}
                  classNames={{ tooltip: 'text-gray-950' }}>
                  <span>
                    <CiCircleInfo size={20} className="text-[#697185]" />
                  </span>
                </Tooltip>
              )}
            </div>
          ))}
        </Group>
      </Radio.Group>
    );
  }

  if (variant === 'single') {
    return <Radio value={value} label={label} ref={ref} {...rest} color="#B51B32" variant="outline" />;
  }

  return null;
}

export default RadioButton;
