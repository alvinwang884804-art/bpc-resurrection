import { describe, it, expect } from "vitest";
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

describe("mapLandscape – sample landscape", () => {
  it("produces items for every enabled feature", () => {
    const items = mapLandscape(sampleLandscape);
    const ids = items.map((i) => i.id);
    // structural items
    expect(ids).toContain("consolidation-model");
    expect(ids).toContain("planning-model");
    expect(ids).toContain("custom-models");
    expect(ids).toContain("dimensions");
    // logic items
    expect(ids).toContain("script-logic");
    expect(ids).toContain("data-manager");
    expect(ids).toContain("reports");
    expect(ids).toContain("input-schedules");
    // feature items
    expect(ids).toContain("currency-translation");
    expect(ids).toContain("ic-elimination");
    expect(ids).toContain("ic-matching");
    expect(ids).toContain("ownership-calc");
    expect(ids).toContain("journals");
    expect(ids).toContain("work-status");
    expect(ids).toContain("audit-trail");
    expect(ids).toContain("bpf");
    expect(ids).toContain("allocations");
    expect(ids).toContain("driver-based-planning");
  });

  it("every item has a valid status", () => {
    const items = mapLandscape(sampleLandscape);
    for (const item of items) {
      expect(["direct", "redesign", "gap"]).toContain(item.status);
    }
  });

  it("every item has a valid target", () => {
    const items = mapLandscape(sampleLandscape);
    for (const item of items) {
      expect(["Group Reporting", "SAC Planning", "Both"]).toContain(item.target);
    }
  });
});

describe("mapLandscape – ECC gap", () => {
  it("includes ECC source-system gap item when source is ECC", () => {
    const l: Landscape = { ...base, sourceSystem: "ECC" };
    const items = mapLandscape(l);
    const ecc = items.find((i) => i.id === "source-ecc");
    expect(ecc).toBeDefined();
    expect(ecc!.status).toBe("gap");
  });

  it("does NOT include ECC gap item when source is S/4HANA", () => {
    const l: Landscape = { ...base, sourceSystem: "S/4HANA" };
    const items = mapLandscape(l);
    expect(items.find((i) => i.id === "source-ecc")).toBeUndefined();
  });
});

describe("mapLandscape – no SAC items without planning model", () => {
  it("omits planning-model and input-schedules when planningModel is false", () => {
    const l: Landscape = {
      ...base,
      planningModel: false,
      inputSchedules: 10,
      features: {
        ...base.features,
        allocations: false,
        driverBasedPlanning: false,
      },
    };
    const items = mapLandscape(l);
    const ids = items.map((i) => i.id);
    expect(ids).not.toContain("planning-model");
    expect(ids).not.toContain("input-schedules");
  });

  it("omits allocations when feature is disabled", () => {
    const l: Landscape = { ...base, features: { ...base.features, allocations: false } };
    const items = mapLandscape(l);
    expect(items.find((i) => i.id === "allocations")).toBeUndefined();
  });

  it("omits driver-based-planning when feature is disabled", () => {
    const l: Landscape = { ...base, features: { ...base.features, driverBasedPlanning: false } };
    const items = mapLandscape(l);
    expect(items.find((i) => i.id === "driver-based-planning")).toBeUndefined();
  });
});

describe("mapLandscape – 10.1 MS platform gap", () => {
  it("includes platform-ms gap item for 10.1 MS", () => {
    const l: Landscape = { ...base, bpcVersion: "10.1 MS" };
    const items = mapLandscape(l);
    const ms = items.find((i) => i.id === "platform-ms");
    expect(ms).toBeDefined();
    expect(ms!.status).toBe("gap");
  });

  it("does NOT include platform-ms for other versions", () => {
    for (const v of ["10.1 NW", "11.0", "11.1"] as const) {
      const l: Landscape = { ...base, bpcVersion: v };
      const items = mapLandscape(l);
      expect(items.find((i) => i.id === "platform-ms")).toBeUndefined();
    }
  });
});

describe("mapLandscape – BW source", () => {
  it("includes BW redesign item when source is BW", () => {
    const l: Landscape = { ...base, sourceSystem: "BW" };
    const items = mapLandscape(l);
    const bw = items.find((i) => i.id === "source-bw");
    expect(bw).toBeDefined();
    expect(bw!.status).toBe("redesign");
  });
});

describe("mapLandscape – omits items when disabled", () => {
  it("omits consolidation-model when off", () => {
    const l: Landscape = { ...base, consolidationModel: false };
    const items = mapLandscape(l);
    expect(items.find((i) => i.id === "consolidation-model")).toBeUndefined();
  });

  it("omits script-logic when count is 0", () => {
    const l: Landscape = { ...base, scriptLogicCount: 0 };
    const items = mapLandscape(l);
    expect(items.find((i) => i.id === "script-logic")).toBeUndefined();
  });

  it("omits reports when count is 0", () => {
    const l: Landscape = { ...base, reports: 0 };
    const items = mapLandscape(l);
    expect(items.find((i) => i.id === "reports")).toBeUndefined();
  });
});
