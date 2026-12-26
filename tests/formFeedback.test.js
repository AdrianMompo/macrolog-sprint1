import { afterEach, expect, it, vi } from "vitest";
import { createFormFeedback } from "../public/js/formFeedback.js";

function input(type) {
  const attributes = new Map();
  return {
    type, attributes, focus: vi.fn(),
    setAttribute: (key, value) => attributes.set(key, value),
    removeAttribute: (key) => attributes.delete(key),
    hasAttribute: (key) => attributes.has(key)
  };
}

afterEach(() => vi.unstubAllGlobals());

it("asocia el aviso de contraseñas y lo retira al modificar cualquiera de ellas", () => {
  const message = { id: "form-message", classList: { add: vi.fn() } };
  const feedback = createFormFeedback(message);
  const confirmation = input("password");
  for (const target of [input("password"), confirmation]) {
    feedback.showError("No coinciden", confirmation);
    expect(confirmation.attributes.get("aria-invalid")).toBe("true");
    expect(confirmation.attributes.get("aria-describedby")).toBe(message.id);
    feedback.onInput({ target: input("email") });
    expect(message.textContent).toBe("No coinciden");
    feedback.onInput({ target });
    expect(message.textContent).toBe("");
    expect(confirmation.attributes.size).toBe(0);
  }
});

it("mantiene genérico el error de acceso y respeta el foco desplazado", () => {
  const message = { id: "form-message", classList: { add: vi.fn() } };
  const feedback = createFormFeedback(message);
  const email = input("email");
  const password = input("password");
  const error = { status: 401, code: "INVALID_CREDENTIALS", message: "Credenciales incorrectas" };
  vi.stubGlobal("document", { activeElement: email, body: {} });
  feedback.showRequestError(error, password, email);
  expect(password.focus).toHaveBeenCalledOnce();
  expect(password.attributes.has("aria-invalid")).toBe(false);
  feedback.onInput({ target: email });
  expect(password.attributes.size).toBe(0);
  feedback.showRequestError(error, password, {});
  expect(password.focus).toHaveBeenCalledOnce();
});
