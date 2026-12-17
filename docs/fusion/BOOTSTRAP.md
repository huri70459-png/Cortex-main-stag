# BOOTSTRAP — Cortex-main-stag (Omni-Signal-Desk + shell)

What a fresh clone needs to boot. Verified 2026-12-17 by the fresh-clone drill
(`docs/fusion/receipts/f1-bootstrap-drill.log`).

## Prerequisites
- Node 24 + npm, git. For the shell suite also port 3000 free and gateway :4319.

## Steps (measured working order)
1. `git clone https://github.com/huri70459-png/Cortex-main-stag.git && cd Cortex-main-stag`
2. Root deps: `npm ci`
3. Shell deps: `cd shell && npm install` (no shell lockfile is committed; `npm ci` fails there)
4. Environment: create `shell/.env` (not tracked):
   ```
   DATABASE_URL="file:<ABS_PATH>/shell/db/custom.db"
   ```
   `DATABASE_URL` must be absolute because the Next standalone server `chdir`s to
   `.next/standalone/shell`. Create `shell/db/` and `shell/logs/`.
5. Prisma (npm blocks install-scripts, so run explicitly):
   `cd shell && npx prisma generate && npx prisma db push`
6. Desk build + sync (root): `npm run build && node scripts/sync-desk.mjs`
7. Shell build (must run AFTER step 6 so `public/desk` is traced/copied):
   `cd shell && npm run build`
8. Register the Desk app in the DB:
   `SHELL_BASE=http://127.0.0.1:3000 node scripts/register-desk-app.mjs`
9. Start:
   - dev: `cd shell && npx next dev -p 3000 --webpack`
   - prod: `npm run start:fused` (wrapper loads `shell/.env`, sets absolute
     `DATABASE_URL`, `VAULT_ROOT`, `AUDIT_FALLBACK_PATH`, spawns standalone server)
   - gateway: `node server/librarian.mjs` on 127.0.0.1:4319
10. Smoke: `curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/desk` → 200;
    `http://127.0.0.1:3000/api/apps` includes Signal Desk; `verify-fusion.mjs` 12/12.

## Known gaps
- `shell/package-lock.json` is not committed (step 3 uses `npm install`, versions can drift).
- Port 3000: the managed Vite preview can reclaim it; stop that preview process before
  running the shell on 3000.
- The shell suite's LLM/TTS checks require a `.z-ai-config` provider file (absent here).
