import type { ChangeEvent, KeyboardEvent } from 'react';
import { useEffect, useRef, useState } from 'react';

import { useTranslation } from 'react-i18next';

import Input from 'components/input';
import { useDebounce, useReactQuery } from 'hooks';

import DinamicInputStyles from './dinamic-filter-input-styles';

type Item = {
  text: string;
  checked: boolean;
};

type HasItems<TItem> = {
  items: TItem[];
};

type DinamicInputProps<TItem> = {
  endPoint: string;
  getOptionLabel?: (item: TItem) => string;
  getOptionKey?: (item: TItem, index: number) => React.Key;
  onChange?: (value: string[]) => void;
  selectedItems?: string[];
  searchParamName?: string;
};

const { enterButton, checkbox, optionsStyle, onOptionStyle, inputOption } = DinamicInputStyles({});

const defaultSelectedItems: string[] = [];

function DinamicFilterInput<TItem>({
  endPoint,
  getOptionLabel,
  getOptionKey,
  onChange,
  selectedItems = defaultSelectedItems,
  searchParamName = 'searchText',
}: DinamicInputProps<TItem>) {
  const [inputValue, setInputValue] = useState<string>('');
  const [searchValue, setSearchValue] = useState<string>('');
  const [isOptionOpen, setIsOptionOpen] = useState<boolean>(false);
  const debouncedSetSearchQuery = useDebounce(setSearchValue, 500);
  const [items, setItems] = useState<Item[]>([]);
  const ignoreNextResponseRef = useRef(false);

  const { t } = useTranslation();

  const labelOf = (item: TItem) => (getOptionLabel ? getOptionLabel(item) : String(item));
  const keyOf = (item: TItem, idx: number) => (getOptionKey ? getOptionKey(item, idx) : idx);

  useEffect(() => {
    setItems(selectedItems.map((text) => ({ text, checked: true })));
  }, [selectedItems]);

  useEffect(() => {
    if (searchValue.trim().length === 0) {
      setIsOptionOpen(false);
    }
  }, [searchValue]);

  const notifyChanges = (items: Item[]) => {
    const selectedValues = items.filter((item) => item.checked).map((item) => item.text);

    onChange?.(selectedValues);
  };

  const handleAddItem = () => {
    const trimmed = inputValue.trim();

    if (!trimmed) {
      return;
    }

    const exists = items.some((item) => item.text === trimmed);

    if (!exists) {
      const newItem: Item = { text: trimmed, checked: true };

      const updatedItems = [...items, newItem];

      setItems(updatedItems);
      notifyChanges(updatedItems);
    }

    setInputValue('');
    setSearchValue('');
    setIsOptionOpen(false);
  };

  const handleOnOption = (option: TItem) => {
    const text = labelOf(option);
    const exists = items.some((item) => item.text === text);

    if (!exists) {
      const newItem: Item = { text, checked: true };
      const updatedItems = [...items, newItem];

      setItems(updatedItems);
      notifyChanges(updatedItems);
    }

    setInputValue('');
    setSearchValue('');
    setIsOptionOpen(false);
  };

  const { response } = useReactQuery<HasItems<TItem>>({
    url: endPoint,
    searchParams: {
      limit: 5,
      [searchParamName]: searchValue.trim() ? searchValue : '',
    },
    onSuccess: (response) => {
      if (ignoreNextResponseRef.current || searchValue.trim().length === 0) {
        setIsOptionOpen(false);

        return;
      }

      if (response.data) {
        setIsOptionOpen(true);
      }
    },
    onError: () => {
      setIsOptionOpen(false);
    },
    enabled: searchValue.trim().length > 0,
  });

  const toggleCheckbox = (index: number) => {
    setItems((prevItems) => {
      const item = prevItems[index];
      let updatedItems: Item[];

      if (item.checked) {
        updatedItems = prevItems.filter((_, i) => i !== index);
      } else {
        updatedItems = prevItems.map((it, i) => (i === index ? { ...it, checked: true } : it));
      }

      notifyChanges(updatedItems);

      return updatedItems;
    });
  };

  const handleInputChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;

    setInputValue(value);
    debouncedSetSearchQuery(value);

    if (value.trim().length > 0) {
      ignoreNextResponseRef.current = false;
    }
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter') {
      handleAddItem();
      setIsOptionOpen(false);
      ignoreNextResponseRef.current = true;
    }
  };

  const EnterButton = (
    <span className={enterButton()} onClick={handleAddItem} onKeyDown={handleKeyPress}>
      {t('pages.home.enter-button')}
    </span>
  );

  const suggestions = response?.data?.items ?? [];

  return (
    <div>
      <div className="flex gap-8">
        <Input
          onKeyDown={handleKeyPress}
          value={inputValue}
          onChange={handleInputChange}
          placeholder="text"
          endAdornment={EnterButton}
          className="w-full"
        />
      </div>

      {suggestions.length > 0 && isOptionOpen && (
        <ul className={optionsStyle()}>
          {suggestions.map((option, idx) => (
            <li
              key={keyOf(option, idx)}
              className={onOptionStyle()}
              onClick={() => handleOnOption(option)}
              onKeyDown={(e) => e.key === 'Enter' && handleOnOption(option)}>
              {labelOf(option)}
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

export default DinamicFilterInput;
