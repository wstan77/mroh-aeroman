import type { ChangeEvent } from 'react';

import { t } from 'i18next';
import { Controller } from 'react-hook-form';

import Checkbox from 'components/checkbox';

import type { FieldValues, UseControllerProps } from 'react-hook-form';

export type FormMultiCheckboxProps<T extends FieldValues> = {
  checkAll?: boolean;
  options: { label: string; value: string }[];
  controller: UseControllerProps<T>;
};

export function FormMultiCheckbox<T extends FieldValues>({ options, controller, checkAll }: FormMultiCheckboxProps<T>) {
  return (
    <Controller
      {...controller}
      render={({ field, fieldState }) => {
        const selected = Array.isArray(field.value) ? [...(field.value as string[])] : [];
        const { error } = fieldState;
        const hasError = Boolean(error);

        const isSelected = (item: string) => selected.includes(item);

        const handleChange = (item: string) => {
          if (!isSelected(item)) {
            const next = [...selected, item];

            field.onChange(next);

            return;
          }

          const filtered = selected.filter((s) => s !== item);

          field.onChange(filtered);
        };

        const selectAll = (evt: ChangeEvent<HTMLInputElement>) => {
          const checked = evt.target.checked;

          if (checked) {
            field.onChange(options.map((o) => o.value));
          } else {
            field.onChange([]);
          }
        };

        return (
          <div>
            <div className="flex gap-3">
              {checkAll && (
                <Checkbox
                  key="all"
                  label={t('pages.reports.cards.select-all')}
                  checked={selected.length === options.length}
                  onChange={selectAll}
                  error={hasError}
                />
              )}

              {options.map((option) => (
                <Checkbox
                  key={option.value}
                  label={option.label}
                  checked={isSelected(option.value)}
                  onChange={() => handleChange(option.value)}
                  error={hasError}
                />
              ))}
            </div>

            {error?.message && <p className="mt-1 text-red-500">{error.message}</p>}
          </div>
        );
      }}
    />
  );
}
