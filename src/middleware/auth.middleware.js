import { AppError } from "../utils/appError.js";

// La identidad siempre procede de la sesión. La cabecera solo puede restringirla.
export function checkSessionAccount(request, response, next) {
  const expectedId = request.get("X-Expected-User-Id");
  const userId = request.session?.userId;
  if (userId && expectedId !== undefined && expectedId !== userId) {
    return next(new AppError(
      "La cuenta de esta pestaña ya no coincide con la sesión actual",
      409,
      "SESSION_ACCOUNT_CHANGED"
    ));
  }
  return next();
}

export function requireAuthentication(request, response, next) {
  if (!request.session?.userId) {
    return next(
      new AppError(
        "Debes iniciar sesión para acceder",
        401,
        "AUTHENTICATION_REQUIRED"
      )
    );
  }

  return next();
}