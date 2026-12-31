import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

it("procesa el enlace nuevo en la misma pestaña e ignora la respuesta anterior", async () => {
  const page = new EventTarget();
  page.location = { pathname: "/confirm.html", search: "", hash: "#token=primero" };
  page.history = {
    replaceState: vi.fn((state, title, url) => {
      page.location.hash = new URL(url, "https://example.invalid").hash;
    })
  };
  const card = { setAttribute: vi.fn() };
  const message = {};
  vi.stubGlobal("window", page);
  vi.stubGlobal("document", {
    querySelector: (selector) => selector === "#confirmation-card" ? card : message
  });
  const first = Promise.withResolvers();
  const second = Promise.withResolvers();
  const send = vi.fn().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
  vi.stubGlobal("fetch", send);

  await import("../public/js/confirm.js");
  expect(page.location.hash).toBe("");
  page.location.hash = "#token=segundo";
  page.dispatchEvent(new Event("hashchange"));
  expect(page.location.hash).toBe("");
  page.location.hash = "#token=segundo";
  page.dispatchEvent(new Event("hashchange"));
  expect(page.location.hash).toBe("");
  expect(send.mock.calls.map(([, options]) => JSON.parse(options.body).token))
    .toEqual(["primero", "segundo"]);
  expect(card.setAttribute).toHaveBeenLastCalledWith("aria-busy", "true");

  second.resolve(Response.json({ user: { active: true } }));
  await vi.waitFor(() => expect(message.className).toContain("form-message-success"));
  expect(card.setAttribute).toHaveBeenLastCalledWith("aria-busy", "false");
  first.reject(new Error("Fallo de red anterior"));
  await first.promise.catch(() => {});
  expect(message.className).toContain("form-message-success");
});
