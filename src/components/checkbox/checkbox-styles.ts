import { tv } from 'utils';

const CheckboxStyles = tv({
  base: [
    'appearance-none rounded border border-gray-300',
    'checked:border-transparent checked:bg-cardinal-700',
    'data-[indeterminate=true]:border-transparent data-[indeterminate=true]:bg-cardinal-700',
    'disabled:checked:border-gray-200 disabled:checked:bg-transparent',
    'hover:border-cardinal-500 hover:checked:border-transparent hover:checked:bg-cardinal-500 hover:data-[indeterminate=true]:bg-cardinal-500',
  ],
});

export default CheckboxStyles;
