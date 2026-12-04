import { describe, it, expect } from "vitest";
import { buildPlainTextPlan } from "@/lib/export";
import { mapLandscape } from "@/lib/mapping";
import { scoreReadiness } from "@/lib/readiness";
import { generatePlan } from "@/lib/plan";
import { sampleLandscape } from "@/lib/sample";

function buildSample() {
  const items = mapLandscape(sampleLandscape);
  const readiness = scoreReadiness(sampleLandscape, items);
  const plan = generatePlan(sampleLandscape, items);
  return buildPlainTextPlan(sampleLandscape, items, readiness, plan);
}

describe("buildPlainTextPlan – contains required sections", () => {
  it("contains the score", () => {
    const text = buildSample();
    expect(text).toMatch(/Score:\s*\d+\s*\/\s*100/);
  });

  it("contains the band label", () => {
    const text = buildSample();
    expect(text).toMatch(/\[(Ready|Workable|Challenging|Hard)\]/);
  });

  it("contains mapping status values", () => {
    const text = buildSample();
    expect(text).toContain("direct");
    expect(text).toContain("redesign");
    expect(text).toContain("gap");
  });

  it("contains all five phase names", () => {
    const text = buildSample();
    expect(text).toContain("Phase: Assess");
    expect(text).toContain("Phase: Design");
    expect(text).toContain("Phase: Build");
    expect(text).toContain("Phase: Test");
    expect(text).toContain("Phase: Cutover");
  });

  it("contains total effort", () => {
    const text = buildSample();
    // Total effort section heading
    expect(text).toContain("TOTAL EFFORT");
    // A person-day range like "123-456 person-days"
    expect(text).toMatch(/\d+-\d+ person-days/);
  });

  it("contains landscape summary section", () => {
    const text = buildSample();
    expect(text).toContain("LANDSCAPE SUMMARY");
    expect(text).toContain("Northwind Manufacturing");
  });

  it("contains maintenance status section", () => {
    const text = buildSample();
    expect(text).toContain("MAINTENANCE STATUS");
  });

  it("contains artifact mapping section", () => {
    const text = buildSample();
    expect(text).toContain("ARTIFACT MAPPING");
  });

  it("contains key risks section", () => {
    const text = buildSample();
    expect(text).toContain("KEY RISKS");
  });
});

describe("buildPlainTextPlan – total effort matches plan", () => {
  it("total effort numbers in text match computed plan totals", () => {
    const items = mapLandscape(sampleLandscape);
    const readiness = scoreReadiness(sampleLandscape, items);
    const plan = generatePlan(sampleLandscape, items);
    const text = buildPlainTextPlan(sampleLandscape, items, readiness, plan);
    // The TOTAL EFFORT section should contain "X-Y person-days"
    expect(text).toContain(`${plan.totalLow}-${plan.totalHigh} person-days`);
  });
});
