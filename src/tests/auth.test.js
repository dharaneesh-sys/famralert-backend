import request from "supertest";
import express from "express";
import authRoutes from "../routes/auth.routes.js";

const app = express();
app.use(express.json());
app.use("/api/auth", authRoutes);

describe("Auth Routes", () => {
  describe("POST /api/auth/register", () => {
    it("should register a new user", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ name: "John", email: "john@test.com", password: "pass123" });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.name).toBe("John");
    });

    it("should reject duplicate email", async () => {
      await request(app)
        .post("/api/auth/register")
        .send({ name: "John", email: "dup@test.com", password: "pass123" });

      const res = await request(app)
        .post("/api/auth/register")
        .send({ name: "Jane", email: "dup@test.com", password: "pass456" });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it("should reject missing fields", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ email: "test@test.com" });

      expect(res.status).toBe(400);
    });
  });

  describe("POST /api/auth/login", () => {
    beforeEach(async () => {
      await request(app)
        .post("/api/auth/register")
        .send({ name: "Test", email: "test@test.com", password: "pass123" });
    });

    it("should login with valid credentials", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "test@test.com", password: "pass123" });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
    });

    it("should reject invalid password", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "test@test.com", password: "wrongpass" });

      expect(res.status).toBe(401);
    });

    it("should reject non-existent email", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "nobody@test.com", password: "pass123" });

      expect(res.status).toBe(401);
    });
  });
});
