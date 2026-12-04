import type { BpcVersion } from "./types";

export type MaintenanceStatus = "ended" | "ending" | "platform";

export interface MaintenanceFact {
  status: MaintenanceStatus;
  headline: string;
  detail: string;
}

export const maintenanceFacts: Record<BpcVersion, MaintenanceFact> = {
  "10.1 MS": {
    status: "ended",
    headline: "Mainstream maintenance ended 30 June 2026",
    detail:
      "BPC 10.1 for the Microsoft platform entered customer-specific maintenance only as of 30 June 2026. " +
      "There is no upgrade path from the Microsoft platform to any SAP-based successor. " +
      "Urgency: exit now. Verify current dates in the SAP Product Availability Matrix (PAM).",
  },
  "11.1": {
    status: "ended",
    headline: "Mainstream maintenance ended 31 December 2025",
    detail:
      "BPC 11.1 on the BW/4HANA 2.0 line reached end of mainstream maintenance on 31 December 2025. " +
      "The BW/4HANA 2021/2023 line (BPC 2021) runs to 2030, but there is no BPC successor release on any line; " +
      "the stated SAP direction is Group Reporting for consolidation and SAC for planning. Plan the exit. " +
      "Verify current dates in the SAP Product Availability Matrix (PAM).",
  },
  "11.0": {
    status: "platform",
    headline: "Maintenance aligned with BW/4HANA platform release",
    detail:
      "BPC 11.0 maintenance is tied to its underlying BW/4HANA platform release. " +
      "Treat this version as end-of-road: no successor release exists for BPC. " +
      "Verify your exact end-of-maintenance date in the SAP Product Availability Matrix (PAM).",
  },
  "10.1 NW": {
    status: "ending",
    headline: "Mainstream maintenance ends 31 December 2027",
    detail:
      "BPC 10.1 for NetWeaver has mainstream maintenance until 31 December 2027, " +
      "with optional extended maintenance available to end of 2030 at a premium — no new features included. " +
      "Start migration planning now to avoid the extended-maintenance surcharge. " +
      "Verify current dates in the SAP Product Availability Matrix (PAM).",
  },
};

export function getMaintenanceFact(version: BpcVersion): MaintenanceFact {
  return maintenanceFacts[version];
}
