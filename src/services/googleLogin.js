import * as oidc from "openid-client";

export function createGoogleLogin({ clientId, clientSecret, appBaseUrl, isDevelopment, fetchImpl }) {
  if (!clientId && !clientSecret) return null;
  let base;
  try {
    base = new URL(appBaseUrl);
  } catch {
    throw new Error("OAuth requiere APP_BASE_URL");
  }
  const local = isDevelopment && base.protocol === "http:" && base.hostname === "localhost";
  if (!clientId?.trim() || !clientSecret?.trim() || (!local && base.protocol !== "https:") ||
      base.username || base.password || base.pathname !== "/" || base.search || base.hash) {
    throw new Error("Revisa las credenciales de Google y el origen APP_BASE_URL");
  }

  const redirectUri = new URL("/api/auth/google/callback", base).href;
  const config = new oidc.Configuration({
    issuer: "https://accounts.google.com",
    authorization_endpoint: "https://accounts.google.com/o/oauth2/v2/auth",
    token_endpoint: "https://oauth2.googleapis.com/token",
    jwks_uri: "https://www.googleapis.com/oauth2/v3/certs"
  }, clientId, { client_secret: clientSecret, id_token_signed_response_alg: "RS256" });
  config.timeout = 10;
  if (fetchImpl) config[oidc.customFetch] = fetchImpl;
  oidc.enableNonRepudiationChecks(config);

  return {
    async begin() {
      const verifier = oidc.randomPKCECodeVerifier();
      const state = oidc.randomState();
      const nonce = oidc.randomNonce();
      const url = oidc.buildAuthorizationUrl(config, {
        redirect_uri: redirectUri, scope: "openid email", state, nonce,
        code_challenge_method: "S256",
        code_challenge: await oidc.calculatePKCECodeChallenge(verifier)
      });
      return { url: url.href, attempt: { verifier, state, nonce, expires: Date.now() + 600000 } };
    },

    async finish(attempt, query) {
      if (!attempt || attempt.expires <= Date.now() || attempt.state !== query.state) {
        throw new Error("Intento de acceso no válido");
      }
      if (query.error === "access_denied" && query.code === undefined) return null;
      if (query.error !== undefined || typeof query.code !== "string" || !query.code) {
        throw new Error("Respuesta de autorización no válida");
      }
      const callback = new URL(redirectUri);
      callback.searchParams.set("code", query.code);
      callback.searchParams.set("state", query.state);
      const tokens = await oidc.authorizationCodeGrant(config, callback, {
        pkceCodeVerifier: attempt.verifier, expectedState: attempt.state, expectedNonce: attempt.nonce
      });
      const claims = tokens.claims();
      if (claims.email_verified !== true || (claims.azp && claims.azp !== clientId)) {
        throw new Error("Identidad de Google no verificada");
      }
      return { subject: claims.sub, email: claims.email };
    }
  };
}
