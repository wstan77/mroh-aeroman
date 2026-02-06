export type Aircraft = {
  aircraftId: string;
  tailNumber: string;
  shipNumber: string;
  fleetTypeId: string;
  fleetTypeName: string;
  manufacturerDate: Date;
  status: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  lastModifiedBy: string;
  previousVersionId: string | null;
};
