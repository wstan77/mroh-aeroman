import type { InputProps } from '../input/input-types';

export interface InputNumberProps extends Omit<InputProps, 'type' | 'inputMode'> {
  decimals?: number;
  allowDecimals?: boolean;
}
