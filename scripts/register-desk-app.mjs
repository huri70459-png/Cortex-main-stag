// Registers/updates the Signal Desk app in the shell registry. Idempotent by name.
const BASE = process.env.SHELL_BASE || "http://127.0.0.1:3000";
const NAME = "Signal Desk";
const payload = {
  name: NAME,
  icon: "🧠",
  url: "/desk/",
  category: "knowledge",
  description: "Cortex Signal Desk — triage, graph (2D/3D), recall, memory, librarian, wiki. Local-first; same-origin mount.",
  permissions: "allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads allow-modals",
  enabled: true,
};
const list = await (await fetch(`${BASE}/api/apps`)).json();
const apps = Array.isArray(list) ? list : (list.apps ?? []);
const existing = apps.find((a) => a.name === NAME);
const res = existing
  ? await fetch(`${BASE}/api/apps/${existing.id}`, { method: "PUT",
      headers: { "content-type": "application/json" }, body: JSON.stringify(payload) })
  : await fetch(`${BASE}/api/apps`, { method: "POST",
      headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
if (!res.ok) { console.error("FATAL: registration failed", res.status, await res.text()); process.exit(1); }
console.log(`${existing ? "updated" : "created"} app "${NAME}" →`, await res.text());
