export type Flag = {
  id: string;
  revisionId: string;
  flagOrder: number;
  flagName: string;
  description: string;
  flagStatus: string;
  icon: {
    id: string;
    iconName: string;
    iconUrl: string;
    iconUrlExpiration: string;
    createdAt: string;
    updatedAt: string;
  };
  createdAt: string;
  updatedAt: string;
};

export interface OperationalFlagResponse {
  financial: Financial[];
  planning: Planning[];
}

export interface Financial {
  id: string;
  name: string;
  order: number;
  url: string;
  grossMargin: number;
  grossMarginPercent: number;
  gmVsTargetPercent: number;
  flag_color: string;
  flagColor: string;
}

export interface Planning {
  flagCode: string;
  flagName: string;
  flagOrder: number;
  iconUrl: string;
  flagId: string;
  id: string;
}
