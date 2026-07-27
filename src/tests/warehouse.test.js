import request from "supertest";
import express from "express";
import warehouseRoutes from "../routes/warehouse.routes.js";
import { createTestWarehouse } from "./setup.js";

const app = express();
app.use(express.json());
app.use("/api/warehouses", warehouseRoutes);

describe("Warehouse Routes", () => {
  describe("GET /api/warehouses", () => {
    it("should return empty array when no warehouses exist", async () => {
      const res = await request(app).get("/api/warehouses");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual([]);
    });

    it("should return warehouses by city", async () => {
      await createTestWarehouse();
      await createTestWarehouse();

      const res = await request(app)
        .get("/api/warehouses")
        .query({ city: "Erode" });

      expect(res.status).toBe(200);
      expect(res.body.count).toBeGreaterThan(0);
    });

    it("should return empty for non-existent city", async () => {
      const res = await request(app)
        .get("/api/warehouses")
        .query({ city: "UnknownCity" });

      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
    });
  });
});
