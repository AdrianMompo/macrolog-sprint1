import { createFormFeedback } from "./formFeedback.js";
import { loginUser, resendConfirmation } from "./apiClient.js";
import {
  destinationForUser,
  redirectIfAuthenticated
} from "./session.js";

const form = document.querySelector("#login-form");
const message = document.querySelector("#form-message");
const feedback = createFormFeedback(message);
const successMessage =
  document.querySelector("#success-message");
const submitButton = document.querySelector("#submit-button");
const resendButton = document.querySelector("#resend-confirmation-button");
const emailInput = document.querySelector("#email");

const parameters = new URLSearchParams(window.location.search);

if (parameters.get("registered") === "active") {
  successMessage.textContent = "Cuenta creada correctamente. Ya puedes iniciar sesión.";
} else if (parameters.get("registered") === "pending") {
  successMessage.textContent =
    "Cuenta creada correctamente. Revisa tu correo electrónico y confirma tu cuenta antes de iniciar sesión.";
  resendButton.classList.remove("hidden");
}

if (parameters.has("google")) {
  message.textContent = parameters.get("google") === "cancelled"
    ? "Has cancelado el acceso con Google."
    : "No se ha podido acceder con Google. Si ya tienes cuenta local, usa tu contraseña.";
  message.classList.add("form-message-error");
}

fetch("/api/auth/providers")
  .then((response) => response.ok ? response.json() : null)
  .then((providers) => {
    if (providers?.google) document.querySelector("#google-login").classList.remove("hidden");
  })
  .catch(() => { /* El acceso local sigue disponible. */ });

redirectIfAuthenticated();

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const email = formData.get("email");
  const password = formData.get("password");

  const origin = document.activeElement;
  const request = feedback.beginRequest(submitButton);
  submitButton.textContent = "Iniciando sesión...";

  try {
    const result = await loginUser(email, password);
    window.location.replace(destinationForUser(result.user));
  } catch (error) {
    if (!request.isCurrent()) return;
    if (error.code === "ACCOUNT_PENDING") {
      resendButton.classList.remove("hidden");
    }
    const field = error.code === "INVALID_CREDENTIALS" ? form.elements.password : null;
    feedback.showRequestError(error, field, origin);
  } finally {
    submitButton.textContent = "Iniciar sesión";
    request.finish();
  }
});

resendButton.addEventListener("click", async () => {
  if (resendButton.disabled || !emailInput.reportValidity()) return;

  const request = feedback.beginRequest(resendButton);

  try {
    const result = await resendConfirmation(emailInput.value);
    if (!request.isCurrent()) return;
    message.textContent = result.message;
    message.classList.add("form-message-success");
  } catch (error) {
    if (!request.isCurrent()) return;
    message.textContent = error.status === 429
      ? "Demasiadas solicitudes. Inténtalo de nuevo más tarde."
      : "No se ha podido solicitar el correo de confirmación. Inténtalo de nuevo más tarde.";
    message.classList.add("form-message-error");
  } finally {
    request.finish();
  }
});

form.addEventListener("input", feedback.onInput);
