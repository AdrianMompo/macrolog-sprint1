import { afterEach, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { bindSessionAccount, getSession } from "../public/js/apiClient.js";
import { requireUser } from "../public/js/session.js";

vi.mock("../public/js/apiClient.js", () => ({
  bindSessionAccount: vi.fn(),
  getSession: vi.fn()
}));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

function page() {
  const window = new EventTarget();
  window.location = { replace: vi.fn(), reload: vi.fn() };
  vi.stubGlobal("window", window);
  vi.stubGlobal("document", { body: { hidden: false } });
  return window;
}

it.each(["dashboard", "admin"])("bloquea el cierre de sesión inicial en %s", (name) => {
  const html = readFileSync(new URL(`../public/${name}.html`, import.meta.url), "utf8");
  expect(html).toMatch(/<button[^>]*id="logout-button"[^>]*\bdisabled\b[^>]*>/);
});

it("oculta el documento almacenado en el historial y recarga al restaurarlo", async () => {
  const window = page();
  const user = { id: "demo", role: "user" };
  getSession.mockResolvedValueOnce({ authenticated: true, user });
  expect(await requireUser()).toBe(user);
  expect(bindSessionAccount).toHaveBeenCalledWith(user.id);
  window.dispatchEvent(new Event("pageshow"));
  expect(window.location.reload).not.toHaveBeenCalled();
  window.dispatchEvent(Object.assign(new Event("pagehide"), { persisted: true }));
  expect(document.body.hidden).toBe(true);
  window.dispatchEvent(Object.assign(new Event("pageshow"), { persisted: true }));
  expect(window.location.reload).toHaveBeenCalledOnce();
});
