# WORK ORDER  (target ≤ ~400 LOC, ≤ ~10 files, one vertical slice)

ID:                 WO-###
Acceptance criterion: <the GOAL/PRD criterion this serves>
Scope (files):      <explicit list — no drive-by edits, L11>
Plan (≤7 steps):    1. …  2. …
Test plan:          <unit / integration / e2e to add>
Definition of done: <typecheck+lint+tests+build green; self-review passed; state updated>
Rollback plan:      <revert to commit ____>

---
## WORKED EXAMPLE (illustrative — not yet executed)
ID:                 WO-002
Acceptance criterion: SC1 / Auth block — user can sign up with email, verify, and log in
Scope (files):      src/lib/auth.ts, src/app/(auth)/signup/page.tsx, login/page.tsx,
                    src/middleware.ts, drizzle/0002_users.sql, tests/auth/*.spec.ts
Plan:               1. users migration (up+down)  2. Better Auth config (docs-verified)
                    3. signup+login UI (all states)  4. session middleware
                    5. email verify flow  6. tests  7. self-review + record
Test plan:          unit: password hash, session guard · integration: signup→verify→login (real test DB)
                    e2e: signup journey · negative: unverified login blocked
Definition of done: gates green; coverage 100% auth branches; LEDGER+STATE updated; 1 commit
Rollback plan:      revert to a1b2c3d
