# Tasks — BPC Resurrection

Implementation checklist (work top to bottom; run tests after lib tasks).

- [x] 1. Scaffold: package.json (Next 16.4.6, React 19.3.0, Tailwind 4.3.3,
      Vitest 5.1.0, TypeScript ^5), tsconfig.json, next.config.ts,
      postcss.config.mjs, vitest.config.ts (mirror trades-invoice-chaser).
- [x] 2. src/lib/types.ts — types exactly as in design.md.
- [x] 3. src/lib/sample.ts — Northwind Manufacturing sample landscape.
- [x] 4. src/lib/maintenance.ts — per-version maintenance facts.
- [x] 5. src/lib/mapping.ts — mapLandscape() per the design rule table.
- [x] 6. src/lib/readiness.ts — scoreReadiness() per design formula.
- [x] 7. src/lib/plan.ts — generatePlan() per design (phases, tasks,
      effort model, risks).
- [x] 8. src/lib/export.ts — buildPlainTextPlan().
- [x] 9. Tests: src/__tests__/mapping.test.ts (coverage: every enabled
      feature maps; ECC gap present; no SAC items without planning model;
      10.1 MS platform gap), readiness.test.ts (bounds 0..100; S/4HANA
      sample scores higher than ECC+MS variant; drivers non-empty),
      plan.test.ts (5 phases; totals equal phase sums; conditional tasks
      appear/disappear; risks conditional), export.test.ts (contains
      score, mapping statuses, phase names, total effort).
- [x] 10. UI: src/app/layout.tsx, globals.css (Tailwind + print styles),
      page.tsx (client state, derived outputs), components IntakeForm,
      ScoreCard, MappingTable, PlanView, export panel with Copy/Print.
- [x] 11. render.yaml (free web service, build+start, health check /),
      LICENSE (MIT), README.md (setup, walkthrough, architecture, honest
      Kiro-use note), .gitignore.
- [x] 12. Verify: npm test PASS, npm run build PASS, start prod server and
      curl / (sample company + score + a mapping row present in HTML).
