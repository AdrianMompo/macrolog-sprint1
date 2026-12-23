import { createHash, generateKeyPairSync, sign } from "node:crypto";

// Emisor simulado sin tráfico externo. El cliente OIDC valida la firma real.
const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");

export function googleProvider() {
  const provider = {
    claims: {},
    exchanges: 0,
    async fetchImpl(url, options) {
      if (String(url) === "https://www.googleapis.com/oauth2/v3/certs") {
        return Response.json({ keys: [{ ...publicKey.export({ format: "jwk" }), kid: "local" }] });
      }
      if (String(url) !== "https://oauth2.googleapis.com/token") throw new Error("URL inesperada");
      provider.exchanges++;
      const body = new URLSearchParams(options.body);
      const challenge = createHash("sha256").update(body.get("code_verifier")).digest("base64url");
      if (challenge !== provider.challenge || body.get("redirect_uri") !== provider.redirectUri ||
          body.get("code") !== "test-code") throw new Error("Intercambio incorrecto");
      const now = Math.floor(Date.now() / 1000);
      const claims = {
        iss: "https://accounts.google.com", sub: "subject-1", aud: "test-client",
        nonce: provider.nonce, exp: now + 300, iat: now,
        email: "Test@example.com", email_verified: true, ...provider.claims
      };
      const data = encode({ alg: "RS256", kid: "local" }) + "." + encode(claims);
      const signature = sign("sha256", Buffer.from(data), privateKey).toString("base64url");
      return Response.json({
        token_type: "Bearer", access_token: "test-access",
        id_token: data + "." + (provider.invalidSignature ? "AAAA" : signature)
      });
    },
    authorize(location) {
      const params = new URL(location).searchParams;
      provider.nonce = params.get("nonce");
      provider.challenge = params.get("code_challenge");
      provider.redirectUri = params.get("redirect_uri");
      return { state: params.get("state"), code: "test-code" };
    }
  };
  return provider;
}
