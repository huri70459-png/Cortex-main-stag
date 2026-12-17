// F4: embedded-mode bridge to the Obsidian shell. Additive; no-op when standalone.
// Protocol strings are the frozen contract (blueprint §1.2/C6).
import { baseUrl } from "./base";

type ShellEvent = { source: "obsidian-shell"; type: string; event?: string; data?: unknown };
const ROUTES = ["#/desk", "#/graph", "#/memory", "#/inbox", "#/library", "#/recall", "#/librarian", "#/wiki"] as const;
const isEmbedded = (): boolean => typeof window !== "undefined" && window.parent !== window;

export function initShellBridge(): () => void {
  if (!isEmbedded()) return () => {};
  const post = (msg: Record<string, unknown>) =>
    window.parent.postMessage(msg, window.location.origin); // never "*"
  const emitState = () =>
    post({
      source: "app",
      type: "event",
      event: "desk:state",
      data: { route: window.location.hash || "#/desk", href: window.location.href },
    });
  const emitHealth = async () => {
    try {
      const r = await fetch(baseUrl("librarian/health"));
      post({
        source: "app",
        type: "event",
        event: "desk:health",
        data: { ok: r.ok, status: r.status, at: Date.now() },
      });
    } catch {
      post({
        source: "app",
        type: "event",
        event: "desk:health",
        data: { ok: false, status: 0, at: Date.now() },
      });
    }
  };
  const onMessage = (e: MessageEvent) => {
    if (e.source !== window.parent || e.origin !== window.location.origin) return; // I2-style guard
    const d = e.data as ShellEvent;
    if (!d || d.source !== "obsidian-shell") return;
    if (d.type === "hello") {
      emitState();
      void emitHealth();
      return;
    }
    if (d.type === "event" && d.event === "shell:navigate") {
      const route = (d.data as { route?: string } | undefined)?.route;
      if (route && (ROUTES as readonly string[]).includes(route)) window.location.hash = route;
    }
  };
  const onHash = () => emitState();
  window.addEventListener("message", onMessage);
  window.addEventListener("hashchange", onHash);
  const timer = window.setInterval(() => void emitHealth(), 30_000);
  post({ source: "app", type: "ready" });
  void emitHealth();
  return () => {
    window.removeEventListener("message", onMessage);
    window.removeEventListener("hashchange", onHash);
    window.clearInterval(timer);
  };
}
