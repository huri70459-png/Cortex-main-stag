# Fusion F4 — Bridge Wiring: plan item + evidence record

Instantiated from FUSION BLUEPRINT v1.0 §7 (F4 · Bridge wiring, additive both sides).
Date: 2026-12-17 · code state: base `48f9c9f` + F4 working tree (git commit pending approval).

## Scope delivered

- **Desk adapter** `src/lib/shellBridge.ts`: `initShellBridge()` no-op when standalone; otherwise
  posts `ready`, answers `hello` with `desk:state` + `desk:health`, forwards whitelisted
  `shell:navigate` routes to `window.location.hash`, emits state on `hashchange`, polls health
  every 30s, rejects messages not from `window.parent` / own origin / `obsidian-shell`, cleans
  up listeners + interval on teardown. Wired once in `src/main.tsx`.
- **Contract tests** `src/lib/__tests__/shellBridge.test.ts` (7 cases): standalone no-op,
  ready-once + origin target, hello→state+health, route whitelist, foreign origin/source
  rejection, hashchange state, teardown.
- **Shell store** `shell/src/lib/store.ts`: `deskNavRequest`, `deskHealth` + actions
  `requestDeskNav`, `consumeDeskNav`, `setDeskHealth`.
- **Shell app-pane** `shell/src/components/obsidian/app-pane.tsx`: ingests `desk:health`
  with shape validation; forwards queued `deskNavRequest` as `shell:navigate` to the nulled
  Desk iframe and consumes it.
- **Shell palette** `shell/src/components/obsidian/command-palette.tsx`: group `SIGNAL DESK`
  with Open Signal Desk / Desk: Graph / Memory / Recall / Librarian / Wiki / Desk; ensures the
  Desk tab is open/focused before queuing navigation.
- **Shell status bar** `shell/src/components/obsidian/status-bar.tsx`: `desk: ok|down|—`
  segment from `deskHealth`; stale (>90s) or failed health → `down`; 30s clock tick with cleanup.
- **Shell ribbon** `shell/src/components/obsidian/ribbon.tsx`: one 🧠 button opens/focuses the
  Signal Desk tab (title `Signal Desk`).
- **Fusion suite** `shell/scripts/verify-fusion.mjs` check 12 now asserts protocol parity
  across both `app-pane.tsx` and `src/lib/shellBridge.ts` (`obsidian-shell`, `shell:navigate`,
  `desk:health`, `source: 'app'` equivalents, ready/hello, rpc strings).
- **Gateway evidence** `server/librarian.mjs`: structured JSON log lines
  `telemetry_sse_open` / `telemetry_sse_close` with `streamId` and active count, so two-tab
  cursor behaviour is observable in gateway output.

## Gate results (receipts under `docs/fusion/receipts/`)

| Item | Result | Receipt |
|---|---|---|
| Desk gate `npm run gate` | PASS exit 0 — 262 vitest / 27 files, 103 server tests, build, eval gates met | `f4-gate-desk.log` |
| Fused build `npm run build:fused` | PASS exit 0 | `f4-gate.log` |
| Lint diff on 5 touched shell files | 0 NEW findings (2 pre-existing errors unchanged; line 244→260 shift only) | `f4-lint-before.log`, `f4-lint-after.log` |
| Fusion verify suite | PASS 12/12 exit 0 | `f4-fusion.log` |
| Shell suite (72 checks) | 56 passed / 16 failed — identical provider-blocked set as F1 §9 S4 (Path B owner decision; full 72/72 or waiver re-required at F5) | `f4-shell72.log` |
| Two-tab SSE cursor test | PASS 0 failing — 2 opens active=2, both decks advance, tab A close logged, tab B continues, gateway restart reconnects tab B, foreign-origin 403 | `f4-two-tab-sse.log`, `f4/two-tab-*.png` |
| Bridge smoke (browser) | PASS 0 failing — ribbon opens Desk, status bar `desk: ok`, palette Graph/Recall navigate mounted Desk | `f4-bridge-smoke.log`, `f4/bridge-smoke.png` |
| Shell UI widths (390/1280) | PASS — ribbon visible, Desk mounted, `desk: ok`, 0 horizontal overflow, 0 page errors; preview browser check 390/1280 PASS (0 console/page errors, no overflow/overlap) | `f4-shell-widths.log`, `f4/shell-390.png`, `f4/shell-1280.png` |
| Gate floor | raised to 262 vitest / 103 server (blueprint F4 R5) | `docs/fusion/BASELINE.md` |

## Decisions / deviations

- `baseUrl("librarian/health")` used instead of blueprint's `baseUrl() + "librarian/health"`
  because the repository's `src/lib/base.ts` signature requires a path argument.
- Health payload shape is validated in `app-pane.tsx` before updating the store.
- Gateway SSE open/close logging added solely to make the two-tab connection evidence observable.
- Shell palette/status/ribbon wiring reused existing store actions and app registry; no new
  dependency added.
- Local `git commit` was refused by the approval policy in this run; owner action required.

## Rollback

Revert the touched files: `src/lib/shellBridge.ts`, `src/lib/__tests__/shellBridge.test.ts`,
`src/main.tsx`, `shell/src/lib/store.ts`, `shell/src/components/obsidian/{app-pane,command-palette,status-bar,ribbon}.tsx`,
`shell/scripts/verify-fusion.mjs`, `server/librarian.mjs`. No schema or data migration involved.
