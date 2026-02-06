export interface MultiSelectOption<TData> {
  name: string;
  value: string;
  data?: TData;
}

export type MultiSelectProps<TData> = {
  options: MultiSelectOption<TData>[];
  placeholder?: string;
  values: MultiSelectOption<TData>[];
  onCheckOption: (option: MultiSelectOption<TData>) => void;
  onUncheckOption: (index: number | string) => void;
  label?: string;
  disabled?: boolean;
};
