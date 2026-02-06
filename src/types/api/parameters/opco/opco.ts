export type OpCo = {
  id: string;
  opcoName: string;
  logoBlobUrl: string;
  createdAt: Date;
  updatedAt: Date;
  opcoCode: string;
};

export type OpCoApiResponse<Items = unknown> = {
  items: Items[];
};
