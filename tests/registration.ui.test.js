import { afterEach, expect, it, vi } from "vitest";
import { registerUser } from "../public/js/apiClient.js";

vi.mock("../public/js/apiClient.js", () => ({ registerUser: vi.fn() }));
vi.mock("../public/js/session.js", () => ({ redirectIfAuthenticated: vi.fn() }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

it.each([
  ["active", "Ya puedes iniciar sesión", false],
  ["pending", "Revisa tu correo", true]
])("el registro %s muestra las instrucciones y el reenvío correspondientes", async (status, notice, resend) => {
  const elements = new Map();
  vi.stubGlobal("document", {
    querySelector(selector) {
      if (!elements.has(selector)) {
        elements.set(selector, { addEventListener: vi.fn(), classList: { remove: vi.fn() } });
      }
      return elements.get(selector);
    }
  });
  const replace = vi.fn();
  vi.stubGlobal("window", { location: { replace } });
  vi.stubGlobal("FormData", class extends Map {
    constructor() {
      super([["email", "demo@example.invalid"], ["password", "Demo1234"], ["passwordConfirmation", "Demo1234"]]);
    }
  });
  registerUser.mockResolvedValueOnce({ user: { status, active: status === "active" } });

  await import("../public/js/register.js");
  const [, submit] = elements.get("#register-form").addEventListener.mock.calls[0];
  await submit({ preventDefault: vi.fn() });
  expect(replace).toHaveBeenCalledWith(`/login.html?registered=${status}`);

  window.location.search = new URL(replace.mock.calls[0][0], "https://example.invalid").search;
  await import("../public/js/login.js");
  expect(elements.get("#success-message").textContent).toContain(notice);
  const remove = elements.get("#resend-confirmation-button").classList.remove;
  expect(remove).toHaveBeenCalledTimes(resend ? 1 : 0);
});
