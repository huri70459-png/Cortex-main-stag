# GATE REPORT
Stage: S#
Checklist:  item → PASS / FAIL / WAIVED(+who)   (one line per exit-gate item, with evidence)
Goal link:  "This stage advances the core goal by: <one sentence>"
Decision:   PROCEED / HOLD

---
## WORKED EXAMPLE (illustrative)
Stage: S5 — Foundation
- CI green end-to-end on trivial slice → PASS  (run #142, all jobs green)
- Staging URL live → PASS  (https://staging.pulseboard.app/health = 200)
- Rollback works → PASS  (reverted deploy, health recovered)
- Env validation fails fast on missing key → PASS  (boot test)
Goal link: "Advances the core goal by proving a deployable, testable skeleton every feature plugs into."
Decision: PROCEED → S6
