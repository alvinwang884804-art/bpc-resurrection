# Design — BPC Resurrection

## Data model (src/lib/types.ts)

```ts
export type BpcVersion = "10.1 NW" | "10.1 MS" | "11.0" | "11.1";
export type SourceSystem = "ECC" | "S/4HANA" | "BW" | "Mixed / other";
export type DataVolumeBand = "<10 GB" | "10-100 GB" | "100 GB-1 TB" | ">1 TB";
export type UserCountBand = "<25" | "25-100" | "100-500" | ">500";
export type FeatureKey =
  | "currencyTranslation" | "intercompanyElimination" | "intercompanyMatching"
  | "ownershipCalculation" | "journals" | "workStatus" | "auditTrail"
  | "businessProcessFlows" | "allocations" | "driverBasedPlanning";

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
  note: string;          // workaround text for gaps
}
```

Sample landscape (src/lib/sample.ts): Northwind Manufacturing, BPC 11.1,
consolidation + planning on, 2 custom models, 14 dimensions, 38 script
logic, 22 Data Manager packages, 65 reports, 18 input schedules; features:
currency translation, intercompany elimination, intercompany matching,
ownership calculation, journals, work status, audit trail, business process
flows, allocations on; driver-based planning on; data volume 100 GB-1 TB;
users 100-500; source system S/4HANA.

## Maintenance facts (src/lib/maintenance.ts)
Per version: { status: "ended" | "ending" | "platform", headline, detail }.
- "10.1 MS": mainstream maintenance ended 30 June 2026 (customer-specific
  maintenance only). Urgency: exit now.
- "11.1": BPC 11.1 on BW/4HANA 2.0 line ended 31 December 2025; the
  BW/4HANA 2021/2023 line (BPC 2021) runs to 2030 — either way there is no
  BPC successor release; plan the exit.
- "11.0": maintenance aligned with its BW/4HANA platform release; treat as
  end-of-road, verify in SAP PAM.
- "10.1 NW": mainstream to 31 December 2027; optional extended maintenance
  to end of 2030 at a premium, no new features.
All variants carry: "Verify current dates in the SAP Product Availability
Matrix (PAM)."

## Mapping rules (src/lib/mapping.ts) — mapLandscape(l): MappingItem[]
Include an item only when relevant. Fixed rule table:

Models & structures:
- consolidationModel -> "Consolidation model" | Group Reporting |
  "Consolidation model: FS items, consolidation units/groups, consolidation
  chart of accounts" | redesign | BPC account dimension becomes FS items
  with subassignments; entity dimension becomes consolidation units.
- planningModel -> "Planning model" | SAC Planning | "Planning model with
  account + generic dimensions, measures, versions" | redesign | Rebuild
  dimensions/hierarchies; BPC categories become SAC versions.
- customModels > 0 -> "Custom models (n)" | Both | "Additional SAC planning
  models / GR reporting models after per-model review" | redesign |
  Each custom model needs a fit review; some retire.
- dimensions > 0 -> "Dimensions & hierarchies (n)" | Both | "GR: FS items,
  consolidation/partner units, subitems; SAC: dimensions with properties
  and hierarchies" | redesign | BPC dimension properties map to SAC
  properties / GR master data; hierarchy versioning differs.

Logic & automation:
- scriptLogicCount > 0 -> "Script logic (n files)" | Both | "GR: validation
  & reclassification rules, configured consolidation tasks; SAC: data
  actions (advanced formulas)" | redesign | No 1:1 port: *RUNALLOCATION,
  *WHEN/*ENDWHEN and BAdI logic are rewritten, not converted.
- dataManagerPackages > 0 -> "Data Manager packages (n)" | Both | "GR: Data
  Monitor tasks, flexible upload, release/API integration; SAC: import
  jobs and data actions" | redesign | Process chains become scheduled
  tasks/jobs; custom DM logic is re-implemented.
- reports > 0 -> "Reports (n, EPM add-in)" | Both | "GR: Group Data Analysis
  & Fiori analytical apps; SAC: stories" | redesign | EPM reports are
  rebuilt; EVDRE-era layouts do not convert.
- inputSchedules > 0 -> "Input schedules (n)" | SAC Planning | "Input forms
  and planning stories; GR manual postings for consolidation adjustments" |
  redesign | BPC input schedules become SAC input forms with data locking
  by version/period.

Features (only when toggle on):
- currencyTranslation -> Group Reporting | "Currency translation task
  (translation methods, exchange rates, CTA handling)" | direct |
  Concept maps 1:1; methods and rate types are reconfigured.
- intercompanyElimination -> Group Reporting | "Intercompany elimination
  task (two-sided elimination by partner unit)" | direct | Reconfigure
  elimination rules and tolerance handling.
- intercompanyMatching -> Group Reporting | "Intercompany Matching and
  Reconciliation (ICMR) + elimination" | direct | ICMR is the successor
  for IC matching; matching rules are rebuilt.
- ownershipCalculation -> Group Reporting | "Ownership calculation &
  consolidation of investments (purchase method, goodwill, NCI)" | direct |
  Ownership structures and investment data are re-entered/rebuilt.
- journals -> Group Reporting | "Manual postings (journal entries by
  document type and posting level)" | direct | BPC journals map to GR
  manual postings; journal templates become posting templates.
- workStatus -> Group Reporting | "No direct equivalent" | gap | GR has no
  BPC-style work-status lock matrix. Workaround: Data Monitor task status,
  period control, validation rules, and authorizations by consolidation
  unit/period.
- auditTrail -> Both | "GR change documents & audit trail on postings;
  SAC data-change audit" | direct | Coverage exists in both successors;
  granularity and retention differ from BPC audit tables.
- businessProcessFlows -> Both | "GR Data/Consolidation Monitor process
  control; SAC calendar tasks with workflows" | redesign | BPF steps become
  monitor tasks (GR) and calendar tasks (SAC); approvals are redesigned.
- allocations -> SAC Planning | "Allocations (allocation processes/steps
  with drivers) and data actions" | redesign | *RUNALLOCATION logic is
  rebuilt as allocation steps or advanced-formula data actions.
- driverBasedPlanning -> SAC Planning | "Value driver trees, data actions,
  forecast/predictive planning" | direct | Driver-based models are native
  to SAC Planning; drivers and formulas are rebuilt in SAC terms.

Platform:
- sourceSystem === "ECC" -> "Source system: ECC" | Group Reporting |
  "S/4HANA Finance required" | gap | Group Reporting runs on S/4HANA
  Finance. Workaround: S/4HANA conversion first, or interim integration
  (data collection via BW/4HANA / flexible upload) until conversion.
- sourceSystem === "BW" -> "Source system: BW" | Both | "Data integration
  redesign" | redesign | BW-based extraction is replaced by S/4HANA
  release tasks (GR) and SAC import connections.
- bpcVersion === "10.1 MS" -> "BPC 10.1 for Microsoft platform" | Both |
  "Full rebuild on successors" | gap | No BW-based upgrade path exists
  from the Microsoft platform; models are rebuilt, data is migrated.
  Workaround: treat as greenfield build with historical data load.

## Readiness score (src/lib/readiness.ts) — scoreReadiness(l, items)
Start at 55. Adjust (clamp 0..100, integer):
- +2 per direct item (max +16); -3 per gap item (max -18);
  -1 per redesign item beyond the first 4 (max -8).
- Source system: S/4HANA +12; BW +2; Mixed / other 0; ECC -15.
- Version: 11.1 +6; 11.0 +2; 10.1 NW 0; 10.1 MS -10.
- Script logic: -1 per full 10 files (max -10).
- Custom models: -2 each (max -8).
- Reports + input schedules: -1 per full 25 (max -6).
- Data volume: >1 TB -5; 100 GB-1 TB -2; else 0.
- Users: >500 -3; 100-500 -1; else 0.
Return { score, band: "Ready" >=75 | "Workable" >=50 | "Challenging" >=30 |
"Hard" <30, drivers: string[] } where drivers list the top 3 positive and
top 3 negative contributors actually applied (from the adjustments above).

## Plan generator (src/lib/plan.ts) — generatePlan(l, items)
Phases with conditional tasks. Effort = person-day ranges; helper
r(low, factor=1.6) -> [low, ceil(low*factor)].
Phase task templates (owner roles: Project Manager, Solution Architect,
Group Reporting Consultant, SAC Planning Consultant, Data Migration Lead,
Test Lead, Change & Training Lead):

Assess:
- Landscape & artifact inventory (deep-dive beyond this planner) — PM —
  r(5 + customModels*1)
- Fit/gap workshops: consolidation (if consolidationModel) — GR Consultant
  — r(6); planning (if planningModel) — SAC Consultant — r(6)
- Target architecture & licensing check (S/4HANA GR, SAC) — Solution
  Architect — r(4)
- Data & history strategy (years of history, comparatives) — Data
  Migration Lead — r(3)
Design:
- FS item / consolidation unit design (if consolidationModel) — GR — r(8)
- SAC model & dimension design (if planningModel) — SAC — r(8)
- Script-logic redesign backlog (if scriptLogic>0) — Solution Architect —
  r(3 + ceil(scriptLogic/10))
- Integration design (source -> GR/SAC) — Data Migration Lead — r(5)
- Reporting & input-form design (if reports+inputSchedules>0) — SAC/GR —
  r(4)
Build:
- GR configuration: consolidation model, tasks (CT, IC elim, ownership as
  applicable) — GR Consultant — r(15 + 4*featureCount(consolidation features))
- ICMR setup & matching rules (if intercompanyMatching) — GR — r(6)
- SAC planning model build: dimensions, versions, calendars (if planning)
  — SAC — r(12)
- Data actions & allocations rebuild (if scriptLogic>0 or allocations) —
  SAC — r(ceil(scriptLogic*0.4) + (allocations?4:0))
- Data Manager replacement: Data Monitor tasks & import jobs
  (if dataManagerPackages>0) — Data Migration Lead — r(ceil(dm*0.4))
- Reports & input forms rebuild — SAC/GR — r(ceil((reports+inputSchedules)*0.3))
- Historical data load & reconciliation — Data Migration Lead —
  r(6 + volumeFactor) where volumeFactor: <10GB 0, 10-100GB 2, 100GB-1TB 5, >1TB 10
Test:
- Unit & integration test — Test Lead — r(ceil(buildLow*0.25))
- Parallel close / parallel planning cycle — GR/SAC — r(8)
- UAT & sign-off — PM — r(5 + userFactor) userFactor: >500 4, 100-500 2, else 0
Cutover:
- Cutover planning & rehearsal — PM — r(4)
- Production data load & opening balances — Data Migration Lead — r(5)
- Training & hypercare — Change & Training Lead — r(5 + userFactor)
Dependencies: Design depends on Assess; Build on Design; Test on Build;
Cutover on Test. Each task: dependsOn phase name.
Total = sum of phase lows/highs.
Risks (conditional):
- ECC source -> "Group Reporting needs S/4HANA Finance: conversion scope
  can dwarf the BPC exit itself."
- 10.1 MS -> "Microsoft-platform BPC has no upgrade path; expect a
  greenfield rebuild and heavier data migration."
- workStatus gap -> "No BPC-style work-status locking in Group Reporting;
  close controls must be redesigned around Data Monitor and validations."
- scriptLogic >= 25 -> "Heavy script-logic estate: rewrite effort and
  behaviour differences are the top schedule risk."
- dataVolume >1 TB -> "Large data volumes: history migration and
  reconciliation need dedicated performance testing."
- customModels >= 3 -> "Multiple custom models: fit review may retire some;
  late discoveries here move the plan."
- Always: "Parallel-run one full close (and one planning cycle) before
  decommissioning BPC; budget for dual running."
- Version urgency: 10.1 NW -> "Mainstream maintenance ends 31 Dec 2027;
  start early enough to avoid premium extended maintenance."
  10.1 MS / 11.1 -> "Mainstream maintenance has already ended for this
  line; every close on BPC is unsupported-risk exposure."

## Export (src/lib/export.ts) — buildPlainTextPlan(l, items, score, plan)
Plain-text document: title, landscape summary, maintenance note, score +
drivers, mapping table (artifact -> target artifact [status] note),
phases with tasks/effort/owner/dependencies, total effort, risks.
Plain ASCII-ish text (use -> and -), no markdown tables.

## UI
Single page. Header: product name + tagline + maintenance banner for the
selected version. Layout: intake form (left column on desktop) and results
(right): ScoreCard, MappingTable (filter chips: All / Group Reporting /
SAC Planning / Gaps only), PlanView (phase sections with task tables,
total effort banner, risks list), export panel (readonly textarea with
Copy button + Print button). Print CSS: hide form and controls, show
results full-width. Reset-to-sample button in the form header.
