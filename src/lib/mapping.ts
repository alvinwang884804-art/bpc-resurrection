import type { Landscape, MappingItem, Target, MappingStatus } from "./types";

function item(
  id: string,
  bpcArtifact: string,
  target: Target,
  targetArtifact: string,
  status: MappingStatus,
  note: string
): MappingItem {
  return { id, bpcArtifact, target, targetArtifact, status, note };
}

export function mapLandscape(l: Landscape): MappingItem[] {
  const items: MappingItem[] = [];

  // --- Models & structures ---

  if (l.consolidationModel) {
    items.push(
      item(
        "consolidation-model",
        "Consolidation model",
        "Group Reporting",
        "Consolidation model: FS items, consolidation units/groups, consolidation chart of accounts",
        "redesign",
        "BPC account dimension becomes FS items with subassignments; entity dimension becomes consolidation units."
      )
    );
  }

  if (l.planningModel) {
    items.push(
      item(
        "planning-model",
        "Planning model",
        "SAC Planning",
        "Planning model with account + generic dimensions, measures, versions",
        "redesign",
        "Rebuild dimensions/hierarchies; BPC categories become SAC versions."
      )
    );
  }

  if (l.customModels > 0) {
    items.push(
      item(
        "custom-models",
        `Custom models (${l.customModels})`,
        "Both",
        "Additional SAC planning models / GR reporting models after per-model review",
        "redesign",
        "Each custom model needs a fit review; some retire."
      )
    );
  }

  if (l.dimensions > 0) {
    items.push(
      item(
        "dimensions",
        `Dimensions & hierarchies (${l.dimensions})`,
        "Both",
        "GR: FS items, consolidation/partner units, subitems; SAC: dimensions with properties and hierarchies",
        "redesign",
        "BPC dimension properties map to SAC properties / GR master data; hierarchy versioning differs."
      )
    );
  }

  // --- Logic & automation ---

  if (l.scriptLogicCount > 0) {
    items.push(
      item(
        "script-logic",
        `Script logic (${l.scriptLogicCount} files)`,
        "Both",
        "GR: validation & reclassification rules, configured consolidation tasks; SAC: data actions (advanced formulas)",
        "redesign",
        "No 1:1 port: *RUNALLOCATION, *WHEN/*ENDWHEN and BAdI logic are rewritten, not converted."
      )
    );
  }

  if (l.dataManagerPackages > 0) {
    items.push(
      item(
        "data-manager",
        `Data Manager packages (${l.dataManagerPackages})`,
        "Both",
        "GR: Data Monitor tasks, flexible upload, release/API integration; SAC: import jobs and data actions",
        "redesign",
        "Process chains become scheduled tasks/jobs; custom DM logic is re-implemented."
      )
    );
  }

  if (l.reports > 0) {
    items.push(
      item(
        "reports",
        `Reports (${l.reports}, EPM add-in)`,
        "Both",
        "GR: Group Data Analysis & Fiori analytical apps; SAC: stories",
        "redesign",
        "EPM reports are rebuilt; EVDRE-era layouts do not convert."
      )
    );
  }

  if (l.planningModel && l.inputSchedules > 0) {
    items.push(
      item(
        "input-schedules",
        `Input schedules (${l.inputSchedules})`,
        "SAC Planning",
        "Input forms and planning stories; GR manual postings for consolidation adjustments",
        "redesign",
        "BPC input schedules become SAC input forms with data locking by version/period."
      )
    );
  }

  // --- Features ---

  if (l.features.currencyTranslation) {
    items.push(
      item(
        "currency-translation",
        "Currency translation",
        "Group Reporting",
        "Currency translation task (translation methods, exchange rates, CTA handling)",
        "direct",
        "Concept maps 1:1; methods and rate types are reconfigured."
      )
    );
  }

  if (l.features.intercompanyElimination) {
    items.push(
      item(
        "ic-elimination",
        "Intercompany elimination",
        "Group Reporting",
        "Intercompany elimination task (two-sided elimination by partner unit)",
        "direct",
        "Reconfigure elimination rules and tolerance handling."
      )
    );
  }

  if (l.features.intercompanyMatching) {
    items.push(
      item(
        "ic-matching",
        "Intercompany matching",
        "Group Reporting",
        "Intercompany Matching and Reconciliation (ICMR) + elimination",
        "direct",
        "ICMR is the successor for IC matching; matching rules are rebuilt."
      )
    );
  }

  if (l.features.ownershipCalculation) {
    items.push(
      item(
        "ownership-calc",
        "Ownership calculation",
        "Group Reporting",
        "Ownership calculation & consolidation of investments (purchase method, goodwill, NCI)",
        "direct",
        "Ownership structures and investment data are re-entered/rebuilt."
      )
    );
  }

  if (l.features.journals) {
    items.push(
      item(
        "journals",
        "Journals",
        "Group Reporting",
        "Manual postings (journal entries by document type and posting level)",
        "direct",
        "BPC journals map to GR manual postings; journal templates become posting templates."
      )
    );
  }

  if (l.features.workStatus) {
    items.push(
      item(
        "work-status",
        "Work status",
        "Group Reporting",
        "No direct equivalent",
        "gap",
        "GR has no BPC-style work-status lock matrix. Workaround: Data Monitor task status, period control, validation rules, and authorizations by consolidation unit/period."
      )
    );
  }

  if (l.features.auditTrail) {
    items.push(
      item(
        "audit-trail",
        "Audit trail",
        "Both",
        "GR change documents & audit trail on postings; SAC data-change audit",
        "direct",
        "Coverage exists in both successors; granularity and retention differ from BPC audit tables."
      )
    );
  }

  if (l.features.businessProcessFlows) {
    items.push(
      item(
        "bpf",
        "Business process flows",
        "Both",
        "GR Data/Consolidation Monitor process control; SAC calendar tasks with workflows",
        "redesign",
        "BPF steps become monitor tasks (GR) and calendar tasks (SAC); approvals are redesigned."
      )
    );
  }

  if (l.features.allocations) {
    items.push(
      item(
        "allocations",
        "Allocations",
        "SAC Planning",
        "Allocations (allocation processes/steps with drivers) and data actions",
        "redesign",
        "*RUNALLOCATION logic is rebuilt as allocation steps or advanced-formula data actions."
      )
    );
  }

  if (l.features.driverBasedPlanning) {
    items.push(
      item(
        "driver-based-planning",
        "Driver-based planning",
        "SAC Planning",
        "Value driver trees, data actions, forecast/predictive planning",
        "direct",
        "Driver-based models are native to SAC Planning; drivers and formulas are rebuilt in SAC terms."
      )
    );
  }

  // --- Platform ---

  if (l.sourceSystem === "ECC") {
    items.push(
      item(
        "source-ecc",
        "Source system: ECC",
        "Group Reporting",
        "S/4HANA Finance required",
        "gap",
        "Group Reporting runs on S/4HANA Finance. Workaround: S/4HANA conversion first, or interim integration (data collection via BW/4HANA / flexible upload) until conversion."
      )
    );
  }

  if (l.sourceSystem === "BW") {
    items.push(
      item(
        "source-bw",
        "Source system: BW",
        "Both",
        "Data integration redesign",
        "redesign",
        "BW-based extraction is replaced by S/4HANA release tasks (GR) and SAC import connections."
      )
    );
  }

  if (l.bpcVersion === "10.1 MS") {
    items.push(
      item(
        "platform-ms",
        "BPC 10.1 for Microsoft platform",
        "Both",
        "Full rebuild on successors",
        "gap",
        "No BW-based upgrade path exists from the Microsoft platform; models are rebuilt, data is migrated. Workaround: treat as greenfield build with historical data load."
      )
    );
  }

  return items;
}
