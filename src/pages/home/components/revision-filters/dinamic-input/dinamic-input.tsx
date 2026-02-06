import type { ChangeEvent, KeyboardEvent } from 'react';
import { useEffect, useState } from 'react';

import { useTranslation } from 'react-i18next';

import Input from 'components/input';
import { REVISIONS } from 'constants/endpoints';
import { useDebounce, useReactQuery } from 'hooks';

import DinamicInputStyles from './dinamic-input-styles';

import type { SuggestionResult } from 'types';

type Item = {
  text: string;
  checked: boolean;
};

interface ActiveFilters {
  opCoIds: string[];
  revisionNames: string[];
  revisionCodes: string[];
  weekNumbers: string;
  isOfficial: boolean | undefined;
}

type DinamicInputProps = {
  handleInputs: (value: string[]) => void;
  currentInputs: string[];
  placeholder: string;
  type: 'revisionName' | 'revisionCode' | 'week';
  activeFilters: ActiveFilters;
};

const { enterButton, checkbox, optionsStyle, onOptionStyle, inputOption } = DinamicInputStyles({});

function DinamicInput(props: DinamicInputProps) {
  const { handleInputs, currentInputs, placeholder, type, activeFilters } = props;

  const [inputValue, setInputValue] = useState<string>('');
  const [searchValue, setSearchValue] = useState<string>('');
  const [isOptionOpen, setIsOptionOpen] = useState<boolean>(false);
  const debouncedSetSearchQuery = useDebounce(setSearchValue, 500);

  const [items, setItems] = useState<Item[]>([]);

  const { t } = useTranslation();

  const handleAddItem = () => {
    const trimmed = inputValue.trim();

    if (trimmed && !items.some((item) => item.text === trimmed)) {
      const newItem: Item = { text: trimmed, checked: true };

      setItems([...items, newItem]);
      setInputValue('');
      setSearchValue('');
      handleInputs([...currentInputs, newItem.text]);
    }

    setIsOptionOpen(false);
  };

  useEffect(() => {
    const newItems = currentInputs.map((text) => ({ text, checked: true }));

    setItems(newItems);
  }, [currentInputs]);

  const handleOnOption = (option: string) => {
    if (!items.some((item) => item.text === option)) {
      const newItem: Item = { text: option, checked: true };

      setItems([...items, newItem]);
      handleInputs([...currentInputs, newItem.text]);
    }

    setInputValue('');
    setSearchValue('');
    setIsOptionOpen(false);
  };

  const cleanedFilters = Object.fromEntries(
    Object.entries(activeFilters).filter(([_, value]) => {
      if (Array.isArray(value)) {
        return value.length > 0;
      }

      if (typeof value === 'string') {
        return value.trim() !== '';
      }

      return value !== undefined;
    }),
  );

  const { response } = useReactQuery<SuggestionResult>({
    url: REVISIONS.SUGGESTIONS,
    searchParams: {
      limit: 5,
      field: type === 'revisionName' || type === 'revisionCode' ? type : undefined,
      searchText: searchValue.trim() ? searchValue : '',
      ...cleanedFilters,
    },
    onSuccess: (response) => {
      if (response.data) {
        setIsOptionOpen(true);
      }
    },
    onError: () => {
      setIsOptionOpen(false);
    },
    enabled: type !== 'week' && searchValue.trim().length > 0,
  });

  const toggleCheckbox = (index: number) => {
    const updatedItems = items.map((item, idx) => (idx === index ? { ...item, checked: !item.checked } : item));

    setItems(updatedItems);

    const updatedCheckedItems = updatedItems.filter((item) => item.checked).map((item) => item.text);

    handleInputs(updatedCheckedItems);
  };

  const handleInputChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    let value = e.target.value;

    if (type === 'week') {
      value = value.replace(/\D/g, '').slice(0, 2);
    }

    setInputValue(value);
    debouncedSetSearchQuery(value);
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter') {
      handleAddItem();
    }
  };

  const EnterButton = (
    <span className={enterButton()} onClick={handleAddItem} onKeyDown={handleKeyPress}>
      {t('pages.home.enter-button')}
    </span>
  );

  return (
    <div>
      <div className="flex gap-8">
        <Input
          onKeyDown={(e) => handleKeyPress(e)}
          value={inputValue}
          onChange={(e) => handleInputChange(e)}
          placeholder={placeholder}
          endAdornment={EnterButton}
          className="w-full"
        />
      </div>

      {(response?.data?.suggestions ?? []).length > 0 && isOptionOpen && (
        <ul className={optionsStyle()}>
          {response?.data?.suggestions?.map((option: string) => (
            <li
              key={option}
              className={onOptionStyle()}
              onClick={() => handleOnOption(option)}
              onKeyDown={(e) => e.key === 'Enter' && handleOnOption(option)}>
              {option}
            </li>
          ))}
        </ul>
      )}

      <ul className="mt-5 pl-5">
        {items.map((item, index) => (
          <li key={item.text} className={inputOption()}>
            <input
              type="checkbox"
              checked={item.checked || false}
              onChange={() => toggleCheckbox(index)}
              className={checkbox()}
            />

            <span className="max-w-[310px] break-all">{item.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default DinamicInput;
