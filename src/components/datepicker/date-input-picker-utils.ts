import type { DatePickerType, DatePickerValue } from '@mantine/dates';

type initialValueArg<T extends DatePickerType> = {
  defaultValue: DatePickerValue<T> | undefined;
  type: T;
};

export function initialValueMaker<T extends DatePickerType>({ defaultValue, type }: initialValueArg<T>): DatePickerValue<T> {
  switch (true) {
    case defaultValue !== undefined: {
      return defaultValue;
    }

    case type === 'range': {
      return [null, null] as DatePickerValue<T>;
    }

    case type === 'multiple': {
      return [] as unknown as DatePickerValue<T>;
    }

    default: {
      return null as DatePickerValue<T>;
    }
  }
}
