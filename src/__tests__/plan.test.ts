import { describe, it, expect } from "vitest";
import { generatePlan } from "@/lib/plan";
import { mapLandscape } from "@/lib/mapping";
import { sampleLandscape } from "@/lib/sample";
import type { Landscape } from "@/lib/types";

const base: Landscape = {
  companyName: "Test Co",
  bpcVersion: "11.1",
  consolidationModel: true,
  planningModel: true,
  customModels: 2,
  dimensions: 10,
  scriptLogicCount: 10,
  dataManagerPackages: 5,
  reports: 20,
  inputSchedules: 5,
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
  dataVolumeBand: "10-100 GB",
  userCountBand: "25-100",
  sourceSystem: "S/4HANA",
};

describe("generatePlan – phase count", () => {
  it("produces exactly 5 phases for the sample landscape", () => {
    const items = mapLandscape(sampleLandscape);
    const plan = generatePlan(sampleLandscape, items);
    expect(plan.phases).toHaveLength(5);
  });

  it("phase names are Assess, Design, Build, Test, Cutover in order", () => {
    const items = mapLandscape(sampleLandscape);
    const plan = generatePlan(sampleLandscape, items);
    expect(plan.phases.map((p) => p.name)).toEqual([
      "Assess",
      "Design",
      "Build",
      "Test",
      "Cutover",
    ]);
  });
});

describe("generatePlan – totals reconcile", () => {
  it("totalLow equals sum of phase effortLows", () => {
    const items = mapLandscape(sampleLandscape);
    const plan = generatePlan(sampleLandscape, items);
    const sumLow = plan.phases.reduce((s, p) => s + p.effortLow, 0);
    expect(plan.totalLow).toBe(sumLow);
  });

  it("totalHigh equals sum of phase effortHighs", () => {
    const items = mapLandscape(sampleLandscape);
    const plan = generatePlan(sampleLandscape, items);
    const sumHigh = plan.phases.reduce((s, p) => s + p.effortHigh, 0);
    expect(plan.totalHigh).toBe(sumHigh);
  });

  it("each phase effortLow equals sum of its task effortLows", () => {
    const items = mapLandscape(sampleLandscape);
    const plan = generatePlan(sampleLandscape, items);
    for (const phase of plan.phases) {
      const sumLow = phase.tasks.reduce((s, t) => s + t.effortLow, 0);
      expect(phase.effortLow).toBe(sumLow);
    }
  });

  it("each phase effortHigh equals sum of its task effortHighs", () => {
    const items = mapLandscape(sampleLandscape);
    const plan = generatePlan(sampleLandscape, items);
    for (const phase of plan.phases) {
      const sumHigh = phase.tasks.reduce((s, t) => s + t.effortHigh, 0);
      expect(phase.effortHigh).toBe(sumHigh);
    }
  });

  it("totalHigh is always >= totalLow", () => {
    const items = mapLandscape(sampleLandscape);
    const plan = generatePlan(sampleLandscape, items);
    expect(plan.totalHigh).toBeGreaterThanOrEqual(plan.totalLow);
  });
});

describe("generatePlan – conditional tasks appear", () => {
  it("includes ICMR task when intercompanyMatching is true", () => {
    const items = mapLandscape(base);
    const plan = generatePlan(base, items);
    const buildPhase = plan.phases.find((p) => p.name === "Build")!;
    const hasICMR = buildPhase.tasks.some((t) => t.name.toLowerCase().includes("icmr"));
    expect(hasICMR).toBe(true);
  });

  it("includes consolidation fit/gap task when consolidationModel is true", () => {
    const items = mapLandscape(base);
    const plan = generatePlan(base, items);
    const assessPhase = plan.phases.find((p) => p.name === "Assess")!;
    const hasConsolidation = assessPhase.tasks.some((t) =>
      t.name.toLowerCase().includes("consolidation")
    );
    expect(hasConsolidation).toBe(true);
  });

  it("includes planning fit/gap task when planningModel is true", () => {
    const items = mapLandscape(base);
    const plan = generatePlan(base, items);
    const assessPhase = plan.phases.find((p) => p.name === "Assess")!;
    const hasPlanning = assessPhase.tasks.some((t) =>
      t.name.toLowerCase().includes("planning")
    );
    expect(hasPlanning).toBe(true);
  });
});

describe("generatePlan – conditional tasks disappear", () => {
  it("omits ICMR task when intercompanyMatching is false", () => {
    const l: Landscape = {
      ...base,
      features: { ...base.features, intercompanyMatching: false },
    };
    const items = mapLandscape(l);
    const plan = generatePlan(l, items);
    const buildPhase = plan.phases.find((p) => p.name === "Build")!;
    const hasICMR = buildPhase.tasks.some((t) => t.name.toLowerCase().includes("icmr"));
    expect(hasICMR).toBe(false);
  });

  it("omits GR consolidation config task when consolidationModel is false", () => {
    const l: Landscape = { ...base, consolidationModel: false };
    const items = mapLandscape(l);
    const plan = generatePlan(l, items);
    const buildPhase = plan.phases.find((p) => p.name === "Build")!;
    const hasGRConfig = buildPhase.tasks.some((t) =>
      t.name.includes("GR configuration")
    );
    expect(hasGRConfig).toBe(false);
  });

  it("omits SAC planning model build task when planningModel is false", () => {
    const l: Landscape = {
      ...base,
      planningModel: false,
      features: { ...base.features, allocations: false, driverBasedPlanning: false },
    };
    const items = mapLandscape(l);
    const plan = generatePlan(l, items);
    const buildPhase = plan.phases.find((p) => p.name === "Build")!;
    const hasSACBuild = buildPhase.tasks.some((t) =>
      t.name.toLowerCase().includes("sac planning model build")
    );
    expect(hasSACBuild).toBe(false);
  });

  it("omits data actions task when no script logic and no allocations", () => {
    const l: Landscape = {
      ...base,
      scriptLogicCount: 0,
      features: { ...base.features, allocations: false },
    };
    const items = mapLandscape(l);
    const plan = generatePlan(l, items);
    const buildPhase = plan.phases.find((p) => p.name === "Build")!;
    const hasDataActions = buildPhase.tasks.some((t) =>
      t.name.toLowerCase().includes("data actions")
    );
    expect(hasDataActions).toBe(false);
  });
});

describe("generatePlan – risks conditional", () => {
  it("includes ECC risk when sourceSystem is ECC", () => {
    const l: Landscape = { ...base, sourceSystem: "ECC" };
    const items = mapLandscape(l);
    const plan = generatePlan(l, items);
    const hasECCRisk = plan.risks.some((r) => r.includes("S/4HANA Finance"));
    expect(hasECCRisk).toBe(true);
  });

  it("does not include ECC risk when sourceSystem is S/4HANA", () => {
    const l: Landscape = { ...base, sourceSystem: "S/4HANA" };
    const items = mapLandscape(l);
    const plan = generatePlan(l, items);
    const hasECCRisk = plan.risks.some((r) => r.includes("S/4HANA Finance"));
    expect(hasECCRisk).toBe(false);
  });

  it("includes script-logic risk when scriptLogicCount >= 25", () => {
    const l: Landscape = { ...base, scriptLogicCount: 25 };
    const items = mapLandscape(l);
    const plan = generatePlan(l, items);
    const hasRisk = plan.risks.some((r) => r.includes("script-logic"));
    expect(hasRisk).toBe(true);
  });

  it("omits script-logic risk when scriptLogicCount < 25", () => {
    const l: Landscape = { ...base, scriptLogicCount: 24 };
    const items = mapLandscape(l);
    const plan = generatePlan(l, items);
    const hasRisk = plan.risks.some((r) => r.includes("script-logic"));
    expect(hasRisk).toBe(false);
  });

  it("always includes dual-run risk", () => {
    const items = mapLandscape(base);
    const plan = generatePlan(base, items);
    const hasDualRun = plan.risks.some((r) => r.includes("dual running"));
    expect(hasDualRun).toBe(true);
  });

  it("includes version urgency risk for 10.1 NW", () => {
    const l: Landscape = { ...base, bpcVersion: "10.1 NW" };
    const items = mapLandscape(l);
    const plan = generatePlan(l, items);
    const hasRisk = plan.risks.some((r) => r.includes("31 Dec 2027"));
    expect(hasRisk).toBe(true);
  });

  it("includes version urgency risk for 11.1", () => {
    const l: Landscape = { ...base, bpcVersion: "11.1" };
    const items = mapLandscape(l);
    const plan = generatePlan(l, items);
    const hasRisk = plan.risks.some((r) => r.includes("already ended"));
    expect(hasRisk).toBe(true);
  });

  it("includes work-status risk when workStatus feature is on", () => {
    const l: Landscape = { ...base, features: { ...base.features, workStatus: true } };
    const items = mapLandscape(l);
    const plan = generatePlan(l, items);
    const hasRisk = plan.risks.some((r) => r.toLowerCase().includes("work-status"));
    expect(hasRisk).toBe(true);
  });

  it("omits work-status risk when workStatus feature is off", () => {
    const l: Landscape = { ...base, features: { ...base.features, workStatus: false } };
    const items = mapLandscape(l);
    const plan = generatePlan(l, items);
    const hasRisk = plan.risks.some((r) => r.toLowerCase().includes("work-status"));
    expect(hasRisk).toBe(false);
  });
});
