import { useEffect, useMemo, useRef, useState } from 'react';

import { Popover } from '@mantine/core';
import dayjs from 'dayjs';
import { t } from 'i18next';
import { LuSearch, LuX } from 'react-icons/lu';

import { Input } from 'components';
import FORMATS from 'constants/formats';
import { useDebounce } from 'hooks';
import { getEventInOrder, hasAtLeastOneEvent } from 'utils';

import { filterHangarsByEventId } from '../dynamic-view-calendar/dynamic-view-calendar-utils';

import { inputContainerStyles, inputIcon, inputStyles, listItemStyles, listStyles } from './aircraft-search-styles';

import type { Hangars } from 'types';

type AircraftSearchProps = {
  searchText: string;
  setSearchText: (text: string) => void;
  hangarOptions: Hangars[];
  setFilteredHangars: React.Dispatch<React.SetStateAction<Hangars[]>>;
  filteredHangars: Hangars[];
};

function AircraftSearch({ setSearchText, hangarOptions, setFilteredHangars, filteredHangars }: AircraftSearchProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const debouncedSetSearchQuery = useDebounce(setSearchText, 500);

  const isSearchingRef = useRef(false);

  const clearSearch = () => {
    setSearchValue('');
    setSearchText('');
  };

  useEffect(() => {
    setIsOpen(searchValue !== '');
  }, [searchValue]);

  useEffect(() => {
    if (searchValue) {
      isSearchingRef.current = true;
    }
  }, [searchValue]);

  useEffect(() => {
    if (searchValue) {
      isSearchingRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hangarOptions]);

  const eventsOptions = useMemo(() => getEventInOrder(hangarOptions), [hangarOptions]);

  const hasResults = hasAtLeastOneEvent(hangarOptions);
  const shouldDisplayResults = !!searchValue && hasResults && !isSearchingRef.current;
  const shouldDisplayNoResults = !!searchValue && !hasResults && !isSearchingRef.current;

  const handleOnEvent = (eventId: string) => {
    const newHangars = filterHangarsByEventId(filteredHangars, eventId);

    setFilteredHangars(newHangars);
    setIsOpen(false);
  };

  return (
    <Popover
      width="target"
      position="bottom"
      transitionProps={{ duration: 1 }}
      zIndex={350}
      opened={isOpen}
      onChange={(state) => setIsOpen(state)}
      offset={{ mainAxis: 0, crossAxis: 0 }}>
      <Popover.Target>
        <Input
          size="small"
          inputContainerProps={{
            className: inputContainerStyles({ isOpen }),
          }}
          className={inputStyles()}
          placeholder={t('pages.dynamic-view.explore-section.search-aircraft')}
          startAdornment={<LuSearch size={24} className={inputIcon()} />}
          value={searchValue}
          onChange={(e) => {
            setSearchValue(e.target.value);
            debouncedSetSearchQuery(e.target.value);
          }}
          endAdornment={searchValue ? <LuX className={inputIcon()} size={24} onClick={clearSearch} /> : null}
        />
      </Popover.Target>

      <Popover.Dropdown className="p-0">
        {shouldDisplayNoResults && (
          <ul className={listStyles()}>
            <li className={listItemStyles()}>
              <p>No result found</p>
            </li>
          </ul>
        )}

        {shouldDisplayResults && (
          <ul className={listStyles()}>
            {eventsOptions.map((event) => (
              <li
                key={event.id}
                className={listItemStyles()}
                onClick={() => handleOnEvent(event.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    handleOnEvent(event.id);
                  }
                }}>
                <p>
                  {`${event.customer} – ${event.fleetType} – ${event?.tailNumber} – ${event?.shipNumber} – ${event.checkType}`}

                  {event?.additionalInformation ? ` – ${event.additionalInformation}` : ''}
                </p>

                <p className="italic">
                  {`Date In: ${dayjs(event.initialDate).format(FORMATS.DATE.DAY_MONTH_YEAR_TWO_DIGIT_DASH)}, Date Out: ${dayjs(event.endDate).format(FORMATS.DATE.DAY_MONTH_YEAR_TWO_DIGIT_DASH)}, TAT: ${event.tat}`}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Popover.Dropdown>
    </Popover>
  );
}

export default AircraftSearch;
