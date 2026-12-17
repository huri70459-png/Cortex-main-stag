// Copies the Desk production build into the shell's public mount.
// Run AFTER `npm run build` at root. Fails loudly on missing/stale dist.
import { existsSync, rmSync, cpSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const dist = join(process.cwd(), "dist");
const target = join(process.cwd(), "shell", "public", "desk");
const index = join(dist, "index.html");
if (!existsSync(index)) {
  console.error("FATAL: dist/index.html missing. Run `npm run build` first.");
  process.exit(1);
}
const html = readFileSync(index, "utf8");
if (!html.includes("/desk/")) {
  console.error("FATAL: dist/index.html has no /desk/ base. Check vite.config.ts.");
  process.exit(1);
}
rmSync(target, { recursive: true, force: true });
cpSync(dist, target, { recursive: true });
const sha = createHash("sha256").update(readFileSync(join(target, "brain.json"))).digest("hex");
console.log(`synced dist → shell/public/desk  brain.json sha256=${sha}`);
if (sha !== "6bb9c5f9cf0c744890a06a09eb1871dd9f41524c4a2bf2134d1d5397f9c30318") {
  console.error("WARN: brain.json differs from F0 baseline seed. Log deliberately or restore.");
  process.exit(1);
}
