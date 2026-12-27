import request from "supertest";
import { beforeEach, expect, it } from "vitest";
import { createTestContext } from "./helpers/testContext.js";

const meal = { name: "Pan", calories: 123, proteinGrams: 3.45, mealDate: "2026-12-28" };
const header = "X-Expected-User-Id";
let browser;
let originalId;
let adminId;

beforeEach(async () => {
  const { app, admin, adminCredentials } = await createTestContext();
  browser = request.agent(app);
  const credentials = { email: "original@example.invalid", password: "Prueba1234" };
  await browser.post("/api/auth/register").send(credentials).expect(201);
  const login = await browser.post("/api/auth/login").send(credentials).expect(200);
  originalId = login.body.user.id;
  await browser.post("/api/auth/logout").expect(204);
  await browser.post("/api/auth/login").send(adminCredentials).expect(200);
  adminId = admin.id;
});

it("rechaza lecturas y altas del panel anterior sin mezclar diarios", async () => {
  const url = "/api/meals?date=" + meal.mealDate;
  const response = await browser.post("/api/meals").set(header, originalId).send(meal).expect(409);
  expect(response.body.error.code).toBe("SESSION_ACCOUNT_CHANGED");
  await browser.get(url).set(header, originalId).expect(409);
  expect((await browser.get(url).expect(200)).body.meals).toEqual([]);
  await browser.post("/api/meals").set(header, adminId).send(meal).expect(201);
  expect((await browser.get(url).set(header, adminId).expect(200)).body.meals).toHaveLength(1);
});

it("una pestaña anterior no puede usar los permisos de la nueva sesión ni cerrarla", async () => {
  await browser.delete("/api/users/" + originalId).set(header, originalId).expect(409);
  await browser.post("/api/auth/logout").set(header, originalId).expect(409);
  const status = await browser.get("/api/users/" + originalId + "/active").set(header, adminId).expect(200);
  expect(status.body.active).toBe(true);
  await browser.post("/api/auth/logout").set(header, adminId).expect(204);
});

it("la cabecera por sí sola no autentica ni concede permisos", async () => {
  await browser.post("/api/auth/logout").expect(204);
  await browser.post("/api/meals").set(header, adminId).send(meal).expect(401);
  await browser.get("/api/users").set(header, adminId).expect(401);
});
