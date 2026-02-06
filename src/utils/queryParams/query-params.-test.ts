import { describe, expect, it } from 'vitest';

import getSortSParams from './query-params';

import type { SortCriteria } from 'types/utils';

describe('getSortSParams', () => {
  it('should generate sortBy and sortDirection strings correctly', () => {
    const input: SortCriteria = {
      familyFleetName: 'none',
      fleetTypeName: 'asc',
      vehicleType: 'desc',
    };

    const result = getSortSParams(input);

    expect(result).toEqual({
      sortBy: 'fleetTypeName,vehicleType',
      sortDirection: 'asc,desc',
    });
  });

  it('should handle empty input correctly', () => {
    const input = {};

    const result = getSortSParams(input);

    expect(result).toEqual({
      sortBy: '',
      sortDirection: '',
    });
  });

  it('should handle an object with all values as "none"', () => {
    const input: SortCriteria = {
      familyFleetName: 'none',
      fleetTypeName: 'none',
    };

    const result = getSortSParams(input);

    expect(result).toEqual({
      sortBy: '',
      sortDirection: '',
    });
  });

  it('should handle an object with a single valid value', () => {
    const input: SortCriteria = {
      familyFleetName: 'asc',
    };

    const result = getSortSParams(input);

    expect(result).toEqual({
      sortBy: 'familyFleetName',
      sortDirection: 'asc',
    });
  });
});
