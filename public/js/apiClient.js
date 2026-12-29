// Cada documento conserva la cuenta con la que se abrió, sin compartirla entre pestañas.
let expectedUserId;

export function bindSessionAccount(userId) {
  expectedUserId = userId;
}

async function apiRequest(path, options = {}) {
  const requestOptions = {
    credentials: "same-origin",
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
      ...(expectedUserId ? { "X-Expected-User-Id": expectedUserId } : {})
    }
  };

  const response = await fetch(path, requestOptions);

  const data =
    response.status === 204
      ? null
      : await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(
      data?.error?.message ?? "No se pudo completar la operación"
    );

    error.code = data?.error?.code ?? "UNKNOWN_ERROR";
    error.status = response.status;

    if (error.code === "SESSION_ACCOUNT_CHANGED") {
      window.location.replace("/?session=changed");
    }
    throw error;
  }

  return data;
}

export function getHealthStatus() {
  return apiRequest("/api/health");
}

export function registerUser(email, password) {
  return apiRequest("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
}

export function loginUser(email, password) {
  return apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
}

export function resendConfirmation(email) {
  return apiRequest("/api/auth/resend-confirmation", {
    method: "POST",
    body: JSON.stringify({ email })
  });
}

export function getSession() {
  return apiRequest("/api/auth/session");
}

export function logoutUser() {
  return apiRequest("/api/auth/logout", {
    method: "POST"
  });
}

export function getUsers() {
  return apiRequest("/api/users");
}

export function checkUserActive(userId) {
  return apiRequest(`/api/users/${userId}/active`);
}

export function deleteUser(userId, expectedAdminId) {
  return apiRequest(`/api/users/${userId}`, {
    method: "DELETE",
    headers: expectedAdminId === undefined ? {} : { "X-Expected-Admin-Id": expectedAdminId }
  });
}

export function getMeals(date) {
  return apiRequest(`/api/meals?${new URLSearchParams({ date })}`);
}

export function createMeal(meal) {
  return apiRequest("/api/meals", {
    method: "POST",
    body: JSON.stringify(meal)
  });
}

export function updateMeal(id, changes) {
  return apiRequest(`/api/meals/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(changes)
  });
}

export function deleteMeal(id) {
  return apiRequest(`/api/meals/${encodeURIComponent(id)}`, {
    method: "DELETE"
  });
}
