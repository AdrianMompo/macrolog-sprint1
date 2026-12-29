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

  if (password !== passwordConfirmation) {
    feedback.showError("Las contraseñas no coinciden.", form.elements.passwordConfirmation);
    return;
  }

  const origin = document.activeElement;
  const request = feedback.beginRequest(submitButton);
  submitButton.textContent = "Creando cuenta...";

  try {
    const { user } = await registerUser(email, password);
    const destination = user.status === "active"
      ? "/login.html?registered=active"
      : "/login.html?registered=pending";
    window.location.replace(destination);
  } catch (error) {
    if (!request.isCurrent()) return;
    const field = {
      INVALID_EMAIL: form.elements.email,
      EMAIL_ALREADY_EXISTS: form.elements.email,
      WEAK_PASSWORD: form.elements.password
    }[error.code];
    feedback.showRequestError(error, field, origin);
  } finally {
    submitButton.textContent = "Crear cuenta";
    request.finish();
  }
});

form.addEventListener("input", feedback.onInput);
