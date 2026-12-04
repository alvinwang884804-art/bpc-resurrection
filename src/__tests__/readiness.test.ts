import { describe, it, expect } from "vitest";
import { scoreReadiness } from "@/lib/readiness";
import { mapLandscape } from "@/lib/mapping";
import { sampleLandscape } from "@/lib/sample";
import type { Landscape } from "@/lib/types";

const base: Landscape = {
  companyName: "Test Co",
  bpcVersion: "11.1",
  consolidationModel: true,
  planningModel: true,
  customModels: 0,
  dimensions: 5,
  scriptLogicCount: 0,
  dataManagerPackages: 0,
  reports: 0,
  inputSchedules: 0,
  features: {
    currencyTranslation: false,
    intercompanyElimination: false,
    intercompanyMatching: false,
    ownershipCalculation: false,
    journals: false,
    workStatus: false,
    auditTrail: false,
    businessProcessFlows: false,
    allocations: false,
    driverBasedPlanning: false,
  },
  dataVolumeBand: "<10 GB",
  userCountBand: "<25",
  sourceSystem: "S/4HANA",
};

describe("scoreReadiness – score bounds", () => {
  it("score is always between 0 and 100 for the sample landscape", () => {
    const items = mapLandscape(sampleLandscape);
    const result = scoreReadiness(sampleLandscape, items);
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
  });

  it("score is always between 0 and 100 for a worst-case landscape", () => {
    const worst: Landscape = {
      ...base,
      bpcVersion: "10.1 MS",
      sourceSystem: "ECC",
      customModels: 4,
      scriptLogicCount: 100,
      reports: 200,
      inputSchedules: 50,
      dataVolumeBand: ">1 TB",
      userCountBand: ">500",
      features: {
        currencyTranslation: false,
        intercompanyElimination: false,
        intercompanyMatching: false,
        ownershipCalculation: false,
        journals: false,
        workStatus: true,
        auditTrail: false,
        businessProcessFlows: false,
        allocations: false,
        driverBasedPlanning: false,
      },
    };
    const items = mapLandscape(worst);
    const result = scoreReadiness(worst, items);
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
  });

  it("score is always between 0 and 100 for a best-case landscape", () => {
    const best: Landscape = {
      ...base,
      bpcVersion: "11.1",
      sourceSystem: "S/4HANA",
      customModels: 0,
      scriptLogicCount: 0,
      reports: 0,
      inputSchedules: 0,
      dataVolumeBand: "<10 GB",
      userCountBand: "<25",
      features: {
        currencyTranslation: true,
        intercompanyElimination: true,
        intercompanyMatching: true,
        ownershipCalculation: true,
        journals: true,
        workStatus: false,
        auditTrail: true,
        businessProcessFlows: false,
        allocations: false,
        driverBasedPlanning: true,
      },
    };
    const items = mapLandscape(best);
    const result = scoreReadiness(best, items);
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
  });
});

describe("scoreReadiness – band", () => {
  it("assigns correct band: Ready >= 75", () => {
    const l: Landscape = {
      ...base,
      bpcVersion: "11.1",
      sourceSystem: "S/4HANA",
      features: {
        ...base.features,
        currencyTranslation: true,
        intercompanyElimination: true,
        intercompanyMatching: true,
        ownershipCalculation: true,
        journals: true,
        auditTrail: true,
        driverBasedPlanning: true,
      },
    };
    const items = mapLandscape(l);
    const result = scoreReadiness(l, items);
    // With S/4HANA +12, version 11.1 +6, and 6+ direct items -> should be Ready
    expect(result.score).toBeGreaterThanOrEqual(75);
    expect(result.band).toBe("Ready");
  });

  it("assigns Hard band for a heavily penalised landscape", () => {
    const hard: Landscape = {
      ...base,
      bpcVersion: "10.1 MS",
      sourceSystem: "ECC",
      customModels: 4,
      scriptLogicCount: 100,
      reports: 200,
      inputSchedules: 50,
      dataVolumeBand: ">1 TB",
      userCountBand: ">500",
    };
    const items = mapLandscape(hard);
    const result = scoreReadiness(hard, items);
    expect(result.score).toBeLessThan(30);
    expect(result.band).toBe("Hard");
  });
});

describe("scoreReadiness – monotonicity", () => {
  it("S/4HANA + 11.1 scores higher than ECC + 10.1 MS", () => {
    const good: Landscape = { ...base, bpcVersion: "11.1", sourceSystem: "S/4HANA" };
    const bad: Landscape = { ...base, bpcVersion: "10.1 MS", sourceSystem: "ECC" };
    const goodItems = mapLandscape(good);
    const badItems = mapLandscape(bad);
    const goodScore = scoreReadiness(good, goodItems).score;
    const badScore = scoreReadiness(bad, badItems).score;
    expect(goodScore).toBeGreaterThan(badScore);
  });

  it("sample landscape (S/4HANA) scores higher than same landscape with ECC", () => {
    const sampleItems = mapLandscape(sampleLandscape);
    const sampleScore = scoreReadiness(sampleLandscape, sampleItems).score;

    const eccVariant: Landscape = { ...sampleLandscape, sourceSystem: "ECC" };
    const eccItems = mapLandscape(eccVariant);
    const eccScore = scoreReadiness(eccVariant, eccItems).score;

    expect(sampleScore).toBeGreaterThan(eccScore);
  });

  it("sample landscape (S/4HANA) scores higher than ECC + 10.1 MS variant", () => {
    const sampleItems = mapLandscape(sampleLandscape);
    const sampleScore = scoreReadiness(sampleLandscape, sampleItems).score;

    const badVariant: Landscape = {
      ...sampleLandscape,
      sourceSystem: "ECC",
      bpcVersion: "10.1 MS",
    };
    const badItems = mapLandscape(badVariant);
    const badScore = scoreReadiness(badVariant, badItems).score;

    expect(sampleScore).toBeGreaterThan(badScore);
  });
});

describe("scoreReadiness – drivers", () => {
  it("drivers array is non-empty for the sample landscape", () => {
    const items = mapLandscape(sampleLandscape);
    const result = scoreReadiness(sampleLandscape, items);
    expect(result.drivers.length).toBeGreaterThan(0);
  });

  it("every driver is a non-empty string", () => {
    const items = mapLandscape(sampleLandscape);
    const result = scoreReadiness(sampleLandscape, items);
    for (const d of result.drivers) {
      expect(typeof d).toBe("string");
      expect(d.length).toBeGreaterThan(0);
    }
  });

  it("drivers contains at most 6 entries (top 3 positive + top 3 negative)", () => {
    const items = mapLandscape(sampleLandscape);
    const result = scoreReadiness(sampleLandscape, items);
    expect(result.drivers.length).toBeLessThanOrEqual(6);
  });
});
