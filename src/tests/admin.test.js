import request from "supertest";
import express from "express";
import bcrypt from "bcryptjs";
import adminRoutes from "../routes/admin.routes.js";
import Admin from "../models/Admin.js";

const app = express();
app.use(express.json());
app.use("/api/admin", adminRoutes);

describe("Admin Routes", () => {
  describe("POST /api/admin/login", () => {
    beforeEach(async () => {
      await Admin.create({
        username: "admin",
        email: "admin@test.com",
        password: await bcrypt.hash("admin123", 10),
      });
    });

    it("should reject missing credentials", async () => {
      const res = await request(app)
        .post("/api/admin/login")
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should reject invalid email", async () => {
      const res = await request(app)
        .post("/api/admin/login")
        .send({ email: "wrong@test.com", password: "admin123" });

      expect(res.status).toBe(401);
    });

    it("should reject wrong password", async () => {
      const res = await request(app)
        .post("/api/admin/login")
        .send({ email: "admin@test.com", password: "wrongpass" });

      expect(res.status).toBe(401);
    });

    it("should login with valid credentials", async () => {
      const res = await request(app)
        .post("/api/admin/login")
        .send({ email: "admin@test.com", password: "admin123" });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
    });
  });
});
