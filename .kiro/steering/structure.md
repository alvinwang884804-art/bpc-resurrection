# Structure — BPC Resurrection

```
.kiro/
  steering/            product.md, tech.md, structure.md
  specs/bpc-resurrection/
    requirements.md    EARS-style requirements
    design.md          data model, rules, effort model
    tasks.md           implementation checklist
  hooks/test-on-save.json
src/
  lib/
    types.ts           Landscape, FeatureKey, MappingItem, Plan types
    sample.ts          Northwind Manufacturing sample landscape
    maintenance.ts     BPC version maintenance facts + urgency text
    mapping.ts         rules-based BPC -> Group Reporting / SAC mapping
    readiness.ts       0-100 readiness score + driver explanations
    plan.ts            phased plan generator + risks
    export.ts          plain-text plan builder
  components/
    IntakeForm.tsx     landscape editor
    ScoreCard.tsx      readiness score + drivers
    MappingTable.tsx   mapping verdicts with filters
    PlanView.tsx       phases, tasks, effort, risks
  app/
    layout.tsx, page.tsx, globals.css
  __tests__/
    mapping.test.ts, readiness.test.ts, plan.test.ts, export.test.ts
render.yaml            Render free Web Service blueprint
```

## Conventions
- Money/effort numbers are integers; effort is person-day ranges [low, high].
- Status vocabulary is fixed: "direct" | "redesign" | "gap".
- Target vocabulary is fixed: "Group Reporting" | "SAC Planning" | "Both".
