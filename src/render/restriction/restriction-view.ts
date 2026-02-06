import { View } from '../view/view';

import type { DynamicViewblockRestriction } from 'types';

const emptyList: View[] = [];

export class RestrictionView extends View {
  private _rest: DynamicViewblockRestriction;

  constructor(rest: DynamicViewblockRestriction) {
    super({ start: 0, end: 0, top: 0, bottom: 0 });

    rest.initialDate = new Date(rest.initialDate);
    rest.initialDate.setHours(0, 0, 0, 0);
    rest.endDate = new Date(rest.endDate);
    rest.endDate.setHours(0, 0, 0, 0);
    this._rest = rest;
  }

  public get children(): Readonly<View[]> {
    return emptyList;
  }

  public get initialDate(): Date {
    return this._rest.initialDate;
  }

  public get endDate(): Date {
    return this._rest.endDate;
  }

  public get blockRestrictionInfo(): DynamicViewblockRestriction {
    return this._rest;
  }
}
