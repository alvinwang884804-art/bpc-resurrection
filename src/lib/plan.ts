import type { Landscape, MappingItem, Plan, Phase, PlanTask } from "./types";

/** Effort range: low and ceil(low * factor). */
function r(low: number, factor = 1.6): [number, number] {
  return [low, Math.ceil(low * factor)];
}

function task(
  name: string,
  owner: string,
  effort: [number, number],
  dependsOn: string
): PlanTask {
  return {
    name,
    owner,
    effortLow: effort[0],
    effortHigh: effort[1],
    dependsOn,
  };
}

function phaseFrom(name: string, tasks: PlanTask[]): Phase {
  return {
    name,
    tasks,
    effortLow: tasks.reduce((s, t) => s + t.effortLow, 0),
    effortHigh: tasks.reduce((s, t) => s + t.effortHigh, 0),
  };
}

export function generatePlan(l: Landscape, items: MappingItem[]): Plan {
  const {
    consolidationModel,
    planningModel,
    customModels,
    scriptLogicCount,
    dataManagerPackages,
    reports,
    inputSchedules,
    features,
    dataVolumeBand,
    userCountBand,
    sourceSystem,
    bpcVersion,
  } = l;

  const hasReportsOrForms = reports + inputSchedules > 0;

  // Count consolidation features for the GR build task
  const consolidationFeatureKeys: Array<keyof typeof features> = [
    "currencyTranslation",
    "intercompanyElimination",
    "intercompanyMatching",
    "ownershipCalculation",
    "journals",
    "workStatus",
  ];
  const consolidationFeatureCount = consolidationModel
    ? consolidationFeatureKeys.filter((k) => features[k]).length
    : 0;

  // User factor helper
  const userFactor = userCountBand === ">500" ? 4 : userCountBand === "100-500" ? 2 : 0;

  // Volume factor for historical data load
  const volumeFactor =
    dataVolumeBand === "<10 GB"
      ? 0
      : dataVolumeBand === "10-100 GB"
      ? 2
      : dataVolumeBand === "100 GB-1 TB"
      ? 5
      : 10; // >1 TB

  // ---- Assess ----
  const assessTasks: PlanTask[] = [];
  assessTasks.push(
    task(
      "Landscape & artifact inventory (deep-dive beyond this planner)",
      "Project Manager",
      r(5 + customModels * 1),
      "none"
    )
  );
  if (consolidationModel) {
    assessTasks.push(
      task(
        "Fit/gap workshop: consolidation",
        "Group Reporting Consultant",
        r(6),
        "none"
      )
    );
  }
  if (planningModel) {
    assessTasks.push(
      task(
        "Fit/gap workshop: planning",
        "SAC Planning Consultant",
        r(6),
        "none"
      )
    );
  }
  assessTasks.push(
    task(
      "Target architecture & licensing check (S/4HANA GR, SAC)",
      "Solution Architect",
      r(4),
      "none"
    )
  );
  assessTasks.push(
    task(
      "Data & history strategy (years of history, comparatives)",
      "Data Migration Lead",
      r(3),
      "none"
    )
  );

  // ---- Design ----
  const designTasks: PlanTask[] = [];
  if (consolidationModel) {
    designTasks.push(
      task(
        "FS item / consolidation unit design",
        "Group Reporting Consultant",
        r(8),
        "Assess"
      )
    );
  }
  if (planningModel) {
    designTasks.push(
      task(
        "SAC model & dimension design",
        "SAC Planning Consultant",
        r(8),
        "Assess"
      )
    );
  }
  if (scriptLogicCount > 0) {
    designTasks.push(
      task(
        "Script-logic redesign backlog",
        "Solution Architect",
        r(3 + Math.ceil(scriptLogicCount / 10)),
        "Assess"
      )
    );
  }
  designTasks.push(
    task(
      "Integration design (source -> GR/SAC)",
      "Data Migration Lead",
      r(5),
      "Assess"
    )
  );
  if (hasReportsOrForms) {
    designTasks.push(
      task(
        "Reporting & input-form design",
        "SAC Planning Consultant / Group Reporting Consultant",
        r(4),
        "Assess"
      )
    );
  }

  // ---- Build ----
  const buildTasks: PlanTask[] = [];
  if (consolidationModel) {
    buildTasks.push(
      task(
        "GR configuration: consolidation model, tasks (CT, IC elim, ownership as applicable)",
        "Group Reporting Consultant",
        r(15 + 4 * consolidationFeatureCount),
        "Design"
      )
    );
  }
  if (features.intercompanyMatching) {
    buildTasks.push(
      task(
        "ICMR setup & matching rules",
        "Group Reporting Consultant",
        r(6),
        "Design"
      )
    );
  }
  if (planningModel) {
    buildTasks.push(
      task(
        "SAC planning model build: dimensions, versions, calendars",
        "SAC Planning Consultant",
        r(12),
        "Design"
      )
    );
  }
  if (scriptLogicCount > 0 || features.allocations) {
    const low = Math.ceil(scriptLogicCount * 0.4) + (features.allocations ? 4 : 0);
    buildTasks.push(
      task(
        "Data actions & allocations rebuild",
        "SAC Planning Consultant",
        r(low),
        "Design"
      )
    );
  }
  if (dataManagerPackages > 0) {
    buildTasks.push(
      task(
        "Data Manager replacement: Data Monitor tasks & import jobs",
        "Data Migration Lead",
        r(Math.ceil(dataManagerPackages * 0.4)),
        "Design"
      )
    );
  }
  if (hasReportsOrForms) {
    buildTasks.push(
      task(
        "Reports & input forms rebuild",
        "SAC Planning Consultant / Group Reporting Consultant",
        r(Math.ceil((reports + inputSchedules) * 0.3)),
        "Design"
      )
    );
  }
  buildTasks.push(
    task(
      "Historical data load & reconciliation",
      "Data Migration Lead",
      r(6 + volumeFactor),
      "Design"
    )
  );

  const buildLow = buildTasks.reduce((s, t) => s + t.effortLow, 0);

  // ---- Test ----
  const testTasks: PlanTask[] = [];
  testTasks.push(
    task(
      "Unit & integration test",
      "Test Lead",
      r(Math.ceil(buildLow * 0.25)),
      "Build"
    )
  );
  testTasks.push(
    task(
      "Parallel close / parallel planning cycle",
      "Group Reporting Consultant / SAC Planning Consultant",
      r(8),
      "Build"
    )
  );
  testTasks.push(
    task(
      "UAT & sign-off",
      "Project Manager",
      r(5 + userFactor),
      "Build"
    )
  );

  // ---- Cutover ----
  const cutoverTasks: PlanTask[] = [];
  cutoverTasks.push(
    task("Cutover planning & rehearsal", "Project Manager", r(4), "Test")
  );
  cutoverTasks.push(
    task(
      "Production data load & opening balances",
      "Data Migration Lead",
      r(5),
      "Test"
    )
  );
  cutoverTasks.push(
    task(
      "Training & hypercare",
      "Change & Training Lead",
      r(5 + userFactor),
      "Test"
    )
  );

  const phases: Phase[] = [
    phaseFrom("Assess", assessTasks),
    phaseFrom("Design", designTasks),
    phaseFrom("Build", buildTasks),
    phaseFrom("Test", testTasks),
    phaseFrom("Cutover", cutoverTasks),
  ];

  const totalLow = phases.reduce((s, p) => s + p.effortLow, 0);
  const totalHigh = phases.reduce((s, p) => s + p.effortHigh, 0);

  // ---- Risks ----
  const risks: string[] = [];

  if (sourceSystem === "ECC") {
    risks.push(
      "Group Reporting needs S/4HANA Finance: conversion scope can dwarf the BPC exit itself."
    );
  }
  if (bpcVersion === "10.1 MS") {
    risks.push(
      "Microsoft-platform BPC has no upgrade path; expect a greenfield rebuild and heavier data migration."
    );
  }
  if (features.workStatus) {
    risks.push(
      "No BPC-style work-status locking in Group Reporting; close controls must be redesigned around Data Monitor and validations."
    );
  }
  if (scriptLogicCount >= 25) {
    risks.push(
      "Heavy script-logic estate: rewrite effort and behaviour differences are the top schedule risk."
    );
  }
  if (dataVolumeBand === ">1 TB") {
    risks.push(
      "Large data volumes: history migration and reconciliation need dedicated performance testing."
    );
  }
  if (customModels >= 3) {
    risks.push(
      "Multiple custom models: fit review may retire some; late discoveries here move the plan."
    );
  }
  // Always present
  risks.push(
    "Parallel-run one full close (and one planning cycle) before decommissioning BPC; budget for dual running."
  );

  // Version urgency
  if (bpcVersion === "10.1 NW") {
    risks.push(
      "Mainstream maintenance ends 31 Dec 2027; start early enough to avoid premium extended maintenance."
    );
  } else if (bpcVersion === "10.1 MS" || bpcVersion === "11.1") {
    risks.push(
      "Mainstream maintenance has already ended for this line; every close on BPC is unsupported-risk exposure."
    );
  }

  return { phases, totalLow, totalHigh, risks };
}
