import { useCallback, useEffect, useState } from 'react';

import { Popover } from '@mantine/core';
import { LuSearch, LuX } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';

import Button from 'components/button';
import Input from 'components/input';
import ROUTES from 'constants/routes';

import {
  containerStyles,
  goToRevisionBtnStyles,
  inputContainerStyles,
  inputIcon,
  inputMainContainerStyles,
  inputStyles,
  listItemStyles,
  seeAllResultsStyles,
  titleStyles,
} from './search-revision-styles';

import type { UseReactQueryDebouncedRequest } from 'hooks/use-react-query/use-react-query-types';
import type { Revision } from 'types/api';

type SearchRevisionProps = {
  searchValue: string;
  setSearchValue: (value: string) => void;
  debouncedRequest: (args: UseReactQueryDebouncedRequest) => void;
  items: Revision[];
};

const SUGGESTIONS_LIMIT = 6;

function SearchRevision({ searchValue, setSearchValue, debouncedRequest, items }: SearchRevisionProps) {
  const [selectedRevision, setSelectedRevision] = useState<Revision | null>(null);
  const [goToRevision, setGoToRevision] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const navigate = useNavigate();

  const handleOnChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    debouncedRequest({
      time: 500,
      listener: true,
    });

    setSearchValue(event.target.value);
  };

  useEffect(() => {
    if (searchValue !== '' && items.length > 0 && !selectedRevision) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  }, [items.length, searchValue, selectedRevision]);

  const handleClearSelection = useCallback(() => {
    setSelectedRevision(null);
    setSearchValue('');
    setGoToRevision(false);
  }, [setSearchValue]);

  useEffect(() => {
    if (searchValue === '' && (selectedRevision !== null || goToRevision !== false)) {
      handleClearSelection();
    }
  }, [handleClearSelection, searchValue, selectedRevision, goToRevision]);

  const handleSelectRevision = (item: Revision) => {
    setSelectedRevision(item);
    setSearchValue(item.revisionName);
    setGoToRevision(true);
    setIsOpen(false);
  };

  const handleRedirect = () => {
    if (selectedRevision) {
      navigate(ROUTES.REVISION.BY_ID.INDEX.replace(':revisionId', selectedRevision.revisionId));
    }
  };

  const handleSeeAllResults = () => {
    setIsOpen(false);
  };

  return (
    <div className={containerStyles()}>
      <h5 className={titleStyles()}>Latest Revisions</h5>

      <div className={inputMainContainerStyles()}>
        <Popover
          width="target"
          position="bottom"
          transitionProps={{
            duration: 1,
          }}
          zIndex={298}
          opened={isOpen}
          offset={{ mainAxis: 0, crossAxis: 0 }}>
          <Popover.Target>
            <Input
              inputContainerProps={{
                className: inputContainerStyles({
                  isOpen,
                }),
              }}
              className={inputStyles()}
              placeholder="Search revisions"
              startAdornment={<LuSearch size={24} className={inputIcon()} />}
              endAdornment={
                selectedRevision || searchValue ? (
                  <LuX className={inputIcon()} size={24} onClick={handleClearSelection} />
                ) : null
              }
              value={searchValue}
              onChange={handleOnChange}
              onClick={() => setIsOpen((prev) => !prev)}
            />
          </Popover.Target>

          <Popover.Dropdown className="p-0">
            {searchValue && (
              <>
                <ul>
                  {items.slice(0, SUGGESTIONS_LIMIT).map((item) => (
                    <li
                      key={item.revisionName}
                      className={listItemStyles()}
                      onClick={() => handleSelectRevision(item)}
                      onKeyDown={() => handleSelectRevision(item)}>
                      {item.revisionName}
                    </li>
                  ))}
                </ul>

                {items.length > 0 && (
                  <div className={seeAllResultsStyles()} onClick={handleSeeAllResults} onKeyUp={handleSeeAllResults}>
                    See all results
                  </div>
                )}
              </>
            )}
          </Popover.Dropdown>
        </Popover>

        <Button
          variant="primary"
          size="large"
          disabled={!goToRevision}
          onClick={handleRedirect}
          className={goToRevisionBtnStyles()}>
          Go to revision
        </Button>
      </div>
    </div>
  );
}

export default SearchRevision;
