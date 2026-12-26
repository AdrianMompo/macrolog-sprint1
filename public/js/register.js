import { createFormFeedback } from "./formFeedback.js";
import { registerUser } from "./apiClient.js";
import { redirectIfAuthenticated } from "./session.js";

const form = document.querySelector("#register-form");
const message = document.querySelector("#form-message");
const feedback = createFormFeedback(message);
const submitButton = document.querySelector("#submit-button");

redirectIfAuthenticated();

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const email = formData.get("email");
  const password = formData.get("password");
  const passwordConfirmation =
    formData.get("passwordConfirmation");

  feedback.clear();

  if (password !== passwordConfirmation) {
    feedback.showError("Las contraseñas no coinciden.", form.elements.passwordConfirmation);
    return;
  }

  const origin = document.activeElement;
  submitButton.disabled = true;
  submitButton.textContent = "Creando cuenta...";

  try {
    await registerUser(email, password);
    window.location.replace("/login.html?registered=pending");
  } catch (error) {
    const field = {
      INVALID_EMAIL: form.elements.email,
      EMAIL_ALREADY_EXISTS: form.elements.email,
      WEAK_PASSWORD: form.elements.password
    }[error.code];
    feedback.showRequestError(error, field, origin);
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Crear cuenta";
  }
});

form.addEventListener("input", feedback.onInput);
