#!/usr/bin/env node
// Starts the production shell (Next standalone) with env and absolute paths,
// because the standalone server chdirs to .next/standalone/shell.
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const shellDir = path.join(root, "shell");
const envFile = path.join(shellDir, ".env");

const env = { ...process.env };
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    if (!(m[1] in env) || env[m[1]] === "") env[m[1]] = v;
  }
}

if (env.DATABASE_URL && env.DATABASE_URL.startsWith("file:")) {
  const p = env.DATABASE_URL.slice("file:".length);
  if (!path.isAbsolute(p)) env.DATABASE_URL = "file:" + path.resolve(shellDir, p);
}

env.VAULT_ROOT = env.VAULT_ROOT || path.join(shellDir, "vault");
env.AUDIT_FALLBACK_PATH = env.AUDIT_FALLBACK_PATH || path.join(shellDir, "logs", "audit-fallback.jsonl");
env.PORT = env.PORT || "3000";
env.HOSTNAME = process.env.FUSED_HOSTNAME || "127.0.0.1";
env.NODE_ENV = "production";

mkdirSync(path.join(shellDir, "logs"), { recursive: true });

const server = path.join(shellDir, ".next", "standalone", "shell", "server.js");
if (!existsSync(server)) {
  console.error(`Missing ${server}. Run: npm run build:fused`);
  process.exit(1);
}

const child = spawn(process.execPath, [server], { cwd: shellDir, env, stdio: "inherit" });
for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, () => child.kill(sig));
}
child.on("exit", (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
