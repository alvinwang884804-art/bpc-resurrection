import type { Landscape } from "./types";

export const sampleLandscape: Landscape = {
  companyName: "Northwind Manufacturing",
  bpcVersion: "11.1",
  consolidationModel: true,
  planningModel: true,
  customModels: 2,
  dimensions: 14,
  scriptLogicCount: 38,
  dataManagerPackages: 22,
  reports: 65,
  inputSchedules: 18,
  features: {
    currencyTranslation: true,
    intercompanyElimination: true,
    intercompanyMatching: true,
    ownershipCalculation: true,
    journals: true,
    workStatus: true,
    auditTrail: true,
    businessProcessFlows: true,
    allocations: true,
    driverBasedPlanning: true,
  },
  dataVolumeBand: "100 GB-1 TB",
  userCountBand: "100-500",
  sourceSystem: "S/4HANA",
};
