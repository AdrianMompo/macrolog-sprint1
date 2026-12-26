export function createFormFeedback(message) {
  let field = null;

  function clear() {
    field?.removeAttribute("aria-invalid");
    field?.removeAttribute("aria-describedby");
    field = null;
    message.textContent = "";
    message.className = "form-message";
  }

  function showError(text, target, { invalid = true, focus = true } = {}) {
    clear();
    message.textContent = text;
    message.classList.add("form-message-error");
    if (!target) return;

    field = target;
    field.setAttribute("aria-describedby", message.id);
    if (invalid) field.setAttribute("aria-invalid", "true");
    if (focus) field.focus();
  }

  function showRequestError(error, target, origin) {
    const text = error.status ? error.message : "No se pudo conectar con MacroLog. Inténtalo de nuevo.";
    showError(text, target, {
      invalid: error.code !== "INVALID_CREDENTIALS",
      focus: document.activeElement === document.body || document.activeElement === origin
    });
  }

  function onInput(event) {
    if (!field) return;
    const passwordChanged = field.type === "password" && event.target.type === "password";
    if (event.target === field || passwordChanged || !field.hasAttribute("aria-invalid")) {
      clear();
    }
  }

  return { clear, showError, showRequestError, onInput };
}
