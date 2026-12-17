#!/usr/bin/env node
/**
 * Fusion verify suite — 12 checks.
 * NOTE (F1a): check 12 asserts the shell app-pane protocol strings ONLY.
 * The Desk adapter (src/lib/shellBridge.ts) lands in F4; until then there is no
 * Desk-side file to compare against.
 *
 * Run against a live shell (prod or dev) on :3000 with the gateway on :4319.
 *   SHELL_BASE=http://127.0.0.1:3000 node shell/scripts/verify-fusion.mjs
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.SHELL_BASE || "http://127.0.0.1:3000";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SHELL = join(ROOT, "shell");
const BRAIN_SHA = "6bb9c5f9cf0c744890a06a09eb1871dd9f41524c4a2bf2134d1d5397f9c30318";
const FROZEN_18 = new Set([
  "SYSTEM_PERFORMANCE", "AGENT_TASK_UPDATE", "TELEMETRY_ERROR", "TELEMETRY_EVENT",
  "APPROVAL_REQUESTED", "APPROVAL_REJECTED", "ENTITY_MERGED",
  "GRAPH_MEMORY_RECALL", "GRAPH_MEMORY_WRITEBACK", "GRAPH_NODE_DELETED",
  "GRAPH_NODES_MERGED", "GRAPH_EDGE_CREATED",
  "SANDBOX_START", "TASK_WRITTEN_TO_SANDBOX", "SANDBOX_EXEC_START",
  "SANDBOX_EXEC_END", "SANDBOX_BROWSE", "SANDBOX_KILL",
]);

let pass = 0;
let fail = 0;
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok, detail });
  if (ok) pass += 1; else fail += 1;
  console.log(`[${ok ? "PASS" : "FAIL"}] ${name}${detail ? " — " + detail : ""}`);
}

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

async function getApps() {
  const r = await fetch(`${BASE}/api/apps`);
  const j = await r.json();
  return Array.isArray(j) ? j : (j.apps ?? []);
}

let apps = [];
let desk = null;
try {
  apps = await getApps();
  desk = apps.find((a) => a.name === "Signal Desk") ?? null;
} catch (e) {
  console.error(`FATAL: shell not reachable at ${BASE}: ${e.message}`);
}

// 1. app registered
check(
  "1. app registered",
  Boolean(desk && desk.url === "/desk/" && desk.enabled),
  desk ? `id=${desk.id} url=${desk.url} enabled=${desk.enabled}` : "Signal Desk not found",
);

// 2. permissions
{
  const p = String(desk?.permissions ?? "");
  check(
    "2. permissions",
    p.includes("allow-same-origin") && p.includes("allow-downloads") && p.includes("allow-modals"),
    p || "(none)",
  );
}

// 3. index rewrite
let indexHtml = "";
{
  const a = await fetch(`${BASE}/desk`, { redirect: "manual" });
  const b0 = await fetch(`${BASE}/desk/`, { redirect: "manual" });
  const b = await fetch(`${BASE}/desk/`); // Next trailing-slash 308 → /desk
  const aText = await a.text();
  const bText = await b.text();
  indexHtml = bText;
  const ok =
    a.status === 200 && (b0.status === 200 || b0.status === 308) && b.status === 200 &&
    (a.headers.get("content-type") || "").includes("text/html") &&
    (b.headers.get("content-type") || "").includes("text/html") &&
    bText.includes("/desk/assets/");
  check("3. index rewrite", ok, `/desk=${a.status} (${aText.length}b) /desk/${b0.status}→${b.status} (${bText.length}b)`);
}

// 4. asset serving
{
  const m = indexHtml.match(/\/desk\/assets\/[A-Za-z0-9._-]+\.js/);
  if (!m) {
    check("4. asset serving", false, "no /desk/assets/*.js reference in index");
  } else {
    const r = await fetch(`${BASE}${m[0]}`);
    const ct = r.headers.get("content-type") || "";
    check("4. asset serving", r.status === 200 && ct.includes("javascript"), `${m[0]} → ${r.status} ${ct}`);
  }
}

// 5. seed integrity
{
  const r = await fetch(`${BASE}/desk/brain.json`);
  const buf = Buffer.from(await r.arrayBuffer());
  const sha = sha256(buf);
  check("5. seed integrity", r.status === 200 && sha === BRAIN_SHA, `sha256=${sha}`);
}

// 6. deck intact
{
  const r = await fetch(`${BASE}/desk/CORTEX-ULTRON.html`);
  const buf = Buffer.from(await r.arrayBuffer());
  const mounted = sha256(buf);
  const rootFile = sha256(readFileSync(join(ROOT, "public", "CORTEX-ULTRON.html")));
  check("6. deck intact", r.status === 200 && mounted === rootFile, `mounted=${mounted.slice(0, 16)} root=${rootFile.slice(0, 16)}`);
}

// 7. gateway key (prefixed)
{
  const r = await fetch(`${BASE}/desk/librarian/health`);
  const j = await r.json().catch(() => ({}));
  check("7. gateway key (prefixed)", r.status === 200 && j.ok === true, `status=${r.status} ok=${j.ok}`);
}

// 8. gateway key (root)
{
  const r = await fetch(`${BASE}/librarian/health`);
  const j = await r.json().catch(() => ({}));
  check("8. gateway key (root)", r.status === 200 && typeof j === "object" && j !== null, `status=${r.status} keys=${Object.keys(j).slice(0, 5).join(",")}`);
}

// 9. SSE — frozen type on the wire + seq on queued events
{
  let frames = [];
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 6000);
    const r = await fetch(`${BASE}/telemetry`, { signal: ctrl.signal, headers: { accept: "text/event-stream" } });
    const reader = r.body.getReader();
    const dec = new TextDecoder();
    let buf = "";
    while (frames.length < 4) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let idx;
      while ((idx = buf.indexOf("\n\n")) >= 0) {
        const raw = buf.slice(0, idx);
        buf = buf.slice(idx + 2);
        for (const line of raw.split("\n")) {
          if (line.startsWith("data: ")) {
            try { frames.push(JSON.parse(line.slice(6))); } catch { /* ignore */ }
          }
        }
      }
      if (frames.length >= 2) break;
    }
    clearTimeout(t);
    ctrl.abort();
  } catch { /* aborted after timeout is expected once frames arrive */ }
  const frozen = frames.filter((f) => f && FROZEN_18.has(f.type));
  let seqOk = frames.some((f) => typeof f.seq === "number");
  let seqDetail = "seq on wire";
  if (!seqOk) {
    // No queued memory event flowed in the 6 s window; verify the seq cursor contract directly.
    try {
      const mq = await import(join(ROOT, "server", "memoryQueue.mjs"));
      const cur = mq.createTelemetryCursor();
      mq.emitMemoryEvent({ type: "GRAPH_MEMORY_RECALL", payload: { probe: "verify-fusion" } });
      const ev = cur();
      seqOk = ev.length > 0 && typeof ev[0].seq === "number";
      seqDetail = `queued event seq=${ev[0]?.seq}`;
    } catch (e) {
      seqDetail = `seq probe error: ${e.message}`;
    }
  }
  check(
    "9. SSE",
    frozen.length >= 1 && seqOk,
    `frames=${frames.length} frozen=${frozen.map((f) => f.type).join(",")} ${seqDetail}`,
  );
}

// 10. origin guard
{
  const r = await fetch(`${BASE}/desk/librarian/approval/respond`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: "https://evil.example" },
    body: JSON.stringify({ id: "x", approved: true }),
  });
  check("10. origin guard", r.status === 403, `status=${r.status}`);
}

// 11. traces auth
{
  const r = await fetch(`${BASE}/librarian/traces`);
  const j = await r.json().catch(() => ({}));
  check("11. traces auth", r.status === 401 && typeof j.error === "string", `status=${r.status} error=${JSON.stringify(j.error)}`);
}

// 12. protocol parity (F4: shell app-pane + Desk bridge adapter)
{
  const pane = readFileSync(join(SHELL, "src", "components", "obsidian", "app-pane.tsx"), "utf8");
  const desk = readFileSync(join(ROOT, "src", "lib", "shellBridge.ts"), "utf8");
  const shared = ["obsidian-shell", "shell:navigate", "desk:health"];
  const paneReq = [...shared, "rpc-request", "rpc-response", "'app'", "'ready'", "'hello'"];
  const deskReq = [...shared, '"app"', '"ready"', '"hello"'];
  const missing = [
    ...paneReq.filter((s) => !pane.includes(s)).map((s) => `pane:${s}`),
    ...deskReq.filter((s) => !desk.includes(s)).map((s) => `desk:${s}`),
  ];
  const sourceRe = /source:\s*['"]app['"]/;
  if (!sourceRe.test(pane)) missing.push("pane:source-app");
  if (!sourceRe.test(desk)) missing.push("desk:source-app");
  check("12. protocol parity", missing.length === 0, missing.length ? `missing: ${missing.join(", ")}` : `pane+desk: ${shared.join(", ")}`);
}

console.log(`verify-fusion: ${pass} passed, ${fail} failed (of ${pass + fail})`);
process.exit(fail === 0 ? 0 : 1);
