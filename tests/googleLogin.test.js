import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { createGoogleLogin } from "../src/services/googleLogin.js";
import { createTestContext } from "./helpers/testContext.js";
import { googleProvider } from "./helpers/googleProvider.js";

const settings = {
  clientId: "test-client", clientSecret: "test-secret", appBaseUrl: "https://app.example"
};
const start = "/api/auth/google";
const callback = start + "/callback";
const failed = "/login.html?google=failed";

async function setup() {
  const context = await createTestContext({ requireEmailConfirmation: true });
  const provider = googleProvider();
  const googleLogin = createGoogleLogin({ ...settings, fetchImpl: provider.fetchImpl });
  const app = createApp({ ...context, googleLogin, sessionSecret: "only-for-local-tests" });
  const agent = request.agent(app);
  async function begin() {
    const response = await agent.get(start).expect(302);
    return provider.authorize(response.headers.location);
  }
  async function complete(overrides = {}) {
    const query = await begin();
    return agent.get(callback).query({ ...query, ...overrides });
  }
  return { ...context, app, provider, agent, begin, complete };
}

describe("RF-04 · Google", () => {
  it("deja el acceso local operativo sin credenciales de Google", async () => {
    expect(createGoogleLogin({})).toBeNull();
    const { app } = await createTestContext();
    await request(app).get("/api/auth/providers").expect(200, { google: false });
    await request(app).get(start).expect(404);
  });

  it.each([{ clientId: "" }, { clientSecret: "" }, { appBaseUrl: "http://localhost:3000" },
    { appBaseUrl: "https://app.example/path" }, { appBaseUrl: "https://user@app.example" }])(
    "rechaza configuración incompleta o insegura %j", (change) => {
      expect(() => createGoogleLogin({ ...settings, ...change })).toThrow();
    }
  );

  it("admite localhost en desarrollo y caduca el intento a los diez minutos", async () => {
    const login = createGoogleLogin({ ...settings, appBaseUrl: "http://localhost:3000", isDevelopment: true });
    const { attempt, url } = await login.begin();
    expect(new URL(url).searchParams.get("redirect_uri")).toBe("http://localhost:3000" + callback);
    await expect(login.finish({ ...attempt, expires: Date.now() }, { state: attempt.state })).rejects.toThrow();
  });

  it("valida PKCE, crea un usuario sin contraseña local y recupera la misma cuenta", async () => {
    const { agent, provider, complete, sentEmails } = await setup();
    await agent.get("/api/auth/providers").expect(200, { google: true });
    const first = await agent.get(start).expect(302);
    const url = new URL(first.headers.location);
    expect(url.origin).toBe("https://accounts.google.com");
    expect(url.searchParams.get("scope")).toBe("openid email");
    expect(url.searchParams.get("code_challenge_method")).toBe("S256");
    expect(url.searchParams.get("redirect_uri")).toBe(settings.appBaseUrl + callback);
    const query = provider.authorize(url);
    const result = await agent.get(callback).query(query).expect(302).expect("Location", "/dashboard.html");
    expect(result.headers["set-cookie"][0].split(";")[0])
      .not.toBe(first.headers["set-cookie"][0].split(";")[0]);
    const { body } = await agent.get("/api/auth/session");
    expect(body.user).toMatchObject({ role: "user", email: "test@example.com" });
    expect(body.user).not.toHaveProperty("googleSub");
    expect(sentEmails).toHaveLength(0);
    await agent.get("/api/users").expect(403);
    await agent.post("/api/auth/logout");
    await agent.post("/api/auth/login").send({ email: body.user.email, password: "!" }).expect(401);
    expect((await complete()).headers.location).toBe("/dashboard.html");
    expect((await agent.get("/api/auth/session")).body.user.id).toBe(body.user.id);
    await agent.delete("/api/users/" + body.user.id).expect(200);
    await agent.post("/api/auth/logout");
    expect((await complete()).headers.location).toBe(failed);
  });

  it("vincula el intento al navegador y lo consume al cancelar", async () => {
    const { agent, app, begin, provider } = await setup();
    const query = await begin();
    await request(app).get(callback).query(query).expect("Location", failed);
    await agent.get(callback).query({ state: query.state, error: "access_denied" })
      .expect("Location", "/login.html?google=cancelled");
    await agent.get(callback).query(query).expect("Location", failed);
    expect(provider.exchanges).toBe(0);
  });

  it("un retorno de una pestaña anterior no cancela el intento más reciente", async () => {
    const { begin, agent, provider } = await setup();
    const previous = await begin();
    const current = await begin();
    await agent.get(callback).query(previous).expect("Location", failed);
    expect(provider.exchanges).toBe(0);
    await agent.get(callback).query(current).expect("Location", "/dashboard.html");
    expect(provider.exchanges).toBe(1);
  });

  it.each([{ error: "" }, { error: "access_denied" }])(
    "rechaza una respuesta que incluye código y error %j", async (params) => {
      const { complete, agent, provider } = await setup();
      expect((await complete(params)).headers.location).toBe(failed);
      expect(provider.exchanges).toBe(0);
      await agent.get("/api/auth/session").expect(200, { authenticated: false });
    }
  );

  it("no intercambia el código si el estado no coincide", async () => {
    const { complete, provider } = await setup();
    expect((await complete({ state: "other" })).headers.location).toBe(failed);
    expect(provider.exchanges).toBe(0);
  });

  it.each([{ nonce: "other" }, { aud: "other" }, { azp: "other" }, { iss: "https://other.example" },
    { exp: 1 }, { email_verified: false }, { email: "invalid" }, { email: "admin@macrolog.test" },
    { email: "pending@example.com" }])("deniega identidad inválida o correo ocupado %j", async (claims) => {
    const { provider, agent, complete, userService } = await setup();
    await userService.register({ email: "pending@example.com", password: "Local1234" });
    provider.claims = claims;
    expect((await complete()).headers.location).toBe(failed);
    await agent.get("/api/auth/session").expect(200, { authenticated: false });
  });

  it("no vincula otra identidad por correo ni reasigna la original a un correo diferente", async () => {
    const { provider, complete, agent } = await setup();
    expect((await complete()).headers.location).toBe("/dashboard.html");
    await agent.post("/api/auth/logout");
    provider.claims = { sub: "subject-2" };
    expect((await complete()).headers.location).toBe(failed);
    provider.claims = { email: "other@example.com" };
    expect((await complete()).headers.location).toBe(failed);
    await agent.get("/api/auth/session").expect(200, { authenticated: false });
  });

  it("resuelve dos altas simultáneas de la misma identidad sin duplicarlas", async () => {
    const { userService } = await setup();
    const identity = { subject: "concurrent", email: "concurrent@example.com" };
    const [a, b] = await Promise.all([
      userService.authenticateGoogle(identity), userService.authenticateGoogle(identity)
    ]);
    expect(a.id).toBe(b.id);
  });

  it("rechaza firmas inválidas sin crear cuenta", async () => {
    const { provider, complete, userRepository } = await setup();
    provider.invalidSignature = true;
    expect((await complete()).headers.location).toBe(failed);
    expect(await userRepository.findByGoogleSubject("subject-1")).toBeNull();
  });
});
