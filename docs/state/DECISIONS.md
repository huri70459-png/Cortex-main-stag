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
