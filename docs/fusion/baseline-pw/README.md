# Playwright visual baseline addendum (R3)

Additive pixel reference for F4/F5. The archival F0 baseline remains at `docs/fusion/baseline/` and was not modified.

- Captures: 27 PNGs (`<surface>-<width>.png`) for deck, desk, graph, inbox, librarian, library, memory, recall, wiki at 390, 768 and 1440 widths.
- Capture commit SHA: `a57b70489eed7cacff0a3a1416b13d5e262cb730` (code unchanged by R3; docs-only closure commit follows).
- Playwright: core 1.66.0; browser Google Chrome for Testing 156.0.8078.4 (`/opt/pw-browsers/chromium-1248/chrome-linux64/chrome`).
- Capture mode: headless Chromium, fresh context per pair, viewport set to the archival baseline's exact width x height, deviceScaleFactor 1, `fullPage: false`, `window.scrollTo(0, 0)` before capture.
- Clock: pinned `2026-12-07T12:00:00Z` via Playwright clock.
- Seed: 31-note seed brain (`brain.json` sha256 `6bb9c5f9cf0c744890a06a09eb1871dd9f41524c4a2bf2134d1d5397f9c30318`); 7 `signal-desk.*` STORE keys reset before reload.
- Routes: deck `/desk/CORTEX-ULTRON.html`; other surfaces `/desk/#/<surface>`.
- Surface notes: deck fresh state opens Dashboard (`public/CORTEX-ULTRON.html:596`); memory captures are fresh-top (archival memory-390/768 were scrolled); wiki fresh compile is 19 pages from the current vault/goals data.
- Approval basis: owner acks S6/D9 (2026-12-17) recorded in `docs/fusion/F1-SHELL.md` §9 — classified-diff method, additive Playwright re-baseline, F0 baseline untouched.
- Evidence: `docs/fusion/receipts/f1b-r3-verdict.log`, `f1b-r3-table.log`, `f1b-r3-dispositions.log`, `f1b-r3-harness.log`, `f1b-r3-capture.log`, `f1b-r3-diff.log`, `f1b-r3-review.log`.
