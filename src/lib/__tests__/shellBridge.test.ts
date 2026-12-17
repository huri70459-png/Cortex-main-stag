import { afterEach, describe, expect, it, vi } from "vitest";
import { baseUrl } from "../base";
import { initShellBridge } from "../shellBridge";

type Listener = (event: unknown) => void;
type PostMessage = (message: unknown, targetOrigin: string) => void;

interface FakeParent {
  postMessage: PostMessage;
}

interface FakeWindow {
  parent: FakeWindow | FakeParent;
  location: { origin: string; hash: string; href: string };
  addEventListener: (type: string, fn: Listener) => void;
  removeEventListener: (type: string, fn: Listener) => void;
  setInterval: (fn: () => void, ms: number) => number;
  clearInterval: (id: number) => void;
}

interface FakeEnv {
  win: FakeWindow;
  postMessage: ReturnType<typeof vi.fn<PostMessage>>;
  fetchMock: ReturnType<typeof vi.fn>;
  listeners: Map<string, Listener[]>;
}

function makeEnv(embedded = true): FakeEnv {
  const postMessage = vi.fn<PostMessage>();
  const listeners = new Map<string, Listener[]>();
  const fetchMock = vi.fn(async () => ({ ok: true, status: 200 }));
  const win: FakeWindow = {
    parent: { postMessage },
    location: { origin: "http://127.0.0.1:3000", hash: "#/desk", href: "http://127.0.0.1:3000/desk/#/desk" },
    addEventListener: vi.fn((type: string, fn: Listener) => {
      const arr = listeners.get(type) ?? [];
      arr.push(fn);
      listeners.set(type, arr);
    }),
    removeEventListener: vi.fn((type: string, fn: Listener) => {
      const arr = listeners.get(type) ?? [];
      listeners.set(type, arr.filter((x) => x !== fn));
    }),
    setInterval: vi.fn(() => 42),
    clearInterval: vi.fn(),
  };
  if (!embedded) win.parent = win;
  vi.stubGlobal("window", win);
  vi.stubGlobal("fetch", fetchMock);
  return { win, postMessage, fetchMock, listeners };
}

function fire(type: string, env: FakeEnv, event: unknown) {
  for (const fn of env.listeners.get(type) ?? []) fn(event);
}

function fromParent(env: FakeEnv, data: unknown, overrides: { origin?: string; source?: unknown } = {}) {
  return {
    source: overrides.source ?? env.win.parent,
    origin: overrides.origin ?? env.win.location.origin,
    data,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("shellBridge", () => {
  it("is a no-op when standalone", () => {
    const env = makeEnv(false);
    const cleanup = initShellBridge();
    expect(env.postMessage).not.toHaveBeenCalled();
    expect(env.win.addEventListener).not.toHaveBeenCalled();
    expect(env.win.setInterval).not.toHaveBeenCalled();
    expect(() => cleanup()).not.toThrow();
  });

  it("posts exactly one ready message on init with the origin target", () => {
    const env = makeEnv();
    initShellBridge();
    const ready = env.postMessage.mock.calls.filter(
      ([msg]) => typeof msg === "object" && msg !== null && (msg as { type?: string }).type === "ready",
    );
    expect(ready).toHaveLength(1);
    expect(ready[0][0]).toEqual({ source: "app", type: "ready" });
    expect(ready[0][1]).toBe(env.win.location.origin);
  });

  it("answers hello with state and health", async () => {
    const env = makeEnv();
    initShellBridge();
    env.postMessage.mockClear();
    env.fetchMock.mockClear();
    fire("message", env, fromParent(env, { source: "obsidian-shell", type: "hello" }));
    expect(env.postMessage).toHaveBeenCalledWith(
      {
        source: "app",
        type: "event",
        event: "desk:state",
        data: { route: "#/desk", href: "http://127.0.0.1:3000/desk/#/desk" },
      },
      env.win.location.origin,
    );
    await vi.waitFor(() => {
      expect(env.fetchMock).toHaveBeenCalledWith(baseUrl("librarian/health"));
      expect(env.postMessage).toHaveBeenCalledWith(
        {
          source: "app",
          type: "event",
          event: "desk:health",
          data: { ok: true, status: 200, at: expect.any(Number) },
        },
        env.win.location.origin,
      );
    });
  });

  it("navigates only to whitelisted routes", () => {
    const env = makeEnv();
    initShellBridge();
    fire("message", env, fromParent(env, { source: "obsidian-shell", type: "event", event: "shell:navigate", data: { route: "#/graph" } }));
    expect(env.win.location.hash).toBe("#/graph");
    fire("message", env, fromParent(env, { source: "obsidian-shell", type: "event", event: "shell:navigate", data: { route: "#/evil" } }));
    expect(env.win.location.hash).toBe("#/graph");
  });

  it("ignores messages from a foreign origin or a non-parent source", () => {
    const env = makeEnv();
    initShellBridge();
    env.postMessage.mockClear();
    env.fetchMock.mockClear();
    const hello = { source: "obsidian-shell", type: "hello" };
    fire("message", env, fromParent(env, hello, { origin: "https://evil.example" }));
    fire("message", env, fromParent(env, hello, { source: { postMessage: vi.fn() } }));
    fire("message", env, fromParent(env, { source: "other-app", type: "hello" }));
    expect(env.postMessage).not.toHaveBeenCalled();
    expect(env.fetchMock).not.toHaveBeenCalled();
  });

  it("emits state on hashchange", () => {
    const env = makeEnv();
    initShellBridge();
    env.postMessage.mockClear();
    env.win.location.hash = "#/memory";
    env.win.location.href = "http://127.0.0.1:3000/desk/#/memory";
    fire("hashchange", env, {});
    expect(env.postMessage).toHaveBeenCalledWith(
      {
        source: "app",
        type: "event",
        event: "desk:state",
        data: { route: "#/memory", href: "http://127.0.0.1:3000/desk/#/memory" },
      },
      env.win.location.origin,
    );
  });

  it("removes listeners and clears the interval on teardown", () => {
    const env = makeEnv();
    const cleanup = initShellBridge();
    cleanup();
    expect(env.win.removeEventListener).toHaveBeenCalledWith("message", expect.any(Function));
    expect(env.win.removeEventListener).toHaveBeenCalledWith("hashchange", expect.any(Function));
    expect(env.win.clearInterval).toHaveBeenCalledWith(42);
    expect(env.listeners.get("message")).toHaveLength(0);
    expect(env.listeners.get("hashchange")).toHaveLength(0);
  });
});
