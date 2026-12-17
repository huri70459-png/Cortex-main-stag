# DECISIONS — PulseBoard  (ADR-lite)

<!-- Format: ID · date · decision · options considered · rationale · status · gate waivers -->

## ADR-0001 · 2026-12-17 · Adopt Tier-1 master instruction + state-file memory
Options: (a) ad-hoc prompting  (b) master instruction + on-disk state protocol
Rationale: Resumability, anti-drift gates, and evidence-based "done" require persistent state.
Status: ACCEPTED

## ADR-0002 · 2026-12-17 · Stack selection  [PROPOSED — decide at S2]
Proposed: Next.js (App Router) + TS strict · PostgreSQL + Drizzle · Tailwind + shadcn/ui ·
          Better Auth · Stripe · Resend · Vitest + Playwright · GitHub Actions · Vercel
Options to weigh: Prisma vs Drizzle; Better Auth vs Clerk vs Auth.js
Rationale: One library per concern; RLS-friendly Postgres; verify provider docs before first use (G7).
Status: PROPOSED — requires user confirm-or-override at S2

## ADR-0003 · 2026-12-17 · Fusion F4 bridge wiring + gate floor 262/103
Decision: embedded Desk talks to shell via frozen postMessage protocol (source `app` vs
`obsidian-shell`, origin-checked, route whitelist); shell palette/status/ribbon wire through
zustand store (`deskNavRequest`, `deskHealth`); gateway logs SSE open/close JSON lines.
Options: (a) direct iframe DOM access  (b) postMessage bridge (chosen)  (c) URL-only polling
Rationale: postMessage preserves the shell sandbox boundary and works across the shell origin
rewrite; SSE logging provides measurable two-tab cursor evidence without a new dependency.
Floor change: vitest floor raised 255→262 (7 bridge contract tests) per blueprint F4 R5;
server floor unchanged 103; eval thresholds unchanged.
Status: ACCEPTED (owner approved F4 plan via "proceed"; commit pending approval)
