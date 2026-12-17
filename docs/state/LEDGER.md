# LEDGER — PulseBoard  (APPEND-ONLY · never rewrite history)

<!-- Entry format:
WO-### · date · acceptance criterion served · files touched · tests run + ACTUAL results · commit hash
-->

## WO-000 · 2026-12-17 · Bootstrap
Criterion: Project brain + repo initialized (enables all stages)
Files: /docs/state/* (six state files + four templates)
Evidence: docs-only work order; files created and committed; no test suite yet (nothing to run)
Commit: (this commit)

## F4 · 2026-12-17 · Bridge wiring (PLAN §13 / Fusion blueprint §7)
Criterion: shell↔Desk navigation, state/health events, palette, status bar, ribbon, protocol parity, two-tab SSE
Files: src/lib/shellBridge.ts, src/lib/__tests__/shellBridge.test.ts, src/main.tsx,
shell/src/lib/store.ts, shell/src/components/obsidian/{app-pane,command-palette,status-bar,ribbon}.tsx,
shell/scripts/verify-fusion.mjs, server/librarian.mjs, docs/fusion/BASELINE.md,
docs/fusion/F4-BRIDGE.md, docs/fusion/receipts/f4-*.log, docs/fusion/f4/*.png, docs/state/*
Evidence: npm run gate PASS (262 vitest / 103 server / build / eval); build:fused PASS;
verify-fusion 12/12 PASS; lint diff 0 NEW; shell suite 56/72 (16 provider-blocked Path B);
two-tab SSE PASS; bridge smoke PASS
Commit: pending owner approval (local git commit refused by approval policy in this run)
