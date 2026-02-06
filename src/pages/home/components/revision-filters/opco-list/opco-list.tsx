import OpcoListStyles from './opco-list-styles';

import type { OpCo } from 'types';

type OpcoListProps = {
  selectedOpcos: string[];
  handleOpcos: (code: string) => void;
  options: OpCo[];
};

function OpcoList({ selectedOpcos, handleOpcos, options }: OpcoListProps) {
  const { checkbox, checkboxContainer, label } = OpcoListStyles({});

  return (
    <div className={checkboxContainer()}>
      {options.map((value) => (
        <label key={value.id} className={label()}>
          <input
            type="checkbox"
            checked={selectedOpcos.includes(value.id)}
            onChange={() => handleOpcos(value.id)}
            className={checkbox()}
          />

          {value.opcoName}
        </label>
      ))}
    </div>
  );
}

export default OpcoList;
