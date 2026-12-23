import { Router } from "express";
import { logger } from "../utils/logger.js";
import { AppError } from "../utils/appError.js";
import { createResendRateLimiter } from "../middleware/resendRateLimit.middleware.js";

const asyncHandler = (handler) => (request, response, next) => {
  Promise.resolve(handler(request, response, next)).catch(next);
};

function requireObjectBody(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError(
      "El cuerpo de la petición debe ser un objeto JSON",
      400,
      "INVALID_REQUEST_BODY"
    );
  }
  return body;
}

function regenerateSession(request) {
  return new Promise((resolve, reject) => {
    request.session.regenerate((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
}

function saveSession(request) {
  return new Promise((resolve, reject) => {
    request.session.save((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
}

function destroySession(request) {
  return new Promise((resolve, reject) => {
    request.session.destroy((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
}

async function startSession(request, user) {
  await regenerateSession(request);
  request.session.userId = user.id;
  request.session.email = user.email;
  request.session.role = user.role;
  await saveSession(request);
}

export function createAuthRouter({ userService, googleLogin }) {
  const router = Router();
  const resendRateLimiter = createResendRateLimiter();

  router.get("/providers", (request, response) => {
    response.set("Cache-Control", "no-store").json({ google: Boolean(googleLogin) });
  });

  if (googleLogin) {
    router.get("/google", async (request, response) => {
      response.set("Cache-Control", "no-store");
      if (request.session.userId) return response.redirect("/login.html");
      const { url, attempt } = await googleLogin.begin();
      request.session.googleAttempt = attempt;
      await saveSession(request);
      response.redirect(url);
    });

    router.get("/google/callback", async (request, response) => {
      response.set({ "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" });
      if (request.session.userId) return response.redirect("/login.html");
      const attempt = request.session.googleAttempt;
      // Un retorno antiguo no debe consumir el intento de otra pestaña.
      if (!attempt || attempt.state !== request.query.state) {
        return response.redirect("/login.html?google=failed");
      }
      delete request.session.googleAttempt;
      try {
        await saveSession(request);
        const identity = await googleLogin.finish(attempt, request.query);
        if (!identity) return response.redirect("/login.html?google=cancelled");
        const user = await userService.authenticateGoogle(identity);
        await startSession(request, user);
        response.redirect("/dashboard.html");
      } catch {
        response.redirect("/login.html?google=failed");
      }
    });
  }

  router.post(
    "/register",
    asyncHandler(async (request, response) => {
      const body = requireObjectBody(request.body);
      const user = await userService.register({
        email: body.email,
        password: body.password
      });

      logger.info("user.registered", {
        userId: user.id
      });

      response.status(201).json({ user });
    })
  );

  router.post(
    "/confirm",
    asyncHandler(async (request, response) => {
      const body = requireObjectBody(request.body);
      const user = await userService.confirmAccount(body.token);
      response.status(200).json({ user });
    })
  );

  router.post(
    "/resend-confirmation",
    resendRateLimiter,
    asyncHandler(async (request, response) => {
      const body = requireObjectBody(request.body);
      await userService.resendConfirmation(body.email);
      response.status(202).json({
        message: "Si la cuenta está pendiente y puede recibir otro correo, enviaremos un enlace de confirmación."
      });
    })
  );

  router.post(
    "/login",
    asyncHandler(async (request, response) => {
      const body = requireObjectBody(request.body);
      const user = await userService.authenticate({
        email: body.email,
        password: body.password
      });

      await startSession(request, user);

      logger.info("user.logged_in", {
        userId: user.id,
        role: user.role
      });

      response.status(200).json({ user });
    })
  );

  router.get(
    "/session",
    asyncHandler(async (request, response) => {
      const userId = request.session?.userId;

      if (!userId) {
        return response.status(200).json({ authenticated: false });
      }

      let user;
      try {
        user = await userService.findActiveActor(userId);
      } catch (error) {
        if (error.code !== "INVALID_ACTOR") {
          throw error;
        }

        const { path, domain, httpOnly, secure, sameSite } = request.session.cookie;
        await destroySession(request);
        response.clearCookie("macrolog.sid", {
          path, domain, httpOnly, secure, sameSite
        });
        logger.info("session.invalidated", { userId });

        return response.status(200).json({ authenticated: false });
      }

      return response.status(200).json({
        authenticated: true,
        user: {
          id: user.id,
          email: user.email,
          role: user.role
        }
      });
    })
  );

  router.post(
    "/logout",
    asyncHandler(async (request, response) => {
      const userId = request.session?.userId;
      const { path, domain, httpOnly, secure, sameSite } = request.session.cookie;

      await destroySession(request);
      response.clearCookie("macrolog.sid", {
        path, domain, httpOnly, secure, sameSite
      });

      logger.info("user.logged_out", { userId });

      response.status(204).send();
    })
  );

  return router;
}
