export type BpcVersion = "10.1 NW" | "10.1 MS" | "11.0" | "11.1";
export type SourceSystem = "ECC" | "S/4HANA" | "BW" | "Mixed / other";
export type DataVolumeBand = "<10 GB" | "10-100 GB" | "100 GB-1 TB" | ">1 TB";
export type UserCountBand = "<25" | "25-100" | "100-500" | ">500";
export type FeatureKey =
  | "currencyTranslation"
  | "intercompanyElimination"
  | "intercompanyMatching"
  | "ownershipCalculation"
  | "journals"
  | "workStatus"
  | "auditTrail"
  | "businessProcessFlows"
  | "allocations"
  | "driverBasedPlanning";

export interface Landscape {
  companyName: string;
  bpcVersion: BpcVersion;
  consolidationModel: boolean;
  planningModel: boolean;
  customModels: number;
  dimensions: number;
  scriptLogicCount: number;
  dataManagerPackages: number;
  reports: number;
  inputSchedules: number;
  features: Record<FeatureKey, boolean>;
  dataVolumeBand: DataVolumeBand;
  userCountBand: UserCountBand;
  sourceSystem: SourceSystem;
}

export type MappingStatus = "direct" | "redesign" | "gap";
export type Target = "Group Reporting" | "SAC Planning" | "Both";

export interface MappingItem {
  id: string;
  bpcArtifact: string;
  target: Target;
  targetArtifact: string;
  status: MappingStatus;
  note: string; // workaround text for gaps
}

export interface PlanTask {
  name: string;
  owner: string;
  effortLow: number;
  effortHigh: number;
  dependsOn: string;
}

export interface Phase {
  name: string;
  tasks: PlanTask[];
  effortLow: number;
  effortHigh: number;
}

export interface Plan {
  phases: Phase[];
  totalLow: number;
  totalHigh: number;
  risks: string[];
}

export interface ReadinessResult {
  score: number;
  band: "Ready" | "Workable" | "Challenging" | "Hard";
  drivers: string[];
}
